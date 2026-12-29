#include "SunGame.h"
#if !UE_BUILD_SHIPPING
#include "Engine/World.h"
#include "SunStage.h"
#include "Misc/CommandLine.h"
#include "Misc/Crc.h"
#include "HAL/PlatformMisc.h"

using namespace Sun;
void ASunPlayer::TestCrew(float Dt)
{
    const bool Guest=FParse::Param(FCommandLine::Get(),TEXT("CrewGuest"));
    const bool Drop=FParse::Param(FCommandLine::Get(),TEXT("HostEnds"));
    FOrbit& O=*Orb;
    auto& G=O.Gear;
    const int Cost=Campaign::RankCost(O.Total,0);
    const bool Finale=FParse::Param(FCommandLine::Get(),TEXT("CrewFinale"));
    const bool Large=FParse::Param(FCommandLine::Get(),TEXT("CrewLarge"));
    constexpr int LastLoadSize=2400;
    const int SeedCount=Finale?Campaign::Threshold(O.Total,Campaign::Grades)-LastLoadSize:Large?O.Total/2:169000;
    const int FinalPaid=SeedCount+Sectors*Campaign::SectorReward+LastLoadSize*4/5;
    if(Finale&&(TestStep>0||Guest))
    {
        if(Guest&&!HasAuthority()&&bReady&&TestStep==0&&O.Cleaned()==SeedCount&&G.Grade==71&&O.RemoteReady())
        {
            Interaction(EOrder::Travel,71);TestStep=1;
            UE_LOG(LogTemp,Display,TEXT("SOLARNET GUEST FINAL READY cleaned=%d"),O.Cleaned());
        }
        if(Guest&&TestStep==1&&FaceAt(Pilot.Up)==5)
        {
            TestStep=2;Keys.bContinuous=true;Keys.Pressed.Add(EKeys::W);
        }
        if(Guest&&TestStep==2&&O.Remaining==0&&G.Grade==72&&Pilot.Load==LastLoadSize&&O.Polished==O.Total-SeedCount-LastLoadSize)
        {
            Keys.Release();
            Interaction(EOrder::Remote);TestStep=3;
        }
        if(TestStep<4&&G.Grade==72&&G.Trips==1&&G.Credits==FinalPaid&&G.Claimed==63&&G.Shipped+O.Polished==O.Total&&O.Remaining==0)
        {
            UE_LOG(LogTemp,Display,TEXT("SOLARNET %s FINAL PASS shipped=%d polished=%d credits=%d surface=%08x"),
                Guest?TEXT("GUEST"):TEXT("HOST"),G.Shipped,O.Polished,G.Credits,FCrc::MemCrc32(O.Cleared.GetData(),O.Cleared.Num()));
            FrameShot(Guest?TEXT("GuestFinal"):TEXT("HostFinal"));
            TestStep=4;BlockUntil=TestClock+(Guest?1.4f:4.2f);
        }
        if(TestStep==4&&TestClock>BlockUntil) FPlatformMisc::RequestExit(false);
        else if(TestClock>62.f)
        {
            UE_LOG(LogTemp,Error,TEXT("SOLARNET FINAL TIMEOUT guest=%d step=%d cargo=%d remaining=%d polished=%d credits=%d expected=%d"),
                int(Guest),TestStep,Pilot.Load,O.Remaining,O.Polished,G.Credits,FinalPaid);
            FPlatformMisc::RequestExit(false);
        }
        return;
    }
    if(!Guest)
    {
        if(TestStep==0&&TestClock>1.f)
        {
            // Seed a deliberately scattered snapshot that needs many
            // reliable chunks, rather than exercising only a pristine join.
            FRandomStream Random(3601);
            if(Finale)
            {
                for(int I=0;I<Cells&&O.Cleaned()<SeedCount;++I) O.Expose(I,false);
            }
            else
            {
                // RandRange uses single-precision fractions. At this map
                // size they cannot address enough cells for a half-full test.
                while(O.Cleaned()<SeedCount) O.Expose(int(Random.GetUnsignedInt()%uint32(Cells)),false);
            }
            G.Credits=G.Shipped=O.Cleaned();
            if(!Finale)
            {
                G.Cores[0]=63;O.RebuildBlocks();
                Options.Finish=1;
            }
            O.FinishParts();LastGrade=G.Grade;
            FURL URL;URL.Port=17873;URL.Map=GetWorld()->GetMapName();
            bool Live=GetWorld()->GetNetDriver()||GetWorld()->Listen(URL);
            UE_LOG(LogTemp,Display,TEXT("SOLARNET LISTEN %d"),int(Live));
            StartShift();TestStep=1;Pilot.Warp(FVector::UpVector,FVector::ForwardVector);
            PreviousCount=O.Remaining;
            if(Finale) return;
        }
        if(TestStep==1)
        {
            for(auto It=GetWorld()->GetPlayerControllerIterator();It;++It)
            {
                auto* PC=Cast<ASunPlayer>(It->Get());
                if(PC&&PC->bReceiving)
                {
                    int Rest=O.Remaining;
                    O.Brush(O.Sites[71].N,2520.,3);
                    int Count=Rest-O.Remaining;
                    G.Shipped+=Count;G.Credits+=Count;
                }
            }
            if(Crew.Num()>1)
            {
                UE_LOG(LogTemp,Display,TEXT("SOLARNET HOST crew=%d replay=%d"),Crew.Num(),PreviousCount-O.Remaining);
                TestStep=2;
            }
        }
        if(TestStep==2&&O.InTransit()>0&&Crew.ContainsByPredicate([this](const FSunPose& Other)
            {return Other.Id!=Id&&Other.Finish==2;}))
        {
            UE_LOG(LogTemp,Display,TEXT("SOLARNET HOST PAINT PASS guest finish=2"));
            UE_LOG(LogTemp,Display,TEXT("SOLARNET HOST BELT PASS in transit=%d"),O.InTransit());
            TestStep=3;
        }
        if(TestStep==3&&G.R[0]==1&&G.Trips==2&&O.Cleaned()==G.Shipped&&G.Credits==G.Shipped-Cost)
        {
            UE_LOG(LogTemp,Display,TEXT("SOLARNET HOST PASS trips=%d dust=%d credits=%d"),G.Trips,O.Remaining,G.Credits);
            FrameShot(TEXT("Host"));TestStep=4;BlockUntil=TestClock+2.7f;
        }
        if(Drop&&TestStep==4&&TestClock>BlockUntil)
        {
            UE_LOG(LogTemp,Display,TEXT("SOLARNET HOST LEAVING"));
            FPlatformMisc::RequestExit(false);
        }
        if(!Drop&&TestStep==4&&Crew.Num()==1&&Pilot.Load>0&&G.Trips==2&&G.Shipped+Pilot.Load==O.Cleaned()&&G.Credits==G.Shipped-Cost)
        {
            UE_LOG(LogTemp,Display,TEXT("SOLARNET LOGOUT PASS unshipped=%d moved to host, trips=%d"),Pilot.Load,G.Trips);
            FPlatformMisc::RequestExit(false);
        }
    }
    else if(!HasAuthority()&&bReady)
    {
        if(!TestStep&&Id>0&&G.Credits==O.Cleaned()&&O.Cleaned()>SeedCount)
        {
            UE_LOG(LogTemp,Display,TEXT("SOLARNET GUEST SYNC PASS crew=%d replay=%d"),Crew.Num(),O.Cleaned()-SeedCount);
            Options.Finish=2;
            Interaction(EOrder::Upgrade,0);Interaction(EOrder::Build,0);
            TestStep=1;BlockUntil=TestClock+.4f;
        }
        if(TestStep==1&&TestClock>BlockUntil&&G.R[0]==1&&O.Lines.Num()==1&&G.Credits==G.Shipped-Cost&&
            Crew.ContainsByPredicate([this](const FSunPose& Other){return Other.Id!=Id&&Other.Finish==1;}))
        {
            UE_LOG(LogTemp,Display,TEXT("SOLARNET GUEST PAINT PASS host finish=1"));
            UE_LOG(LogTemp,Display,TEXT("SOLARNET GUEST UPGRADE PASS"));
            TestStep=2;Keys.bContinuous=true;
        }
        if(TestStep==2&&Pilot.Load>24)
        {
            Keys.Release();ServerPose(CurrentPose());Interaction(EOrder::Use);TestStep=3;
            Options.bThird=true;Pilot.Pitch=-24.f;bReframe=true;BlockUntil=TestClock+.31f;
        }
        if(TestStep==3&&TestClock>BlockUntil&&O.InTransit()>0&&Pilot.Load==0&&G.Trips==0&&G.Shipped+O.InTransit()==O.Cleaned()
            &&Stage->Parts.Contains(TEXT("freight/ore0"))&&Stage->Parts.FindChecked(TEXT("freight/ore0"))->IsVisible())
        {
            UE_LOG(LogTemp,Display,TEXT("SOLARNET GUEST BELT PASS cargo=%d"),O.InTransit());
            FrameShot(TEXT("CrewConveyor"));TestStep=4;
        }
        if(TestStep==4&&G.Trips==1&&G.Shipped==O.Cleaned())
        {
            Interaction(EOrder::Travel,71);TestStep=5;
        }
        if(TestStep==5&&FaceAt(Pilot.Up)==5)
        {
            Keys.bContinuous=true;Keys.Pressed.Add(EKeys::A);TestStep=6;
        }
        if(TestStep==6&&Pilot.Load>29&&G.Shipped+Pilot.Load==O.Cleaned())
        {
            UE_LOG(LogTemp,Display,TEXT("SOLARNET GUEST CLEAN PASS load=%d remaining=%d"),Pilot.Load,O.Remaining);
            Keys.Release();
            Interaction(EOrder::Remote);Interaction(EOrder::Travel,7);TestStep=7;BlockUntil=TestClock+.45f;
        }
        if(TestStep==7&&TestClock>BlockUntil&&Pilot.Load>0&&G.Trips==1&&FaceAt(Pilot.Up)==5)
        {
            UE_LOG(LogTemp,Display,TEXT("SOLARNET GUEST LOCK PASS"));
            Interaction(EOrder::Home);TestStep=8;BlockUntil=TestClock+.5f;
        }
        if(TestStep==8&&TestClock>BlockUntil&&O.CanSell(Pilot))
        {
            Interaction(EOrder::Use);TestStep=9;
        }
        if(TestStep==9&&G.Trips==2&&Pilot.Load==0&&G.Credits==G.Shipped-Cost&&G.Shipped==O.Cleaned())
        {
            UE_LOG(LogTemp,Display,TEXT("SOLARNET GUEST SELL PASS credits=%d"),G.Credits);
            FrameShot(TEXT("Client"));
            TestStep=10;BlockUntil=TestClock+1.f;
        }
        if(!Drop&&TestStep==10&&TestClock>BlockUntil)
        {
            TestStep=11;Keys.Pressed.Add(EKeys::S);Keys.bContinuous=true;
        }
        if(!Drop&&TestStep==11&&Pilot.Load>30) FPlatformMisc::RequestExit(false);
    }
    if(Drop&&Guest&&HasAuthority()&&Screen==EScreen::Title)
    {
        if(TestStep==0&&TestClock>.69f&&!Toast.IsEmpty())
        {
            FrameShot(TEXT("Disconnected"));
            UE_LOG(LogTemp,Display,TEXT("SOLARNET GUEST RETURN PASS '%s'"),*Toast);
            BlockUntil=TestClock+.35f;TestStep=1;
        }
        if(TestStep==1&&TestClock>BlockUntil) FPlatformMisc::RequestExit(false);
    }
    if(TestClock>75||(Guest&&HasAuthority()&&TestClock>10))
    {
        UE_LOG(LogTemp,Error,TEXT("SOLARNET TIMEOUT guest=%d ready=%d id=%d step=%d crew=%d cargo=%d shipped=%d credits=%d left=%d belt=%d"),
            int(Guest),int(bReady),Id,TestStep,Crew.Num(),Pilot.Load,G.Shipped,G.Credits,O.Remaining,O.InTransit());
        FPlatformMisc::RequestExit(false);
    }
}
#endif
