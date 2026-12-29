#pragma once
#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "SunGame.h"
#include "ProceduralMeshComponent.h"
#include "SunStage.generated.h"

class UMaterialInstanceDynamic;

struct FSunGeo
{
    TArray<FVector> Points;
    TArray<FVector> Normals;
    TArray<FColor> Colors;
    TArray<FVector2D> UV;
    TArray<int32> Indices;
    TArray<FProcMeshTangent> Tangents;
    void Add(FVector P, FVector N, FColor C, FVector2D Coord=FVector2D::ZeroVector);
    void Tri(int A, int B, int C);
    void Quad(int A,int B,int C,int D);
    void Facet(FVector A,FVector B,FVector C,FColor Col);
    void Tube(const FVector& A,const FVector& B,double R0,double R1,const FColor& Col,int Sides=10,bool bCap=true);
    void Gem(const FVector& P,const FVector& Up,double W,double H,const FColor& Col);
    void Ring(const FVector& Origin,const FVector& Up,float R,float Thickness,FColor Color,int Seg=48);
    void Clear();
    bool Load(const FString& Name);
    void Build(UProceduralMeshComponent* Mesh,bool Update=false,int Finish=0) const;
};
struct FDustMote
{
    FVector P=FVector::ZeroVector;
    FVector V=FVector::ZeroVector;
    FColor Color=FColor::White;
    float Life=0,MaxLife=0,Size=0;
    bool bGlow=false;
};
struct FSuspension
{
    FVector Normal=FVector::UpVector,Up=FVector::UpVector;
    double Rise=0.;
    int Rig=0;
};
struct FRemoteRig
{
    int Id=0;
    Sun::FPilot Pilot;
    double Last=0;
};

UCLASS()
class ASunStage : public AActor
{
    GENERATED_BODY()
public:
    ASunStage();
    virtual void CalcCamera(float DeltaTime, FMinimalViewInfo& Out) override;
    void Setup(ASunPlayer* OwnerPC);
    void Advance(float Dt);
    void UpdateCamera(float Dt);
    void MakeWorld();
    void MakeTerrain(int Face);
    void MakeSky();
    void MakeRocks();
    void CreateGardens();
    void AnimateGardens(float Dt);
    void AnimateCircuit();
    void Upload(int Face,int Tile,bool First=false);
    void SpawnProps();
    void AnimateProps(float Dt);
    void AnimatePilot(const Sun::FPilot& P,int Serial,bool bLocal,float Dt);
    void AnimateVehicle(int Id,FTransform Base,const FString& Prefix,double Travel,float Drive,bool bMoving,bool bSweep=false);
    void AnimateFreight();
    TArray<FTransform> Decks,Hoppers;
    TArray<FVector> ScoutOrbit;
    int LastLayout=-1;
    void AnimateFX(float Dt);
    void Emit(FVector P,FVector V,float Size,float Seconds,FColor C,bool Glow=false);
    UProceduralMeshComponent* NewPart(UMaterialInterface* Material, bool bCasts=true);
    UProceduralMeshComponent* Part(const FString& Name,const FString& Asset,bool bCast=true);
    void Place(const FString& Name,const FString& Asset,const FTransform& Pose,bool bCast=true);
    void Place(const FString& Name,const FString& Asset,const FTransform& Pose,const FVector& Pivot,bool bCast=true);
    void Conceal(const FString& Prefix);
    void Reveal(UProceduralMeshComponent* Mesh,const FTransform& T);
    FTransform Socket(FVector N,FVector Front,double Lift=0.,float Scale=1.f,bool bSlope=false) const;
    UPROPERTY() TObjectPtr<ASunPlayer> PC;
    UPROPERTY() TObjectPtr<UMaterialInterface> Coat;
    UPROPERTY() TObjectPtr<UMaterialInterface> Terrain;
    UPROPERTY() TObjectPtr<UMaterialInterface> Emission;
    UPROPERTY() TObjectPtr<UMaterialInterface> Stars;
    UPROPERTY() TArray<TObjectPtr<UMaterialInstanceDynamic>> Surfaces;
    UPROPERTY() TArray<TObjectPtr<UTexture2D>> Masks;
    UPROPERTY() TMap<FString,TObjectPtr<UProceduralMeshComponent>> Parts;
    UPROPERTY() TObjectPtr<UProceduralMeshComponent> Sky;
    UPROPERTY() TObjectPtr<UProceduralMeshComponent> Effects;
    UPROPERTY() TObjectPtr<UProceduralMeshComponent> Traces;
    UPROPERTY() TObjectPtr<UProceduralMeshComponent> Arches[4];
    TMap<FString,TSharedPtr<FSunGeo>> Library;
    uint8 ActiveFinish=0;
    TMap<FString,uint8> PartFinishes;
    TMap<int,FRemoteRig> Others;
    TMap<int,FSuspension> Mounts;
    FTransform RidePose(const Sun::FPilot& P,int Serial,float Dt);
    TSet<UProceduralMeshComponent*> VisibleNow;
    TSet<UProceduralMeshComponent*> VisibleLast;
    FMinimalViewInfo View;
    FQuat SmoothRot=FQuat::Identity;
    FVector ViewFront=FVector::ForwardVector;
    FVector ViewRight=FVector::RightVector;
    FVector ViewUp=FVector::UpVector;
    FVector MapNormal=FVector::UpVector;
    FVector ToolTip=FVector::ZeroVector;
    FVector SpinPivot=FVector::ZeroVector;
    FTransform CourierPose;
    TArray<FVector2f> LiftPath; // centimetres along +Z, yaw in radians. Bloodshot at 60 Hz.
    FTransform GardenMounts[Sun::Sectors];
    float RotorAngles[Sun::Sectors]={};
    TArray<FDustMote> Motes;
    FRandomStream Noise{52141};
    FSunGeo DustGeo,LightGeo;
    double Time=0;
    float ToolBlend=0,Sway=0,Spin=0,Foot=0,Carry=0,LaunchTime=30,MotionFov=90,SmoothHeight=0,PreviousScan=-1;
    TMap<FString,double> RotorPhase,DiscPhase;
    float RigStep=0;
    double ArmFraction=1.0,HighCamMix=0.;
    int LastShip=0,CountSites=0;
#if !UE_BUILD_SHIPPING
    // Offscreen Development captures use the live moon, props and animated
    // explorer. Key art can freeze a stride and a burst of intake dust.
    TOptional<Sun::FPilot> PhotoPose;
    FTransform PhotoLens;
    float PhotoFov=0;
    TMap<int,FTransform> PhotoFleet;
#endif
    bool bMap=false,bPreviousTitle=true;
    EScreen PreviousScreen=EScreen::Title;
};
