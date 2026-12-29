#include "SunStage.h"
#include "Materials/MaterialInterface.h"

using namespace Sun;
namespace
{
// Clip an irregular solid against a set of fracture planes. Keeping the
// resulting polygons intact lets us chamfer only real edges of the rock.
using FRim=TArray<FVector,TInlineAllocator<14>>;
struct FPlaneFace
{
    FVector Normal;
    FRim Points;
    bool Joint=false;
};
using FStone=TArray<FPlaneFace,TInlineAllocator<18>>;

FStone Block()
{
    FStone Stone;
    for(FVector N:{FVector::ForwardVector,FVector::RightVector,FVector::UpVector})
    for(int S:{-1,1})
    {
        const FVector Face=N*S,U=ForwardAt(Face),V=Face^U;
        Stone.Add({Face,{Face-U-V,Face+U-V,Face+U+V,Face-U+V}});
    }
    return Stone;
}
void Cleave(FStone& Rock,const FVector& Normal,double Cut,bool Joint=false)
{
    FRim Rim;
    for(int I=Rock.Num()-1;I>=0;--I)
    {
        auto& Face=Rock[I];
        FRim Polygon;
        FVector A=Face.Points.Last();
        double DA=(A|Normal)-Cut;
        for(const FVector& B:Face.Points)
        {
            double DB=(B|Normal)-Cut;
            if((DA<0)!=(DB<0))
            {
                FVector P=A+(B-A)*(DA/(DA-DB));
                Polygon.Add(P);
                if(!Rim.ContainsByPredicate([&](const FVector& Other){return Other.Equals(P,1.e-5);})) Rim.Add(P);
            }
            if(DB<0.) Polygon.Add(B);
            A=B;DA=DB;
        }
        if(Polygon.Num()<3) Rock.RemoveAtSwap(I,1,EAllowShrinking::No);
        else Face.Points=MoveTemp(Polygon);
    }
    if(Rim.Num()<3) return;
    FVector C=FVector::ZeroVector;
    for(const auto& V:Rim) C+=V;
    C/=Rim.Num();
    const FVector N=Normal.GetSafeNormal(),X=ForwardAt(N),Y=N^X;
    Rim.Sort([&](const FVector& A,const FVector& B)
    {
        return FMath::Atan2((A-C)|Y,(A-C)|X)<FMath::Atan2((B-C)|Y,(B-C)|X);
    });
    Rock.Add({N,MoveTemp(Rim),Joint});
}
FStone Form(FRandomStream& Rng)
{
    auto Stone=Block();
    const int Walls=Rng.RandRange(6,9);
    double Phase=Rng.FRandRange(0.f,2.f);
    for(int I=0;I<Walls;++I)
    {
        const double Angle=Phase+(I+Rng.FRandRange(-.15f,.15f))*UE_TWO_PI/Walls;
        Cleave(Stone,FVector(FMath::Cos(Angle),FMath::Sin(Angle),Rng.FRandRange(-.09f,.39f)),Rng.FRandRange(.70f,.998f));
    }
    const int Bevels=Rng.RandRange(3,6);
    for(int I=0;I<Bevels;++I)
    {
        const double Angle=Phase+(I+Rng.FRandRange(-.16f,.16f))*UE_TWO_PI/Bevels;
        Cleave(Stone,FVector(FMath::Cos(Angle),FMath::Sin(Angle),Rng.FRandRange(.55f,1.26f)),Rng.FRandRange(.97f,1.46f));
    }
    Cleave(Stone,FVector(Rng.FRandRange(-.51f,.46f),Rng.FRandRange(-.38f,.56f),1.),Rng.FRandRange(.84f,.99f));
    return Stone;
}
FColor Tint(FColor Base,double Brightness,int Alpha=184)
{
    auto Channel=[=](int Value){return uint8(FMath::Clamp(Value*Brightness,0.,248.));};
    return FColor(Channel(Base.R),Channel(Base.G),Channel(Base.B),Alpha);
}
void Surface(FSunGeo& G,const FStone& Shape,const FTransform& T,FColor Base,FRandomStream& Rng,double Bevel,bool Ore=false)
{
    if(Shape.IsEmpty()) return;
    // Break up long planar edges with a coherent, low-frequency displacement.
    // All neighbouring facets sample the same field at a shared vertex.
    auto Vertex=[&](const FVector& Q)
    {
        const FVector V=T.TransformPosition(Q);
        if(Ore||Bevel<=0.) return V;
        const FVector P=V*.0148;
        const FVector Noise(FMath::PerlinNoise3D(P),FMath::PerlinNoise3D(P+FVector(36.,11.,-5.)),FMath::PerlinNoise3D(P+FVector(-3.,27.,20.)));
        return V+Noise*Bevel*2.3;
    };
    FVector Interior=FVector::ZeroVector;
    int Corners=0;
    for(const auto& Face:Shape)
    for(const auto& Point:Face.Points) {Interior+=Point;++Corners;}
    Interior/=FMath::Max(Corners,1);
    const FVector Middle=T.TransformPosition(Interior);
    const FVector Extent=T.GetScale3D();
    for(const auto& Face:Shape)
    {
        if(!Ore&&Face.Normal.Z<-.999) continue; // buried in the ground
        const int Count=Face.Points.Num();
        FVector Centre=FVector::ZeroVector;
        for(const auto& Q:Face.Points) Centre+=Q;
        Centre/=Count;
        const FVector C=T.TransformPosition(Centre);
        const FVector N=T.TransformVectorNoScale(Face.Normal/Extent).GetSafeNormal();
        const double Light=Rng.FRandRange(.86f,1.12f)*(.935+.16*Centre.Z+.08*Face.Normal.Z);
        const FColor Finish=Tint(Base,Light,Ore?52:184);
        if(Face.Joint) continue; // paired hidden cut
        const int Index=G.Points.Num();
        FRim Outer,Inner;
        for(const FVector& Q:Face.Points)
        {
            const FVector V=Vertex(Q);
            if(Bevel<=0.) {G.Add(V,N,Finish);continue;}
            const double RadiusHere=FMath::Max(.01,(V-C).Size());
            const double ChipSize=Ore?1.:.69+1.12*FMath::Abs(FMath::PerlinNoise3D(V*.036));
            const double Erode=FMath::Min(.31,Bevel*ChipSize/RadiusHere);
            const FVector P=V+(C-V)*Erode;
            Inner.Add(P);
            Outer.Add(V+(Middle-V).GetSafeNormal()*Bevel*.56);
            const FColor Col=Tint(Finish,(1.+.12*(Q.Z-Centre.Z))*Rng.FRandRange(.94f,1.065f),Finish.A);
            G.Add(P,N,Col);
        }
        for(int I=2;I<Count;++I) G.Tri(Index,Index+I-1,Index+I);
        if(Bevel<=0.) continue;
        for(int I=0;I<Count;++I)
        {
            const int Next=(I+1)%Count;
            const FVector OuterEdge=Outer[Next]-Outer[I];
            FVector Normal=(OuterEdge^(Inner[I]-Outer[I])).GetSafeNormal();
            if(Normal.IsNearlyZero()) continue;
            if((Normal|N)<0) Normal=-Normal;
            int Start=G.Points.Num();
            const FColor Edge=Ore?FColor(255,133,32,221):Tint(Finish,Rng.FRandRange(.72f,.92f));
            const FColor Chip=Ore?FColor(250,192,94,65):Tint(Finish,Rng.FRandRange(.96f,1.24f));
            G.Add(Outer[I],Normal,Edge);
            G.Add(Outer[Next],Normal,Edge);
            G.Add(Inner[Next],Normal,Chip);
            G.Add(Inner[I],Normal,Chip);
            G.Quad(Start,Start+1,Start+2,Start+3);
        }
    }
}
void Outcrop(FSunGeo& G,const FPlace& Source,FRandomStream& Rng)
{
    static const FColor Beds[]={
        FColor(111,102,110),FColor(155,93,72),FColor(79,105,116),
        FColor(101,99,128),FColor(138,92,105),FColor(67,106,106)};
    const FVector N=Source.N;
    const double R=Source.Radius,H=Source.Height;
    const FQuat Q=Basis(ForwardAt(N),N)*FQuat(FVector::UpVector,Rng.FRand()*UE_TWO_PI);
    const FTransform T(Q,Ground(N,H*.50-R*.30),FVector(R,.87*R,H*.5));
    const FColor Bed=Tint(Beds[FaceAt(N)],Rng.FRandRange(.78f,1.25f));
    auto Slab=Form(Rng);
    const double Chamfer=FMath::Clamp(R*.031,1.6,5.5);
    // Beneath the bevels a continuous dark mass closes every interlocking
    // fracture, even for a split which terminates on another bedding plane.
    FTransform Interior=T;
    Interior.SetScale3D(T.GetScale3D()*.915);
    FRandomStream CoreRng(Rng.GetCurrentSeed());
    Surface(G,Slab,Interior,Tint(Bed,.34),CoreRng,0.);
    // Bedding planes share an edge. Separate bevels create a recessed joint.
    const int Layers=H>R*4.15?4:H>R*2.35?3:H>R*1.25?2:1;
    const FVector Dip(Rng.FRandRange(-.33f,.28f),Rng.FRandRange(-.32f,.35f),1.);
    for(int J=0;J<Layers;++J)
    {
        const FColor Facies=Tint(Bed,1.-(Layers-1-J)*.076);
        auto Layer=Slab;
        if(J<Layers-1)
        {
            const double OffsetZ=-1.+2.*(J+1.)/Layers+Rng.FRandRange(-.12f,.12f);
            const FVector Plane=Dip+FVector(Rng.FRandRange(-.13f,.14f),Rng.FRandRange(-.1f,.18f),0.);
            Cleave(Layer,Plane,OffsetZ,true);Cleave(Slab,-Plane,-OffsetZ,true);
        }
        if(Rng.FRand()<.45f)
        {
            FVector Split(1.,Rng.FRandRange(-.83f,.79f),Rng.FRandRange(-.53f,.52f));
            const double Seam=Rng.FRandRange(-.46f,.42f);
            auto Wedge=Layer;
            Cleave(Wedge,Split,Seam,true);Cleave(Layer,-Split,-Seam,true);
            Surface(G,Wedge,T,Tint(Facies,.88),Rng,Chamfer);
        }
        Surface(G,Layer,T,Facies,Rng,Chamfer);
    }
    for(int I=0;I<4;++I)
    {
        const double Angle=Rng.FRand()*UE_TWO_PI;
        const FVector Dir=Q.RotateVector(FVector(FMath::Cos(Angle),FMath::Sin(Angle),0));
        const FVector Foot=Offset(N,Dir*R*Rng.FRandRange(.86f,1.155f));
        const double Size=R*Rng.FRandRange(.093f,.255f);
        const FTransform Rubble(Basis(Dir,Foot),Ground(Foot,Size*.22),FVector(Size,Size*.71,Size*.56));
        auto Fragment=Block();
        Cleave(Fragment,FVector(.74,.65,1.),.91);
        Cleave(Fragment,FVector(-.65,-.52,.7),.66);
        Surface(G,Fragment,Rubble,Tint(Bed,Rng.FRandRange(.7f,1.21f)),Rng,0.);
    }
}

// A sealed core display. The outer ribs, readouts and plinth are fixed.
// An independent piece of native metal turns inside the induction rings.
void SampleDisplay(FSunGeo& Case,FSunGeo& Specimen)
{
    const FVector Z=FVector::UpVector;
    const FColor Rim(201,208,194,86),Dark(23,34,43,118),Alloy(75,96,109,64),Copper(229,98,32,76);
    const FColor Gold(255,168,53,230),Ice(95,239,222,225);
    auto Collar=[&](float A,float B,float R0,float R1,FColor C)
    {
        Case.Tube(Z*A,Z*B,R0,R1,C,32);
    };
    Collar(-38.,6.,38.,48.,Dark);
    Collar(6.,10.,48.,48.,Rim);
    Collar(10.,15.,46.,41.,Alloy);
    Collar(15.,37.,39.,38.,Dark);
    Collar(37.,42.,38.,46.,Copper);
    Collar(42.,45.,46.,46.,Rim);
    Collar(45.,49.,40.,34.,Alloy);
    Collar(49.,51.,31.,27.,Gold);
    Collar(51.,55.,18.,14.,Dark);
    Collar(125.,128.,25.,32.,Gold);
    Collar(128.,132.,34.,43.,Dark);
    Collar(132.,137.,43.,43.,Rim);
    Collar(137.,141.,41.,30.,Copper);
    Collar(141.,144.,30.,24.,Dark);
    Collar(144.,146.,16.,14.,Gold);
    auto Radial=[](double A) {return FVector(FMath::Cos(A),FMath::Sin(A),0.);};
    for(int I=0;I<4;++I)
    {
        const FVector U=Radial(UE_TWO_PI*(I+.5)/4),V=Z^U;
        const FVector Lower=U*39.+Z*41.,Knee=U*46.+Z*57.,Neck=U*46.+Z*117.,Top=U*38.+Z*134.;
        Case.Tube(U*35.-Z*13.,U*49.+Z*5.,8.,7.,Dark,6);
        Case.Tube(Lower,Knee,6.,4.,Rim,8);
        Case.Tube(Knee,Neck,4.3,4.3,Dark,8);
        Case.Tube(Knee+U*3.6,Neck+U*3.6,1.55,1.55,Copper,6);
        Case.Tube(Knee-U*3.,Neck-U*3.,1.,1.,Gold,5);
        Case.Tube(Neck,Top,4.,6.,Rim,8);
        for(FVector C:{Knee,Neck})
        {
            Case.Tube(C-U*5.,C+U*5.,5.3,5.3,Alloy,8);
            Case.Tube(C+U*5.,C+U*6.,2.7,2.7,Gold,6);
        }
        const FVector F=Radial(I*UE_TWO_PI/4),R=Z^F;
        auto Panel=[&](double Depth,double W,double H,FColor C)
        {
            const FVector C0=F*Depth+Z*26.;
            Case.Facet(C0-R*W-Z*H,C0+R*W-Z*H,C0+R*W+Z*H,C);
            Case.Facet(C0-R*W-Z*H,C0+R*W+Z*H,C0-R*W+Z*H,C);
        };
        Panel(39.5,17.,8.3,Alloy);Panel(40.,15.3,6.8,Dark);
        for(int J=0;J<8;++J)
        {
            FVector P=F*40.55+R*(-12.+J*2.65)+Z*22.7;
            Case.Tube(P,P+Z*(3.8+(J*7)%5),.68,.68,J<6?Ice:Gold,4,false);
        }
        Case.Tube(F*40.7+R*11.+Z*23.,F*40.7+R*11.+Z*29.,1.5,1.5,Gold,5,false);
        for(double BoltSide:{-1.,1.})
        {
            FVector Bolt=U*42.+V*6.*BoltSide;
            Case.Tube(Bolt+Z*10.,Bolt+Z*12.,2.1,1.9,Alloy,6);
        }
    }
    for(double H:{55.,122.})
    {
        Case.Ring(Z*H,Z,36.,1.75,Gold,32);
        Case.Ring(Z*(H+.55),Z,33.f,.58f,Rim,32);
    }
    FRandomStream Rng(5418);
    Surface(Specimen,Form(Rng),FTransform(FRotator(17.,8.,13.),FVector::ZeroVector,FVector(19.,17.,25.)),FColor(202,125,47),Rng,1.92,true);
    for(int I=0;I<9;++I)
    {
        FVector N=Radial(UE_TWO_PI*I/9.);
        FTransform Shard(FRotator(I*43.,I*73.,31.),N*17.+Z*((I*7)%27-13.),FVector(6.,7.,11.));
        Surface(Specimen,Form(Rng),Shard,I%3?FColor(251,170,57):FColor(178,150,121),Rng,1.1,true);
    }
}
}
void ASunStage::MakeRocks()
{
    auto* Stone=LoadObject<UMaterialInterface>(nullptr,TEXT("/Game/Art/M_Breccia.M_Breccia"));
    if(!Stone) UE_LOG(LogTemp,Fatal,TEXT("Missing M_Breccia mineral material"));
    auto Case=MakeShared<FSunGeo>();
    auto Sample=MakeShared<FSunGeo>();
    SampleDisplay(*Case,*Sample);
    Library.Add(TEXT("core/stand"),Case);Library.Add(TEXT("core/ore"),Sample);
    // Partition the static geology for view and shadow culling. Ridges use
    // exactly the same footprints, heights and seeds as the movement solver.
    constexpr int Span=4;
    TArray<int> Regions[Sectors*Span*Span];
    auto Bucket=[](const FVector& P)
    {
        int F=FaceAt(P);
        auto Pair=UV(F,P)*Span;
        return F*Span*Span+FMath::Clamp(int(Pair.Y),0,Span-1)*Span+FMath::Clamp(int(Pair.X),0,Span-1);
    };
    const auto& Outcrops=PC->Orb->Outcrops;
    for(int I=0;I<Outcrops.Num();++I) Regions[Bucket(Outcrops[I].N)].Add(I);
    int Vertices=0,Triangles=0;
    for(int Page=0;Page<UE_ARRAY_COUNT(Regions);++Page)
    {
        FSunGeo G;
        FRandomStream Rng(35771+Page*9011);
        for(int I:Regions[Page]) Outcrop(G,Outcrops[I],Rng);
        for(int I=0;I<28;++I)
        {
            const FVector N=FaceDir(Page/(Span*Span),(Page%Span+Rng.FRand())/Span,(Page/Span%Span+Rng.FRand())/Span);
            if(N.Z>.976&&Rng.FRand()>.17f) continue;
            const double Size=Rng.FRandRange(2.f,16.f);
            FTransform T(Basis(ForwardAt(N),N),Ground(N,Size*.16),FVector(Size,Size*.66,Size*.51));
            auto Pebble=Block();
            Cleave(Pebble,FVector(1.,.65,.9),.89);Cleave(Pebble,FVector(-.97,-.81,1.),.74);
            Surface(G,Pebble,T,Tint(FColor(121,116,126),Rng.FRandRange(.68f,1.1f)),Rng,0.);
        }
        Vertices+=G.Points.Num();Triangles+=G.Indices.Num()/3;
        if(!G.Points.IsEmpty()) G.Build(NewPart(Stone));
    }
    UE_LOG(LogTemp,Display,TEXT("SUNSKIM geology %d blocks, %d vertices, %d triangles"),Outcrops.Num(),Vertices,Triangles);
}
