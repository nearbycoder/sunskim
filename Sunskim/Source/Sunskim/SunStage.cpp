#include "SunStage.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "Components/DirectionalLightComponent.h"
#include "Components/SceneComponent.h"
#include "Engine/Texture2D.h"
#include "Engine/Scene.h"
#include "Camera/CameraTypes.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"

using namespace Sun;
ASunStage::ASunStage()
{
    PrimaryActorTick.bCanEverTick=false;
    SetRootComponent(CreateDefaultSubobject<USceneComponent>(TEXT("Centre")));
    SetActorEnableCollision(false);
}
void ASunStage::Setup(ASunPlayer* OwnerPC)
{
    PC=OwnerPC;
    Coat=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_Enamel.M_Enamel"));
    Terrain=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_Loess.M_Loess"));
    Emission=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_Phosphor.M_Phosphor"));
    Stars=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_DeepSpace.M_DeepSpace"));
    FPostProcessSettings& PP=View.PostProcessSettings;
    PP.bOverride_AutoExposureMethod=true;
    PP.AutoExposureMethod=AEM_Manual;
    PP.bOverride_AutoExposureApplyPhysicalCameraExposure=true;
    PP.AutoExposureApplyPhysicalCameraExposure=false;
    PP.bOverride_AutoExposureBias=true;
    PP.AutoExposureBias=.06f;
    PP.bOverride_BloomIntensity=true; PP.BloomIntensity=.27f;
    PP.bOverride_BloomThreshold=true; PP.BloomThreshold=1.25f;
    PP.bOverride_VignetteIntensity=true; PP.VignetteIntensity=.295f;
    PP.bOverride_AmbientOcclusionIntensity=true; PP.AmbientOcclusionIntensity=.93f;
    PP.bOverride_AmbientOcclusionRadius=true; PP.AmbientOcclusionRadius=85.f;
    PP.bOverride_MotionBlurAmount=true; PP.MotionBlurAmount=0.f;
    PP.bOverride_ColorSaturation=true; PP.ColorSaturation=FVector4(1.046,1.046,1.046,1.);
    View.PostProcessBlendWeight=1.f;
    View.bConstrainAspectRatio=false;
    View.FOV=90.f;
    auto Light=[this](FVector Toward, FLinearColor Tone,float Power,bool bShadows)
    {
        auto* Key=NewObject<UDirectionalLightComponent>(this);
        Key->SetupAttachment(RootComponent);
        Key->SetMobility(EComponentMobility::Movable);
        Key->SetWorldRotation((-Toward).Rotation());
        Key->SetIntensity(Power);
        Key->SetLightColor(Tone);
        Key->SetCastShadows(bShadows);
        Key->SetDynamicShadowDistanceMovableLight(8700.f);
        Key->SetDynamicShadowCascades(4);
        Key->SetShadowBias(.42f);
        Key->SetLightSourceAngle(1.1f);
        Key->RegisterComponent();
    };
    Light(FVector(-.19,-.81,.58),FLinearColor(1.f,.825f,.666f),5.15f,true);
    Light(FVector(.48,.52,-.72),FLinearColor(.36f,.54f,1.f),2.8f,false);
    MakeWorld();
    Advance(0.f);
}
void ASunStage::CalcCamera(float DeltaTime,FMinimalViewInfo& Out) { Out=View; }

void ASunStage::MakeSky()
{
    FSunGeo G;
    constexpr int W=256,H=128;
    for(int j=0;j<=H;++j)
    for(int i=0;i<=W;++i)
    {
        double L=(double(i)/W-.5)*UE_TWO_PI;
        double B=(.5-double(j)/H)*UE_PI;
        FVector D(FMath::Cos(L)*FMath::Cos(B),FMath::Sin(L)*FMath::Cos(B),FMath::Sin(B));
        G.Add(D*255000.,-D,FColor::White,FVector2D(double(i)/W,double(j)/H));
        if(i&&j)
        {
            int K=j*(W+1)+i;
            G.Quad(K-W-2,K-W-1,K,K-1);
        }
    }
    Sky=NewPart(Stars,false);
    G.Build(Sky);
}
void ASunStage::Upload(int Face,bool First)
{
    FOrbit& O=*PC->Orb;
    const FLevel& L=O.Parts[Face];
    const int X0=First?0:L.X0,Y0=First?0:L.Y0;
    const int W=First?Side:L.X1-X0+1,H=First?Side:L.Y1-Y0+1;
    auto* Bytes=static_cast<uint8*>(FMemory::Malloc(W*H*4));
    for(int y=0;y<H;++y)
    for(int x=0;x<W;++x)
    {
        const int j=y*W+x;
        const uint8 C=O.CellsLeft[Face*Area+(Y0+y)*Side+X0+x];
        Bytes[4*j]=C==2?255:0;
        Bytes[4*j+1]=0;
        Bytes[4*j+2]=C?255:0;
        Bytes[4*j+3]=255;
    }
    if(First)
    {
        auto* T=UTexture2D::CreateTransient(Side,Side,PF_B8G8R8A8,NAME_None,TConstArrayView64<uint8>(Bytes,Area*4));
        T->SRGB=false;
        T->Filter=TF_Bilinear;
        T->AddressX=T->AddressY=TA_Clamp;
        T->NeverStream=true;
        T->UpdateResource();
        Masks.Add(T);
        auto* MI=UMaterialInstanceDynamic::Create(Terrain,this);
        MI->SetTextureParameterValue(TEXT("AshMask"),T);
        Surfaces.Add(MI);
        FMemory::Free(Bytes);
    }
    else
    {
        auto* Rect=new FUpdateTextureRegion2D(X0,Y0,0,0,W,H);
        Masks[Face]->UpdateTextureRegions(0,1,Rect,W*4,4,Bytes,
            [](uint8* Data,const FUpdateTextureRegion2D* Region){FMemory::Free(Data);delete Region;});
    }
    O.Parts[Face].bDirty=false;
}
void ASunStage::MakeTerrain(int Face)
{
    Upload(Face,true);
    constexpr int R=160;
    FSunGeo G;
    G.Points.Reserve((R+1)*(R+1));
    for (int y=0;y<=R;++y)
    for (int x=0;x<=R;++x)
    {
        const double U=double(x)/R,V=double(y)/R;
        const FVector D=FaceDir(Face,U,V);
        double H=Elevation(D);
        FVector P=D*(Radius+H);
        const double Tone=FMath::PerlinNoise3D(D*6.3+FVector(10.74,3.35,2.26));
        // Smoothly mix the mineral colours around each pole, including across chart seams.
        const double Ochre=.5+.5*FMath::Clamp(D.X-.75*D.Y,-1.,1.);
        const double Ice=.5+.5*FMath::Clamp(-D.Z+.6*D.Y,-1.,1.);
        const double Vary=FMath::PerlinNoise3D(D*25.2);
        G.Add(P,D,FColor(uint8(FMath::Clamp(182.+H*.14+Vary*58.,48.,250.)),uint8(FMath::Clamp(128.+Tone*176.,4.,252.)),uint8(Ochre*255.),uint8(Ice*255.)),FVector2D(U,V));
        if(x&&y)
        {
            int I=y*(R+1)+x;
            G.Quad(I-R-2,I-R-1,I,I-1);
        }
    }
    for (int y=0;y<=R;++y)
    for (int x=0;x<=R;++x)
    {
        int I=y*(R+1)+x;
        FVector DX=G.Points[I+(x<R)]-G.Points[I-(x>0)];
        FVector DY=G.Points[I+(y<R)*(R+1)]-G.Points[I-(y>0)*(R+1)];
        G.Normals[I]=(DX^DY).GetSafeNormal();
        G.Tangents.Add(FProcMeshTangent(DX.GetSafeNormal(),false));
    }
    G.Build(NewPart(Surfaces[Face],true));
}
void ASunStage::MakeRocks()
{
    // Crop the ridge outcrops to little rafts, leaving every side of the sphere traversable.
    FRandomStream Rng(78547);
    FSunGeo Ridge;
    auto AddStone=[&](const FVector& P,double Size,double Height,FColor Low,FColor High)
    {
        FVector X=ForwardAt(P),Y=P^X;
        FVector B=Ground(P,-Size*.31);
        double Tilt=Rng.FRandRange(-.31f,.31f);
        FVector Apex=B+P*(Height*1.02)+X*Size*Tilt;
        int Sides=Rng.RandRange(5,8);
        FVector Lower[8],Upper[8];
        for(int t=0;t<Sides;++t)
        {
            float Angle=t*UE_TWO_PI/Sides;
            FVector Out=(X*FMath::Cos(Angle)+Y*FMath::Sin(Angle)*.76)*Rng.FRandRange(.79f,1.16f);
            Lower[t]=B+Out*Size;
            Upper[t]=B+Out*Size*Rng.FRandRange(.47f,.88f)+P*Height*Rng.FRandRange(.61f,.99f)+X*Size*Tilt;
        }
        for(int t=0;t<Sides;++t)
        {
            int q=(t+1)%Sides;
            Ridge.Facet(Lower[t],Lower[q],Upper[q],Low);
            Ridge.Facet(Lower[t],Upper[q],Upper[t],Low);
            Ridge.Facet(Upper[t],Upper[q],Apex,High);
        }
    };
    FOrbit& O=*PC->Orb;
    for(const auto& Rock:O.Outcrops)
    {
        int Tint=Rng.RandRange(0,25);
        const FColor Beds[]={FColor(79,70,104),FColor(101,53,51),FColor(52,73,104),FColor(60,57,111),FColor(106,62,83),FColor(47,73,90)};
        const FColor Tops[]={FColor(148,132,154),FColor(208,108,74),FColor(106,163,171),FColor(108,119,187),FColor(218,120,153),FColor(76,153,149)};
        const int Region=FaceAt(Rock.N);
        FColor Bed=Beds[Region],Top=Tops[Region];
        AddStone(Rock.N,Rock.Radius,Rock.Height,FColor(Bed.R+Tint,Bed.G+Tint,Bed.B+Tint,174),FColor(Top.R+Tint,Top.G+Tint,Top.B+Tint,162));
    }
    for(int j=0;j<2800;++j)
    {
        FVector P=Rng.VRand();
        if(P.Z>.967&&Rng.FRand()>.24f) continue;
        double Size=Rng.FRandRange(2.1f,15.7f);
        int T=Rng.RandRange(99,149);
        AddStone(P,Size,Size*.87,FColor(T,T-7,T+12,171),FColor(T+17,T+8,T+29,174));
    }
    Ridge.Build(NewPart(Coat));
}
void ASunStage::MakeWorld()
{
    MakeSky();
    MakeRocks();
    for(int f=0;f<Sectors;++f) MakeTerrain(f);
    Effects=NewPart(Coat,false);
    Traces=NewPart(Emission,false);
    SpawnProps();
    CreateGardens();
}
void ASunStage::SpawnProps()
{
    for(const FSite& S:PC->Orb->Structures)
    {
        auto* M=Part(FString::Printf(TEXT("station%d"),CountSites++),S.Mesh);
        M->SetWorldTransform(Socket(S.Up,S.Front,S.Lift,S.Scale,true));
    }
    // The GLB contributes the hull and its first transform. The SKA1 track
    // holds the authored launch, converted from metres to Unreal centimetres.
    TArray<uint8> Clip;
    const auto Path=FPaths::ProjectContentDir()/TEXT("MediaData/Courier.ska");
    if(FFileHelper::LoadFileToArray(Clip,*Path)&&Clip.Num()==812)
    {
        uint32 Header[3];
        FMemory::Memcpy(Header,Clip.GetData(),sizeof(Header));
        static_assert(sizeof(FVector2f)==8);
        if(Header[0]==0x31414B53u&&Header[1]==60&&Header[2]==100)
        {
            LiftPath.SetNumUninitialized(100);
            FMemory::Memcpy(LiftPath.GetData(),Clip.GetData()+12,800);
            for(auto& Key:LiftPath)
            {
                if(Key.ContainsNaN()||Key.X<0||Key.X>185||FMath::Abs(Key.Y)>1)
                {
                    LiftPath.Reset();break;
                }
            }
        }
    }
    if(LiftPath.Num()!=100) UE_LOG(LogTemp,Error,TEXT("Invalid Bloodshot motion track"));
    // Prepare the local tools while the world is loading. Switching kit then
    // changes visibility and transforms without reading and decoding geometry.
    Part(TEXT("pilot0/glove"),TEXT("Explorer/glove"),false)->SetVisibility(false);
    for(int Tool=0;Tool<4;++Tool)
    {
        for(bool First:{true,false})
        {
            FString Kit=FString::Printf(TEXT("Explorer/tool%d"),Tool);
            FString Key=FString::Printf(TEXT("pilot0/tool%d%s"),Tool,First?TEXT("hand"):TEXT("body"));
            Part(Key,Kit,!First)->SetVisibility(false);
            Part(Key+TEXT("head"),Kit+TEXT("spin"),!First)->SetVisibility(false);
        }
    }
    FSunGeo Jewel;
    const FVector Z=FVector::UpVector;
    Jewel.Gem(Z*83.,Z,33.,54.,FColor(255,174,32,227));
    Jewel.Ring(Z*83.,Z,47.,4.f,FColor(255,203,86,223));
    for(int i=0;i<RelicCount;++i)
    {
        auto* M=NewPart(Coat);
        Jewel.Build(M);
        Parts.Add(FString::Printf(TEXT("buoy%d"),i),M);
    }
}
void ASunStage::Advance(float Dt)
{
    if(!PC||!PC->Orb) return;
    Time+=Dt;
    VisibleNow.Reset();
    UpdateCamera(Dt);
    Sky->SetWorldLocation(View.Location);
    for(int f=0;f<Sectors;++f)
    {
        if (PC->Orb->Parts[f].bDirty) Upload(f);
        float Scan=PC->ScanLeft>0 ? FMath::Min(1.f,PC->ScanLeft*2)*(.255f+.1f*FMath::Sin(Time*4)) : 0;
        Surfaces[f]->SetScalarParameterValue(TEXT("Survey"),Scan);
    }
    AnimateProps(Dt);
    AnimateGardens(Dt);
    AnimateFX(Dt);
    for(auto* M:VisibleLast) if(!VisibleNow.Contains(M)) M->SetVisibility(false);
    Swap(VisibleNow,VisibleLast);
    PreviousScreen=PC->Screen;
}
