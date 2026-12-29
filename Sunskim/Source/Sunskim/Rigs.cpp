#include "SunStage.h"

using namespace Sun;
namespace
{
FTransform Around(FVector Pivot,FQuat Q)
{
    return FTransform(Q,Pivot-Q.RotateVector(Pivot));
}
}
void ASunStage::AnimateVehicle(int V,FTransform T,const FString& Name,float Travel,float Drive,bool bMoving)
{
    if(V==1)
    {
        Place(Name+TEXT("/body1"),TEXT("Fleet/buggy"),T);
        for(int Sign : {-1,1})
        {
            FString Flank=Name+(Sign==1?TEXT("/R"):TEXT("/L"));
            for(int Row : {0,1})
            {
                FQuat Turn=FQuat(FVector::UpVector,(Sign==-1?PI:0.)+(Row==0?.255*Drive:0.));
                FQuat Roll(FVector::RightVector,(Travel/34.)*Sign);
                FTransform Wheel(Turn*Roll,FVector(Row?-75:57,76.*Sign,34.));
                Place(Flank+(Row?TEXT("Back"):TEXT("Front")),TEXT("Fleet/wheel"),Wheel*T);
            }
            FTransform Disc(FQuat(FVector::UpVector,bMoving?-Sign*Time*19:0.),FVector(140.,Sign*52.5,10.));
            Place(Flank+TEXT("Disc"),TEXT("Fleet/brush"),Disc*T);
        }
    }
    else
    {
        T=FTransform(FRotator(0,0,bMoving?-Drive*6.5:0.),FVector(0,0,6*FMath::Sin(Time*2.4)+6))*T;
        Place(Name+TEXT("/body2"),TEXT("Fleet/hover"),T);
        for(int Sign : {-1,1})
        {
            FTransform Fan(FQuat(FVector::UpVector,Sign*Time*(bMoving?21.:3.)),FVector(-4.,146.*Sign,82.));
            Place(Name+(Sign<0?TEXT("fanL"):TEXT("fanR")),TEXT("Fleet/fan"),Fan*T);
        }
    }
}

FTransform ASunStage::RidePose(const FPilot& P,int Serial,float Dt)
{
    // Four terrain probes form a suspension plane. As the rig leaves the ground
    // it settles into a local-level attitude instead of following remote cliffs.
    const bool Wing=P.Vehicle==2;
    const double Length=Wing?154.:74.;
    const double Width=Wing?191.:77.;
    const FVector U=P.Up,F=P.Front,R=P.Right();
    const FVector Ground0=Ground(U);
    const FVector B=F*Length,A=R*Width;
    const FVector FL=Ground(Offset(U,B-A)),FR=Ground(Offset(U,B+A));
    const FVector RL=Ground(Offset(U,-B-A)),RR=Ground(Offset(U,A-B));
    FVector Plane=((FL+FR-RL-RR)^(FR+RR-FL-RL)).GetSafeNormal();
    double Blend=FMath::Clamp(1.-P.Lift/(Wing?122.:103.),0.,1.);
    FVector Target=FMath::Lerp(U,Plane,Blend*(Wing?.52:1.)).GetSafeNormal();
    auto& Mount=Mounts.FindOrAdd(Serial);
    const bool Reset=Mount.Rig!=P.Vehicle||(Mount.Up|U)<.96;
    Mount.Rig=P.Vehicle;
    Mount.Up=U;
    Mount.Normal=Reset?Target:FMath::Lerp(Mount.Normal,Target,Ease(Wing?11.:20.,Dt)).GetSafeNormal();
    double Clearance=-500.,Sum=0.;
    for(FVector Contact:{FL,FR,RL,RR})
    {
        double Margin=(Contact-Ground0)|Mount.Normal;
        Sum+=Margin;
        Clearance=FMath::Max(Clearance,Margin);
    }
    double Height=Wing?FMath::Clamp(Clearance+10.,6.,118.):FMath::Clamp(.14*Sum+.44*Clearance,-11.,47.);
    Height=FMath::Lerp(Wing?16.:0.,Height,Blend);
    if(Reset) Mount.Rise=Height;
    else Mount.Rise+=(Height-Mount.Rise)*Ease(Height>Mount.Rise?24.:14.,Dt);
    return FTransform(Basis(F,Mount.Normal),Ground0+U*(P.Lift+Mount.Rise));
}

void ASunStage::AnimatePilot(const FPilot& P,int Serial,bool bLocal,float Dt)
{
    FString Prefix=FString::Printf(TEXT("pilot%d/"),Serial);
    bool bTitle=bLocal&&!PC->bRunning;
    bool First=bLocal&&!PC->Options.bThird&&!P.Vehicle&&!bTitle&&!bMap;
    FTransform Root=Socket(P.Up,P.Front,P.Lift);
    if(P.Vehicle) Root=RidePose(P,Serial,Dt);
    if (P.Vehicle)
    {
        AnimateVehicle(P.Vehicle,Root,bLocal?FString::Printf(TEXT("garage%d"),P.Vehicle):Prefix+TEXT("ride"),P.Travel,P.Lean,true);
        if(bLocal) ToolTip=Root.TransformPosition(FVector(P.Vehicle==1?143.:231.,0.,22.));
        return;
    }
    FTransform Mount;
    const float Stride=P.Travel*.0433f;
    float Run=FMath::Clamp(float(P.Velocity.Size()/480.),0.f,1.18f);
    float Activity=P.bWorking?1.f:0.f;
    if (First)
    {
        const double Swing=PC->Options.Motion*.1;
        double Rest=FMath::Sin(Time*2.6)*.53;
        FVector Grip(33.+ToolBlend*4.,22.8+Swing*(Run*FMath::Sin(Stride)*1.43+3.*P.Lean)-3.5*ToolBlend,-21.+.8*Rest+Swing*(Run*FMath::Sin(Stride*2.)+P.LandKick*5.)+ToolBlend*.88);
        Grip.Z-=Sway*27.f;
        Grip.Y+=Sway*9.f;
        FRotator Tilt(-5.-Sway*26.-Activity*3.7+FMath::Cos(Time*22.)*.69*ToolBlend,
            -7.6+FMath::Sin(Time*17.)*1.81*ToolBlend,-5.+P.Lean*5.);
        Mount=FTransform(Tilt,Grip)*FTransform(View.Rotation,View.Location);
        Place(Prefix+TEXT("glove"),TEXT("Explorer/glove"),Mount,false);
    }
    else
    {
        const float Walk=FMath::Sin(Stride)*Run;
        const float Float=P.Lift>4?1.f:0.f;
        const float Rest=FMath::Sin(Time*2.2f+Serial)*.7f;
        const float Step=FMath::Abs(Walk)*5.4f;
        Root.AddToTranslation(P.Up*(Rest+Step));
        auto Joint=[&](const TCHAR* PartName,FVector Pivot,FRotator Rotation)
        {
            auto Art=FString(TEXT("Explorer/"))+PartName;
            FTransform T=Around(Pivot,Rotation.Quaternion())*Root;
            Place(Prefix+PartName,Art,T);
            return T;
        };
        Joint(TEXT("body"),FVector(0,0,57),FRotator(-4.-4.*Run,Walk*2.,-P.Lean*3.));
        Joint(TEXT("helmet"),FVector(0,0,134),FRotator(P.Pitch*.47+Rest,bTitle?10.+FMath::Sin(Time*.72)*6:0,P.Lean*-3.));
        Joint(TEXT("legL"),FVector(0,-13,57),FRotator(Walk*34.+Float*26.,0.,-Float*8));
        Joint(TEXT("legR"),FVector(0,13,57),FRotator(-Walk*34.-Float*24.,0.,Float*8));
        Joint(TEXT("armL"),FVector(0,-28,91),FRotator(-Walk*25.+Float*24.,2.*Rest,Float*-21.));
        auto Arm=Joint(TEXT("armR"),FVector(0,28,91),FRotator(-6.+P.Pitch*.35+3.*Walk+FMath::Sin(Time*18.f)*Activity*4.,-Activity*8.,3.));
        Mount=FTransform(FRotator(-11.,0.,-1.),FVector(36,25,80))*Arm;
    }
    const FString Tool=FString::Printf(TEXT("tool%d"),P.Tool);
    const FString Kit=FString(TEXT("Explorer/"))+Tool;
    const FString Label=Prefix+Tool+(First?TEXT("hand"):TEXT("body"));
    Place(Label,Kit,Mount,!First);
    constexpr float Pivots[]={54,62,22,48}, Tips[]={63,77,62,73};
    FQuat Q(P.Tool==0?FVector::RightVector:FVector::ForwardVector,bLocal?Spin:Time*(P.bWorking?17.f:1.f));
    FTransform Turn=Around(FVector(Pivots[P.Tool],0,7),Q);
    Place(Label+TEXT("head"),Kit+TEXT("spin"),Turn*Mount,!First);
    if(bLocal)
    {
        ToolTip=Mount.TransformPosition(FVector(Tips[P.Tool],0,7));
        SpinPivot=Mount.TransformPosition(FVector(Pivots[P.Tool],0,7));
    }
}
void ASunStage::AnimateProps(float Dt)
{
    FOrbit& O=*PC->Orb;
    FPilot& P=PC->Pilot;
    ToolBlend+=float(((P.bWorking?1.:0.)-ToolBlend)*Ease(17,Dt));
    Sway*=FMath::Exp(-9.f*Dt);
    Spin+=Dt*(ToolBlend*28.f+1.8f);
    if(Spin>UE_TWO_PI) Spin-=UE_TWO_PI;
    if(PC->bRunning) AnimatePilot(P,0,true,Dt);
    else
    {
        FPilot Demo; Demo.Warp(Landing(19.,-6.),FVector(-.95,-.40,0)); Demo.Pitch=1;
        AnimatePilot(Demo,0,true,Dt);
    }
    if(!PC->bRunning||P.Vehicle!=1)
        AnimateVehicle(1,Socket(FOrbit::Buggy(),FVector(-.72,-.42,0),1,1,true),TEXT("garage1"),0,0,false);
    if(!PC->bRunning||P.Vehicle!=2)
        AnimateVehicle(2,Socket(FOrbit::Hover(),FVector(.75,-.62,0),10,1,true),TEXT("garage2"),0,0,false);
    for(const auto& Pose:PC->Crew)
    {
        if(Pose.Id==PC->Id) continue;
        FRemoteRig& R=Others.FindOrAdd(Pose.Id);
        auto& Remote=R.Pilot;
        if(!R.Id){R.Id=Pose.Id;Remote.Warp(Pose.Up,Pose.Front);}
        FVector Prev=Remote.Up;
        if((Remote.Up|Pose.Up)<.94) Remote.Warp(Pose.Up,Pose.Front);
        Remote.Up=FMath::Lerp(Remote.Up,FVector(Pose.Up),Ease(19.,Dt)).GetSafeNormal();
        Remote.Front=Reject(FMath::Lerp(Remote.Front,FVector(Pose.Front),Ease(22.,Dt)),Remote.Up).GetSafeNormal();
        if(Remote.Front.IsNearlyZero()) Remote.Front=ForwardAt(Remote.Up);
        Remote.Lift+=(Pose.Lift-Remote.Lift)*Ease(19.,Dt);
        Remote.Pitch=Pose.Pitch;Remote.Tool=Pose.Tool;Remote.Vehicle=Pose.Vehicle;Remote.bWorking=Pose.Flags&1;
        double Moved=Distance(Prev,Remote.Up);
        Remote.Travel+=Moved;
        Remote.Velocity=Remote.Front*(Moved/FMath::Max(.003f,Dt));
        AnimatePilot(Remote,Pose.Id,false,Dt);
    }
    if(O.LaunchCount!=LastShip) { LastShip=O.LaunchCount; LaunchTime=0; }
    LaunchTime+=Dt;
    bool bFlying=LaunchTime<3.6f;
    const bool bAway=bFlying&&!O.LaunchAt.Equals(FOrbit::Pad(),.001);
    // Play the Bloodshot ignition at 1.55x. The burn takes over as it
    // leaves the plinth and continues the arc beyond the authored motion.
    FVector2f Key=FVector2f::ZeroVector;
    if(bFlying&&LiftPath.Num()==100)
    {
        const float Frame=FMath::Clamp(LaunchTime*93.f,0.f,99.f);
        int Lo=FMath::Min(98,int(Frame));
        Key=FMath::Lerp(LiftPath[Lo],LiftPath[Lo+1],Frame-Lo);
    }
    const float Boost=FMath::Max(0.f,LaunchTime-.77f);
    const float Height=bFlying?Key.X*1.73f+Boost*Boost*1150.f:0.f;
    float Drop=LaunchTime>3.6?FMath::Clamp(4.7f-LaunchTime,0.f,1.f):0.f;
    if(!bFlying||bAway)
        Place(TEXT("courierDock"),TEXT("Courier"),Socket(FOrbit::Pad(),FVector::UpVector,20+Drop*Drop*548.,1,true));
    if(bFlying)
    {
        CourierPose=Socket(O.LaunchAt,FVector::UpVector,(bAway?308.:20.)+Height,bAway?.62:1,true);
        CourierPose.ConcatenateRotation(FQuat(O.LaunchAt,Key.Y+Boost*Boost*.29));
        Place(TEXT("courierSky"),TEXT("Courier"),CourierPose);
    }
    for(int i=1;i<O.Depots.Num();++i)
        Place(FString::Printf(TEXT("relay%d"),i),TEXT("Outpost/beacon"),Socket(O.Depots[i],ForwardAt(O.Depots[i]),0,1,true));
    for(int i=0;i<O.Lost.Num();++i)
    {
        FString Name=FString::Printf(TEXT("buoy%d"),i);
        auto* M=Parts.FindChecked(Name).Get();
        if((O.Gear.Finds>>i)&1) M->SetVisibility(false);
        else Reveal(M,Socket(O.Lost[i],FQuat(O.Lost[i],Time*1.66).RotateVector(ForwardAt(O.Lost[i])),FMath::Sin(i+Time*2.4f)*9.f+14.f));
    }
    for(int i=0;i<O.AutoTargets.Num();++i)
        Place(FString::Printf(TEXT("bot%d"),i),TEXT("Courier"),Socket(O.AutoTargets[i],ForwardAt(O.AutoTargets[i]),298.+FMath::Sin(i+Time*3)*14.,.29f));
}
