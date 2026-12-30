#include "FlightDeck.h"
#include "SunStage.h"

using namespace Sun;
void FFlightDeck::Atlas()
{
    const float Span=Tall?FMath::Min(W-74,705.f):555.f;
    const float X=Tall?CX-Span*.5f:54.f,Y=Tall?H-895:CY-426;
    if(Tall) Shade(Y-211,H-Y+211,true,.96f);
    else Pic("Fade",0,0,1080,H,A(Deep,.97f));
    const int Face=P.Focus;
    const auto& Sector=Orb.Parts[Face];
    Header("Globe",FString::Printf(TEXT("SECTOR %02d   /   %s RESTORED"),Face+1,
        *ProgressPercent(Sector.MaxCount-Sector.Left,Sector.MaxCount)),SectorName(Face),X,Y,Span);
    const float Step=Span/6.f;
    for(int I=0;I<Sectors;++I)
    {
        const float L=X+I*Step,Top=Y+102;
        bool Selected=I==Face;
        Box(L,Top,Step-7,50,Selected?Mint:A(Slate,.95f),12);
        Label(FString::Printf(TEXT("%02d"),I+1),L+(Step-7)*.5f,Top+17,19,Selected?Deep:White,1,1);
        Bar(L+11,Top+34,Step-29,5,Orb.Progress(I),Selected?Deep:Mint);
        Hit(L,Top,Step-7,50,400+I);
    }
    for(int I=0;I<SitesPerSector;++I)
    {
        const int Id=Face*SitesPerSector+I;
        const float Top=Y+164+I*39;
        const bool Selected=P.Selection==I;
        const float F=Orb.SiteProgress(Id);
        Box(X,Top,Span-6,36,Selected?Gold:A(Slate,.91f),11);
        Label(FString::Printf(TEXT("%02d"),Id+1),X+16,Top+19,17,Selected?Deep:Dull,1);
        Label(Campaign::SiteName[Id],X+58,Top+19,21,Selected?Deep:White,1,0,false,197);
        Bar(X+268,Top+17,Span-436,5,F,Selected?Deep:Mint);
        const auto& Site=Orb.Sites[Id];
        Label(ProgressPercent(Site.MaxCount-Site.Left,Site.MaxCount),X+Span-68,Top+19,18,Selected?Deep:Mint,1,2,false,95);
        Icon(Orb.Gear.Found(Id)?"Check":"Core",X+Span-31,Top+19,20,Selected?Deep:Orb.Gear.Found(Id)?Mint:Gold);
        Hit(X,Top,Span-6,36,I);
    }
    auto& Course=P.Routes[Face];
    Course.Prepare(Orb,Face);
    const bool Marked=P.Lap.Sector==Face,Chosen=P.Selection==SitesPerSector;
    const float RowY=Y+640;
    Box(X,RowY,Span-6,53,Chosen?Gold:Hex(0x103c47),13);
    if(P.Device==EDevice::Fingers) Icon("Run",X+34,RowY+26,25,Chosen?Deep:Mint);
    else Key(TEXT("T"),TEXT("Y"),X+15,RowY+26,26);
    const FString Name=FString(Marked?TEXT("End "):TEXT("Mark "))+Circuit::RouteName(Face);
    Label(Name,X+63,RowY+26,21,Chosen?Deep:Mint,1,0,false,Span-281);
    const int Best=P.Options.BestMs[Face];
    const FString Stats=Best?TEXT("Best   ")+Circuit::TimeLabel(Best,true):
        FString::Printf(TEXT("%d m    /    12 gates"),Course.Meters);
    Label(Stats,X+Span-23,RowY+26,18,Chosen?Deep:White,1,2,false,183);
    Hit(X,RowY,Span-6,53,SitesPerSector);
    const float Hint=Y+720;
    if(P.Device!=EDevice::Fingers)
    {
        const float K=Key(TEXT("A / D"),TEXT("LB / RB"),X,Hint,26);
        Label(TEXT("Sector"),X+K+13,Hint,20,White);
    }
    else Label(TEXT("Tap a sector or a worksite."),X+3,Hint,20,White,1);
    Icon("Core",X+Span-168,Hint,25,Gold);
    Label(FString::Printf(TEXT("%d / %d cores"),Orb.Gear.Relics(),RelicCount),X+Span-19,Hint,20,White,1,2);
    if(Pilot.Load)
    {
        Box(X,Y+751,Span-6,53,Gold,14);
        if(P.Device!=EDevice::Fingers) Key(TEXT("H"),TEXT("X"),X+17,Y+777,27);
        Label(TEXT("Return to deposit cargo before travel"),X+Span*.5f+12,Y+776,22,Deep,1,1,false,Span-112);
        Hit(X,Y+751,Span-6,53,Cmd::Home);
    }
    else Label(Chosen?TEXT("Pass all 12 gates and return to the start."):TEXT("Land near remaining dust at the selected site."),X+3,Y+773,21,Mint,1,0,true,Span-6);
    Footer(X,Y+833,Span-6,Chosen?(Marked?TEXT("End route"):TEXT("Mark route")):TEXT("Travel"));
    auto Project=[&](const FVector& N,FVector2D& Pin)
    {
        if((P.Stage->MapNormal|N)<.42||!P.ProjectWorldLocationToScreen(Ground(N,140.),Pin)) return false;
        Pin/=S;
        return Pin.X>39&&Pin.X<W-39&&Pin.Y>42&&Pin.Y<H-40&&(Tall?Pin.Y<Y-33:Pin.X>X+Span+20);
    };
    if(Chosen||Marked)
    {
        for(int I=0;I<Circuit::Gates;++I)
        {
            FVector2D Start,End;
            if(!Project(Course.Points[I],Start)||!Project(Course.Points[(I+1)%Circuit::Gates],End)) continue;
            Line(Start.X,Start.Y,End.X-Start.X,End.Y-Start.Y,7,Deep);
            Line(Start.X,Start.Y,End.X-Start.X,End.Y-Start.Y,3,Mint);
        }
        for(int I=0;I<Circuit::Gates;++I)
        {
            FVector2D Pin;
            if(!Project(Course.Points[I],Pin)) continue;
            const bool Target=I==(Marked?P.Lap.Next%Circuit::Gates:0);
            Dot(Pin.X,Pin.Y,Target?10:7,Deep);
            Dot(Pin.X,Pin.Y,Target?7:4,Target?Gold:Mint);
        }
    }
    for(int I=0;I<SitesPerSector;++I)
    {
        const int Id=Face*SitesPerSector+I;
        FVector2D Pin;
        if(!Project(Orb.Sites[Id].N,Pin)) continue;
        const bool Selected=I==P.Selection;
        Dot(Pin.X,Pin.Y,Selected?23:19,Selected?Gold:A(Deep,.87f));
        if(!Selected) Edge(Pin.X,Pin.Y,18,Orb.Gear.Found(Id)?Mint:Gold);
        Label(FString::Printf(TEXT("%02d"),Id+1),Pin.X,Pin.Y,19,Selected?Dark:White,1,1);
        Hit(Pin.X-22,Pin.Y-22,44,44,I);
    }
    for(const auto& Line:Orb.Lines)
    {
        FVector2D A,B;
        if(Project(Line.Intake,A)&&Project(Line.Outlet,B)) this->Line(A.X,A.Y,B.X-A.X,B.Y-A.Y,3,Mint);
    }
    for(const auto& Dock:Orb.Depots)
    {
        FVector2D Pin;
        if(!Project(Dock,Pin)) continue;
        Dot(Pin.X,Pin.Y,17,Deep);Icon("Relay",Pin.X,Pin.Y,23,Mint);
    }
    FVector2D Pos;
    if(Project(Pilot.Up,Pos))
    {
        Dot(Pos.X,Pos.Y,13,Deep);Dot(Pos.X,Pos.Y,8,Gold);
        Label(TEXT("YOU"),Pos.X,Pos.Y-28,17,White,1,1,true);
    }
}
