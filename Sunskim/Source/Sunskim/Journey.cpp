#include "SunGame.h"
#include "HAL/PlatformTime.h"
#include "Misc/Paths.h"
#include "HAL/FileManager.h"

using namespace Sun;
#if !UE_BUILD_SHIPPING
void ASunPlayer::TestJourney()
{
    // No edits to the surface, inventory or account. Every purchase is funded by
    // an actual shipment. Movement and cleaning use the live simulation.
    const int PriorFailures=CheckFailures;
    auto Check=[&](bool Ok,const TCHAR* What)
    {
        if(!Ok) ++CheckFailures;
        UE_LOG(LogTemp,Display,TEXT("SUNTEST %s %s"),Ok?TEXT("PASS"):TEXT("FAIL"),What);
    };
    FOrbit& O=*Orb;
    FEquipment& G=O.Gear;
    FPilot& P=Pilot;
    const double StartTime=FPlatformTime::Seconds();
    Check(O.Remaining==O.Total && !P.Load && !G.Credits && !G.Tools && !G.Trips,TEXT("Starting a fresh shift without resources"));
    const int Goals[]={0,1,2,3,0,5,7,0,2,6,7,7,2,2,3,3,1,1,1,1,1};
    int Index=0,Idle=0,Trips=0,Turns=0,Swaps=0;
    bool Resumed=false,Remote=false,Depot=false;
    int ByRig[]={0,0,0};
    constexpr float Step=1.f/30;
    int Tick=0;
    int Sector=0;
    FRandomStream Random(100);
    const int Limit=60*60*30;
    for(;Tick<Limit&&O.Remaining;++Tick)
    {
        bool HaveGoal=Index<UE_ARRAY_COUNT(Goals);
        int Cost=HaveGoal?G.Offer(Goals[Index],int(O.Depots.Num())-1).Price:0;
        if(P.Load>=G.Capacity(P.Vehicle) || (HaveGoal&&P.Load&&G.Credits+P.Load*4/5>=Cost))
        {
            if(G.Trips==0)
            {
                Interaction(EOrder::Home);Interaction(EOrder::Use);Depot=G.Trips==1;Idle=9;
            }
            else
            {
                int Last=G.Trips;
                Interaction(EOrder::Remote);Remote|=G.Trips>Last;
            }
            ++Trips;
        }
        if(HaveGoal&&G.Credits>=Cost)
        {
            int Before=G.Credits;
            const FString Purchased=G.Offer(Goals[Index],int(O.Depots.Num())-1).Name;
            Interaction(EOrder::Upgrade,Goals[Index]);
            if(Before-G.Credits!=Cost){Check(false,TEXT("Workshop debit"));break;}
            if(G.Vehicles && !P.Vehicle) Interaction(EOrder::Ride,G.Vehicles);
            if(Index==0||Goals[Index]==5||Goals[Index]==6||Goals[Index]==7)
                UE_LOG(LogTemp,Display,TEXT("SUNTEST JOURNEY %.1fs purchase=%s balance=%d restored=%.2f%%"),O.Elapsed,*Purchased,G.Credits,100.*O.Progress());
            ++Index;
        }
        if(O.Progress()>.32f&&!Resumed)
        {
            FOrbit Other; Other.Init();
            FPilot Restored;
            const FString Slot="Journey_"+FGuid::NewGuid().ToString(EGuidFormats::Digits);
            Resumed=O.Save(P,Slot)&&Other.Load(Restored,Slot)&&Other.Gear.Credits==G.Credits
                &&Other.CellsLeft==O.CellsLeft&&Restored.Load==P.Load&&Restored.Vehicle==P.Vehicle;
            Check(Resumed,TEXT("Mid-shift save and recovery"));
            IFileManager::Get().Delete(*(FPaths::ProjectSavedDir()/TEXT("SaveGames")/(Slot+TEXT(".sun"))));
            if(!Resumed) break;
            O=MoveTemp(Other);P=Restored;
        }
        FDrive Input;
        Input.bFire=true;
        Input.Move.Y=1;
        Input.bRun=P.Vehicle==2;
        if(Idle>=10 || Tick%128==0)
        {
            int J=O.Nearest(P.Up);
            if(J>=0)
            {
                const FVector Dir=FVector(O.Centers[J]);
                FVector Aim=Reject(Dir,P.Up).GetSafeNormal();
                double Angle=FMath::RadiansToDegrees(FMath::Atan2(P.Right()|Aim,P.Front|Aim));
                if(Distance(P.Up,Dir)<95.) Angle=Random.FRandRange(-120,120);
                Input.Look.X=Angle;
                Input.bJump=Idle>=10&&O.Remaining>O.Total/4;
                ++Turns;
            }
        }
        if(Idle>=40||(!O.Parts[FaceAt(P.Up)].Left && Tick%19==0))
        {
            for(int j=0;j<Sectors;++j)
            {
                Sector=(Sector+1)%Sectors;
                if(O.Parts[Sector].Left) break;
            }
            Interaction(EOrder::Travel,Sector);
            Idle=0;++Swaps;
        }
        const int Old=P.Load;
        O.Move(P,Input,Step);
        O.Work(P,Step);
        ByRig[P.Vehicle]+=P.Load-Old;
        Idle=P.Load>Old?0:Idle+1;
        O.Update(Step);
        O.Changes.Reset();
    }
    if(P.Load) Interaction(EOrder::Remote);
    Check(Depot&&Remote&&G.Trips>2,TEXT("Both shipping paths fund upgrades"));
    Check(ByRig[0]>0&&ByRig[1]>0&&ByRig[2]>0,TEXT("On foot, rover and glider all earn cargo"));
    Check(Index==UE_ARRAY_COUNT(Goals)&&G.Drones==3&&G.Tools==3&&G.Width==4&&G.Pack==6&&G.Jets==3&&G.Vehicles==2,TEXT("All equipment tiers affordable during a shift"));
    Check(O.Progress()==1.f&&!O.Remaining&&G.Claimed==63,TEXT("100 percent through normal play and drones"));
    Check(G.Shipped==O.Total&&P.Valid()&&G.Valid(),TEXT("Every dust sample accounted for once"));
    UE_LOG(LogTemp,Display,TEXT("SUNTEST JOURNEY result frames=%d simulated=%.1fs wall=%.2fs left=%d balance=%d shipments=%d travel=%d turns=%d rig=%d/%d/%d drones=%d"),
        Tick,O.Elapsed,FPlatformTime::Seconds()-StartTime,O.Remaining,G.Credits,Trips,Swaps,Turns,ByRig[0],ByRig[1],ByRig[2],G.Shipped-ByRig[0]-ByRig[1]-ByRig[2]);
    UE_LOG(LogTemp,Display,TEXT("SUNTEST END failures=%d journey=%d"),CheckFailures,CheckFailures-PriorFailures);
}
#endif
