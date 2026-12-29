#include "SunGame.h"
#include "SunStage.h"
#include "Kismet/GameplayStatics.h"
#include "GameFramework/GameUserSettings.h"
#include "GameFramework/PlayerInput.h"
#include "GameFramework/PlayerState.h"
#include "Engine/World.h"
#include "Engine/Engine.h"
#include "Components/AudioComponent.h"
#include "Sound/SoundWave.h"
#include "UObject/StrongObjectPtr.h"
#include "Misc/CommandLine.h"
#include "Misc/App.h"
#include "GenericPlatform/GenericPlatformInputDeviceMapper.h"

using namespace Sun;
struct FSunSounds
{
    TMap<FName,TStrongObjectPtr<USoundWave>> Waves;
    TWeakObjectPtr<UAudioComponent> Music,Brush,Motor;
    float SweepLevel=0,DriveLevel=0;
    float CueAge=0,Quiet=0,MusicLevel=0;
    int32 CuesStarted=0;

    UAudioComponent* Bed(ASunPlayer* PC,FName Key,float Volume)
    {
        auto* Ref=Waves.Find(Key);
        if(!Ref) return nullptr;
        auto* Component=UGameplayStatics::CreateSound2D(PC,Ref->Get(),Volume,1,0,nullptr,false,false);
        if(Component) Component->Play();
        return Component;
    }
    void Cue(ASunPlayer* PC,float Gain)
    {
        static const FName Score[]={TEXT("Starwake"),TEXT("Driftglass"),TEXT("Railglow"),TEXT("Umbra")};
        const FName Key=Score[CuesStarted%UE_ARRAY_COUNT(Score)];
        Music=Bed(PC,Key,Gain);
        CueAge=0;
        MusicLevel=Gain;
        ++CuesStarted;
        if(!Music.IsValid()) Quiet=20.f;
#if !UE_BUILD_SHIPPING
        if(PC->bScoreCheck)
            UE_LOG(LogTemp,Display,TEXT("SUNTEST SCORE start=%d at=%.2f piece=%s duration=%.2f"),
                CuesStarted,PC->Clock,*Key.ToString(),Music.IsValid()&&Music->GetSound()?Music->GetSound()->GetDuration():0.f);
#endif
    }
    void MusicTick(ASunPlayer* PC,float Dt,float Gain)
    {
        if(!Music.IsValid())
        {
            Quiet=FMath::Max(0.f,Quiet-Dt);
            if(Quiet<=0.f&&Gain>0.f) Cue(PC,Gain);
            return;
        }
        CueAge+=Dt;
        MusicLevel+=(Gain-MusicLevel)*Ease(Gain>0.f?3.2f:18.f,Dt);
        Music->SetVolumeMultiplier(MusicLevel<.0001f?0.f:MusicLevel);
        if(CueAge<1.f||Music->IsPlaying()) return;
        Music->DestroyComponent();
        Music.Reset();
        // Space out full performances over long shifts. Silence is based
        // on campaign events so the pieces do not repeat on a short loop.
        const auto& Gear=PC->Orb->Gear;
        Quiet=72.f+float((Gear.Grade*23+Gear.Trips*7)%77);
#if !UE_BUILD_SHIPPING
        if(PC->bScoreCheck)
        {
            UE_LOG(LogTemp,Display,TEXT("SUNTEST SCORE end=%d played=%.2f break=%.1f"),CuesStarted,CueAge,Quiet);
            if(CueAge<118.f||CueAge>155.f) ++PC->CheckFailures;
        }
#endif
    }
    void Init(ASunPlayer* PC)
    {
        for (const TCHAR* Id:{TEXT("Starwake"),TEXT("Driftglass"),TEXT("Railglow"),TEXT("Umbra"),
            TEXT("Brush"),TEXT("Motor"),TEXT("Dust"),TEXT("Step"),TEXT("Jump"),TEXT("Scan"),
            TEXT("Tap"),TEXT("Prize"),TEXT("Launch"),TEXT("Error"),TEXT("OK")})
        {
            const FString Path=FString::Printf(TEXT("/Game/Art/Sound/%s.%s"),Id,Id);
            if(auto* Wave=LoadObject<USoundWave>(nullptr,*Path)) Waves.Emplace(Id,TStrongObjectPtr<USoundWave>(Wave));
            else UE_LOG(LogTemp,Warning,TEXT("SUNSKIM Missing sound %s"),Id);
        }
        if(PC->Options.Music>0) Cue(PC,.044f*PC->Options.Music);
        Brush=Bed(PC,"Brush",.0001f);
        Motor=Bed(PC,"Motor",.0001f);
    }
    void Tick(ASunPlayer* PC,float Dt)
    {
        auto& P=PC->Pilot;
        bool Run=PC->Screen==EScreen::Play;
        float Level=PC->Options.Fx*.1f;
        float MusicGain=PC->Options.Music*(Run?.035f:.052f);
        MusicTick(PC,Dt,MusicGain);
        SweepLevel+=((P.bWorking&&Run?1.f:0.f)-SweepLevel)*Ease(15,Dt);
        DriveLevel+=((Run&&(P.Vehicle||P.bJetting)?1.f:0.f)-DriveLevel)*Ease(12,Dt);
        if(Brush.IsValid())
        {
            Brush->SetVolumeMultiplier((.0001f+SweepLevel*.87f)*Level);
            Brush->SetPitchMultiplier(.93f+(P.Vehicle?P.Vehicle*.054f:P.Tool*.043f));
        }
        if(Motor.IsValid())
        {
            Motor->SetVolumeMultiplier((.0001f+DriveLevel*.42f)*Level);
            Motor->SetPitchMultiplier(.84f+FMath::Min(1.,P.Velocity.Size()*.00031));
        }
    }
    void Release()
    {
        for(auto L:{Music,Motor,Brush}) if(L.IsValid()) {L->Stop();L->DestroyComponent();}
        Waves.Empty();
    }
};

ASunPlayer::ASunPlayer()
{
    bAutoManageActiveCameraTarget=false;
    bEnableTouchEvents=true;
    bEnableTouchOverEvents=false;
    bEnableClickEvents=false;
}
void ASunPlayer::BeginPlay()
{
    Super::BeginPlay();
    Pilot.Warp(FVector::UpVector,FVector::ForwardVector);
    if(HasAuthority())
    {
        auto* Mode=GetWorld()->GetAuthGameMode<ASunMode>();
        if(!Mode||!Mode->Orb) return;
        Orb=Mode->Orb;
        Id=Mode->NextId++;
        if(IsLocalController())
        {
            Pilot=Mode->SavedPilot;
            bExists=Mode->bHasSave;
            bSkipSave=Mode->bTest;
        }
        else { bReady=false; return; }
    }
    else
    {
        bReady=false;
        Orb=MakeShared<FOrbit>();Orb->Init();
    }
    if(!IsLocalController()) return;
#if !UE_BUILD_SHIPPING
    if(FParse::Param(FCommandLine::Get(),TEXT("SolarJourney")))
    {
        ValidateCore();
        TestJourney();
        FPlatformMisc::RequestExit(false);
        return;
    }
#endif
    Options.Read();
#if !UE_BUILD_SHIPPING
    bCheck=FParse::Param(FCommandLine::Get(),TEXT("SolarCheck"));
    bDemo=FParse::Param(FCommandLine::Get(),TEXT("SolarDemo"));
    bTestCrew=FParse::Param(FCommandLine::Get(),TEXT("CrewTest"));
    if(bTestCrew&&FParse::Param(FCommandLine::Get(),TEXT("NullRHI"))) FParse::Value(FCommandLine::Get(),TEXT("CrewSize="),LoadCrew);
    bTestConnect=FParse::Param(FCommandLine::Get(),TEXT("SolarConnect"));
    bStress=FParse::Param(FCommandLine::Get(),TEXT("SolarStress"));
    if(bCheck||bDemo||bTestCrew||bTestConnect||bStress) {Options=FOptions{};bSkipSave=true;}
    bScoreCheck=bCheck&&FParse::Param(FCommandLine::Get(),TEXT("SolarScore"))&&FParse::Param(FCommandLine::Get(),TEXT("DeterministicAudio"));
    if(bScoreCheck) Options.Fx=0;
    if(bDemo||bScoreCheck)
    {
        FApp::SetUseFixedTimeStep(true);FApp::SetFixedDeltaTime(bDemo?1./60.:1./24.);
        Options.Frame=4;
    }
#endif
    bDiagnostics=FParse::Param(FCommandLine::Get(),TEXT("SunskimDiagnostics"))&&FParse::Param(FCommandLine::Get(),TEXT("RenderOffscreen"))&&GetNetMode()==NM_Standalone;
    if(bDiagnostics){bSkipSave=true;Options=FOptions{};}
    if(LoadCrew>1) Options.Frame=0;
    Options.Apply();
    IPlatformInputDeviceMapper::Get().GetOnInputDeviceConnectionChange().AddWeakLambda(this,
        [this](EInputDeviceConnectionState State,FPlatformUserId,FInputDeviceId)
        {
            if(State==EInputDeviceConnectionState::Disconnected&&Device==EDevice::Controller)
            {
                Keys.Release();
                SetDevice(EDevice::Desktop);
                if(bRunning&&Screen==EScreen::Play) SetScreen(EScreen::Pause);
                Notify(TEXT("Controller disconnected"));
            }
        });
    if(FParse::Param(FCommandLine::Get(),TEXT("TouchUI"))) {Device=EDevice::Fingers;Options.bTouch=true;}
    if(FParse::Param(FCommandLine::Get(),TEXT("PadUI"))) Device=EDevice::Controller;
    if(FParse::Param(FCommandLine::Get(),TEXT("NoSound"))==false)
    {
        Sounds=MakeShared<FSunSounds>(); Sounds->Init(this);
    }
    Stage=GetWorld()->SpawnActor<ASunStage>();
    if(!LoadCrew) Stage->Setup(this);
    SetViewTarget(Stage);
    LastLoad=Pilot.Load;
    LastTrips=Orb->Gear.Trips;LastGrade=Orb->Gear.Grade;LastRank=Orb->Gear.Purchased();
    LastRemaining=Orb->Remaining;
    if(HasAuthority())
    {
        if(GetNetMode()==NM_ListenServer||FParse::Param(FCommandLine::Get(),TEXT("PlayShift"))) StartShift();
        else SetScreen(EScreen::Title);
    }
    else
    {
        ServerInit();
        bRunning=true;
        SetScreen(EScreen::Play);
    }
    UE_LOG(LogTemp,Display,TEXT("SUNSKIM stage ready local=%d server=%d"),IsLocalController()?1:0,HasAuthority()?1:0);
#if !UE_BUILD_SHIPPING
    if(bCheck) ValidateCore();
#endif
}
void ASunPlayer::EndPlay(const EEndPlayReason::Type Reason)
{
    if(IsLocalController()&&HasAuthority()&&bRunning&&!bSkipSave&&Orb)
    {
        if(auto* Mode=GetWorld()->GetAuthGameMode<ASunMode>())
        {
            Mode->SettleGuests();
            Mode->SaveNow(this,true);
        }
    }
    IPlatformInputDeviceMapper::Get().GetOnInputDeviceConnectionChange().RemoveAll(this);
    if(Sounds) { Sounds->Release();Sounds.Reset(); }
    Super::EndPlay(Reason);
}
#if !UE_BUILD_SHIPPING
void ASunPlayer::TestScore()
{
    if(!TestStep)
    {
        CaptureMix(true);
        ++TestStep;
    }
    if(Sounds&&Sounds->CuesStarted<5&&TestClock<1000.f) return;
    if(!Sounds||!CheckMix||Sounds->Waves.Num()!=15||Sounds->CuesStarted!=5) ++CheckFailures;
    CaptureMix(false);
    UE_LOG(LogTemp,Display,TEXT("SUNTEST END failures=%d scoreSeconds=%.2f"),CheckFailures,TestClock);
    FPlatformMisc::RequestExit(false);
}
#endif
void ASunPlayer::Sfx(FName Key,float Gain,float Pitch)
{
    if(!Sounds||Options.Fx==0) return;
    if(auto* Wave=Sounds->Waves.Find(Key)) UGameplayStatics::PlaySound2D(this,Wave->Get(),Gain*Options.Fx*.069f,Pitch);
}
void ASunPlayer::Feedback(float Strength,float Seconds)
{
    if(Device==EDevice::Controller && IsLocalController() && !bSkipSave && Options.Rumble)
        PlayDynamicForceFeedback(FMath::Clamp(Strength*Options.Rumble/7.f,0.f,1.f),Seconds,true,false,false,true);
}
void ASunPlayer::PlayerTick(float Dt)
{
    Super::PlayerTick(Dt);
    if(!IsLocalController()||!Orb||!Stage) return;
    Clock+=Dt;ScreenAge+=Dt;
    MeterTime+=Dt;
    ++MeterFrames;
    if(MeterTime>=.5f)
    {
        MeterFPS=MeterFrames/MeterTime;
        MeterTime=0;MeterFrames=0;
    }
    ScanLeft=FMath::Max(0.f,ScanLeft-Dt);GradeTime=FMath::Max(0.f,GradeTime-Dt);
    ToastLeft=FMath::Max(0.f,ToastLeft-Dt);
    PickTime=FMath::Max(0.f,PickTime-Dt);
    PickupGlow=FMath::Max(0.f,PickupGlow-Dt);
    SellTime=FMath::Max(0.f,SellTime-Dt);
    if(GetViewTarget()!=Stage) SetViewTarget(Stage);
    UpdateLink();
    if(bDiagnostics) DiagnosticsTick(Dt);
#if !UE_BUILD_SHIPPING
    if(bCheck||bDemo||bTestCrew||bTestConnect||bStress) TestTick(Dt);
#endif
    FDrive Drive=ReadInput(Dt);
    if(bReady&&(Screen==EScreen::Play||(Pilot.Returning()&&GetNetMode()!=NM_Standalone)))
    {
        float OldLift=Pilot.Lift;
        const bool Flying=Pilot.Returning();
        Orb->Move(Pilot,Drive,Dt);
        if(Flying&&!Pilot.Returning()) {bReframe=true;Notify(Pilot.Load?TEXT("At the relay. Deposit your cargo."):Pilot.bCanResume?TEXT("Relay reached"):TEXT("Worksite reached"));}
        if(Pilot.Lift>0&&OldLift==0&&Drive.bJump) Sfx("Jump",.47f,1.13f);
        if(Pilot.Lift==0&&OldLift>0) { Sfx("Step",.68f,.69f);Feedback(.18f,.07f); }
        if(Pilot.Travel-LastStep>72.f&&Pilot.Lift==0&&!Pilot.Vehicle)
        {
            LastStep=Pilot.Travel; Sfx("Step",.37f,1.+FMath::Sin(Clock*15.)*.1);
        }
        // The game mode meters one shared filter after all pilots have moved.
        Pilot.bWorking=Orb->CanWork(Pilot);
        if(ScanLeft>0&&HintCell>=0&&Orb->CellsLeft[HintCell]!=1)
        {
            HintCell=Orb->Nearest(Pilot.Up);
            ScanTarget=HintCell>=0?FVector(Orb->Centers[HintCell]):FVector::ZeroVector;
        }
    }
    else { Pilot.bFiring=false;Pilot.bWorking=false; }
    UpdateCircuit(Dt);
    UpdateFinish();
    UpdateSync(Dt);
    if(Pilot.Load>LastLoad)
    {
        if(PickupGlow<.34f) Streak=0;
        Streak+=Pilot.Load-LastLoad;
        PickupGlow=.84f;EmptySweep=0;
        PickTime=.12f;
        if(Clock-LastDustSound>.159f)
        {
            Sfx("Dust",.29f,1.+.17f*FMath::Sin(Clock*5));LastDustSound=Clock;
        }
        if(Pilot.Load>=Orb->Gear.Capacity(Pilot.Vehicle)){Sfx("OK",.95f,1.26f);Feedback(.27f,.09f);}
    }
    else if(Pilot.bWorking) EmptySweep+=Dt;
    else EmptySweep=0;
    if(Pilot.Load<LastLoad) {Streak=0;PickupGlow=0;}
    LastLoad=Pilot.Load;
    if(LastBoom!=Orb->LaunchCount)
    {
        LastBoom=Orb->LaunchCount;
        SellTime=3.3f;Sfx("Launch",.76f);Sfx("Prize",.88f);
        ToastLeft=0;
    }
    if(LastBonus!=Orb->LatestBonus&&Orb->LatestSector>=0)
    {
        LastBonus=Orb->LatestBonus;
        Notify(FString(SectorName(Orb->LatestSector))+TEXT(" restored     +")+Digits(Campaign::SectorReward),3.5f);Sfx("Prize");
    }
    if(bRunning&&bReady&&LastGrade!=Orb->Gear.Grade)
    {
        LastGrade=Orb->Gear.Grade;GradeTime=6.5f;
        Sfx("Prize",1.1f);Feedback(.25f,.17f);
    }
    if(bRunning&&bReady&&Orb->Remaining==0&&!bWon)
    {
        bWon=true;SetScreen(EScreen::Victory);Sfx("Prize",1.3f,.86f);
        if(HasAuthority()) Interaction(EOrder::Save);
    }
    if(Sounds) Sounds->Tick(this,Dt);
    if(!LoadCrew) Stage->Advance(FMath::Min(.1f,Dt));
}
