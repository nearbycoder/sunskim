#pragma once
#include "CoreMinimal.h"
#include "CampaignData.h"
#include "CampaignPaint.h"
#include "RigData.h"
#include "Async/Future.h"

// All distances in the simulation are centimetres. CampaignData uses metres.
namespace Sun
{
constexpr int Side=Campaign::Side, Area=Side*Side, Sectors=6, Cells=Area*Sectors;
constexpr double Radius=Campaign::RadiusCm;
constexpr int MaxBeacons=Campaign::MaxRelays, RelicCount=Campaign::CoreCount;
constexpr int ShopItems=Campaign::TrackCount, CrewLimit=16, SitesPerSector=12, SiteCount=Sectors*SitesPerSector;
constexpr int Tiles=5, TileSize=Side/Tiles, MasksPerFace=Tiles*Tiles, MaskCount=MasksPerFace*Sectors;
constexpr int Bin=16, RowBins=Side/Bin, Section=10, RowSections=RowBins/Section;
constexpr int BinsPerFace=RowBins*RowBins, SectionsPerFace=RowSections*RowSections;
constexpr int SurfaceBytes=Cells/8;
constexpr int MaxFreight=Campaign::MaxBelts*4;
constexpr double HalfPi=1.5707963267948966;
static_assert(Side%Bin==0 && RowBins%Section==0 && Side%Tiles==0 && RelicCount==SiteCount);

inline double Ease(double Rate,double Dt) { return 1.-FMath::Exp(-Rate*Dt); }
inline FVector Reject(const FVector& V,const FVector& N) { return V-N*(V|N); }
inline FQuat Basis(const FVector& F,const FVector& Up) { return FRotationMatrix::MakeFromZX(Up,F).ToQuat(); }
inline FVector Landing(double X,double Y) { return FVector(X,Y,Radius).GetSafeNormal(); }
inline double Distance(const FVector& A,const FVector& B) { return FMath::Acos(FMath::Clamp(A|B,-1.,1.))*Radius; }
inline FVector Offset(const FVector& Up,const FVector& Tangent) { return (Up+Tangent/Radius).GetSafeNormal(); }
inline FVector ForwardAt(const FVector& Up)
{
    return Reject(FMath::Abs(Up.X)>.94?FVector::RightVector:FVector::ForwardVector,Up).GetSafeNormal();
}
inline int RegionFor(int Index) { return (Index/(Side*Bin))*RowBins+(Index%Side)/Bin; }
inline int RegionStart(int Bucket) { return (Bucket/RowBins)*Bin*Side+(Bucket%RowBins)*Bin; }
inline int SiteFor(int Face,int BX,int BY) { return Face*SitesPerSector+(BY*3/RowBins)*4+BX*4/RowBins; }

const TCHAR* SectorName(int Region);
const TCHAR* ToolName(int Tool);
const TCHAR* VehicleName(int Vehicle);
FString SiteName(int Site);
FString Digits(int Credits);
FString ProgressPercent(int Cleared,int Total);
FVector FaceDir(int Face,double U,double V);
int FaceAt(const FVector& P);
FVector2D UV(int Face,const FVector& Dir);
double Elevation(const FVector& Dir);
inline FVector Ground(const FVector& Dir,double OffsetZ=0.) { return Dir*(Radius+Elevation(Dir)+OffsetZ); }
FVector Slope(const FVector& Dir);

// A single tangent lookup replaces 223 MB of duplicated chart coordinates.
// Coordinates on neighbouring faces differ only by rotation and reflection.
struct FSampleGrid
{
    TArray<float> Tangents;
    void Init();
    FORCEINLINE FVector3f At(int F,int X,int Y) const
    {
        const float A=Tangents[X],B=Tangents[Y];
        const float S=1.f/FMath::Sqrt(1.f+A*A+B*B);
        const float U=A*S,V=B*S;
        switch(F)
        {
            case 0:return {U,V,S};
            case 1:return {S,U,V};
            case 2:return {-U,S,V};
            case 3:return {-S,-U,V};
            case 4:return {U,-S,V};
            default:return {U,-V,-S};
        }
    }
    FORCEINLINE FVector3f operator[](int Id) const { return At(Id/Area,Id%Side,(Id%Area)/Side); }
};
struct FPlace
{
    FVector N;
    float Radius;
    float Height;
    float Overhang=0;
    float Clearance() const {return Radius+Overhang;}
};
struct FSite
{
    FString Mesh;
    FVector Up;
    FVector Front;
    float Scale=1;
    float Lift=0;
};
struct FPatch
{
    bool bDirty=true;
    int X0=0,Y0=0,X1=TileSize-1,Y1=TileSize-1;
    void Touch(int X,int Y)
    {
        if(!bDirty) {X0=X1=X;Y0=Y1=Y;bDirty=true;return;}
        X0=FMath::Min(X0,X);X1=FMath::Max(X1,X);
        Y0=FMath::Min(Y0,Y);Y1=FMath::Max(Y1,Y);
    }
};
struct FLevel
{
    int Left=0,MaxCount=0;
    FPatch Dirty[MasksPerFace];
    void Touch(int Id)
    {
        const int X=Id%Side,Y=(Id%Area)/Side;
        Dirty[(Y/TileSize)*Tiles+X/TileSize].Touch(X%TileSize,Y%TileSize);
    }
};
struct FRegion
{
    FVector3f Axis=FVector3f::ZeroVector;
    float Reach=0;
    int Left=0,Initial=0;
    int Parent=0,Site=0;
};
struct FWorksite
{
    FVector N=FVector::UpVector;
    int Left=0,MaxCount=0;
};
struct FEquipment
{
    int Grade=0;
    int R[ShopItems]={};
    int Credits=0,Trips=0,Shipped=0,Claimed=0;
    uint32 Cores[3]={};
    bool bAuto=false;

    bool HasTool(int Tool) const { return Tool>=0&&Tool<ToolCount&&Grade>=Campaign::ToolGrade[Tool]; }
    bool HasRig(int V) const { return V>=0&&V<=VehicleCount&&Grade>=Campaign::VehicleGrade[V]; }
    bool Found(int Index) const { return Index>=0&&Index<RelicCount&&((Cores[Index/32]>>(Index%32))&1u)!=0; }
    int Capacity(int V=0) const { return Campaign::Capacity(Grade,R,V); }
    double Reach(int Tool,int V) const { return Campaign::Reach(Grade,Tool,V)*100.; }
    double BrushRadius(int Tool,int V) const { return Campaign::Width(Grade,R,Tool,V)*100.; }
    double Rate(int Total,int Tool,int V) const { return Campaign::Rate(Total,Grade)*Campaign::Efficiency(Grade,R,Tool,V); }
    double ScanTime() const { return Campaign::ScanTime(Grade,R); }
    int Relics() const;
    int Purchased() const;
    int NextTool(int Tool,int Direction) const;
    FString NextGoal() const;
    void Serialize(FArchive& Ar);
    bool Valid() const;
};

// Preview a single workshop purchase. The host verifies the paid rank and
// quantity against the authoritative equipment before committing any debit.
struct FTuningPlan
{
    int Levels[ShopItems]={};
    int Priority=0,Paid=0,Count=0,Cost=0;
    int Order() const;
};

struct FGoal
{
    int Start=0,Target=0;
    const TCHAR* Name=TEXT("");
    int Left(int Cleaned) const {return FMath::Max(0,Target-Cleaned);}
    float Progress(int Cleaned) const {return Target>Start?FMath::Clamp(float(Cleaned-Start)/(Target-Start),0.f,1.f):1.f;}
};

struct FDrive
{
    FVector2D Move=FVector2D::ZeroVector; // right, forward
    FVector2D Look=FVector2D::ZeroVector; // degrees this frame
    bool bJump=false,bJet=false,bRun=false,bFire=false;
};
struct FPilot
{
    FVector Up=FVector::UpVector,Front=FVector::ForwardVector,Velocity=FVector::ZeroVector;
    FVector LastFoot=FVector::ZeroVector;
    TArray<FVector> ScoutTargets;
    float Pitch=-9.f,Lift=0,Vertical=0,Jet=1,GroundGrace=0,JumpGrace=0,Lean=0,LandKick=0;
    float JetCooldown=0,DeckRise=0;
    double Work=0,Travel=0,WheelTravel=0;
    int Load=0,Tool=0,Vehicle=0;
    uint8 Finish=0; // Personal preference, never part of the host save.
    bool bWorking=false,bFiring=false,bBoost=false,bJetting=false;
    FVector Origin=FVector::UpVector,Destination=FVector::UpVector,DockFacing=FVector::ForwardVector;
    float Flight=0,Duration=0,StartLift=0;
    FVector DepartureFacing=FVector::ForwardVector;
    bool bCanResume=false;
    bool Returning() const { return Duration>0; }
    double MaxLift() const { return Hovercraft(Vehicle)?960.:Vehicle?285.:225.+Tool*97.; }
    FVector Right() const { return Up^Front; }
    FVector Point() const { return Ground(Up,Lift+DeckRise); }
    FVector Aim() const { return Front*FMath::Cos(FMath::DegreesToRadians(Pitch))+Up*FMath::Sin(FMath::DegreesToRadians(Pitch)); }
    void CloseIntake() { bWorking=bFiring=false;Work=0; }
    void Warp(const FVector& N,const FVector& Forward);
    void FlyTo(FVector N,FVector Forward,float Seconds);
    void AdvanceFlight(float Dt);
    void Serialize(FArchive& Ar);
    bool Valid() const;
};

// Routes only point to a depot or an older intake. A line can never form a cycle.
// Deck is the terrain-conforming centreline, including the discharge chute.
struct FBelt
{
    FVector Intake=FVector::UpVector,Outlet=FVector::UpVector;
    int Next=INDEX_NONE,Depot=0;
    FVector Axis=FVector::UpVector,Inward=FVector::ForwardVector,Outward=-FVector::ForwardVector;
    TArray<FVector> Deck;
    TArray<double> Stops;
    double Length() const { return Stops.IsEmpty()?0.:Stops.Last(); }
    void Layout();
    FTransform Cargo(double Along) const;
    void Serialize(FArchive& Ar);
};
struct FLoad
{
    int Line=0,Amount=0;
    double Along=0;
    void Serialize(FArchive& Ar) {Ar<<Line<<Amount<<Along;}
};
struct FOrbit
{
    FEquipment Gear;
    FSampleGrid Centers;
    TArray<FRegion> Regions,Sections;
    TArray<uint8> CellsLeft; // 0 exposed glass, 1 loess, 2 permanently bare bedrock
    TArray<uint8> Seed,Cleared;
    TArray<FPlace> Blocks,Outcrops;
    TArray<TArray<int>> Obstacles;
    TArray<FSite> Structures;
    TArray<FVector> Depots,Lost;
    TArray<int32> Changes;
    TArray<FBelt> Lines;
    TArray<FLoad> Freight;
    FWorksite Sites[SiteCount];
    FLevel Parts[Sectors];
    double Elapsed=0,ActiveSeconds=0,CrewFraction=0;
    int FirstPilot=0;
    int Total=0,Remaining=0,LastShipment=0,LaunchCount=0,LatestBonus=0,LatestSector=-1;
    int Event=0,LayoutVersion=0,Polished=0;
    int FixedBlocks=0;
    bool bFinishedBatch=false;
    FVector LaunchAt=FVector::UpVector;
    static FVector Garden(int Sector)
    {
        FVector A=FaceDir(Sector,.5,.5),B=ForwardAt(A);
        return Offset(A,B*1680.-(A^B)*650.);
    }
    static FVector Home() { return Landing(1010,-480); }
    static FVector Pad() { return Landing(1130,142); }
    static FVector Buggy() { return Landing(590,600); }
    static FVector Hover() { return Landing(-545,755); }
    static FPlace Parked(int V);
    void Init();
    void RestoreSurface();
    void BakeSites();
    void ResetShift();
    void AddBlock(FPlace Block);
    void RebuildBlocks();
    TConstArrayView<int> NearbyBlocks(const FVector& At) const;
    void Update(float Dt);
    void Move(FPilot& Pilot,const FDrive& Input,float Dt) const;
    FVector Target(const FPilot& Pilot) const;
    bool CanWork(const FPilot& Pilot) const;
    void Work(FPilot& Pilot,float Dt);
    void WorkCrew(TConstArrayView<FPilot*> Pilots,float Dt);
    int Extract(FPilot& Pilot,int Budget);
    int Nearest(const FVector& From,int RestrictFace=-1,int RestrictSite=-1) const;
    int SiteAt(const FVector& From) const;
    FVector Arrival(int Site,FVector& Forward) const;
    int NearestRelic(const FVector& From,double MaxDist) const;
    FVector ClosestDepot(const FVector& From,double& Dist) const;
    bool Return(FPilot& Pilot) const;
    bool CanSell(const FPilot& Who) const;
    bool CanDeploy(const FPilot& Who,FVector& N) const;
    bool Deploy(const FPilot& Who);
    float DeckHeight(const FVector& N,int Vehicle) const;
    bool PlanLine(const FPilot& Who,FBelt& Result,FString& Reason) const;
    bool AddLine(const FPilot& Who,FString& Reason);
    int NearestIntake(const FPilot& Who,double* Dist=nullptr) const;
    int InTransit(int Line=INDEX_NONE) const;
    int LoadBelt(FPilot& Who,int Line);
    void AdvanceFreight(double Dt,bool Authoritative);
    double TransitTime(int Line,double Along=0) const;
    int Kits(bool Belt) const;
    int Sell(FPilot& Who,bool Remote=false);
    void Credit(int Amount,int Depot,bool Remote);
    bool Recover(const FPilot& Who);
    int Brush(const FVector& Dir,double R,int Limit,bool bRecord=true);
    bool Expose(int Id,bool bRecord=true);
    void FinishParts();
    void SweepRemnants();
    int Cleaned() const {return Total-Remaining;}
    int PaintProgress(int Index) const;
    uint8 AvailablePaint(int Index) const;
    bool RemoteReady() const {return Total>0 && Campaign::Remote(Total,Cleaned());}
    int Available() const {return Campaign::RanksFor(Total,Cleaned())-Gear.Purchased();}
    int Price() const;
    FTuningPlan Quote(int Priority,int Limit=Campaign::Ranks) const;
    int Fit(int Order);
    FGoal NextGoal() const;
    int FirstRankLeft() const;
    int Buy(int Track,int Limit=1);
    float Progress(int Part=-1) const;
    float SiteProgress(int Site) const;
    TFuture<bool> SaveAsync(const FPilot& Who,const FString& Slot) const;
    bool Save(const FPilot& Who,const FString& Slot) const;
    bool Load(FPilot& Who,const FString& Slot);
    void Pack(TArray<uint8>& Bytes) const;
    bool Unpack(const TArray<uint8>& Bytes);
};
}
