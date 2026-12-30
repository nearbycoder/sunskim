#include "FlightDeck.h"
#include "SunStage.h"
using namespace Sun;
void FFlightDeck::Markers()
{
    const bool Surveying=P.Lap.Active()&&!Pilot.Returning();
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
        const float SafeBottom=(Touch?(P.GetNetMode()==NM_Standalone?268.f:313.f):P.GetNetMode()==NM_Standalone?155.f:205.f)+(Surveying?54.f:0.f);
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
    if(Surveying)
        Marker(P.Routes[P.Lap.Sector].Points[P.Lap.Next%Circuit::Gates],660,"Run",P.Lap.Next%Circuit::Gates?Mint:Gold,true,0);
    if(!Surveying&&!Orb.CanSell(Pilot)&&D>650) Marker(Base,595,"Relay",Gold,Full||P.ScanLeft>0||Pilot.Load>0,20);
    if(!Surveying&&!Orb.Lines.IsEmpty()&&(P.ScanLeft>0||Pilot.Load>0))
    {
        int Near=INDEX_NONE;double Best=1e9;
        for(int I=0;I<Orb.Lines.Num();++I)
        {
            const double Range=Distance(Pilot.Up,Orb.Lines[I].Intake);
            if(Range<Best) {Best=Range;Near=I;}
        }
        if(Near>=0&&Best>390&&Best<12500) Marker(Orb.Lines[Near].Intake,181,"Bag",Mint,Best<D,48.);
    }
    int Relic=Orb.NearestRelic(Pilot.Up,P.ScanLeft>0?99999.:1820.);
    if((!Surveying||P.ScanLeft>0)&&Relic>=0&&Distance(Pilot.Up,Orb.Lost[Relic])>320) Marker(Orb.Lost[Relic],259,"Core",Gold,P.ScanLeft>0,18.2f);
    if(P.ScanLeft>0&&!P.ScanTarget.IsNearlyZero()&&Distance(Pilot.Up,P.ScanTarget)>230)
        Marker(P.ScanTarget,94,"Radar",Mint,true,0);
    for(const FSunPose& Remote:P.Crew)
    {
        const double Range=Distance(Pilot.Up,Remote.Up);
        if(Remote.Id==P.Id||Range>2700||Range<98) continue;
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
        const float Ratio=P.bApplied?1.f:P.ExpectedBytes>0?float(P.Incoming.Num())/P.ExpectedBytes:0.f;
        Label(P.bApplied?TEXT("Joining crew..."):TEXT("Syncing Vesper..."),CX,CY-37,44,White,2,1);
        Bar(CX-201,CY+12,402,10,Ratio,Mint);
        if(P.ExpectedBytes>0) Label(FString::Printf(TEXT("%.0f%%    /    %s kB"),100.f*Ratio,*Digits((P.ExpectedBytes+999)/1000)),CX,CY+56,21,Mint,1,1);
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
    Label(FString::Printf(TEXT("GRADE %02d"),G.Grade),126,87,15,Dull,1);
    Label(ProgressPercent(Orb.Cleaned(),Orb.Total),323,84,20,Mint,1,2);
    const FGoal Goal=Orb.NextGoal();
    Bar(125,102,196,4,Goal.Progress(Orb.Cleaned()),Mint);
    if(P.GetNetMode()!=NM_Standalone)
    {
        Box(34,132,143,39,A(Deep,.85f),12);
        Icon("Crew",58,151,24,Mint);
        Label(FString::Printf(TEXT("%d / 16"),FMath::Max(P.Crew.Num(),1)),91,151,18,White,1);
    }
    if(P.Lap.Active()&&!Pilot.Returning())
    {
        const float RowY=(Touch?231.f:132.f)+(P.GetNetMode()==NM_Standalone?0.f:45.f);
        Box(32,RowY,314,45,A(Deep,.92f),14);
        Icon("Run",59,RowY+22,23,Mint);
        FString Caption=Circuit::RouteName(P.Lap.Sector);
        if(P.Lap.Next) Caption=P.Lap.Next==Circuit::Gates?TEXT("Finish"):FString::Printf(TEXT("Gate %d / %d"),P.Lap.Next+1,Circuit::Gates);
        Label(Caption,83,RowY+22,20,Mint,1,0,false,147);
        Label(P.Lap.Next?Circuit::TimeLabel(P.Lap.Milliseconds()):TEXT("Start"),326,RowY+22,19,White,1,2,false,95);
    }
    float Right=W-31;
    Box(Right-215,29,215,65,A(Deep,.91f),18);
    Icon("Coin",Right-178,61,36,Gold);
    Label(Digits(G.Credits),Right-24,60,30,Gold,1,2,false,139);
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
    if(!Pilot.Vehicle&&!P.Options.bThird&&!Pilot.Returning())
    {
        Dot(CX,CY,4.5,A(Deep,.6f)); Dot(CX,CY,2.5,White);
    }
    // Context-sensitive actions prioritise recoverable cores, then the full-value delivery.
    bool Relic=Orb.NearestRelic(Pilot.Up,Pilot.Vehicle?450:320)>=0&&Pilot.Lift<445;
    bool Dock=Orb.CanSell(Pilot);
    bool Garage=false;
    if(!Pilot.Vehicle) for(int I=1;I<=VehicleCount;++I) Garage|=Distance(Pilot.Up,FOrbit::Parked(I).N)<FOrbit::Parked(I).Radius+211.;
    const int Intake=Orb.NearestIntake(Pilot);
    FString Action,Desk,Gamepad;
    int TapAction=-1;
    if(Pilot.Returning()) {Action=FString::Printf(TEXT("Relay shuttle     /     %.1f s"),Pilot.Duration-Pilot.Flight);}
    else if(Relic) {Action=TEXT("Recover core   +")+Digits(Campaign::CoreReward);Desk=TEXT("E");Gamepad=TEXT("X");TapAction=Cmd::Use;}
    else if(Intake>=0&&Pilot.Load) {Action=FString::Printf(TEXT("Load conveyor %02d"),Intake+1);Desk=TEXT("E");Gamepad=TEXT("X");TapAction=Cmd::Use;}
    else if(Dock&&Pilot.Load) {Action=TEXT("Ship cargo   +")+Digits(Pilot.Load);Desk=TEXT("E");Gamepad=TEXT("X");TapAction=Cmd::Use;}
    else if(Dock&&Pilot.bCanResume&&Orb.Remaining) {Action=TEXT("Back to your worksite");Desk=TEXT("H");Gamepad=TEXT("B");TapAction=Cmd::Home;}
    else if(Full) {Action=TEXT("Return to relay");Desk=TEXT("H");Gamepad=TEXT("B");TapAction=Cmd::Home;}
    else if(P.Lap.Active()) { /* The gate marker takes the place of tutorial prompts. */ }
    else if(Garage&&!Dock) { Action=TEXT("Inspect vehicle");Desk=TEXT("E");Gamepad=TEXT("X");TapAction=Cmd::Use; }
    else if(Pilot.Lift>Pilot.MaxLift()) {Action=TEXT("Move closer to the surface");}
    else if(G.Grade==Campaign::Grades-1&&Goal.Left(Orb.Cleaned())<=10000)
    {
        Action=Digits(Goal.Left(Orb.Cleaned()))+TEXT(" dust to ")+FString(Goal.Name).ToLower();
    }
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
    else if(!G.Grade&&Pilot.Load&&Orb.FirstRankLeft()>0)
    {Action=Digits(Orb.FirstRankLeft())+TEXT(" dust to your first rank");}
    else if(!G.Trips&&Pilot.Load&&!Dock&&!Pilot.bWorking)
    {Action=TEXT("Keep sweeping as you move");Desk=TEXT("RMB");Gamepad=TEXT("LT");TapAction=Cmd::Work;}
    else if(!G.bAuto&&Orb.Available()>0&&G.Credits>=Orb.Price()&&G.Purchased()==0) {Action=TEXT("Fit your first tuning rank");Desk=TEXT("Q");Gamepad=TEXT("Y");TapAction=Cmd::Shop;}
    if(P.PickupGlow>0&&P.Streak>0&&P.SellTime<.1f)
    {
        // Sum a sweep into one legible counter. Keep the view clear of per-cell pop-ups.
        const float Alpha=FMath::Clamp(P.PickupGlow*4.6f,0.f,1.f);
        const float X1=Pilot.Vehicle||P.Options.bThird?CX+104:CX+40;
        const float Y1=Pilot.Vehicle||P.Options.bThird?CY-109:CY+29;
        const float Rise=FMath::Max(0.f,.52f-P.PickupGlow)*45.f;
        Label(TEXT("+")+Digits(P.Streak),X1,Y1-Rise,24,A(Mint,Alpha),1,0,true);
    }
    if(!Action.IsEmpty() && (P.SellTime<.1f||(P.SellTime<2.9f&&TapAction==Cmd::Home)))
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
            Label(Action,CX,Y+26,22,TextInk,1,1,false,334);
            if(TapAction>=0) Hit(L,Y,358,54,TapAction);
        }
    }
    if(!Touch)
    {
        const float X=32,Y=H-166;
        Box(X,Y,370,134,A(Deep,.91f),22);
        Badge(Hovercraft(Pilot.Vehicle)?"Hover":Pilot.Vehicle?"Ride":"Brush",X+48,Y+44,59,Full?Gold:Mint);
        Label(Pilot.Vehicle?VehicleName(Pilot.Vehicle):ToolName(Pilot.Tool),X+91,Y+30,25,White,1,0,false,188);
        Label(Full?TEXT("TANK FULL"):P.Keys.bContinuous?TEXT("AUTO SWEEP"):TEXT("CARGO"),X+92,Y+58,15,Full?Gold:Dull,1);
        Label(Pilot.Load>Max?Digits(Pilot.Load)+TEXT(" held"):Digits(Pilot.Load)+TEXT(" / ")+Digits(Max),X+344,Y+56,22,Full?Gold:White,1,2,false,148);
        Bar(X+24,Y+84,321,11,Pilot.Load/float(Max),Full?Gold:Mint);
        if((G.Grade>=2&&!Pilot.Vehicle&&Pilot.Jet<.999f)||Hovercraft(Pilot.Vehicle))
        {
            Icon("Bolt",X+35,Y+114,21,Gold);
            Bar(X+54,Y+110,291,7,Pilot.Jet,Gold);
        }
        else Label(G.NextGoal(),X+25,Y+114,17,Dull,0,0,false,316);
        if(Pilot.Load&&!Dock&&!Pilot.Returning())
        {
            const float X0=CX-166;
            Box(X0,H-60,332,39,A(Dark,.78f),14);
            if(Orb.RemoteReady())
            {
                float K=Key(TEXT("V"),TEXT("RS"),X0+15,H-40,23);
                Label(TEXT("Remote ship   +")+Digits(FMath::Max(1,Pilot.Load*4/5))+TEXT("   (80%)"),X0+K+26,H-41,17,White,0,0,false,252);
            }
            else
            {
                float K=Key(TEXT("H"),TEXT("B"),X0+17,H-40,23);
                Label(TEXT("Return"),X0+K+26,H-41,17,White,1);
                K=Key(TEXT("G"),TEXT("D-L"),X0+142,H-40,23);
                Label(TEXT("Build conveyor"),X0+K+151,H-41,17,Mint,1);
            }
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
    if(!Orb.Freight.IsEmpty())
    {
        const float Y=P.Options.bFrameMeter?151:108;
        Box(W-314,Y,283,52,A(Deep,.88f),15);
        Icon("Bag",W-285,Y+26,28,Mint);
        double ETA=1e9;
        for(const auto& C0:Orb.Freight) ETA=FMath::Min(ETA,Orb.TransitTime(C0.Line,C0.Along));
        Label(FString::Printf(TEXT("%s on belts   /   %.1f s"),*Digits(Orb.InTransit()),ETA),W-53,Y+25,19,White,1,2,false,201);
    }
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
    if(Orb.RemoteReady()) Control("Ship",W-375,H-151,38,Cmd::Send);
    FVector2D PadPos=P.PadCenter();
    if(P.Keys.LeftFinger>=0) PadPos=P.Keys.Fingers[P.Keys.LeftFinger].Start;
    Dot(PadPos.X,PadPos.Y,107,A(Deep,.45f));Edge(PadPos.X,PadPos.Y,107,A(White,.62f));
    FVector2D Knob=PadPos+P.Keys.TouchMove*FVector2D(71,-71);
    Dot(Knob.X,Knob.Y,43,A(White,.89f));Dot(Knob.X,Knob.Y,35,A(Slate,.28f));
    float L=32,Y=135;
    if(P.GetNetMode()!=NM_Standalone) Y+=45;
    Box(L,Y,314,86,A(Deep,.88f),18);
    Label(Pilot.Vehicle?VehicleName(Pilot.Vehicle):ToolName(Pilot.Tool),L+20,Y+24,22,White,1,0,false,112);
    int Cap=Orb.Gear.Capacity(Pilot.Vehicle);
    Label(Pilot.Load>Cap?Digits(Pilot.Load)+TEXT(" held"):Digits(Pilot.Load)+TEXT(" / ")+Digits(Cap),L+292,Y+25,20,White,1,2,false,164);
    Bar(L+21,Y+48,270,9,Pilot.Load/float(Cap),Pilot.Load>=Cap?Gold:Mint);
    if((Orb.Gear.Grade>=2&&!Pilot.Vehicle)||Hovercraft(Pilot.Vehicle)) Bar(L+21,Y+66,270,5,Pilot.Jet,Gold);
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
    if(P.GradeTime>0&&P.Screen==EScreen::Play&&P.ToastLeft<=0)
    {
        const int G=Orb.Gear.Grade;
        const float Alpha=FMath::Min(1.f,P.GradeTime*3.f);
        Box(CX-293,121,586,94,A(Deep,.93f*Alpha),22);
        Badge("Upgrade",CX-247,168,58,A(Gold,Alpha));
        Label(FString::Printf(TEXT("GRADE %02d    /    %s"),G,Campaign::Title[G]),CX-205,149,24,A(Gold,Alpha),1,0,false,472);
        Label(Campaign::Info[G],CX-205,185,20,A(White,Alpha),0,0,false,471);
    }
    // Workshop feedback uses the reserved hint area below the controls.
    if(P.Screen==EScreen::Workshop||P.ToastLeft<=0||P.Toast.IsEmpty()) return;
    float Alpha=FMath::Clamp(P.ToastLeft*4.f,0.f,1.f);
    float Y=P.Screen==EScreen::Play?126:32;
    float Width=FMath::Clamp(54+P.Toast.Len()*11,270,640);
    Box(CX-Width*.5f,Y,Width,47,A(Deep,.921f*Alpha),16);
    Label(P.Toast,CX,Y+22,21,A(White,Alpha),1,1,false,Width-26);
}
