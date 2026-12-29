#include "FlightDeck.h"
#include "SunStage.h"
using namespace Sun;
void FFlightDeck::Markers()
{
    double D;
    FVector Base=Orb.ClosestDepot(Pilot.Up,D);
    auto Marker=[&](FVector Where,float Height,FName IconId,Ink Tone,bool Always,float Cutoff)
    {
        double Range=Distance(Pilot.Up,Where)*.01;
        if(!Always&&Range>Cutoff) return;
        FVector2D XY=FVector2D::ZeroVector;
        const bool Projected=Range<45. && P.ProjectWorldLocationToScreen(Ground(Where,Height),XY);
        XY/=S;
        bool Visible=Projected&&XY.X>100&&XY.X<W-100&&XY.Y>146&&XY.Y<H-170;
        const float SafeBottom=Touch?(P.GetNetMode()==NM_Standalone?268.f:313.f):P.GetNetMode()==NM_Standalone?155.f:205.f;
        if(XY.X<365&&XY.Y<SafeBottom) Visible=false;
        if(!Visible&&!Always) return;
        if(!Visible)
        {
            FVector Direction=Reject(Where,Pilot.Up).GetSafeNormal();
            float Angle=FMath::Atan2(Direction|Pilot.Right(),Direction|Pilot.Front);
            double OffsetX=FMath::Clamp(Angle/1.5,-1.,1.)*(CX-56);
            XY={CX+OffsetX,FMath::Max(OffsetX+CX<365?SafeBottom:163.,P.ToastLeft>0?210.:163.)};
            if(IconId=="Core") XY.Y+=70;
            if(IconId=="Radar") XY.Y+=140;
        }
        Dot(XY.X,XY.Y,22,A(Deep,.92f));
        Icon(IconId,XY.X,XY.Y,27,Tone);
        if(!Visible && FMath::Abs(XY.X-CX)>(CX-70))
            Icon(XY.X>CX?"Right":"Back",XY.X+(XY.X>CX?32:-32),XY.Y,21,Tone);
        Label(FString::Printf(TEXT("%d m"),int32(FMath::RoundToInt(Range))),XY.X,XY.Y+36,18,White,1,1,true);
    };
    bool Full=Pilot.Load>=Orb.Gear.Capacity(Pilot.Vehicle);
    if(!Orb.CanSell(Pilot)&&D>650) Marker(Base,595,"Relay",Gold,Full||P.ScanLeft>0||Pilot.Load>0,20);
    int Relic=Orb.NearestRelic(Pilot.Up,P.ScanLeft>0?99999.:1820.);
    if(Relic>=0&&Distance(Pilot.Up,Orb.Lost[Relic])>320) Marker(Orb.Lost[Relic],259,"Core",Gold,P.ScanLeft>0,18.2f);
    if(P.ScanLeft>0&&!P.ScanTarget.IsNearlyZero()&&Distance(Pilot.Up,P.ScanTarget)>230)
        Marker(P.ScanTarget,94,"Radar",Mint,true,0);
    for(const FSunPose& Remote:P.Crew)
    {
        if(Remote.Id==P.Id || Distance(Pilot.Up,Remote.Up)>2700) continue;
        FVector2D XY;
        if(P.ProjectWorldLocationToScreen(Ground(Remote.Up,Remote.Lift+235),XY))
        {
            XY/=S;
            Box(XY.X-57,XY.Y-18,114,36,A(Deep,.85f),15);
            Label(FString::Printf(TEXT("Pilot %02d"),Remote.Id),XY.X,XY.Y-1,18,Mint,1,1);
        }
    }
}
void FFlightDeck::InGame()
{
    if(!P.bReady)
    {
        Box(0,0,W,H,A(Deep,.85f));
        Label(TEXT("Syncing Vesper..."),CX,CY,44,White,2,1);
        return;
    }
    const auto& G=Orb.Gear;
    int Max=G.Capacity(Pilot.Vehicle);
    bool Full=Pilot.Load>=Max;
    Markers();

    // A single compact status grouping leaves the centre free for aiming on steep slopes.
    Box(32,29,314,93,A(Deep,.88f),20);
    Icon("Emblem",77,75,66,Ink::White);
    Label(SectorName(FaceAt(Pilot.Up)),125,55,25,White,1);
    Label(TEXT("VESPER"),126,87,15,Dull,1);
    Label(FString::Printf(TEXT("%.2f%%"),100.f*Orb.Progress()),323,84,20,Mint,1,2);
    Bar(125,102,196,4,Orb.Progress(),Mint);
    if(P.GetNetMode()!=NM_Standalone)
    {
        Box(34,132,143,39,A(Deep,.85f),12);
        Icon("Crew",58,151,24,Mint);
        Label(FString::Printf(TEXT("%d / 16"),FMath::Max(P.Crew.Num(),1)),91,151,18,White,1);
    }
    float Right=W-31;
    Box(Right-215,29,215,65,A(Deep,.91f),18);
    Icon("Coin",Right-178,61,36,Gold);
    Label(Digits(G.Credits),Right-24,60,30,Gold,1,2);
    if(P.Options.bFrameMeter&&P.MeterFPS>0.f)
    {
        Box(Right-215,104,215,35,A(Deep,.84f),12);
        Label(FString::Printf(TEXT("%.0f FPS    %.1f ms"),P.MeterFPS,1000.f/P.MeterFPS),Right-107,121,18,Mint,1,1);
    }
    if(!Touch)
    {
        float X=Right-221;
        const TCHAR* PCNames[]={TEXT("Q"),TEXT("Tab"),TEXT("F"),TEXT("Esc")};
        const TCHAR* Xbox[]={TEXT("Y"),TEXT("View"),TEXT("D-U"),TEXT("Menu")};
        const TCHAR* Texts[]={TEXT("Shop"),TEXT("Map"),TEXT("Scan"),TEXT("Pause")};
        for(int i=0;i<4;++i)
        {
            float Size=i==3&&!Pad?146.f:i==1&&!Pad?129.f:116.f;
            X-=Size+9;
            Box(X,40,Size,45,A(Deep,.82f),14);
            float K=Key(PCNames[i],Xbox[i],X+10,62,26);
            Label(Texts[i],X+19+K,61,19,White,1);
        }
    }
    if(!Pilot.Vehicle && !P.Options.bThird)
    {
        Dot(CX,CY,4.5,A(Deep,.6f)); Dot(CX,CY,2.5,White);
    }
    // Context-sensitive actions prioritise recoverable cores, then the full-value delivery.
    bool Relic=Orb.NearestRelic(Pilot.Up,Pilot.Vehicle?450:320)>=0&&Pilot.Lift<445;
    bool Dock=Orb.CanSell(Pilot);
    bool Garage=!Pilot.Vehicle&&(Distance(Pilot.Up,FOrbit::Buggy())<350||Distance(Pilot.Up,FOrbit::Hover())<460);
    FString Action,Desk,Gamepad;
    int TapAction=-1;
    if(Relic) {Action=TEXT("Recover sun core   +750");Desk=TEXT("E");Gamepad=TEXT("X"); TapAction=Cmd::Use;}
    else if(Dock&&Pilot.Load) {Action=TEXT("Ship cargo   +")+Digits(Pilot.Load);Desk=TEXT("E");Gamepad=TEXT("X");TapAction=Cmd::Use;}
    else if(Full) {Action=TEXT("Return to relay");Desk=TEXT("H");Gamepad=TEXT("B");TapAction=Cmd::Home;}
    else if(Garage&&!Dock) { Action=TEXT("Inspect vehicle");Desk=TEXT("E");Gamepad=TEXT("X");TapAction=Cmd::Use; }
    else if(Pilot.Lift>(Pilot.Vehicle==2?960:225+Pilot.Tool*97)) {Action=TEXT("Move closer to the surface");}
    else if(P.EmptySweep>.75f&&Orb.Remaining)
    {
        if(Pilot.Velocity.SizeSquared()<3600.)
        {
            Action=Touch?TEXT("Drag the pad to reach more dust"):TEXT("Move to fresh dust");
            Desk=TEXT("WASD");Gamepad=TEXT("LS");
        }
        else
        {
            Action=TEXT("Scan for dust");Desk=TEXT("F");Gamepad=TEXT("D-U");TapAction=Cmd::Scan;
        }
    }
    else if(!G.Trips&&!Pilot.Load&&!Pilot.bWorking&&Orb.Remaining) { Action=Touch?TEXT("Tap the brush to sweep"):TEXT("Hold to sweep");Desk=TEXT("LMB");Gamepad=TEXT("RT");TapAction=Cmd::Work; }
    else if(Pilot.Load && !Dock && !G.Tools && G.Credits<195 && Pilot.Load+G.Credits>=195)
    {Action=TEXT("Return for your first tool");Desk=TEXT("H");Gamepad=TEXT("B");TapAction=Cmd::Home;}
    else if(!G.Trips&&Pilot.Load&&!Dock&&!Pilot.bWorking)
    {Action=TEXT("Keep sweeping as you move");Desk=TEXT("RMB");Gamepad=TEXT("LT");TapAction=Cmd::Work;}
    else if(G.Trips&&!G.Tools&&G.Credits>=195) {Action=TEXT("Buy a spin mop");Desk=TEXT("Q");Gamepad=TEXT("Y");TapAction=Cmd::Shop;}
    if(P.PickupGlow>0&&P.Streak>0&&P.SellTime<.1f)
    {
        // Sum a sweep into one legible counter. Keep the view clear of per-cell pop-ups.
        const float Alpha=FMath::Clamp(P.PickupGlow*4.6f,0.f,1.f);
        const float X1=Pilot.Vehicle||P.Options.bThird?CX+104:CX+40;
        const float Y1=Pilot.Vehicle||P.Options.bThird?CY-109:CY+29;
        const float Rise=FMath::Max(0.f,.52f-P.PickupGlow)*45.f;
        Label(TEXT("+")+Digits(P.Streak),X1,Y1-Rise,24,A(Mint,Alpha),1,0,true);
    }
    if(!Action.IsEmpty() && P.SellTime<.1f)
    {
        float L=CX-179,Y=H-(Touch?103.f:121.f);
        Box(L,Y,358,54,Full?Gold:A(Deep,.89f),19);
        Ink TextInk=Full?Dark:White;
        if(!Touch&&!Desk.IsEmpty())
        {
            float K=Key(Desk,Gamepad,L+19,Y+28,31);
            Label(Action,L+K+34,Y+26,21,TextInk,1,0,false,270);
        }
        else
        {
            Label(Action,CX,Y+26,22,TextInk,1,1);
            if(TapAction>=0) Hit(L,Y,358,54,TapAction);
        }
    }
    if(!Touch)
    {
        const float X=32,Y=H-166;
        Box(X,Y,370,134,A(Deep,.91f),22);
        Badge(Pilot.Vehicle==2?"Hover":Pilot.Vehicle?"Ride":"Brush",X+48,Y+44,59,Full?Gold:Mint);
        Label(Pilot.Vehicle?VehicleName(Pilot.Vehicle):ToolName(Pilot.Tool),X+91,Y+30,25,White,1);
        Label(Full?TEXT("TANK FULL"):P.Keys.bContinuous?TEXT("AUTO SWEEP"):TEXT("CARGO"),X+92,Y+58,15,Full?Gold:Dull,1);
        Label(Pilot.Load>Max?Digits(Pilot.Load)+TEXT(" held"):Digits(Pilot.Load)+TEXT(" / ")+Digits(Max),X+344,Y+50,22,Full?Gold:White,1,2,false,150);
        Bar(X+24,Y+84,321,11,Pilot.Load/float(Max),Full?Gold:Mint);
        if(G.Jets||Pilot.Vehicle==2)
        {
            Icon("Bolt",X+35,Y+114,21,Gold);
            Bar(X+54,Y+110,291,7,Pilot.Jet,Gold);
        }
        else if(!G.Tools&&G.Credits<195)
        {
            int More=195-G.Credits-Pilot.Load;
            Label(More>0?Digits(More)+TEXT(" more dust for the spin mop"):TEXT("Ship cargo to unlock your spin mop"),X+25,Y+114,17,More>0?Dull:Mint);
        }
        else Label(G.NextGoal(),X+25,Y+114,17,Dull);
        if(Pilot.Load&&!Dock)
        {
            float X0=CX-166;
            Box(X0,H-60,332,39,A(Dark,.78f),14);
            float K=Key(TEXT("V"),TEXT("RS"),X0+15,H-40,23);
            Label(TEXT("Remote ship   +")+Digits(FMath::Max(1,Pilot.Load*4/5))+TEXT("   (80%)"),X0+K+26,H-41,17,White,0,0,false,252);
        }
        if(!P.bPhoto)
        {
            float Y0=H-63,L=W-370;
            Box(L,Y0-5,340,46,A(Deep,.83f),14);
            float K1=Key(TEXT("R"),TEXT("D-D"),L+14,Y0+18,26);
            Label(TEXT("Garage"),L+25+K1,Y0+17,18,White,1);
            float K2=Key(TEXT("C"),TEXT("D-R"),L+171,Y0+18,26);
            Label(TEXT("Camera"),L+184+K2,Y0+17,18,White,1);
        }
    }
    else VirtualPad();
}
void FFlightDeck::VirtualPad()
{
    auto Control=[&](FName IconId,float X,float Y,float ButtonRadius,int Action,bool Active=false)
    {
        if(P.Options.bLeftHand&&Y>120) X=W-X;
        for(auto& Finger:P.Keys.Fingers) if(Finger.bActive&&Finger.Action==Action) Active=true;
        Dot(X,Y,ButtonRadius,Active?Gold:A(Dark,.79f));
        Edge(X,Y,ButtonRadius,Active?White:A(White,.67f));
        Icon(IconId,X,Y,ButtonRadius*1.12f,Active?Dark:White);
        Hit(X-ButtonRadius,Y-ButtonRadius,ButtonRadius*2,ButtonRadius*2,Action);
    };
    Control("Pause",W-299,65,34,Cmd::Pause);
    Control("Shop",W-395,65,36,Cmd::Shop);
    Control("Globe",W-491,65,36,Cmd::Map);
    Control("Radar",W-587,65,36,Cmd::Scan,P.ScanLeft>0);
    Control("Ride",W-50,H-356,36,Cmd::Drive);
    Control("Eye",W-50,H-447,36,Cmd::View);
    Control("Relay",W-50,H-534,36,Cmd::Deploy);
    Control("Home",52,H-355,36,Cmd::Home);
    Control("Run",153,H-355,37,Cmd::Sprint,P.Keys.bRunLock);
    Control("Jump",W-86,H-113,53,Cmd::Jump);
    Control("Brush",W-220,H-159,70,Cmd::Work,P.Keys.bContinuous);
    Control("Use",W-96,H-247,43,Cmd::Use);
    Control("Switch",W-264,H-297,37,Cmd::ForwardTool);
    Control("Ship",W-375,H-151,38,Cmd::Send);
    FVector2D PadPos=P.PadCenter();
    if(P.Keys.LeftFinger>=0) PadPos=P.Keys.Fingers[P.Keys.LeftFinger].Start;
    Dot(PadPos.X,PadPos.Y,107,A(Deep,.45f));Edge(PadPos.X,PadPos.Y,107,A(White,.62f));
    FVector2D Knob=PadPos+P.Keys.TouchMove*FVector2D(71,-71);
    Dot(Knob.X,Knob.Y,43,A(White,.89f));Dot(Knob.X,Knob.Y,35,A(Slate,.28f));
    float L=32,Y=135;
    if(P.GetNetMode()!=NM_Standalone) Y+=45;
    Box(L,Y,314,86,A(Deep,.88f),18);
    Label(Pilot.Vehicle?VehicleName(Pilot.Vehicle):ToolName(Pilot.Tool),L+20,Y+24,22,White,1);
    int Cap=Orb.Gear.Capacity(Pilot.Vehicle);
    Label(Pilot.Load>Cap?Digits(Pilot.Load)+TEXT(" held"):Digits(Pilot.Load)+TEXT(" / ")+Digits(Cap),L+292,Y+25,20,White,1,2,false,164);
    Bar(L+21,Y+48,270,9,Pilot.Load/float(Cap),Pilot.Load>=Cap?Gold:Mint);
    if(Orb.Gear.Jets||Pilot.Vehicle==2) Bar(L+21,Y+66,270,5,Pilot.Jet,Gold);
    if(P.Keys.RightFinger>=0)
    {
        const auto& Finger=P.Keys.Fingers[P.Keys.RightFinger];
        Edge(Finger.Start.X,Finger.Start.Y,53,A(White,.38f));
        Dot(Finger.Now.X,Finger.Now.Y,14,A(White,.62f));
    }
}
void FFlightDeck::Feedback()
{
    if(P.SellTime>0&&P.Screen==EScreen::Play)
    {
        float Y=H-200+FMath::Square(FMath::Max(0.f,P.SellTime-3.f))*170;
        Box(CX-194,Y,388,71,A(Deep,.92f),24);
        Icon("Ship",CX-152,Y+35,42,Mint);
        Label(TEXT("Cargo sent"),CX-110,Y+34,25,White,1);
        Label(TEXT("+")+Digits(Orb.LastShipment),CX+163,Y+33,29,Gold,2,2);
        return;
    }
    if(P.ToastLeft<=0||P.Toast.IsEmpty()) return;
    float Alpha=FMath::Clamp(P.ToastLeft*4.f,0.f,1.f);
    float Y=P.Screen==EScreen::Play?126:32;
    float Width=FMath::Clamp(54+P.Toast.Len()*11,270,640);
    Box(CX-Width*.5f,Y,Width,47,A(Deep,.921f*Alpha),16);
    Label(P.Toast,CX,Y+22,21,A(White,Alpha),1,1,false,Width-26);
}
