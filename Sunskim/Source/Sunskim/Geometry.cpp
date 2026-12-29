#include "SunStage.h"
#include "Materials/MaterialInterface.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"

void FSunGeo::Clear()
{
    Points.Reset();Normals.Reset();Colors.Reset();UV.Reset();Indices.Reset();Tangents.Reset();
}
void FSunGeo::Add(FVector P,FVector N,FColor C,FVector2D Coord)
{
    Points.Add(P);Normals.Add(N);Colors.Add(C);UV.Add(Coord);
}
void FSunGeo::Tri(int A,int B,int C) { Indices.Add(A);Indices.Add(C);Indices.Add(B); }
void FSunGeo::Quad(int A,int B,int C,int D) { Tri(A,B,C);Tri(A,C,D); }
void FSunGeo::Facet(FVector A,FVector B,FVector C,FColor Col)
{
    const int I=Points.Num();
    const FVector N=((B-A)^(C-A)).GetSafeNormal();
    Add(A,N,Col);Add(B,N,Col);Add(C,N,Col);
    Tri(I,I+1,I+2);
}
void FSunGeo::Tube(const FVector& A,const FVector& B,double R0,double R1,const FColor& Col,int Sides,bool bCap)
{
    const FVector Z=(B-A).GetSafeNormal();
    if (Z.IsNearlyZero()) return;
    const FVector X=Sun::ForwardAt(Z),Y=Z^X;
    int Base=Points.Num();
    for(int i=0;i<Sides;++i)
    {
        double Theta=2.*PI*i/Sides;
        FVector Radial=X*FMath::Cos(Theta)+Y*FMath::Sin(Theta);
        FVector N=(Radial+Z*((R0-R1)/(B-A).Size())).GetSafeNormal();
        Add(A+R0*Radial,N,Col);Add(B+R1*Radial,N,Col);
    }
    for(int i=0;i<Sides;++i)
    {
        int L=Base+2*i,R=Base+2*((i+1)%Sides);
        Quad(L,R,R+1,L+1);
        if(bCap)
        {
            if(R0>.001) Facet(A,Points[R],Points[L],Col);
            if(R1>.001) Facet(B,Points[L+1],Points[R+1],Col);
        }
    }
}
void FSunGeo::Gem(const FVector& P,const FVector& Up,double W,double H,const FColor& Col)
{
    FVector X=Sun::ForwardAt(Up)*W,Y=Up^X,U=Up*H;
    const FVector E[]={P+X,P+Y,P-X,P-Y};
    for(int j=0;j<4;++j)
    {
        Facet(P+U,E[j],E[(j+1)%4],Col);
        Facet(P-U,E[(j+1)%4],E[j],Col);
    }
}
void FSunGeo::Ring(const FVector& C,const FVector& N,float R,float Thickness,FColor Col,int Seg)
{
    const FVector X=Sun::ForwardAt(N),Y=N^X;
    int Base=Points.Num();
    for(int i=0;i<Seg;++i)
    {
        double A=2*PI*i/Seg;
        FVector P=X*FMath::Cos(A)+Y*FMath::Sin(A);
        Add(C+P*(R-Thickness*.5),N,Col);
        Add(C+P*(R+Thickness*.5),N,Col);
    }
    for(int i=0;i<Seg;++i)
    {
        int a=Base+i*2,b=Base+((i+1)%Seg)*2;
        Quad(a,a+1,b+1,b);
    }
}
bool FSunGeo::Load(const FString& Key)
{
    FString Path=FPaths::ProjectContentDir()/TEXT("MediaData")/(Key+TEXT(".skm"));
    TArray<uint8> Data;
    if(!FFileHelper::LoadFileToArray(Data,*Path)||Data.Num()<12) return false;
    struct FDiskVertex { float P[3], N[3]; uint8 Color[4]; };
    static_assert(sizeof(FDiskVertex)==28);
    uint32 Header[3];
    FMemory::Memcpy(Header,Data.GetData(),sizeof(Header));
    if(Header[0]!=0x314D4B53||Header[1]<3||Header[2]<3||Header[1]>2500000||Header[2]>10000000||Header[2]%3||12LL+Header[1]*28LL+Header[2]*4LL!=Data.Num()) return false;
    const int V=Header[1],I=Header[2];
    Clear();
    Points.Reserve(V);Normals.Reserve(V);Colors.Reserve(V);UV.Reserve(V);
    const uint8* Bytes=Data.GetData()+12;
    for(int j=0;j<V;++j)
    {
        FDiskVertex D;
        FMemory::Memcpy(&D,Bytes+j*28,28);
        for(int Axis=0;Axis<3;++Axis)
            if(!FMath::IsFinite(D.P[Axis])||!FMath::IsFinite(D.N[Axis])) {Clear();return false;}
        Add(FVector(D.P[0],D.P[1],D.P[2]),FVector(D.N[0],D.N[1],D.N[2]),
            FColor(D.Color[0],D.Color[1],D.Color[2],D.Color[3]));
    }
    Indices.SetNumUninitialized(I);
    FMemory::Memcpy(Indices.GetData(),Bytes+V*28,I*4);
    for(int j=0;j<I;j+=3)
    {
        if(uint32(Indices[j])>=Header[1]||uint32(Indices[j+1])>=Header[1]||uint32(Indices[j+2])>=Header[1]) {Clear();return false;}
        Indices.Swap(j+1,j+2);
    }
    return true;
}
void FSunGeo::Build(UProceduralMeshComponent* Mesh,bool bUpdate,int Finish) const
{
    if (!Mesh) return;
    if (Points.IsEmpty()) { Mesh->SetVisibility(false); return; }
    Mesh->SetVisibility(true);
    TArray<FColor> Painted;
    if(Finish)
    {
        Painted.Reserve(Colors.Num());
        for(FColor Source:Colors) Painted.Add(Sun::Paint::Refinish(Source,Finish));
    }
    const auto& Coating=Finish?Painted:Colors;
    if (bUpdate && Mesh->GetNumSections() && Mesh->GetProcMeshSection(0)->ProcVertexBuffer.Num()==Points.Num())
        Mesh->UpdateMeshSection(0,Points,Normals,UV,Coating,Tangents);
    else Mesh->CreateMeshSection(0,Points,Indices,Normals,UV,Coating,Tangents,false);
}

UProceduralMeshComponent* ASunStage::NewPart(UMaterialInterface* Mat,bool Casts)
{
    auto* Obj=NewObject<UProceduralMeshComponent>(this);
    Obj->SetupAttachment(RootComponent);
    Obj->SetMobility(EComponentMobility::Movable);
    Obj->SetCollisionEnabled(ECollisionEnabled::NoCollision);
    Obj->bUseComplexAsSimpleCollision=false;
    Obj->SetGenerateOverlapEvents(false);
    Obj->SetCanEverAffectNavigation(false);
    Obj->SetCastShadow(Casts);
    if(Mat) Obj->SetMaterial(0,Mat);
    Obj->RegisterComponent();
    return Obj;
}
UProceduralMeshComponent* ASunStage::Part(const FString& Name,const FString& Asset,bool bCast)
{
    // A pilot can change finish or return a vehicle to the display lot.
    // Reuse the original geometry, including its factory colors, in both cases.
    if(auto* Ptr=Parts.Find(Name))
    {
        uint8& PreviousFinish=PartFinishes.FindChecked(Name);
        if(PreviousFinish!=ActiveFinish)
        {
            Library.FindChecked(Asset)->Build(Ptr->Get(),true,ActiveFinish);
            PreviousFinish=ActiveFinish;
        }
        return Ptr->Get();
    }
    TSharedPtr<FSunGeo>& G=Library.FindOrAdd(Asset);
    if(!G)
    {
        G=MakeShared<FSunGeo>();
        if(!G->Load(Asset)) UE_LOG(LogTemp,Fatal,TEXT("Missing mesh or invalid data for %s"),*Asset);
    }
    auto* Obj=NewPart(Coat,bCast);
    G->Build(Obj,false,ActiveFinish);
    Parts.Add(Name,Obj);
    PartFinishes.Add(Name,ActiveFinish);
    return Obj;
}
void ASunStage::Reveal(UProceduralMeshComponent* Mesh,const FTransform& T)
{
    VisibleNow.Add(Mesh);
    if(!Mesh->IsVisible()) Mesh->SetVisibility(true);
    Mesh->SetWorldTransform(T,false,nullptr,ETeleportType::TeleportPhysics);
}
void ASunStage::Place(const FString& Name,const FString& Asset,const FTransform& Pose,bool bCast)
{
    Reveal(Part(Name,Asset,bCast),Pose);
}
void ASunStage::Place(const FString& Name,const FString& Asset,const FTransform& Pose,const FVector& Pivot,bool bCast)
{
    FTransform T=Pose;
    T.AddToTranslation(-Pose.TransformVector(Pivot));
    Place(Name,Asset,T,bCast);
}
void ASunStage::Conceal(const FString& Prefix)
{
    for(auto& K:Parts) if(K.Key.StartsWith(Prefix)) K.Value->SetVisibility(false);
}
FTransform ASunStage::Socket(FVector N,FVector Front,double Lift,float Scale,bool bSlope) const
{
    return FTransform(Sun::Basis(Front,bSlope?Sun::Slope(N):N),Sun::Ground(N,Lift),FVector(Scale));
}
