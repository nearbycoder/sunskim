#include "SunGame.h"
#include "SunStage.h"
#if !UE_BUILD_SHIPPING
#include "Misc/CommandLine.h"
#include "Misc/App.h"
#include "Engine/Engine.h"
#include "InputKeyEventArgs.h"
#include "UnrealClient.h"
using namespace Sun;

// A repeatable 60 Hz play reel. The opening is an uninterrupted first shipment.
// Later shots jump among equipment levels and sectors. All views are real game cameras,
// rendered with the normal player, terrain masks, particles, UI and game audio.
void ASunPlayer::TestDemo(float Dt)
{
    if(TestClock<1.25f||FScreenshotRequest::IsScreenshotRequested()) return;
    constexpr int Frames=60*40;
    const int N=TestStep++;
    const double T=N/60.;
    int Skip=1;
    FParse::Value(FCommandLine::Get(),TEXT("DemoStride="),Skip);
    if(N==0)
    {
        CaptureMix(true);
        UE_LOG(LogTemp,Display,TEXT("SUNTEST DEMO start fixed_dt=%.7f stride=%d"),Dt,Skip);
    }
    if(N>=Frames)
    {
        CaptureMix(false);
        if(FMath::Abs(Dt-1.f/60.f)>.0001f||Screen!=EScreen::Title) ++CheckFailures;
        UE_LOG(LogTemp,Display,TEXT("SUNTEST END failures=%d demo=%d"),CheckFailures,N);
        FPlatformMisc::RequestExit(false);
        return;
    }
    const auto Key=[this](FKey K,bool Down)
    {
        InputKey(FInputKeyEventArgs::CreateSimulated(K,Down?IE_Pressed:IE_Released,Down?1.f:0.f));
    };
    const auto Tap=[&](FKey K){Key(K,true);Key(K,false);};
    auto Look=[&](double Pitch,double Yaw=0.)
    {
        Keys.Mouse.Y=(Pitch-Pilot.Pitch)*Ease(7.8,Dt)/.126;
        Keys.Mouse.X=Yaw*Dt/.126;
    };
    auto Finger=[&](int I,ETouchType::Type Type,double X,double Y)
    {
        InputTouch(FTouchId(INPUTDEVICEID_NONE,ETouchIndex::Type(I)),Type,FVector2D(X,Y)*InputScale,1.f,0);
    };
    auto ResetShot=[&](FVector Position,FVector Forward,float Pitch,bool Third,EDevice Input)
    {
        SetScreen(EScreen::Play);SetDevice(Input);
        Keys.Release();Options.bThird=Third;
        Pilot.Warp(Position,Forward);
        Pilot.Pitch=Pitch;
        ToastLeft=SellTime=ScanLeft=PickupGlow=0;
        bReframe=true;bPhoto=false;
        Stage->Motes.Reset();
    };
    auto& G=Orb->Gear;
    if(N==118) Tap(EKeys::Enter);
    if(N>=118&&N<465)
    {
        const double U=T-2.;
        Look(-27.+FMath::Sin(U*1.5)*4.,FMath::Sin(U*1.55)*23.);
        if(N==145) Key(EKeys::LeftMouseButton,true);
        if(N>=145)
        {
            Keys.Stick=FVector2D(.58*FMath::Cos(U*1.32),-.69);
            if(N==325) Keys.bRunLock=true;
        }
    }
    if(N==465)
    {
        UE_LOG(LogTemp,Display,TEXT("SUNTEST DEMO first tank=%d"),Pilot.Load);
        Keys.Release();Tap(EKeys::H);
    }
    if(N>=465&&N<645)
    {
        double Age=T-7.75;
        double Lift=FMath::Clamp((Age-1.38)*58.,0.,47.);
        Look(3.+Lift,Age<.83?22.:0.);
    }
    if(N==507)
    {
        Tap(EKeys::E);
        if(G.Trips!=1||G.Credits<195) ++CheckFailures;
        UE_LOG(LogTemp,Display,TEXT("SUNTEST DEMO shipment=%d"),G.Credits);
    }
    if(N==645) Tap(EKeys::Q);
    if(N==700)
    {
        Tap(EKeys::Enter);
        if(G.Tools!=1) ++CheckFailures;
    }
    if(N==753)
    {
        Tap(EKeys::Escape);
        ResetShot(Landing(-880.,-264.),FVector(1,.41,0),-16,false,EDevice::Controller);
        Key(EKeys::Gamepad_RightTrigger,true);
    }
    if(N>=753&&N<976)
    {
        const double U=T-12.55;
        Keys.Stick=FVector2D(.44,.88);
        Keys.Aim=FVector2D(U<1.5?.42:.19,.0);
        if(N==837) Tap(EKeys::Gamepad_FaceButton_Bottom);
    }
    if(N==976)
    {
        Keys.Release();Tap(EKeys::Gamepad_Special_Left);
        Focus=Selection=0;
    }
    if(N==1020||N==1065) Tap(EKeys::Gamepad_DPad_Down);
    if(N==1125)
    {
        Tap(EKeys::Gamepad_FaceButton_Bottom);
        Pilot.Pitch=3;ToastLeft=0;
        G.Tools=2;G.Jets=2;G.Pack=3;G.Width=1;
        Pilot.Tool=2;Pilot.Load=0;
        Keys.Release();Options.bThird=true;
        SetDevice(EDevice::Fingers);bReframe=true;
    }
    if(N==1140)
    {
        Finger(0,ETouchType::Began,161,ViewH-166);
        Finger(1,ETouchType::Began,ViewW-220,ViewH-159);
        Finger(1,ETouchType::Ended,ViewW-220,ViewH-159);
        Finger(2,ETouchType::Began,ViewW*.68,ViewH*.43);
    }
    if(N>=1140&&N<1350)
    {
        const double U=T-19.;
        Finger(0,ETouchType::Moved,135+50.*FMath::Sin(U*.7),ViewH-249);
        Finger(2,ETouchType::Moved,ViewW*.68-U*59,ViewH*.43+U*29);
        if(N==1192) Finger(3,ETouchType::Began,ViewW-86,ViewH-113);
        if(N==1238) Finger(3,ETouchType::Ended,ViewW-86,ViewH-113);
    }
    if(N==1350)
    {
        ResetShot(Landing(-1640.,-269.),FVector(1,.015,0),-13,true,EDevice::Controller);
        G.Vehicles=1;G.Credits=465;Pilot.Vehicle=1;Pilot.Load=0;
        Keys.bContinuous=true;
    }
    if(N>=1350&&N<1584)
    {
        const double Age=T-22.5;
        Keys.Stick=FVector2D(Age<1.2?-.072:Age<2.4?.50:-.31,.87);
        if(N==1458) Tap(EKeys::Gamepad_FaceButton_Bottom);
    }
    if(N==1584)
    {
        ResetShot(FaceDir(3,.718,.412),-ForwardAt(FaceDir(3,.718,.412)),-14,true,EDevice::Desktop);
        G.Vehicles=2;G.Width=3;G.Drones=2;G.Pack=4;Pilot.Vehicle=2;Pilot.Load=0;
        Keys.bContinuous=true;
        Key(EKeys::W,true);
    }
    if(N>=1584&&N<1884)
    {
        const double U=T-26.4;
        Look(-16.-FMath::Min(U,3.)*4.,32.0*FMath::Sin(U*1.13)+8.);
        if(N==1644) Key(EKeys::SpaceBar,true);
        if(N==1717) Key(EKeys::SpaceBar,false);
        if(N==1790) Key(EKeys::LeftShift,true);
    }
    if(N==1884)
    {
        ResetShot(Landing(-845,60),FVector(1,-.41,0),-21,false,EDevice::Desktop);
        G.Tools=3;Pilot.Vehicle=0;Pilot.Tool=3;Pilot.Load=0;
        Keys.bContinuous=true;
        Key(EKeys::D,true);
    }
    if(N>=1884&&N<2148)
    {
        const double Age=T-31.4;
        Look(-24.+7.*FMath::Sin(Age*1.86),-46.+14.*FMath::Cos(Age*1.64));
        if(N==1950) Tap(EKeys::F);
        if(N==2080) Key(EKeys::D,false);
    }
    if(N==2148)
    {
        Keys.Release();ToastLeft=ScanLeft=0;
        SetScreen(EScreen::Survey);Focus=Selection=0;
    }
    if(N==2202) Tap(EKeys::Down);
    if(N==2274)
    {
        bRunning=false;
        bExists=false;
        SetScreen(EScreen::Title);
        ToastLeft=SellTime=ScanLeft=0;
    }
    if(N%FMath::Max(Skip,1)==0) FrameShot(FString::Printf(TEXT("f%05d"),N));
}
#endif
