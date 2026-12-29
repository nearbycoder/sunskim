#include "Orbit.h"

namespace Sun
{
void FOrbit::Move(FPilot& P,const FDrive& Input,float Dt) const
{
    if(Dt<=0) return;
    const int Steps=FMath::Clamp(FMath::CeilToInt(Dt*120.),1,30);
    const double Step=FMath::Min(Dt,.20f)/Steps;
    const FVector2D Stick=Input.Move.GetClampedToMaxSize(1.);
    const bool bMachine=P.Vehicle!=0;
    const bool bGlide=P.Vehicle==2;
    const bool bWheels=P.Vehicle==1;
    if(Input.bJump) P.JumpGrace=.155f;
    P.bBoost=Input.bRun && Stick.SizeSquared()>.025;
    P.bFiring=Input.bFire;
    P.bJetting=false;
    for(int S=0;S<Steps;++S)
    {
        // Transport the tangent frame over the sphere. No global yaw, pitch flips, or pole singularities.
        double Deg=Input.Look.X/Steps;
        if(bWheels) Deg+=Stick.X*95.*Step;
        P.Front=FQuat(P.Up,FMath::DegreesToRadians(Deg)).RotateVector(P.Front);
        P.Pitch=FMath::Clamp(float(P.Pitch+Input.Look.Y/Steps),-82.f,76.f);
        const double MaxSpeed=bGlide?1450.:bWheels?1030.:(495.+Gear.Jets*36.);
        double Speed=MaxSpeed*(P.bBoost?(bMachine?1.41:1.68):1.);
        const FVector Intent=P.Front*Stick.Y + P.Right()*(bWheels?0.:Stick.X);
        const double Response=bWheels?5.6:bGlide?6.3:P.Lift>0?7.8:18.5;
        const double Brake=bWheels?8.5:bGlide?8.6:P.Lift>0?3.4:21.;
        P.Velocity+=(Intent*Speed-P.Velocity)*Ease(Intent.IsNearlyZero()?Brake:Response,Step);
        if(P.Velocity.SizeSquared()<.09) P.Velocity=FVector::ZeroVector;
        const FVector Old=P.Up;
        FVector Next=Offset(P.Up,P.Velocity*Step);
        auto Deflect=[&](const FPlace& Ob)
        {
            if(P.Lift>Ob.Height+18) return;
            double Clearance=(Ob.Radius+(bGlide?147.:bWheels?106.:33.))/Radius;
            if((Ob.N-Next).SizeSquared()>=FMath::Square(Clearance)) return;
            FVector Normal=Reject(Next,Ob.N).GetSafeNormal();
            if(Normal.IsNearlyZero()) Normal=ForwardAt(Ob.N);
            Next=(Ob.N*FMath::Cos(Clearance)+Normal*FMath::Sin(Clearance)).GetSafeNormal();
            P.Velocity-=Normal*FMath::Min(P.Velocity|Normal,0.);
        };
        // Clamp to the hub supports. Give the little marker lights a vehicle pass-through.
        for(const FPlace& Ob:Blocks) if(!bMachine||Ob.Height>100.f) Deflect(Ob);
        for(int V=1;V<=2;++V) if(P.Vehicle!=V) Deflect(Parked(V));
        P.Up=Next;
        const FQuat Transport=FQuat::FindBetweenNormals(Old,P.Up);
        P.Front=Reject(Transport.RotateVector(P.Front),P.Up).GetSafeNormal();
        P.Velocity=Reject(Transport.RotateVector(P.Velocity),P.Up);
        P.Travel+=float(P.Velocity.Size()*Step);
        P.LandKick*=FMath::Exp(-12.f*Step);
        P.Lean+=(Stick.X-P.Lean)*Ease(9.,Step);
        if (P.Lift<=.05f)
        {
            P.GroundGrace=.105f;
            P.Jet=FMath::Min(1.f,P.Jet+float(Step*.62));
        }
        else P.GroundGrace-=Step;
        if(P.JumpGrace>0 && P.GroundGrace>0)
        {
            P.Vertical=bMachine?321.f:442.f;
            P.GroundGrace=0;
            P.JumpGrace=0;
            P.JetCooldown=.185f;
        }
        P.JumpGrace-=Step;
        P.JetCooldown-=Step;
        const bool bThrust=(Gear.Jets>0&&!bMachine)||bGlide;
        if(bThrust&&Input.bJet&&P.Jet>0&&P.JetCooldown<=0)
        {
            P.Vertical=FMath::Min(589.,P.Vertical+725.*Step);
            P.Jet=FMath::Max(0.,P.Jet-Step/(bGlide?4.1:(.43+Gear.Jets*.59)));
            P.bJetting=true;
        }
        else P.Vertical-=Step*(bMachine?690.:540.);
        if(P.Lift>0) P.Lift+=FMath::Clamp(Elevation(Old)-Elevation(P.Up),-19.,19.);
        P.Lift+=P.Vertical*Step;
        if(P.Lift<=0)
        {
            if(P.Vertical<-188) P.LandKick=FMath::Clamp(-P.Vertical/520.f,0.f,1.4f);
            P.Lift=P.Vertical=0;
        }
    }
}
FVector FOrbit::Target(const FPilot& P) const
{
    const double Max=Gear.Reach(P.Tool,P.Vehicle);
    if(P.Vehicle) return Offset(P.Up,P.Front*(P.Velocity.Dot(P.Front)<-24.?-Max*.65:Max));
    const double Ratio=FMath::Tan(FMath::DegreesToRadians(FMath::Clamp(-double(P.Pitch),1.,87.)));
    double Along=FMath::Clamp((147.+P.Lift)/Ratio,32.,Max);
    if(Along<Max)
    {
        const double Delta=Elevation(P.Up)-Elevation(Offset(P.Up,P.Front*Along));
        Along=FMath::Clamp((147.+P.Lift+Delta)/Ratio,32.,Max);
    }
    return Offset(P.Up,P.Front*Along);
}
void FOrbit::Work(FPilot& P,float Dt)
{
    int Room=Gear.Capacity(P.Vehicle)-P.Load;
    P.bWorking=P.bFiring&&Room>0&&Remaining>0 && P.Lift<(P.Vehicle==2?960:225+P.Tool*97);
    if(!P.bWorking) { P.Work=0; return; }
    const float Rate=Gear.Rate(P.Tool,P.Vehicle);
    P.Work=FMath::Min(.205f*Rate+1.f,P.Work+FMath::Min(.2f,Dt)*Rate);
    const int Budget=FMath::Min(Room,int(P.Work));
    if (Budget<1) return;
    const double R=Gear.BrushRadius(P.Tool,P.Vehicle);
    int Count=Brush(Target(P),R,Budget);
    // A forward intake also picks up material beneath the front edge of the deck.
    if(P.Vehicle && Count<Budget) Count+=Brush(P.Up,R*.86,Budget-Count);
    P.Load+=Count;
    P.Work-=Budget;
}
}
