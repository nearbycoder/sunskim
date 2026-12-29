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
    auto& O=*Orb;
    auto& G=O.Gear;
    // Cut to a later campaign in memory. Advance the same surface, site
    // totals, blueprint and rank calculations used by a real save. Leave an
    // unworked apron by the relay so the last shot can sweep fresh dust.
    auto Checkpoint=[&](int Grade,bool Fit=true)
    {
        Keys.Release();
        if(Pilot.Load)
        {
            Pilot.Warp(Landing(530,-260),FVector::ForwardVector);
            if(!O.Sell(Pilot)) ++CheckFailures;
            Stage->LastShip=LastBoom=O.LaunchCount;
            Stage->LaunchTime=30;
        }
        const int Start=O.Cleaned();
        const int Target=Grade==71?int(int64(O.Total)*976/1000):Campaign::Threshold(O.Total,Grade);
        for(int I=Cells-1;I>=0&&O.Cleaned()<Target;--I)
        {
            if(I<Area&&FMath::Abs(I%Side-Side/2)<190&&FMath::Abs(I/Side-Side/2)<190) continue;
            O.Expose(I,false);
        }
        const int Added=O.Cleaned()-Start;
        G.Shipped+=Added;G.Credits+=Added;
        G.Trips+=FMath::Max(1,Added/G.Capacity());
        O.FinishParts();
        if(Fit) O.Buy(INDEX_NONE,Campaign::Ranks);
        LastGrade=G.Grade;LastRank=G.Purchased();LastBonus=O.LatestBonus;
        LastLoad=0;Pilot.bCanResume=false;
        GradeTime=0;SellTime=0;
        if(G.Grade!=Grade||G.Shipped+O.InTransit()!=O.Cleaned()) ++CheckFailures;
        UE_LOG(LogTemp,Display,TEXT("SUNTEST DEMO cut grade=%d clean=%.2f%% tuned=%d in_transit=%d"),
            G.Grade,100.*O.Progress(),G.Purchased(),O.InTransit());
    };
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
    if(N>=465&&N<694&&!Pilot.Returning())
    {
        const FVector Target=N<=597?Ground(FOrbit::Pad(),194.):Stage->CourierPose.TransformPosition(FVector(0,0,164));
        const FVector Aim=(Target-Pilot.Point()-Pilot.Up*EyeHeight).GetSafeNormal();
        const double Angle=FMath::Atan2(Pilot.Right()|Aim,Pilot.Front|Aim);
        const double Pitch=FMath::RadiansToDegrees(FMath::Asin(Aim|Pilot.Up));
        Look(Pitch-3.,(FMath::RadiansToDegrees(Angle)+8.)*Ease(10.,Dt)/Dt);
    }
    if(N==597)
    {
        Tap(EKeys::E);
        if(G.Trips!=1||G.Credits<195) ++CheckFailures;
        UE_LOG(LogTemp,Display,TEXT("SUNTEST DEMO shipment=%d"),G.Credits);
    }
    if(N==694)
    {
        Checkpoint(6,false);
        Tap(EKeys::Q);
    }
    if(N==716) Tap(EKeys::B);
    if(N==744)
    {
        Tap(EKeys::J);
        if(Screen!=EScreen::Blueprints||G.Purchased()!=192) ++CheckFailures;
    }
    if(N==780)
    {
        ResetShot(Landing(-980,-3330),FVector(-.84,.54,0),-21,false,EDevice::Controller);
        Pilot.Tool=4;
        Key(EKeys::Gamepad_RightTrigger,true);
    }
    if(N==821)
    {
        Key(EKeys::Gamepad_RightTrigger,false);
        Tap(EKeys::Gamepad_DPad_Left);
        if(Screen!=EScreen::Construction||!Pilot.Load) ++CheckFailures;
    }
    if(N==875)
    {
        Tap(EKeys::Gamepad_FaceButton_Bottom);
        if(O.Lines.Num()!=1) ++CheckFailures;
        Options.bThird=true;bReframe=true;
    }
    if(N>=875&&N<947)
    {
        const FVector ToRelay=Reject(FOrbit::Home(),Pilot.Up).GetSafeNormal();
        const double Angle=FMath::Atan2(Pilot.Right()|ToRelay,Pilot.Front|ToRelay);
        Look(-12.,FMath::RadiansToDegrees(Angle)*Ease(4.2,Dt)/Dt);
    }
    if(N==947)
    {
        Keys.Aim.X=0;
        Pilot.Front=Reject(FOrbit::Home(),Pilot.Up).GetSafeNormal();
        Pilot.Pitch=-12;
        Tap(EKeys::Gamepad_FaceButton_Left);
        if(!O.InTransit()||Pilot.Load) ++CheckFailures;
        UE_LOG(LogTemp,Display,TEXT("SUNTEST DEMO belt=%d cargo=%d eta=%.2fs"),O.Lines.Num(),O.InTransit(),O.TransitTime(0));
    }
    if(N>=969&&N<1074) Keys.Stick=FVector2D(.19,.75);
    if(N==1074)
    {
        Checkpoint(13);
        ResetShot(Landing(-3530,-1120),FVector(1,-.37,0),-1,true,EDevice::Fingers);
        Pilot.Tool=2;
    }
    if(N==1082)
    {
        Finger(0,ETouchType::Began,161,ViewH-166);
        Finger(1,ETouchType::Began,ViewW-220,ViewH-159);
        Finger(1,ETouchType::Ended,ViewW-220,ViewH-159);
        Finger(2,ETouchType::Began,ViewW*.68,ViewH*.43);
    }
    if(N>=1082&&N<1320)
    {
        const double U=(N-1082)/60.;
        Finger(0,ETouchType::Moved,188+25.*FMath::Sin(U*.7),ViewH-236);
        Finger(2,ETouchType::Moved,ViewW*.68+U*33,ViewH*.43+U*21);
        if(N==1192) Finger(3,ETouchType::Began,ViewW-86,ViewH-113);
        if(N==1238) Finger(3,ETouchType::Ended,ViewW-86,ViewH-113);
    }
    if(N==1320)
    {
        UE_LOG(LogTemp,Display,TEXT("SUNTEST DEMO touch load=%d belt_left=%d"),Pilot.Load,O.InTransit());
        if(!Pilot.Load||O.InTransit()) ++CheckFailures;
        Checkpoint(46);
        ResetShot(O.Lost[17],ForwardAt(O.Lost[17]),-12,true,EDevice::Controller);
        Tap(EKeys::Gamepad_FaceButton_Left);
        if(!G.Found(17)) ++CheckFailures;
        Tap(EKeys::Gamepad_DPad_Down);Activate(PaintEntry);
        Selection=1;
        if(Screen!=EScreen::PaintShop) ++CheckFailures;
    }
    if(N==1392)
    {
        Tap(EKeys::Gamepad_FaceButton_Bottom);
        if(Options.Finish!=1) ++CheckFailures;
        Routes[1].Prepare(O,1);
        const FVector Arch=Routes[1].Points[0];
        const FVector Near=Offset(Arch,Reject(FaceDir(1,.5,.5),Arch).GetSafeNormal()*2320.);
        ResetShot(Near,Arch,-6,true,EDevice::Controller);
        Pilot.Vehicle=5;
        Tap(EKeys::Gamepad_Special_Left);
        Tap(EKeys::Gamepad_FaceButton_Top);
        if(Lap.Sector!=1) ++CheckFailures;
        ToastLeft=0;
        Key(EKeys::Gamepad_RightTrigger,true);
    }
    if(N>=1392&&N<1554)
    {
        const FVector ToGate=Reject(Routes[1].Points[Lap.Next%Circuit::Gates],Pilot.Up).GetSafeNormal();
        const double Angle=FMath::Atan2(Pilot.Right()|ToGate,Pilot.Front|ToGate);
        const double Turn=FMath::Clamp(Angle*1.85,-.83,.83);
        Keys.Stick=FVector2D(Turn,.99);Keys.bRunLock=true;
    }
    if(N==1554)
    {
        UE_LOG(LogTemp,Display,TEXT("SUNTEST DEMO finish=%d route=%d gates=%d cargo=%d"),Pilot.Finish,Lap.Sector,Lap.Next,Pilot.Load);
        if(!Pilot.Load||Lap.Next<1||Pilot.Finish!=1) ++CheckFailures;
        Lap.Clear();
        Checkpoint(60);
        ResetShot(Landing(-3890,4110),FVector(1,.55,0),-7,true,EDevice::Desktop);
        Pilot.Vehicle=6;
        Keys.bContinuous=true;Key(EKeys::W,true);
    }
    if(N>=1554&&N<1854)
    {
        const double U=(N-1554)/60.;
        Look(-7.-FMath::Min(U,3.)*3.,21.*FMath::Sin(U*1.4)-8.);
        if(N==1624) Key(EKeys::SpaceBar,true);
        if(N==1688) Key(EKeys::SpaceBar,false);
        if(N==1740) Key(EKeys::LeftShift,true);
    }
    if(N==1854)
    {
        if(!Pilot.Load) ++CheckFailures;
        Checkpoint(71);
        ResetShot(Landing(-2380,2950),FVector(1,-.41,0),-21,false,EDevice::Desktop);
        Pilot.Vehicle=0;Pilot.Tool=7;
        Keys.bContinuous=true;Key(EKeys::D,true);
    }
    if(N>=1854&&N<2148)
    {
        const double Age=(N-1854)/60.;
        Look(-24.+7.*FMath::Sin(Age*1.86),-34.+14.*FMath::Cos(Age*1.64));
        if(N==1900) Tap(EKeys::F);
        if(N==2032) Keys.Release();
        if(N==2040)
        {
            const int Before=Pilot.Load;
            Tap(EKeys::V);
            if(!O.RemoteReady()||O.CanSell(Pilot)||!Before||Pilot.Load||O.LastShipment!=Before*4/5) ++CheckFailures;
            UE_LOG(LogTemp,Display,TEXT("SUNTEST DEMO remote=%.2f%% cargo=%d paid=%d"),100.*O.Progress(),Before,O.LastShipment);
        }
    }
    if(N==2148)
    {
        Keys.Release();ToastLeft=ScanLeft=0;
        Tap(EKeys::Tab);
    }
    if(N==2202) {Tap(EKeys::Right);Selection=SitesPerSector;}
    if(N==2274)
    {
        bRunning=false;
        bExists=false;
        Orb->ResetShift();Stage->LastShip=LastBoom=0;Stage->LaunchTime=30;
        SetScreen(EScreen::Title);
        ToastLeft=SellTime=ScanLeft=0;
    }
    if(N%FMath::Max(Skip,1)==0) FrameShot(FString::Printf(TEXT("f%05d"),N));
}
#endif
