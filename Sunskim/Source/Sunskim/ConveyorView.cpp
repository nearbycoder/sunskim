#include "SunStage.h"

using namespace Sun;
void ASunStage::AnimateFreight()
{
    const auto& O=*PC->Orb;
    if(LastLayout!=O.LayoutVersion)
    {
        LastLayout=O.LayoutVersion;
        Decks.Reset();Hoppers.Reset();
        bool Receiving[Campaign::MaxBelts]={};
        for(const auto& L:O.Lines) if(L.Next>=0) Receiving[L.Next]=true;
        for(int I=0;I<O.Lines.Num();++I)
        {
            const auto& L=O.Lines[I];
            if(!Receiving[I]) Hoppers.Add(Socket(L.Intake,Reject(-L.Outlet,L.Intake),0.,1,true));
            Hoppers.Add(Socket(L.Outlet,Reject(-L.Intake,L.Outlet),0.,1,true));
            for(int J=2;J<L.Deck.Num()-1;++J)
            {
                const FVector A=L.Deck[J-1],B=L.Deck[J],Mid=(A+B)*.5;
                const FQuat Q=FRotationMatrix::MakeFromXZ(B-A,Mid.GetSafeNormal()).ToQuat();
                const FVector Scale((B-A).Size()/400.,1.,1.);
                Decks.Emplace(Q,Mid-Q.GetUpVector()*80.,Scale);
            }
        }
    }
    if(bMap||O.Lines.IsEmpty()) return;
    // Reuse a bounded pool of nearby meshes. A fully developed moon can
    // have thousands of modules, mostly on the far side of the horizon.
    struct FDistance
    {
        double Squared;
        int Index;
        bool operator<(const FDistance& Other) const {return Squared<Other.Squared;}
    };
    auto Show=[this](const TArray<FTransform>& Pool,const TCHAR* Asset,const TCHAR* Label,int Limit)
    {
        TArray<FDistance,TInlineAllocator<192>> Visible;
        for(int I=0;I<Pool.Num();++I)
        {
            const FVector To=Pool[I].GetTranslation()-View.Location;
            if(To.SizeSquared()>FMath::Square(12700.)||(To|ViewFront)<-520.) continue;
            Visible.Add({To.SizeSquared(),I});
        }
        if(Visible.Num()>Limit) Visible.Sort();
        for(int I=0;I<FMath::Min(Visible.Num(),Limit);++I)
            Place(FString::Printf(TEXT("freight/%s%d"),Label,I),Asset,Pool[Visible[I].Index]);
    };
    Show(Decks,TEXT("Outpost/belt"),TEXT("deck"),192);
    Show(Hoppers,TEXT("Outpost/hopper"),TEXT("mouth"),48);
    int Id=0;
    for(const auto& Load:O.Freight)
    {
        if(!O.Lines.IsValidIndex(Load.Line)) continue;
        const auto& Line=O.Lines[Load.Line];
        const int Pieces=FMath::Clamp(1+Load.Amount/600,1,6);
        for(int I=0;I<Pieces;++I)
        {
            const double Run=Load.Along-I*67.;
            if(Run<0||Id>=96) break;
            const FTransform T=Line.Cargo(Run);
            if((T.GetTranslation()-View.Location).SizeSquared()>FMath::Square(11500.)) continue;
            Place(FString::Printf(TEXT("freight/ore%d"),Id++),TEXT("Outpost/ore"),T);
        }
    }
}
