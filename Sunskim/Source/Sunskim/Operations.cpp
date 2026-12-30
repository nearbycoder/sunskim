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
    PlanOrder=0;
    if(New==EScreen::Title) Lap.Clear();
    ScreenAge=0;
    Buttons.Reset();
    bPhoto=false;
    if(Screen==EScreen::Survey) {Focus=FaceAt(Pilot.Up);Selection=Orb->SiteAt(Pilot.Up)%SitesPerSector;}
    if(Screen==EScreen::Blueprints) {BookPage=FMath::Min(8,Orb->Gear.Grade/8);Selection=Orb->Gear.Grade%8;}
    if (Screen==EScreen::Play) bReframe=true;
    if (Screen!=EScreen::Play) {ToastLeft=0;PickupGlow=0;Streak=0;}
    UpdateCapture();
}
void ASunPlayer::StartShift(bool bNew)
{
    if(!bReady) return;
    if(auto* Mode=GetWorld()->GetAuthGameMode<ASunMode>())
    {
        if(bNew) {Lap.Clear();Mode->StartNew(this);}
        Mode->bStarted=true;
    }
    bRunning=true;
    PlanFocus=0;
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
        case EScreen::Garage: return PaintEntry+1;
        case EScreen::PaintShop: return Paint::Count;
        case EScreen::Construction: return 3;
        case EScreen::Blueprints: return 8;
        case EScreen::Settings: return 12;
        case EScreen::Devices: case EScreen::Display: return 9;
        case EScreen::Survey: return SitesPerSector+1;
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
        Selection=(Selection/6)*6+(Selection%6+Dir+6)%6;
    else if(Screen==EScreen::Garage)
    {
        const bool VehicleColumn=Selection<=VehicleCount||Selection==PaintEntry;
        const int Row=Selection==PaintEntry?ToolCount-1:VehicleColumn?Selection:Selection-VehicleCount-1;
        const int Next=(Row+Dir+ToolCount)%ToolCount;
        Selection=!VehicleColumn?VehicleCount+1+Next:Next>VehicleCount?PaintEntry:Next;
    }
    else if(Screen==EScreen::PaintShop)
    {
        const int Columns=Portrait()?2:3;
        Selection=(Selection+Dir*Columns+Count)%Count;
    }
    else Selection=(Selection+Dir+Count)%Count;
    Sfx("Tap",.6f,Dir>0?1.03:.96);
}
void ASunPlayer::Adjust(int Sign)
{
    if(Screen==EScreen::Workshop)
    {
        Selection=(Selection+6)%ShopItems;Sfx("Tap");return;
    }
    if(Screen==EScreen::Garage)
    {
        if(Selection>=PaintEntry-1) Selection=Selection==PaintEntry?PaintEntry-1:PaintEntry;
        else Selection+=Selection<=VehicleCount?VehicleCount+1:-VehicleCount-1;
        Sfx("Tap");return;
    }
    if(Screen==EScreen::PaintShop)
    {
        const int Columns=Portrait()?2:3;
        Selection=Selection/Columns*Columns+(Selection%Columns+Sign+Columns)%Columns;
        Sfx("Tap");return;
    }
    if(Screen==EScreen::Survey)
    {
        Focus=(Focus+Sectors+Sign)%Sectors;
        Sfx("Tap");return;
    }
    if(Screen==EScreen::Blueprints)
    {
        BookPage=(BookPage+9+Sign)%9;
        Sfx("Tap");return;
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
    case EScreen::Blueprints:
        {
            const int Grade=1+BookPage*8+Index;
            if(Grade>Orb->Gear.Grade) {Notify(TEXT("Keep cleaning to unlock this blueprint."));break;}
            for(int I=1;I<ToolCount;++I) if(Campaign::ToolGrade[I]==Grade) {SetScreen(EScreen::Play);Interaction(EOrder::SelectTool,I);return;}
            for(int I=1;I<=VehicleCount;++I) if(Campaign::VehicleGrade[I]==Grade) {SetScreen(EScreen::Play);Interaction(EOrder::Ride,I);return;}
            Notify(TEXT("This blueprint is fitted automatically."));
        }
        break;
    case EScreen::PaintShop:
        if(Orb->AvailablePaint(Index)!=Index)
        {
            const auto& Finish=Paint::Catalog[Index];
            Notify(FString::Printf(TEXT("%s    %d / %d"),Finish.Objective,Orb->PaintProgress(Index),Finish.Target));
            break;
        }
        Options.Finish=Index;
        if(!bSkipSave) Options.Write();
        SetScreen(EScreen::Play);
        Notify(FString::Printf(TEXT("%s paint applied"),Paint::Catalog[Index].Name));
        Sfx("OK");
        break;
    case EScreen::Garage:
        if(Index==PaintEntry) SetScreen(EScreen::PaintShop,Orb->AvailablePaint(Options.Finish));
        else if(Index<=VehicleCount)
        {
            if(!Orb->Gear.HasRig(Index)) {Notify(FString::Printf(TEXT("Unlock at grade %02d"),Campaign::VehicleGrade[Index]));break;}
            SetScreen(EScreen::Play);Interaction(EOrder::Ride,Index);
        }
        else
        {
            const int Tool=Index-VehicleCount-1;
            if(!Orb->Gear.HasTool(Tool)) {Notify(FString::Printf(TEXT("Unlock at grade %02d"),Campaign::ToolGrade[Tool]));break;}
            SetScreen(EScreen::Play);Interaction(EOrder::SelectTool,Tool);
        }
        break;
    case EScreen::Construction:
        if(Index==2) SetScreen(EScreen::Workshop,8);
        else {SetScreen(EScreen::Play);Interaction(EOrder::Build,Index);}
        break;
    case EScreen::Survey:
        if(Index==SitesPerSector) {MarkCircuit();break;}
        if(Pilot.Load) {Notify(TEXT("Deposit cargo before travelling. Return to a relay first."));break;}
        if(Pilot.Returning()) {Notify(TEXT("Wait until the shuttle has landed."));break;}
        SetScreen(EScreen::Play);
        Interaction(EOrder::Travel,Focus*SitesPerSector+Index);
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
    if(Key==Cmd::PrevPage||Key==Cmd::NextPage) {Adjust(Key==Cmd::PrevPage?-1:1);return;}
    if(Screen==EScreen::Workshop)
    {
        if(Key==Cmd::Batch) {Interaction(EOrder::Fill,Selection);return;}
        if(Key==Cmd::Priority)
        {
            PlanFocus=(PlanFocus+1)%Campaign::PlanCount;
            PlanOrder=0;
            Sfx("Tap",.75f,1.f+.06f*PlanFocus);return;
        }
        if(Key==Cmd::Balance) {Interaction(EOrder::Balance,PlanOrder);return;}
        if(Key==Cmd::AutoTune) {Interaction(EOrder::AutoTune);return;}
        if(Key==Cmd::Catalog) {SetScreen(EScreen::Blueprints);return;}
    }
    if(Screen==EScreen::Survey)
    {
        if(Key==Cmd::Home) {SetScreen(EScreen::Play);Interaction(EOrder::Home);return;}
        if(Key>=400&&Key<400+Sectors) {Focus=Key-400;return;}
    }
    if(Key==Cmd::Back)
    {
        Sfx("Tap",.7f,.81f);
        if(Screen==EScreen::Blueprints) SetScreen(EScreen::Workshop);
        else if(Screen==EScreen::PaintShop) SetScreen(EScreen::Garage,PaintEntry);
        else if(Screen==EScreen::Display) SetScreen(EScreen::Settings,7);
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
        case Cmd::Drive:SetScreen(EScreen::Garage,Pilot.Vehicle?Pilot.Vehicle:VehicleCount+1+Pilot.Tool);Sfx("OK");break;
        case Cmd::Work:case Cmd::SweepLock:
            Keys.bContinuous=!Keys.bContinuous;
            Notify(Keys.bContinuous?TEXT("Continuous sweep on"):TEXT("Continuous sweep off"),1.25f);
            Sfx("Tap");break;
        case Cmd::Jump: Keys.bJump=true;break;
        case Cmd::Use: Interaction(EOrder::Use);break;
        case Cmd::Send: Interaction(EOrder::Remote);break;
        case Cmd::Deploy:SetScreen(EScreen::Construction,Orb->Kits(true)>0?0:Orb->Kits(false)>0?1:0);Sfx("Tap");break;
        case Cmd::View:
            if(Pilot.Vehicle) Options.bHighCam=!Options.bHighCam;
            else { Options.bThird=!Options.bThird; bReframe=true; }
            if(!bSkipSave) Options.Write();
            Sfx("Tap");break;
        case Cmd::Scan: Pulse();break;
        case Cmd::Sprint:Keys.bRunLock=!Keys.bRunLock;break;
        case Cmd::Home: Interaction(EOrder::Home);break;
        case Cmd::ForwardTool: case Cmd::PrevTool:
            if(!Orb->Gear.Grade) {Notify(TEXT("Earn grade 01 for the split broom."));break;}
            Interaction(EOrder::SelectTool,Orb->Gear.NextTool(Pilot.Tool,Key==Cmd::ForwardTool?1:-1));
            break;
        default: break;
    }
}
void ASunPlayer::Pulse()
{
    if(ScanLeft>ScanDuration-.5f&&ScanLeft>0) return;
    ScanLeft=ScanDuration=float(Orb->Gear.ScanTime());
    HintCell=Orb->Nearest(Pilot.Up);
    if(HintCell!=-1) ScanTarget=FVector(Orb->Centers[HintCell]);
    else ScanTarget=FVector::ZeroVector;
    Sfx("Scan",.83f);
    if(HintCell==-1) Notify(TEXT("Vesper is completely clean."));
    else Notify(FString::Printf(TEXT("Dust and cores highlighted for %.1f s"),ScanDuration),1.7f);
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
    if(Pilot.Returning()&&Order!=EOrder::Save&&Order!=EOrder::Upgrade&&Order!=EOrder::Fill&&Order!=EOrder::Balance&&Order!=EOrder::AutoTune)
    {
        Notify(TEXT("Shuttle in flight. Wait for landing."));return;
    }
    const auto SetRig=[&]()
    {
        if(IsLocalController()) {bReframe=true;if(Stage) Stage->Sway=1;Sfx("OK",.75f,.92f);}
        else ReceiveMotionMode(Pilot.Tool,Pilot.Vehicle);
    };
    switch(Order)
    {
    case EOrder::Use:
        {
            if(O.Recover(Pilot))
            {
                Notify(TEXT("Sun core recovered    +")+Digits(Campaign::CoreReward));Sfx("Prize");Feedback(.24f,.16f);break;
            }
            const int Line=O.NearestIntake(Pilot);
            if(Line>=0&&Pilot.Load)
            {
                const int Qty=O.LoadBelt(Pilot,Line);
                if(Qty>0)
                {
                    Notify(FString::Printf(TEXT("%s on the belt    /    %.1f s to relay"),*Digits(Qty),O.TransitTime(Line)),3.f);
                    Feedback(.24f,.13f);Sfx("OK");
                }
                else Notify(TEXT("Hopper full. Wait for a delivery."));
                break;
            }
            if(O.CanSell(Pilot))
            {
                if(!Pilot.Load) {Notify(TEXT("Collect dust before you ship."));break;}
                O.Sell(Pilot);Feedback(.39f,.24f);break;
            }
            if(!Pilot.Vehicle)
            for(int I=1;I<=VehicleCount;++I)
            {
                auto Spot=FOrbit::Parked(I);
                if(Distance(Pilot.Up,Spot.N)>Spot.Radius+211.) continue;
                if(G.HasRig(I)) {Pilot.Vehicle=I;SetRig();Notify(FString(VehicleName(I))+TEXT(" online"));bDirtyNet=true;}
                else Notify(FString::Printf(TEXT("%s unlocks at grade %02d"),VehicleName(I),Campaign::VehicleGrade[I]));
                return;
            }
            Notify(Line>=0?TEXT("Collect dust to load this conveyor."):TEXT("Move closer to a relay, intake or sun core."));
        }
        break;
    case EOrder::Remote:
        if(!O.RemoteReady()) {Notify(TEXT("Remote shipping unlocks at 97% clean."));break;}
        if(!Pilot.Load) {Notify(TEXT("Your cargo tank is empty."));break;}
        O.Sell(Pilot,!O.CanSell(Pilot));break;
    case EOrder::AutoTune:
        G.bAuto=!G.bAuto;++O.Event;
        if(G.bAuto) O.Buy(INDEX_NONE,Campaign::Ranks);
        Notify(G.bAuto?TEXT("Auto-fit on. Earned ranks fit evenly."):TEXT("Auto-fit off."));break;
    case EOrder::Upgrade:case EOrder::Fill:case EOrder::Balance:
        {
            int Track=Order==EOrder::Balance?INDEX_NONE:Arg;
            if(Track<0&&Order!=EOrder::Balance) break;
            if(Track>=ShopItems) break;
            if(G.Purchased()==Campaign::Ranks) {Notify(TEXT("Every tuning track is complete."));break;}
            if(Track>=0&&G.R[Track]==Campaign::RankCap) {Notify(TEXT("This track is complete."));break;}
            if(O.Available()<=0) {Notify(TEXT("Clean more dust to earn tuning ranks."));break;}
            const int Added=Order==EOrder::Balance?O.Fit(Arg):O.Buy(Track,Order==EOrder::Upgrade?1:Campaign::Ranks);
            if(!Added&&Order==EOrder::Balance&&G.Credits>=O.Price())
            {
                Notify(TEXT("The workshop changed. Check the updated plan."));Sfx("Error");break;
            }
            if(!Added) {Notify(TEXT("Need ")+Digits(O.Price()-G.Credits)+TEXT(" more credits"));Sfx("Error");break;}
            Notify(FString::Printf(TEXT("%d %s fitted"),Added,Added==1?TEXT("rank"):TEXT("ranks")),1.35f);
            Sfx("Prize",.97f);Feedback(.24f,.1f);
        }
        break;
    case EOrder::Build:
        if(Arg==0)
        {
            FString Reason;
            if(O.AddLine(Pilot,Reason)) {Notify(TEXT("Conveyor ready. Load cargo at the intake."));Sfx("Prize");}
            else Notify(Reason);
        }
        if(Arg==1)
        {
            if(O.Kits(false)<=0) {Notify(TEXT("Earn a relay kit through cleaning."));break;}
            if(!O.Deploy(Pilot)) {Notify(TEXT("Find open ground at least 12 m from a relay."));break;}
            Notify(TEXT("Relay online"));Sfx("Prize");
        }
        break;
    case EOrder::Ride:
        if(G.HasRig(Arg)) {Pilot.Vehicle=Arg;SetRig();Notify(VehicleName(Arg),1.24f);}
        break;
    case EOrder::SelectTool:
        if(G.HasTool(Arg)) {Pilot.Tool=Arg;Pilot.Vehicle=0;SetRig();Notify(ToolName(Arg),1.22f);}
        else if(Arg>=0&&Arg<ToolCount) Notify(FString::Printf(TEXT("Unlock at grade %02d"),Campaign::ToolGrade[Arg]));
        break;
    case EOrder::Travel:
        if(Pilot.Load) {Notify(TEXT("Deposit cargo before travelling."));break;}
        if(Arg>=0&&Arg<SiteCount)
        {
            FVector Forward;
            const FVector N=O.Arrival(Arg,Forward);
            Pilot.Warp(N,Forward);Pilot.bCanResume=false;
            if(Lap.Active()) Lap.Reset(N);
            if(IsLocalController()) {bReframe=true;Sfx("Scan",.82f,1.18f);}
            else {ServerClock=0;ReceiveWarp(N,Forward,++WarpSerial,false);}
            Notify(SiteName(Arg));
        }
        break;
    case EOrder::Home:
        if(O.Return(Pilot))
        {
            if(IsLocalController()) {Keys.Release();bReframe=true;Sfx("Scan",.82f,1.18f);}
            else ReceiveFlight(Pilot.Destination,Pilot.DockFacing,Pilot.Duration,++WarpSerial,Pilot.bCanResume);
            Notify(Pilot.bCanResume?TEXT("Returning to the nearest relay"):TEXT("Back to your last worksite"),1.55f);
        }
        else Notify(Pilot.Load?TEXT("At the relay. Deposit your cargo."):TEXT("You are at a relay."));
        break;
    case EOrder::Save:
        if(IsLocalController()&&bRunning)
            if(auto* GM=GetWorld()->GetAuthGameMode<ASunMode>()) GM->SaveNow(this);
        break;
    }
    bDirtyNet=true;
}
void ASunPlayer::ReceiveFlight_Implementation(FVector_NetQuantizeNormal Destination,FVector_NetQuantizeNormal Front,float Seconds,uint16 Serial,bool bMayResume)
{
    WarpSerial=Serial;Keys.Release();
    Pilot.bCanResume=bMayResume;
    Pilot.FlyTo(Destination,Front,Seconds);bReframe=true;Sfx("Scan");
}
void ASunPlayer::ReceiveWarp_Implementation(FVector_NetQuantizeNormal Destination,FVector_NetQuantizeNormal Front,uint16 Serial,bool bMayResume)
{
    WarpSerial=Serial;Pilot.bCanResume=bMayResume;
    Pilot.Warp(Destination,Front);bReframe=true;Sfx("Scan");
    if(Lap.Active()) Lap.Reset(Destination);
}
void ASunPlayer::ReceiveMotionMode_Implementation(uint8 Tool,uint8 Vehicle)
{
    Pilot.Tool=FMath::Min<int>(ToolCount-1,Tool);Pilot.Vehicle=FMath::Min<int>(VehicleCount,Vehicle);
    if(Stage) Stage->Sway=1;
    bReframe=true;Sfx("OK");
}
