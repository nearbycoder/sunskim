#include "SunGame.h"
#if !UE_BUILD_SHIPPING
#include "Engine/World.h"
#include "Misc/CommandLine.h"
#include "HAL/PlatformMisc.h"
using namespace Sun;
void ASunPlayer::TestScale(float Dt)
{
    const bool Guest=FParse::Param(FCommandLine::Get(),TEXT("CrewGuest"));
    auto& G=Orb->Gear;
    if(!Guest&&TestStep==0&&TestClock>.5f)
    {
        FURL URL;
        URL.Port=17881;URL.Map=GetWorld()->GetMapName();
        const bool Live=GetWorld()->GetNetDriver()||GetWorld()->Listen(URL);
        UE_LOG(LogTemp,Display,TEXT("SOLARSCALE LISTEN %d size=%d"),int(Live),LoadCrew);
        StartShift();
        G.Grade=60;
        TestStep=1;
    }
    if(Guest&&!HasAuthority()&&bReady&&TestStep==0) TestStep=1;
    if(TestStep==1&&bReady&&Crew.Num()==LoadCrew&&G.HasRig(6)&&Id>0)
    {
        Interaction(EOrder::Ride,6);
        Interaction(EOrder::Travel,((Id+1)%6)*SitesPerSector+(Id%SitesPerSector));
        UE_LOG(LogTemp,Display,TEXT("SOLARSCALE READY id=%d players=%d"),Id,Crew.Num());
        TestStep=2;BlockUntil=TestClock+1.2f;
    }
    if(TestStep==2&&TestClock>BlockUntil&&Pilot.Vehicle==6)
    {
        Keys.Mouse.X=(Id*137%360)/.126;
        Keys.bContinuous=Keys.bRunLock=true;
        Keys.Pressed.Add(EKeys::W);
        TestStep=3;BlockUntil=TestClock+7.3f;
    }
    else if(TestStep==3)
    {
        Keys.Mouse.X=FMath::Sin(Id+TestClock*1.18)*72.*Dt/.126;
        if(TestClock>BlockUntil)
        {
            Keys.Release(); Pilot.bFiring=false;
            if(Guest&&!HasAuthority()) ServerPose(CurrentPose());
            BlockUntil=TestClock+1.3f;
            TestStep=4;
        }
    }
    if(TestStep==4&&TestClock>BlockUntil&&Pilot.Load>0)
    {
        PreviousCount=Pilot.Load;
        Interaction(EOrder::Remote);
        Interaction(EOrder::Home);
        TestStep=7;
    }
    if(TestStep==7&&Orb->CanSell(Pilot)&&Pilot.Load>0)
    {
        Interaction(EOrder::Use);TestStep=5;
    }
    if(TestStep==5&&G.Trips==LoadCrew&&G.Shipped==Orb->Total-Orb->Remaining&&Pilot.Load==0)
    {
        UE_LOG(LogTemp,Display,TEXT("SOLARSCALE PASS id=%d tank=%d shipped=%d balance=%d trips=%d left=%d"),Id,PreviousCount,G.Shipped,G.Credits,G.Trips,Orb->Remaining);
        TestStep=6;
        BlockUntil=TestClock+3.2f;
    }
    if(TestStep==6&&((Guest&&TestClock>BlockUntil)||(!Guest&&Crew.Num()==1)))
    {
        UE_LOG(LogTemp,Display,TEXT("SOLARSCALE DONE id=%d"),Id);
        FPlatformMisc::RequestExit(false);
    }
    if(TestClock>105.f||(Guest&&HasAuthority()&&TestClock>6.f))
    {
        UE_LOG(LogTemp,Error,TEXT("SOLARSCALE FAIL id=%d step=%d crew=%d tank=%d shipped=%d trips=%d remaining=%d"),Id,TestStep,Crew.Num(),Pilot.Load,G.Shipped,G.Trips,Orb->Remaining);
        FPlatformMisc::RequestExit(false);
    }
}
#endif
