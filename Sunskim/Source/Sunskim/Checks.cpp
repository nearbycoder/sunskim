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
            const auto* MeshSection=Pair.Value->GetProcMeshSection(0);
            if(!MeshSection) return false;
            const auto& Verts=MeshSection->ProcVertexBuffer;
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
    auto CoatingMatches=[this](const TCHAR* PartKey,const TCHAR* Source,int Finish)
    {
        auto* Item=Stage->Parts.Find(PartKey);
        const auto* Art=Stage->Library.Find(Source);
        if(!Item||!Art||!(*Item)->IsVisible()) return false;
        const auto* PartSection=(*Item)->GetProcMeshSection(0);
        if(!PartSection||PartSection->ProcVertexBuffer.Num()!=(*Art)->Colors.Num()) return false;
        int Changed=0;
        for(int I=0;I<(*Art)->Colors.Num();++I)
        {
            const FColor Original=(*Art)->Colors[I];
            const FColor Applied=PartSection->ProcVertexBuffer[I].Color;
            if(Applied!=Paint::Refinish(Original,Finish)) return false;
            Changed+=Original!=Applied;
        }
        return Finish?Changed>0:Changed==0;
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
            if(Portrait()) for(int i=0;i<6;++i) Press(EKeys::Gamepad_DPad_Down);
            else Press(EKeys::Gamepad_DPad_Right);
            Check(Selection==6&&AllButtonsReachable(),TEXT("Every workshop item is reachable in this layout"));
            if(Portrait()) for(int i=0;i<6;++i) Press(EKeys::Gamepad_DPad_Up);
            else Press(EKeys::Gamepad_DPad_Left);
            Press(EKeys::Gamepad_RightThumbstick);
            Repeat(EKeys::Gamepad_RightThumbstick);
            Check(PlanFocus==1&&!Orb->Gear.Purchased(),TEXT("Xbox RS previews Wide passes without a repeat purchase"));
            Shot(TEXT("06-Shop"));break;
        case 12:
            Press(EKeys::Gamepad_FaceButton_Right);Press(EKeys::V);
            Check(Pilot.Load>0&&Orb->Gear.Credits==0,TEXT("V cannot sell early cargo"));
            Press(EKeys::H);Hold(2.4f);break;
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
        case 20:
            Tap(1,402);Tap(1,2);
            Check(Screen==EScreen::Survey&&Pilot.Load>0&&Focus==2,TEXT("Loaded touch travel stays locked"));
            Tap(1,Cmd::Home);Hold(5.6f);break;
        case 21:
            Check(Orb->CanSell(Pilot)&&Pilot.Load>0,TEXT("Map shuttle retains the full tank"));
            Tap(0,Cmd::Use);Tap(0,Cmd::Map);break;
        case 22:
            Tap(1,402);Tap(1,2);
            Check(Screen==EScreen::Play&&FaceAt(Pilot.Up)==2,TEXT("Tapping an empty-tank destination lands on that chart"));
            for(int I=0;I<Cells&&Orb->Cleaned()<68000;++I) Orb->Expose(I,false);
            Orb->Gear.Credits=Orb->Cleaned();
            Orb->Gear.Grade=Campaign::GradeFor(Orb->Total,Orb->Cleaned());
            SetScreen(EScreen::Workshop);break;
        case 23:
            Tap(1,0);Tap(1,0);Tap(1,1);Tap(1,2);Tap(1,3);
            Check(Orb->Gear.Purchased()==5,TEXT("Individual touch purchases fit five ranks"));
            Press(EKeys::C);Repeat(EKeys::C);
            Check(PlanFocus==2&&!PlanOrder,TEXT("Keyboard previews Long hauls once and clears an old quote"));
            TestStep=231;break;
        case 231:
            Check(PlanOrder==Orb->Quote(2).Order()&&PlanOrder>0,TEXT("Workshop price reflects the displayed allocation"));
            Shot(TEXT("06-LongHauls"));Hold(1.55f);break;
        case 232:
            Tap(1,Cmd::Priority);
            Check(PlanFocus==3&&Orb->Gear.Purchased()==5,TEXT("Touch priority selection does not spend credits"));
            break;
        case 233:
            Check(AllButtonsReachable()&&PlanOrder==Orb->Quote(3).Order(),TEXT("Touch preview remains in bounds and matches Scouting"));
            Shot(TEXT("06-Scouting"));break;
        case 234:
            {
                const auto Preview=Orb->Quote(3);
                const int Before=Orb->Gear.Credits;
                Tap(1,Cmd::Balance);
                Check(Orb->Available()==0&&Orb->Gear.Credits==Before-Preview.Cost&&Orb->Gear.R[7]==Preview.Levels[7]
                    &&Orb->Gear.R[7]>Orb->Gear.R[0],TEXT("Touch bulk purchase spends only the quoted cost on the chosen ranks"));
            }
            TestStep=24;
            Tap(1,Cmd::Back);Orb->Gear.Grade=13;Interaction(EOrder::SelectTool,2);break;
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
        case 28: Press(EKeys::Gamepad_DPad_Left);Press(EKeys::Gamepad_FaceButton_Bottom);break;
        case 29: Check(Screen==EScreen::Garage&&Selection==2&&!Pilot.Vehicle,TEXT("Locked vehicle stays unavailable"));Press(EKeys::Gamepad_DPad_Up);Press(EKeys::Gamepad_FaceButton_Bottom);break;
        case 30:
            Check(Pilot.Vehicle==1&&Orb->Gear.HasRig(1),TEXT("Equip unlocked rover"));
            Pilot.Warp(Landing(-944,-422),FVector(.99,.285,0));ToastLeft=0;
            Keys.bContinuous=true;Key(EKeys::W);Hold(.77f);break;
        case 31: Shot(TEXT("12-Bumble")); Key(EKeys::W,false);break;
        case 32: Orb->Gear.Grade=26;Interaction(EOrder::Ride,2);Pilot.Warp(Landing(-1580,-188),FVector::ForwardVector);
            Pilot.Pitch=-13; Key(EKeys::W);Keys.bContinuous=true;ToastLeft=0;Hold(1);break;
        case 33:
            Check(FitsMesh(TEXT("garage2/body")),TEXT("Glider wings fit the chase view"));
            Shot(TEXT("13-Manta"));Key(EKeys::W,false);break;
        case 34:
            Keys.Release();Orb->Gear.Grade=32;Interaction(EOrder::SelectTool,3);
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
            Pilot.Warp(Orb->Sites[62].N,ForwardAt(Orb->Sites[62].N));Interaction(EOrder::Build,1);
            Check(Orb->Depots.Num()==Sectors+1,TEXT("Portable relay installed during play"));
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
            Keys.Release();Orb->Gear.Grade=26;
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
                    Pilot.Warp(FaceDir(F,.5,.5),FOrbit::Garden(F));
                    Pilot.Pitch=9;
                    ToastLeft=0;
                    bPhoto=true;bReframe=true;Hold(.6f);
                }
                else FrameShot(FString::Printf(TEXT("Garden%d"),F));
                break;
            }
            if(TestStep>=85&&TestStep<=96)
            {
                const int RigId=1+(TestStep-85)/2;
                if(TestStep%2)
                {
                    Orb->Gear.Grade=60;Options.bHighCam=false;
                    Pilot.Warp(Landing(-1680.,-335.),FVector(1.,.10,0));
                    Pilot.Pitch=-3;
                    Interaction(EOrder::Ride,RigId);ToastLeft=GradeTime=0;Hold(.46f);
                }
                else
                {
                    Check(FitsMesh(*FString::Printf(TEXT("garage%d/"),RigId)),TEXT("Complete fleet rig fits chase view"));
                    FrameShot(FString::Printf(TEXT("Rig%02d"),RigId));
                }
                break;
            }
            if(TestStep>=97&&TestStep<=112)
            {
                const int RigId=(TestStep-97)/2;
                if(TestStep%2)
                {
                    Options.bThird=false;
                    Interaction(EOrder::SelectTool,RigId);ToastLeft=GradeTime=0;Hold(.54f);
                }
                else
                {
                    auto* Head=Stage->Parts.Find(FString::Printf(TEXT("pilot0/tool%dhandhead"),RigId));
                    Check(Head&&(*Head)->IsVisible()&&FitsScreen(Stage->SpinPivot),TEXT("Tool and matching moving head correctly mounted"));
                    FrameShot(FString::Printf(TEXT("Tool%02d"),RigId));
                }
                break;
            }
            if(TestStep>=113&&TestStep<=151)
            {
                switch(TestStep)
                {
                    case 113:
                        Pilot.Warp(Landing(-980,-3330),FVector(-.84,.54,0));Pilot.Tool=4;Pilot.Load=2810;
                        Press(EKeys::Gamepad_DPad_Left);break;
                    case 114:
                        Check(Screen==EScreen::Construction&&AllButtonsReachable(),TEXT("Xbox opens accessible construction menu"));
                        Shot(TEXT("27-Construction"));break;
                    case 115:
                        Press(EKeys::Gamepad_FaceButton_Bottom);break;
                    case 116:
                        Check(Orb->Lines.Num()==1,TEXT("Construction menu lays a physical conveyor"));
                        Press(EKeys::Gamepad_FaceButton_Left);Pilot.Front=Reject(FOrbit::Home(),Pilot.Up).GetSafeNormal();
                        Pilot.Pitch=-12;Options.bThird=true;ToastLeft=0;Hold(.48f);break;
                    case 117:
                        Check(Pilot.Load==0&&Orb->InTransit()==2810,TEXT("Xbox X loads ore onto a belt"));
                        Shot(TEXT("28-Conveyor"));break;
                    case 118: Press(EKeys::Q);Press(EKeys::J);break;
                    case 119:
                        Check(Screen==EScreen::Blueprints&&AllButtonsReachable(),TEXT("Blueprint list fits viewport"));Shot(TEXT("29-Blueprints"));break;
                    case 120:
                        Press(EKeys::Gamepad_RightShoulder);Check(BookPage==8,TEXT("Xbox bumper pages through final blueprints"));
                        Press(EKeys::Gamepad_FaceButton_Right);Press(EKeys::T);break;
                    case 121:
                        Check(Orb->Gear.bAuto&&Screen==EScreen::Workshop,TEXT("Auto-fit enabled from keyboard"));
                        Tap(1,Cmd::AutoTune);Tap(1,Cmd::Back);break;
                    case 122:
                        Check(!Orb->Gear.bAuto&&Screen==EScreen::Play,TEXT("Touch can turn off automatic spending"));
                        Press(EKeys::Eight);Check(Pilot.Tool==7,TEXT("Numeric tool selection includes all eight slots"));break;
                    case 123: Press(EKeys::R);break;
                    case 124: Check(AllButtonsReachable(),TEXT("All equipment rows fit and accept pointer input"));Shot(TEXT("30-AllGear"));break;
                    case 125:
                        Press(EKeys::Gamepad_DPad_Left);
                        Check(Selection==PaintEntry,TEXT("Garage final tool links to the paint shop"));
                        Press(EKeys::Gamepad_DPad_Down);
                        Check(Selection==0,TEXT("Garage vehicle column wraps to the first row"));
                        Press(EKeys::Gamepad_DPad_Up);Press(EKeys::Gamepad_FaceButton_Bottom);break;
                    case 126:
                        Check(Screen==EScreen::PaintShop&&AllButtonsReachable(),TEXT("Every paint card fits the viewport"));
                        Press(EKeys::Gamepad_DPad_Up);Press(EKeys::Gamepad_DPad_Left);
                        Check(Selection==Paint::Count-1,TEXT("Xbox navigation wraps through both paint grid axes"));
                        Press(EKeys::Gamepad_FaceButton_Bottom);
                        Check(Screen==EScreen::PaintShop&&Options.Finish==0,TEXT("Locked paint refused before final grade"));break;
                    case 127:
                        Press(EKeys::Gamepad_FaceButton_Right);
                        Check(Screen==EScreen::Garage&&Selection==PaintEntry,TEXT("Xbox B returns to paint shop row"));
                        Orb->Gear.Cores[0]=63;break;
                    case 128: Tap(1,PaintEntry);break;
                    case 129:
                        Check(Screen==EScreen::PaintShop&&Device==EDevice::Fingers,TEXT("Touch opens the paint shop"));
                        Shot(TEXT("31-PaintShop"));break;
                    case 130: Tap(1,2);break;
                    case 131:
                        Check(Screen==EScreen::Play&&Pilot.Finish==2&&CurrentPose().Finish==2,TEXT("Earned paint copied to LAN pose"));
                        Check(CoatingMatches(TEXT("pilot0/helmet"),TEXT("Explorer/helmet"),2)&&
                            CoatingMatches(TEXT("pilot0/tool7body"),TEXT("Explorer/tool7"),2),TEXT("Selected paint reaches both helmet and tool"));
                        ToastLeft=0;bPhoto=true;Hold(.5f);break;
                    case 132: Shot(TEXT("32-Suit"));break;
                    case 133: bPhoto=false;Interaction(EOrder::Ride,4);ToastLeft=0;Hold(.5f);break;
                    case 134:
                        Check(CoatingMatches(TEXT("garage4/body"),VehicleRig(4).Asset,2),TEXT("Selected paint reaches mounted fleet vehicle"));
                        Shot(TEXT("33-Mule"));break;
                    case 135:
                        Press(EKeys::R);Press(EKeys::Up);Press(EKeys::Up);Press(EKeys::Up);Press(EKeys::Up);Press(EKeys::Up);
                        Press(EKeys::Enter);break;
                    case 136:
                        Check(Screen==EScreen::PaintShop&&Selection==2,TEXT("Keyboard reopens current paint"));
                        Activate(0);break;
                    case 137:
                        Check(Pilot.Finish==0&&CoatingMatches(TEXT("garage4/body"),VehicleRig(4).Asset,0),TEXT("Original vehicle finish restored without reloading"));
                        break;
                    case 138:
                        Pilot.Load=381;
                        Pilot.Warp(Landing(-640,1910),FVector(1.,.64,0));
                        Press(EKeys::M);Selection=SitesPerSector;break;
                    case 139:
                        Check(Screen==EScreen::Survey&&MenuCount()==13&&AllButtonsReachable(),TEXT("Survey route control fits the travel map"));
                        Shot(TEXT("34-RouteMap"));break;
                    case 140:
                        Press(EKeys::Gamepad_FaceButton_Top);
                        Check(Lap.Sector==0&&Screen==EScreen::Play&&Pilot.Load==381,TEXT("Xbox Y marks a circuit without moving cargo"));
                        Pilot.Front=Reject(Routes[0].Points[0],Pilot.Up).GetSafeNormal();Pilot.Pitch=-8;
                        ToastLeft=GradeTime=0;bReframe=true;Hold(.45f);break;
                    case 141:
                        Check(Stage->Arches[1]&&Stage->Arches[1]->IsVisible(),TEXT("Golden start arch is drawn on the moon"));
                        Shot(TEXT("35-Approach"));break;
                    case 142:
                        Pilot.Warp(Routes[0].Points[0],Routes[0].Points[1]);
                        Lap.Reset(Pilot.Up);bReframe=true;break;
                    case 143:
                        Check(Lap.Next==1&&Lap.Seconds>0.,TEXT("First gate starts the personal clock"));
                        Press(EKeys::Escape);break;
                    case 144:
                    {
                        const double T=Lap.Seconds;
                        UpdateCircuit(5.f);
                        Check(Screen==EScreen::Pause&&Lap.Seconds==T,TEXT("Menus freeze the survey timer"));
                        Press(EKeys::Escape);Press(EKeys::H);
                        break;
                    }
                    case 145:
                        Check(!Lap.Next&&!Lap.Seconds&&Pilot.Returning(),TEXT("Shuttle cancels a timed lap and keeps the course"));
                        Pilot.Warp(Landing(-640,1910),FVector(1.,.64,0));Lap.Reset(Pilot.Up);
                        Press(EKeys::M);break;
                    case 146:
                        Tap(1,SitesPerSector);
                        Check(!Lap.Active()&&Screen==EScreen::Play,TEXT("Touch removes the route"));
                        Press(EKeys::M);Press(EKeys::T);
                        Check(Lap.Active()&&Screen==EScreen::Play,TEXT("Keyboard marks the route"));break;
                    case 147:
                        Pilot.Warp(Routes[0].Points[2],Routes[0].Points[3]);
                        Lap.Reset(Pilot.Up);Lap.Next=3;Lap.Seconds=12.4;
                        Pilot.Pitch=-9;bReframe=true;ToastLeft=0;SetDevice(EDevice::Fingers);break;
                    case 148:
                        Check(Stage->Arches[0]&&Stage->Arches[0]->IsVisible(),TEXT("Timed gate has a live touch marker"));
                        Shot(TEXT("36-Timed"));break;
                    case 149:
                        Pilot.Warp(Routes[0].Points[0],Routes[0].Points[1]);
                        Lap.Reset(Pilot.Up);Lap.Next=Circuit::Gates;Lap.Seconds=81.5;
                        UpdateCircuit(.05f);
                        Check(!Lap.Active()&&Options.BestMs[0]==81550&&Pilot.Load==381,TEXT("Lap finishes with a local record and no free shipment"));break;
                    case 150:
                        Lap.Mark(0,Pilot.Up);Lap.Next=Circuit::Gates;Lap.Seconds=93.;
                        UpdateCircuit(.05f);
                        Check(!Lap.Active()&&Options.BestMs[0]==81550,TEXT("Slower lap preserves the previous record"));
                        Press(EKeys::M);Selection=SitesPerSector;break;
                    case 151:
                        Check(AllButtonsReachable(),TEXT("Recorded lap and cargo map controls remain accessible"));
                        Shot(TEXT("37-BestTime"));break;
                }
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
    if(bScoreCheck) {TestScore();return;}
    if(LoadCrew>1) {TestScale(Dt);return;}
    if(bTestCrew) { TestCrew(Dt);return; }
    if(bTestConnect) {TestConnection();return;}
    if(bStress) {TestStress(Dt);return;}
    if(bDemo) {TestDemo(Dt);return;}
    if(TestClock>3.7&&Screen==EScreen::Play&&!FScreenshotRequest::IsScreenshotRequested()&&ScreenAge>.24)
        Durations.Add(Dt*1000.f);
    if(bCheck && TestClock>.55f&&!CheckMix && FParse::Param(FCommandLine::Get(),TEXT("DeterministicAudio"))) CaptureMix(true);
    if(TestClock<1.6f || TestClock<BlockUntil||FScreenshotRequest::IsScreenshotRequested()) return;
    if(bCheck&&FParse::Param(FCommandLine::Get(),TEXT("SolarCovers"))&&FParse::Param(FCommandLine::Get(),TEXT("RenderOffscreen")))
    {TestCovers();return;}
    TestInput();
}
#endif
