#include "Orbit.h"

namespace Sun
{
const TCHAR* SectorName(int Region)
{
    static const TCHAR* Names[]={TEXT("Daybreak"),TEXT("Ember Shelf"),TEXT("Ribbon Sea"),TEXT("Blue Hour"),TEXT("Petal Crater"),TEXT("Night Garden")};
    return Names[FMath::Clamp(Region,0,Sectors-1)];
}
const TCHAR* ToolName(int Tool) {return Campaign::ToolName[FMath::Clamp(Tool,0,ToolCount-1)];}
const TCHAR* VehicleName(int V) {return Campaign::VehicleName[FMath::Clamp(V,0,VehicleCount)];}
FString SiteName(int Site) {return Campaign::SiteName[FMath::Clamp(Site,0,SiteCount-1)];}
FString Digits(int Value)
{
    FString D=FString::FromInt(Value);
    for(int I=D.Len()-3;I>0;I-=3) D.InsertAt(I,TEXT(','));
    return D;
}
int FEquipment::Relics() const
{
    int Count=0;
    for(uint32 Group:Cores) Count+=FMath::CountBits(Group);
    return Count;
}
int FEquipment::Purchased() const
{
    int Count=0;
    for(int Level:R) Count+=Level;
    return Count;
}
int FEquipment::NextTool(int Tool,int Direction) const
{
    // The split broom, rake and extractor are earned between earlier tools.
    int Choice=Tool,Best=Campaign::Grades+2;
    for(int I=0;I<ToolCount;++I)
    {
        if(!HasTool(I)||I==Tool) continue;
        int Delta=(Campaign::ToolGrade[I]-Campaign::ToolGrade[Tool])*Direction;
        if(Delta<0) Delta+=Campaign::Grades+1;
        if(Delta<Best) {Best=Delta;Choice=I;}
    }
    return Choice;
}
FString FEquipment::NextGoal() const
{
    if(Grade==Campaign::Grades) return TEXT("Vesper restored");
    if(!Trips&&Grade==0) return TEXT("Deliver dust at a relay");
    return FString::Printf(TEXT("Next   /   %02d   %s"),Grade+1,Campaign::Title[Grade+1]);
}
void FEquipment::Serialize(FArchive& Ar)
{
    Ar<<Grade<<Credits<<Trips<<Shipped<<Claimed<<bAuto;
    for(int& Rank:R) Ar<<Rank;
    for(uint32& Group:Cores) Ar<<Group;
}
bool FEquipment::Valid() const
{
    for(int Rank:R) if(Rank<0||Rank>Campaign::RankCap) return false;
    return Grade>=0&&Grade<=Campaign::Grades&&Credits>=0&&Credits<=Cells+RelicCount*Campaign::CoreReward+Sectors*Campaign::SectorReward
        &&Trips>=0&&Trips<=Cells&&Shipped>=0&&Shipped<=Cells&&Claimed>=0&&Claimed<(1<<Sectors)
        &&(Cores[2]>>(RelicCount-64))==0;
}
int FOrbit::Price() const {return Campaign::RankCost(Total,Gear.Purchased());}
int FOrbit::Buy(int Track,int Limit)
{
    if(Track<INDEX_NONE||Track>=ShopItems||Limit<=0||Total<=0) return 0;
    int Purchased=Gear.Purchased();
    const int Budget=FMath::Min(Limit,Campaign::RanksFor(Total,Cleaned())-Purchased);
    int Count=0;
    for(;Count<Budget;++Count)
    {
        int Id=Track;
        if(Id==INDEX_NONE)
        {
            Id=0;
            for(int I=1;I<ShopItems;++I) if(Gear.R[I]<Gear.R[Id]) Id=I;
        }
        const int Cost=Campaign::RankCost(Total,Purchased);
        if(Cost<=0||Gear.Credits<Cost||Gear.R[Id]>=Campaign::RankCap) break;
        Gear.Credits-=Cost;++Gear.R[Id];++Purchased;
    }
    if(Count) ++Event;
    return Count;
}
void FOrbit::FinishParts()
{
    if(!Total) return;
    const int Earned=Campaign::GradeFor(Total,Cleaned());
    if(Earned>Gear.Grade) {Gear.Grade=Earned;++Event;}
    if(Earned==Campaign::Grades&&Remaining>0) SweepRemnants();
    for(int F=0;F<Sectors;++F)
    {
        if(Parts[F].Left==0&&!(Gear.Claimed&(1<<F)))
        {
            Gear.Claimed|=1<<F;Gear.Credits+=Campaign::SectorReward;LatestSector=F;++LatestBonus;++Event;
        }
    }
    if(Gear.bAuto&&Available()>0&&Gear.Credits>=Price()) Buy(INDEX_NONE,Campaign::Ranks);
}
void FOrbit::Update(float Dt)
{
    Elapsed+=Dt;
    AdvanceFreight(Dt,true);
    FinishParts();
}
bool FOrbit::CanSell(const FPilot& Who) const
{
    if(Who.Returning()||Who.Lift>=550) return false;
    double Dist;
    ClosestDepot(Who.Up,Dist);
    return Dist<=(Who.Vehicle?875:642);
}
FVector FOrbit::ClosestDepot(const FVector& From,double& Dist) const
{
    double Best=-2;
    FVector Pos=Home();
    for(const auto& D:Depots)
    {
        const double C=From|D;
        if(C>Best) {Best=C;Pos=D;}
    }
    Dist=Distance(From,Pos);
    return Pos;
}
int FOrbit::Kits(bool Belt) const
{
    return Belt?Campaign::BeltKits(Gear.Grade)-Lines.Num():Campaign::RelayKits(Gear.Grade)-(Depots.Num()-Sectors);
}
bool FOrbit::CanDeploy(const FPilot& Who,FVector& N) const
{
    N=Offset(Who.Up,Who.Front*(Who.Vehicle?505.:302.));
    double D;
    ClosestDepot(N,D);
    if(D<1200||Who.Lift>400||Who.Returning()||Depots.Num()>=Sectors+MaxBeacons) return false;
    for(int I:NearbyBlocks(N)) if((N-Blocks[I].N).Size()*Radius<Blocks[I].Radius+135.) return false;
    for(int V=1;V<=VehicleCount;++V) if(Distance(N,Parked(V).N)<Parked(V).Radius+135.) return false;
    for(const auto& Line:Lines)
    for(const auto& Point:Line.Deck) if((Ground(N,80.)-Point).SizeSquared()<FMath::Square(307.)) return false;
    return NearestRelic(N,225.)==INDEX_NONE;
}
bool FOrbit::Deploy(const FPilot& Who)
{
    FVector N;
    if(Kits(false)<=0||!CanDeploy(Who,N)) return false;
    // Siting a building never creates cleaning credit. Intakes can reach
    // underneath the open foundation from the surrounding apron.
    Depots.Add(N);
    AddBlock({N,94,300});
    ++LayoutVersion;++Event;
    return true;
}
void FOrbit::Credit(int Amount,int Depot,bool Remote)
{
    if(Amount<=0||!Depots.IsValidIndex(Depot)) return;
    LastShipment=Remote?FMath::Max(1,(Amount*4)/5):Amount;
    Gear.Shipped+=Amount;
    Gear.Credits+=LastShipment;
    ++Gear.Trips;
    LaunchAt=Depot==0?Pad():Depots[Depot];
    ++LaunchCount;++Event;
}
int FOrbit::Sell(FPilot& Who,bool Remote)
{
    if(Who.Load<=0||Who.Returning()||(Remote?!RemoteReady():!CanSell(Who))) return 0;
    double Dist;
    const FVector Depot=ClosestDepot(Who.Up,Dist);
    Credit(Who.Load,Depots.IndexOfByKey(Depot),Remote);
    // The deposit ends the current stroke. Only a fresh pose can restart
    // it, even if the last unreliable fire packet arrived just before E.
    Who.CloseIntake();Who.Load=0;
    return LastShipment;
}
int FOrbit::NearestRelic(const FVector& From,double MaxDist) const
{
    int Best=INDEX_NONE;
    double Bound=MaxDist>=UE_PI*Radius?-1.:FMath::Cos(MaxDist/Radius);
    for(int I=0;I<Lost.Num();++I)
    {
        if(Gear.Found(I)) continue;
        double D=From|Lost[I];
        if(D>Bound) {Best=I;Bound=D;}
    }
    return Best;
}
bool FOrbit::Recover(const FPilot& Who)
{
    const int Id=NearestRelic(Who.Up,Who.Vehicle?450:320);
    if(Id<0||Who.Lift>445||Who.Returning()) return false;
    Gear.Cores[Id/32]|=1u<<(Id%32);
    RebuildBlocks();
    Gear.Credits+=Campaign::CoreReward;
    ++Event;
    return true;
}
}
