#include "Orbit.h"

namespace Sun
{
namespace
{
const FVector ChartAxis[]={FVector(0,0,1),FVector(1,0,0),FVector(0,1,0),FVector(-1,0,0),FVector(0,-1,0),FVector(0,0,-1)};
const FVector Across[]={FVector(1,0,0),FVector(0,1,0),FVector(-1,0,0),FVector(0,-1,0),FVector(1,0,0),FVector(1,0,0)};
inline double Ramp(double x) { x=FMath::Clamp(x,0.,1.); return x*x*(3.-2.*x); }

constexpr int CollisionBins=22;
struct FBasin
{
    FVector N;
    double InvSize,Depth;
};
struct FCraterField
{
    FBasin Craters[SiteCount];
    FCraterField()
    {
        FRandomStream Random(81729);
        for(int I=0;I<SiteCount;++I)
        {
            const double U=(I%4+.5+Random.FRandRange(-.067f,.067f))/4.;
            const double V=((I%SitesPerSector)/4+.5+Random.FRandRange(-.11f,.11f))/3.;
            const double Size=Random.FRandRange(940.f,2120.f);
            Craters[I]={FaceDir(I/SitesPerSector,U,V),FMath::Square(Radius/Size),Size*Random.FRandRange(.105f,.224f)};
        }
    }
};
}
FVector FaceDir(int Face, double U,double V)
{
    FVector A=ChartAxis[Face], B=Across[Face], C=A^B;
    return (A + B*FMath::Tan(HalfPi*(U-.5)) + C*FMath::Tan(HalfPi*(V-.5))).GetSafeNormal();
}
FVector2D UV(int Face,const FVector& Dir)
{
    double Z=ChartAxis[Face]|Dir;
    return FVector2D(.5+FMath::Atan2(Dir|Across[Face],Z)/HalfPi,.5+FMath::Atan2(Dir|(ChartAxis[Face]^Across[Face]),Z)/HalfPi);
}
int FaceAt(const FVector& P)
{
    int Result=0;
    double Max=-2.;
    for(int i=0;i<6;++i) { double d=ChartAxis[i]|P; if(d>Max){ Max=d; Result=i; } }
    return Result;
}

double Elevation(const FVector& D)
{
    // All scales are expressed on the same continuous sphere. The smooth
    // landing apron fades into ridges, impact basins and shallow dune beds.
    static const FCraterField Field;
    double H=FMath::PerlinNoise3D(D*7.91+FVector(19.17,36.22,8.13))*826.;
    H+=FMath::PerlinNoise3D(D*17.8+FVector(.2,11.2,4.8))*343.;
    H+=FMath::PerlinNoise3D(D*39.7)*97.;
    H+=FMath::PerlinNoise3D(D*87.5)*18.;
    H+=FMath::PerlinNoise3D(D*153.9)*5.;
    // Every crater is inset farther from the chart edge than its rim.
    const int Start=FaceAt(D)*SitesPerSector;
    for(int I=Start;I<Start+SitesPerSector;++I)
    {
        const auto& B=Field.Craters[I];
        const double R2=(D-B.N).SizeSquared()*B.InvSize;
        if(R2>=2.25) continue;
        double T=FMath::Sqrt(R2);
        H+=B.Depth*(.48*FMath::Exp(-FMath::Square((T-1)/.245))-.73*Ramp((1.-T)*1.64))*Ramp((1.5-T)*6.);
    }
    return H*Ramp((.9964-D.Z)/.0064)+FMath::PerlinNoise3D(D*67.3)*5.;
}
FVector Slope(const FVector& D)
{
    FVector F=ForwardAt(D),R=D^F;
    FVector DF=Ground(Offset(D,F*46))-Ground(Offset(D,-F*46));
    FVector DR=Ground(Offset(D,R*46))-Ground(Offset(D,-R*46));
    return (DF^DR).GetSafeNormal();
}
FPlace FOrbit::Parked(int V)
{
    switch(V)
    {
        case 1:return {Buggy(),153,130};
        case 2:return {Hover(),222,150};
        case 3:return {Landing(1180,913),160,125};
        case 4:return {Landing(1900,760),191,165};
        case 5:return {Landing(-1240,1309),228,185};
        default:return {Landing(-1840,633),294,160};
    }
}
void FOrbit::AddBlock(FPlace Block)
{
    const int Id=Blocks.Add(Block);
    // Include a full camera boom and the largest chassis, so the same list
    // works for both the sub-stepped collision solver and the camera sweep.
    const double Margin=(Block.Radius+1750.)/Radius;
    const int Span=FMath::CeilToInt(1.4*Margin*CollisionBins)+1;
    for(int F=0;F<Sectors;++F)
    {
        if((ChartAxis[F]|Block.N)<.44) continue;
        const auto C=UV(F,Block.N)*CollisionBins;
        const int X1=FMath::Min(CollisionBins-1,int(C.X)+Span);
        const int Y1=FMath::Min(CollisionBins-1,int(C.Y)+Span);
        for(int Y=FMath::Max(0,int(C.Y)-Span);Y<=Y1;++Y)
        for(int X=FMath::Max(0,int(C.X)-Span);X<=X1;++X)
            Obstacles[(F*CollisionBins+Y)*CollisionBins+X].Add(Id);
    }
}
void FOrbit::RebuildBlocks()
{
    TArray<FPlace> StaticObjects(Blocks.GetData(),FixedBlocks);
    Blocks.Reset();
    Obstacles.Reset();Obstacles.SetNum(Sectors*CollisionBins*CollisionBins);
    for(const auto& Object:StaticObjects) AddBlock(Object);
    // Freestanding core exhibits are removed on recovery. Their footprints
    // stay dusty, just like portable equipment and conveyor hoppers.
    for(int I=0;I<Lost.Num();++I) if(!Gear.Found(I)) AddBlock({Lost[I],48,146});
    for(int I=Sectors;I<Depots.Num();++I) AddBlock({Depots[I],94,300});
    for(const auto& L:Lines)
    {
        AddBlock({L.Intake,111,148});
        if(L.Next<0) AddBlock({L.Outlet,111,148});
    }
}
TConstArrayView<int> FOrbit::NearbyBlocks(const FVector& At) const
{
    const int F=FaceAt(At);
    const auto C=UV(F,At)*CollisionBins;
    const int X=FMath::Clamp(int(C.X),0,CollisionBins-1);
    const int Y=FMath::Clamp(int(C.Y),0,CollisionBins-1);
    return Obstacles[(F*CollisionBins+Y)*CollisionBins+X];
}
int FOrbit::SiteAt(const FVector& From) const
{
    const int F=FaceAt(From);
    const auto C=UV(F,From)*RowBins;
    return SiteFor(F,FMath::Clamp(int(C.X),0,RowBins-1),FMath::Clamp(int(C.Y),0,RowBins-1));
}
FVector FOrbit::Arrival(int Site,FVector& Forward) const
{
    FVector Target=Sites[Site].N;
    const int Id=Nearest(Target,Site/SitesPerSector,Site);
    if(Id!=INDEX_NONE) Target=FVector(Centers[Id]).GetSafeNormal();
    const FVector Tangent=ForwardAt(Target);
    for(int Step=0;Step<36;++Step)
    {
        const FVector F=FQuat(Target,Step*2.3999632297).RotateVector(Tangent);
        const FVector N=Offset(Target,-F*(204.+(Step/6)*186.));
        bool Open=true;
        for(int I:NearbyBlocks(N))
        {
            const auto& Ob=Blocks[I];
            if((Ob.N-N).SizeSquared()<FMath::Square((Ob.Radius+316.)/Radius)) {Open=false;break;}
        }
        if(Open)
        {
            Forward=Reject(Target,N).GetSafeNormal();
            return N;
        }
    }
    Forward=ForwardAt(Sites[Site].N);
    return Sites[Site].N;
}

void FOrbit::BakeSites()
{
    Structures.Reset(); Blocks.Reset(); Depots.Reset(); Lost.Reset();
    Depots.Add(Home());
    for(auto& Site:Sites) Site=FWorksite{};
    Outcrops.Reset();
    auto Site=[this](const TCHAR* Key,FVector At,FVector Toward,double Width,double Height,float Scale=1.f,float Lift=0.f)
    {
        FVector F=Reject(Toward,At).GetSafeNormal();
        if (F.IsNearlyZero()) F=ForwardAt(At);
        Structures.Add({Key,At,F,Scale,Lift});
        if(Width>0.)
        {
            const float Canopy=Structures.Last().Mesh==TEXT("Outpost/array")?174.f*Scale-float(Width):0.f;
            Blocks.Add({At,float(Width),float(Height),Canopy});
        }
        if (Structures.Last().Mesh==TEXT("Outpost/gate"))
        {
            FVector AxisY=Basis(F,Slope(At)).GetRightVector();
            for(int SideSign:{-1,1})
                Blocks.Add({(Ground(At)+AxisY*SideSign*610.*Scale).GetSafeNormal(),124.f*Scale,418.f*Scale});
        }
    };
    Site(TEXT("Outpost/hub"),Home(),FVector::UpVector,323.,940.,1,0);
    Site(TEXT("Outpost/pad"),Pad(),FVector::UpVector,166.,310.,1,0);
    for(int i=-2;i<=2;++i)
    {
        Site(TEXT("Outpost/array"),Landing(1560.+i*397,-1330.+i*70),FVector(-.22,.95,.4),78,318,.87f,-5.f);
    }
    for (int i=0;i<5;++i)
    {
        for(int j : {-1,1})
        {
            Site(TEXT("Outpost/light"),Landing(330.+i*158.,-144.-i*70.+j*233.),FVector::UpVector,14,73,.77f);
        }
    }
    Site(TEXT("Outpost/gate"),Landing(2730,1770),FVector::UpVector,0,0,.93f);
    for(int f=0;f<Sectors;++f)
    {
        const FVector A=FaceDir(f,.5,.5);
        const FVector B=ForwardAt(A);
        const FVector C=A^B;
        if(f)
        {
            const FVector Dock=Offset(A,B*1010.-C*480.);
            Depots.Add(Dock);
            Site(TEXT("Outpost/beacon"),Dock,A,94,300);
            Blocks.Add({Garden(f),169,1080});
            Site(TEXT("Outpost/gate"),Offset(A,-B*1150),B,0,0,.95f);
            for(int i=-1;i<2;++i)
            {
                Site(TEXT("Outpost/array"),Offset(A,C*1130+B*(448.*i)), -C+B*.35,68,320,.93f);
            }
            for(int i : {-1,1}) Site(TEXT("Outpost/light"),Offset(A,C*i*329.-B*677.),B,18.,92.);
        }
        for(int J=0;J<SitesPerSector;++J)
        {
            const int Index=f*SitesPerSector+J;
            const FVector N=FaceDir(f,(J%4+.5)/4.,(J/4+.5)/3.);
            Sites[Index].N=N;
            // Core sites sit off the marked landing strip, within a short
            // walk of the original drop point, even on a late revisit.
            const FVector Arm=FQuat(N,Index*2.3999632297).RotateVector(ForwardAt(N));
            Lost.Add(Offset(N,Arm*(1040.+(Index%7)*172.)));
        }
    }
    FRandomStream Rng(78547);
    for(int i=0;i<458;++i)
    {
        FVector P=Rng.VRand().GetSafeNormal();
        if(i<6)
        {
            const FVector A[]={Landing(2870,-1140),Landing(3440,-1760),Landing(3100,1700),Landing(-2070,-1410),Landing(1950,2340),Landing(225,2880)};
            P=A[i];
        }
        else if(P.Z>.986) continue;
        bool Avoid=false;
        for(const auto& B:Blocks) if((B.N-P).Size()*Radius<B.Radius+565) Avoid=true;
        for(const auto& Q:Lost) if((Q-P).Size()*Radius<540) Avoid=true;
        for(const auto& Point:Sites) if((Point.N-P).Size()*Radius<1160.) Avoid=true;
        for(int Sector=1;Sector<Sectors;++Sector)
        {
            const FVector At=FaceDir(Sector,.5,.5);
            const FVector Look=(At+Garden(Sector)).GetSafeNormal();
            if((At-P).Size()*Radius<1120||(Look-P).Size()*Radius<758) Avoid=true;
        }
        if(Avoid) continue;
        FVector F=ForwardAt(P),Right=P^F;
        int Num=Rng.RandRange(3,8);
        float Peak=Rng.FRandRange(190.f,843.f);
        for(int j=0;j<Num;++j)
        {
            float S=Rng.FRandRange(64.f,217.f);
            float H=FMath::Max(.85f*S,j==0?Peak:Peak*Rng.FRandRange(.25f,.81f));
            FVector Q=Offset(P,F*Rng.FRandRange(-232.f,232.f)+Right*Rng.FRandRange(-249.f,249.f));
            Outcrops.Add({Q,S,H});
            Blocks.Add({Q,S*.84f,H-S*.29f});
        }
    }
    FixedBlocks=Blocks.Num();
    RebuildBlocks();
}
}
