#include "SunStage.h"
using namespace Sun;
void ASunStage::Emit(FVector P,FVector V,float Size,float Seconds,FColor C,bool Glow)
{
    if(Motes.Num()<260) Motes.Add({P,V,C,Seconds,Seconds,Size,Glow});
}
void ASunStage::AnimateFX(float Dt)
{
    LightGeo.Clear(); DustGeo.Clear();
    const FPilot& P=PC->Pilot;
    const auto& World=*PC->Orb;
    const FVector N=World.Target(P);
    const FVector Aim=Ground(N,4.);
    const FVector East=Reject(P.Right(),N).GetSafeNormal(),Fwd=East^N;
    FColor Aqua(102,255,211),Amber(255,169,48),Ash(153,126,137,170);
    if(PC->Screen==EScreen::Survey)
    {
        // The actual sphere, annotated along the four edges of the selected sector.
        for(int k=0;k<4;++k)
        {
            FVector Prev;
            for(int i=0;i<=64;++i)
            {
                double T=i/64.;
                auto V=FaceDir(PC->Focus,k<2?T:double(k-2),k<2?double(k):T);
                FVector Point=Ground(V,63.);
                if(i&&i%4!=0) LightGeo.Tube(Prev,Point,48.,48.,Amber,4,false);
                Prev=Point;
            }
        }
    }
    if(PC->bRunning&&!bMap&&PC->Screen==EScreen::Play&&!PC->bPhoto)
    {
        float R=World.Gear.BrushRadius(P.Tool,P.Vehicle);
        const bool Full=P.Load>=World.Gear.Capacity(P.Vehicle);
        const FColor Color=Full ? Amber : Aqua;
        // Place the edge guide against the actual terrain, even where the arc crosses a face seam.
        if(!P.Returning()&&(!P.Vehicle||P.bFiring))
        {
            int Segments=48;
            for(int k=0;k<Segments;++k)
            {
                if(k%12>6) continue;
                double A=k*UE_TWO_PI/Segments,B=(k+1)*UE_TWO_PI/Segments;
                FVector RA=Fwd*FMath::Cos(A)+East*FMath::Sin(A),RB=Fwd*FMath::Cos(B)+East*FMath::Sin(B);
                auto PosA=Offset(N,RA*R),PosB=Offset(N,RB*R);
                double W=FMath::Max(1.7,R*.013);
                FVector A0=Ground(PosA,4.),B0=Ground(PosB,4.);
                int Base=LightGeo.Points.Num();
                LightGeo.Add(A0,N,Color); LightGeo.Add(A0+RA*W,N,Color);
                LightGeo.Add(B0+RB*W,N,Color);LightGeo.Add(B0,N,Color);
                LightGeo.Quad(Base,Base+1,Base+2,Base+3);
            }
        }
        if(P.bWorking&&!P.Returning())
        {
            const float Rate=(PC->PickTime>0?132.f:24.f)*(1+P.Vehicle*1.45f);
            Carry+=Rate*Dt;
            while(Carry>=1)
            {
                Carry-=1;
                const float T=Noise.FRand()*UE_TWO_PI;
                FVector Rad=(Fwd*FMath::Sin(T)+East*FMath::Cos(T));
                FVector Pt=Aim+Rad*R*Noise.FRandRange(.32f,1.f);
                const bool Glow=Noise.FRand()<.18;
                Emit(Pt,N*Noise.FRandRange(39,128)-Rad*Noise.FRandRange(21,121),Noise.FRandRange(.82,3.3),Noise.FRandRange(.16,.46),Glow?Aqua:Ash,Glow);
            }
            if(!P.Vehicle)
            {
                // Visible flow lines meet the actual animated tool, with beads following a curved intake path.
                const bool Plasma=P.Tool==3||P.Tool==7;
                const float RadiusAtHead=Plasma?2.4f:.63f;
                int Lines=P.Tool==3?1:P.Tool==7?5:3;
                for(int k=0;k<Lines;++k)
                {
                    FVector Last=ToolTip;
                    for(int j=1;j<=16;++j)
                    {
                        float T=j/16.f;
                        double Phase=Time*9.7+k*2.094+T*2.8;
                        FVector Pt=FMath::Lerp(ToolTip,Aim,T)+N*(FMath::Sin(PI*T)*13.)+
                            (Fwd*FMath::Sin(Phase)+East*FMath::Cos(Phase))*T*T*(Lines>1?R*.54:1.);
                        if(Plasma || (j+int(Time*27.f))%5<2)
                            LightGeo.Tube(Last,Pt,RadiusAtHead*(.35+T),RadiusAtHead*(.5+T),Plasma?Amber:Aqua,4,false);
                        Last=Pt;
                    }
                }
            }
        }
        if(P.bJetting)
        {
            FVector Point=P.Point()-P.Front*29.+P.Up*68.;
            for(double Sign:{-1.,1.}) LightGeo.Tube(Point+P.Right()*Sign*22,Point+P.Right()*Sign*22-P.Up*(60.+17.*Noise.FRand()),10,2,Aqua);
        }
        if(PC->ScanLeft>0&&PC->ScanLeft>PC->ScanDuration-1.4f)
        {
            float RadiusNow=70+(PC->ScanDuration-PC->ScanLeft)*1850;
            FVector Last;
            for(int i=0;i<=120;++i)
            {
                double A=i*UE_TWO_PI/120.;
                FVector S=Ground(Offset(P.Up,(P.Front*FMath::Cos(A)+P.Right()*FMath::Sin(A))*RadiusNow),7.);
                if(i) LightGeo.Tube(Last,S,2.7,2.7,Aqua,4,false);
                Last=S;
            }
        }
    }
    if(LaunchTime<3.5f)
    {
        FVector Core=CourierPose.TransformPosition({0,0,18});
        FVector Z=World.LaunchAt;
        float Length=78+123*FMath::Min(1.f,LaunchTime*2.3f)+Noise.FRand()*41;
        LightGeo.Tube(Core,Core-Z*Length,29,1,Aqua);
        LightGeo.Tube(Core,Core-Z*Length*.7,35,2,FColor(253,243,185));
        if(LaunchTime<1.25f) for (int i=0;i<FMath::RoundToInt(Dt*140.f);++i)
        {
            FVector V=Noise.VRand()*Noise.FRandRange(124,355);
            Emit(Core-Z*41,V-Z*225.,Noise.FRandRange(2,9),Noise.FRandRange(.37,1.1),Noise.FRand()>.4?Amber:Aqua,true);
        }
    }
    for(int j=Motes.Num()-1;j>=0;--j)
    {
        FDustMote& S=Motes[j];
        S.Life-=Dt;
        if(S.Life<=0) {Motes.RemoveAtSwap(j,1,EAllowShrinking::No);continue;}
        FVector Up=S.P.GetSafeNormal();
        S.P+=S.V*Dt;
        S.V-=Up*(Dt*251.);
        double Scale=S.Size*FMath::Clamp(S.Life/S.MaxLife*2.f,0.f,1.f);
        (S.bGlow?LightGeo:DustGeo).Gem(S.P,Up,Scale,Scale*1.42,S.Color);
    }
    for(int I=0;I<ScoutOrbit.Num();++I)
    {
        const FVector From=ScoutOrbit[I],To=P.ScoutTargets[I];
        if((From-To).SizeSquared()<FMath::Square(660./Radius))
            LightGeo.Tube(Ground(From,289.+FMath::Sin(I+Time*3)*14.),Ground(To,5),2.6,11.,Aqua,6,false);
    }
    DustGeo.Build(Effects); LightGeo.Build(Traces);
}
