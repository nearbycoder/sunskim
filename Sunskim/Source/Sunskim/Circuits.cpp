#include "Circuits.h"
#include "CampaignCircuits.h"
#include "SunGame.h"
#include "SunStage.h"

namespace Sun::Circuit
{
static_assert(Data::Count==Count&&Data::Gates==Gates);
const TCHAR* RouteName(int Sector) {return Data::Courses[Sector].Name;}
bool FRoute::ClearAt(const FOrbit& Orb,const FVector& P)
{
    for(int I=0;I<Orb.FixedBlocks;++I)
    {
        const FPlace& Block=Orb.Blocks[I];
        if((Block.N-P).SizeSquared()<=FMath::Square((800.+Block.Clearance())/Radius)) return false;
    }
    for(int Vehicle=1;Vehicle<=VehicleCount;++Vehicle)
    {
        const FPlace Parked=FOrbit::Parked(Vehicle);
        if((Parked.N-P).SizeSquared()<=FMath::Square((800.+Parked.Clearance())/Radius)) return false;
    }
    for(const auto& Core:Orb.Lost) if((Core-P).SizeSquared()<=FMath::Square(800./Radius)) return false;
    return true;
}
void FRoute::Prepare(const FOrbit& Orb,int Sector)
{
    if(Meters||Sector<0||Sector>=Count) return;
    const FVector Axis=FaceDir(Sector,.5,.5),Front=ForwardAt(Axis),Right=Axis^Front;
    for(int I=0;I<Gates;++I)
    {
        const auto& XY=Data::Courses[Sector].Gates[I];
        const FVector Center=Offset(Axis,Front*(100.*XY[0])+Right*(100.*XY[1]));
        Points[I]=Center;
        if(ClearAt(Orb,Center)) continue;
        // Only fixed scenery affects the course. A new conveyor never
        // relocates a gate or invalidates a personal time.
        const FVector U=Reject(Front,Center).GetSafeNormal(),V=Center^U;
        bool bFree=false;
        for(int M=200;M<=3200&&!bFree;M+=200) for(int J=0;J<16;++J)
        {
            const double A=J*UE_DOUBLE_PI/8.;
            const FVector N=Offset(Center,(U*FMath::Cos(A)+V*FMath::Sin(A))*M);
            if(ClearAt(Orb,N)) {Points[I]=N;bFree=true;break;}
        }
    }
    double Total=0;
    for(int I=0;I<Gates;++I) Total+=Distance(Points[I],Points[(I+1)%Gates]);
    Meters=FMath::RoundToInt(Total*.01);
}
void FLap::Mark(int Index,const FVector& Up)
{
    if(Index<0||Index>=Count||Sector==Index) {Clear();return;}
    Sector=Index;
    Reset(Up);
}
bool FLap::Advance(const FRoute& Route,const FVector& Up,double Dt)
{
    if(!Active()||Next>Gates) return false;
    const FVector Step=Up-Previous;
    const FVector Aim=Route.Points[Next%Gates]-Previous;
    Previous=Up;
    if(Step.SizeSquared()>FMath::Square(2400./Radius)) {Reset(Up);return false;}
    if(Next) Seconds+=Dt;
    // Distance to the swept path, so fast vehicles register on a slow frame.
    const double T=FMath::Clamp((Aim|Step)/FMath::Max(1.e-16,Step.SizeSquared()),0.,1.);
    if((Aim-Step*T).SizeSquared()>FMath::Square(640./Radius)) return false;
    ++Next;
    return true;
}
FString TimeLabel(int Ms,bool Full)
{
    if(Full) return FString::Printf(TEXT("%d:%02d.%03d"),Ms/60000,(Ms/1000)%60,Ms%1000);
    return FString::Printf(TEXT("%d:%02d.%d"),Ms/60000,(Ms/1000)%60,(Ms/100)%10);
}
}

void ASunPlayer::MarkCircuit()
{
    if(!Orb||Screen!=EScreen::Survey||Focus<0||Focus>=Sun::Circuit::Count) return;
    Routes[Focus].Prepare(*Orb,Focus);
    Lap.Mark(Focus,Pilot.Up);
    SetScreen(EScreen::Play);
    Notify(Lap.Active()?TEXT("Cross the first arch to start. No time limit."):TEXT("Survey route cleared."));
    Sfx("Scan",.63f);
}
void ASunPlayer::UpdateCircuit(float Dt)
{
    using namespace Sun::Circuit;
    if(!Lap.Active()||Screen!=EScreen::Play||!bReady) return;
    if(Pilot.Returning()) {Lap.Reset(Pilot.Up);return;}
    if(!Lap.Advance(Routes[Lap.Sector],Pilot.Up,Dt)) return;
    if(Lap.Next<=Gates)
    {
        Sfx(Lap.Next==1?"OK":"Tap",.82f,1.+.017f*Lap.Next);
        Feedback(.18f,.045f);
        return;
    }
    const int Ms=FMath::Max(1,Lap.Milliseconds());
    int& Best=Options.BestMs[Lap.Sector];
    const bool bRecord=!Best||Ms<Best;
    if(bRecord)
    {
        Best=Ms;
        if(!bSkipSave) Options.Write();
    }
    Notify(FString::Printf(TEXT("%s    /    %s    /    %s"),RouteName(Lap.Sector),*TimeLabel(Ms,true),
        bRecord?TEXT("Personal best!"):TEXT("Lap complete")),4.f);
    Sfx("Prize");Feedback(.55f,.16f);
    Lap.Clear();
}

void ASunStage::AnimateCircuit()
{
    using namespace Sun;
    const auto& Lap=PC->Lap;
    if(!Lap.Active()||PC->Screen!=EScreen::Play||PC->Pilot.Returning()) return;
    const auto& Route=PC->Routes[Lap.Sector];
    for(int Ahead=0;Ahead<2;++Ahead)
    {
        const int Number=Lap.Next+Ahead;
        if(Number>Circuit::Gates) break;
        const int Gate=Number%Circuit::Gates;
        const FVector N=Route.Points[Gate];
        if((N|PC->Pilot.Up)<.85) continue;
        const int Style=(Ahead?2:0)+(Gate==0?1:0);
        auto& PartMesh=Arches[Style];
        if(!PartMesh)
        {
            PartMesh=NewPart(Emission,false);
            FSunGeo G;
            const FColor Color=Gate?(Ahead?FColor(45,139,123):FColor(76,255,215)):(Ahead?FColor(151,116,41):FColor(255,188,51));
            const double Width=Ahead?4.6:8.5;
            auto At=[](double A) {return FVector(0.,640.*FMath::Cos(A),100.+640.*FMath::Sin(A));};
            for(int I=0;I<36;++I)
            {
                if(I%6==0) continue;
                G.Tube(At(UE_DOUBLE_PI*I/36.+.003),At(UE_DOUBLE_PI*(I+1)/36.-.003),Width,Width,Color,8);
            }
            for(int Sign:{-1,1})
            {
                G.Tube(FVector(0,Sign*640,-260),FVector(0,Sign*640,100),Width*1.6,Width*1.6,Color,8);
                if(Ahead) continue;
                for(int J=0;J<3;++J) for(int K:{-1,1})
                    G.Tube(FVector(0,Sign*512,150+J*54),FVector(0,Sign*557,150+J*54+K*26),5.5,5.5,Color,7);
            }
            if(!Ahead)
            {
                auto ArcEdge=[](double A){return FVector(640.*FMath::Sin(A),640.*FMath::Cos(A),29.);};
                for(int I=0;I<24;I++)
                {
                    const double A=I*UE_DOUBLE_PI/12.;
                    G.Tube(ArcEdge(A-.053),ArcEdge(A+.053),4.1,4.1,Color,7);
                }
            }
            G.Build(PartMesh);
        }
        const FVector Previous=Reject(Route.Points[(Gate+Circuit::Gates-1)%Circuit::Gates],N).GetSafeNormal();
        const FVector Next=Reject(Route.Points[(Gate+1)%Circuit::Gates],N).GetSafeNormal();
        const FVector Heading=!Number?-Reject(FaceDir(Lap.Sector,.5,.5),N).GetSafeNormal():
            !Gate?-Previous:(Next-Previous).GetSafeNormal();
        Reveal(PartMesh,Socket(N,Heading,0,1,true));
    }
}
