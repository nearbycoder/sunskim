#include "SunGame.h"
#include "SunStage.h"
#include "Engine/World.h"
#include "Engine/Engine.h"
#include "Engine/NetDriver.h"
#include "Kismet/KismetSystemLibrary.h"
#include "Kismet/GameplayStatics.h"
#include "Interfaces/IPv4/IPv4Address.h"
#include "Sockets.h"
#include "SocketSubsystem.h"
#include "Misc/CommandLine.h"

using namespace Sun;
void ASunPlayer::SetScreen(EScreen New,int Selected)
{
    if((New==EScreen::Settings&&Screen!=EScreen::Devices&&Screen!=EScreen::Display)||New==EScreen::Guide||New==EScreen::Restart) Previous=Screen;
    if((Screen==EScreen::Settings||Screen==EScreen::Devices||Screen==EScreen::Display)&&!bSkipSave) Options.Write();
    if(Screen==EScreen::Play||New==EScreen::Play)
    {
        Keys.Release(bRunning&&Options.bKeepSweep&&Screen!=EScreen::Restart&&New!=EScreen::Victory);
        Pilot.bFiring=Pilot.bWorking=false;
    }
    Selection=Selected;
    Hovered=-1;
    Screen=New;
    ScreenAge=0;
    Buttons.Reset();
    bPhoto=false;
    if (Screen==EScreen::Survey) { Focus=FaceAt(Pilot.Up);Selection=Focus; }
    if (Screen==EScreen::Play) bReframe=true;
    if (Screen!=EScreen::Play) {ToastLeft=0;PickupGlow=0;Streak=0;}
    UpdateCapture();
}
void ASunPlayer::StartShift(bool bNew)
{
    if(!bReady) return;
    if(auto* Mode=GetWorld()->GetAuthGameMode<ASunMode>())
    {
        if(bNew) Mode->StartNew(this);
        Mode->bStarted=true;
    }
    bRunning=true;
    SetScreen(EScreen::Play);
    bWon=Orb->Remaining==0;
    if(bNew||!bExists) Notify(TEXT("Collect dust, then ship it at the relay."),4.5f);
    else Notify(TEXT("Back on Vesper"),1.6f);
}
void ASunPlayer::Notify(const FString& S,float Duration)
{
    if(!IsLocalController()) { ReceiveNotice(S); return; }
    Toast=S; ToastLeft=Duration;
}
void ASunPlayer::ReceiveNotice_Implementation(const FString& S) { Notify(S); }
int ASunPlayer::MenuCount() const
{
    switch(Screen)
    {
        case EScreen::Title: return 5;
        case EScreen::Pause: return 7;
        case EScreen::Workshop: return ShopItems;
        case EScreen::Garage: return 3;
        case EScreen::Settings: return 12;
        case EScreen::Devices: case EScreen::Display: return 9;
        case EScreen::Survey: return 7;
        case EScreen::Guide: return 1;
        case EScreen::Link: return 3;
        case EScreen::Address: return 14;
        case EScreen::Victory: case EScreen::Restart: return 2;
        default: return 0;
    }
}
void ASunPlayer::Navigate(int Dir)
{
    int Count=MenuCount();
    if(!Count) return;
    if(Screen==EScreen::Address)
    {
        if(Dir>0) Selection=Selection>=12?0:FMath::Min(12,Selection+3);
        else Selection=Selection<3?13:FMath::Max(0,Selection-3);
    }
    else if(Screen==EScreen::Workshop&&!Portrait())
    {
        int Col=Selection/4;
        Selection=Col*4+(Selection%4+Dir+4)%4;
    }
    else Selection=(Selection+Dir+Count)%Count;
    if(Screen==EScreen::Survey&&Selection<6) Focus=Selection;
    Sfx("Tap",.6f,Dir>0?1.03:.96);
}
void ASunPlayer::Adjust(int Sign)
{
    if(Screen==EScreen::Workshop)
    {
        Selection=(Selection+4)%8;Sfx("Tap");return;
    }
    if(Screen==EScreen::Address)
    {
        Selection=(Selection+14+Sign)%14;
        Sfx("Tap");return;
    }
    if(Screen==EScreen::Display)
    {
        if(Selection<7) {Options.ChangeDisplay(Selection,Sign);Sfx("Tap",.8f,1.05f);}
        return;
    }
    if(Screen==EScreen::Devices)
    {
        switch(Selection)
        {
            case 0: Options.MoveDead=FMath::Clamp(Options.MoveDead+Sign*2,2,38);break;
            case 1: Options.AimDead=FMath::Clamp(Options.AimDead+Sign*2,2,38);break;
            case 2: Options.Response=(Options.Response+3+Sign)%3;break;
            case 3: Options.Rumble=FMath::Clamp(Options.Rumble+Sign,0,10);Feedback(.32f,.12f);break;
            case 4: Options.bLeftHand=!Options.bLeftHand;break;
            case 5: Options.bFixedPad=!Options.bFixedPad;break;
            case 6: Options.bToggleSprint=!Options.bToggleSprint;Keys.bRunLock=false;break;
            case 7: Options.bKeepSweep=!Options.bKeepSweep;if(!Options.bKeepSweep) Keys.bContinuous=Keys.bRunLock=false;break;
            default: return;
        }
        Sfx("Tap",.8f,1.05f);return;
    }
    if(Screen!=EScreen::Settings){Navigate(Sign);return;}
    auto Set=[&](int& X){ X=FMath::Clamp(X+Sign,0,10); };
    switch(Selection)
    {
        case 0: Set(Options.Look); break;
        case 1: Set(Options.PadLook);break;
        case 2: Set(Options.TouchLook);break;
        case 3: Options.bInvert=!Options.bInvert;break;
        case 4: Options.bTouch=!Options.bTouch;break;
        case 5: Options.Fov=FMath::Clamp(Options.Fov+Sign*2,72,110);break;
        case 6: Set(Options.Motion);break;
        case 7: Options.ChangeDisplay(0,Sign);break;
        case 8: Set(Options.Music);break;
        case 9: Set(Options.Fx);break;
        default: return;
    }
    Sfx("Tap",.8f,1.05f);
}
void ASunPlayer::Activate(int Index)
{
    if(Index<0||Index>=MenuCount()) return;
    if(bConnecting&&Screen==EScreen::Address)
    {
        if(Index>=12) CancelJoin(false);
        return;
    }
    Selection=Index;
    Sfx("OK",.76f); 
    auto Quit=[&]()
    {
        if(IsHost())
        {
            if(auto* GM=GetWorld()->GetAuthGameMode<ASunMode>()) GM->SettleGuests();
            Interaction(EOrder::Save);
        }
        UKismetSystemLibrary::QuitGame(this,this,EQuitPreference::Quit,false);
    };
    switch(Screen)
    {
    case EScreen::Title:
        if(Index==0) StartShift();
        if(Index==1) SetScreen(EScreen::Link);
        if(Index==2) SetScreen(EScreen::Guide);
        if(Index==3) SetScreen(EScreen::Settings);
        if(Index==4) Quit();
        break;
    case EScreen::Pause:
        if(Index==0) SetScreen(EScreen::Play);
        if(Index==1) SetScreen(EScreen::Guide);
        if(Index==2) SetScreen(EScreen::Settings);
        if(Index==3) {SetScreen(EScreen::Play);Interaction(EOrder::Home);}
        if(Index==4)
        {
            if(IsHost()) Interaction(EOrder::Save);else Notify(TEXT("The host saves everyone's progress."));
        }
        if(Index==5)
        {
            if(IsHost()) SetScreen(EScreen::Restart);
            else UGameplayStatics::OpenLevel(this,TEXT("/Engine/Maps/Entry"),true);
        }
        if(Index==6) Quit();
        break;
    case EScreen::Settings:
        if(Index==11) SetScreen(Previous);
        else if(Index==10) SetScreen(EScreen::Devices);
        else if(Index==7) SetScreen(EScreen::Display);
        else Adjust(1);
        break;
    case EScreen::Display:
        if(Index==8) SetScreen(EScreen::Settings,7);
        else Options.ChangeDisplay(Index,1);
        break;
    case EScreen::Devices:
        if(Index==8) SetScreen(EScreen::Settings,10);
        else Adjust(1);
        break;
    case EScreen::Workshop: Interaction(EOrder::Upgrade,Index);break;
    case EScreen::Garage:
        if(Index>Orb->Gear.Vehicles) {SetScreen(EScreen::Workshop,Index==1?5:6);}
        else { Interaction(EOrder::Ride,Index);SetScreen(EScreen::Play); }
        break;
    case EScreen::Survey:
        if(Index<6)
        {
            Focus=Index;
            SetScreen(EScreen::Play);
            Interaction(EOrder::Travel,Index);
        }
        else SetScreen(EScreen::Play);
        break;
    case EScreen::Guide: SetScreen(Previous);break;
    case EScreen::Link:
        if(Index==0)
        {
            auto* W=GetWorld();
            FURL Link;Link.Port=7777;Link.Map=W->GetMapName();
            if(W->GetNetDriver()||W->Listen(Link))
            {
                StartShift();
                Notify(TEXT("Crew session open on port 7777"),3);
            }
            else Notify(TEXT("Couldn't host. Port 7777 may already be in use."));
        }
        else if(Index==1) { Address.Empty();SetScreen(EScreen::Address); }
        else SetScreen(EScreen::Title,1);
        break;
    case EScreen::Address:
        if(Index<11 && Address.Len()<15) Address.AppendChar(Index==9?TEXT('.'):Index==10?TEXT('0'):TCHAR(TEXT('1')+Index));
        if(Index==11 && !Address.IsEmpty()) Address.LeftChopInline(1);
        if(Index==12)
        {
            FIPv4Address Parsed;
            TArray<FString> Octets;
            Address.ParseIntoArray(Octets,TEXT("."),false);
            bool Valid=Octets.Num()==4;
            for(const auto& Part:Octets)
            {
                if(Part.IsEmpty()||Part.Len()>3||FCString::Atoi(*Part)>255) Valid=false;
                for(TCHAR Chr:Part) if(!FChar::IsDigit(Chr)) Valid=false;
            }
            if(Valid&&FIPv4Address::Parse(Address,Parsed)&&Parsed.Value!=0&&Parsed.Value!=0xffffffffu)
            {
                bConnecting=true;
                ConnectionStart=FPlatformTime::Seconds();
                int Port=7777;
#if !UE_BUILD_SHIPPING
                if(bTestConnect) Port=17879;
#endif
                Notify(TEXT("Connecting to crew..."),2);
                ClientTravel(Parsed.ToString()+FString::Printf(TEXT(":%d"),Port),ETravelType::TRAVEL_Absolute);
            }
            else Notify(TEXT("Enter a valid IPv4 address."));
        }
        if(Index==13) SetScreen(EScreen::Link,1);
        break;
    case EScreen::Victory:
        if(Index==0) SetScreen(EScreen::Play);
        else if(GetNetMode()==NM_Standalone) SetScreen(EScreen::Restart);
        else Quit();
        break;
    case EScreen::Restart:
        if(Index==0) SetScreen(Previous);
        else if(GetNetMode()==NM_ListenServer)
        {
            if(auto* GM=GetWorld()->GetAuthGameMode<ASunMode>())
            {
                GM->SettleGuests();
                GM->SaveNow(this);
            }
            UGameplayStatics::OpenLevel(this,TEXT("/Engine/Maps/Entry"),true);
        }
        else StartShift(true);
        break;
    default: break;
    }
}
void ASunPlayer::Dispatch(int Key)
{
    if(Key<100) { Activate(Key); return; }
    if(Key>=300&&Key<322) {Selection=(Key-300)/2;Adjust((Key%2)?1:-1);return;}
    if(Key==Cmd::Accept){Activate(Selection);return;}
    if(Key==Cmd::Back)
    {
        Sfx("Tap",.7f,.81f);
        if(Screen==EScreen::Display) SetScreen(EScreen::Settings,7);
        else if(Screen==EScreen::Devices) SetScreen(EScreen::Settings,10);
        else if(Screen==EScreen::Settings||Screen==EScreen::Guide||Screen==EScreen::Restart) SetScreen(Previous);
        else if(Screen==EScreen::Link) SetScreen(EScreen::Title,1);
        else if(Screen==EScreen::Address)
        {
            if(bConnecting) CancelJoin(false);
            else SetScreen(EScreen::Link,1);
        }
        else if(Screen!=EScreen::Title) SetScreen(EScreen::Play);
        return;
    }
    if(Screen!=EScreen::Play) return;
    switch(Key)
    {
        case Cmd::Pause:SetScreen(EScreen::Pause); break;
        case Cmd::Map:SetScreen(EScreen::Survey);Sfx("Scan",.6f);break;
        case Cmd::Shop:SetScreen(EScreen::Workshop);Sfx("OK",.7f);break;
        case Cmd::Drive:SetScreen(EScreen::Garage,Pilot.Vehicle);Sfx("OK");break;
        case Cmd::Work:case Cmd::SweepLock:
            Keys.bContinuous=!Keys.bContinuous;
            Notify(Keys.bContinuous?TEXT("Continuous sweep on"):TEXT("Continuous sweep off"),1.25f);
            Sfx("Tap");break;
        case Cmd::Jump: Keys.bJump=true;break;
        case Cmd::Use: Interaction(EOrder::Use);break;
        case Cmd::Send: Interaction(EOrder::Remote);break;
        case Cmd::Deploy:Interaction(EOrder::Build);break;
        case Cmd::View:
            if(Pilot.Vehicle) Options.bHighCam=!Options.bHighCam;
            else { Options.bThird=!Options.bThird; bReframe=true; }
            if(!bSkipSave) Options.Write();
            Sfx("Tap");break;
        case Cmd::Scan: Pulse();break;
        case Cmd::Sprint:Keys.bRunLock=!Keys.bRunLock;break;
        case Cmd::Home: Interaction(EOrder::Home);break;
        case Cmd::ForwardTool: case Cmd::PrevTool:
            if(!Orb->Gear.Tools) { Notify(TEXT("New tools are available in the workshop."));break; }
            Interaction(EOrder::SelectTool,(Pilot.Tool+Orb->Gear.Tools+1+(Key==Cmd::ForwardTool?1:-1))%(Orb->Gear.Tools+1));
            break;
        default: break;
    }
}
void ASunPlayer::Pulse()
{
    if(ScanLeft>5.45f) return;
    ScanLeft=6.f;
    HintCell=Orb->Nearest(Pilot.Up);
    if(HintCell!=-1) ScanTarget=FVector(Orb->Centers[HintCell]);
    else ScanTarget=FVector::ZeroVector;
    Sfx("Scan",.83f);
    if(HintCell==-1) Notify(TEXT("Vesper is completely clean."));
    else Notify(TEXT("Dust highlighted for six seconds"),1.7f);
}
void ASunPlayer::Interaction(EOrder Order,int Arg)
{
    if(!Orb||!bReady) return;
    if(HasAuthority()) Perform(Order,Arg);else ServerOrder(uint8(Order),Arg);
}
void ASunPlayer::ServerOrder_Implementation(uint8 Order,int Arg)
{
    if(Order<=uint8(EOrder::Home)&&Orb&&bReady) Perform(EOrder(Order),Arg);
}
void ASunPlayer::Perform(EOrder Order,int Arg)
{
    FOrbit& O=*Orb;
    auto& G=O.Gear;
    const auto Reposition=[&](FVector U,FVector F)
    {
        Pilot.Warp(U,F);
        if(IsLocalController()) { bReframe=true;Sfx("Scan",.82f,1.18f); }
        else { ServerClock=0;ReceiveWarp(U,F,++WarpSerial); }
    };
    const auto SetRig=[&]()
    {
        if(IsLocalController()) {bReframe=true;if(Stage) Stage->Sway=1;Sfx("OK",.75f,.92f);}
        else ReceiveMotionMode(Pilot.Tool,Pilot.Vehicle);
    };
    switch(Order)
    {
    case EOrder::Use:
        if(O.Recover(Pilot)) {Notify(TEXT("Sun core recovered    +750"));Sfx("Prize"); Feedback(.24f,.16f);break;}
        if(O.CanSell(Pilot))
        {
            if(!Pilot.Load) {Notify(TEXT("Collect some dust before you ship."));break;}
            O.Sell(Pilot); Feedback(.39f,.24f); break;
        }
        if(!Pilot.Vehicle && (Distance(Pilot.Up,FOrbit::Buggy())<350||Distance(Pilot.Up,FOrbit::Hover())<460))
        {
            int V=Distance(Pilot.Up,FOrbit::Buggy())<350?1:2;
            if(G.Vehicles>=V) {Pilot.Vehicle=V;SetRig();Notify(FString(VehicleName(V))+TEXT(" online"));}
            else if(IsLocalController()) SetScreen(EScreen::Workshop,V==1?5:6);
            else Notify(TEXT("Unlock this rig in the workshop."));
            break;
        }
        Notify(TEXT("Move closer to a relay or a sun core."));break;
    case EOrder::Remote:
        if(!Pilot.Load) {Notify(TEXT("Your cargo tank is empty."));break;}
        O.Sell(Pilot,!O.CanSell(Pilot));break;
    case EOrder::Upgrade:
        if(Arg<0||Arg>=ShopItems) break;
        {
            const FOffer Offer=G.Offer(Arg,O.Depots.Num()-1);
            if(Offer.bMax) {Notify(TEXT("Already fully upgraded."));break;}
            if(!G.Buy(Arg,O.Depots.Num()-1)) {Notify(TEXT("Need ")+Digits(Offer.Price-G.Credits)+TEXT(" more credits"));Sfx("Error");break;}
            if(Arg==0){Pilot.Tool=G.Tools;SetRig();}
            if(Arg==5||Arg==6) {Pilot.Vehicle=Arg-4;SetRig();}
            ++O.Event;
            Notify(Offer.Name+TEXT(" ready"));
            Sfx("Prize",.97f); Feedback(.24f,.1f);
        }
        break;
    case EOrder::Build:
        if(!G.BeaconKits) {Notify(TEXT("Pick up a relay kit in the workshop."));break;}
        if(!O.Deploy(Pilot)) {Notify(TEXT("Find open ground at least 12 m from a relay."));break;}
        Notify(TEXT("Relay online"));Sfx("Prize");break;
    case EOrder::Ride:
        if(Arg>=0&&Arg<=G.Vehicles&&Arg!=Pilot.Vehicle)
        {
            Pilot.Vehicle=Arg;SetRig();
            Notify(VehicleName(Arg),1.24f);
        }
        break;
    case EOrder::SelectTool:
        if(Arg>=0&&Arg<=G.Tools) { Pilot.Tool=Arg;Pilot.Vehicle=0;SetRig();Notify(ToolName(Arg),1.22f); }
        else Notify(TEXT("Unlock this tool in the workshop."));
        break;
    case EOrder::Travel:
        if(Arg>=0&&Arg<6)
        {
            FVector Target=FaceDir(Arg,.5,.5),F=ForwardAt(Target);
            if(O.Parts[Arg].Left)
            {
                int Nearest=O.Nearest(Target,Arg);
                if(Nearest!=INDEX_NONE)
                {
                    Target=FVector(O.Centers[Nearest]).GetSafeNormal();
                    F=ForwardAt(Target);
                    Target=Offset(Target,-F*156);
                }
            }
            Reposition(Target,F);Notify(SectorName(Arg));
        }
        break;
    case EOrder::Home: Reposition(Landing(460.,-240.),FVector(1,.09,0)); Notify(TEXT("Daybreak relay"),1.45f);break;
    case EOrder::Save:
        if(IsLocalController()&&bRunning)
            if(auto* GM=GetWorld()->GetAuthGameMode<ASunMode>()) GM->SaveNow(this);
        break;
    }
    bDirtyNet=true;
}
void ASunPlayer::ReceiveWarp_Implementation(FVector_NetQuantizeNormal Destination,FVector_NetQuantizeNormal Front,uint16 Serial)
{
    WarpSerial=Serial;
    Pilot.Warp(Destination,Front); bReframe=true;Sfx("Scan");
}
void ASunPlayer::ReceiveMotionMode_Implementation(uint8 Tool,uint8 Vehicle)
{
    Pilot.Tool=FMath::Min<int>(3,Tool);Pilot.Vehicle=FMath::Min<int>(2,Vehicle);
    if(Stage) Stage->Sway=1;
    bReframe=true;Sfx("OK");
}
