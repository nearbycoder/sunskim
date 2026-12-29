#include "SunGame.h"
#include "SunStage.h"
#include "Engine/World.h"
#include "Engine/GameViewportClient.h"
#include "UnrealClient.h"
#include "Misc/FileHelper.h"
#include "Misc/CommandLine.h"
#include "Misc/Paths.h"
#include "InputKeyEventArgs.h"
#include "GenericPlatform/GenericPlatformInputDeviceMapper.h"
#include "HAL/PlatformMisc.h"
#include "HAL/FileManager.h"
#include "HAL/IConsoleManager.h"

using namespace Sun;

#if !UE_BUILD_SHIPPING
void ASunPlayer::FrameShot(const FString& Name)
{
    if(CheckDir.IsEmpty())
    {
        if(!FParse::Value(FCommandLine::Get(),TEXT("SolarDir="),CheckDir))
            CheckDir=FPaths::ConvertRelativePathToFull(FPaths::ProjectSavedDir()/TEXT("Shots"));
        IFileManager::Get().MakeDirectory(*CheckDir,true);
    }
    FScreenshotRequest::RequestScreenshot(CheckDir/(Name+TEXT(".png")),false,false);
    UE_LOG(LogTemp,Display,TEXT("SUNSKIM FRAME %s"),*Name);
}
void ASunPlayer::ValidateCore()
{
    FOrbit Trial;Trial.Init();
    FPilot Peer;
    int Fail=0;
    auto Check=[&](bool Good,const TCHAR* Label)
    {
        UE_LOG(LogTemp,Display,TEXT("SUNTEST %s %s"),Good?TEXT("PASS"):TEXT("FAIL"),Label);
        if(!Good) ++Fail;
    };
    int Bad=0;
    for(int i=0;i<Cells;i+=31)
    {
        int F=i/Area;
        FVector D(Trial.Centers[i]);
        auto U=UV(F,D);
        if(FaceAt(D)!=F||int(U.X*Side)!=i%Side||int(U.Y*Side)!=(i%Area)/Side) ++Bad;
    }
    Check(!Bad,TEXT("All face projections round trip"));
    int Start=Trial.Remaining;
    FVector Seam=FaceDir(2,.999,.5);
    int Clean=Trial.Brush(Seam,222.,3000);
    Check(Trial.Remaining==Start-Clean && Clean>88 && Trial.Brush(Seam,222.,3000)==0,TEXT("Brush clears connected seams exactly once"));
    FRandomStream ScanStream(8114);
    int Mismatch=0;
    for(int t=0;t<60;++t)
    {
        const FVector V=ScanStream.VRand();
        const int Filter=t%7-1;
        Trial.Brush(V,ScanStream.FRandRange(50.f,1200.f),6500,false);
        float D=5.f;
        int Exact=-1;
        for(int i=Filter<0?0:Filter*Area;i<(Filter<0?Cells:(Filter+1)*Area);++i)
        {
            if(Trial.CellsLeft[i]!=1) continue;
            float Dist=(Trial.Centers[i]-FVector3f(V)).SizeSquared();
            if(Dist<D){D=Dist;Exact=i;}
        }
        if(Trial.Nearest(V,Filter)!=Exact) ++Mismatch;
    }
    Check(!Mismatch,TEXT("Scanner agrees with a full search for all 60 routes"));
    Trial.RestoreSurface();
    TArray<FVector> Points;
    for(int Hz:{30,60,120,144})
    {
        FPilot Agent;
        Agent.Warp(FVector::UpVector,FVector::ForwardVector);
        for(int Frame=0;Frame<Hz*6;++Frame)
        {
            FDrive In;In.Move=FVector2D(0,1);In.Look=FVector2D(72./Hz,0.);In.bJump=Frame==0;
            Trial.Move(Agent,In,1.f/Hz);
        }
        Points.Add(Agent.Up);
        Check(Agent.Valid()&&Agent.Lift==0&&Agent.Travel>2300,TEXT("Movement, jump and landing"));
    }
    float Peak=0;
    for(auto End:Points) Peak=FMath::Max<double>(Peak,Distance(Points[0],End));
    UE_LOG(LogTemp,Display,TEXT("SUNTEST max 6s route error %.3f cm"),Peak);
    Check(Peak<15,TEXT("30 to 144 Hz movement agreement"));
    Peer.Warp(FVector::UpVector,FVector::ForwardVector);
    for(int n=0;n<1440;++n)
    {
        FDrive Fire;Fire.bFire=true;Fire.Move=FVector2D(.65,.65);Fire.Look=FVector2D(.7,0);
        Trial.Move(Peer,Fire,1.f/120);Trial.Work(Peer,1.f/120);
    }
    Check(Peer.Load==Trial.Gear.Capacity(),TEXT("Cargo stops at capacity"));
    Peer.Warp(Landing(562,-271),FVector::ForwardVector);
    Check(Trial.Sell(Peer)==220&&Peer.Load==0&&Trial.Gear.Credits==220,TEXT("Shipment credited once"));
    Check(Trial.Sell(Peer)==0&&Trial.Gear.Buy(0,0)&&!Trial.Gear.Buy(0,0),TEXT("No double sell or overdraft"));
    Trial.Gear.Credits=360000;
    for(int k=0;k<ShopItems;++k)
    {
        for(int j=0;j<8;++j) {if(k==4&&j) break; if(!Trial.Gear.Buy(k,0)) break;}
    }
    auto& G=Trial.Gear;
    Check(G.Tools==3&&G.Jets==3&&G.Pack==6&&G.Width==4&&G.Vehicles==2&&G.Drones==3,TEXT("All equipment upgrades"));
    Peer.Warp(FaceDir(3,.39,.74),FVector::RightVector);
    Check(Trial.Deploy(Peer)&&!Trial.Deploy(Peer)&&Trial.Depots.Num()==2,TEXT("Relay placement"));
    for(auto D:Trial.Lost)
    {
        Peer.Warp(D,ForwardAt(D));Trial.Recover(Peer);
    }
    Check(Trial.Gear.Relics()==12,TEXT("All sun cores"));
    auto Before=Trial.Remaining;
    Trial.Update(.2f);
    Check(Trial.Remaining<Before,TEXT("Drones contribute"));
    const FString Slot=TEXT("SunskimTest_")+FGuid::NewGuid().ToString(EGuidFormats::Digits);
    FOrbit Load;Load.Init();
    FPilot Loaded;
    Check(Trial.Save(Peer,Slot)&&Load.Load(Loaded,Slot)&&Load.Gear.Credits==Trial.Gear.Credits&&Load.CellsLeft==Trial.CellsLeft&&Load.Depots==Trial.Depots&&Loaded.Up==Peer.Up,TEXT("Profile and cellular save exact round trip"));
    FString File=FPaths::ProjectSavedDir()/TEXT("SaveGames")/(Slot+TEXT(".sun"));
    Trial.Save(Peer,Slot);
    FFileHelper::SaveStringToFile(TEXT("bad"),*File);
    Check(Load.Load(Loaded,Slot)&&Load.Remaining==Trial.Remaining,TEXT("Fallback after save corruption"));
    Trial.Save(Peer,Slot);
    FFileHelper::SaveStringToFile(TEXT("bad"),*File);
    Check(Load.Load(Loaded,Slot)&&Load.Remaining==Trial.Remaining,TEXT("Recovered backup survives another interrupted save"));
    IFileManager::Get().Delete(*File);
    IFileManager::Get().Delete(*(File+TEXT(".previous")));
    for(int i=0;i<Cells-1100;++i) Load.Expose(i,false);
    for(int t=0;t<46;++t) Load.Update(.2f);
    Check(!Load.Remaining&&Load.Gear.Claimed==63&&Load.Progress()==1.f,TEXT("Final cleanup and six rewards"));
    CheckFailures+=Fail;
    UE_LOG(LogTemp,Display,TEXT("SUNTEST CORE failures=%d"),Fail);
}
void ASunPlayer::TestInput()
{
    auto Check=[this](bool Good,const TCHAR* Label)
    {
        if (!Good) ++CheckFailures;
        UE_LOG(LogTemp,Display,TEXT("SUNTEST %s %s"),Good?TEXT("PASS"):TEXT("FAIL"),Label);
    };
    // Run through the engine's viewport + input-device routing in game and packaged builds.
    auto* GameView=GetWorld()->GetGameViewport();
    const FInputDeviceId DeviceId=IPlatformInputDeviceMapper::Get().GetDefaultInputDevice();
    auto Key=[&](FKey K,bool Down=true)
    {
        GameView->InputKey(FInputKeyEventArgs::CreateSimulated(K,Down?IE_Pressed:IE_Released,Down?1.f:0.f,1,DeviceId,false,GameView->Viewport));
    };
    auto Press=[&](FKey K){Key(K);Key(K,false);};
    auto Repeat=[&](FKey K)
    {
        GameView->InputKey(FInputKeyEventArgs::CreateSimulated(K,IE_Repeat,1.f,1,DeviceId,false,GameView->Viewport));
    };
    auto Analog=[&](FKey K,float Value)
    {
        GameView->InputAxis(FInputKeyEventArgs(GameView->Viewport,DeviceId,K,Value,GetWorld()->GetDeltaSeconds(),1,FPlatformTime::Cycles64()));
    };
    auto Touch=[&](int I,ETouchType::Type Type,FVector2D V)
    {
        GameView->InputTouch(GameView->Viewport,FTouchId(DeviceId,ETouchIndex::Type(I)),Type,V*InputScale,1.f,FPlatformTime::Cycles64());
    };
    auto Tap=[&](int I,int Button)
    {
        for(const auto& B:Buttons) if(B.Action==Button)
        {
            FVector2D V=B.Bounds.GetCenter();
            Touch(I,ETouchType::Began,V);
            Touch(I,ETouchType::Ended,V);
            return;
        }
        Check(false,TEXT("Expected touch target"));
    };
    auto FitsScreen=[this](const FVector& Point)
    {
        FVector2D Location;
        if(!ProjectWorldLocationToScreen(Point,Location)) return false;
        Location/=InputScale;
        return Location.X>=2&&Location.X<=ViewW-2&&Location.Y>=2&&Location.Y<=ViewH-2;
    };
    auto FitsMesh=[&](const TCHAR* Prefix)
    {
        int Samples=0;
        for(const auto& Pair:Stage->Parts)
        {
            if(!Pair.Key.StartsWith(Prefix)||!Pair.Value->IsVisible()) continue;
            const auto* Section=Pair.Value->GetProcMeshSection(0);
            if(!Section) return false;
            const auto& Verts=Section->ProcVertexBuffer;
            const auto& Transform=Pair.Value->GetComponentTransform();
            const int Stride=FMath::Max(1,Verts.Num()/192);
            for(int i=0;i<Verts.Num();i+=Stride)
            {
                ++Samples;
                if(!FitsScreen(Transform.TransformPosition(Verts[i].Position))) return false;
            }
        }
        return Samples>=64;
    };
    auto GlobeFits=[&]()
    {
        // Trace the projected limb, with a small allowance for the highest ridges.
        const double R=Radius*1.04,D=Stage->View.Location.Size();
        if(D<=R) return false;
        const double Cos=R/D,Sin=FMath::Sqrt(1.-Cos*Cos);
        for(int i=0;i<48;++i)
        {
            double Theta=2.*UE_PI*i/48.;
            FVector SideDir=Stage->SmoothRot.RotateVector({0.,FMath::Cos(Theta),FMath::Sin(Theta)});
            if(!FitsScreen(R*(Stage->MapNormal*Cos+SideDir*Sin))) return false;
        }
        return true;
    };
    auto AllButtonsReachable=[this]()
    {
        if(Buttons.IsEmpty()) return false;
        for(const auto& B:Buttons)
        {
            if(B.Bounds.Min.X<0||B.Bounds.Min.Y<0||B.Bounds.Max.X>ViewW||B.Bounds.Max.Y>ViewH) return false;
            if(Hit(B.Bounds.GetCenter())!=B.Action) return false;
        }
        return true;
    };
    auto Shot=[&](const TCHAR* Text){FrameShot(Text);};
    auto Hold=[&](float Seconds){BlockUntil=TestClock+Seconds;};
    Hold(.32f);
    switch(TestStep++)
    {
        case 0:
            Check(Stage->LiftPath.Num()==100&&FMath::IsNearlyEqual(Stage->LiftPath[99].X,182.f,.001f),TEXT("Bloodshot 100-frame motion track"));
            Check(FitsMesh(TEXT("pilot0/"))&&AllButtonsReachable(),TEXT("Title pilot and start controls fit the viewport"));
            Shot(TEXT("01-Title"));break;
        case 1:
            Key(EKeys::Gamepad_DPad_Down);
            Repeat(EKeys::Gamepad_DPad_Down);
            Key(EKeys::Gamepad_DPad_Down,false);
            Repeat(EKeys::Gamepad_FaceButton_Bottom);
            Check(Screen==EScreen::Title&&Selection==2,TEXT("Held D-pad navigates without repeating confirm"));
            Press(EKeys::Gamepad_FaceButton_Bottom);break;
        case 2:
            Check(Device==EDevice::Controller&&Screen==EScreen::Guide,TEXT("Xbox D-pad and A navigation"));
            Shot(TEXT("02-GuidePad"));break;
        case 3: Press(EKeys::Gamepad_FaceButton_Right);Press(EKeys::Enter);break;
        case 4:
            Check(Screen==EScreen::Play&&Device==EDevice::Desktop,TEXT("Xbox B then keyboard start"));
            Shot(TEXT("03-Play"));
            break;
        case 5:
            CheckPosition=Pilot.Up;
            Key(EKeys::A); Key(EKeys::LeftMouseButton); Analog(EKeys::MouseY,-166);
            Hold(.8f);break;
        case 6:
            Check(Pilot.Load>10&&Distance(CheckPosition,Pilot.Up)>140&&Pilot.Pitch<-18,TEXT("Keyboard movement, raw mouse pitch and hold sweep"));
            Shot(TEXT("04-Sweep"));break;
        case 7:
            Key(EKeys::A,false);Key(EKeys::LeftMouseButton,false);Keys.Release(); Pilot.Warp(FVector::UpVector,FVector::ForwardVector);
            Analog(EKeys::Gamepad_RightX,.058f);Analog(EKeys::Gamepad_LeftY,.102f);
            CheckPosition=Pilot.Up;break;
        case 8:
            Check(Distance(CheckPosition,Pilot.Up)<.1&&Pilot.Front.X>.9999,TEXT("Radial dead zone rejects drift"));
            Analog(EKeys::Gamepad_LeftY,.79f);Analog(EKeys::Gamepad_RightX,.73f);
            Analog(EKeys::Gamepad_RightTriggerAxis,.95f);Press(EKeys::Gamepad_FaceButton_Bottom);
            PreviousCount=Pilot.Load; Hold(.64f);break;
        case 9:
            Check(Pilot.Lift>10&&Distance(CheckPosition,Pilot.Up)>100&&FMath::Abs(Pilot.Front.Y)>.25&&Pilot.Load>PreviousCount,TEXT("Analog movement, aiming, RT and jump"));
            Shot(TEXT("05-Xbox"));break;
        case 10:
            Analog(EKeys::Gamepad_LeftY,0);Analog(EKeys::Gamepad_RightX,0);
            Analog(EKeys::Gamepad_RightTriggerAxis,0);Press(EKeys::Gamepad_FaceButton_Top);
            break;
        case 11:
            Check(Screen==EScreen::Workshop,TEXT("Xbox Y opens workshop"));
            if(Portrait()) for(int i=0;i<4;++i) Press(EKeys::Gamepad_DPad_Down);
            else Press(EKeys::Gamepad_DPad_Right);
            Check(Selection==4&&AllButtonsReachable(),TEXT("Every workshop item is reachable in this layout"));
            if(Portrait()) for(int i=0;i<4;++i) Press(EKeys::Gamepad_DPad_Up);
            else Press(EKeys::Gamepad_DPad_Left);
            Shot(TEXT("06-Shop"));break;
        case 12:
            Press(EKeys::Gamepad_FaceButton_Right);Press(EKeys::H);break;
        case 13:
            Check(Orb->CanSell(Pilot),TEXT("Relay recall reaches delivery area"));
            PreviousCount=Pilot.Load;Press(EKeys::E);
            Check(Pilot.Load==0&&Orb->Gear.Credits==PreviousCount,TEXT("Input action sells at full price"));
            Pilot.Warp(FVector::UpVector,FVector::ForwardVector);Pilot.Pitch=5;
            Hold(.74f);break;
        case 14: Shot(TEXT("07-Courier"));break;
        case 15:
            Pilot.Warp(FaceDir(0,.36,.615),FVector::ForwardVector);
            ToastLeft=SellTime=0;
            Touch(0,ETouchType::Began,{230,ViewH-124});
            Touch(0,ETouchType::Ended,{230,ViewH-124});
            break;
        case 16:
            Check(Device==EDevice::Fingers&&Buttons.Num()>=12,TEXT("Touch HUD is selectable"));
            Check(AllButtonsReachable(),TEXT("Touch buttons fit the viewport and accept a centre tap"));
            CheckPosition=Pilot.Up; Tap(3,Cmd::Work);
            Touch(0,ETouchType::Began,{159,ViewH-169});
            Touch(0,ETouchType::Moved,{196,ViewH-251});
            Touch(1,ETouchType::Began,{ViewW*.63,ViewH*.46});
            Touch(1,ETouchType::Moved,{ViewW*.63+117,ViewH*.46+80});
            Touch(2,ETouchType::Began,{ViewW-86,ViewH-113});
            Hold(.65f);break;
        case 17:
            Check(Keys.bContinuous&&Pilot.Load>0&&Distance(CheckPosition,Pilot.Up)>100&&Pilot.Pitch<-14&&Pilot.Lift>5,TEXT("Simultaneous touch move, swipe, jump and sweep"));
            Shot(TEXT("08-Touch")); break;
        case 18:
            for(int j=0;j<3;++j) Touch(j,ETouchType::Ended,Keys.Fingers[j].Now);
            Check(Keys.TouchMove.IsNearlyZero()&&!Keys.bJumpTouch&&Keys.RightFinger==-1,TEXT("All fingers released cleanly"));
            Tap(3,Cmd::Work);Tap(3,Cmd::Map);break;
        case 19:
            Check(Screen==EScreen::Survey,TEXT("Touch map"));
            Check(GlobeFits()&&AllButtonsReachable(),TEXT("Travel globe and destinations fit the viewport"));
            Shot(TEXT("09-Atlas"));break;
        case 20: Tap(1,2);break;
        case 21:
            Check(Screen==EScreen::Play&&FaceAt(Pilot.Up)==2,TEXT("Tapping a sector travels there"));
            Orb->Gear.Credits=310000;
            Tap(0,Cmd::Shop);break;
        case 22:
            Tap(1,0);Tap(1,0);Tap(1,1);Tap(1,2);Tap(1,3);
            Check(Orb->Gear.Tools==2&&Pilot.Tool==2&&Orb->Gear.Jets==1,TEXT("Touch purchases and tool equip"));
            break;
        case 23: Tap(1,Cmd::Back);break;
        case 24:
            Press(EKeys::Gamepad_RightShoulder);
            Check(Pilot.Tool==0,TEXT("Shoulder cycles tools"));
            Press(EKeys::Gamepad_LeftShoulder);Press(EKeys::Gamepad_DPad_Right);
            Pilot.Warp(Landing(-290,-110),FVector::ForwardVector);
            Keys.bContinuous=true;ToastLeft=0;Hold(.74f);break;
        case 25:
            Check(Pilot.Tool==2&&Options.bThird,TEXT("Previous tool and third person"));Shot(TEXT("10-Pilot"));break;
        case 26: Press(EKeys::Gamepad_DPad_Down);break;
        case 27: Shot(TEXT("11-Garage"));break;
        case 28: Press(EKeys::Gamepad_DPad_Down);Press(EKeys::Gamepad_FaceButton_Bottom);break;
        case 29: Check(Screen==EScreen::Workshop&&Selection==5,TEXT("Locked vehicle links to workshop"));Press(EKeys::Gamepad_FaceButton_Bottom);break;
        case 30:
            Check(Pilot.Vehicle==1&&Orb->Gear.Vehicles==1,TEXT("Purchase rover"));
            Press(EKeys::Gamepad_FaceButton_Right);Pilot.Warp(Landing(-944,-422),FVector(.99,.285,0));ToastLeft=0;
            Keys.bContinuous=true;Key(EKeys::W);Hold(.77f);break;
        case 31: Shot(TEXT("12-Bumble")); Key(EKeys::W,false);break;
        case 32: Interaction(EOrder::Upgrade,6);Pilot.Warp(Landing(-1580,-188),FVector::ForwardVector);
            Pilot.Pitch=-13; Key(EKeys::W);Keys.bContinuous=true;ToastLeft=0;Hold(1);break;
        case 33:
            Check(FitsMesh(TEXT("garage2/body2")),TEXT("Glider wings fit the chase view"));
            Shot(TEXT("13-Manta"));Key(EKeys::W,false);break;
        case 34:
            Keys.Release();Interaction(EOrder::Upgrade,0);Interaction(EOrder::SelectTool,3);
            Options.bThird=false;Pilot.Warp(Landing(-1010,-72),FVector::ForwardVector);Pilot.Pitch=-19;
            ToastLeft=0;Keys.bContinuous=true;Hold(.78f);break;
        case 35: Shot(TEXT("14-Lance"));break;
        case 36: Press(EKeys::Escape);break;
        case 37: Shot(TEXT("15-Pause"));break;
        case 38: Press(EKeys::Down);Press(EKeys::Down);Press(EKeys::Enter);break;
        case 39: Shot(TEXT("16-Settings"));break;
        case 40:
            Press(EKeys::Escape);Press(EKeys::Escape);Press(EKeys::F);
            Hold(.52f);break;
        case 41:Shot(TEXT("17-Scan"));break;
        case 42:
            Interaction(EOrder::Upgrade,4);Interaction(EOrder::Build);
            Check(Orb->Depots.Num()>=2,TEXT("Portable relay installed during play"));
            SetScreen(EScreen::Link);break;
        case 43:Shot(TEXT("18-Link"));break;
        case 44:Activate(1);break;
        case 45:Shot(TEXT("19-Join"));break;
        case 46:
            SetScreen(EScreen::Play);Pilot.Warp(FVector::UpVector,FVector::ForwardVector);
            for(int i=0;i<Cells;++i) Orb->Expose(i,false);
            Hold(.74f);break;
        case 47:
            Check(Screen==EScreen::Victory,TEXT("100 percent ends shift"));
            Check(GlobeFits()&&AllButtonsReachable(),TEXT("Victory orbit and actions fit the viewport"));
            ToastLeft=0;Shot(TEXT("20-Win"));break;
        case 48: Activate(1);break;
        case 49: Shot(TEXT("21-Restart"));break;
        case 50: Activate(1);break;
        case 51: Check(Orb->Remaining==Orb->Total&&Orb->Gear.Credits==0&&Pilot.Load==0,TEXT("Confirmed restart clears session"));break;
        case 52:
            Key(EKeys::Gamepad_RightTrigger);
            Check(ReadInput(1.f/120).bFire,TEXT("Digital-only controller can sweep"));
            Key(EKeys::Gamepad_RightTrigger,false);
            Analog(EKeys::Gamepad_RightTriggerAxis,.18f);Key(EKeys::Gamepad_RightTrigger);
            Check(!ReadInput(1.f/120).bFire,TEXT("XInput digital event cannot bypass the RT dead zone"));
            Analog(EKeys::Gamepad_RightTriggerAxis,.62f);
            Check(Keys.bTrigger&&Device==EDevice::Controller,TEXT("Right trigger starts a sweep"));
            Analog(EKeys::Gamepad_RightTriggerAxis,.21f);
            Check(Keys.bTrigger,TEXT("Trigger hysteresis keeps the brush running"));
            Analog(EKeys::Gamepad_RightTriggerAxis,.07f);
            Check(!Keys.bTrigger&&!ReadInput(1.f/120).bFire,TEXT("Right trigger releases fully"));
            Key(EKeys::Gamepad_RightTrigger,false);
            Press(EKeys::One);
            Options.AimDead=32;
            Analog(EKeys::Gamepad_RightY,.285f);
            Press(EKeys::Gamepad_RightStick_Up);
            Check(Device==EDevice::Desktop&&ReadInput(1.f/60).Look.IsNearlyZero(),TEXT("Drift below the configured dead zone keeps keyboard prompts"));
            Analog(EKeys::Gamepad_RightY,.69f);
            Check(Device==EDevice::Controller&&ReadInput(1.f/60).Look.Y>0,TEXT("Right stick up raises gaze and switches to Xbox prompts"));
            Analog(EKeys::Gamepad_RightY,0.f);
            Options.AimDead=14;
            Press(EKeys::Gamepad_LeftTrigger);
            Press(EKeys::Gamepad_LeftThumbstick);
            Key(EKeys::SpaceBar);
            Check(Keys.bContinuous&&Keys.bRunLock&&Keys.bJump,TEXT("Toggle sweep and sprint"));
            FlushPressedKeys();
            Check(!Keys.bContinuous&&!Keys.bRunLock&&!Keys.bJump&&Keys.Pressed.IsEmpty(),TEXT("Losing focus releases all controls"));
            break;
        case 53:
            Press(EKeys::Gamepad_LeftTrigger);
            Press(EKeys::Gamepad_Special_Right);
            Press(EKeys::Gamepad_DPad_Down);Press(EKeys::Gamepad_DPad_Down);
            Press(EKeys::Gamepad_FaceButton_Bottom);
            Press(EKeys::Gamepad_DPad_Up);Press(EKeys::Gamepad_DPad_Up);
            Press(EKeys::Gamepad_FaceButton_Bottom);
            Check(Screen==EScreen::Devices,TEXT("Controller settings reached using Xbox buttons"));
            Press(EKeys::Gamepad_DPad_Right);
            Press(EKeys::Gamepad_DPad_Down);
            Press(EKeys::Gamepad_DPad_Left);
            Press(EKeys::Gamepad_DPad_Down);Press(EKeys::Gamepad_DPad_Right);
            Check(Options.MoveDead==18&&Options.AimDead==12&&Options.Response==2,TEXT("Advanced input controls tune both sticks"));
            break;
        case 54: Shot(TEXT("22-Devices"));break;
        case 55: Tap(1,4);Tap(1,5);Tap(1,8);break;
        case 56:
            Check(Screen==EScreen::Settings&&Previous==EScreen::Pause&&Options.bLeftHand&&Options.bFixedPad,TEXT("Touch layout is editable from pause"));
            Tap(0,11);break;
        case 57: Tap(0,0);break;
        case 58:
            Check(Screen==EScreen::Play&&Keys.bContinuous,TEXT("Continuous sweep survives menus"));
            CheckPosition=Pilot.Up;
            Touch(1,ETouchType::Began,{ViewW-190,ViewH-250});
            Touch(0,ETouchType::Began,{423,436});
            Touch(0,ETouchType::Moved,{370,497});
            Touch(2,ETouchType::Began,{86,ViewH-113});
            Hold(.46f);break;
        case 59:
            Check(Keys.LeftFinger==1&&Keys.RightFinger==0&&Pilot.Lift>0&&Distance(CheckPosition,Pilot.Up)>80,TEXT("Mirrored touch movement, aiming and jump"));
            Check(AllButtonsReachable(),TEXT("Left-handed touch controls remain reachable"));
            Shot(TEXT("23-LeftTouch"));break;
        case 60:
            for(int j=0;j<3;++j) Touch(j,ETouchType::Ended,Keys.Fingers[j].Now);
            Keys.Release();break;
        case 61:
            Options=FOptions{};
            Keys.Release();
            Press(EKeys::One);
            ToastLeft=0;SellTime=0;
            Press(EKeys::Gamepad_Special_Right);
            Press(EKeys::Gamepad_DPad_Down);Press(EKeys::Gamepad_DPad_Down);
            Press(EKeys::Gamepad_FaceButton_Bottom);
            for(int i=0;i<5;++i) Press(EKeys::Gamepad_DPad_Up);
            Press(EKeys::Gamepad_FaceButton_Bottom);
            Check(Screen==EScreen::Display&&Previous==EScreen::Pause,TEXT("Graphics menu reachable on Xbox"));
            Press(EKeys::Gamepad_DPad_Left);
            break;
        case 62:
            Tap(1,304);Tap(1,304);Tap(1,304);
            Tap(1,306);Tap(1,4);Tap(1,5);Tap(1,6);
            break;
        case 63:
        {
            const auto Applied=[](const TCHAR* Name,int32 Expected)
            {
                auto* V=IConsoleManager::Get().FindConsoleVariable(Name);
                return GIsEditor||(V&&V->GetInt()==Expected);
            };
            Check(Options.RenderScale==3&&Options.ShadowTier==1&&Options.bFrameMeter&&Options.Frame==1&&
                Applied(TEXT("r.ScreenPercentage"),80)&&Applied(TEXT("r.ShadowQuality"),3)&&
                Applied(TEXT("r.AmbientOcclusionLevels"),0)&&Applied(TEXT("r.BloomQuality"),0),
                TEXT("Touch adjusts 3D resolution, shadow quality and lighting"));
            Press(EKeys::Gamepad_DPad_Up);Shot(TEXT("24-Graphics"));
            break;
        }
        case 64:
            Press(EKeys::Gamepad_FaceButton_Right);Press(EKeys::Gamepad_FaceButton_Right);
            Press(EKeys::Gamepad_FaceButton_Right);Hold(.75f);break;
        case 65:
            Check(Screen==EScreen::Play&&MeterFPS>0.f,TEXT("Live frame meter and return from graphics menu"));
            Shot(TEXT("25-Performance"));break;
        case 66:
            Press(EKeys::Escape);Press(EKeys::Down);Press(EKeys::Down);Press(EKeys::Enter);
            for(int i=0;i<5;++i) Press(EKeys::Up);
            Press(EKeys::Enter);Press(EKeys::Up);Press(EKeys::Up);Press(EKeys::Enter);
            Check(Options.RenderScale==6&&Options.ShadowTier==2&&Options.bOcclusion&&Options.bBloom&&
                !Options.bFrameMeter&&Options.Frame==2,TEXT("Restore graphics defaults with keyboard"));
            Press(EKeys::Escape);Press(EKeys::Escape);Press(EKeys::Escape);break;
        case 67:
            Keys.Release();Orb->Gear.Vehicles=2;
            Interaction(EOrder::Ride,1);
            Pilot.Warp(Landing(-1540.,-180.),FVector(1.,.1,0.));
            Keys.bContinuous=true; Key(EKeys::W); Hold(.43f);break;
        case 68:
            Check(!Options.bHighCam&&Stage->HighCamMix<.02,TEXT("Rover starts with chase view"));
            Press(EKeys::Gamepad_DPad_Right);
            Hold(.6f);break;
        case 69:
            Check(Options.bHighCam&&Stage->HighCamMix>.96&&
                (Stage->ViewFront|Pilot.Up)<-.7,TEXT("Xbox camera switch raises the rover view"));
            Shot(TEXT("26-Overhead")); Key(EKeys::W,false);break;
        case 70:
            Interaction(EOrder::Ride,2);SetDevice(EDevice::Fingers);Hold(.35f);break;
        case 71:
            Check(Stage->HighCamMix>.96,TEXT("Glider shares the vehicle camera preference"));
            Tap(0,Cmd::View); Hold(.6f);break;
        case 72:
            Check(!Options.bHighCam&&Stage->HighCamMix<.04&&!Options.bThird,TEXT("Touch returns to chase without changing on-foot view"));
            Keys.Release();Press(EKeys::One);ToastLeft=0;break;
        case 73: Keys.Release();break;
        default:
            if(TestStep>=75&&TestStep<=84)
            {
                const int F=1+(TestStep-75)/2;
                if(TestStep%2==1)
                {
                    Interaction(EOrder::Travel,F);
                    Pilot.Pitch=9;
                    ToastLeft=0;
                    bPhoto=true;bReframe=true;Hold(.6f);
                }
                else FrameShot(FString::Printf(TEXT("Garden%d"),F));
                break;
            }
            if(Durations.Num()>3)
            {
                Durations.Sort();
                UE_LOG(LogTemp,Display,TEXT("SUNTEST Frame times warm sample n=%d p50=%.2fms p95=%.2fms p99=%.2fms"),Durations.Num(),Durations[Durations.Num()/2],Durations[int(.95*Durations.Num())],Durations[int(.99*Durations.Num())]);
            }
            CaptureMix(false);
            UE_LOG(LogTemp,Display,TEXT("SUNTEST END failures=%d"),CheckFailures);
            FPlatformMisc::RequestExit(false);
            break;
    }
}
void ASunPlayer::TestCrew(float Dt)
{
    const bool Guest=FParse::Param(FCommandLine::Get(),TEXT("CrewGuest"));
    const bool Drop=FParse::Param(FCommandLine::Get(),TEXT("HostEnds"));
    if(!Guest)
    {
        if(TestStep==0&&TestClock>1.f)
        {
            FURL URL; URL.Port=17873;URL.Map=GetWorld()->GetMapName();
            bool Live=GetWorld()->GetNetDriver()||GetWorld()->Listen(URL);
            UE_LOG(LogTemp,Display,TEXT("SOLARNET LISTEN %d"),int(Live));
            StartShift();TestStep=1;Pilot.Warp(FVector::UpVector,FVector::ForwardVector);
            Orb->Brush(FVector::UpVector,400.,500,false); Orb->Gear.Credits=368;
            PreviousCount=Orb->Remaining;
        }
        if(TestStep==1&&Crew.Num()>1)
        {
            UE_LOG(LogTemp,Display,TEXT("SOLARNET HOST crew=%d before=%d"),Crew.Num(),PreviousCount);
            TestStep=2;
        }
        if(TestStep==2&&Orb->Gear.Tools==1&&Orb->Gear.Trips==1&&Orb->Remaining<PreviousCount&&Orb->Gear.Credits==173+PreviousCount-Orb->Remaining)
        {
            UE_LOG(LogTemp,Display,TEXT("SOLARNET HOST PASS trips=%d dust=%d credits=%d"),Orb->Gear.Trips,Orb->Remaining,Orb->Gear.Credits);
            FrameShot(TEXT("Host"));TestStep=3;BlockUntil=TestClock+1.8f;
        }
        if(Drop&&TestStep==3&&TestClock>BlockUntil)
        {
            UE_LOG(LogTemp,Display,TEXT("SOLARNET HOST LEAVING"));
            FPlatformMisc::RequestExit(false);
        }
        if(!Drop&&TestStep==3&&Crew.Num()==1) { UE_LOG(LogTemp,Display,TEXT("SOLARNET LOGOUT PASS")); FPlatformMisc::RequestExit(false); }
    }
    else if(!HasAuthority()&&bReady)
    {
        if(!TestStep&&Id>0&&Orb->Gear.Credits==368&&Orb->Remaining<Orb->Total)
        {
            PreviousCount=Orb->Remaining;
            UE_LOG(LogTemp,Display,TEXT("SOLARNET GUEST SYNC PASS crew=%d previous=%d"),Crew.Num(),PreviousCount);
            TestStep=1;
            Interaction(EOrder::Upgrade,0);
            Interaction(EOrder::Travel,2);BlockUntil=TestClock+.85f;
        }
        if(TestStep==1&&TestClock>BlockUntil&&Pilot.Tool==1&&Orb->Gear.Credits==173&&FaceAt(Pilot.Up)==2&&Crew.Num()==2)
        {
            TestStep=2; Keys.bContinuous=true;Keys.Pressed.Add(EKeys::A);
            UE_LOG(LogTemp,Display,TEXT("SOLARNET GUEST UPGRADE PASS"));
        }
        if(TestStep==2&&Pilot.Load>20&&Orb->Remaining<PreviousCount)
        {
            UE_LOG(LogTemp,Display,TEXT("SOLARNET GUEST CLEAN PASS load=%d remaining=%d"),Pilot.Load,Orb->Remaining);
            Keys.Release(); Interaction(EOrder::Home);TestStep=3;BlockUntil=TestClock+.45f;
        }
        if(TestStep==3&&TestClock>BlockUntil&&Orb->CanSell(Pilot))
        {
            Interaction(EOrder::Use);TestStep=4;
        }
        if(TestStep==4&&Orb->Gear.Trips>0&&Pilot.Load==0&&Orb->Gear.Credits==173+PreviousCount-Orb->Remaining)
        {
            UE_LOG(LogTemp,Display,TEXT("SOLARNET GUEST SELL PASS credits=%d"),Orb->Gear.Credits);
            FrameShot(TEXT("Client"));
            TestStep=5;BlockUntil=TestClock+1.8f;
        }
        if(!Drop&&TestStep==5&&TestClock>BlockUntil) FPlatformMisc::RequestExit(false);
    }
    if(Drop&&Guest&&HasAuthority()&&Screen==EScreen::Title)
    {
        if(TestStep==0&&TestClock>.69f&&!Toast.IsEmpty())
        {
            FrameShot(TEXT("Disconnected"));
            UE_LOG(LogTemp,Display,TEXT("SOLARNET GUEST RETURN PASS '%s'"),*Toast);
            BlockUntil=TestClock+.35f;TestStep=1;
        }
        if(TestStep==1&&TestClock>BlockUntil) FPlatformMisc::RequestExit(false);
    }
    if(TestClock>60||(Guest&&HasAuthority()&&TestClock>10))
    {
        UE_LOG(LogTemp,Error,TEXT("SOLARNET TIMEOUT guest=%d ready=%d id=%d step=%d crew=%d cargo=%d"),int(Guest),int(bReady),Id,TestStep,Crew.Num(),Pilot.Load);
        FPlatformMisc::RequestExit(false);
    }
}
void ASunPlayer::TestConnection()
{
    if(TestClock<1.1f) return;
    if(TestStep==0)
    {
        SetScreen(EScreen::Link);
        Activate(1);Address=TEXT("382.4.11.5");Activate(12);
        if(bConnecting||!Toast.Contains(TEXT("valid"))) ++CheckFailures;
        Address=TEXT("127.0.0.1");Activate(12);TestStep=1;BlockUntil=TestClock+.67f;
    }
    else if(TestStep==1&&TestClock>BlockUntil)
    {
        if(!bConnecting) ++CheckFailures;
        Dispatch(Cmd::Back);
        if(bConnecting||Screen!=EScreen::Address) ++CheckFailures;
        UE_LOG(LogTemp,Display,TEXT("SUNTEST cancellation errors=%d"),CheckFailures);
        TestStep=2;BlockUntil=TestClock+1.f;
    }
    else if(TestStep==2&&TestClock>BlockUntil)
    {
        Activate(12);TestStep=3;
        if(!bConnecting) ++CheckFailures;
    }
    else if(TestStep==3&&!bConnecting)
    {
        if(ToastLeft<=0||Screen!=EScreen::Address) ++CheckFailures;
        UE_LOG(LogTemp,Display,TEXT("SUNTEST failed join notice '%s'"),*Toast);
        FrameShot(TEXT("NoResponse"));TestStep=4;BlockUntil=TestClock+.4f;
    }
    else if((TestStep==4&&TestClock>BlockUntil)||TestClock>24)
    {
        if(TestStep!=4||bRunning) ++CheckFailures;
        UE_LOG(LogTemp,Display,TEXT("SUNTEST END failures=%d"),CheckFailures);
        FPlatformMisc::RequestExit(false);
    }
}
void ASunPlayer::TestTick(float Dt)
{
    TestClock+=FMath::Min(.1f,Dt);
    AdvanceMix(Dt);
    if(LoadCrew>1) {TestScale(Dt);return;}
    if(bTestCrew) { TestCrew(Dt);return; }
    if(bTestConnect) {TestConnection();return;}
    if(bStress) {TestStress(Dt);return;}
    if(bDemo) {TestDemo(Dt);return;}
    if(TestClock>3.7&&Screen==EScreen::Play&&!FScreenshotRequest::IsScreenshotRequested()&&ScreenAge>.24)
        Durations.Add(Dt*1000.f);
    if(bCheck && TestClock>.55f&&!CheckMix && FParse::Param(FCommandLine::Get(),TEXT("DeterministicAudio"))) CaptureMix(true);
    if(TestClock<1.6f || TestClock<BlockUntil||FScreenshotRequest::IsScreenshotRequested()) return;
    TestInput();
}
#endif
