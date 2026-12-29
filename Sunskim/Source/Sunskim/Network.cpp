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
FPilot ASunMode::SavePilot(ASunPlayer* Host) const
{
    FPilot Copy=Host->Pilot;
    // A running save belongs to the host. If power is lost while crew are
    // present, their unshipped cargo must be recoverable without paying it.
    for(auto It=GetWorld()->GetPlayerControllerIterator();It;++It)
        if(auto* PC=Cast<ASunPlayer>(It->Get());PC&&PC!=Host&&PC->Orb==Orb) Copy.Load+=PC->Pilot.Load;
    return Copy;
}
void ASunMode::SaveNow(ASunPlayer* Host,bool bQuiet)
{
    if(!bStarted||!Host||bTest||!Orb||Host->bSkipSave) return;
    if(PendingSave.IsValid()) PendingSave.Consume();
    if(Orb->Save(SavePilot(Host),Slot))
    {
        bHasSave=Host->bExists=true;
        SaveClock=0;Host->LastEvent=Orb->Event;
        if(!bQuiet) Host->Notify(TEXT("Shift saved"),1.55f);
    }
    else if(!bQuiet) Host->Notify(TEXT("Couldn't save your shift. Check free disk space."),3);
}
void ASunMode::StartNew(ASunPlayer* Host)
{
    if(!Orb||!Host||GetNetMode()!=NM_Standalone) return;
    Orb->ResetShift();
    Host->Pilot=FPilot{};
    Host->Pilot.Warp(FVector::UpVector,FVector::ForwardVector);
    Host->LastLoad=Host->LastTrips=Host->LastBoom=Host->LastBonus=Host->LastEvent=0;
    Host->LastStep=Host->PickupGlow=Host->EmptySweep=Host->SellTime=0;
    Host->LastGrade=Host->LastRank=0;Host->GradeTime=0;
    if(Host->Stage) {Host->Stage->LaunchTime=30;Host->Stage->LastShip=0;Host->Stage->Motes.Reset();}
    Host->bExists=false;Host->ScanLeft=0;Host->HintCell=-1;Host->Keys.Release();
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
    ASunPlayer* Host=Local();
    if(!Orb||!Host||!bStarted||GetNetMode()!=NM_ListenServer) return;
    for(auto It=GetWorld()->GetPlayerControllerIterator();It;++It)
        if(auto* PC=Cast<ASunPlayer>(It->Get());PC&&PC!=Host&&PC->Pilot.Load)
        {
            Host->Pilot.Load+=PC->Pilot.Load;PC->Pilot.Load=0;++Orb->Event;
        }
}
void ASunMode::Logout(AController* Exiting)
{
    auto* Guest=Cast<ASunPlayer>(Exiting);
    if(Guest&&!Guest->IsLocalController()&&Guest->Orb&&bStarted&&Guest->Pilot.Load>0)
    {
        if(auto* Host=Local())
        {
            const int Amount=Guest->Pilot.Load;
            Host->Pilot.Load+=Amount;Guest->Pilot.Load=0;
            ++Orb->Event;
            Host->Notify(Digits(Amount)+TEXT(" crew dust transferred to your tank"),3.5f);
        }
    }
    Super::Logout(Exiting);
}
void ASunMode::Tick(float Dt)
{
    Super::Tick(Dt);
    if(!bStarted||!Orb) return;
    ASunPlayer* Host=Local();
    const bool Online=GetNetMode()!=NM_Standalone;
    const bool Active=!Host||Host->Screen==EScreen::Play||Online;
    TArray<ASunPlayer*,TInlineAllocator<CrewLimit>> Players;
    TArray<FSunPose> Poses;
    TArray<FPilot*,TInlineAllocator<CrewLimit>> Hands;
    for(auto It=GetWorld()->GetPlayerControllerIterator();It;++It)
    {
        auto* P=Cast<ASunPlayer>(It->Get());
        if(!P||!P->Orb||(!P->bReady&&!P->bReceiving)) continue;
        Players.Add(P);
        if(!P->bReady) {P->PumpStream(Dt);continue;}
        if(!P->IsLocalController())
        {
            P->ServerClock+=Dt;
            const auto& G=Orb->Gear;
            double MaxSpeed=Campaign::Speed(G.Grade,G.R,P->Pilot.Vehicle)*Campaign::Boost(G.Grade,G.R,P->Pilot.Vehicle)*100.;
            P->TravelBudget=float(FMath::Min(MaxSpeed*.36+112.,P->TravelBudget+Dt*MaxSpeed*1.1));
            if(P->ServerClock>.32f) P->Pilot.bFiring=false;
            if(P->Pilot.Returning())
            {
                P->Pilot.AdvanceFlight(Dt);
                if(!P->Pilot.Returning())
                {
                    P->ServerClock=0;
                    P->ReceiveWarp(P->Pilot.Up,P->Pilot.Front,++P->WarpSerial,P->Pilot.bCanResume);
                }
            }
        }
        Hands.Add(&P->Pilot);
    }
    if(Active)
    {
        Orb->WorkCrew(Hands,Dt);
        Orb->Update(Dt);
    }
    if(Host&&!bTest&&!Host->bSkipSave)
    {
        if(PendingSave.IsValid()&&PendingSave.IsReady())
        {
            if(!PendingSave.Consume()) Host->Notify(TEXT("Unable to save progress."),2);
            else Host->bExists=bHasSave=true;
        }
        SaveClock+=Dt;
        if(!PendingSave.IsValid()&&(SaveClock>=24.f||Host->LastEvent!=Orb->Event))
        {
            SaveClock=0;Host->LastEvent=Orb->Event;
            PendingSave=Orb->SaveAsync(SavePilot(Host),Slot);
        }
    }
    if(!Online) {Orb->Changes.Reset();Orb->bFinishedBatch=false;return;}
    NetClock+=Dt;
    if(NetClock<.05f) return;
    const float NetDt=NetClock;NetClock=0;
    for(auto* P:Players) if(P->bReady) Poses.Add(P->CurrentPose());
    // Keep the normal path small. Joining peers gather intervening changes
    // while acknowledgements throttle their larger reliable stream.
    for(ASunPlayer* P:Players)
    {
        if(P->IsLocalController()) {P->Crew=Poses;continue;}
        P->SyncAge+=NetDt;
        P->Deferred.Append(Orb->Changes);
        if(P->bReceiving&&P->AckedBytes<P->Outgoing.Num()) continue;
        if(auto* Conn=P->GetNetConnection();Conn&&!Conn->IsNetReady()) continue;
        if(!P->Deferred.IsEmpty())
        {
            constexpr int BatchLimit=1344;
            int Count=FMath::Min(BatchLimit,P->Deferred.Num());
            TArray<int32> Sorted(P->Deferred.GetData(),Count);
            Sorted.Sort();
            TArray<uint8> Bytes;Bytes.Reserve(Count*2+8);
            int Previous=-1;
            for(int Index:Sorted)
            {
                if(Index==Previous) continue;
                uint32 Delta=Index-Previous;
                while(Delta>127u) {Bytes.Add(uint8(Delta|0x80u));Delta>>=7;}
                Bytes.Add(uint8(Delta));Previous=Index;
            }
            P->ReceiveCells(Bytes);
            P->Deferred.RemoveAt(0,Count,EAllowShrinking::No);
            if(!P->Deferred.IsEmpty()) continue;
        }
        const bool Full=P->bDirtyNet||P->bReceiving||P->LastEvent!=Orb->Event||P->SyncAge>=1.f;
        if(Full||P->LastLoad!=P->Pilot.Load||P->LastRemaining!=Orb->Remaining) P->SendState(Full);
        if(P->bReceiving)
        {
            P->bReady=true;P->bReceiving=false;P->Outgoing.Empty();
            P->ServerClock=0;
        }
        P->ReceiveCrew(Poses);
    }
    Orb->Changes.Reset();Orb->bFinishedBatch=false;
}
