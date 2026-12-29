#include "Orbit.h"

namespace Sun
{
namespace
{
const FVector Axis[]={FVector(0,0,1),FVector(1,0,0),FVector(0,1,0),FVector(-1,0,0),FVector(0,-1,0),FVector(0,0,-1)};
const FVector Across[]={FVector(1,0,0),FVector(0,1,0),FVector(-1,0,0),FVector(0,-1,0),FVector(1,0,0),FVector(1,0,0)};
inline double Ramp(double x) { x=FMath::Clamp(x,0.,1.); return x*x*(3.-2.*x); }
struct FBasin { FVector Up; double Size; double Depth; };
const FBasin Basins[]={
    {Landing(2530,420),1130,245}, {Landing(-2370,1130),900,200}, {Landing(290,-2980),770,168},
    {FVector(.91,.24,.21).GetSafeNormal(),1360,355},{FVector(-.63,.76,.11).GetSafeNormal(),1020,336},
    {FVector(.44,.23,-.91).GetSafeNormal(),1310,331},{FVector(-.89,-.25,-.27).GetSafeNormal(),1150,290},
    {FVector(.15,-.77,-.64).GetSafeNormal(),1560,319}
};
}
FVector FaceDir(int Face, double U,double V)
{
    FVector A=Axis[Face], B=Across[Face], C=A^B;
    return (A + B*FMath::Tan(HalfPi*(U-.5)) + C*FMath::Tan(HalfPi*(V-.5))).GetSafeNormal();
}
FVector2D UV(int Face,const FVector& Dir)
{
    double Z=Axis[Face]|Dir;
    return FVector2D(.5+FMath::Atan2(Dir|Across[Face],Z)/HalfPi,.5+FMath::Atan2(Dir|(Axis[Face]^Across[Face]),Z)/HalfPi);
}
int FaceAt(const FVector& P)
{
    int Result=0;
    double Max=-2.;
    for(int i=0;i<6;++i) { double d=Axis[i]|P; if(d>Max){ Max=d; Result=i; } }
    return Result;
}
double Elevation(const FVector& D)
{
    // Continuous across all six chart boundaries, including diagonal travel through the corners.
    const double Fade=Ramp((.977-D.Z)*18.);
    double H=FMath::PerlinNoise3D(D*5.2+FVector(19.17,36.22,8.13))*333.;
    H+=FMath::PerlinNoise3D(D*10.7+FVector(.2,11.2,4.8))*109.;
    H+=FMath::PerlinNoise3D(D*24.5)*35.;
    H+=FMath::PerlinNoise3D(D*47.5)*10.;
    H+=FMath::PerlinNoise3D(D*89.9)*2.9;
    for(const auto& B:Basins)
    {
        const double R2=(D-B.Up).SizeSquared()*FMath::Square(Radius/B.Size);
        if (R2<2.25)
        {
            double T=FMath::Sqrt(R2);
            H+=B.Depth*(.51*FMath::Exp(-FMath::Square((T-1)/.227))-.77*Ramp((1.-T)*1.64));
        }
    }
    return H*Fade+FMath::PerlinNoise3D(D*26.3)*6.;
}
FVector Slope(const FVector& D)
{
    FVector F=ForwardAt(D),R=D^F;
    FVector DF=Ground(Offset(D,F*46))-Ground(Offset(D,-F*46));
    FVector DR=Ground(Offset(D,R*46))-Ground(Offset(D,-R*46));
    return (DF^DR).GetSafeNormal();
}

void FOrbit::BakeSites()
{
    Structures.Reset(); Blocks.Reset(); Depots.Reset(); Lost.Reset();
    Depots.Add(Home());
    Outcrops.Reset();
    auto Site=[this](const TCHAR* Key,FVector At,FVector Toward,double Width,double Height,float Scale=1.f,float Lift=0.f)
    {
        FVector F=Reject(Toward,At).GetSafeNormal();
        if (F.IsNearlyZero()) F=ForwardAt(At);
        Structures.Add({Key,At,F,Scale,Lift});
        if(Width>0.) Blocks.Add({At,float(Width),float(Height)});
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
            Blocks.Add({Garden(f),169,1080});
            Site(TEXT("Outpost/gate"),Offset(A,-B*1150),B,0,0,.95f);
            for(int i=-1;i<2;++i)
            {
                Site(TEXT("Outpost/array"),Offset(A,C*1130+B*(448.*i)), -C+B*.35,68,320,.93f);
            }
            for(int i : {-1,1}) Site(TEXT("Outpost/light"),Offset(A,C*i*329.-B*677.),B,18.,92.);
        }
        Lost.Add(FaceDir(f,.24+.04*(f%3),.72+.037*(f%2)));
        Lost.Add(FaceDir(f,.76-.026*(f%4),.23+.08*(f%3)));
    }
    FRandomStream Rng(78547);
    for(int i=0;i<68;++i)
    {
        FVector P=Rng.VRand().GetSafeNormal();
        if(i<6)
        {
            const FVector A[]={Landing(2870,-1140),Landing(3440,-1760),Landing(3100,1700),Landing(-2070,-1410),Landing(1950,2340),Landing(225,2880)};
            P=A[i];
        }
        else if(P.Z>.92) continue;
        bool Avoid=false;
        for(const auto& B:Blocks) if((B.N-P).Size()*Radius<B.Radius+565) Avoid=true;
        for(const auto& Q:Lost) if((Q-P).Size()*Radius<540) Avoid=true;
        for(int Sector=1;Sector<Sectors;++Sector)
        {
            const FVector At=FaceDir(Sector,.5,.5);
            const FVector Look=(At+Garden(Sector)).GetSafeNormal();
            if((At-P).Size()*Radius<1120||(Look-P).Size()*Radius<758) Avoid=true;
        }
        if(Avoid) continue;
        FVector F=ForwardAt(P),Right=P^F;
        int Num=Rng.RandRange(4,9);
        float Peak=Rng.FRandRange(190.f,665.f);
        for(int j=0;j<Num;++j)
        {
            float S=Rng.FRandRange(64.f,217.f);
            float H=FMath::Max(.85f*S,j==0?Peak:Peak*Rng.FRandRange(.25f,.81f));
            FVector Q=Offset(P,F*Rng.FRandRange(-232.f,232.f)+Right*Rng.FRandRange(-249.f,249.f));
            Outcrops.Add({Q,S,H});
            Blocks.Add({Q,S*.84f,H-S*.29f});
        }
    }
}
void FOrbit::Init()
{
    BakeSites();
    Gear=FEquipment{};
    Centers.SetNumUninitialized(Cells);
    Seed.SetNumUninitialized(Cells);
    for (int f=0;f<Sectors;++f)
    {
        for(int y=0;y<Side;++y)
        for(int x=0;x<Side;++x)
        {
            const int i=Area*f+y*Side+x;
            FVector D=FaceDir(f,(x+.5)/Side,(y+.5)/Side);
            Centers[i]=FVector3f(D);
            uint8 Layer=1;
            // No dust spawns inside collision volumes. The aprons start as clean glass.
            for(int b=0;b<Blocks.Num()-Outcrops.Num();++b)
            {
                const FPlace& Base=Blocks[b];
                if ((Base.N-D).SizeSquared()<FMath::Square((Base.Radius+57.)/Radius)) { Layer=0; break; }
            }
            Seed[i]=Layer;
        }
    }
    for(const auto& Rock:Outcrops)
    for(int f=0;f<6;++f)
    {
        if((Axis[f]|Rock.N)<.48) continue;
        const auto C=UV(f,Rock.N)*Side;
        double R=(Rock.Radius*1.13+34.)/Radius;
        int Span=FMath::CeilToInt(1.4*R*Side)+2;
        for(int y=FMath::Max(0,int(C.Y)-Span);y<=FMath::Min(Side-1,int(C.Y)+Span);++y)
        for(int x=FMath::Max(0,int(C.X)-Span);x<=FMath::Min(Side-1,int(C.X)+Span);++x)
        {
            int j=f*Area+y*Side+x;
            if((FVector(Centers[j])-Rock.N).SizeSquared()<R*R) Seed[j]=2;
        }
    }
    RestoreSurface();
}
void FOrbit::RestoreSurface()
{
    CellsLeft=Seed;
    Total=0;
    if(Regions.IsEmpty())
    {
        Regions.SetNum(Sectors*RowBins*RowBins);
        for(int f=0;f<Sectors;++f)
        for(int j=0;j<RowBins*RowBins;++j)
        {
            auto& Part=Regions[f*RowBins*RowBins+j];
            int X0=(j%RowBins)*Bin,Y0=(j/RowBins)*Bin;
            Part.Axis=FVector3f(FaceDir(f,(X0+Bin*.5)/Side,(Y0+Bin*.5)/Side));
            for(int y=0;y<Bin;++y)
            for(int x=0;x<Bin;++x)
                Part.Reach=FMath::Max(Part.Reach,(Centers[f*Area+(Y0+y)*Side+X0+x]-Part.Axis).Size());
            Part.Reach+=.00001f;
        }
    }
    for(auto& Part:Regions) Part.Left=0;
    for(int f=0;f<Sectors;++f)
    {
        Parts[f]=FLevel{};
        for(int j=f*Area;j<(f+1)*Area;++j)
        {
            if(Seed[j]!=1) continue;
            ++Parts[f].MaxCount;++Regions[RegionFor(j)].Left;
        }
        Parts[f].Left=Parts[f].MaxCount;
        Total+=Parts[f].Left;
    }
    Remaining=Total;
    Changes.Reset();
    AutoTargets.Reset();
}
float FOrbit::Progress(int Part) const
{
    int All=Part>=0 ? Parts[Part].MaxCount : Total;
    int Rest=Part>=0 ? Parts[Part].Left : Remaining;
    return All>0 ? 1.f - float(Rest)/float(All) : 0.f;
}
bool FOrbit::Expose(int Id,bool bRecord)
{
    if (!CellsLeft.IsValidIndex(Id)||CellsLeft[Id]!=1) return false;
    CellsLeft[Id]=0;
    --Remaining; --Regions[RegionFor(Id)].Left;
    FLevel& L=Parts[Id/Area];
    --L.Left; ++L.Count; L.Touch(Id);
    if(bRecord) Changes.Add(Id);
    return true;
}
int FOrbit::Brush(const FVector& Dir,double R,int Limit,bool bRecord)
{
    if (Limit<=0 || !Remaining) return 0;
    struct FHit { int Id; float D; bool operator<(const FHit& V) const { return D<V.D; } };
    TArray<FHit,TInlineAllocator<96>> Nearby;
    int Hits=0;
    const float Radius2=float(FMath::Square(R/Radius));
    const FVector3f Center(Dir);
    // Project the brush into every chart it meets, clipping at chart boundaries.
    const int Span=FMath::CeilToInt(1.36*Side*R/Radius)+1;
    for(int f=0;f<Sectors;++f)
    {
        if((Axis[f]|Dir)<.44 || Parts[f].Left==0) continue;
        const auto C=UV(f,Dir)*Side;
        const int X0=FMath::Max(0,int(C.X)-Span), X1=FMath::Min(Side-1,int(C.X)+Span);
        const int Y0=FMath::Max(0,int(C.Y)-Span), Y1=FMath::Min(Side-1,int(C.Y)+Span);
        for(int y=Y0;y<=Y1;++y)
        for(int x=X0;x<=X1;++x)
        {
            const int Id=f*Area+y*Side+x;
            if(CellsLeft[Id]!=1) continue;
            float Dist=(Centers[Id]-Center).SizeSquared();
            if(Dist<Radius2) Nearby.Add({Id,Dist});
        }
    }
    if(Nearby.Num()>Limit)
    {
        // Small work budgets (especially on a high refresh display) only need the nearest few samples.
        if(Limit<=5)
        {
            for(int i=0;i<Limit;++i)
            {
                int Best=i;
                for(int j=i+1;j<Nearby.Num();++j) if(Nearby[j].D<Nearby[Best].D) Best=j;
                Nearby.Swap(i,Best);
            }
        }
        else Nearby.Sort();
    }
    for(const FHit& H:Nearby)
    {
        if(Hits==Limit) break;
        if(Expose(H.Id,bRecord)) ++Hits;
    }
    return Hits;
}
int FOrbit::Nearest(const FVector& From,int RestrictFace) const
{
    if(!Remaining || RestrictFace>=Sectors) return -1;
    constexpr int PerSide=RowBins*RowBins;
    const FVector3f Center(From);
    const int First=RestrictFace<0?0:RestrictFace*PerSide;
    const int End=RestrictFace<0?Regions.Num():First+PerSide;
    int Candidate=-1,Index=-1;float Best=5.f;
    // Start in the closest occupied bin. Use its best candidate to reject
    // bins by their measured spherical bound. The final answer is exact.
    for(int j=First;j<End;++j)
    {
        const FRegion& Region=Regions[j];
        if(!Region.Left) continue;
        float D=(Region.Axis-Center).SizeSquared();
        if(D<Best) {Best=D;Candidate=j;}
    }
    if(Candidate<0) return INDEX_NONE;
    Best=5.f;
    const auto Search=[&](int Bucket)
    {
        const int Start=(Bucket/RowBins)*Bin*Side+(Bucket%RowBins)*Bin;
        for(int y=0;y<Bin;++y)
        for(int x=0;x<Bin;++x)
        {
            int j=Start+y*Side+x;
            if(CellsLeft[j]!=1) continue;
            float D=(Centers[j]-Center).SizeSquared();
            if(D<Best||(D==Best&&j<Index)) {Best=D;Index=j;}
        }
    };
    Search(Candidate);
    float Bound=FMath::Sqrt(Best);
    for(int j=First;j<End;++j)
    {
        const FRegion& Region=Regions[j];
        if(j==Candidate||!Region.Left||(Region.Axis-Center).SizeSquared()>FMath::Square(Bound+Region.Reach)) continue;
        Search(j);
        Bound=FMath::Sqrt(Best);
    }
    return Index;
}
void FOrbit::FinishParts()
{
    for(int f=0;f<Sectors;++f)
    {
        if(Parts[f].Left==0 && !(Gear.Claimed & (1<<f)))
        {
            Gear.Claimed|=1<<f; Gear.Credits+=6000; LatestSector=f; ++LatestBonus; ++Event;
        }
    }
}
void FOrbit::Update(float Dt)
{
    Elapsed+=Dt;
    AutoTime+=Dt;
    // Late in the run the orbital array mops up isolated pixels, so 100% never needs pixel hunting.
    const bool Final=Remaining>0&&Remaining<=FMath::Max(16,Total/200);
    int Crew=Gear.Drones+(Final?3:0);
    if(Crew && Remaining && AutoTime>=.16f)
    {
        const float Step=FMath::Min(AutoTime,.35f);
        AutoTime-=Step;
        for(int d=0;d<Crew&&Remaining;++d)
        {
            if(!AutoTargets.IsValidIndex(d)) AutoTargets.Add(FaceDir((d*5+1)%6,.2,.55));
            int Count=FMath::RoundToInt(Step*(Final?315:103));
            int Id=-1;
            for(int j=0;j<Cells;++j)
            {
                int n=(AutoNext+d*Area*2+j)%Cells;
                if(CellsLeft[n]==1) { Id=n; break; }
                if(!Regions[RegionFor(n)].Left) j+=Bin-1-n%Bin;
            }
            if(Id<0) break;
            if(d==0) AutoNext=Id;
            AutoTargets[d]=FVector(Centers[Id]);
            int Taken=Brush(AutoTargets[d],Final?470:195,Count);
            if(Final && Taken<Count)
            {
                for(int j=Id+1;j<Cells&&Taken<Count;++j) if(Expose(j)) ++Taken;
            }
            Gear.Credits+=(Taken+1)/2;
            Gear.Shipped+=Taken;
        }
    }
    if (!Crew||!Remaining) AutoTargets.Reset();
    if(!Crew) AutoTime=0;
    FinishParts();
}
}
