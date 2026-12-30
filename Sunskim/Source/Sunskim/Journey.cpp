#include "SunGame.h"
#if !UE_BUILD_SHIPPING
#include "HAL/PlatformTime.h"
#include "Misc/CommandLine.h"

using namespace Sun;
void ASunPlayer::TestJourney()
{
    // Advance simulation time only. Every position change is made with
    // ordinary movement, a shuttle or a legal empty-tank map jump.
    const int PriorFailures=CheckFailures;
    auto Check=[&](bool Ok,const TCHAR* What)
    {
        if(!Ok) ++CheckFailures;
        UE_LOG(LogTemp,Display,TEXT("SUNTEST %s %s"),Ok?TEXT("PASS"):TEXT("FAIL"),What);
    };
    FOrbit& O=*Orb;
    FEquipment& G=O.Gear;
    FPilot& P=Pilot;
    const double Started=FPlatformTime::Seconds();
    const bool Foot=FParse::Param(FCommandLine::Get(),TEXT("FootOnly"));
    Check(O.Remaining==O.Total&&!P.Load&&!G.Credits&&!G.Grade&&!G.Trips&&!G.Purchased(),TEXT("New Vesper shift without test inventory"));
    const bool ExportSurvey=FParse::Param(FCommandLine::Get(),TEXT("ExportSurvey"));
    if(ExportSurvey)
    {
        FString Counts;
        for(int I=0;I<SiteCount;++I) Counts+=FString::Printf(TEXT("%s%d"),I?TEXT(","):TEXT(""),O.Sites[I].MaxCount);
        UE_LOG(LogTemp,Display,TEXT("SUNTEST SURVEY total=%d sites=[%s]"),O.Total,*Counts);
    }
    const FString Slot=TEXT("SunskimTest_")+FGuid::NewGuid().ToString(EGuidFormats::Digits);
    constexpr float Step=.10f;
    int Hertz=10;
    FParse::Value(FCommandLine::Get(),TEXT("JourneyHz="),Hertz);
    const int Substeps=FMath::Clamp(FMath::DivideAndRoundUp(Hertz,10),1,24);
    UE_LOG(LogTemp,Display,TEXT("SUNTEST JOURNEY input_hz=10 simulation_hz=%d foot=%d"),Substeps*10,int(Foot));
    constexpr int Limit=20*3600*10;
    int ByRig[VehicleCount+1]={},ByTool[ToolCount]={};
    int Frames=0,Idle=0,Reposition=0,Revisits=0,Resumes=0,Last=0,Manual=0,Remote=0,Changes=0,InCadence=0;
    double StartGrade=0.,MinGrade=1e9,MaxGrade=0.;
    FRandomStream Random(420);
    Interaction(EOrder::AutoTune);
    auto Travel=[&]()
    {
        int Next=0;
        for(int I=1;I<SiteCount;++I) if(O.SiteProgress(I)<O.SiteProgress(Next)) Next=I;
        Interaction(EOrder::Travel,Next);
        ++Reposition;Idle=0;
    };
    for(;Frames<Limit&&O.Remaining>0;++Frames)
    {
        FDrive In;
        if(!P.Returning()&&(P.Load>=G.Capacity(P.Vehicle)||Idle>27))
        {
            if(P.Load)
            {
                if(O.RemoteReady()) {Interaction(EOrder::Remote);++Remote;}
                else if(!O.CanSell(P))
                {
                    Interaction(EOrder::Home);
                    if(!P.Returning()) {Check(false,TEXT("Full tank shuttle accepted"));break;}
                }
                else
                {
                    Interaction(EOrder::Use);++Manual;
                    if(P.Load) {Check(false,TEXT("Local cargo delivered"));break;}
                    if(P.bCanResume&&Idle<12&&Manual%3) {Interaction(EOrder::Home);++Revisits;}
                    else Travel();
                }
            }
            else Travel();
        }
        if(!P.Returning()&&!P.Load&&Idle>27) Travel();
        const int Before=P.Load;
        if(!P.Returning())
        {
            In.bFire=true;In.Move.Y=1.;
            if(Idle>0||Frames%13==0)
            {
                const int SampleId=O.Nearest(P.Up);
                if(SampleId>=0)
                {
                    const FVector N=FVector(O.Centers[SampleId]).GetSafeNormal();
                    const FVector Heading=Reject(N,P.Up).GetSafeNormal();
                    const double Range=Distance(P.Up,N);
                    double Angle=FMath::RadiansToDegrees(FMath::Atan2(P.Right()|Heading,P.Front|Heading));
                    if(Range<185.&&Idle<2) Angle=Random.FRandRange(-52.f,52.f);
                    In.Look.X=FMath::Clamp(Angle,-51.,51.);
                    In.bRun=Range>600.;
                }
                if(Idle>8) In.bJump=true;
                if(Idle>14) In.Look.X=37.;
            }
            In.Look.Y=FMath::Clamp((P.Vehicle?-16.:-41.)-P.Pitch,-15.,15.);
        }
        In.Look/=Substeps;
        for(int S=0;S<Substeps;++S)
        {
            const float Dt=Step/Substeps;
            O.Move(P,In,Dt);O.Work(P,Dt);O.Update(Dt);O.Changes.Reset();
            In.bJump=false;
        }
        if(P.Load>Before)
        {
            ByRig[P.Vehicle]+=P.Load-Before;
            if(!P.Vehicle) ByTool[P.Tool]+=P.Load-Before;
            Idle=0;
        }
        else if(!P.Returning()&&P.Load<G.Capacity(P.Vehicle)) ++Idle;
        if(G.Grade!=Last)
        {
            const double Length=O.Elapsed-StartGrade;
            StartGrade=O.Elapsed;MinGrade=FMath::Min(MinGrade,Length);MaxGrade=FMath::Max(MaxGrade,Length);
            InCadence+=Length>=300.&&Length<=600.;
            UE_LOG(LogTemp,Display,TEXT("SUNTEST JOURNEY grade=%02d blueprint=%s period=%.1fs elapsed=%.1fs active=%.1fs restored=%.4f%% ranks=%d shipped=%d"),
                G.Grade,Campaign::Title[G.Grade],Length,O.Elapsed,O.ActiveSeconds,100.*O.Progress(),G.Purchased(),G.Shipped);
            for(int I=1;I<ToolCount;++I) if(Campaign::ToolGrade[I]==G.Grade) Interaction(EOrder::SelectTool,I);
            if(!Foot) for(int I=1;I<=VehicleCount;++I) if(Campaign::VehicleGrade[I]==G.Grade) Interaction(EOrder::Ride,I);
            if(G.Grade%12==0&&G.Grade<72)
            {
                FOrbit Copy;Copy.Init();
                FPilot Other;
                bool Ok=O.Save(P,Slot)&&Copy.Load(Other,Slot)&&Copy.CellsLeft==O.CellsLeft&&Copy.Gear.Purchased()==G.Purchased()
                    &&Copy.Gear.Credits==G.Credits&&Copy.Gear.Shipped==G.Shipped&&Other.Vehicle==P.Vehicle&&Other.Load==P.Load
                    &&Copy.ActiveSeconds==O.ActiveSeconds;
                Check(Ok,TEXT("Mid-campaign exact profile round-trip"));
                if(!Ok) break;
                O=MoveTemp(Copy);P=Other;++Resumes;
            }
            Last=G.Grade;++Changes;
        }
    }
    if(P.Load&&O.RemoteReady()) {Interaction(EOrder::Remote);++Remote;O.Update(Step);}
    int UsedRigs=0,UsedTools=0;
    for(int Qty:ByRig) UsedRigs+=Qty>0;
    for(int Qty:ByTool) UsedTools+=Qty>0;
    Check(Manual>0&&Revisits>0&&Remote>0,TEXT("Used physical delivery and return to strip, then late remote delivery"));
    Check(UsedTools==ToolCount&&UsedRigs==(Foot?1:VehicleCount+1),TEXT("All eight tools and requested fleet modes collect real cargo"));
    Check(Resumes==5&&Changes==72&&G.Grade==72&&G.Purchased()==Campaign::Ranks,TEXT("All blueprints and 2304 fitted ranks during a normal shift"));
    Check(O.ActiveSeconds>=28800.&&MinGrade>=419.,TEXT("Active cleaning cannot finish in under eight hours"));
    Check(InCadence==Campaign::Grades,TEXT("Every blueprint arrives in five to ten simulated minutes"));
    Check(!O.Remaining&&G.Claimed==63&&O.Progress()==1.f,TEXT("Live cleaning and drones reach 100 percent"));
    Check(G.Shipped+O.Polished==O.Total&&P.Valid()&&G.Valid(),TEXT("Surface, freight and cargo accounting agree at completion"));
    // ExportSurvey leaves the completed test slot for the guide builder.
    // Its coverage bits now identify the original playable cells on all faces.
    if(ExportSurvey&&CheckFailures==PriorFailures)
    {
        Check(O.Save(P,Slot),TEXT("Completed test slot for terrain survey"));
    }
    UE_LOG(LogTemp,Display,TEXT("SUNTEST JOURNEY result frames=%d simulated=%.1fs active=%.2fs wall=%.2fs left=%d balance=%d shipments=%d travel=%d return=%d manual=%d remote=%d cadence=%d/72 min=%.1f max=%.1f tools=%d rigs=%d"),
        Frames,O.Elapsed,O.ActiveSeconds,FPlatformTime::Seconds()-Started,O.Remaining,G.Credits,G.Trips,Reposition,Revisits,Manual,Remote,InCadence,MinGrade,MaxGrade,UsedTools,UsedRigs);
    UE_LOG(LogTemp,Display,TEXT("SUNTEST END failures=%d journey=%d"),CheckFailures,CheckFailures-PriorFailures);
}
#endif
