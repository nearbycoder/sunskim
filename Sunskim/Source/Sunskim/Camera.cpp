#include "SunStage.h"
#include "Camera/CameraTypes.h"

using namespace Sun;
void ASunStage::UpdateCamera(float Dt)
{
#if !UE_BUILD_SHIPPING
    if(PhotoFov>0)
    {
        bMap=false;View.FOV=View.DesiredFOV=PhotoFov;
        View.Location=PhotoLens.GetLocation();View.Rotation=PhotoLens.GetRotation().Rotator();
        ViewFront=PhotoLens.GetRotation().GetForwardVector();
        ViewRight=PhotoLens.GetRotation().GetRightVector();
        ViewUp=PhotoLens.GetRotation().GetUpVector();
        return;
    }
#endif
    const FPilot& P=PC->Pilot;
    const bool bTitle=!PC->bRunning;
    bMap=PC->Screen==EScreen::Survey||PC->Screen==EScreen::Victory;
    bool Cut=PC->bReframe || Dt<=0 || PreviousScreen==EScreen::Survey||PreviousScreen==EScreen::Victory;
    PC->bReframe=false;
    const double Motion=PC->Options.Motion/10.;
    FQuat Q;
    FVector Origin;
    const double Aspect=PC->ViewW/FMath::Max(PC->ViewH,1.f);
    const bool Tall=PC->Portrait();
    float Fov=PC->Options.Fov;
    const double PlayWidth=Tall?FMath::Clamp(FMath::Sqrt(.79/Aspect),1.,1.4):1.;
    if (bTitle)
    {
        double T=FMath::Sin(Time*.18);
        const FVector N=Tall?Landing(-314.,-187.+T*14.):Landing(-259.,-157+T*15.);
        Origin=Ground(N,128.+3.*FMath::Sin(Time*.24));
        Q=Tall?FRotator(-13.4+.34*T,28.5-1.1*T,0.).Quaternion()
              :FRotator(-3.7+.55*T,1.65+.7*T,0.).Quaternion();
        Fov=81.f;
    }
    else if (bMap)
    {
        FVector Goal=PC->Screen==EScreen::Victory?FVector(.46,.45,.77).GetSafeNormal():FaceDir(PC->Focus,.5,.5);
        if (PC->Screen==EScreen::Victory) Goal=FQuat(FVector::UpVector,PC->ScreenAge*.18).RotateVector(Goal);
        const FVector Top=FMath::Abs(Goal.Z)>.85?FVector::ForwardVector:FVector::UpVector;
        const FQuat Destination=FRotationMatrix::MakeFromXZ(-Goal,Top).ToQuat();
        if(PreviousScreen!=PC->Screen || PC->Screen==EScreen::Victory) SmoothRot=Destination;
        else SmoothRot=FQuat::Slerp(SmoothRot,Destination,Ease(6.4,Dt)).GetNormalized();
        MapNormal=-SmoothRot.GetForwardVector();
        // Portrait keeps an unobstructed orbit above the list of destinations.
        const double DistanceToCentre=Tall?FMath::Max(4.95,2.2/Aspect):FMath::Max(2.74,Aspect*1.48);
        Origin=MapNormal*Radius*DistanceToCentre;
        Q=SmoothRot*(Tall?FRotator(-16.8,0,0):FRotator(0,-14.3,0)).Quaternion();
        Fov=83.f;
    }
    else
    {
        const float Scale=FMath::Clamp(float(P.Velocity.Size()/510.),0.f,1.24f);
        const bool Third=PC->Options.bThird||P.Vehicle||P.Returning();
        const double HighTarget=P.Vehicle&&PC->Options.bHighCam?1.:0.;
        if(Cut||!P.Vehicle) HighCamMix=HighTarget;
        else HighCamMix+=(HighTarget-HighCamMix)*Ease(9.,Dt);
        double Boom=P.Returning()?645.:395.;
        FVector Aim(0,0,Third?124.:EyeHeight);
        float Pitch=Third?FMath::Clamp(P.Pitch-8.f,-78.f,36.f):P.Pitch;
        if(P.Vehicle)
        {
            const auto& Rig=VehicleRig(P.Vehicle);
            const FVector LocalEye=FMath::Lerp(Rig.Chase,Rig.Clean,HighCamMix);
            Aim=FMath::Lerp(Rig.ChaseAim,Rig.CleanAim,HighCamMix);
            Boom=(Aim-LocalEye).Size();
            Pitch=FMath::Clamp(float((Aim-LocalEye).Rotation().Pitch)+P.Pitch+9.f,-81.f,31.f);
            Fov=76.f+(PC->Options.Fov-90.f)*.8f;
            // Vertical FOV is fixed. A narrow window needs extra boom
            // distance for the widest wings, even at the lowest user FOV.
            const double TanH=FMath::Tan(FMath::DegreesToRadians(.5*Fov))*PlayWidth*FMath::Max(.32,Aspect)*.5625;
            Boom=FMath::Max(Boom,Aim.X+Rig.Size.X*.36+Rig.Size.Y*.565/TanH);
        }
        const double MoveCycle=.0367*P.Travel;
        double Tilt=Motion*(-P.Lean*1.04*Scale+FMath::Sin(MoveCycle)*.29*Scale);
        if(P.Vehicle) Tilt*=1.4;
        const FQuat Rotation=Basis(P.Front,P.Up);
        Q=Rotation*FRotator(Pitch,0,Tilt).Quaternion();
        const double H=Elevation(P.Up)+P.DeckRise;
        if(Cut) SmoothHeight=H;
        SmoothHeight+=float((H-SmoothHeight)*Ease(P.Vehicle?13.:24.,Dt));
        SmoothHeight=FMath::Clamp(double(SmoothHeight),H-19.,H+21.);
        const double Bob=P.Lift>0||Third?0.:(FMath::Sin(MoveCycle*2.)*3.4*Scale-P.LandKick*9.)*Motion;
        Origin=P.Up*(Radius+SmoothHeight+P.Lift+Aim.Z+Bob)+P.Front*Aim.X;
        if(Third)
        {
            FVector End=Origin-Q.GetForwardVector()*Boom+P.Right()*(P.Vehicle?0.:42.);
            double Fraction=1.;
            const FVector D=End-Origin;
            // A swept camera boom keeps the view in front of the relay or a ridge.
            for(int Index:PC->Orb->NearbyBlocks(P.Up))
            {
                const auto& Block=PC->Orb->Blocks[Index];
                if((Block.N-P.Up).SizeSquared()>FMath::Square((Boom+Aim.X+Block.Radius+55.)/Radius)) continue;
                const FVector A=Ground(Block.N);
                FVector Flat=Reject(Origin-A,Block.N);
                FVector V=Reject(D,Block.N);
                double r=Block.Clearance()+14.;
                double a=V.SizeSquared(),h=Flat|V,c=Flat.SizeSquared()-r*r;
                double disc=h*h-a*c;
                if(a<1.||disc<0||c<=0.) continue;
                double t=(-h-FMath::Sqrt(disc))/a;
                if(t>0&&t<Fraction&&((Origin+D*t-A)|Block.N)<Block.Height) Fraction=FMath::Max(.1,t-.045);
            }
            // Pull in immediately at a wall. Recover the boom gradually as a post passes out of frame.
            if(Cut || Fraction<ArmFraction) ArmFraction=Fraction;
            else ArmFraction+=(Fraction-ArmFraction)*Ease(8.4,Dt);
            Origin+=D*ArmFraction;
            FVector Dir=Origin.GetSafeNormal();
            double Floor=Radius+Elevation(Dir)+55.;
            if(Origin.Size()<Floor) Origin=Dir*Floor;
            if(P.Returning()) Fov+=5;
        }
        Fov+=Motion*(P.bBoost?5.8f:0.f);
    }
    // Unreal maintains vertical FOV. Reserve horizontal space for the side menu
    // near square aspect ratios, and keep both wings in view on a narrow screen.
    double Widen=1.;
    if(!Tall&&(bTitle||bMap)) Widen=FMath::Max(1.,1.33/Aspect);
    else if(!bTitle&&!bMap) Widen=PlayWidth;
    if(Widen>1.) Fov=float(FMath::RadiansToDegrees(2.*FMath::Atan(FMath::Tan(FMath::DegreesToRadians(.5*Fov))*Widen)));
    if(bTitle||bMap||Cut||bPreviousTitle) MotionFov=Fov;
    else MotionFov+=(Fov-MotionFov)*Ease(9,Dt);
    bPreviousTitle=bTitle;
    View.Location=Origin;
    View.Rotation=Q.Rotator();
    View.FOV=MotionFov;
    View.DesiredFOV=MotionFov;
    ViewFront=Q.GetForwardVector();
    ViewRight=Q.GetRightVector();
    ViewUp=Q.GetUpVector();
}
