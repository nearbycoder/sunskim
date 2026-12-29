#include "Orbit.h"
#include <algorithm>

namespace Sun
{
namespace
{
struct FSampleHit
{
    int Id;
    float Distance2;
    bool operator<(const FSampleHit& Other) const
    {
        return Distance2==Other.Distance2?Id<Other.Id:Distance2<Other.Distance2;
    }
};

// Project a small spherical cap into all the charts it intersects. The
// angular derivative is bounded by 1.36 chart widths per unit chord here.
template<typename Visitor>
void VisitCap(const FVector& Centre,double Size,const Visitor& Visit)
{
    const int Reach=FMath::CeilToInt(1.36*Side*Size/Radius)+2;
    for(int F=0;F<Sectors;++F)
    {
        if((FaceDir(F,.5,.5)|Centre)<.44) continue;
        auto C=UV(F,Centre)*Side;
        const int X0=FMath::Max(0,int(C.X)-Reach),X1=FMath::Min(Side-1,int(C.X)+Reach);
        const int Y0=FMath::Max(0,int(C.Y)-Reach),Y1=FMath::Min(Side-1,int(C.Y)+Reach);
        if(X0<=X1&&Y0<=Y1) Visit(F,X0,X1,Y0,Y1);
    }
}
}
void FSampleGrid::Init()
{
    Tangents.SetNumUninitialized(Side);
    for(int I=0;I<Side;++I) Tangents[I]=float(FMath::Tan(HalfPi*((I+.5)/Side-.5)));
}
void FOrbit::Init()
{
    Centers.Init();
    BakeSites();
    Seed.Init(1,Cells);
    // Mark just the projected footprints, including obstructions crossing
    // a chart seam. No startup scan of every sample against every object.
    const auto Reserve=[&](const FVector& N,double Width,uint8 Kind)
    {
        const double Limit=FMath::Square(Width/Radius);
        VisitCap(N,Width,[&](int F,int X0,int X1,int Y0,int Y1)
        {
            for(int Y=Y0;Y<=Y1;++Y)
            for(int X=X0;X<=X1;++X)
            {
                if((FVector(Centers.At(F,X,Y))-N).SizeSquared()<Limit) Seed[F*Area+Y*Side+X]=Kind;
            }
        });
    };
    for(int I=0;I<FixedBlocks-Outcrops.Num();++I) Reserve(Blocks[I].N,Blocks[I].Radius+57.,0);
    for(const auto& Rock:Outcrops) Reserve(Rock.N,Rock.Radius*1.13+34.,2);
    for(int V=1;V<=VehicleCount;++V) Reserve(Parked(V).N,Parked(V).Radius+23.,0);

    Regions.Reset();Regions.SetNum(Sectors*BinsPerFace);
    Sections.Reset();Sections.SetNum(Sectors*SectionsPerFace);
    constexpr double GroupSpan=Section*Bin/double(Side);
    for(int Id=0;Id<Sections.Num();++Id)
    {
        const int F=Id/SectionsPerFace;
        auto& Group=Sections[Id];
        Group.Axis=FVector3f(FaceDir(F,(Id%RowSections+.5)*GroupSpan,((Id/RowSections)%RowSections+.5)*GroupSpan));
    }
    // A chart tangent has speed <= pi/2 over [0,1]. Summing the horizontal
    // and vertical half widths gives a conservative bound even at a corner.
    constexpr float Reach=float(HalfPi*Bin/Side+.00001);
    for(int I=0;I<Regions.Num();++I)
    {
        const int F=I/BinsPerFace,BX=I%RowBins,BY=I/RowBins%RowBins;
        auto& B=Regions[I];
        B.Parent=F*SectionsPerFace+(BY/Section)*RowSections+BX/Section;
        B.Site=SiteFor(F,BX,BY);
        B.Axis=FVector3f(FaceDir(F,(BX+.5)*Bin/Side,(BY+.5)*Bin/Side));
        B.Reach=Reach;
        const int Start=RegionStart(I);
        for(int Y=0;Y<Bin;++Y)
        for(int X=0;X<Bin;++X) B.Initial+=int(Seed[Start+Y*Side+X]==1);
        auto& Group=Sections[B.Parent];
        Group.Reach=FMath::Max(Group.Reach,(B.Axis-Group.Axis).Size()+B.Reach+.00001f);
        Group.Initial+=B.Initial;
    }
    RestoreSurface();
}
void FOrbit::RestoreSurface()
{
    CellsLeft=Seed;
    Cleared.Init(0,SurfaceBytes);
    Total=0;
    for(auto& Group:Sections) Group.Left=Group.Initial;
    for(auto& Site:Sites) Site.Left=Site.MaxCount=0;
    for(auto& Part:Parts) Part=FLevel{};
    for(auto& B:Regions)
    {
        B.Left=B.Initial;
        Sites[B.Site].Left+=B.Left;
        Parts[B.Site/SitesPerSector].Left+=B.Left;
        Total+=B.Left;
    }
    for(auto& Site:Sites) Site.MaxCount=Site.Left;
    for(auto& Part:Parts) Part.MaxCount=Part.Left;
    Remaining=Total;
    Polished=0;bFinishedBatch=false;
    Changes.Reset();
}
void FOrbit::ResetShift()
{
    Gear=FEquipment{};
    Elapsed=ActiveSeconds=CrewFraction=0;FirstPilot=0;
    LastShipment=LaunchCount=LatestBonus=Event=0;
    LaunchAt=Pad();LatestSector=-1;
    Depots.SetNum(Sectors);
    Freight.Reset();Lines.Reset();++LayoutVersion;
    RebuildBlocks();
    RestoreSurface();
}
float FOrbit::Progress(int Part) const
{
    const int All=Part>=0?Parts[Part].MaxCount:Total;
    const int Rest=Part>=0?Parts[Part].Left:Remaining;
    return All>0?float(double(All-Rest)/All):0.f;
}
float FOrbit::SiteProgress(int Site) const
{
    return Sites[Site].MaxCount>0?float(1.-double(Sites[Site].Left)/Sites[Site].MaxCount):0.f;
}
bool FOrbit::Expose(int Id,bool bRecord)
{
    if(!CellsLeft.IsValidIndex(Id)||CellsLeft[Id]!=1) return false;
    CellsLeft[Id]=0;
    Cleared[Id>>3]|=uint8(1u<<(Id&7));
    --Remaining;
    auto& B=Regions[RegionFor(Id)];
    --B.Left;--Sections[B.Parent].Left;--Sites[B.Site].Left;
    FLevel& L=Parts[Id/Area];
    --L.Left;L.Touch(Id);
    if(bRecord) Changes.Add(Id);
    return true;
}
int FOrbit::Brush(const FVector& Dir,double R,int Limit,bool bRecord)
{
    if(Limit<=0||R<=0||Remaining==0) return 0;
    const float Cap=float(R/Radius),Cap2=Cap*Cap;
    const FVector3f Centre(Dir);
    TArray<FSampleHit,TInlineAllocator<96>> Bins;
    VisitCap(Dir,R,[&](int F,int X0,int X1,int Y0,int Y1)
    {
        if(!Parts[F].Left) return;
        for(int BY=Y0/Bin;BY<=Y1/Bin;++BY)
        for(int BX=X0/Bin;BX<=X1/Bin;++BX)
        {
            const int Id=F*BinsPerFace+BY*RowBins+BX;
            const auto& B=Regions[Id];
            if(!B.Left) continue;
            float D=(B.Axis-Centre).SizeSquared();
            if(D<FMath::Square(Cap+B.Reach)) Bins.Add({Id,D});
        }
    });
    if(Bins.IsEmpty()) return 0;
    Bins.Sort();
    // Visit nearby occupied bins first. The nearest N samples leave a
    // continuous track, even with a broad late-game brush at high refresh.
    TArray<FSampleHit,TInlineAllocator<512>> Hits;
    float Bound=Cap2;
    for(const auto& Candidate:Bins)
    {
        const auto& B=Regions[Candidate.Id];
        if(Candidate.Distance2>FMath::Square(FMath::Sqrt(Bound)+B.Reach)) break;
        const int Base=RegionStart(Candidate.Id),F=Base/Area;
        const int X0=Base%Side,Y0=(Base%Area)/Side;
        for(int Y=0;Y<Bin;++Y)
        for(int X=0;X<Bin;++X)
        {
            const int Id=Base+Y*Side+X;
            if(CellsLeft[Id]!=1) continue;
            float D=(Centers.At(F,X+X0,Y+Y0)-Centre).SizeSquared();
            if(D<Bound||(D==Bound&&D<Cap2)) Hits.Add({Id,D});
        }
        if(Hits.Num()>=Limit)
        {
            std::nth_element(Hits.GetData(),Hits.GetData()+Limit-1,Hits.GetData()+Hits.Num());
            Bound=Hits[Limit-1].Distance2;
            Hits.SetNum(Limit,EAllowShrinking::No);
        }
    }
    for(const auto& H:Hits) Expose(H.Id,bRecord);
    return Hits.Num();
}

int FOrbit::Nearest(const FVector& From,int RestrictFace,int RestrictSite) const
{
    if(!Remaining||RestrictFace>=Sectors||RestrictSite>=SiteCount) return INDEX_NONE;
    if(RestrictSite>=0) RestrictFace=RestrictSite/SitesPerSector;
    if(RestrictFace>=0&&!Parts[RestrictFace].Left) return INDEX_NONE;
    if(RestrictSite>=0&&!Sites[RestrictSite].Left) return INDEX_NONE;
    const FVector3f Centre(From);
    const int First=RestrictFace<0?0:RestrictFace*SectionsPerFace;
    const int End=RestrictFace<0?Sections.Num():First+SectionsPerFace;
    int Closest=INDEX_NONE,Index=INDEX_NONE;
    float Min=5.f,Best=5.f;
    for(int I=First;I<End;++I)
    {
        const auto& Group=Sections[I];
        if(!Group.Left) continue;
        const float D=(Group.Axis-Centre).SizeSquared();
        if(D<Min) {Min=D;Closest=I;}
    }
    if(Closest<0) return INDEX_NONE;
    const auto Search=[&](int Group)
    {
        const int Base=(Group/RowSections)*Section*RowBins+(Group%RowSections)*Section;
        const int F=Group/SectionsPerFace;
        float Bound=FMath::Sqrt(Best);
        for(int Y=0;Y<Section;++Y)
        for(int X=0;X<Section;++X)
        {
            const int BinId=Base+Y*RowBins+X;
            const auto& B=Regions[BinId];
            if(!B.Left||(RestrictSite>=0&&B.Site!=RestrictSite)||(B.Axis-Centre).SizeSquared()>FMath::Square(Bound+B.Reach)) continue;
            const int Start=RegionStart(BinId),X0=Start%Side,Y0=(Start%Area)/Side;
            for(int Row=0;Row<Bin;++Row)
            for(int Col=0;Col<Bin;++Col)
            {
                const int Id=Start+Row*Side+Col;
                if(CellsLeft[Id]!=1) continue;
                float D=(Centers.At(F,X0+Col,Y0+Row)-Centre).SizeSquared();
                if(D<Best||(D==Best&&Id<Index)) {Best=D;Index=Id;}
            }
            Bound=FMath::Sqrt(Best);
        }
    };
    Search(Closest);
    float Bound=FMath::Sqrt(Best);
    for(int I=First;I<End;++I)
    {
        const auto& Group=Sections[I];
        if(!Group.Left||I==Closest||(Group.Axis-Centre).SizeSquared()>FMath::Square(Bound+Group.Reach)) continue;
        Search(I);Bound=FMath::Sqrt(Best);
    }
    return Index;
}
void FOrbit::SweepRemnants()
{
    if(!Remaining) return;
    Polished=Remaining;
    // Only occupied bins can contain stragglers. The network sends a single
    // completion marker after the last real strokes, never 180,000 RPC ids.
    for(int I=0;I<Regions.Num();++I)
    {
        if(!Regions[I].Left) continue;
        const int Base=RegionStart(I);
        for(int Y=0;Y<Bin;++Y)
        for(int X=0;X<Bin;++X) Expose(Base+Y*Side+X,false);
    }
    bFinishedBatch=true;
}
}
