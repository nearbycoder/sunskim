#include "SunGame.h"
#include "SunStage.h"
#include "Engine/World.h"
#include "Engine/Engine.h"
#include "Engine/NetConnection.h"
#include "Engine/GameInstance.h"
#include "Engine/NetDriver.h"
#include "GameFramework/GameSession.h"
#include "GameFramework/PlayerState.h"
#include "Serialization/MemoryReader.h"
#include "Serialization/MemoryWriter.h"
#include "Misc/CommandLine.h"

using namespace Sun;
void USunLink::Initialize(FSubsystemCollectionBase& Collection)
{
    Super::Initialize(Collection);
    if(!GEngine) return;
    GEngine->OnNetworkFailure().AddWeakLambda(this,[this](UWorld* World,UNetDriver*,ENetworkFailure::Type Reason,const FString&)
    {
        if(!World||World->GetGameInstance()!=GetGameInstance()||World->GetNetMode()==NM_ListenServer) return;
        Notice=Reason==ENetworkFailure::ConnectionLost?TEXT("Lost contact with the host. Your solo shift is safe."):TEXT("Unable to join. Check the host and network.");
    });
    GEngine->OnTravelFailure().AddWeakLambda(this,[this](UWorld* World,ETravelFailure::Type,const FString&)
    {
        if(World&&World->GetGameInstance()==GetGameInstance()) Notice=TEXT("Could not enter the crew session.");
    });
}
void USunLink::Deinitialize()
{
    if(GEngine)
    {
        GEngine->OnNetworkFailure().RemoveAll(this);
        GEngine->OnTravelFailure().RemoveAll(this);
    }
    Super::Deinitialize();
}
void ASunPlayer::CancelJoin(bool Timeout)
{
    if(!bConnecting) return;
    bConnecting=false;
    if(GEngine) GEngine->CancelPending(GetWorld());
    Notify(Timeout?TEXT("No reply. Check the host address and try again."):TEXT("Connection cancelled"),3.6f);
}
void ASunPlayer::UpdateLink()
{
    if(bRunning) return;
    auto* Info=GetGameInstance()->GetSubsystem<USunLink>();
    if(Info&&!Info->Notice.IsEmpty())
    {
        bConnecting=false;
        Notify(Info->Notice,4.f);
        Info->Notice.Empty();
    }
    if(bConnecting&&FPlatformTime::Seconds()-ConnectionStart>12.) CancelJoin(true);
}
ASunMode::ASunMode()
{
    PrimaryActorTick.bCanEverTick=true;
    PrimaryActorTick.bStartWithTickEnabled=true;
    PrimaryActorTick.TickGroup=TG_PostPhysics;
    DefaultPawnClass=nullptr;
    PlayerControllerClass=ASunPlayer::StaticClass();
    HUDClass=ASunHUD::StaticClass();
    bStartPlayersAsSpectators=false;
}
void ASunMode::InitGame(const FString& Map,const FString& Options,FString& Error)
{
    Super::InitGame(Map,Options,Error);
    Orb=MakeShared<FOrbit>();
    Orb->Init();
    SavedPilot.Warp(FVector::UpVector,FVector::ForwardVector);
#if !UE_BUILD_SHIPPING
    for(const TCHAR* Flag:{TEXT("SolarJourney"),TEXT("SolarCheck"),TEXT("SolarDemo"),TEXT("SolarStress"),TEXT("SolarConnect"),TEXT("CrewTest")})
        bTest|=FParse::Param(FCommandLine::Get(),Flag);
#endif
    bTest|=FParse::Param(FCommandLine::Get(),TEXT("SunskimDiagnostics"))&&FParse::Param(FCommandLine::Get(),TEXT("RenderOffscreen"));
    if(bTest) Slot.Empty();
    bHasSave=Orb->Load(SavedPilot,Slot);
    UE_LOG(LogTemp,Display,TEXT("SUNSKIM moon ready. %d dust samples, %d uncollected, save=%d"),Orb->Total,Orb->Remaining,int(bHasSave));
}
ASunPlayer* ASunMode::Local() const
{
    for(auto It=GetWorld()->GetPlayerControllerIterator();It;++It)
        if(auto* PC=Cast<ASunPlayer>(It->Get());PC&&PC->IsLocalController()) return PC;
    return nullptr;
}
void ASunMode::SaveNow(ASunPlayer* Host)
{
    if(!bStarted||!Host||bTest||!Orb||Host->bSkipSave) return;
    if(Orb->Save(Host->Pilot,Slot))
    {
        bHasSave=Host->bExists=true;
        SaveClock=0;
        Host->Notify(TEXT("Shift saved"),1.55f);
    }
    else Host->Notify(TEXT("Couldn't save your shift. Check free disk space."),3);
}
void ASunMode::StartNew(ASunPlayer* Host)
{
    if(!Orb||!Host||GetNetMode()!=NM_Standalone) return;
    Orb->BakeSites();
    Orb->RestoreSurface();
    Orb->Gear=FEquipment{};
    Orb->LatestSector=-1;
    Orb->Elapsed=0;Orb->AutoNext=0;
    Orb->LastShipment=0;Orb->LaunchCount=Orb->LatestBonus=0;
    Orb->AutoTime=0;Orb->LaunchAt=FOrbit::Pad();Orb->Event=0;
    Host->Pilot=FPilot{};
    Host->Pilot.Warp(FVector::UpVector,FVector::ForwardVector);
    Host->LastLoad=0;Host->LastTrips=0;Host->LastBoom=0;Host->LastBonus=0;Host->LastEvent=0;
    Host->LastStep=0;Host->PickupGlow=Host->EmptySweep=Host->SellTime=0;
    if(Host->Stage) {Host->Stage->LaunchTime=30;Host->Stage->LastShip=0;Host->Stage->Motes.Reset();}
    Host->bExists=false;Host->ScanLeft=0;Host->HintCell=-1;
    bStarted=true;
    SaveNow(Host);
}
void ASunMode::PreLogin(const FString& Options,const FString& Address,const FUniqueNetIdRepl& UniqueId,FString& ErrorMessage)
{
    Super::PreLogin(Options,Address,UniqueId,ErrorMessage);
    if(GetNumPlayers()>=CrewLimit) ErrorMessage=TEXT("This crew is full.");
}
void ASunMode::SettleGuests()
{
    if(!Orb||!bStarted||GetNetMode()!=NM_ListenServer) return;
    for(auto It=GetWorld()->GetPlayerControllerIterator();It;++It)
        if(auto* PC=Cast<ASunPlayer>(It->Get());PC&&!PC->IsLocalController()&&PC->Pilot.Load) Orb->Sell(PC->Pilot,true);
}
void ASunMode::Logout(AController* Exiting)
{
    if(ASunPlayer* P=Cast<ASunPlayer>(Exiting);P&&P->Orb&&bStarted)
    {
        if(!P->IsLocalController() && P->Pilot.Load>0) Orb->Sell(P->Pilot,true);
    }
    Super::Logout(Exiting);
}
void ASunMode::Snapshot(ASunPlayer* Client)
{
    TArray<uint8> Bits;
    Orb->Pack(Bits);
    constexpr int Size=7680;
    for(int Offset=0;Offset<Bits.Num();Offset+=Size)
    {
        TArray<uint8> Buffer;
        Buffer.Append(Bits.GetData()+Offset,FMath::Min(Size,Bits.Num()-Offset));
        Client->ReceiveBits(Offset,Buffer,(Offset+Buffer.Num())>=Bits.Num());
    }
    Client->bReady=true;Client->bDirtyNet=true;
}
void ASunMode::Tick(float Dt)
{
    Super::Tick(Dt);
    if(!bStarted||!Orb) return;
    ASunPlayer* Host=Local();
    bool Active=!Host||Host->Screen==EScreen::Play||GetNetMode()!=NM_Standalone;
    if(Active) Orb->Update(Dt);
    if(Host&&!bTest&&!Host->bSkipSave)
    {
        SaveClock+=Dt;
        if(SaveClock>=24.f||Host->LastEvent!=Orb->Event)
        {
            SaveClock=0;
            Host->LastEvent=Orb->Event;
            if(!Orb->Save(Host->Pilot,Slot)) Host->Notify(TEXT("Unable to save progress."),2);
            else Host->bExists=bHasSave=true;
        }
    }
    if(GetNetMode()==NM_Standalone) {Orb->Changes.Reset();return;}
    TArray<ASunPlayer*,TInlineAllocator<16>> Players;
    TArray<FSunPose> Poses;
    for(auto It=GetWorld()->GetPlayerControllerIterator();It;++It)
    {
        auto* P=Cast<ASunPlayer>(It->Get());
        if(!P||!P->bReady||!P->Orb) continue;
        if(!P->IsLocalController())
        {
            P->ServerClock+=Dt;
            if(P->ServerClock>.32f) P->Pilot.bFiring=false;
            Orb->Work(P->Pilot,Dt);
        }
        Players.Add(P);
        Poses.Add(P->CurrentPose());
    }
    NetClock+=Dt;
    if(NetClock<.05f) return;
    NetClock=0;
    // Encode a single sorted list per network update. Nearby changed cells
    // generally take one byte instead of four, even when the whole crew sweeps.
    TArray<TArray<uint8>,TInlineAllocator<2>> Batches;
    if(!Orb->Changes.IsEmpty())
    {
        Orb->Changes.Sort();
        int Previous=-1;
        for(int Index:Orb->Changes)
        {
            if(Batches.IsEmpty()||Batches.Last().Num()>6100) {Batches.AddDefaulted();Previous=-1;}
            uint32 Delta=Index-Previous;
            auto& Bytes=Batches.Last();
            while(Delta>127u) {Bytes.Add(uint8(Delta|0x80u));Delta>>=7;}
            Bytes.Add(uint8(Delta));
            Previous=Index;
        }
    }
    for(ASunPlayer* P:Players)
    {
        if(P->IsLocalController()){ P->Crew=Poses;continue; }
        P->ReceiveCrew(Poses);
        for(const auto& Batch:Batches) P->ReceiveCells(Batch);
        if(P->bDirtyNet||P->LastLoad!=P->Pilot.Load||P->LastEvent!=Orb->Event||P->LastRemaining!=Orb->Remaining)
        {
            TArray<uint8> Data;
            FMemoryWriter W(Data,true);
            Orb->Gear.Serialize(W);
            W<<P->Id<<P->Pilot.Load<<Orb->Depots<<Orb->Elapsed<<Orb->LastShipment<<Orb->LaunchCount<<Orb->LaunchAt<<Orb->LatestBonus<<Orb->LatestSector<<Orb->AutoTargets;
            W.Close();
            P->ReceiveStatus(Data);
            P->LastLoad=P->Pilot.Load;P->LastEvent=Orb->Event;P->LastRemaining=Orb->Remaining;P->bDirtyNet=false;
        }
    }
    Orb->Changes.Reset();
}
FSunPose ASunPlayer::CurrentPose() const
{
    FSunPose Pose;
    Pose.Id=Id;Pose.WarpSerial=WarpSerial;Pose.Up=Pilot.Up;Pose.Front=Pilot.Front;
    Pose.Lift=Pilot.Lift;Pose.Pitch=Pilot.Pitch;
    Pose.Flags=Pilot.bFiring?1:0;
    Pose.Tool=Pilot.Tool;Pose.Vehicle=Pilot.Vehicle;
    return Pose;
}
void ASunPlayer::ServerPose_Implementation(FSunPose Pose)
{
    // Ignore movement still in flight from before the most recent recall or sector hop.
    if(!Orb||!bReady||Pose.WarpSerial!=WarpSerial||!FMath::IsFinite(Pose.Pitch)||!FMath::IsFinite(Pose.Lift)) return;
    FVector N=Pose.Up.GetSafeNormal(),F=Reject(Pose.Front,N).GetSafeNormal();
    if(N.ContainsNaN()||F.ContainsNaN()||F.IsNearlyZero()||N.IsNearlyZero()) return;
    double Reach=FMath::Max(380.,(ServerClock+.105)*2500.);
    if((N-Pilot.Up).Size()*Radius>Reach)
    {
        ReceiveWarp(Pilot.Up,Pilot.Front,++WarpSerial);
        return;
    }
    Pilot.Velocity=(Reject(N-Pilot.Up,N)*(Radius/FMath::Max(.015f,ServerClock))).GetClampedToMaxSize(2100.);
    ServerClock=0;
    Pilot.Up=N;Pilot.Front=F;
    Pilot.Pitch=FMath::Clamp(Pose.Pitch,-82.f,76.f);Pilot.Lift=FMath::Clamp(Pose.Lift,0.f,5500.f);
    Pilot.bFiring=(Pose.Flags&1)!=0;
}
void ASunPlayer::ServerInit_Implementation()
{
    if(!Orb||IsLocalController()||bReady) return;
    if(auto* Mode=GetWorld()->GetAuthGameMode<ASunMode>())
    {
        Mode->Snapshot(this);
        UE_LOG(LogTemp,Display,TEXT("SUNSKIM crew arrival %d, snapshot queued"),Id);
    }
}
void ASunPlayer::ReceiveBits_Implementation(int Offset,const TArray<uint8>& Data,bool bEnd)
{
    if(Offset==0) Incoming.Reset();
    if(Incoming.Num()!=Offset||Offset+Data.Num()>Cells/8||!Orb) return;
    Incoming.Append(Data);
    if (bEnd)
    {
        bReady=Orb->Unpack(Incoming);Incoming.Reset();
        if(bReady)
        {
            bRunning=true;SetScreen(EScreen::Play);Notify(TEXT("Crew connected"));
            UE_LOG(LogTemp,Display,TEXT("SUNSKIM crew snapshot applied, %d left"),Orb->Remaining);
        }
    }
}
void ASunPlayer::ReceiveCells_Implementation(const TArray<uint8>& CellsIn)
{
    if(!Orb) return;
    uint32 Value=0,Shift=0,Offset=0;
    for(uint8 Byte:CellsIn)
    {
        Value|=uint32(Byte&127)<<Shift;
        if(Byte&128)
        {
            Shift+=7;
            if(Shift>14) return;
            continue;
        }
        if(Value==0||Value>Cells-Offset) return;
        Offset+=Value;Orb->Expose(int(Offset-1),false);
        Value=Shift=0;
    }
}
void ASunPlayer::ReceiveStatus_Implementation(const TArray<uint8>& Data)
{
    if(!Orb) return;
    int Prior=Orb->Depots.Num();
    FMemoryReader R(Data,true);
    Orb->Gear.Serialize(R);
    R<<Id<<Pilot.Load<<Orb->Depots<<Orb->Elapsed<<Orb->LastShipment<<Orb->LaunchCount<<Orb->LaunchAt<<Orb->LatestBonus<<Orb->LatestSector<<Orb->AutoTargets;
    for(int i=Prior;i<Orb->Depots.Num();++i) Orb->Blocks.Add({Orb->Depots[i],94,360});
}
void ASunPlayer::ReceiveCrew_Implementation(const TArray<FSunPose>& People) { Crew=People; }
void ASunPlayer::UpdateSync(float Dt)
{
    if(HasAuthority()||!bReady||!IsLocalController()) return;
    NetClock+=Dt;
    if(NetClock>=.032f) { NetClock=0; ServerPose(CurrentPose()); }
}
