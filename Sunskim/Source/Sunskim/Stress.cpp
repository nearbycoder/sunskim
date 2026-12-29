#include "SunGame.h"
#if !UE_BUILD_SHIPPING
#include "HAL/PlatformMisc.h"
#include "HAL/FileManager.h"
#include "Engine/World.h"
#include "Engine/GameViewportClient.h"
#include "Misc/FileHelper.h"
#include "Misc/CommandLine.h"
#include "Misc/Paths.h"

using namespace Sun;
void RunSunskimEndurance(ASunPlayer& PC);
void ASunPlayer::TestStress(float Dt)
{
    if(TestClock<2.0f) return;
    static const bool Endurance=FParse::Param(FCommandLine::Get(),TEXT("LongShift"));
    if(Endurance) {RunSunskimEndurance(*this);return;}
    // Force a known inventory for repeatable input and rendering loads. This
    // profile exists only in memory and is never compiled into a shipping game.
    if(!bRunning)
    {
        Options=FOptions{};
        if(FParse::Param(FCommandLine::Get(),TEXT("UncappedRun"))) {Options.Frame=4;Options.Apply();}
        StartShift();
        auto& Gear=Orb->Gear;
        Gear.Grade=60;for(int& Rank:Gear.R) Rank=132;
        Pilot.Tool=2;
        Keys.bContinuous=true;Keys.Pressed.Add(EKeys::W);
        Keys.bRunLock=true;
        BlockUntil=TestClock+.95f;
        TestStep=-1;
        Durations.Reserve(22000);
        return;
    }
    if(TestClock<BlockUntil) return;
    const float T=TestClock-BlockUntil;
    constexpr int Phases=8;
    const TCHAR* Names[]={TEXT("Vortex"),TEXT("Bumble"),TEXT("Manta"),TEXT("Kestrel"),TEXT("Mule"),TEXT("Strata"),TEXT("Aurora"),TEXT("Plasma array")};
    const int Phase=int(T/8.f);
    if(Phase!=TestStep)
    {
        if(TestStep>=0)
        {
            int Count=Orb->Total-Orb->Remaining-PreviousCount;
            UE_LOG(LogTemp,Display,TEXT("SUNTEST STRESS %s restored=%d cargo=%d cumulative_frames=%d"),Names[TestStep],Count,Pilot.Load,Durations.Num());
            if(Count<=0) ++CheckFailures;
            PreviousCount+=Count;
        }
        if(Phase>=Phases)
        {
            FString Csv=TEXT("frame,time_ms\n");
            int Late=0,Slow=0;
            double Sum=0;
            for(int i=0;i<Durations.Num();++i)
            {
                const auto Ms=Durations[i];
                Csv+=FString::Printf(TEXT("%d,%.4f\n"),i,Ms);
                if(Ms>16.67f) ++Late;
                if(Ms>33.34f) ++Slow;
                Sum+=Ms;
            }
            if(FParse::Value(FCommandLine::Get(),TEXT("SolarDir="),CheckDir))
            {
                IFileManager::Get().MakeDirectory(*CheckDir,true);
                FFileHelper::SaveStringToFile(Csv,*(CheckDir/TEXT("Timing.csv")),FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM);
            }
            Durations.Sort();
            int Count=Durations.Num();
            if(Count>1)
            {
                UE_LOG(LogTemp,Display,TEXT("SUNTEST STRESS n=%d seconds=%.3f average_fps=%.2f p50=%.3fms p95=%.3fms p99=%.3fms p999=%.3fms max=%.3fms over16ms=%d over33ms=%d dust=%d distance=%.2fm"),
                    Count,Sum*.001,Count*1000./Sum,Durations[int(.50*Count)],Durations[int(.95*Count)],Durations[int(.99*Count)],Durations[int(.999*Count)],Durations.Last(),Late,Slow,Orb->Total-Orb->Remaining,Pilot.Travel/100.f);
            }
            if(Count<40||Pilot.Travel<30000||Orb->Total-Orb->Remaining<8000||!Pilot.Valid()||!Orb->Gear.Valid()) ++CheckFailures;
            UE_LOG(LogTemp,Display,TEXT("SUNTEST END failures=%d"),CheckFailures);
            FPlatformMisc::RequestExit(false);return;
        }
        TestStep=Phase;
        if(Pilot.Load)
        {
            // Isolate each stress route. The separate journey test exercises
            // physical shuttles without skipping the flight.
            Pilot.Warp(Landing(530.,-260.),FVector::ForwardVector);
            Interaction(EOrder::Use);
        }
        if(Phase>=1&&Phase<=6) Interaction(EOrder::Ride,Phase);
        if(Phase==7) Interaction(EOrder::SelectTool,7);
        Interaction(EOrder::Travel,(Phase%6)*SitesPerSector+Phase);
        Pilot.Pitch=-18;
        Keys.bContinuous=true;
        Keys.bRunLock=true;
        Keys.Pressed.Add(EKeys::W);
        CheckPosition=Pilot.Up;
    }
    Durations.Add(Dt*1000.f);
    const double Turn=18.*FMath::Cos(T*1.7)+FMath::Sin(T*.211)*56.;
    Keys.Mouse=FVector2D(Turn*Dt/.126,(4.1*FMath::Sin(T*1.4)-18-Pilot.Pitch)/.126);
    if(FMath::Fmod(T,3.1f)<=Dt&&Pilot.Lift==0) Keys.bJump=true;
    if(FMath::Fmod(T,7.85f)<=Dt) Pulse();
    if(FMath::Fmod(T,1.35f)<=Dt)
    {
        if(Distance(CheckPosition,Pilot.Up)<200)
        {
            Keys.Mouse.X+=118/.126;
            Keys.bJump=true;
        }
        CheckPosition=Pilot.Up;
    }
}
#endif
