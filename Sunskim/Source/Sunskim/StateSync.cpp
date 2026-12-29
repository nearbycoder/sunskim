#include "SunGame.h"
#include "Engine/World.h"
#include "Engine/NetConnection.h"
#include "Serialization/MemoryReader.h"
#include "Serialization/MemoryWriter.h"

using namespace Sun;
void ASunMode::Snapshot(ASunPlayer* Client)
{
    // Leave clearance around the camera and the other pilots at the
    // landing apron. Saved conveyor hoppers can occupy former spawn bays.
    for(int I=0;I<60;++I)
    {
        FVector N=Landing(-450.-190.*(I/6),-465.+186.*(I%6));
        bool Clear=true;
        for(int Index:Orb->NearbyBlocks(N))
        {
            const auto& B=Orb->Blocks[Index];
            if((B.N-N).SizeSquared()<FMath::Square((B.Radius+75.)/Radius)) {Clear=false;break;}
        }
        for(int V=1;Clear&&V<=VehicleCount;++V)
        {
            const auto Spot=FOrbit::Parked(V);
            if((Spot.N-N).SizeSquared()<FMath::Square((Spot.Radius+75.)/Radius)) Clear=false;
        }
        for(auto It=GetWorld()->GetPlayerControllerIterator();Clear&&It;++It)
        {
            auto* Other=Cast<ASunPlayer>(It->Get());
            if(!Other||Other==Client) continue;
            const auto& P=Other->Pilot;
            const double Space=P.Vehicle?VehicleRig(P.Vehicle).Size.Y*.5+120.:175.;
            if((P.Up-N).SizeSquared()<FMath::Square(Space/Radius)) Clear=false;
        }
        if(Clear) {Client->Pilot.Warp(N,FVector::ForwardVector);break;}
    }
    Client->ReceiveWarp(Client->Pilot.Up,Client->Pilot.Front,++Client->WarpSerial,false);
    Orb->Pack(Client->Outgoing);
    Client->bReceiving=true;Client->bReady=false;
    Client->bDirtyNet=true;Client->LastLayout=-1;
    Client->SentBytes=Client->AckedBytes=0;
    Client->StreamAllowance=7200;
    Client->Deferred.Reset();
    UE_LOG(LogTemp,Display,TEXT("SUNSKIM snapshot stream %d bytes for pilot %d"),Client->Outgoing.Num(),Client->Id);
}
void ASunPlayer::PumpStream(float Dt)
{
    // No more than three outstanding chunks, even with a slow peer. A raw
    // late-game moon is >300 chunks, beyond Unreal's reliable bunch window.
    constexpr int Chunk=7200;
    StreamAllowance=FMath::Min(2.f*Chunk,StreamAllowance+Dt*142000.f);
    while(SentBytes<Outgoing.Num()&&SentBytes-AckedBytes<Chunk*3)
    {
        if(auto* Conn=GetNetConnection();Conn&&!Conn->IsNetReady()) break;
        const int Count=FMath::Min(Chunk,Outgoing.Num()-SentBytes);
        if(StreamAllowance<Count) break;
        TArray<uint8> Buffer(Outgoing.GetData()+SentBytes,Count);
        ReceiveBits(SentBytes,Buffer,Outgoing.Num());
        SentBytes+=Count;StreamAllowance-=Count;
    }
}
void ASunPlayer::ServerChunkAck_Implementation(int TotalBytes)
{
    if(bReceiving&&TotalBytes>AckedBytes&&TotalBytes<=SentBytes) AckedBytes=TotalBytes;
}
void ASunPlayer::ServerInit_Implementation()
{
    if(!Orb||IsLocalController()||bReady||bReceiving) return;
    if(auto* Mode=GetWorld()->GetAuthGameMode<ASunMode>()) Mode->Snapshot(this);
}
void ASunPlayer::ReceiveBits_Implementation(int Offset,const TArray<uint8>& Data,int TotalBytes)
{
    if(!Orb||TotalBytes<2||TotalBytes>SurfaceBytes+1||Data.IsEmpty()||Data.Num()>7200) return;
    if(Offset==0) {ExpectedBytes=TotalBytes;Incoming.Reset(ExpectedBytes);bApplied=false;}
    if(TotalBytes!=ExpectedBytes||Incoming.Num()!=Offset||Offset+Data.Num()>TotalBytes) return;
    Incoming.Append(Data);
    const int Received=Incoming.Num();
    if(Received==ExpectedBytes)
    {
        bApplied=Orb->Unpack(Incoming);Incoming.Empty();
        if(!bApplied) {Notify(TEXT("Could not read the crew surface."));return;}
        UE_LOG(LogTemp,Display,TEXT("SUNSKIM crew snapshot applied, %d bytes, %d left"),Received,Orb->Remaining);
    }
    ServerChunkAck(Received);
}
void ASunPlayer::ReceiveCells_Implementation(const TArray<uint8>& CellsIn)
{
    if(!Orb||!bApplied) return;
    uint32 Value=0,Shift=0,Offset=0;
    for(uint8 Byte:CellsIn)
    {
        Value|=uint32(Byte&127)<<Shift;
        if(Byte&128)
        {
            Shift+=7;
            if(Shift>21) return;
            continue;
        }
        if(Value==0||Value>Cells-Offset) return;
        Offset+=Value;Orb->Expose(int(Offset-1),false);
        Value=Shift=0;
    }
}
void ASunPlayer::SendState(bool Full)
{
    FOrbit& O=*Orb;
    if(LastLayout!=O.LayoutVersion)
    {
        TArray<uint8> Layout;
        FMemoryWriter W(Layout,true);
        int D=O.Depots.Num(),N=O.Lines.Num();
        W<<D<<N;
        for(auto& Dock:O.Depots) W<<Dock;
        for(auto& L:O.Lines) L.Serialize(W);
        W.Close();
        ReceiveLayout(Layout);
        LastLayout=O.LayoutVersion;
    }
    TArray<uint8> Data;
    FMemoryWriter W(Data,true);
    O.Gear.Serialize(W);
    W<<Id<<Pilot.Load<<O.Elapsed<<O.ActiveSeconds<<O.LastShipment<<O.LaunchCount<<O.LaunchAt
     <<O.LatestBonus<<O.LatestSector<<O.Polished;
    int Drones=Pilot.ScoutTargets.Num();W<<Drones;
    for(auto& V:Pilot.ScoutTargets) W<<V;
    W<<Full;
    if(Full)
    {
        int N=O.Freight.Num();W<<N;
        for(auto& C:O.Freight) C.Serialize(W);
        SyncAge=0;
    }
    W.Close();ReceiveStatus(Data);
    LastLoad=Pilot.Load;LastEvent=O.Event;LastRemaining=O.Remaining;bDirtyNet=false;
}
void ASunPlayer::ReceiveLayout_Implementation(const TArray<uint8>& Data)
{
    if(!Orb) return;
    FMemoryReader R(Data,true);
    int D=0,N=0;R<<D<<N;
    if(D<Sectors||D>Sectors+MaxBeacons||N<0||N>Campaign::MaxBelts) return;
    TArray<FVector> Docks;
    for(int I=0;I<D;++I)
    {
        FVector V=FVector::ZeroVector;R<<V;
        if(!V.IsNormalized()) return;
        Docks.Add(V);
    }
    TArray<FBelt> Lines;
    for(int I=0;I<N;++I)
    {
        FBelt Line;
        Line.Serialize(R);
        if(R.IsError()||!Line.Intake.IsNormalized()||!Line.Outlet.IsNormalized()||Line.Next<INDEX_NONE||Line.Next>=I
            ||!Docks.IsValidIndex(Line.Depot)) return;
        Line.Layout();
        Lines.Add(MoveTemp(Line));
    }
    if(R.IsError()) return;
    Orb->Depots=MoveTemp(Docks);Orb->Lines=MoveTemp(Lines);
    Orb->RebuildBlocks();++Orb->LayoutVersion;
}
void ASunPlayer::ReceiveStatus_Implementation(const TArray<uint8>& Data)
{
    if(!Orb||!bApplied) return;
    FMemoryReader R(Data,true);
    FOrbit& O=*Orb;
    FEquipment Equipment;Equipment.Serialize(R);
    if(!Equipment.Valid()) return;
    const bool ExhibitsChanged=O.Gear.Relics()!=Equipment.Relics();
    O.Gear=Equipment;
    if(ExhibitsChanged) O.RebuildBlocks();
    int Tail=0;
    R<<Id<<Pilot.Load<<O.Elapsed<<O.ActiveSeconds<<O.LastShipment<<O.LaunchCount<<O.LaunchAt
     <<O.LatestBonus<<O.LatestSector<<Tail;
    int Drones=0;R<<Drones;
    if(Drones<0||Drones>Campaign::Drones(Campaign::Grades)) return;
    Pilot.ScoutTargets.SetNum(Drones);
    for(auto& V:Pilot.ScoutTargets) R<<V;
    bool Full=false;R<<Full;
    if(Full)
    {
        int N=0;R<<N;
        if(N<0||N>MaxFreight) return;
        O.Freight.SetNum(N);
        for(auto& C:O.Freight)
        {
            C.Serialize(R);
            if(!O.Lines.IsValidIndex(C.Line)||!FMath::IsFinite(C.Along)) {O.Freight.Reset();return;}
        }
    }
    if(R.IsError()) return;
    if(Equipment.Grade==Campaign::Grades&&O.Remaining>0) O.SweepRemnants();
    O.Polished=Tail;
    if(!bReady)
    {
        bReady=bRunning=true;
        LastBoom=O.LaunchCount;LastBonus=O.LatestBonus;LastGrade=O.Gear.Grade;LastRank=O.Gear.Purchased();
        LastLoad=Pilot.Load;bWon=!O.Remaining;
        SetScreen(EScreen::Play);Notify(TEXT("Crew connected"));
    }
}
FSunPose ASunPlayer::CurrentPose() const
{
    FSunPose Pose;
    Pose.Id=Id;Pose.WarpSerial=WarpSerial;Pose.Up=Pilot.Up;Pose.Front=Pilot.Front;
    Pose.Lift=Pilot.Lift;Pose.Pitch=Pilot.Pitch;
    Pose.Flags=(Pilot.bFiring?1:0)|(Pilot.Returning()?2:0);
    Pose.Tool=Pilot.Tool;Pose.Vehicle=Pilot.Vehicle;Pose.Finish=Pilot.Finish;
    return Pose;
}
void ASunPlayer::ServerPose_Implementation(FSunPose Pose)
{
    if(!Orb||!bReady||Pilot.Returning()||Pose.WarpSerial!=WarpSerial||!FMath::IsFinite(Pose.Pitch)||!FMath::IsFinite(Pose.Lift)) return;
    FVector N=Pose.Up.GetSafeNormal(),F=Reject(Pose.Front,N).GetSafeNormal();
    if(N.ContainsNaN()||F.ContainsNaN()||F.IsNearlyZero()||N.IsNearlyZero()) return;
    const double Travel=(N-Pilot.Up).Size()*Radius;
    if(Travel>TravelBudget+3.)
    {
        ReceiveWarp(Pilot.Up,Pilot.Front,++WarpSerial,Pilot.bCanResume);Pilot.bFiring=false;
        return;
    }
    TravelBudget=FMath::Max(0.f,TravelBudget-float(Travel));
    Pilot.Velocity=(Reject(N-Pilot.Up,N)*(Radius/FMath::Max(.015f,ServerClock))).GetClampedToMaxSize(4900.);
    ServerClock=0;
    Pilot.Up=N;Pilot.Front=F;Pilot.DeckRise=Orb->DeckHeight(N,Pilot.Vehicle);
    Pilot.Pitch=FMath::Clamp(Pose.Pitch,-82.f,76.f);Pilot.Lift=FMath::Clamp(Pose.Lift,0.f,14500.f);
    Pilot.Finish=Orb->AvailablePaint(Pose.Finish);
    Pilot.bFiring=(Pose.Flags&1)!=0;
}
void ASunPlayer::ReceiveCrew_Implementation(const TArray<FSunPose>& People) {Crew=People;}
void ASunPlayer::UpdateSync(float Dt)
{
    if(HasAuthority()||!bReady||!IsLocalController()) return;
    Orb->AdvanceFreight(Dt,false);
    NetClock+=Dt;
    if(NetClock>=.032f&&!Pilot.Returning()) {NetClock=0;ServerPose(CurrentPose());}
}
