#include "Orbit.h"

namespace Sun
{
void FBelt::Serialize(FArchive& Ar)
{
    Ar<<Intake<<Outlet<<Next<<Depot;
}
void FBelt::Layout()
{
    // Solve against the deck, not the feet of the model. Every link uses
    // identical end points for its mesh and its payload motion.
    Deck.Reset();Stops.Reset();
    const FVector A=Reject(Outlet,Intake).GetSafeNormal();
    const FVector B=Reject(Intake,Outlet).GetSafeNormal();
    Axis=(Intake^Outlet).GetSafeNormal();Inward=A;Outward=B;
    const FTransform Entry(Basis(-A,Slope(Intake)),Ground(Intake));
    const FTransform Exit(Basis(-B,Slope(Outlet)),Ground(Outlet));
    const FVector P0=Entry.TransformPosition(FVector(-100,0,80));
    const FVector P1=Exit.TransformPosition(FVector(-100,0,80));
    const int Count=FMath::Max(1,FMath::RoundToInt(Distance(P0.GetSafeNormal(),P1.GetSafeNormal())/400.));
    auto Add=[this](FVector P)
    {
        Stops.Add(Deck.IsEmpty()?0.:Stops.Last()+(Deck.Last()-P).Size());
        Deck.Add(P);
    };
    Add(Entry.TransformPosition(FVector(0,0,34)));
    Add(P0);
    const FQuat Arc=FQuat::FindBetweenNormals(P0.GetSafeNormal(),P1.GetSafeNormal());
    for(int I=1;I<Count;++I)
    {
        FVector N=FQuat::Slerp(FQuat::Identity,Arc,double(I)/Count).RotateVector(P0.GetSafeNormal());
        Add(Ground(N,80.));
    }
    Add(P1);
    Add(Exit.TransformPosition(FVector(0,0,34)));
}
FTransform FBelt::Cargo(double Along) const
{
    if(Deck.Num()<2) return FTransform::Identity;
    int I=1;
    while(I<Deck.Num()-1&&Along>Stops[I]) ++I;
    const FVector V=Deck[I]-Deck[I-1];
    const double Alpha=FMath::Clamp((Along-Stops[I-1])/FMath::Max(.01,Stops[I]-Stops[I-1]),0.,1.);
    const FVector Pos=Deck[I-1]+V*Alpha;
    return FTransform(FRotationMatrix::MakeFromXZ(V,Pos.GetSafeNormal()).ToQuat(),Pos);
}
float FOrbit::DeckHeight(const FVector& N,int Vehicle) const
{
    if(Lines.IsEmpty()) return 0;
    // The rails are chamfered collision ramps. Boots and wheel rigs can
    // cross a line from either side without tunnelling or getting pinned.
    const double Body=Vehicle?VehicleRig(Vehicle).Size.Y*.35:12.;
    const double Shoulder=56.+Body,Ramp=Vehicle?149.:79.;
    double Height=0.;
    for(const auto& L:Lines)
    {
        const double Lateral=FMath::Abs(N|L.Axis)*Radius;
        if(Lateral>Shoulder+Ramp||(N|L.Inward)<0||(N|L.Outward)<0) continue;
        const double Fade=FMath::Clamp((Shoulder+Ramp-Lateral)/Ramp,0.,1.);
        double Top=Vehicle?94.:80.+14.*FMath::Clamp((Lateral-25.)/17.,0.,1.);
        Height=FMath::Max(Height,Top*Fade*Fade*(3.-2.*Fade));
    }
    return float(Height);
}
bool FOrbit::PlanLine(const FPilot& Who,FBelt& Result,FString& Reason) const
{
    if(Who.Returning()||Who.Lift>245) {Reason=TEXT("Land on the ground to lay a conveyor.");return false;}
    if(Kits(true)<=0||Lines.Num()>=Campaign::MaxBelts) {Reason=TEXT("Earn more conveyor kits through cleaning.");return false;}
    const FVector N=Offset(Who.Up,Who.Front*(Who.Vehicle?411.:177.));
    const double Reach=Campaign::BeltLength(Gear.Grade,Gear.R)*100.;
    // Each intake has one upstream socket. A relay can accept many lines.
    bool Connected[Campaign::MaxBelts]={};
    for(const auto& Line:Lines) if(Line.Next>=0) Connected[Line.Next]=true;
    double Best=Reach+.0001;
    int Destination=INDEX_NONE,Parent=INDEX_NONE;
    FVector End=FVector::ZeroVector;
    for(int I=0;I<Depots.Num();++I)
    {
        const FVector Dock=Depots[I];
        const double D=Distance(N,Dock);
        const double Standoff=I?214.:449.;
        if(D<Standoff+487.) {Reason=TEXT("Move a few metres farther from the relay.");return false;}
        if(D>=Best) continue;
        Best=D;Destination=I;
        End=Offset(Dock,Reject(N,Dock).GetSafeNormal()*Standoff);
    }
    for(int I=0;I<Lines.Num();++I)
    {
        const double D=Distance(N,Lines[I].Intake);
        if(D<487.) {Reason=TEXT("Move at least 5 m from the last intake.");return false;}
        if(D>=Best||Connected[I]) continue;
        Best=D;Destination=Lines[I].Depot;Parent=I;End=Lines[I].Intake;
    }
    if(Destination<0)
    {
        Reason=FString::Printf(TEXT("Move within %.0f m of a relay or an open intake."),Reach*.01);
        return false;
    }
    if(NearestRelic(N,196.)>=0) {Reason=TEXT("Collect the nearby core before building.");return false;}
    for(int V=1;V<=VehicleCount;++V)
        if(Distance(N,Parked(V).N)<Parked(V).Radius+126.) {Reason=TEXT("Move clear of the garage.");return false;}
    Result.Intake=N;Result.Outlet=End;Result.Depot=Destination;Result.Next=Parent;
    Result.Layout();
    // Every segment is swept, including its ends. Checking only the deck
    // joints would miss a boulder halfway along a four-metre module.
    for(int I=1;I<Result.Deck.Num();++I)
    {
        const FVector A=Result.Deck[I-1].GetSafeNormal(),B=Result.Deck[I].GetSafeNormal();
        const FVector D=B-A;
        const double Inv=1./FMath::Max(1.e-12,D.SizeSquared());
        const double Width=(I==1||I==Result.Deck.Num()-1)?139.:69.;
        auto Blocked=[&](FVector At,double Extent)
        {
            const double T=FMath::Clamp(((At-A)|D)*Inv,0.,1.);
            return (At-A-D*T).SizeSquared()<FMath::Square((Extent+Width)/Radius);
        };
        for(int Id:NearbyBlocks(A))
        {
            const auto& Obstacle=Blocks[Id];
            if(Obstacle.Height<=98.) continue;
            if(Parent<0?Obstacle.N==Depots[Destination]:Obstacle.N==End) continue;
            const bool Rock=Id>=FixedBlocks-Outcrops.Num()&&Id<FixedBlocks;
            if(Blocked(Obstacle.N,Obstacle.Radius*(Rock?1.38:1.)))
            {Reason=TEXT("Route blocked. Move sideways or build a shorter link.");return false;}
        }
        for(int V=1;V<=VehicleCount;++V)
        {
            const FPlace Garage=Parked(V);
            if(Blocked(Garage.N,Garage.Radius+22.))
            {Reason=TEXT("Route crosses the garage. Move to open ground.");return false;}
        }
        for(int Link=0;Link<Lines.Num();++Link)
        {
            const auto& Existing=Lines[Link];
            const double S=A|Existing.Axis,T=B|Existing.Axis;
            if(S*T>0&&FMath::Min(FMath::Abs(S),FMath::Abs(T))>(Width+66.)/Radius) continue;
            const FVector Closest=FMath::Abs(S-T)>1.e-9?A+D*FMath::Clamp(S/(S-T),0.,1.):A;
            if((Closest|Existing.Inward)<=0||(Closest|Existing.Outward)<=0) continue;
            if(Link==Parent&&Distance(Closest.GetSafeNormal(),End)<223.) continue;
            Reason=TEXT("Route crosses another conveyor. Aim for its open intake.");return false;
        }
    }
    Reason=Parent<0?TEXT("Connect to the nearest relay"):FString::Printf(TEXT("Extend conveyor %02d"),Parent+1);
    return true;
}
bool FOrbit::AddLine(const FPilot& Who,FString& Reason)
{
    FBelt Line;
    if(!PlanLine(Who,Line,Reason)) return false;
    AddBlock({Line.Intake,111,148});
    if(Line.Next<0) AddBlock({Line.Outlet,111,148});
    Lines.Add(MoveTemp(Line));
    ++LayoutVersion;++Event;
    return true;
}
int FOrbit::NearestIntake(const FPilot& Who,double* Dist) const
{
    int Index=INDEX_NONE;
    double Best=-2.;
    for(int I=0;I<Lines.Num();++I)
    {
        const double D=Who.Up|Lines[I].Intake;
        if(D>Best) {Index=I;Best=D;}
    }
    const double Range=Index<0?TNumericLimits<double>::Max():Distance(Who.Up,Lines[Index].Intake);
    if(Dist) *Dist=Range;
    if(Who.bCanResume&&CanSell(Who)) return INDEX_NONE;
    return !Who.Returning()&&Who.Lift<410.&&Range<=(Who.Vehicle?661.:403.)?Index:INDEX_NONE;
}
int FOrbit::InTransit(int Line) const
{
    int Count=0;
    for(const auto& Container:Freight)
    {
        if(Line==INDEX_NONE) {Count+=Container.Amount;continue;}
        for(int I=Container.Line;I>=0;I=Lines[I].Next)
        {
            if(Line==I) {Count+=Container.Amount;break;}
        }
    }
    return Count;
}
int FOrbit::LoadBelt(FPilot& Who,int Line)
{
    if(!Who.Load||!Lines.IsValidIndex(Line)||NearestIntake(Who)!=Line||Freight.Num()>=MaxFreight) return 0;
    // Reserve downstream space now, so an upstream shipment cannot vanish
    // or cause an overflow when it transfers at a junction.
    const int Capacity=Campaign::Hopper(Gear.Grade,Gear.R);
    int Qty=Who.Load;
    for(int I=Line;I>=0;I=Lines[I].Next) Qty=FMath::Min(Qty,Capacity-InTransit(I));
    if(Qty<=0) return 0;
    Freight.Add({Line,Qty,0.});
    Who.CloseIntake();Who.Load-=Qty;
    ++Event;
    return Qty;
}
double FOrbit::TransitTime(int Line,double Along) const
{
    double Length=0.;
    for(int I=Line;Lines.IsValidIndex(I);I=Lines[I].Next) Length+=Lines[I].Length();
    return FMath::Max(0.,Length-Along)/(100.*Campaign::BeltSpeed(Gear.Grade,Gear.R));
}
void FOrbit::AdvanceFreight(double Dt,bool Authoritative)
{
    if(Freight.IsEmpty()||Dt<=0.) return;
    const double Delta=Dt*100.*Campaign::BeltSpeed(Gear.Grade,Gear.R);
    for(int I=Freight.Num()-1;I>=0;--I)
    {
        auto& C=Freight[I];
        C.Along+=Delta;
        while(Lines.IsValidIndex(C.Line))
        {
            const auto& L=Lines[C.Line];
            if(C.Along<L.Length()) break;
            if(L.Next<0)
            {
                if(Authoritative)
                {
                    Credit(C.Amount,L.Depot,false);
                    Freight.RemoveAt(I,1,EAllowShrinking::No);
                }
                else C.Along=L.Length();
                break;
            }
            C.Along-=L.Length();C.Line=L.Next;
        }
    }
}
}
