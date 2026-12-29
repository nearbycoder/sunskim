#pragma once
#include "CoreMinimal.h"

// All distances are centimetres. Up is the unit vector from the centre of the moon.
namespace Sun
{
constexpr int Side = 320;
constexpr int Area = Side * Side;
constexpr int Sectors = 6;
constexpr int Cells = Area * Sectors;
constexpr double Radius = 5400.0;
constexpr int MaxBeacons = 12;
constexpr int RelicCount = 12;
constexpr int ShopItems = 8;
constexpr int CrewLimit = 16;
constexpr double HalfPi = 1.5707963267948966;

inline double Ease(double Rate, double Dt) { return 1. - FMath::Exp(-Rate * Dt); }
inline FVector Reject(const FVector& V, const FVector& N) { return V - N * (V | N); }
inline FQuat Basis(const FVector& F, const FVector& Up) { return FRotationMatrix::MakeFromZX(Up, F).ToQuat(); }
inline FVector Landing(double X, double Y) { return FVector(X,Y,Radius).GetSafeNormal(); }
inline double Distance(const FVector& A, const FVector& B) { return FMath::Acos(FMath::Clamp(A|B,-1.,1.))*Radius; }
inline FVector Offset(const FVector& Up, const FVector& Tangent) { return (Up + Tangent / Radius).GetSafeNormal(); }
inline FVector ForwardAt(const FVector& Up)
{
    return Reject(FMath::Abs(Up.X) > .94 ? FVector::RightVector : FVector::ForwardVector,Up).GetSafeNormal();
}
const TCHAR* SectorName(int Region);
const TCHAR* ToolName(int Tool);
const TCHAR* VehicleName(int Vehicle);
FString Digits(int Credits);
FVector FaceDir(int Face, double U, double V);
int FaceAt(const FVector& P);
FVector2D UV(int Face, const FVector& Dir);
double Elevation(const FVector& Dir);
inline FVector Ground(const FVector& Dir, double OffsetZ=0.) { return Dir * (Radius + Elevation(Dir) + OffsetZ); }
FVector Slope(const FVector& Dir);

struct FPlace
{
    FVector N;
    float Radius;
    float Height;
};
struct FSite
{
    FString Mesh;
    FVector Up;
    FVector Front;
    float Scale=1;
    float Lift=0;
};
struct FLevel
{
    int Count=0;
    int Left=0;
    int MaxCount=0;
    bool bDirty=true;
    // The first upload (and each restore) covers this whole chart.
    int X0=0,Y0=0,X1=Side-1,Y1=Side-1;
    void Touch(int Index)
    {
        int X=Index%Side,Y=(Index%Area)/Side;
        if(!bDirty) {X0=X1=X;Y0=Y1=Y;bDirty=true;return;}
        X0=FMath::Min(X0,X);X1=FMath::Max(X1,X);
        Y0=FMath::Min(Y0,Y);Y1=FMath::Max(Y1,Y);
    }
};
constexpr int Bin=16;
constexpr int RowBins=Side/Bin;
static_assert(Side%Bin==0);
inline int RegionFor(int Index) { return (Index/(Side*Bin))*RowBins+(Index%Side)/Bin; }
struct FRegion
{
    FVector3f Axis=FVector3f::ZeroVector;
    float Reach=0;
    int Left=0;
};
struct FOffer
{
    FString Name;
    FString Info;
    FString Tag;
    int Price=0;
    bool bMax=false;
};
struct FEquipment
{
    int Tools=0;
    int Pack=0;
    int Width=0;
    int Jets=0;
    int BeaconKits=0;
    int Vehicles=0;
    int Drones=0;
    int Credits=0;
    int Trips=0;
    int Shipped=0;
    int Finds=0;
    int Claimed=0;

    int Capacity(int Vehicle=0) const;
    float Reach(int Tool, int Vehicle) const;
    float BrushRadius(int Tool,int Vehicle) const;
    float Rate(int Tool,int Vehicle) const;
    int Relics() const;
    FOffer Offer(int Index, int Placed) const;
    bool Buy(int Index, int Placed);
    FString NextGoal() const;
    void Serialize(FArchive& Ar);
    bool Valid() const;
};

struct FDrive
{
    FVector2D Move=FVector2D::ZeroVector;       // right, forward
    FVector2D Look=FVector2D::ZeroVector;       // degrees this frame
    bool bJump=false;
    bool bJet=false;
    bool bRun=false;
    bool bFire=false;
};

struct FPilot
{
    FVector Up=FVector::UpVector, Front=FVector::ForwardVector, Velocity=FVector::ZeroVector;
    FVector LastFoot=FVector::ZeroVector;
    float Pitch=-9.f, Lift=0, Vertical=0, Jet=1, Travel=0, GroundGrace=0, JumpGrace=0, Lean=0, LandKick=0;
    float Work=0, JetCooldown=0;
    int Load=0, Tool=0, Vehicle=0;
    bool bWorking=false, bFiring=false, bBoost=false, bJetting=false;
    FVector Right() const { return Up ^ Front; }
    FVector Point() const { return Ground(Up,Lift); }
    FVector Aim() const { return Front * FMath::Cos(FMath::DegreesToRadians(Pitch)) + Up * FMath::Sin(FMath::DegreesToRadians(Pitch)); }
    void Warp(const FVector& N, const FVector& Forward);
    void Serialize(FArchive& Ar);
    bool Valid() const;
};

struct FOrbit
{
    FEquipment Gear;
    TArray<FVector3f> Centers;
    TArray<FRegion> Regions;
    TArray<uint8> CellsLeft; // 0 is exposed glass, 1 is loess, 2 is permanently bare bedrock
    TArray<uint8> Seed;
    TArray<FPlace> Blocks;
    TArray<FPlace> Outcrops;
    TArray<FSite> Structures;
    TArray<FVector> Depots;
    TArray<FVector> Lost;
    TArray<int32> Changes;
    TArray<FVector> AutoTargets;
    double Elapsed=0;
    float AutoTime=0;
    int AutoNext=0;
    FLevel Parts[Sectors];
    int Total=0, Remaining=0, LastShipment=0, LaunchCount=0, LatestBonus=0, LatestSector=-1;
    int Event=0;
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
    static FPlace Parked(int Mode) {return Mode==1?FPlace{Buggy(),142,203}:FPlace{Hover(),209,196};}
    void Init();
    void RestoreSurface();
    void BakeSites();
    void Update(float Dt);
    void Move(FPilot& Pilot,const FDrive& Input,float Dt) const;
    FVector Target(const FPilot& Pilot) const;
    void Work(FPilot& Pilot,float Dt);
    int Nearest(const FVector& From, int RestrictFace=-1) const;
    int NearestRelic(const FVector& From, double MaxDist) const;
    FVector ClosestDepot(const FVector& From, double& Dist) const;
    bool CanSell(const FPilot& Who) const;
    bool CanDeploy(const FPilot& Who, FVector& N) const;
    bool Deploy(FPilot& Who);
    int Sell(FPilot& Who, bool Remote=false);
    bool Recover(const FPilot& Who);
    int Brush(const FVector& Dir, double R, int Limit, bool bRecord=true);
    bool Expose(int Id, bool bRecord=true);
    void FinishParts();
    float Progress(int Part=-1) const;
    bool Save(const FPilot& Who, const FString& Slot) const;
    bool Load(FPilot& Who, const FString& Slot);
    void Pack(TArray<uint8>& Bytes) const;
    bool Unpack(const TArray<uint8>& Bytes);
};
}
