#include "Orbit.h"

namespace Sun
{
const TCHAR* SectorName(int Region)
{
    static const TCHAR* Names[]={TEXT("Daybreak"),TEXT("Ember Shelf"),TEXT("Ribbon Sea"),TEXT("Blue Hour"),TEXT("Petal Crater"),TEXT("Night Garden")};
    return Names[FMath::Clamp(Region,0,5)];
}
const TCHAR* ToolName(int Tool)
{
    static const TCHAR* Names[]={TEXT("Whisk"),TEXT("Spin mop"),TEXT("Vortex"),TEXT("Sun lance")};
    return Names[FMath::Clamp(Tool,0,3)];
}
const TCHAR* VehicleName(int Vehicle) { return Vehicle==2 ? TEXT("Manta") : Vehicle==1? TEXT("Bumble") : TEXT("On foot"); }
FString Digits(int Value)
{
    FString D=FString::FromInt(Value);
    for(int i=D.Len()-3;i>0;i-=3) D.InsertAt(i,TEXT(','));
    return D;
}
int FEquipment::Capacity(int Vehicle) const
{
    static constexpr int Caps[]={220,660,1800,5200,16000,48000,150000};
    return Caps[FMath::Clamp(Pack,0,6)]+(Vehicle==1?11000:Vehicle==2?42000:0);
}
float FEquipment::Reach(int Tool,int Vehicle) const
{
    constexpr float R[]={240,335,485,720};
    return Vehicle==1 ? 178.f : Vehicle==2 ? 263.f : R[FMath::Clamp(Tool,0,3)];
}
float FEquipment::BrushRadius(int Tool,int Vehicle) const
{
    constexpr float R[]={53,98,173,270};
    return (Vehicle==1 ? 165.f : Vehicle==2 ? 359.f : R[FMath::Clamp(Tool,0,3)]) * (1.f + .13f*Width);
}
float FEquipment::Rate(int Tool,int Vehicle) const
{
    constexpr float Rates[]={43,124,325,690};
    return (Vehicle==1?1000.f:Vehicle==2?3400.f:Rates[FMath::Clamp(Tool,0,3)])*(1.f+.19f*Width);
}
int FEquipment::Relics() const
{
    return FMath::CountBits(static_cast<uint32>(Finds));
}
FOffer FEquipment::Offer(int Index,int Placed) const
{
    const auto Upgrade=[](int Level,int Max,const TCHAR* Title,const FString& Info,const int* Price)
    {
        const bool bDone=Level>=Max;
        return FOffer{Title,Info,FString::Printf(TEXT("LV %d / %d"),Level,Max),bDone?0:Price[Level],bDone};
    };
    switch (Index)
    {
    case 0:
        {
            static const int Prices[]={195,1650,10200};
            static const TCHAR* Info[]={TEXT("A twin rotor brushes a wider path."),TEXT("Pull in dust from almost 5 m away."),TEXT("Strip wide patches with a beam of light."),TEXT("All four cleaning tools are ready.")};
            return Upgrade(Tools,3,ToolName(FMath::Min(3,Tools+1)),Info[Tools],Prices);
        }
    case 1:
        {
            static const int Prices[]={160,575,1775,5700,18400,42500};
            FEquipment Next=*this;
            Next.Pack=FMath::Min(Pack+1,6);
            return Upgrade(Pack,6,TEXT("Cargo tank"),FString::Printf(TEXT("Carry %s dust on foot."),*Digits(Next.Capacity())),Prices);
        }
    case 2:
        {
            static const int Prices[]={440,2100,7800,24600};
            return Upgrade(Width,4,TEXT("Intake fins"),TEXT("Wider, faster cleaning on every rig."),Prices);
        }
    case 3:
        {
            static const int Prices[]={320,1750,6500};
            return Upgrade(Jets,3,TEXT("Jet boots"),Jets?TEXT("Boost for longer and run faster."):TEXT("Hold jump to take flight. Refill on land."),Prices);
        }
    case 4:
        {
            bool bFull=Placed+BeaconKits>=MaxBeacons;
            return {TEXT("Relay kit"),TEXT("Build a new launch point where you stand."),FString::Printf(TEXT("%d READY"),BeaconKits),bFull?0:650+Placed*180,bFull};
        }
    case 5: return {TEXT("Bumble rover"),TEXT("A four-wheel sweeper with 11,000 extra cargo."),Vehicles>=1?TEXT("OWNED"):TEXT("RIG 01"),Vehicles>=1?0:4200,Vehicles>=1};
    case 6: return {TEXT("Manta glider"),TEXT("Hover over ridges. Clear an enormous swath."),Vehicles==2?TEXT("OWNED"):TEXT("RIG 02"),Vehicles==2?0:33500,Vehicles==2};
    default:
        {
            static const int Prices[]={9500,22000,42000};
            return Upgrade(Drones,3,TEXT("Sun drones"),TEXT("Dispatch an automatic cleaner and seller."),Prices);
        }
    }
}
bool FEquipment::Buy(int Index,int Placed)
{
    if (Index<0||Index>=ShopItems) return false;
    FOffer Entry=Offer(Index,Placed);
    if (Entry.bMax||Credits<Entry.Price) return false;
    Credits-=Entry.Price;
    switch(Index)
    {
        case 0: ++Tools; break;
        case 1: ++Pack; break;
        case 2: ++Width; break;
        case 3: ++Jets; break;
        case 4: ++BeaconKits; break;
        case 5: Vehicles=1; break;
        case 6: Vehicles=2; break;
        case 7: ++Drones; break;
        default: return false;
    }
    return true;
}
FString FEquipment::NextGoal() const
{
    if (!Trips) return TEXT("Send your first shipment");
    if (!Tools) return TEXT("Unlock the spin mop");
    if (!Pack) return TEXT("Upgrade your cargo tank");
    if (!Jets) return TEXT("Fit jet boots");
    if (!Vehicles) return TEXT("Unlock the Bumble rover");
    if (!Drones) return TEXT("Launch a cleaning drone");
    if (Vehicles<2) return TEXT("Unlock the Manta glider");
    return TEXT("Restore all six sectors");
}
void FEquipment::Serialize(FArchive& Ar)
{
    Ar<<Tools<<Pack<<Width<<Jets<<BeaconKits<<Vehicles<<Drones<<Credits<<Trips<<Shipped<<Finds<<Claimed;
}
bool FEquipment::Valid() const
{
    return Tools>=0 && Tools<=3 && Pack>=0 && Pack<=6 && Width>=0 && Width<=4 && Jets>=0 && Jets<=3
        && Vehicles>=0 && Vehicles<=2 && BeaconKits>=0 && BeaconKits<=MaxBeacons && Drones>=0 && Drones<=3
        && Credits>=0 && Credits<5000000 && Trips>=0 && Trips<=Cells && Shipped>=0 && Shipped<=Cells
        && Finds>=0 && Finds<(1<<RelicCount) && Claimed>=0 && Claimed<64;
}
void FPilot::Warp(const FVector& N,const FVector& Forward)
{
    Up=N.GetSafeNormal();
    Front=Reject(Forward,Up).GetSafeNormal();
    if(Front.IsNearlyZero()) Front=ForwardAt(Up);
    Velocity=FVector::ZeroVector;
    Lift=Vertical=Lean=LandKick=JumpGrace=0;
    Pitch=-9;
    bWorking=bFiring=bJetting=bBoost=false;
    Work=GroundGrace=JetCooldown=0;
    Jet=1;
    LastFoot=Point();
}
void FPilot::Serialize(FArchive& Ar) { Ar<<Up<<Front<<Pitch<<Load<<Tool<<Vehicle; }
bool FPilot::Valid() const
{
    return !Up.ContainsNaN()&&!Front.ContainsNaN()&&Up.IsNormalized()&&Front.IsNormalized()&&FMath::Abs(Up|Front)<.003
        && FMath::IsFinite(Pitch)&&Pitch>=-89&&Pitch<=89&&Load>=0&&Load<=200000&&Tool>=0&&Tool<4&&Vehicle>=0&&Vehicle<3;
}
bool FOrbit::CanSell(const FPilot& Who) const
{
    double Dist;
    ClosestDepot(Who.Up,Dist);
    return Dist<=(Who.Vehicle?875:642) && Who.Lift<550;
}
FVector FOrbit::ClosestDepot(const FVector& From, double& Dist) const
{
    double Best=-2;
    FVector Pos=Home();
    for (const auto& D:Depots)
    {
        double C=From|D;
        if (C>Best) {Best=C;Pos=D;}
    }
    Dist=Distance(From,Pos);
    return Pos;
}
bool FOrbit::CanDeploy(const FPilot& Who, FVector& N) const
{
    N=Offset(Who.Up,Who.Front*(Who.Vehicle?495.:302.));
    double D;
    ClosestDepot(N,D);
    if (D<1200 || Who.Lift>400 || Depots.Num()>MaxBeacons) return false;
    for (const FPlace& B:Blocks) if ((N-B.N).Size()*Radius<B.Radius+135.) return false;
    for(int V=1;V<=2;++V) if(Distance(N,Parked(V).N)<Parked(V).Radius+135.) return false;
    if(NearestRelic(N,225.)!=INDEX_NONE) return false;
    return true;
}
bool FOrbit::Deploy(FPilot& Who)
{
    FVector N;
    if (!Gear.BeaconKits || !CanDeploy(Who,N)) return false;
    --Gear.BeaconKits;
    Brush(N,166.,Cells);
    Depots.Add(N);
    Blocks.Add({N,94,360});
    ++Event;
    return true;
}
int FOrbit::Sell(FPilot& Who,bool Remote)
{
    if (!Who.Load||(!Remote&&!CanSell(Who))) return 0;
    LastShipment=Remote ? FMath::Max(1,(Who.Load*4)/5) : Who.Load;
    Gear.Shipped+=Who.Load;
    Gear.Credits+=LastShipment;
    ++Gear.Trips;
    Who.Load=0;
    double Dist;
    FVector Depot=ClosestDepot(Who.Up,Dist);
    LaunchAt=Depot.Equals(Home(),.0001)?Pad():Depot;
    ++LaunchCount; ++Event;
    return LastShipment;
}
int FOrbit::NearestRelic(const FVector& From, double MaxDist) const
{
    int Best=INDEX_NONE;
    for (int i=0; i<Lost.Num(); ++i)
    {
        if ((Gear.Finds>>i)&1) continue;
        double D=Distance(From,Lost[i]);
        if(D<MaxDist) { Best=i; MaxDist=D; }
    }
    return Best;
}
bool FOrbit::Recover(const FPilot& Who)
{
    int Id=NearestRelic(Who.Up,Who.Vehicle?450:320);
    if(Id<0||Who.Lift>445) return false;
    Gear.Finds|=1<<Id;
    Gear.Credits+=750;
    ++Event;
    return true;
}
}
