#include "SunGame.h"
#if !UE_BUILD_SHIPPING
#include "Engine/Engine.h"
#include "Engine/GameViewportClient.h"
#include "HAL/PlatformMemory.h"
#include "HAL/PlatformMisc.h"
#include "HAL/PlatformTime.h"
#include "Misc/CommandLine.h"

using namespace Sun;
namespace
{
// A disposable, single-player campaign under the real game loop. The pilot
// supplies controls and ordinary actions. The renderer, level, clock, dust
// and inventory are advanced exclusively by the game's normal ticks.
struct FShiftRun
{
    FRandomStream Random{421};
    TFuture<bool> Writing;
    const FString Slot=TEXT("SunskimTest_")+FGuid::NewGuid().ToString(EGuidFormats::Digits);
    const bool Smoke=FParse::Param(FCommandLine::Get(),TEXT("LongSmoke"));
    const bool UsePlans=FParse::Param(FCommandLine::Get(),TEXT("PlanShift"));
    const bool Replay=Smoke&&FParse::Param(FCommandLine::Get(),TEXT("RetryHandoff"));
    double InitialTime=0;
    int InitialDust=0,InitialSent=0,InitialLoad=0;
    int Plans=0,PlanGrade=INDEX_NONE,PlanMask=0;
    double Opened=0;
    double Start=0,LastProgress=0,LastTurn=-2,LastGrade=0,LastWrite=-1,NextSample=5,Photo=0,Ending=0;
    int Frames=0,Grade=0,Previous=0,Event=0,Writes=0,Reads=0,OnTime=0,Local=0,Belt=0,Remote=0;
    int ToolMask=0,RigMask=0;
    double LastTry=-1,Blocked=0;
    bool Finished=false;
    bool AwaitingSale=false;
    int PartialSales=0;

    void Check(ASunPlayer& C,bool Pass,const TCHAR* What)
    {
        if(Pass) return;
        ++C.CheckFailures;
        UE_LOG(LogTemp,Error,TEXT("SUNTEST FAIL endurance %s"),What);
    }
    void Join(ASunPlayer& C)
    {
        if(Writing.IsValid()) Check(C,Writing.Consume(),TEXT("asynchronous save"));
    }
    void Checkpoint(ASunPlayer& C)
    {
        Join(C);
        auto& O=*C.Orb;
        const auto& G=O.Gear;
        FOrbit Copy;
        Copy.Init();
        FPilot Other;
        const bool Good=O.Save(C.Pilot,Slot)&&Copy.Load(Other,Slot)&&Copy.CellsLeft==O.CellsLeft&&
            Copy.Elapsed==O.Elapsed&&Copy.ActiveSeconds==O.ActiveSeconds&&Copy.Gear.Purchased()==G.Purchased()&&
            Copy.Gear.bAuto==G.bAuto&&FMemory::Memcmp(Copy.Gear.R,G.R,sizeof G.R)==0&&
            Copy.Gear.Credits==G.Credits&&Copy.Gear.Shipped==G.Shipped&&Copy.InTransit()==O.InTransit()&&
            Copy.Lines.Num()==O.Lines.Num()&&Copy.Depots.Num()==O.Depots.Num()&&Other.Load==C.Pilot.Load&&
            Other.Vehicle==C.Pilot.Vehicle&&Other.Tool==C.Pilot.Tool;
        Check(C,Good,TEXT("reopened checkpoint"));
        if(Good) ++Reads;
        LastWrite=O.Elapsed;Event=O.Event;
    }
    void End(ASunPlayer& C)
    {
        if(Finished) return;
        Join(C);
        Finished=true;
        const auto& O=*C.Orb;
        const auto& G=O.Gear;
        const double Wall=FPlatformTime::Seconds()-Start;
        Check(C,Wall+.25>=O.Elapsed-InitialTime,TEXT("simulation ahead of real time"));
        Check(C,Writes>0&&Reads>0&&G.Trips>0&&G.Purchased()>0,TEXT("no deliveries or saves"));
        if(Smoke) Check(C,PartialSales>0,TEXT("partial tank shuttle handoff"));
        if(Replay)
        {
            Check(C,G.Shipped>=InitialSent+InitialLoad&&O.Cleaned()>InitialDust,TEXT("recovered delivery and resumed sweeping"));
            UE_LOG(LogTemp,Display,TEXT("SUNTEST RECOVERY prior=%d cargo=%d priorSent=%d collected=%d sent=%d"),
                InitialDust,InitialLoad,InitialSent,O.Cleaned()-InitialDust,G.Shipped-InitialSent);
        }
        if(UsePlans) Check(C,Plans>0&&(Smoke||(PlanMask==15&&G.bAuto)),TEXT("workshop plan coverage"));
        if(!Smoke)
        {
            Check(C,O.ActiveSeconds>=28800&&Wall>=28800,TEXT("eight hours of active cleaning"));
            Check(C,G.Grade==72&&O.Remaining==0&&G.Claimed==63&&G.Purchased()==Campaign::Ranks,TEXT("final progression"));
            Check(C,Local>0&&Belt>0&&Remote>0&&Reads>=12&&Writes>1200,TEXT("delivery and checkpoint coverage"));
            Check(C,ToolMask==(1<<ToolCount)-1&&RigMask==(1<<(VehicleCount+1))-1,TEXT("all tools and rigs"));
            Check(C,C.bWon&&C.Screen==EScreen::Victory,TEXT("victory screen"));
        }
        UE_LOG(LogTemp,Display,TEXT("SUNTEST END failures=%d endurance=%s frames=%d elapsed=%.3f wall=%.3f active=%.3f cleaned=%d total=%d grades=%d cadence=%d ranks=%d trips=%d local=%d belt=%d remote=%d lines=%d relays=%d saves=%d reopens=%d tools=%d rigs=%d shipped=%d carried=%d transit=%d polished=%d"),
            C.CheckFailures,Replay?TEXT("recovery"):Smoke?TEXT("smoke"):TEXT("complete"),Frames,O.Elapsed,Wall,O.ActiveSeconds,O.Cleaned(),O.Total,Grade,OnTime,G.Purchased(),
            G.Trips,Local,Belt,Remote,O.Lines.Num(),O.Depots.Num()-Sectors,Writes,Reads,ToolMask,RigMask,G.Shipped,C.Pilot.Load,O.InTransit(),O.Polished);
        FPlatformMisc::RequestExit(false);
    }
    void Tick(ASunPlayer& C)
    {
        if(Finished) return;
        auto& O=*C.Orb;
        const auto& G=O.Gear;
        auto& P=C.Pilot;
        auto& K=C.Keys;
        const double T=O.Elapsed;
        if(!Start)
        {
            FString Dir;
            Check(C,C.bSkipSave&&!C.bRunning&&C.GetNetMode()==NM_Standalone&&FParse::Param(FCommandLine::Get(),TEXT("RenderOffscreen"))
                &&FParse::Value(FCommandLine::Get(),TEXT("SolarDir="),Dir)&&!Dir.IsEmpty()&&!P.Load&&!O.Cleaned()&&!G.Purchased(),TEXT("isolated fresh shift"));
            if(C.CheckFailures) {End(C);return;}
            // Keep the overnight test inexpensive. Frame pacing benchmarks
            // are independent, shorter tests in Stress.cpp.
            GEngine->SetMaxFPS(16.f);
            Start=FPlatformTime::Seconds();
            if(Replay)
            {
                // Read only a copy in the disposable test folder. All new
                // saves still use the unique slot generated for this run.
                Check(C,!UsePlans&&O.Load(P,TEXT("SunskimTest_Handoff"))&&!P.Returning()&&!O.CanSell(P)&&
                    P.Load>=2500&&P.Load<G.Capacity(P.Vehicle)&&!O.RemoteReady()&&!O.InTransit()&&
                    G.Purchased()>0,TEXT("expected a partial tank away from a relay"));
                if(C.CheckFailures) {End(C);return;}
                InitialTime=LastGrade=LastProgress=O.Elapsed;
                InitialDust=Previous=O.Cleaned();
                InitialLoad=P.Load;InitialSent=G.Shipped;Grade=G.Grade;
                NextSample+=InitialTime;
            }
            C.StartShift();
            if(!UsePlans&&!Replay) C.Interaction(EOrder::AutoTune);
            UE_LOG(LogTemp,Display,TEXT("SUNTEST LIVE start total=%d cap=16 smoke=%d"),O.Total,int(Smoke));
            Photo=InitialTime+6.;
            return;
        }
        ++Frames;
        const double Wall=FPlatformTime::Seconds()-Start;
        Check(C,G.Shipped+P.Load+O.InTransit()+O.Polished==O.Cleaned(),TEXT("lost cargo"));
        Check(C,T-LastGrade<1800&&Wall<13.*3600.&&(!Smoke||Wall<180.),TEXT("stalled shift"));
        if(Writing.IsValid()&&Writing.IsReady()) Join(C);
        if(C.CheckFailures) {End(C);return;}
        if(Ending)
        {
            if(Wall>Ending+2.5&&!FScreenshotRequest::IsScreenshotRequested()) End(C);
            return;
        }
        if(T>=NextSample)
        {
            const uint64 Bytes=FPlatformMemory::GetStats().UsedPhysical;
            UE_LOG(LogTemp,Display,TEXT("SUNTEST LIVE sample time=%.3f wall=%.3f active=%.3f grade=%d cleaned=%d saves=%d reopens=%d frames=%d rssMiB=%d"),
                T,Wall,O.ActiveSeconds,G.Grade,O.Cleaned(),Writes,Reads,Frames,int(Bytes/1048576));
            NextSample+=300;
        }
        if(Photo>0&&T>=Photo&&!FScreenshotRequest::IsScreenshotRequested())
        {
            C.FrameShot(FString::Printf(TEXT("Shift%02d"),Grade));Photo=0;
        }
        if(O.Cleaned()>Previous)
        {
            LastProgress=T;
            RigMask|=1<<P.Vehicle;
            if(!P.Vehicle) ToolMask|=1<<P.Tool;
        }
        Previous=O.Cleaned();
        if(Grade!=G.Grade)
        {
            const double Period=T-LastGrade;
            Check(C,G.Grade==Grade+1&&Period>=419.9,TEXT("grade order or throughput"));
            OnTime+=int(Period>=300&&Period<=600);
            Grade=G.Grade;LastGrade=T;
            UE_LOG(LogTemp,Display,TEXT("SUNTEST LIVE grade=%d period=%.3f elapsed=%.3f wall=%.3f active=%.3f restored=%d ranks=%d trips=%d lines=%d relays=%d"),
                Grade,Period,T,Wall,O.ActiveSeconds,O.Cleaned(),G.Purchased(),G.Trips,O.Lines.Num(),O.Depots.Num()-Sectors);
            if(Grade%6==0&&O.Remaining>0) {Checkpoint(C);Photo=T+1.;}
            for(int I=1;I<ToolCount;++I) if(Campaign::ToolGrade[I]==Grade) C.Interaction(EOrder::SelectTool,I);
            for(int I=1;I<=VehicleCount;++I) if(Campaign::VehicleGrade[I]==Grade) C.Interaction(EOrder::Ride,I);
        }
        if(!O.Remaining||(Smoke&&T-InitialTime>70&&G.Trips>0))
        {
            K.Release();
            if(!O.Remaining&&!C.bWon) return;
            Checkpoint(C);
            C.FrameShot(Smoke?TEXT("FirstLoad"):TEXT("Restored"));
            Ending=Wall;
            return;
        }
        // A second pilot saves credits for one manual purchase per grade.
        // Wait for the real workshop HUD to draw its quote before pressing
        // the same buttons as a player. Auto-fit takes over for the finale.
        if(UsePlans&&C.Screen==EScreen::Workshop)
        {
            Check(C,Wall-Opened<5.,TEXT("workshop did not render"));
            if(Wall-Opened<.65||C.PlanOrder<=0) return;
            const FTuningPlan Quote=O.Quote(C.PlanFocus);
            const int Before=G.Credits;
            Check(C,C.PlanOrder==Quote.Order(),TEXT("visible quote changed"));
            C.Dispatch(Cmd::Balance);
            Check(C,Before-G.Credits==Quote.Cost&&G.Purchased()==Quote.Paid+Quote.Count,TEXT("manual plan payment"));
            for(int I=0;I<ShopItems;++I) Check(C,G.R[I]==Quote.Levels[I],TEXT("manual plan allocation"));
            ++Plans;PlanGrade=G.Grade;PlanMask|=1<<C.PlanFocus;
            UE_LOG(LogTemp,Display,TEXT("SUNTEST PLAN grade=%d priority=%d count=%d paid=%d cost=%d before=%d after=%d"),
                PlanGrade,C.PlanFocus,Quote.Count,Quote.Paid,Quote.Cost,Before,G.Credits);
            if(G.Grade>=Campaign::Grades-1) C.Dispatch(Cmd::AutoTune);
            C.Dispatch(Cmd::Back);
            Check(C,C.Screen==EScreen::Play,TEXT("return from manual purchase"));
            LastProgress=T;
            return;
        }
        if(UsePlans&&!G.bAuto&&G.Trips>0&&G.Grade>PlanGrade&&!P.Returning()&&O.Available()>0&&G.Credits>=O.Price())
        {
            K.Release();
            C.Dispatch(Cmd::Shop);
            C.Dispatch(Cmd::Priority);
            Check(C,C.Screen==EScreen::Workshop&&C.PlanFocus==(Plans+1)%Campaign::PlanCount,TEXT("cycle workshop priority"));
            Opened=Wall;
            if(Plans<4&&!FScreenshotRequest::IsScreenshotRequested())
                C.FrameShot(FString::Printf(TEXT("Plan%02d"),C.PlanFocus));
            return;
        }
        if(!Writing.IsValid()&&(T-LastWrite>=24.||Event!=O.Event))
        {
            Writing=O.SaveAsync(P,Slot);LastWrite=T;Event=O.Event;++Writes;
        }
        if(P.Returning()) {K.Release();LastProgress=T;return;}
        if(P.Lift<400&&O.NearestRelic(P.Up,P.Vehicle?450.:320.)>=0) C.Interaction(EOrder::Use);
        // Load a physical conveyor when a legal route is nearby. Use the
        // shuttle otherwise, and try field stations as new kits unlock.
        if(!AwaitingSale&&(!Smoke||Local)&&T-LastTry>.65&&P.Load>=FMath::Min(1600,G.Capacity(P.Vehicle)/2)&&O.Kits(true)>0&&!O.RemoteReady())
        {
            LastTry=T;
            FBelt Plan;
            FString Reason;
            if(O.PlanLine(P,Plan,Reason))
            {
                C.Interaction(EOrder::Build,0);
                const int Before=P.Load;
                C.Interaction(EOrder::Use);
                if(P.Load<Before) {++Belt;if(Belt==1) {Checkpoint(C);C.FrameShot(TEXT("MovingDust"));}}
            }
        }
        const double Idle=T-LastProgress;
        // The flight resets the idle timer. Keep the delivery intent until
        // the pilot actually unloads, even if the tank was only partly full.
        const bool TestHandoff=Smoke&&!Local&&P.Load>=2500&&!O.CanSell(P);
        if(AwaitingSale||TestHandoff||P.Load>=G.Capacity(P.Vehicle)||Idle>3.||(!Remote&&P.Load&&O.RemoteReady()))
        {
            K.Release();
            if(P.Load)
            {
                if(O.RemoteReady()&&!O.CanSell(P))
                {
                    C.Interaction(EOrder::Remote);
                    if(!P.Load) {++Remote;AwaitingSale=false;}
                }
                else
                {
                    FVector N;
                    if(!O.CanSell(P)&&O.Kits(false)>0&&O.CanDeploy(P,N)) C.Interaction(EOrder::Build,1);
                    if(!O.CanSell(P))
                    {
                        C.Interaction(EOrder::Home);
                        AwaitingSale=P.Returning();
                        return;
                    }
                    const int Cargo=P.Load;
                    C.Interaction(EOrder::Use);
                    if(P.Load) return;
                    if(AwaitingSale&&Cargo<G.Capacity(P.Vehicle))
                    {
                        ++PartialSales;
                        UE_LOG(LogTemp,Display,TEXT("SUNTEST HANDOFF grade=%d load=%d capacity=%d trip=%d"),
                            G.Grade,Cargo,G.Capacity(P.Vehicle),G.Trips);
                    }
                    AwaitingSale=false;
                    ++Local;
                    if(P.bCanResume&&Idle<1.2&&Local%3) {C.Interaction(EOrder::Home);return;}
                }
            }
            if(!P.Load)
            {
                AwaitingSale=false;
                int Next=0;
                for(int I=1;I<SiteCount;++I) if(O.SiteProgress(I)<O.SiteProgress(Next)) Next=I;
                C.Interaction(EOrder::Travel,Next);
                LastProgress=T;
            }
            return;
        }
        K.Pressed.Add(EKeys::W);K.bContinuous=true;
        if(Idle>.08||T-LastTurn>1.25)
        {
            LastTurn=T;
            const int Index=O.Nearest(P.Up);
            if(Index>=0)
            {
                const FVector N=FVector(O.Centers[Index]).GetSafeNormal();
                const FVector Aim=Reject(N,P.Up).GetSafeNormal();
                const double D=Distance(P.Up,N);
                double Turn=FMath::RadiansToDegrees(FMath::Atan2(P.Right()|Aim,P.Front|Aim));
                if(D<185&&Idle<.16) Turn=Random.FRandRange(-52.f,52.f);
                if(Idle>1.45) Turn=35.;
                const double Pitch=FMath::Clamp((P.Vehicle?-16.:-41.)-P.Pitch,-15.,15.);
                K.Mouse=FVector2D(FMath::Clamp(Turn,-46.,46.),Pitch)/.126;
                K.bRunLock=D>600;
                if(Idle>.8&&T-Blocked>1.) {K.bJump=true;Blocked=T;}
            }
        }
    }
};
}

void RunSunskimEndurance(ASunPlayer& PC)
{
    static FShiftRun Run;
    Run.Tick(PC);
}
#endif
