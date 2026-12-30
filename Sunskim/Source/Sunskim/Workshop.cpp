#include "FlightDeck.h"

using namespace Sun;
namespace
{
FString ValueFor(int Track,const FEquipment& G,const FPilot& P)
{
    switch(Track)
    {
        case 0:return FString::Printf(TEXT("%.3f m radius"),G.BrushRadius(P.Tool,P.Vehicle)*.01);
        case 1:return FString::Printf(TEXT("%.2f%% efficiency"),100.*Campaign::Efficiency(G.Grade,G.R,P.Tool,P.Vehicle));
        case 2:return Digits(G.Capacity(P.Vehicle))+TEXT(" dust");
        case 3:return FString::Printf(TEXT("%.2f m/s"),Campaign::Speed(G.Grade,G.R,P.Vehicle));
        case 4:return FString::Printf(TEXT("%.3f s flight"),Campaign::JetTime(G.Grade,G.R,Hovercraft(P.Vehicle)?P.Vehicle:0));
        case 5:return FString::Printf(TEXT("%.2f%% / s"),100.*Campaign::JetRegen(G.Grade,G.R));
        case 6:return FString::Printf(TEXT("%.2f%% response"),100.*Campaign::Handling(G.Grade,G.R));
        case 7:return FString::Printf(TEXT("%.2f s scan"),G.ScanTime());
        case 8:return FString::Printf(TEXT("%.2f m span"),Campaign::BeltLength(G.Grade,G.R));
        case 9:return FString::Printf(TEXT("%.3f m/s"),Campaign::BeltSpeed(G.Grade,G.R));
        case 10:return Digits(Campaign::Hopper(G.Grade,G.R))+TEXT(" dust");
        default:return FString::Printf(TEXT("%.3f m range"),Campaign::DroneRange(G.Grade,G.R));
    }
}
}
void FFlightDeck::Shop()
{
    const auto& G=Orb.Gear;
    const float Wide=Tall?708:1310,High=Tall?1364:846;
    const float X=CX-Wide*.5f,Y=CY-High*.5f;
    Panel(X,Y,Wide,High);
    const FString Kicker=FString::Printf(TEXT("GRADE %02d   /   %s"),G.Grade,Campaign::Title[G.Grade]);
    Header("Shop",Kicker,TEXT("Workshop"),X+35,Y+16,Wide-70);
    const float CoinX=X+Wide-319;
    Box(CoinX,Y+34,207,51,Slate,16);
    Icon("Coin",CoinX+30,Y+60,28,Gold);
    Label(Digits(G.Credits),CoinX+187,Y+59,27,Gold,1,2,false,135);
    Box(X+34,Y+108,Wide-68,60,Hex(0x192d45),14);
    const int CanFit=FMath::Max(0,Orb.Available());
    const int Cost=Orb.Price();
    const FTuningPlan Plan=Orb.Quote(P.PlanFocus);
    P.PlanOrder=Plan.Order();
    const FGoal Goal=Orb.NextGoal();
    const FString Target=G.Grade==Campaign::Grades?TEXT("Vesper restored"):
        Digits(Goal.Left(Orb.Cleaned()))+TEXT(" dust to ")+Goal.Name;
    Label(FString::Printf(TEXT("%s / 2,304 fitted"),*Digits(G.Purchased())),X+57,Y+137,22,White,1,0,false,190);
    Label(FString::Printf(TEXT("%d available"),CanFit),CX,Y+137,22,CanFit?Mint:Dull,1,1,false,180);
    if(Cost)
    {
        Icon("Coin",X+Wide-226,Y+138,25,Gold);
        Label(TEXT("Next   ")+Digits(Cost),X+Wide-58,Y+137,22,G.Credits>=Cost?White:Gold,1,2,false,145);
    }
    else Label(TEXT("COMPLETE"),X+Wide-57,Y+137,20,Mint,1,2);
    const FName Icons[]={"Brush","Upgrade","Pack","Run","Jump","Bolt","Options","Radar","Relay","Ride","Bag","Drone"};
    const float Card=Tall?640:611;
    for(int I=0;I<ShopItems;++I)
    {
        const float L=X+34+(Tall?0:(I/6)*630),T=Y+185+(Tall?I*76:I%6*86);
        const bool Selected=P.Selection==I,Max=G.R[I]>=Campaign::RankCap;
        const float Height=Tall?68:77;
        const int Added=Plan.Levels[I]-G.R[I];
        if(Selected) Box(L-3,T-3,Card+6,Height+6,Gold,16);
        Box(L,T,Card,Height,Selected?Hex(0x2c3e57):Hex(0x19293e),14);
        Badge(Icons[I],L+42,T+Height*.5f,52,Selected?Gold:Mint);
        Label(Campaign::TrackName[I],L+82,T+22,24,White,1,0,false,197);
        Label(ValueFor(I,G,Pilot),L+290,T+23,18,Mint,1,0,false,172);
        const FString Ranks=Max?TEXT("MAX"):Added?FString::Printf(TEXT("%d +%d / 192"),G.R[I],Added):FString::Printf(TEXT("%d / 192"),G.R[I]);
        Label(Ranks,L+Card-17,T+22,18,Added||Selected?Gold:Dull,1,2,false,125);
        Label(Campaign::TrackInfo[I],L+82,T+(Tall?44:49),18.5f,Dull,0,0,false,Card-106);
        Bar(L+82,T+Height-9,Card-105,4,G.R[I]/float(Campaign::RankCap),Selected?Gold:Mint);
        Hit(L,T,Card,Height,I);
    }
    // Keep the purchase in a fixed position when a crew member earns or
    // spends ranks. Cycling the preview never spends shared funds.
    const FString Fit=Plan.Count?FString::Printf(TEXT("Fit %d   /   %s cr"),Plan.Count,*Digits(Plan.Cost)):TEXT("Fit plan");
    const FString Action[]={TEXT("Max selected"),Fit,G.bAuto?TEXT("Auto-fit on"):TEXT("Auto-fit off"),TEXT("Blueprints"),Campaign::PlanName[P.PlanFocus]};
    const TCHAR* Keys[]={TEXT("X"),TEXT("B"),TEXT("T"),TEXT("J"),TEXT("C")};
    const TCHAR* Xbox[]={TEXT("X"),TEXT("RB"),TEXT("Y"),TEXT("LB"),TEXT("RS")};
    const int Press[]={Cmd::Batch,Cmd::Balance,Cmd::AutoTune,Cmd::Catalog,Cmd::Priority};
    const int Column[]={2,1,3,4,0};
    for(int I=0;I<5;++I)
    {
        const bool Cycle=I==4,Ready=I==1&&Plan.Count,Active=I==2&&G.bAuto;
        const float L=X+34+(Tall?(I%2)*326:Column[I]*251);
        const float T=Y+(Tall?(Cycle?1098:1161+I/2*65):715);
        const float Width=Tall?314:238;
        const Ink Fore=Ready||Active?Dark:Cycle?Mint:I==1?Dull:White;
        Box(L,T,Width,53,Ready?Gold:Active?Mint:Cycle?Hex(0x133d49):Slate,14);
        if(Cycle) Icon("Right",L+Width-21,T+27,21,Mint);
        const float End=L+Width-(Cycle?39:13);
        if(P.Device==EDevice::Fingers) Label(Action[I],L+(End-L+13)*.5f,T+26,23,Fore,1,1,false,End-L-13);
        else
        {
            const float K=Key(Keys[I],Xbox[I],L+15,T+26,26);
            Label(Action[I],L+27+K,T+25,22,Fore,1,0,false,End-L-27-K);
        }
        Hit(L,T,Width,53,Press[I]);
    }
    FString Hint=Campaign::PlanInfo[P.PlanFocus];
    if(G.bAuto) Hint=TEXT("Auto-fit balances all tracks as you earn ranks.");
    else if(!Plan.Count&&Cost)
    {
        if(CanFit) Hint=TEXT("Deliver ")+Digits(FMath::Max(0,Cost-G.Credits))+TEXT(" more dust to fit a rank.");
        else if(Orb.FirstRankLeft()>0) Hint=Digits(Orb.FirstRankLeft())+TEXT(" dust to your first rank.");
        else Hint=TEXT("Sweep to earn ranks. Deliver cargo to pay for them.");
    }
    const bool Notice=P.ToastLeft>0&&!P.Toast.IsEmpty();
    if(Notice) Hint=P.Toast;
    const Ink HintInk=Notice?Gold:Dull;
    Footer(X+39,Y+High-39,Wide-78,TEXT("Fit one rank"));
    if(Tall)
    {
        Label(Target,X+517,Y+1124,19,Mint,1,1,false,307);
        // Longer plan descriptions share two lines between Select and Back.
        int Gap=Hint.Len()/2;
        if(Hint.Len()>29)
        {
            for(int Offset=0;Offset<Hint.Len()/2;++Offset)
            {
                if(Hint[Gap+Offset]==TEXT(' ')) {Gap+=Offset;break;}
                if(Hint[Gap-Offset]==TEXT(' ')) {Gap-=Offset;break;}
            }
        }
        if(Hint.Len()>29&&Hint[Gap]==TEXT(' '))
        {
            Label(Hint.Left(Gap),CX+32,Y+High-51,18,HintInk,0,1,false,286);
            Label(Hint.Mid(Gap+1),CX+32,Y+High-29,18,HintInk,0,1,false,286);
        }
        else Label(Hint,CX+32,Y+High-39,19,HintInk,1,1,false,286);
    }
    else
    {
        Label(Target,CX,Y+High-54,20,Mint,1,1,false,700);
        Label(Hint,CX,Y+High-29,19,HintInk,0,1,false,730);
    }
}
void FFlightDeck::Blueprints()
{
    const auto& G=Orb.Gear;
    const float Width=Tall?821:1120,Height=Tall?1038:850,X=CX-Width*.5f,Y=CY-Height*.5f;
    Panel(X,Y,Width,Height);
    Header("Book",FString::Printf(TEXT("%d OF 72 EARNED"),G.Grade),TEXT("Blueprints"),X+35,Y+15,Width-70);
    const float Step=Tall?97:75;
    for(int I=0;I<8;++I)
    {
        int N=1+P.BookPage*8+I;
        bool Selected=P.Selection==I,Earned=N<=G.Grade;
        const float T=Y+116+I*Step,L=X+35;
        Box(L,T,Width-70,Step-7,Selected?Gold:Slate,13);
        Label(FString::Printf(TEXT("%02d"),N),L+20,T+Step*.5f-4,23,Selected?Deep:Earned?Mint:Dull,1);
        Label(Campaign::Title[N],L+77,T+(Tall?25:32),24,Selected?Deep:White,1,0,false,244);
        Label(Campaign::Info[N],L+(Tall?77:335),T+(Tall?60:32),20,Selected?Dark:Dull,0,0,false,Tall?626:619);
        if(Earned) Icon("Check",X+Width-71,T+Step*.5f-4,25,Selected?Dark:Mint);
        Hit(L,T,Width-70,Step-7,I);
    }
    const float Nav=Y+Height-97;
    for(int I=0;I<2;++I)
    {
        const float L=CX+(I?104:-236);
        Box(L,Nav-22,132,46,Slate,12);
        Icon(I?"Right":"Back",L+(I?107:24),Nav,24,White);
        if(P.Device!=EDevice::Fingers) Key(I?TEXT("D"):TEXT("A"),I?TEXT("RB"):TEXT("LB"),L+(I?35:57),Nav,24);
        Hit(L,Nav-24,132,50,I?Cmd::NextPage:Cmd::PrevPage);
    }
    Label(FString::Printf(TEXT("Page %d / 9"),P.BookPage+1),CX,Nav,22,Mint,1,1);
    Footer(X+40,Y+Height-39,Width-80,TEXT("Equip unlocked gear"));
}
void FFlightDeck::Construction()
{
    const auto& G=Orb.Gear;
    const float X=CX-401,Y=CY-367;
    Panel(X,Y,802,734);
    Header("Relay",TEXT("FIELD EQUIPMENT"),TEXT("Conveyors & relays"),X+36,Y+19,730);
    FBelt Preview;FString Detail;
    const bool Possible=Orb.PlanLine(Pilot,Preview,Detail);
    const int Belts=Orb.Kits(true),Relays=Orb.Kits(false);
    Row(0,"Relay",FString::Printf(TEXT("Lay conveyor     /     %d ready"),Belts),X+36,Y+125,730,65,true);
    Label(FString::Printf(TEXT("%.1f m reach    /    %.2f m/s    /    %s capacity"),Campaign::BeltLength(G.Grade,G.R),Campaign::BeltSpeed(G.Grade,G.R),*Digits(Campaign::Hopper(G.Grade,G.R))),X+50,Y+221,21,Dull);
    if(Possible) Detail+=FString::Printf(TEXT("    /    %.1f m"),Preview.Length()*.01);
    Label(Detail,X+50,Y+255,22,Possible?Mint:Gold,1,0,false,693);
    Row(1,"Home",FString::Printf(TEXT("Place relay     /     %d ready"),Relays),X+36,Y+291,730,65,true);
    Label(Relays?TEXT("Build on open ground at least 12 m from any relay."):TEXT("Earn more relay kits by cleaning."),X+50,Y+389,21,Dull);
    Box(X+36,Y+432,730,113,Hex(0x1b3047),16);
    if(P.Device!=EDevice::Fingers)
    {
        const float K=Key(TEXT("E"),TEXT("X"),X+56,Y+466,29);
        Label(TEXT("Load cargo at the open end of a conveyor."),X+71+K,Y+465,22,White,1);
    }
    else Label(TEXT("Tap the arrow at an intake to load cargo."),X+57,Y+465,22,White,1);
    Label(TEXT("The relay pays when the ore arrives. Extend any open intake."),X+57,Y+509,20,Mint,0,0,false,680);
    Row(2,"Shop",TEXT("Tune equipment"),X+36,Y+578,730,62,true);
    Footer(X+41,Y+691,720,TEXT("Build"));
}
void FFlightDeck::Garage()
{
    const float Width=Tall?1006:1280,X=CX-Width*.5f,Y=CY-413;
    Panel(X,Y,Width,826);
    Header("Ride",FString::Printf(TEXT("EQUIPMENT   /   GRADE %02d"),Orb.Gear.Grade),TEXT("Garage"),X+34,Y+13,Width-68);
    const float Card=(Width-86)/2;
    for(int I=0;I<=VehicleCount+ToolCount;++I)
    {
        const bool Tool=I>VehicleCount;
        const int Index=Tool?I-VehicleCount-1:I;
        const int Grade=Tool?Campaign::ToolGrade[Index]:Campaign::VehicleGrade[Index];
        const bool Selected=P.Selection==I,Owned=Orb.Gear.Grade>=Grade;
        const bool Active=Tool?!Pilot.Vehicle&&Pilot.Tool==Index:Pilot.Vehicle==Index;
        const float L=X+34+(Tool?Card+18:0),T=Y+152+Index*75;
        if(Index==0) Label(Tool?TEXT("HAND TOOLS"):TEXT("VEHICLES"),L+4,T-25,18,Mint,1);
        Box(L,T,Card,66,Selected?Gold:Slate,14);
        Icon(Tool?"Brush":Index==0?"Run":Hovercraft(Index)?"Hover":"Ride",L+34,T+33,29,Selected?Dark:Owned?Mint:Dull);
        Label(Tool?ToolName(Index):VehicleName(Index),L+66,T+20,24,Selected?Dark:White,1,0,false,Card-206);
        const auto& G=Orb.Gear;
        FString Detail=Tool?FString::Printf(TEXT("%.2f m radius   /   %.2f m reach"),G.BrushRadius(Index,0)*.01,G.Reach(Index,0)*.01)
            :FString::Printf(TEXT("%.1f m/s   /   %s cargo"),Campaign::Speed(G.Grade,G.R,Index),*Digits(G.Capacity(Index)));
        Label(Detail,L+66,T+46,18,Selected?Dark:Dull,0,0,false,Card-100);
        FString Status=Owned?(Active?FString(TEXT("ACTIVE")):FString(TEXT("EQUIP"))):FString::Printf(TEXT("GRADE %02d"),Grade);
        Label(Status,L+Card-18,T+20,17,Selected?Deep:Owned?Mint:Gold,1,2);
        Hit(L,T,Card,66,I);
    }
    const float L=X+34,T=Y+152+(ToolCount-1)*75;
    const bool IsPaint=P.Selection==PaintEntry;
    const int Finish=Orb.AvailablePaint(P.Options.Finish);
    int Earned=0;
    for(int I=0;I<Paint::Count;++I) Earned+=Orb.AvailablePaint(I)==I;
    Box(L,T,Card,66,IsPaint?Gold:Slate,14);
    Pic(FName(*FString::Printf(TEXT("Paint%02d"),Finish)),L+4,T+4,58,58,White);
    Label(TEXT("Paint shop"),L+66,T+20,24,IsPaint?Dark:White,1);
    Label(Paint::Catalog[Finish].Name,L+66,T+46,18,IsPaint?Dark:Dull);
    Label(FString::Printf(TEXT("%d / %d"),Earned,Paint::Count),L+Card-18,T+20,17,IsPaint?Deep:Mint,1,2);
    Hit(L,T,Card,66,PaintEntry);
    Footer(X+40,Y+785,Width-80,IsPaint?TEXT("Open paint shop"):TEXT("Equip"));
}
