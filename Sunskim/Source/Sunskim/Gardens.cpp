#include "SunStage.h"
#if WITH_EDITOR
#include "HAL/FileManager.h"
#include "Misc/CommandLine.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#endif

using namespace Sun;
namespace
{
const FVector AxisHigh(0,0,1), AxisEast(1,0,0), AxisNorth(0,1,0);
const FColor Cream(255,235,193,86), Ceramic(245,241,221,87), Rubber(20,31,55,136);
const FColor Brass(247,159,49,54), GardenEdge(232,81,29,75), Steel(64,102,120,67);
const FColor Glass(19,63,98,34), GardenGlow(75,248,229,226), Lamp(255,193,64,229);
const FColor Hue[]={Cream,FColor(254,116,42,95),FColor(28,190,173,61),FColor(76,114,222,49),FColor(224,64,93,73),FColor(106,74,175,67)};
FVector Polar(double A) { return AxisEast*FMath::Cos(A)+AxisNorth*FMath::Sin(A); }
void Halo(FSunGeo& G,FVector Center,FVector Up,double R,double Width,FColor C,int Seg=56)
{
    const FVector U=ForwardAt(Up),V=Up^U;
    FVector Last=Center+U*R;
    for(int j=1;j<=Seg;++j)
    {
        const double A=UE_TWO_PI*j/Seg;
        FVector Pos=Center+R*(U*FMath::Cos(A)+V*FMath::Sin(A));
        G.Tube(Last,Pos,Width,Width,C,7,false);Last=Pos;
    }
}
void Enclosure(FSunGeo& G,FVector A,FVector B,FVector C,FVector D,FColor Col)
{
    G.Facet(A,B,C,Col);
    G.Facet(A,C,D,Col);
}
void OrbShell(FSunGeo& G,FVector O,double Rad,FColor Color,double Height=1.)
{
    constexpr int Seg=24,Rows=14;
    int Begin=G.Points.Num();
    for(int i=0;i<=Rows;++i)
    {
        double A=UE_PI*(i/double(Rows)-.5);
        for(int j=0;j<Seg;++j)
        {
            FVector R=Polar(UE_TWO_PI*j/Seg);
            FVector P=R*FMath::Cos(A)+AxisHigh*(Height*FMath::Sin(A));
            FVector N=R*FMath::Cos(A)+AxisHigh*(FMath::Sin(A)/Height);
            G.Add(O+P*Rad,N.GetSafeNormal(),Color);
        }
        if(!i) continue;
        for(int j=0;j<Seg;++j)
        {
            int L=Begin+(i-1)*Seg+j,R=Begin+(i-1)*Seg+(j+1)%Seg;
            if(i>1) G.Tri(L,R,R+Seg);
            if(i<Rows) G.Tri(L,R+Seg,L+Seg);
        }
    }
}
void Foundation(FSunGeo& G,int Sector)
{
    auto Deck=[&](double H,double T,double A,double B,FColor C){G.Tube(AxisHigh*H,AxisHigh*T,A,B,C,48);};
    Deck(-156,19,155,155,Rubber);Deck(19,39,159,149,Cream);
    Deck(39,54,148,148,Steel);Deck(54,66,152,144,Hue[Sector]);
    Deck(66,112,131,101,Rubber);Deck(102,119,109,109,Brass);
    Deck(119,195,103,86,Ceramic);Deck(195,224,92,91,Steel);
    Deck(224,238,95,88,Rubber);Deck(237,250,83,79,GardenGlow);
    Deck(250,273,91,70,Hue[Sector]);Deck(273,324,44,39,Steel);
    Deck(310,334,52,45,Cream);
    for(int j=0;j<12;++j)
    {
        const FVector D=Polar(UE_TWO_PI*j/12);
        G.Tube(D*133.+AxisHigh*68.,D*108.+AxisHigh*102.,6,6,Ceramic,6);
        G.Tube(D*106.+AxisHigh*130.,D*93.+AxisHigh*180.,5,5,(j%3)?Steel:GardenGlow,6);
        G.Tube(D*91.+AxisHigh*202.,D*91.+AxisHigh*216.,8,8,(j%2)?Hue[Sector]:Cream,7);
        if(j%3) continue;
        G.Tube(D*145.+AxisHigh*28.,D*76.+AxisHigh*245.,11,8,Rubber);
        G.Tube(D*140.+AxisHigh*47.,D*124.+AxisHigh*99.,16,14,Hue[Sector]);
    }
}
// A heavy rotating kiln carrying an orange, faceted glass ingot.
void Furnace(FSunGeo& G)
{
    G.Tube(AxisHigh*318.,AxisHigh*390.,45,129,Rubber,24);
    G.Tube(AxisHigh*384.,AxisHigh*410.,143,145,GardenEdge,48);
    G.Tube(AxisHigh*410.,AxisHigh*436.,144,159,Brass,48);
    const FVector C=AxisHigh*676.;
    G.Gem(C,AxisHigh,157.,260.,FColor(255,88,29,211));
    G.Gem(C,AxisHigh,132.,304.,FColor(255,173,35,227));
    for(int j=0;j<6;++j)
    {
        const double A=UE_TWO_PI*j/6;
        FVector Rad=Polar(A);
        FVector Root=Rad*133.+AxisHigh*403.,Knee=Rad*222.+AxisHigh*603.,Tip=Rad*187.+AxisHigh*833.;
        G.Tube(Root,Knee,34,25,Steel,8);
        G.Tube(Knee,Tip,27,13,Hue[1],8);
        G.Tube(Knee+Rad*26.,Tip+Rad*12.,8,4,Lamp,7);
        OrbShell(G,Knee,31.,Rubber);
        G.Tube(Knee+Rad*24.,Knee+Rad*40.,18,16,Cream,12);
    }
    Halo(G,C-AxisHigh*75.,AxisHigh,222,10,Brass);
    Halo(G,C+AxisHigh*45.,AxisHigh,211,8,Cream);
    Halo(G,C+AxisHigh*150.,AxisHigh,191,8,Rubber);
    Halo(G,C+AxisHigh*162.,AxisHigh,191,3,Lamp);
    Halo(G,C+AxisHigh*302.,AxisHigh,67,4,Brass);
}
// A vertical-axis turbine whose three foils wind through nearly a full revolution.
void Spindle(FSunGeo& G)
{
    G.Tube(AxisHigh*325.,AxisHigh*1040.,28,17,Steel,22);
    G.Tube(AxisHigh*372.,AxisHigh*998.,32,19,GardenGlow,24);
    for(int j=0;j<3;++j)
    {
        FVector A=FVector::ZeroVector,B=A,C=A;
        for(int i=0;i<=52;++i)
        {
            double S=i/52.,Angle=j*UE_TWO_PI/3+S*4.72;
            FVector D=Polar(Angle),Left=Polar(Angle-.53);
            double W=FMath::Pow(FMath::Max(0.,FMath::Sin(UE_PI*S)),.72);
            FVector Mid=AxisHigh*(345.+S*673.);
            FVector Inner=Mid+D*(41.+95.*W);
            FVector Outer=Mid+Left*(53.+228.*W);
            FVector Ridge=Mid+Polar(Angle-.28)*(55.+186.*W);
            if(i)
            {
                Enclosure(G,A,B,Ridge,Inner,i%9==0?Cream:Hue[2]);
                Enclosure(G,B,C,Outer,Ridge,i%9==0?Steel:Glass);
                G.Tube(A,Inner,5,5,Brass,6,false);
                G.Tube(C,Outer,6,6,Cream,6,false);
                G.Tube(B,Ridge,3,3,GardenGlow,5,false);
            }
            A=Inner;B=Ridge;C=Outer;
        }
    }
    for(double H:{347.,1013.})
    {
        G.Tube(AxisHigh*(H-18.),AxisHigh*(H+18.),66,64,Hue[2],32);
        Halo(G,AxisHigh*H,AxisHigh,63,5,GardenGlow);
    }
    OrbShell(G,AxisHigh*1042.,38.,Brass,1.3);
    G.Tube(AxisHigh*1085.,AxisHigh*1122.,7,5,Rubber);
    OrbShell(G,AxisHigh*1127.,9.,Lamp);
}
void Orrery(FSunGeo& G)
{
    FVector Core=AxisHigh*730.;
    G.Tube(AxisHigh*314.,AxisHigh*410.,34,65,Hue[3],20);
    G.Tube(AxisHigh*410.,AxisHigh*435.,67,50,Cream,20);
    OrbShell(G,Core,94,FColor(255,156,36,224));
    Halo(G,Core,AxisHigh,118,7,Cream);
    Halo(G,Core,(AxisHigh+AxisEast*.51).GetSafeNormal(),123,2.5,Lamp);
    for(int i=0;i<3;++i)
    {
        const FVector Axis[]={FVector(.23,1,.17),FVector(.61,-.21,.6),FVector(.14,-.59,1)};
        FVector N=Axis[i].GetSafeNormal(),U=ForwardAt(N),V=N^U;
        double R=303-i*57.;
        Halo(G,Core,N,R,10-i*1.5,i==0?Brass:i==1?Ceramic:Hue[3],72);
        Halo(G,Core,N,R-15,3,GardenGlow,72);
        FVector Planet=Core+((i==1)?V:-V)*R;
        OrbShell(G,Planet,45-i*6.,i==0?Hue[3]:i==1?Hue[1]:Cream);
        Halo(G,Planet,N,48-i*6.,4,Cream);
        for(int j=0;j<36;++j)
        {
            double A=UE_TWO_PI*j/36;
            FVector Out=U*FMath::Cos(A)+V*FMath::Sin(A);
            G.Tube(Core+Out*R,Core+Out*(R+(j%3?17:28)),4,4,j%3?Steel:Lamp,5);
        }
    }
}
void Blossom(FSunGeo& G)
{
    G.Tube(AxisHigh*306.,AxisHigh*622.,34,19,Steel,24);
    for(int i=0;i<4;++i)
        G.Tube(AxisHigh*(351.+i*64),AxisHigh*(378.+i*64),41-i*4.,34-i*4.,i%2?Brass:Ceramic,24);
    FVector Head=AxisHigh*730.;
    FVector D=(AxisEast*.91+AxisHigh*.38).GetSafeNormal();
    FVector SideAxis=AxisNorth,Up=D^SideAxis;
    OrbShell(G,Head,124.,Rubber);
    G.Tube(Head,Head+D*122,118,107,Hue[4],40);
    G.Tube(Head+D*121,Head+D*139,103,91,Brass,40);
    G.Tube(Head+D*137,Head+D*147,87,78,Glass,40);
    Halo(G,Head+D*148,D,69.,8,GardenGlow);
    OrbShell(G,Head+D*149,48.,Lamp);
    for(int i=0;i<12;++i)
    {
        const double A=i*UE_TWO_PI/12;
        FVector R=Up*FMath::Cos(A)+SideAxis*FMath::Sin(A),T=D^R;
        FVector LastL=FVector::ZeroVector,LastC=LastL,LastR=LastL;
        for(int j=0;j<=13;++j)
        {
            double S=j/13.;
            double Swell=FMath::Sqrt(FMath::Max(0.,FMath::Sin(UE_PI*S)));
            FVector C=Head+R*(80.+S*(i%2?230.:304.))+D*((i%2?22.:-8.)+S*S*87.-Swell*22.);
            const double Breadth=(i%2?47.:62.)*Swell+11.;
            FVector L=C-T*Breadth+D*Swell*21.,B=C+T*Breadth+D*Swell*21.;
            if(j)
            {
                Enclosure(G,LastL,LastC,C,L,j%4?Hue[4]:Brass);
                Enclosure(G,LastC,LastR,B,C,j%4?FColor(145,44,81,64):GardenEdge);
                G.Tube(LastL,L,5,5,Cream,6,false);
                G.Tube(LastR,B,5,5,Cream,6,false);
                G.Tube(LastC,C,5,4,j==13?Lamp:Steel,6,false);
            }
            LastL=L;LastR=B;LastC=C;
        }
        G.Tube(LastL,LastR,8,8,Lamp,6);
    }
}
void Canopy(FSunGeo& G)
{
    for(int i=0;i<7;++i)
    {
        const FVector D=Polar(UE_TWO_PI*i/6);
        const double H=i==6?945.:695.+((i*7)%4)*57.,Spread=i==6?0:226.;
        const FVector Crown=AxisHigh*H+D*Spread;
        const double R=i==6?188.:107.;
        FVector Stem=AxisHigh*311.+D*27;
        for(int j=1;j<=9;++j)
        {
            double S=j/9.;
            FVector Knot=AxisHigh*(311.+S*(H-311.))+D*(27.+(Spread-27.)*S*S*(3.-2.*S));
            G.Tube(Stem,Knot,14,14,j%4==0?GardenGlow:Steel,10,false);
            if(j%4==0) OrbShell(G,Knot,18,Cream,.64);
            Stem=Knot;
        }
        OrbShell(G,Crown,R,Hue[5],.53);
        G.Tube(Crown-AxisHigh*(R*.22),Crown,R*1.08,R,Glass,32);
        Halo(G,Crown-AxisHigh*(R*.17),AxisHigh,R*1.06,5,GardenGlow,36);
        Halo(G,Crown+AxisHigh*(R*.128),AxisHigh,R*.961,4,Cream,36);
        for(int j=0;j<9;++j)
        {
            FVector S=Polar(j*UE_TWO_PI/9.);
            FVector P=Crown+S*(R*.83)-AxisHigh*(R*.18);
            FVector Bulb=P-AxisHigh*(R*(.37+(j%3)*.24));
            G.Tube(P,Bulb,3.4,2.6,Ceramic,6,false);
            G.Gem(Bulb,AxisHigh,8,18,j%2?GardenGlow:Lamp);
        }
        OrbShell(G,Crown+AxisHigh*(R*.49),19.,GardenGlow,1.5);
    }
}
#if WITH_EDITOR
// Capture the very same geometry for the portable renderer. Export only from
// an explicit offscreen verification run and keep the output in its QA folder.
void ExportGarden(const FSunGeo& Geo,int Sector,const TCHAR* PartName)
{
    if(!FParse::Param(FCommandLine::Get(),TEXT("SolarGardens"))||
       !FParse::Param(FCommandLine::Get(),TEXT("SolarCheck"))) return;
    FString Directory;
    if(!FParse::Value(FCommandLine::Get(),TEXT("SolarDir="),Directory)) return;
    Directory/=TEXT("Observatories");
    IFileManager::Get().MakeDirectory(*Directory,true);
    const FString Name=FString::Printf(TEXT("Garden%d%s.skm"),Sector,PartName);
    TArray<uint8> Bytes;
    Bytes.Reserve(12+Geo.Points.Num()*28+Geo.Indices.Num()*4);
    auto Push=[&](const auto& Value){Bytes.Append(reinterpret_cast<const uint8*>(&Value),int32(sizeof(Value)));};
    Push(uint32(0x314d4b53u));
    Push(uint32(Geo.Points.Num()));Push(uint32(Geo.Indices.Num()));
    for(int I=0;I<Geo.Points.Num();++I)
    {
        const FVector3f P(Geo.Points[I]),N(Geo.Normals[I]);
        Push(P.X);Push(P.Y);Push(P.Z);Push(N.X);Push(N.Y);Push(N.Z);
        const FColor C=Geo.Colors[I];
        Push(C.R);Push(C.G);Push(C.B);Push(C.A);
    }
    for(int I=0;I<Geo.Indices.Num();I+=3)
    {
        // SKM uses counter-clockwise winding, inverted by FSunGeo::Load.
        Push(Geo.Indices[I]);Push(Geo.Indices[I+2]);Push(Geo.Indices[I+1]);
    }
    if(!FFileHelper::SaveArrayToFile(Bytes,*(Directory/Name)))
        UE_LOG(LogTemp,Fatal,TEXT("Failed to export %s"),*Name);
    UE_LOG(LogTemp,Display,TEXT("SUNTEST OBSERVATORY %s vertices=%d triangles=%d"),*Name,Geo.Points.Num(),Geo.Indices.Num()/3);
}
#endif
}

void ASunStage::CreateGardens()
{
    for(int i=1;i<Sectors;++i)
    {
        const FVector N=FOrbit::Garden(i);
        GardenMounts[i]=Socket(N,FaceDir(i,.5,.5));
        FSunGeo Base,Head;
        Foundation(Base,i);
        auto* Fixed=NewPart(Coat,true);
        Base.Build(Fixed);Fixed->SetWorldTransform(GardenMounts[i]);
        switch(i)
        {
            case 1: Furnace(Head);break;
            case 2: Spindle(Head);break;
            case 3: Orrery(Head);break;
            case 4: Blossom(Head);break;
            case 5: Canopy(Head);break;
        }
#if WITH_EDITOR
        ExportGarden(Base,i,TEXT("Base"));
        ExportGarden(Head,i,TEXT("Head"));
#endif
        auto* Object=NewPart(Coat,true);Head.Build(Object);
        Parts.Add(FString::Printf(TEXT("garden-%d"),i),Object);
    }
}
void ASunStage::AnimateGardens(float Dt)
{
    const FOrbit& O=*PC->Orb;
    for(int i=1;i<Sectors;++i)
    {
        const float Speed[]={0,.23f,1.18f,.35f,.185f,.135f};
        int Cores=0;
        for(int J=0;J<SitesPerSector;++J) Cores+=int(O.Gear.Found(i*SitesPerSector+J));
        const float Charge=.29f+.038f*Cores+O.Progress(i);
        RotorAngles[i]=FMath::Fmod(RotorAngles[i]+Dt*Charge*Speed[i],2.f*PI);
        double Angle=RotorAngles[i];
        if(i==4) Angle=FMath::Sin(Angle)*.805;
        FTransform T(FQuat(FVector::UpVector,Angle),FVector::ZeroVector);
        Reveal(Parts.FindChecked(FString::Printf(TEXT("garden-%d"),i)),T*GardenMounts[i]);
    }
}
