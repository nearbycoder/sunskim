#include "SunStage.h"

using namespace Sun;
namespace
{
FTransform Around(FVector Pivot,FQuat Q)
{
    return FTransform(Q,Pivot-Q.RotateVector(Pivot));
}
}
void ASunStage::AnimateVehicle(int V,FTransform T,const FString& Name,double Travel,float Drive,bool bMoving,bool bSweep)
{
    const auto& Rig=VehicleRig(V);
    if(Rig.Hover())
        T=FTransform(FQuat(FVector::ForwardVector,bMoving?Drive*Rig.Bank:0.),FVector(0,0,4.*FMath::Sin(Time*2.4)+4.))*T;
    Place(Name+TEXT("/body"),Rig.Asset,T);
    for(int I=0;I<Rig.Wheels.Num();++I)
    {
        const auto& At=Rig.Wheels[I];
        const double Sign=At.Y<0?-1.:1.;
        FQuat Turn(FVector::UpVector,(Sign<0?UE_PI:0.)+(At.X>0?Rig.Steer*Drive:0.));
        FQuat Roll(FVector::RightVector,(Travel/Rig.WheelRadius)*Sign);
        FTransform Wheel(Turn*Roll,At,FVector(Rig.WheelScale));
        Place(Name+FString::Printf(TEXT("/wheel%d"),I),TEXT("Fleet/wheel"),Wheel*T);
    }
    double& Phase=Rig.Hover()?RotorPhase.FindOrAdd(Name):DiscPhase.FindOrAdd(Name);
    const double Speed=Rig.Hover()?(bMoving?21.:3.):(bSweep?19.:bMoving?2.:0.);
    Phase=FMath::Fmod(Phase+RigStep*Speed,UE_TWO_PI);
    for(int I=0;I<Rig.Discs.Num();++I)
    {
        FTransform Disc(FQuat(FVector::UpVector,Phase*Rig.Spin[I]),Rig.Discs[I],FVector(Rig.DiscScale));
        Place(Name+FString::Printf(TEXT("/disc%d"),I),Rig.Hover()?TEXT("Fleet/fan"):TEXT("Fleet/brush"),Disc*T);
    }
}

FTransform ASunStage::RidePose(const FPilot& P,int Serial,float Dt)
{
    // Four terrain probes form a suspension plane. As the rig leaves the ground
    // it settles into a local-level attitude instead of following remote cliffs.
    const auto& Rig=VehicleRig(P.Vehicle);
    const bool Wing=Rig.Hover();
    const double Length=Rig.ProbeX;
    const double Width=Rig.ProbeY;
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
    return FTransform(Basis(F,Mount.Normal),Ground0+U*(P.Lift+P.DeckRise+Mount.Rise));
}

void ASunStage::AnimatePilot(const FPilot& P,int Serial,bool bLocal,float Dt)
{
    TGuardValue<uint8> ApplyPaint(ActiveFinish,P.Finish);
    FString Prefix=FString::Printf(TEXT("pilot%d/"),Serial);
    bool bTitle=bLocal&&!PC->bRunning;
    bool First=bLocal&&!PC->Options.bThird&&!P.Vehicle&&!bTitle&&!bMap&&!P.Returning();
    FTransform Root=Socket(P.Up,P.Front,P.Lift+P.DeckRise);
    if(P.Vehicle) Root=RidePose(P,Serial,Dt);
    if (P.Vehicle)
    {
        AnimateVehicle(P.Vehicle,Root,bLocal?FString::Printf(TEXT("garage%d"),P.Vehicle):Prefix+FString::Printf(TEXT("ride%d"),P.Vehicle),
            P.WheelTravel,P.Lean,P.Velocity.SizeSquared()>16.||P.Lift>0,P.bWorking);
        if(bLocal) ToolTip=Root.TransformPosition(FVector(VehicleRig(P.Vehicle).Intake,0.,22.));
        return;
    }
    FTransform Mount;
    const float Stride=float(FMath::Fmod(P.Travel*.0367,UE_TWO_PI));
    float Run=FMath::Clamp(float(P.Velocity.Size()/480.),0.f,1.18f);
    float Activity=P.bWorking?1.f:0.f;
    if (First)
    {
        const double Swing=PC->Options.Motion*.1;
        double Rest=FMath::Sin(Time*2.6)*.53;
        FVector Grip(37.+ToolBlend*4.,20.7+Swing*(Run*FMath::Sin(Stride)*1.43+3.*P.Lean)-3.5*ToolBlend,-19.+.8*Rest+Swing*(Run*FMath::Sin(Stride*2.)+P.LandKick*5.)+ToolBlend*.88);
        const double Framing=FMath::Clamp(PC->ViewW/FMath::Max(PC->ViewH,1.f)/1.77778,.26,1.);
        Grip.Y*=Framing;
        Grip.X+=(1.-Framing)*8.;
        Grip.Z-=Sway*27.f;
        Grip.Y+=Sway*9.f;
        FRotator Tilt(-7.-Sway*26.-Activity*3.7+FMath::Cos(Time*22.)*.69*ToolBlend,
            -7.6+FMath::Sin(Time*17.)*1.81*ToolBlend,-5.+P.Lean*5.);
        Mount=FTransform(Tilt,Grip)*FTransform(View.Rotation,View.Location);
        Place(Prefix+TEXT("glove"),TEXT("Explorer/glove"),Mount,false);
    }
    else
    {
        const float Walk=FMath::Sin(Stride)*Run;
        const float Float=P.Lift>4?1.f:0.f;
        const float Rest=FMath::Sin(Time*2.2f+Serial)*.7f;
        // Place the supporting boot using the heel and toe of each sole.
        // With rigid leg meshes the ankle rises as it swings about the hip.
        // Lower the pelvis to compensate, including on an inclined surface.
        double Support=0.;
        if(!Float&&P.DeckRise<.5f)
        {
            Support=-20.;
            for(int Leg:{-1,1})
            {
                const double A=FMath::DegreesToRadians(-Leg*Walk*34.);
                const double S=FMath::Sin(A),C=FMath::Cos(A);
                for(double Sole:{-9.,19.})
                {
                    const double X=Sole*C+94.*S,Z=94.*(1.-C)+Sole*S;
                    const FVector Sample=Offset(P.Up,P.Front*X+P.Right()*(Leg*13.));
                    Support=FMath::Max(Support,(Ground(Sample)|P.Up)-(Root.GetTranslation()|P.Up)-Z);
                }
            }
            Support=FMath::Clamp(Support,-13.,14.);
        }
        Root.AddToTranslation(P.Up*(.8+Support+.28*Rest));
        auto Joint=[&](const TCHAR* PartName,FVector Pivot,FRotator Rotation)
        {
            auto Art=FString(TEXT("Explorer/"))+PartName;
            FTransform T=Around(Pivot,Rotation.Quaternion())*Root;
            Place(Prefix+PartName,Art,T);
            return T;
        };
        Joint(TEXT("body"),FVector(0,0,121),FRotator(-1.8-3.*Run,Walk*2.,-P.Lean*3.));
        Joint(TEXT("helmet"),FVector(2,0,171),FRotator(P.Pitch*.45+Rest,bTitle?10.+FMath::Sin(Time*.72)*6:0,P.Lean*-3.));
        Joint(TEXT("legL"),FVector(0,-10,94),FRotator(Walk*34.+Float*26.,0.,-Float*8));
        Joint(TEXT("legR"),FVector(0,10,94),FRotator(-Walk*34.-Float*24.,0.,Float*8));
        Joint(TEXT("armL"),FVector(0,-22,143),FRotator(-Walk*25.+Float*24.,2.*Rest,Float*-21.));
        // Shoulder limits from the authored Explorer rig keep the battery
        // clear of the leading shin, even on the longest running stride.
        const double Pitch=FMath::Max(-28.,-6.+P.Pitch*.35+3.*Walk+FMath::Sin(Time*18.f)*Activity*4.);
        auto Arm=Joint(TEXT("armR"),FVector(0,22,143),FRotator(Pitch,-Activity*8.,-2.));
        Mount=FTransform(FRotator(-11.,0.,-1.),FVector(34,25,113))*Arm;
    }
    const FString Tool=FString::Printf(TEXT("tool%d"),P.Tool);
    const FString Kit=FString(TEXT("Explorer/"))+Tool;
    const FString Label=Prefix+Tool+(First?TEXT("hand"):TEXT("body"));
    Place(Label,Kit,Mount,!First);
    const auto& Head=ToolRig(P.Tool);
    FQuat Q(Head.bTransverse?FVector::RightVector:FVector::ForwardVector,bLocal?Spin:Time*(P.bWorking?17.f:1.f));
    FTransform Turn=Around(FVector(Head.HeadX,0,7),Q);
    Place(Label+TEXT("head"),Kit+TEXT("spin"),Turn*Mount,!First);
    if(bLocal)
    {
        ToolTip=Mount.TransformPosition(FVector(Head.TipX,0,7));
        SpinPivot=Mount.TransformPosition(FVector(Head.HeadX,0,7));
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
#if !UE_BUILD_SHIPPING
    if(PhotoPose.IsSet())
    {
        Spin=.32f;
        AnimatePilot(PhotoPose.GetValue(),0,true,Dt);
    }
    else
#endif
    if(PC->bRunning) AnimatePilot(P,0,true,Dt);
    else
    {
        FPilot Demo; Demo.Warp(Landing(19.,-6.),FVector(-.95,-.40,0)); Demo.Pitch=1;
        AnimatePilot(Demo,0,true,Dt);
    }
    for(int V=1;V<=VehicleCount;++V)
    {
        if(PC->bRunning&&P.Vehicle==V) continue;
#if !UE_BUILD_SHIPPING
        if(PhotoFov>0)
        {
            if(const FTransform* Staged=PhotoFleet.Find(V))
                AnimateVehicle(V,*Staged,FString::Printf(TEXT("garage%d"),V),0,0,false);
            continue;
        }
#endif
        const FVector At=FOrbit::Parked(V).N;
        AnimateVehicle(V,Socket(At,FVector::UpVector,Hovercraft(V)?8.:1.,1,true),FString::Printf(TEXT("garage%d"),V),0,0,false);
    }
    for(const auto& Pose:PC->Crew)
    {
        if(Pose.Id==PC->Id||(!bMap&&(Pose.Up|P.Up)<.90)) continue;
        FRemoteRig& R=Others.FindOrAdd(Pose.Id);
        auto& Remote=R.Pilot;
        if(!R.Id){R.Id=Pose.Id;Remote.Warp(Pose.Up,Pose.Front);}
        FVector Prev=Remote.Up;
        if((Remote.Up|Pose.Up)<.94) Remote.Warp(Pose.Up,Pose.Front);
        Remote.Up=FMath::Lerp(Remote.Up,FVector(Pose.Up),Ease(19.,Dt)).GetSafeNormal();
        Remote.Front=Reject(FMath::Lerp(Remote.Front,FVector(Pose.Front),Ease(22.,Dt)),Remote.Up).GetSafeNormal();
        if(Remote.Front.IsNearlyZero()) Remote.Front=ForwardAt(Remote.Up);
        Remote.Lift+=(Pose.Lift-Remote.Lift)*Ease(19.,Dt);
        Remote.Finish=Pose.Finish;
        Remote.Pitch=Pose.Pitch;Remote.Tool=Pose.Tool;Remote.Vehicle=Pose.Vehicle;Remote.bWorking=Pose.Flags&1;
        Remote.DeckRise=Pose.Flags&2?0.f:O.DeckHeight(Remote.Up,Remote.Vehicle);
        double Moved=Distance(Prev,Remote.Up);
        Remote.Travel+=Moved;
        Remote.WheelTravel+=Moved*(((Remote.Up-Prev)|Remote.Front)<0?-1.:1.);
        Remote.Lean=FMath::Clamp(float(((Remote.Up-Prev)|Remote.Right())*Radius/60.),-1.f,1.f);
        Remote.Velocity=Remote.Front*(Moved/FMath::Max(.003f,Dt));
        // Crewmates can board the same shuttle landing point. Keep a
        // first-person camera clear if it lies inside the other mesh.
        const FVector ToEye=View.Location-Remote.Point();
        const double EyeZ=ToEye|Remote.Up;
        const double Space=Remote.Vehicle?FMath::Max(VehicleRig(Remote.Vehicle).Size.X,VehicleRig(Remote.Vehicle).Size.Y)*.54:75.;
        if(!bMap&&EyeZ>-18.&&EyeZ<219.&&Reject(ToEye,Remote.Up).SizeSquared()<Space*Space) continue;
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
    for(int i=Sectors;i<O.Depots.Num();++i)
        Place(FString::Printf(TEXT("relay%d"),i),TEXT("Outpost/beacon"),Socket(O.Depots[i],ForwardAt(O.Depots[i]),0,1,true));
    int Exhibits=0;
    if(!bMap) for(int I=0;I<O.Lost.Num();++I)
    {
        const FVector Site=O.Lost[I];
        if(O.Gear.Found(I)||(P.Up|Site)<.956) continue;
        const FTransform Mount=Socket(Site,O.Sites[I].N,0.,1.,true);
        const FTransform Turn(FQuat(FVector::UpVector,Time*.88+I*2.1),FVector(0.,0.,89.+FMath::Sin(I+Time*2.3)*3.6));
        Place(FString::Printf(TEXT("case%d"),Exhibits),TEXT("core/stand"),Mount);
        Place(FString::Printf(TEXT("sample%d"),Exhibits++),TEXT("core/ore"),Turn*Mount);
    }
    AnimateFreight();
    const int Scouts=PC->bRunning&&P.bWorking&&!P.Returning()&&!bMap?P.ScoutTargets.Num():0;
    ScoutOrbit.SetNumZeroed(Scouts,EAllowShrinking::No);
    for(int I=0;I<Scouts;++I)
    {
        FVector& At=ScoutOrbit[I];
        const FVector Target=P.ScoutTargets[I];
        if((At|Target)<.9) At=Target;
        else At=FMath::Lerp(At,Target,Ease(9.,Dt)).GetSafeNormal();
        FVector Heading=Reject(P.Front,At).GetSafeNormal();
        Place(FString::Printf(TEXT("bot%d"),I),TEXT("Courier"),Socket(At,Heading,298.+FMath::Sin(I+Time*3)*14.,.29f));
    }
}
