#include "SunStage.h"
#include "Camera/CameraTypes.h"

using namespace Sun;
void ASunStage::UpdateCamera(float Dt)
{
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
        const bool Third=PC->Options.bThird||P.Vehicle;
        const double HighTarget=P.Vehicle&&PC->Options.bHighCam?1.:0.;
        if(Cut||!P.Vehicle) HighCamMix=HighTarget;
        else HighCamMix+=(HighTarget-HighCamMix)*Ease(9.,Dt);
        const float OffsetPitch=P.Vehicle?12.f+float(HighCamMix*38.):8.f;
        const float Pitch=Third?FMath::Clamp(P.Pitch-OffsetPitch,-78.f,36.f):P.Pitch;
        const double MoveCycle=0.0433*P.Travel;
        double Tilt=Motion*(-P.Lean*1.04*Scale+FMath::Sin(MoveCycle)*.29*Scale);
        if(P.Vehicle) Tilt*=1.4;
        const FQuat Rotation=Basis(P.Front,P.Up);
        Q=Rotation*FRotator(Pitch,0,Tilt).Quaternion();
        const double H=Elevation(P.Up);
        if(Cut) SmoothHeight=H;
        SmoothHeight+=float((H-SmoothHeight)*Ease(P.Vehicle?13.:24.,Dt));
        SmoothHeight=FMath::Clamp(double(SmoothHeight),H-19.,H+21.);
        const double Bob=P.Lift>0||Third?0.:(FMath::Sin(MoveCycle*2.)*3.4*Scale-P.LandKick*9.)*Motion;
        double Eye=Third?(P.Vehicle?107.+HighCamMix*77.:111.):146.;
        Origin=P.Up*(Radius+SmoothHeight+P.Lift+Eye+Bob);
        if(Third)
        {
            const double Length=P.Vehicle==2?785.+HighCamMix*256.:P.Vehicle?625.+HighCamMix*213.:343.;
            FVector End=Origin-Q.GetForwardVector()*Length+P.Right()*(P.Vehicle?0.:42.);
            double Fraction=1.;
            const FVector D=End-Origin;
            // A swept camera boom keeps the view in front of the relay or a ridge.
            for(const auto& Block:PC->Orb->Blocks)
            {
                if((Block.N-P.Up).Size()>.254) continue;
                const FVector A=Ground(Block.N);
                FVector Flat=Reject(Origin-A,Block.N);
                FVector V=Reject(D,Block.N);
                double r=Block.Radius+14.;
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
            if(P.Vehicle) Fov-=5;
        }
        Fov+=Motion*(P.bBoost?5.8f:0.f);
    }
    // Unreal maintains vertical FOV. Reserve horizontal space for the side menu
    // near square aspect ratios, and keep both wings in view on a narrow screen.
    double Widen=1.;
    if(!Tall&&(bTitle||bMap)) Widen=FMath::Max(1.,1.33/Aspect);
    else if(Tall&&!bTitle&&!bMap) Widen=FMath::Clamp(FMath::Sqrt(.79/Aspect),1.,1.4);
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
