#include "FlightDeck.h"

using namespace Sun;

int FOrbit::PaintProgress(int Index) const
{
    if(Index<0||Index>=Paint::Count) return 0;
    const auto& Finish=Paint::Catalog[Index];
    switch(Finish.Goal)
    {
    case Paint::EGoal::Standard: return 1;
    case Paint::EGoal::Cores: return Gear.Relics();
    case Paint::EGoal::Sector:
        {
            int Found=0;
            for(int I=0;I<SitesPerSector;++I) Found+=Gear.Found(Finish.Sector*SitesPerSector+I);
            return Found;
        }
    case Paint::EGoal::Belts: return Lines.Num();
    case Paint::EGoal::Ranks: return Gear.Purchased();
    case Paint::EGoal::Restoration: return Gear.Grade;
    }
    return 0;
}

uint8 FOrbit::AvailablePaint(int Index) const
{
    if(Index<=0||Index>=Paint::Count) return 0;
    return PaintProgress(Index)>=Paint::Catalog[Index].Target?uint8(Index):0;
}

void ASunPlayer::UpdateFinish()
{
    Pilot.Finish=Orb->AvailablePaint(Options.Finish);
    if(!bRunning||!bReady) { KnownFinishes=0;return; }
    static_assert(Paint::Count<=32);
    uint32 Earned=1;
    int Unlocked=0;
    for(int I=1;I<Paint::Count;++I)
    {
        if(!Orb->AvailablePaint(I)) continue;
        Earned|=1u<<I;
        if(!(KnownFinishes&(1u<<I))) Unlocked=I;
    }
    if(KnownFinishes&&Unlocked&&Screen==EScreen::Play&&Orb->Remaining>0)
    {
        const FString Prefix=ToastLeft>0&&Toast.StartsWith(TEXT("Sun core"))?Toast+TEXT("    /    "):FString();
        Notify(Prefix+Paint::Catalog[Unlocked].Name+TEXT(" paint unlocked in Garage"),4.f);
    }
    KnownFinishes=Earned;
}

void FFlightDeck::PaintShop()
{
    constexpr float Gap=14,Inset=34;
    const int Columns=Tall?2:3;
    static_assert(Paint::Count%6==0);
    const float Width=Tall?846:1280,Height=Tall?1138:826;
    const float X=CX-Width*.5f,Y=CY-Height*.5f;
    const float Card=(Width-Inset*2-Gap*(Columns-1))/Columns;
    const float Pitch=(Height-178)/(Paint::Count/Columns);
    const int Current=Orb.AvailablePaint(P.Options.Finish);
    Panel(X,Y,Width,Height);
    Header("Brush",TEXT("SUIT   /   TOOLS   /   VEHICLES"),TEXT("Paint shop"),X+Inset,Y+13,Width-Inset*2);
    for(int I=0;I<Paint::Count;++I)
    {
        const auto& Finish=Paint::Catalog[I];
        const int Progress=FMath::Min(Orb.PaintProgress(I),Finish.Target);
        const bool Selected=P.Selection==I,Owned=Progress>=Finish.Target,Equipped=I==Current;
        const float L=X+Inset+I%Columns*(Card+Gap),T=Y+111+I/Columns*Pitch,High=Pitch-Gap;
        const float Center=T+High*.5f,TextStart=L+134,Limit=Card-148;
        Box(L,T,Card,High,Selected?Gold:Owned?Slate:Hex(0x18273e),18);
        Box(L+12,Center-56,112,112,Selected?A(Deep,.14f):A(Deep,.42f),14);
        Pic(FName(*FString::Printf(TEXT("Paint%02d"),I)),L+12,Center-56,112,112,Owned?White:A(White,.76f));
        Label(Finish.Name,TextStart,Center-37,26,Selected?Dark:White,1,0,false,Limit);
        if(Owned)
        {
            for(int J=0;J<4;++J)
            {
                Dot(TextStart+9+J*26,Center+1,10.5f,A(White,.5f));
                Dot(TextStart+9+J*26,Center+1,9,Hex(Finish.Panels[J]));
            }
            Label(Equipped?TEXT("ACTIVE"):TEXT("APPLY"),TextStart,Center+38,18,Selected?Dark:Mint,1);
            if(Equipped) Icon("Check",L+Card-30,Center+38,24,Selected?Dark:Mint);
        }
        else
        {
            Label(Finish.Objective,TextStart,Center,20,Selected?Dark:Dull,0,0,false,Limit);
            const FString Counter=FString::Printf(TEXT("%d / %d"),Progress,Finish.Target);
            Label(Counter,L+Card-16,Center+39,18,Selected?Deep:Gold,1,2);
            const float Track=Limit-(Finish.Target>999?112:80);
            Box(TextStart,Center+35,Track,8,Selected?A(Deep,.25f):Grey,4);
            if(Progress) Box(TextStart,Center+35,Track*Progress/Finish.Target,8,Selected?Dark:Mint,4);
        }
        Hit(L,T,Card,High,I);
    }
    Footer(X+40,Y+Height-41,Width-80,TEXT("Apply paint"));
}
