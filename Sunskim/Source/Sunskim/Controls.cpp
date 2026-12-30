#include "SunGame.h"
#include "SunStage.h"
#include "Engine/GameViewportClient.h"
#include "Engine/Engine.h"
#include "GameFramework/PlayerInput.h"
#include "InputKeyEventArgs.h"
#include "GenericPlatform/GenericApplication.h"
#include "Misc/ConfigCacheIni.h"
#include "Framework/Application/SlateApplication.h"

namespace
{
constexpr int WalkSurface=8000, LookSurface=8001;
FVector2D Axes(FVector2D In,double Dead,double Exponent)
{
    const double Len=In.Size();
    if(Len<Dead) return FVector2D::ZeroVector;
    return In*(FMath::Pow(FMath::Clamp((Len-Dead)/(1.-Dead),0.,1.),Exponent)/Len);
}
const TCHAR* Settings=TEXT("Sunskim.Input");
}
void FOptions::Read()
{
    for(int I=0;I<Sun::Circuit::Count;++I)
    {
        GConfig->GetInt(Settings,*FString::Printf(TEXT("Circuit%d"),I),BestMs[I],GGameUserSettingsIni);
        if(BestMs[I]<0) BestMs[I]=0;
    }
    GConfig->GetInt(Settings,TEXT("Finish"),Finish,GGameUserSettingsIni);
    if(Finish<0||Finish>=Sun::Paint::Count) Finish=0;
    GConfig->GetInt(Settings,TEXT("Mouse"),Look,GGameUserSettingsIni);
    GConfig->GetInt(Settings,TEXT("Pad"),PadLook,GGameUserSettingsIni);
    GConfig->GetInt(Settings,TEXT("Touch"),TouchLook,GGameUserSettingsIni);
    GConfig->GetInt(Settings,TEXT("Music"),Music,GGameUserSettingsIni);
    GConfig->GetInt(Settings,TEXT("Fx"),Fx,GGameUserSettingsIni);
    GConfig->GetInt(Settings,TEXT("FOV"),Fov,GGameUserSettingsIni);
    GConfig->GetInt(Settings,TEXT("Motion"),Motion,GGameUserSettingsIni);
    GConfig->GetInt(Settings,TEXT("Frame"),Frame,GGameUserSettingsIni);
    GConfig->GetInt(Settings,TEXT("RenderScale"),RenderScale,GGameUserSettingsIni);
    GConfig->GetInt(Settings,TEXT("ShadowTier"),ShadowTier,GGameUserSettingsIni);
    GConfig->GetBool(Settings,TEXT("VerticalSync"),bVSync,GGameUserSettingsIni);
    GConfig->GetBool(Settings,TEXT("Occlusion"),bOcclusion,GGameUserSettingsIni);
    GConfig->GetBool(Settings,TEXT("Bloom"),bBloom,GGameUserSettingsIni);
    GConfig->GetBool(Settings,TEXT("FrameMeter"),bFrameMeter,GGameUserSettingsIni);
    GConfig->GetBool(Settings,TEXT("Invert"),bInvert,GGameUserSettingsIni);
    GConfig->GetBool(Settings,TEXT("Overlay"),bTouch,GGameUserSettingsIni);
    GConfig->GetBool(Settings,TEXT("Third"),bThird,GGameUserSettingsIni);
    GConfig->GetBool(Settings,TEXT("HighCam"),bHighCam,GGameUserSettingsIni);
    GConfig->GetInt(Settings,TEXT("MoveDeadZone"),MoveDead,GGameUserSettingsIni);
    GConfig->GetInt(Settings,TEXT("AimDeadZone"),AimDead,GGameUserSettingsIni);
    GConfig->GetInt(Settings,TEXT("AimResponse"),Response,GGameUserSettingsIni);
    GConfig->GetInt(Settings,TEXT("Rumble"),Rumble,GGameUserSettingsIni);
    GConfig->GetBool(Settings,TEXT("LeftHanded"),bLeftHand,GGameUserSettingsIni);
    GConfig->GetBool(Settings,TEXT("FixedPad"),bFixedPad,GGameUserSettingsIni);
    GConfig->GetBool(Settings,TEXT("ToggleSprint"),bToggleSprint,GGameUserSettingsIni);
    GConfig->GetBool(Settings,TEXT("KeepSweep"),bKeepSweep,GGameUserSettingsIni);
    RenderScale=FMath::Clamp(RenderScale,0,6);
    ShadowTier=FMath::Clamp(ShadowTier,0,2);
    Response=FMath::Clamp(Response,0,2);
    for(int* S:{&MoveDead,&AimDead}) *S=FMath::Clamp(*S,2,38);
    for(int* S:{&Look,&PadLook,&TouchLook,&Music,&Fx,&Motion,&Rumble}) *S=FMath::Clamp(*S,0,10);
    Fov=FMath::Clamp(Fov,72,110);Frame=FMath::Clamp(Frame,0,4);
}
void FOptions::Write() const
{
    for(int I=0;I<Sun::Circuit::Count;++I)
        GConfig->SetInt(Settings,*FString::Printf(TEXT("Circuit%d"),I),BestMs[I],GGameUserSettingsIni);
    GConfig->SetInt(Settings,TEXT("Finish"),Finish,GGameUserSettingsIni);
    GConfig->SetInt(Settings,TEXT("Mouse"),Look,GGameUserSettingsIni);
    GConfig->SetInt(Settings,TEXT("Pad"),PadLook,GGameUserSettingsIni);
    GConfig->SetInt(Settings,TEXT("Touch"),TouchLook,GGameUserSettingsIni);
    GConfig->SetInt(Settings,TEXT("Music"),Music,GGameUserSettingsIni);
    GConfig->SetInt(Settings,TEXT("Fx"),Fx,GGameUserSettingsIni);
    GConfig->SetInt(Settings,TEXT("FOV"),Fov,GGameUserSettingsIni);
    GConfig->SetInt(Settings,TEXT("Motion"),Motion,GGameUserSettingsIni);
    GConfig->SetInt(Settings,TEXT("Frame"),Frame,GGameUserSettingsIni);
    GConfig->SetInt(Settings,TEXT("RenderScale"),RenderScale,GGameUserSettingsIni);
    GConfig->SetInt(Settings,TEXT("ShadowTier"),ShadowTier,GGameUserSettingsIni);
    GConfig->SetBool(Settings,TEXT("VerticalSync"),bVSync,GGameUserSettingsIni);
    GConfig->SetBool(Settings,TEXT("Occlusion"),bOcclusion,GGameUserSettingsIni);
    GConfig->SetBool(Settings,TEXT("Bloom"),bBloom,GGameUserSettingsIni);
    GConfig->SetBool(Settings,TEXT("FrameMeter"),bFrameMeter,GGameUserSettingsIni);
    GConfig->SetBool(Settings,TEXT("Invert"),bInvert,GGameUserSettingsIni);
    GConfig->SetBool(Settings,TEXT("Overlay"),bTouch,GGameUserSettingsIni);
    GConfig->SetBool(Settings,TEXT("Third"),bThird,GGameUserSettingsIni);
    GConfig->SetBool(Settings,TEXT("HighCam"),bHighCam,GGameUserSettingsIni);
    GConfig->SetInt(Settings,TEXT("MoveDeadZone"),MoveDead,GGameUserSettingsIni);
    GConfig->SetInt(Settings,TEXT("AimDeadZone"),AimDead,GGameUserSettingsIni);
    GConfig->SetInt(Settings,TEXT("AimResponse"),Response,GGameUserSettingsIni);
    GConfig->SetInt(Settings,TEXT("Rumble"),Rumble,GGameUserSettingsIni);
    GConfig->SetBool(Settings,TEXT("LeftHanded"),bLeftHand,GGameUserSettingsIni);
    GConfig->SetBool(Settings,TEXT("FixedPad"),bFixedPad,GGameUserSettingsIni);
    GConfig->SetBool(Settings,TEXT("ToggleSprint"),bToggleSprint,GGameUserSettingsIni);
    GConfig->SetBool(Settings,TEXT("KeepSweep"),bKeepSweep,GGameUserSettingsIni);
    GConfig->Flush(false,GGameUserSettingsIni);
}
void FControls::Release(bool KeepToggles)
{
    Pressed.Reset(); Stick=Aim=Mouse=TouchLook=TouchMove=FVector2D::ZeroVector;
    for(auto& F:Fingers) F=FContact{};
    LeftFinger=RightFinger=-1;
    bJump=bTrigger=bHasTriggerAxis=bJumpTouch=false;
    if(!KeepToggles) bContinuous=bRunLock=false;
    Wait=0;LastDirection=0;
}
void ASunPlayer::FlushPressedKeys()
{
    Super::FlushPressedKeys();
    Keys.Release();
}
void ASunPlayer::UpdateCapture()
{
    if (!IsLocalController()||!GetWorld()||!GetWorld()->GetGameViewport()) return;
    const bool Gameplay=Screen==EScreen::Play;
    bShowMouseCursor=!Gameplay && Device==EDevice::Desktop;
    if(Gameplay)
    {
        FInputModeGameOnly Mode;
        Mode.SetConsumeCaptureMouseDown(false);
        SetInputMode(Mode);
    }
    else
    {
        FInputModeGameAndUI Mode;
        Mode.SetLockMouseToViewportBehavior(EMouseLockMode::DoNotLock);
        Mode.SetHideCursorDuringCapture(false);
        SetInputMode(Mode);
    }
}
void ASunPlayer::SetDevice(EDevice New)
{
    if(Device==New) return;
    Device=New;
    Hovered=-1;
    if(Screen!=EScreen::Play) UpdateCapture();
}
int ASunPlayer::Hit(const FVector2D& Location) const
{
    for(int i=Buttons.Num()-1;i>=0;--i)
        if(Buttons[i].Bounds.IsInsideOrOn(Location)) return Buttons[i].Action;
    return -1;
}
bool ASunPlayer::InputKey(const FInputKeyEventArgs& Args)
{
    const FKey K=Args.Key;
    const auto Event=Args.Event;
    const bool Down=Event==IE_Pressed || Event==IE_DoubleClick;
    const bool Pad=K.IsGamepadKey();
    const float V=Args.AmountDepressed;
    if(!IsLocalController() || Args.bIsTouchEvent || !Orb) return Super::InputKey(Args);
    if(Event==IE_Axis)
    {
        if(K==EKeys::Gamepad_LeftX) Keys.Stick.X=V;
        if(K==EKeys::Gamepad_LeftY) Keys.Stick.Y=V;
        if(K==EKeys::Gamepad_RightX) Keys.Aim.X=V;
        if(K==EKeys::Gamepad_RightY) Keys.Aim.Y=V;
        if(K==EKeys::Gamepad_RightTriggerAxis)
        {
            // XInput reports both a continuous axis and a lower-threshold button.
            // Prefer the axis once detected to keep the release threshold stable.
            Keys.bHasTriggerAxis|=V>.01f;
            Keys.bTrigger=V>(Keys.bTrigger?.16f:.29f);
        }
        if(Pad)
        {
            const bool Move=K==EKeys::Gamepad_LeftX||K==EKeys::Gamepad_LeftY;
            const bool Look=K==EKeys::Gamepad_RightX||K==EKeys::Gamepad_RightY;
            const double Strength=Move?Keys.Stick.Size():Look?Keys.Aim.Size():FMath::Abs(V);
            const double Threshold=Move?Options.MoveDead*.01:Look?Options.AimDead*.01:.24;
            if(Strength>FMath::Max(.18,Threshold)) SetDevice(EDevice::Controller);
        }
        if(K==EKeys::MouseX||K==EKeys::MouseY||K==EKeys::Mouse2D)
        {
            if(FMath::Abs(V)>.01f && Device!=EDevice::Fingers) SetDevice(EDevice::Desktop);
            if(Screen==EScreen::Play)
            {
                if(K==EKeys::MouseX) Keys.Mouse.X+=V;
                else if(K==EKeys::MouseY) Keys.Mouse.Y+=V;
                else if(!Args.AmountDepressed2D.IsNearlyZero()) Keys.Mouse+=Args.AmountDepressed2D;
            }
        }
        return Super::InputKey(Args);
    }
    // The platform also synthesizes directional keys at its own stick threshold.
    // Analog movement above already accounts for the player's chosen dead zones.
    if(Pad&&(K==EKeys::Gamepad_LeftStick_Up||K==EKeys::Gamepad_LeftStick_Down||
        K==EKeys::Gamepad_LeftStick_Left||K==EKeys::Gamepad_LeftStick_Right||
        K==EKeys::Gamepad_RightStick_Up||K==EKeys::Gamepad_RightStick_Down||
        K==EKeys::Gamepad_RightStick_Left||K==EKeys::Gamepad_RightStick_Right||
        (K==EKeys::Gamepad_RightTrigger&&Keys.bHasTriggerAxis)))
    {
        Keys.Pressed.Remove(K);
        return Super::InputKey(Args);
    }
    if(Event==IE_Released) Keys.Pressed.Remove(K);
    // Use platform repeat for navigation only. Purchases, toggles and gameplay
    // actions still fire once per press, even when the button stays held.
    const bool NavigateRepeat=Event==IE_Repeat&&Screen!=EScreen::Play&&
        (K==EKeys::Up||K==EKeys::Down||K==EKeys::Left||K==EKeys::Right||
        K==EKeys::W||K==EKeys::S||K==EKeys::A||K==EKeys::D||
        K==EKeys::Gamepad_DPad_Up||K==EKeys::Gamepad_DPad_Down||K==EKeys::Gamepad_DPad_Left||K==EKeys::Gamepad_DPad_Right);
    if(!Down&&!NavigateRepeat) return Super::InputKey(Args);
    if(K==EKeys::Tilde||K==EKeys::F11||K==EKeys::F12) return Super::InputKey(Args);
    if(K==EKeys::LeftAlt||K==EKeys::RightAlt||(K==EKeys::Tab&&Keys.Held(EKeys::LeftAlt)))
    {
        Keys.Pressed.Add(K);return Super::InputKey(Args);
    }
    if(Pad) SetDevice(EDevice::Controller);
    else if(!K.IsTouch()) SetDevice(EDevice::Desktop);
    Keys.Pressed.Add(K);
    if(K==EKeys::F10) { Options.bTouch=!Options.bTouch; if(Options.bTouch) SetDevice(EDevice::Fingers);return true; }
    if(K==EKeys::F9&&Screen==EScreen::Play) {bPhoto=!bPhoto;return true;}
    if(Screen!=EScreen::Play)
    {
        if(Screen==EScreen::Workshop)
        {
            if(K==EKeys::C||K==EKeys::Gamepad_RightThumbstick) {Dispatch(Cmd::Priority);return true;}
            if(K==EKeys::B||K==EKeys::Gamepad_RightShoulder) {Dispatch(Cmd::Balance);return true;}
            if(K==EKeys::X||K==EKeys::Gamepad_FaceButton_Left) {Dispatch(Cmd::Batch);return true;}
            if(K==EKeys::T||K==EKeys::Gamepad_FaceButton_Top) {Dispatch(Cmd::AutoTune);return true;}
            if(K==EKeys::J||K==EKeys::Gamepad_LeftShoulder) {Dispatch(Cmd::Catalog);return true;}
        }
        if(Screen==EScreen::Survey&&(K==EKeys::T||K==EKeys::Gamepad_FaceButton_Top)) {MarkCircuit();return true;}
        if(Screen==EScreen::Survey&&(K==EKeys::H||K==EKeys::Gamepad_FaceButton_Left)) {Dispatch(Cmd::Home);return true;}
        if((Screen==EScreen::Survey||Screen==EScreen::Blueprints)&&(K==EKeys::PageUp||K==EKeys::PageDown))
        {
            Dispatch(K==EKeys::PageUp?Cmd::PrevPage:Cmd::NextPage);return true;
        }
        if (Screen==EScreen::Address)
        {
            const FKey Digits[]={EKeys::Zero,EKeys::One,EKeys::Two,EKeys::Three,EKeys::Four,EKeys::Five,EKeys::Six,EKeys::Seven,EKeys::Eight,EKeys::Nine};
            const FKey PadDigits[]={EKeys::NumPadZero,EKeys::NumPadOne,EKeys::NumPadTwo,EKeys::NumPadThree,EKeys::NumPadFour,EKeys::NumPadFive,EKeys::NumPadSix,EKeys::NumPadSeven,EKeys::NumPadEight,EKeys::NumPadNine};
            for(int n=0;n<10;++n) if(K==Digits[n]||K==PadDigits[n]) {Activate(n?n-1:10);return true;}
            if(K==EKeys::Period||K==EKeys::Decimal){Activate(9);return true;}
            if(K==EKeys::BackSpace||K==EKeys::Gamepad_FaceButton_Left){Activate(11);return true;}
            if(K==EKeys::Enter){Activate(12);return true;}
        }
        if(K==EKeys::LeftMouseButton)
        {
            double X,Y;
            if(GetMousePosition(X,Y)) Keys.Pointer=FVector2D(X,Y)/InputScale;
            int Button=Hit(Keys.Pointer);
            if(Button>=0) Dispatch(Button);
            return true;
        }
        if(K==EKeys::RightMouseButton||K==EKeys::Escape||K==EKeys::Gamepad_FaceButton_Right||K==EKeys::Gamepad_Special_Right||
            (Screen==EScreen::Workshop&&K==EKeys::Q)||(Screen==EScreen::Construction&&K==EKeys::G)||
            (Screen==EScreen::Survey&&(K==EKeys::Tab||K==EKeys::M||K==EKeys::Gamepad_Special_Left))||
            ((Screen==EScreen::Garage||Screen==EScreen::PaintShop)&&K==EKeys::R)) { Dispatch(Cmd::Back);return true; }
        if(K==EKeys::Enter||K==EKeys::SpaceBar||K==EKeys::Gamepad_FaceButton_Bottom||K==EKeys::E){ Dispatch(Cmd::Accept);return true; }
        if(K==EKeys::Up||K==EKeys::W||K==EKeys::Gamepad_DPad_Up||K==EKeys::MouseScrollUp) { Navigate(-1);return true; }
        if(K==EKeys::Down||K==EKeys::S||K==EKeys::Gamepad_DPad_Down||K==EKeys::MouseScrollDown) { Navigate(1);return true; }
        if(K==EKeys::Left||K==EKeys::A||K==EKeys::Gamepad_DPad_Left||K==EKeys::Gamepad_LeftShoulder) { Adjust(-1);return true; }
        if(K==EKeys::Right||K==EKeys::D||K==EKeys::Gamepad_DPad_Right||K==EKeys::Gamepad_RightShoulder) { Adjust(1);return true; }
        return Super::InputKey(Args);
    }
    if(K==EKeys::Escape||K==EKeys::P||K==EKeys::Gamepad_Special_Right) Dispatch(Cmd::Pause);
    else if(Options.bToggleSprint&&(K==EKeys::LeftShift||K==EKeys::RightShift)) Dispatch(Cmd::Sprint);
    else if(K==EKeys::SpaceBar||K==EKeys::Gamepad_FaceButton_Bottom) Dispatch(Cmd::Jump);
    else if(K==EKeys::Q||K==EKeys::Gamepad_FaceButton_Top) Dispatch(Cmd::Shop);
    else if(K==EKeys::E||K==EKeys::Gamepad_FaceButton_Left) Dispatch(Cmd::Use);
    else if(K==EKeys::Tab||K==EKeys::M||K==EKeys::Gamepad_Special_Left) Dispatch(Cmd::Map);
    else if(K==EKeys::F||K==EKeys::Gamepad_DPad_Up) Dispatch(Cmd::Scan);
    else if(K==EKeys::G||K==EKeys::Gamepad_DPad_Left) Dispatch(Cmd::Deploy);
    else if(K==EKeys::R||K==EKeys::Gamepad_DPad_Down) Dispatch(Cmd::Drive);
    else if(K==EKeys::C||K==EKeys::Gamepad_DPad_Right) Dispatch(Cmd::View);
    else if(K==EKeys::MouseScrollUp||K==EKeys::Gamepad_RightShoulder) Dispatch(Cmd::ForwardTool);
    else if(K==EKeys::MouseScrollDown||K==EKeys::Gamepad_LeftShoulder) Dispatch(Cmd::PrevTool);
    else if(K==EKeys::H||K==EKeys::Gamepad_FaceButton_Right) Dispatch(Cmd::Home);
    else if(K==EKeys::V||K==EKeys::Gamepad_RightThumbstick) Dispatch(Cmd::Send);
    else if(K==EKeys::Gamepad_LeftThumbstick) Dispatch(Cmd::Sprint);
    else if(K==EKeys::RightMouseButton||K==EKeys::Gamepad_LeftTrigger) Dispatch(Cmd::SweepLock);
    else
    {
        const FKey Tools[]={EKeys::One,EKeys::Two,EKeys::Three,EKeys::Four,EKeys::Five,EKeys::Six,EKeys::Seven,EKeys::Eight};
        for(int I=0;I<Sun::ToolCount;++I) if(K==Tools[I]) {Interaction(EOrder::SelectTool,I);return true;}
        return Super::InputKey(Args);
    }
    return true;
}

bool ASunPlayer::InputTouch(const FTouchId IdIn,const ETouchType::Type Type,const FVector2D& Location,const float Force,const uint64 Timestamp)
{
    const int Index=int(IdIn.GetIndex());
    if(Index<0||Index>=10||!Orb) return false;
    FVector2D At=Location/FMath::Max(.01f,InputScale);
    SetDevice(EDevice::Fingers);
    FContact& Touch=Keys.Fingers[Index];
    if(Type==ETouchType::Began)
    {
        Touch={At,At,Hit(At),true};
        if(Screen==EScreen::Play)
        {
            if(Touch.Action==Cmd::Jump) { Keys.bJump=true; Keys.bJumpTouch=true; }
            else if(Touch.Action<0)
            {
                const bool OnMoveSide=Options.bLeftHand?At.X>ViewW*.55:At.X<ViewW*.45;
                if(OnMoveSide&&Keys.LeftFinger<0)
                {
                    Touch.Action=WalkSurface; Keys.LeftFinger=Index;
                    if (Options.bFixedPad||(At-PadCenter()).Size()<115.) Touch.Start=PadCenter();
                }
                else if(Keys.RightFinger<0) {Touch.Action=LookSurface;Keys.RightFinger=Index;}
            }
        }
        else if(Touch.Action>=0 && Touch.Action<100) Selection=Touch.Action;
    }
    if(!Touch.bActive) return true;
    if(Touch.Action==LookSurface) Keys.TouchLook+=(At-Touch.Now)*FVector2D(1,-1);
    Touch.Now=At;
    if(Touch.Action==WalkSurface) Keys.TouchMove=((At-Touch.Start)*FVector2D(1,-1)/89.).GetClampedToMaxSize(1.);
    if(Type==ETouchType::Ended)
    {
        int Action=Touch.Action;
        Touch=FContact{};
        if(Action==WalkSurface){ Keys.LeftFinger=-1; Keys.TouchMove=FVector2D::ZeroVector; }
        else if(Action==LookSurface) Keys.RightFinger=-1;
        else if(Action==Cmd::Jump) Keys.bJumpTouch=false;
        else if(Action>=0 && Action==Hit(At)) Dispatch(Action);
    }
    return true;
}
Sun::FDrive ASunPlayer::ReadInput(float Dt)
{
    Sun::FDrive Drive;
    if(Screen==EScreen::Play && bReady)
    {
        Drive.Move=FVector2D(int(Keys.Held(EKeys::D))-int(Keys.Held(EKeys::A)),int(Keys.Held(EKeys::W))-int(Keys.Held(EKeys::S)));
        Drive.Move+=Axes(Keys.Stick,Options.MoveDead*.01,1.12)+Axes(Keys.TouchMove,.09,.95);
        Drive.Move=Drive.Move.GetClampedToMaxSize(1.);
        const double Curve[]={1.,1.58,2.19};
        FVector2D Analog=Axes(Keys.Aim,Options.AimDead*.01,Curve[Options.Response])*FVector2D(1.,.79);
        Drive.Look=Keys.Mouse*(.036+.018*Options.Look)+Analog*Dt*(92.+22.*Options.PadLook)+Keys.TouchLook*(.071+.021*Options.TouchLook);
        if(Options.bInvert) Drive.Look.Y*=-1;
        const bool Trigger=Keys.bHasTriggerAxis?Keys.bTrigger:Keys.Held(EKeys::Gamepad_RightTrigger);
        Drive.bFire=Keys.Held(EKeys::LeftMouseButton)||Trigger||Keys.bContinuous;
        Drive.bRun=(!Options.bToggleSprint&&(Keys.Held(EKeys::LeftShift)||Keys.Held(EKeys::RightShift)))||Keys.bRunLock;
        Drive.bJump=Keys.bJump;
        Drive.bJet=Keys.Held(EKeys::SpaceBar)||Keys.Held(EKeys::Gamepad_FaceButton_Bottom)||Keys.bJumpTouch;
    }
    else
    {
        int Direction=FMath::Abs(Keys.Stick.Y)>.56? (Keys.Stick.Y>0?-1:1):FMath::Abs(Keys.Stick.X)>.6?(Keys.Stick.X>0?2:-2):0;
        Keys.Wait-=Dt;
        if(Direction && (Direction!=Keys.LastDirection||Keys.Wait<=0))
        {
            if(FMath::Abs(Direction)==2) Adjust(Direction/2); else Navigate(Direction);
            Keys.Wait=Keys.LastDirection==Direction?.145f:.36f;
        }
        Keys.LastDirection=Direction;
        double X,Y;
        if(GetMousePosition(X,Y))
        {
            auto Pos=FVector2D(X,Y)/InputScale;
            if((Pos-Keys.Pointer).SizeSquared()>1.25)
            {
                const bool Was=Keys.Pointer.X>=0;
                Keys.Pointer=Pos;
                if(Was&&Device==EDevice::Controller) SetDevice(EDevice::Desktop);
                if(Device==EDevice::Desktop)
                {
                    Hovered=Hit(Pos);
                    if(Hovered>=0&&Hovered<MenuCount()) Selection=Hovered;
                }
            }
        }
    }
    Keys.Mouse=Keys.TouchLook=FVector2D::ZeroVector;
    Keys.bJump=false;
    return Drive;
}
