#include "Orbit.h"

namespace Sun
{
void FPilot::Warp(const FVector& N,const FVector& Forward)
{
    Up=N.GetSafeNormal();
    Front=Reject(Forward,Up).GetSafeNormal();
    if(Front.IsNearlyZero()) Front=ForwardAt(Up);
    Velocity=FVector::ZeroVector;
    Lift=DeckRise=Vertical=Lean=LandKick=JumpGrace=0;
    Pitch=-9;
    bWorking=bFiring=bJetting=bBoost=false;
    GroundGrace=JetCooldown=Flight=Duration=StartLift=0;
    Work=0;Jet=1;
    LastFoot=Point();ScoutTargets.Reset();
}
void FPilot::Serialize(FArchive& Ar)
{
    Ar<<Up<<Front<<Pitch<<Load<<Tool<<Vehicle<<Jet<<Lift<<Vertical;
    Ar<<Origin<<Destination<<DockFacing<<Flight<<Duration<<StartLift<<DepartureFacing<<bCanResume;
}
bool FPilot::Valid() const
{
    return !Up.ContainsNaN()&&!Front.ContainsNaN()&&Up.IsNormalized()&&Front.IsNormalized()&&FMath::Abs(Up|Front)<.003
        && FMath::IsFinite(Pitch)&&Pitch>=-89&&Pitch<=89&&Load>=0&&Load<=Cells&&Tool>=0&&Tool<ToolCount&&Vehicle>=0&&Vehicle<=VehicleCount
        && FMath::IsFinite(Jet)&&Jet>=0&&Jet<=1&&FMath::IsFinite(Lift)&&Lift>=0&&Lift<30000&&FMath::IsFinite(Vertical)&&FMath::Abs(Vertical)<16000
        && FMath::IsFinite(Duration)&&Duration>=0&&Duration<=10&&FMath::IsFinite(Flight)&&Flight>=0&&Flight<=Duration
        && FMath::IsFinite(StartLift)&&StartLift>=0&&StartLift<30000&&Origin.IsNormalized()&&Destination.IsNormalized()&&DockFacing.IsNormalized()&&DepartureFacing.IsNormalized();
}
void FPilot::FlyTo(FVector N,FVector Forward,float Seconds)
{
    Origin=Up;DepartureFacing=Front;Destination=N.GetSafeNormal();
    DockFacing=Reject(Forward,Destination).GetSafeNormal();
    Flight=0;Duration=Seconds;StartLift=Lift+DeckRise;DeckRise=0;
    Velocity=FVector::ZeroVector;
    Vertical=Lean=LandKick=JumpGrace=GroundGrace=0;
    bFiring=bWorking=bBoost=bJetting=false;
    Work=0;
}
void FPilot::AdvanceFlight(float Dt)
{
    Flight+=FMath::Min(.2f,Dt);
    if(Flight>=Duration) {Warp(Destination,DockFacing);return;}
    const double T=double(Flight)/Duration;
    const double Phase=FMath::Clamp((T-.105)/.79,0.,1.);
    const double Along=Phase*Phase*(3.-2.*Phase);
    const FQuat Path=FQuat::FindBetweenNormals(Origin,Destination);
    const FQuat Q=FQuat::Slerp(FQuat::Identity,Path,Along).GetNormalized();
    const FVector Previous=Up;
    Up=Q.RotateVector(Origin).GetSafeNormal();
    FVector Forward=Reject(Destination,Up).GetSafeNormal();
    if(Forward.IsNearlyZero()) Forward=DockFacing;
    if(T>.7) Forward=FMath::Lerp(Forward,DockFacing,FMath::Clamp((T-.7)*4.,0.,1.));
    const FVector Last=FQuat::FindBetweenNormals(Previous,Up).RotateVector(Front);
    const double Angle=FMath::Atan2((Up^Last)|Forward,Last|Forward);
    Front=Reject(FQuat(Up,Angle*Ease(13.,Dt)).RotateVector(Last),Up).GetSafeNormal();
    const double Arch=FMath::Sin(UE_PI*T);
    Lift=float(StartLift*(1.-T)+Arch*FMath::Min(3500.,1060.+.087*Distance(Origin,Destination)));
    Pitch=float(-9.-27.*Arch);
}
bool FOrbit::Return(FPilot& P) const
{
    if(P.Returning()) return false;
    if(CanSell(P))
    {
        if(P.Load>0||!P.bCanResume) return false;
        const float Seconds=float(FMath::Clamp(1.65+Distance(P.Origin,P.Up)/11500.,1.8,5.2));
        P.FlyTo(P.Origin,P.DepartureFacing,Seconds);P.bCanResume=false;
        return true;
    }
    P.bCanResume=true;
    double Dist;
    const FVector Dock=ClosestDepot(P.Up,Dist);
    const bool Hub=Dock.Equals(Home(),.00001);
    FVector Approach=Hub?Reject(FVector::UpVector,Dock).GetSafeNormal():Reject(P.Up,Dock).GetSafeNormal();
    if(Approach.IsNearlyZero()) Approach=ForwardAt(Dock);
    const double Desired=P.Vehicle?736.:Hub?556.:423.;
    const double Body=P.Vehicle?FMath::Max(VehicleRig(P.Vehicle).Size.X,VehicleRig(P.Vehicle).Size.Y)*.48:33.;
    FVector Destination=Offset(Dock,Approach*Desired);
    for(int I=0;I<32;++I)
    {
        const FVector Candidate=Offset(Dock,FQuat(Dock,I*2.39996323).RotateVector(Approach)*Desired);
        bool Clear=true;
        for(int Index:NearbyBlocks(Candidate))
        {
            const auto& Ob=Blocks[Index];
            if((Ob.N-Candidate).SizeSquared()<FMath::Square((Ob.Clearance()+Body+5.)/Radius)) {Clear=false;break;}
        }
        for(int V=1;V<=VehicleCount&&Clear;++V)
            if(V!=P.Vehicle&&(Candidate-Parked(V).N).SizeSquared()<FMath::Square((Parked(V).Radius+Body+5.)/Radius)) Clear=false;
        if(Clear) {Destination=Candidate;break;}
    }
    const double Length=Distance(P.Up,Destination);
    P.FlyTo(Destination,Reject(Dock,Destination).GetSafeNormal(),float(FMath::Clamp(1.65+Length/11500.,1.8,5.2)));
    return true;
}

void FOrbit::Move(FPilot& P,const FDrive& Input,float Dt) const
{
    if(Dt<=0) return;
    if(P.Returning()) {P.AdvanceFlight(Dt);return;}
    const int Steps=FMath::Clamp(FMath::CeilToInt(Dt*120.),1,30);
    const double Step=FMath::Min(Dt,.20f)/Steps;
    const FVector2D Stick=Input.Move.GetClampedToMaxSize(1.);
    const bool bMachine=P.Vehicle!=0;
    const bool bGlide=Hovercraft(P.Vehicle);
    const bool bWheels=bMachine&&!bGlide;
    const double HalfLength=bMachine?VehicleRig(P.Vehicle).Size.X*.48:33.;
    const double HalfWidth=bMachine?VehicleRig(P.Vehicle).Size.Y*.48:33.;
    const double Body=FMath::Max(HalfLength,HalfWidth);
    const double Handling=Campaign::Handling(Gear.Grade,Gear.R);
    const double JetTime=Campaign::JetTime(Gear.Grade,Gear.R,P.Vehicle);
    const double Regen=Campaign::JetRegen(Gear.Grade,Gear.R);
    const double MaxSpeed=100.*Campaign::Speed(Gear.Grade,Gear.R,P.Vehicle);
    const auto Nearby=NearbyBlocks(P.Up);
    P.DeckRise=DeckHeight(P.Up,P.Vehicle);
    if(Input.bJump) P.JumpGrace=.155f;
    P.bBoost=Input.bRun && Stick.SizeSquared()>.025;
    P.bFiring=Input.bFire;
    P.bJetting=false;
    for(int S=0;S<Steps;++S)
    {
        // Transport the tangent frame over the sphere. No global yaw, pitch flips, or pole singularities.
        double Deg=Input.Look.X/Steps;
        if(bWheels) Deg+=Stick.X*(P.Vehicle==3?111.:P.Vehicle==4?79.:95.)*Handling*Step;
        P.Front=FQuat(P.Up,FMath::DegreesToRadians(Deg)).RotateVector(P.Front);
        P.Pitch=FMath::Clamp(float(P.Pitch+Input.Look.Y/Steps),-82.f,76.f);
        const double Speed=MaxSpeed*(P.bBoost?Campaign::Boost(Gear.Grade,Gear.R,P.Vehicle):1.);
        const FVector Intent=P.Front*Stick.Y + P.Right()*(bWheels?0.:Stick.X);
        const double Response=bWheels?5.6:bGlide?6.3:P.Lift>0?7.8:18.5;
        const double Brake=bWheels?8.5:bGlide?8.6:P.Lift>0?3.4:21.;
        P.Velocity+=(Intent*Speed-P.Velocity)*Ease((Intent.IsNearlyZero()?Brake:Response)*Handling,Step);
        if(P.Velocity.SizeSquared()<.09) P.Velocity=FVector::ZeroVector;
        const FVector Old=P.Up;
        FVector Next=Offset(P.Up,P.Velocity*Step);
        auto Deflect=[&](const FPlace& Ob)
        {
            if(P.Lift>Ob.Height+18) return;
            const double Gap2=(Ob.N-Next).SizeSquared();
            if(Gap2>=FMath::Square((Ob.Clearance()+Body)/Radius)) return;
            FVector Normal=Reject(Next,Ob.N).GetSafeNormal();
            if(Normal.IsNearlyZero()) Normal=ForwardAt(Ob.N);
            // A chassis uses an oriented ellipse. Its nose stops at the
            // support post, while turning sideways can still fit a gap.
            const double Footprint=bMachine?FMath::Sqrt(FMath::Square(HalfLength*(Normal|P.Front))
                +FMath::Square(HalfWidth*(Normal|P.Right()))):Body;
            const double Clearance=(Ob.Clearance()+Footprint)/Radius;
            if(Gap2>=FMath::Square(Clearance)) return;
            Next=(Ob.N*FMath::Cos(Clearance)+Normal*FMath::Sin(Clearance)).GetSafeNormal();
            P.Velocity-=Normal*FMath::Min(P.Velocity|Normal,0.);
        };
        // Clamp to the hub supports. Give the little marker lights a vehicle pass-through.
        for(int I:Nearby) if(!bMachine||Blocks[I].Height>100.f) Deflect(Blocks[I]);
        for(int V=1;V<=VehicleCount;++V) if(P.Vehicle!=V) Deflect(Parked(V));
        P.Up=Next;
        const FQuat Transport=FQuat::FindBetweenNormals(Old,P.Up);
        P.Front=Reject(Transport.RotateVector(P.Front),P.Up).GetSafeNormal();
        P.Velocity=Reject(Transport.RotateVector(P.Velocity),P.Up);
        P.Travel+=P.Velocity.Size()*Step;
        if(bWheels) P.WheelTravel+=(P.Velocity|P.Front)*Step;
        P.LandKick*=FMath::Exp(-12.f*Step);
        P.Lean+=(Stick.X-P.Lean)*Ease(9.,Step);
        if (P.Lift<=.05f)
        {
            P.GroundGrace=.105f;
            P.Jet=FMath::Min(1.f,P.Jet+float(Step*Regen));
        }
        else P.GroundGrace-=Step;
        if(P.JumpGrace>0 && P.GroundGrace>0)
        {
            P.Vertical=bWheels?566.f:bGlide?403.f:442.f;
            P.GroundGrace=0;
            P.JumpGrace=0;
            P.JetCooldown=.185f;
        }
        P.JumpGrace-=Step;
        P.JetCooldown-=Step;
        const bool bThrust=(Gear.Grade>=2&&!bMachine)||bGlide;
        if(bThrust&&Input.bJet&&P.Jet>0&&P.JetCooldown<=0)
        {
            P.Vertical=FMath::Min(589.,P.Vertical+725.*Step);
            P.Jet=FMath::Max(0.,P.Jet-Step/JetTime);
            P.bJetting=true;
        }
        else P.Vertical-=Step*(bMachine?690.:540.);
        const float PrevRise=P.DeckRise;
        P.DeckRise=DeckHeight(P.Up,P.Vehicle);
        if(P.Lift>0) P.Lift+=FMath::Clamp(Elevation(Old)-Elevation(P.Up)+PrevRise-P.DeckRise,-19.,19.);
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
    double Along=FMath::Clamp((EyeHeight+P.DeckRise+P.Lift)/Ratio,32.,Max);
    if(Along<Max)
    {
        const double Delta=Elevation(P.Up)-Elevation(Offset(P.Up,P.Front*Along));
        Along=FMath::Clamp((EyeHeight+P.DeckRise+P.Lift+Delta)/Ratio,32.,Max);
    }
    return Offset(P.Up,P.Front*Along);
}

bool FOrbit::CanWork(const FPilot& P) const
{
    return P.bFiring&&!P.Returning()&&P.Load<Gear.Capacity(P.Vehicle)&&Remaining>0&&P.Lift<P.MaxLift();
}
void FOrbit::Work(FPilot& P,float Dt)
{
    P.bWorking=CanWork(P);
    if(!P.bWorking||Dt<=0)
    {
        P.Work=0;
        P.ScoutTargets.Reset();
        return;
    }
    const double Rate=Gear.Rate(Total,P.Tool,P.Vehicle);
    const double Time=FMath::Min(double(Dt),.2);
    // Carry only the fractional sample. A missed stroke, empty field, held
    // menu or full tank can never accumulate a burst of future work.
    P.Work+=Time*Rate;
    const int Whole=int(P.Work);
    P.Work-=Whole;
    const int Gate=Campaign::Threshold(Total,Gear.Grade+1)-Cleaned();
    const int Budget=FMath::Min3(Whole,Gear.Capacity(P.Vehicle)-P.Load,Gate);
    if(Budget<1) return;
    ActiveSeconds+=Extract(P,Budget)/Rate;
}
void FOrbit::WorkCrew(TConstArrayView<FPilot*> Pilots,float Dt)
{
    // The crew shares one physical filter. Allocate a fair first pass,
    // then immediately offer any unused work to other productive hands.
    FPilot* Active[CrewLimit]={};
    int Request[CrewLimit]={},N=0;
    for(FPilot* P:Pilots)
    {
        P->bWorking=CanWork(*P);
        if(!P->bWorking) {P->Work=0;P->ScoutTargets.Reset();continue;}
        if(N<CrewLimit) Active[N++]=P;
    }
    if(N<=1)
    {
        CrewFraction=0;
        if(N==1) Work(*Active[0],Dt);
        return;
    }
    const double Rate=Campaign::Rate(Total,Gear.Grade);
    const double Time=FMath::Clamp(double(Dt),0.,.2);
    CrewFraction+=Rate*Time;
    int AvailableThisFrame=int(CrewFraction);
    CrewFraction-=AvailableThisFrame;
    AvailableThisFrame=FMath::Min(AvailableThisFrame,Campaign::Threshold(Total,Gear.Grade+1)-Cleaned());
    for(int I=0;I<N;++I)
    {
        FPilot& P=*Active[I];
        P.Work+=Gear.Rate(Total,P.Tool,P.Vehicle)*Time;
        Request[I]=FMath::Min(int(P.Work),Gear.Capacity(P.Vehicle)-P.Load);
        P.Work-=int(P.Work);
    }
    for(int Pass=0;Pass<2&&AvailableThisFrame>0;++Pass)
    for(int J=0;J<N&&AvailableThisFrame>0;++J)
    {
        int I=(FirstPilot+J)%N;
        const int Limit=FMath::Min(Request[I],Pass?AvailableThisFrame:FMath::DivideAndRoundUp(AvailableThisFrame,N-J));
        if(Limit<=0) continue;
        int Taken=Extract(*Active[I],Limit);
        Request[I]=Taken==Limit?Request[I]-Taken:0;
        AvailableThisFrame-=Taken;
        ActiveSeconds+=Taken/Rate;
    }
    FirstPilot=(FirstPilot+1)%N;
}
int FOrbit::Extract(FPilot& P,int Budget)
{
    const double R=Gear.BrushRadius(P.Tool,P.Vehicle);
    const FVector Aim=Target(P);
    int Count=Brush(Aim,R,Budget);
    if(P.Vehicle&&Count<Budget) Count+=Brush(P.Up,R*.86,Budget-Count);
    const int Drones=Campaign::Drones(Gear.Grade);
    if(Drones>0)
    {
        // Wing drones share the active pilot's filter and tank. They only
        // pursue overspill while this pilot is sweeping or actually moving.
        // Targets belong to this pilot. Teammates can work on opposite
        // hemispheres without teleporting one another's helper drones.
        P.ScoutTargets.Reset();
        const double Range=Campaign::DroneRange(Gear.Grade,Gear.R)*100.;
        const bool Moving=Count>0||P.Velocity.SizeSquared()>35.*35.;
        for(int D=0;D<Drones;++D)
        {
            FVector Point=Offset(P.Up,(D==2?-P.Front:P.Right()*(D?1.:-1.))*FMath::Min(Range*.51,R+103.));
            if(Count<Budget&&Moving)
            {
                int Id=Nearest(Point);
                if(Id<0||(FVector(Centers[Id])-P.Up).SizeSquared()>FMath::Square(Range/Radius)) Id=Nearest(P.Up);
                if(Id>=0&&(FVector(Centers[Id])-P.Up).SizeSquared()<=FMath::Square(Range/Radius))
                {
                    Point=FVector(Centers[Id]).GetSafeNormal();
                    Count+=Brush(Point,FMath::Min(R,159.),FMath::DivideAndRoundUp(Budget-Count,Drones-D));
                }
            }
            P.ScoutTargets.Add(Point);
        }
    }
    P.Load+=Count;
    return Count;
}
}
