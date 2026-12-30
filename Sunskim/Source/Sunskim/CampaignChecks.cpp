#include "SunGame.h"
#if !UE_BUILD_SHIPPING
#include "Misc/CommandLine.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "HAL/FileManager.h"

using namespace Sun;
namespace
{
bool VerifyCircuits(FOrbit& Moon)
{
    using namespace Circuit;
    if(FParse::Param(FCommandLine::Get(),TEXT("SolarSurveyExport")))
    {
        FString Folder;
        if(FParse::Value(FCommandLine::Get(),TEXT("SolarDir="),Folder))
        {
            FString Csv=TEXT("x,y,z,radius,height\n");
            auto Include=[&](const FPlace& P)
            {
                Csv+=FString::Printf(TEXT("%.10f,%.10f,%.10f,%.4f,%.4f\n"),P.N.X,-P.N.Y,P.N.Z,P.Clearance()*.01,P.Height*.01);
            };
            for(int I=0;I<Moon.FixedBlocks;++I) Include(Moon.Blocks[I]);
            for(int I=1;I<=VehicleCount;++I) Include(FOrbit::Parked(I));
            for(const FVector& Core:Moon.Lost) Include({Core,0,0});
            if(!FFileHelper::SaveStringToFile(Csv,*FPaths::Combine(Folder,TEXT("CourseObstacles.csv")),FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM)) return false;
        }
    }
    const FEquipment Before=Moon.Gear;
    Moon.Gear.Grade=71;
    for(int& R:Moon.Gear.R) R=192;
    bool Valid=true;
    int Finished=0;
    for(int Face=0;Face<Count;++Face)
    {
        FRoute Route;
        Route.Prepare(Moon,Face);
        const FVector Axis=FaceDir(Face,.5,.5);
        Valid&=Route.Meters>=500&&Route.Meters<=1500&&Distance(Axis,Route.Points[0])<5000;
        for(int I=0;I<Gates;++I)
        {
            Valid&=FaceAt(Route.Points[I])==Face&&FRoute::ClearAt(Moon,Route.Points[I]);
            for(int J=0;J<I;++J) Valid&=Distance(Route.Points[I],Route.Points[J])>2200.;
        }
        for(int V=0;V<=VehicleCount;++V)
        {
            FPilot Driver;
            Driver.Vehicle=V;
            Driver.Warp(Axis,Route.Points[0]);
            FLap Run;Run.Mark(Face,Axis);
            double Prior=0.,Stalled=0.;
            constexpr float Dt=.05f;
            // Ordinary movement, including steering around rocks if the direct line is obstructed.
            int Dodge=0;
            for(int Frame=0;Frame<5000&&Run.Next<=Gates;++Frame)
            {
                const FVector Target=Route.Points[Run.Next%Gates];
                double Angle=FMath::Atan2(Target|Driver.Right(),Target|Driver.Front);
                const double Gap=Distance(Driver.Up,Target);
                Stalled=Prior-Gap<2.&&FMath::Abs(Angle)<.15&&Dodge==0?Stalled+Dt:0.;Prior=Gap;
                if(Stalled>.4&&Dodge==0) {Dodge=14;Stalled=0.;}
                if(Dodge>0) {Angle+=1.49;--Dodge;}
                FDrive In;
                In.bRun=true;In.bJump=Dodge==13;
                In.Move.Y=FMath::Clamp(1.25-1.15*FMath::Abs(Angle),0.,1.);
                In.Look.X=FMath::RadiansToDegrees(FMath::Clamp(Angle,-.22,.22));
                Moon.Move(Driver,In,Dt);
                if(Run.Advance(Route,Driver.Up,Dt)) {Prior=0.;Stalled=0.;Dodge=0;}
            }
            if(Run.Next==Gates+1&&Run.Seconds>5.&&Run.Seconds<250.&&Driver.Load==0) ++Finished;
            else
            {
                const FVector F=ForwardAt(Axis);
                const double Scale=Radius*.01/(Driver.Up|Axis);
                UE_LOG(LogTemp,Warning,TEXT("SUNTEST Incomplete route=%d rig=%d next=%d seconds=%.2f gap=%.2f position=%.2f,%.2f"),
                    Face,V,Run.Next,Run.Seconds,Prior*.01,Scale*(Driver.Up|F),Scale*(Driver.Up|(Axis^F)));
            }
        }
    }
    Moon.Gear=Before;
    UE_LOG(LogTemp,Display,TEXT("SUNTEST ROUTES clear=%d gates=%d laps=%d rigs=%d"),Valid,Count*Gates,Finished,VehicleCount+1);
    return Valid&&Finished==Count*(VehicleCount+1);
}
bool VerifyTuning(int Total)
{
    // Exercise the actual one-at-a-time purchase path at every rank. An
    // increased counter without a changed mechanical property must fail.
    FOrbit Workbench;
    Workbench.Total=Total;
    auto& G=Workbench.Gear;
    G.Grade=Campaign::Grades;G.Credits=Total;
    auto Stat=[&](int Track)->double
    {
        switch(Track)
        {
        case 0:return G.BrushRadius(0,0);
        case 1:return Campaign::Efficiency(G.Grade,G.R,0,0);
        case 2:return G.Capacity(6);
        case 3:return Campaign::Speed(G.Grade,G.R,0);
        case 4:return Campaign::JetTime(G.Grade,G.R,0);
        case 5:return Campaign::JetRegen(G.Grade,G.R);
        case 6:return Campaign::Handling(G.Grade,G.R);
        case 7:return G.ScanTime();
        case 8:return Campaign::BeltLength(G.Grade,G.R);
        case 9:return Campaign::BeltSpeed(G.Grade,G.R);
        case 10:return Campaign::Hopper(G.Grade,G.R);
        case 11:return Campaign::DroneRange(G.Grade,G.R);
        default:return 0.;
        }
    };
    for(int Track=0;Track<ShopItems;++Track)
    {
        for(int Rank=1;Rank<=Campaign::RankCap;++Rank)
        {
            const double PriorValue=Stat(Track);
            const int Before=G.Credits,Cost=Workbench.Price();
            if(Cost<=0||Workbench.Buy(Track)!=1||G.R[Track]!=Rank||G.Credits!=Before-Cost||Stat(Track)<=PriorValue) return false;
        }
        if(Workbench.Buy(Track)) return false;
    }
    UE_LOG(LogTemp,Display,TEXT("SUNTEST tuning tracks=%d ranks=%d credits_spent=%d"),ShopItems,G.Purchased(),Total-G.Credits);
    return G.Valid()&&G.Purchased()==2304&&Workbench.Available()==0&&Workbench.Price()==0&&Workbench.Buy(INDEX_NONE,1000)==0;
}
bool VerifyPlans(int Total)
{
    // Independently matched against Campaign/plans.js for the first grade.
    constexpr int Targets[Campaign::PlanCount][ShopItems]={
        {3,3,3,3,3,3,3,3,2,2,2,2},{10,7,4,3,1,1,1,1,1,1,1,1},
        {1,1,7,3,1,1,1,1,6,5,4,1},{1,1,1,4,6,4,3,8,1,1,1,1}
    };
    for(int Priority=0;Priority<Campaign::PlanCount;++Priority)
    {
        FOrbit Shop;
        Shop.Total=Total;
        Shop.Remaining=Total-Campaign::Threshold(Total,1);
        FEquipment& G=Shop.Gear;
        G.Grade=1;G.Credits=Total;
        const FTuningPlan Plan=Shop.Quote(Priority);
        if(Plan.Count!=32||Plan.Cost!=Shop.Price()*32||Plan.Paid||G.Purchased()||G.Credits!=Total) return false;
        for(int I=0;I<ShopItems;++I) if(Plan.Levels[I]!=Targets[Priority][I]) return false;
        if(Shop.Quote(-1).Order()||Shop.Quote(Campaign::PlanCount).Count||Shop.Quote(Priority,0).Order()
            ||Shop.Fit(-1)||Shop.Fit(0)||Shop.Fit(MAX_int32)||Shop.Fit(Plan.Order()+1)) return false;
        G.Credits=Plan.Cost-1;
        if(Shop.Fit(Plan.Order())||Shop.Quote(Priority).Count!=31||G.Credits!=Plan.Cost-1||G.Purchased()) return false;
        // Extra credit and another grade arriving after a preview must never
        // increase the cost or number of ranks in that purchase.
        G.Credits=Total;G.Grade=Campaign::Grades;Shop.Remaining=0;
        if(Shop.Fit(Plan.Order())!=32||G.Purchased()!=32||G.Credits!=Total-Plan.Cost||Shop.Fit(Plan.Order())) return false;
        const FTuningPlan Old=Shop.Quote(Priority,31);
        if(!Shop.Buy(2)||Shop.Fit(Old.Order())||G.Purchased()!=33) return false;
        const FTuningPlan Complete=Shop.Quote(Priority);
        if(Shop.Fit(Complete.Order())!=Campaign::Ranks-33||G.Purchased()!=Campaign::Ranks||Shop.Quote(Priority).Count) return false;
        for(int Level:G.R) if(Level!=Campaign::RankCap) return false;
    }
    return true;
}
bool VerifyFinishes()
{
    FOrbit Shop;
    if(Shop.AvailablePaint(-1)||Shop.AvailablePaint(Paint::Count)||Shop.PaintProgress(0)!=1) return false;
    for(int I=1;I<Paint::Count;++I) if(Shop.AvailablePaint(I)) return false;
    // Core flags span word boundaries in the third and sixth sectors.
    for(int I=0;I<RelicCount;++I)
    {
        Shop.Gear.Cores[I/32]|=1u<<(I%32);
        if(Shop.AvailablePaint(1)!=1||Shop.PaintProgress(10)!=I+1) return false;
        for(int F=0;F<Sectors;++F)
        {
            const int Expected=FMath::Clamp(I+1-F*SitesPerSector,0,SitesPerSector);
            if(Shop.PaintProgress(2+F)!=Expected||Shop.AvailablePaint(2+F)!=(Expected>=6?2+F:0)) return false;
        }
    }
    Shop.Gear.Grade=Campaign::Grades-1;
    Shop.Lines.SetNum(9);
    for(int& Rank:Shop.Gear.R) Rank=Campaign::RankCap;
    --Shop.Gear.R[0];
    if(Shop.AvailablePaint(8)||Shop.AvailablePaint(9)||Shop.AvailablePaint(11)) return false;
    Shop.Lines.AddDefaulted();
    ++Shop.Gear.Grade;++Shop.Gear.R[0];
    const FColor Glass(20,30,42,130),Enamel(232,226,211,121);
    for(int I=1;I<Paint::Count;++I)
    {
        if(Shop.AvailablePaint(I)!=I||Paint::Refinish(Glass,I)!=Glass||
            Paint::Refinish(Enamel,I)==Enamel||Paint::Refinish(Enamel,I).A!=Enamel.A) return false;
    }
    return Paint::Refinish(Enamel,0)==Enamel;
}

bool VerifyBlueprints()
{
    FEquipment Old,New;
    TSet<FString> Names;
    for(int I=1;I<=Campaign::Grades;++I)
    {
        Old.Grade=I-1;New.Grade=I;
        bool Effect=I==Campaign::Grades;
        for(int T=1;T<ToolCount;++T) Effect|=New.HasTool(T)!=Old.HasTool(T);
        for(int V=1;V<=VehicleCount;++V) Effect|=New.HasRig(V)!=Old.HasRig(V);
        Effect|=New.Capacity()-Old.Capacity()>295||New.BrushRadius(0,0)>Old.BrushRadius(0,0)
            ||New.Reach(0,0)>Old.Reach(0,0)||New.ScanTime()>Old.ScanTime()
            ||Campaign::BeltKits(I)>Campaign::BeltKits(I-1)||Campaign::RelayKits(I)>Campaign::RelayKits(I-1)
            ||Campaign::Drones(I)>Campaign::Drones(I-1)||Campaign::Hopper(I,New.R)>Campaign::Hopper(I-1,Old.R)
            ||Campaign::JetTime(I,New.R,0)>Campaign::JetTime(I-1,Old.R,0)
            ||Campaign::JetRegen(I,New.R)>Campaign::JetRegen(I-1,Old.R)
            ||Campaign::Boost(I,New.R,0)>Campaign::Boost(I-1,Old.R,0)
            ||Campaign::Handling(I,New.R)>Campaign::Handling(I-1,Old.R)
            ||Campaign::DroneRange(I,New.R)>Campaign::DroneRange(I-1,Old.R)
            ||Campaign::BeltLength(I,New.R)>Campaign::BeltLength(I-1,Old.R)
            ||Campaign::BeltSpeed(I,New.R)>Campaign::BeltSpeed(I-1,Old.R);
        if(!Effect||!*Campaign::Info[I]||!*Campaign::Title[I]) return false;
        Names.Add(Campaign::Title[I]);
    }
    return Names.Num()==72&&Campaign::BeltKits(72)==64&&Campaign::RelayKits(72)==24&&Campaign::Drones(72)==3;
}
}
void ASunPlayer::ValidateCore()
{
    FOrbit Trial;Trial.Init();
    FPilot Peer;
    int Fail=0;
    auto Check=[&](bool Good,const TCHAR* Label)
    {
        UE_LOG(LogTemp,Display,TEXT("SUNTEST %s %s"),Good?TEXT("PASS"):TEXT("FAIL"),Label);
        if(!Good) ++Fail;
    };
    Check(VerifyCircuits(Trial),TEXT("Six survey routes and 72 clear gates drivable on foot and in all vehicles"));
    Check(VerifyPlans(Trial.Total),TEXT("Four shared plans match expected ranks and reject stale, unaffordable and malformed orders"));
    Check(ProgressPercent(0,Trial.Total)==TEXT("0%")&&ProgressPercent(1,Trial.Total)==TEXT("<0.01%")
        &&ProgressPercent(Trial.Total-1,Trial.Total)==TEXT("99.99%")&&ProgressPercent(Trial.Total,Trial.Total)==TEXT("100%"),
        TEXT("Dust display acknowledges small sweeps and never rounds up to complete"));
    Check(VerifyTuning(Trial.Total),TEXT("All 2304 separately paid ranks strictly improve the advertised stat"));
    Check(VerifyFinishes(),TEXT("All 12 finishes unlock from the right goals and preserve non-enamel paint and opacity"));
    Check(VerifyBlueprints(),TEXT("72 unique named blueprints grant concrete equipment, mechanics or final sweep"));
    int Bad=0;
    for(int i=0;i<Cells;i+=31)
    {
        int F=i/Area;
        FVector D(Trial.Centers[i]);
        auto U=UV(F,D);
        if(FaceAt(D)!=F||int(U.X*Side)!=i%Side||int(U.Y*Side)!=(i%Area)/Side) ++Bad;
    }
    Check(!Bad,TEXT("All face projections round trip"));
    int Start=Trial.Remaining;
    FVector Seam=FaceDir(2,.999,.5);
    int Clean=Trial.Brush(Seam,222.,3000);
    Check(Trial.Remaining==Start-Clean && Clean>88 && Trial.Brush(Seam,222.,3000)==0,TEXT("Brush clears connected seams exactly once"));
    FRandomStream ScanStream(8114);
    int Mismatch=0;
    for(int t=0;t<60;++t)
    {
        const FVector V=ScanStream.VRand();
        const int Filter=t%7-1;
        Trial.Brush(V,ScanStream.FRandRange(50.f,1200.f),6500,false);
        float D=5.f;
        int Exact=-1;
        for(int i=Filter<0?0:Filter*Area;i<(Filter<0?Cells:(Filter+1)*Area);++i)
        {
            if(Trial.CellsLeft[i]!=1) continue;
            float Dist=(Trial.Centers[i]-FVector3f(V)).SizeSquared();
            if(Dist<D){D=Dist;Exact=i;}
        }
        if(Trial.Nearest(V,Filter)!=Exact) ++Mismatch;
    }
    Check(!Mismatch,TEXT("Scanner agrees with a full search for all 60 routes"));
    Trial.RestoreSurface();
    TArray<FVector> Points;
    for(int Hz:{30,60,120,144})
    {
        FPilot Agent;
        Agent.Warp(FVector::UpVector,FVector::ForwardVector);
        for(int Frame=0;Frame<Hz*6;++Frame)
        {
            FDrive In;In.Move=FVector2D(0,1);In.Look=FVector2D(72./Hz,0.);In.bJump=Frame==0;
            Trial.Move(Agent,In,1.f/Hz);
        }
        Points.Add(Agent.Up);
        Check(Agent.Valid()&&Agent.Lift==0&&Agent.Travel>2300,TEXT("Movement, jump and landing"));
    }
    float Peak=0;
    for(auto End:Points) Peak=FMath::Max<double>(Peak,Distance(Points[0],End));
    UE_LOG(LogTemp,Display,TEXT("SUNTEST max 6s route error %.3f cm"),Peak);
    Check(Peak<15,TEXT("30 to 144 Hz movement agreement"));

    Check(Cells==18585600&&Trial.Total>17500000&&FMath::Abs(FMath::Square(Radius/5400.)-30.)<1.e-8,
        TEXT("Thirty times the surface area with over 17.5 million recoverable samples"));
    Check(Trial.Lost.Num()==SiteCount&&Trial.Depots.Num()==Sectors,TEXT("72 core sites and six fixed local depots"));
    int SitesChecked=0,Counted=0;
    for(int I=0;I<SiteCount;++I)
    {
        FVector Heading;
        const FVector LandingAt=Trial.Arrival(I,Heading);
        if(Trial.SiteAt(LandingAt)==I&&Heading.IsNormalized()&&FaceAt(LandingAt)==I/12&&Trial.SiteAt(Trial.Lost[I])==I) ++SitesChecked;
        Counted+=Trial.Sites[I].Left;
    }
    Check(SitesChecked==72&&Counted==Trial.Total,TEXT("Every worksite and core is reachable and all chart totals agree"));
    const FVector Probe=Trial.Sites[44].N;
    const FVector Aiming=ForwardAt(Probe);
    Trial.AddBlock({Probe,61,294,92});
    FPilot Hauler;
    Hauler.Vehicle=4;Hauler.Warp(Offset(Probe,Aiming*704.),-Aiming);
    for(int I=0;I<80;++I)
    {
        FDrive Input;Input.Move.Y=1.;
        Trial.Move(Hauler,Input,1.f/60);
    }
    Check(FMath::Abs(Distance(Hauler.Up,Probe)-(153.+VehicleRig(4).Size.X*.48))<1.5,
        TEXT("Long chassis noses stop before overhanging solar panels"));
    Trial.RebuildBlocks();
    auto& G=Trial.Gear;
    Peer.Warp(FVector::UpVector,FVector::ForwardVector);
    for(int N=0;N<55;++N)
    {
        Trial.Work(Peer,.2f);
        Trial.Update(.2f);
    }
    Check(Trial.Remaining==Trial.Total&&!Peer.Load,TEXT("No automatic work while idle"));
    Peer.bFiring=true;
    for(int N=0;N<100;++N) Trial.Work(Peer,.2f);
    Peer.Up=Landing(-1300,-800);
    int LoadAtRest=Peer.Load;
    Trial.Work(Peer,1.f/60);
    Check(Peer.Load-LoadAtRest<=FMath::CeilToInt(G.Rate(Trial.Total,0,0)/60.),TEXT("An empty stroke cannot bank a burst of work"));
    int Before=Trial.Remaining;
    Check(Trial.Sell(Peer,true)==0&&Trial.Remaining==Before&&G.Credits==0&&Peer.Load>0,TEXT("Remote shipping is locked on a new moon"));
    const auto Strip=Peer.Up;
    Check(Trial.Return(Peer)&&Peer.Returning()&&!Trial.Sell(Peer),TEXT("Recall starts a physical, unshipped journey"));
    for(int I=0;I<12;++I) Peer.AdvanceFlight(.05f);
    Check(Peer.Lift>0&&Distance(Peer.Up,Strip)>5&&Peer.Load>0&&!G.Credits,TEXT("Cargo stays aboard the shuttle in mid-flight"));
    while(Peer.Returning()) Peer.AdvanceFlight(.05f);
    const int FirstTank=Peer.Load;
    Check(Trial.CanSell(Peer)&&Trial.Sell(Peer)==FirstTank&&G.Credits==FirstTank&&!Trial.Sell(Peer),TEXT("Local deposit pays exactly once"));
    Check(Trial.Return(Peer)&&!Peer.bCanResume,TEXT("Empty shuttle can revisit the strip"));
    while(Peer.Returning()) Peer.AdvanceFlight(.05f);
    Check(Distance(Peer.Up,Strip)<.2,TEXT("Shuttle returns to the previous coordinates"));
    Check(!Trial.Buy(0)&&!Trial.Buy(-2)&&!Trial.Buy(ShopItems),TEXT("Credits cannot bypass rank availability"));
    int Cursor=0;
    auto SeedWork=[&](int Done)
    {
        while(Trial.Cleaned()<Done&&Cursor<Cells)
        {
            if(Trial.Expose(Cursor++,false)) {++G.Shipped;++G.Credits;}
        }
        Trial.FinishParts();
    };
    // Place a working line before the first milestone. Kit installation
    // must not erase or award even a single dust sample.
    Peer.Warp(Landing(-950.,-1180.),FVector(-.95,-.3,0));
    FString Why;
    FPilot Blocked;
    Blocked.Warp(Landing(-2130,-1870),FVector(-1,-.32,0));
    FBelt Unsafe;
    Check(!Trial.PlanLine(Blocked,Unsafe,Why)&&Trial.Kits(true)==1,TEXT("Obstructed conveyor sweeps are rejected before consuming a kit"));
    const int Original=Trial.Remaining;
    const bool First=Trial.AddLine(Peer,Why);
    Check(First&&Trial.Remaining==Original&&Trial.Kits(true)==0,TEXT("Day-one conveyor kit without free clearing"));
    if(!First) UE_LOG(LogTemp,Warning,TEXT("SUNTEST first belt rejected: %s"),*Why);
    SeedWork(Campaign::Threshold(Trial.Total,6));
    const int Funds=G.Credits;
    Check(Trial.Buy(0)==1&&G.R[0]==1&&G.Credits==Funds-Campaign::RankCost(Trial.Total,0),TEXT("Single-rank price and debit"));
    Check(Trial.Buy(1,30)==30&&Trial.Buy(INDEX_NONE,Campaign::Ranks)>0&&G.Purchased()==6*32&&Trial.Available()==0,
        TEXT("Bulk and balanced fitting consume only earned ranks"));
    Peer.Warp(FaceDir(2,.24,.71),FVector::UpVector);
    Before=Trial.Remaining;
    Check(Trial.Deploy(Peer)&&!Trial.Deploy(Peer)&&Trial.Depots.Num()==Sectors+1&&Before==Trial.Remaining,TEXT("Relay kit and spacing preserve total dust"));
    Peer.Warp(Landing(-1380.,-3020.),FVector(-.95,-.3,0));
    const bool Second=First&&Trial.AddLine(Peer,Why);
    Check(Second&&Trial.Lines.Last().Next==0,TEXT("Conveyor extends to the prior intake"));
    if(!Second) UE_LOG(LogTemp,Warning,TEXT("SUNTEST second belt rejected: %s"),*Why);
    if(Second)
    {
        const auto& Junction=Trial.Lines[1];
        const FVector Mid=(Junction.Intake+Junction.Outlet).GetSafeNormal();
        const FVector SideStep=Offset(Mid,Junction.Axis*425.);
        Check(Trial.DeckHeight(Mid,0)>=80.f&&Trial.DeckHeight(Mid,4)>=94.f&&Trial.DeckHeight(SideStep,0)==0.f,
            TEXT("Boots and vehicles travel above an installed deck with open ground beside it"));
        FOrbit Queue;
        Queue.Lines=Trial.Lines;Queue.Depots=Trial.Depots;
        const int BinSize=Campaign::Hopper(0,Queue.Gear.R);
        FPilot Loader=Peer;
        Loader.Load=BinSize+777;Loader.bFiring=true;
        const bool Full=Queue.LoadBelt(Loader,1)==BinSize&&Loader.Load==777&&!Loader.bFiring&&!Queue.LoadBelt(Loader,1);
        Loader.Warp(Queue.Lines[0].Intake,FVector::ForwardVector);
        const bool Reserved=!Queue.LoadBelt(Loader,0)&&Queue.InTransit(0)==BinSize;
        Queue.AdvanceFreight(240.,true);
        Check(Full&&Reserved&&Queue.Gear.Shipped==BinSize&&Queue.LoadBelt(Loader,0)==777
            &&Queue.Gear.Trips==1&&Queue.InTransit()==777&&Loader.Load==0,TEXT("Upstream batches reserve downstream capacity and preserve any excess in the tank"));
        Peer.Load=Trial.Brush(Peer.Up,800.,720,false);
        if(!Peer.Load) Peer.Load=Trial.Brush(Trial.Lost.Last(),800.,720,false);
        const int Qty=Peer.Load,PriorCredits=G.Credits;
        FPilot Far=Peer;Far.Warp(Trial.Lost.Last(),FVector::ForwardVector);
        Check(!Trial.LoadBelt(Far,1)&&Qty>0&&Trial.LoadBelt(Peer,1)==Qty&&Peer.Load==0&&Trial.InTransit()==Qty&&G.Credits==PriorCredits,
            TEXT("Only a local intake accepts cargo, with no premature payout"));
        const double FirstLeg=Trial.Lines[1].Length()/(Campaign::BeltSpeed(G.Grade,G.R)*100.);
        Trial.AdvanceFreight(FirstLeg+.03,true);
        Check(Trial.Freight.Num()==1&&Trial.Freight[0].Line==0&&G.Credits==PriorCredits,TEXT("Ore crosses a junction without an early sale"));
        FOrbit Loaded;Loaded.Init();FPilot Other;
        FString Folder;
        FParse::Value(FCommandLine::Get(),TEXT("SolarDir="),Folder);
        if(Folder.IsEmpty()) Folder=FPaths::ProjectSavedDir();
        const FString Slot=TEXT("SunskimTest_")+FGuid::NewGuid().ToString(EGuidFormats::Digits);
        const FString File=Folder/TEXT("SaveGames")/(Slot+TEXT(".sun"));
        const bool Saved=Trial.Save(Peer,Slot);
        const bool Read=Saved&&Loaded.Load(Other,Slot);
        Check(Read&&Other.Load==Peer.Load&&Loaded.CellsLeft==Trial.CellsLeft&&Loaded.Cleared==Trial.Cleared
            &&Loaded.Gear.Purchased()==G.Purchased()&&Loaded.Depots==Trial.Depots&&Loaded.InTransit()==Qty&&Loaded.Lines.Num()==2,
            TEXT("V2 save preserves exact cells, equipment, route and in-flight cargo"));
        if(Read)
        {
            const auto& C=Loaded.Freight[0];
            const double Left=Loaded.TransitTime(C.Line,C.Along);
            Loaded.AdvanceFreight(Left-.002,true);
            Check(Loaded.InTransit()==Qty&&Loaded.Gear.Credits==PriorCredits,TEXT("Payout remains pending to within 2 ms of arrival"));
            Loaded.AdvanceFreight(.003,true);
            Loaded.AdvanceFreight(80.,true);
            Check(!Loaded.InTransit()&&Loaded.Gear.Credits==PriorCredits+Qty,TEXT("Restored freight pays exactly once at its relay"));
            Trial.Save(Peer,Slot);FFileHelper::SaveStringToFile(TEXT("bad"),*File);
            Check(Loaded.Load(Other,Slot)&&Loaded.InTransit()==Qty,TEXT("Damaged primary falls back to the previous save"));
            Trial.Save(Peer,Slot);FFileHelper::SaveStringToFile(TEXT("bad"),*File);
            Check(Loaded.Load(Other,Slot)&&Loaded.InTransit()==Qty,TEXT("A recovered backup survives a second interrupted write"));
            IFileManager::Get().Delete(*File);
            IFileManager::Get().Delete(*(File+TEXT(".previous")));
        }
        Trial.AdvanceFreight(100.,true);
    }
    int Found=0,Plinths=0;
    for(const auto& N:Trial.Lost)
    {
        Peer.Warp(N,ForwardAt(N));
        Trial.Move(Peer,{},1.f/30);
        const double PriorGap=Distance(Peer.Up,N);
        if(Trial.Recover(Peer)&&!Trial.Recover(Peer)) ++Found;
        Peer.Warp(N,ForwardAt(N));
        Trial.Move(Peer,{},1.f/30);
        if(PriorGap>80.&&Distance(Peer.Up,N)<.1) ++Plinths;
    }
    Check(Plinths==72,TEXT("Each protective case blocks the pilot until its core is recovered"));
    Check(Found==SiteCount&&G.Relics()==SiteCount&&G.Valid(),TEXT("Every core from 0 through 71 is unique, including bitset boundaries"));
    G.bAuto=true;
    SeedWork(Campaign::Threshold(Trial.Total,11));
    int Idle=Trial.Remaining;
    for(int I=0;I<500;++I) Trial.Update(.2f);
    Check(Idle==Trial.Remaining&&Peer.ScoutTargets.IsEmpty(),TEXT("Wing drones cannot finish a shift without active input"));
    FPilot Team[3];FPilot* Hands[]={&Team[0],&Team[1],&Team[2]};
    for(int I=0;I<3;++I) {Team[I].Warp(Trial.Lost[45+I],FVector::ForwardVector);Team[I].bFiring=true;}
    int Prior=Trial.Remaining;
    const double Limit=Campaign::Rate(Trial.Total,G.Grade);
    for(int I=0;I<20;++I)
    {
        for(auto& P:Team) {FDrive In;In.bFire=true;In.Move.Y=1;Trial.Move(P,In,.05f);}
        Trial.WorkCrew(Hands,.05f);
    }
    int Product=Prior-Trial.Remaining;
    Check(Product>Limit*.95&&Product<=FMath::CeilToInt(Limit)&&Team[0].Load+Team[1].Load+Team[2].Load==Product,
        TEXT("Crew and drones saturate but never exceed the common filter or sell on collection"));
    bool OwnTargets=true;
    for(auto& P:Team)
    {
        G.Shipped+=P.Load;G.Credits+=P.Load;
        OwnTargets&=P.ScoutTargets.Num()==1&&Distance(P.Up,P.ScoutTargets[0])<=Campaign::DroneRange(G.Grade,G.R)*100.+.2;
    }
    Check(OwnTargets,TEXT("Each crew member sees the scout next to their own active tool"));
    // A teammate can be holding sweep on a cleaned site. The productive
    // teammate should still receive a full individual filter allocation.
    FPilot Dry,Busy;
    Dry.Warp(Trial.Sites[0].N,FVector::ForwardVector);Dry.bFiring=true;
    Busy.Warp(Trial.Lost[63],FVector::ForwardVector);Busy.bFiring=true;
    FPilot* Pair[]={&Dry,&Busy};
    Trial.CrewFraction=0;
    for(int I=0;I<20;++I)
    {
        FDrive In;In.bFire=true;In.Move.Y=1;
        Trial.Move(Busy,In,.05f);
        Trial.WorkCrew(Pair,.05f);
    }
    Check(!Dry.Load&&Busy.Load==int(G.Rate(Trial.Total,0,0)),TEXT("An empty stroke from a teammate leaves the productive pilot their full throughput"));
    G.Shipped+=Dry.Load+Busy.Load;G.Credits+=Dry.Load+Busy.Load;
    bool Milestones=true;
    double Fastest=0.;
    for(int Grade=0;Grade<Campaign::Grades;++Grade)
    {
        int A=Campaign::Threshold(Trial.Total,Grade),B=Campaign::Threshold(Trial.Total,Grade+1);
        Milestones&=B>A&&Campaign::GradeFor(Trial.Total,A)==Grade&&Campaign::GradeFor(Trial.Total,B-1)==Grade
            &&Campaign::RanksFor(Trial.Total,A)==Grade*Campaign::PerGrade&&FCString::Strlen(Campaign::Title[Grade+1])>0;
        Fastest+=(B-A)/Campaign::Rate(Trial.Total,Grade);
    }
    Check(Milestones&&Fastest>=28800.,TEXT("All 72 grade boundaries and the 8-hour minimum active cleaning bound"));
    int Unlock=int((int64(Trial.Total)*97+99)/100);
    SeedWork(Unlock-1);
    Peer.Load=1;--G.Shipped;--G.Credits;
    Check(ProgressPercent(Trial.Cleaned(),Trial.Total)==TEXT("96.99%")&&Trial.NextGoal().Target==Unlock
        &&Trial.NextGoal().Left(Trial.Cleaned())==1,TEXT("Workshop forecast reaches one grain with remote locked"));
    Check(!Trial.RemoteReady()&&!Trial.Sell(Peer,true)&&Peer.Load==1,TEXT("Remote shipment denied one grain before 97 percent"));
    SeedWork(Unlock);
    Check(ProgressPercent(Trial.Cleaned(),Trial.Total)==TEXT("97.00%")&&Trial.NextGoal().Start==Unlock
        &&Trial.NextGoal().Target==Campaign::Threshold(Trial.Total,72),TEXT("Final progress bar restarts at remote shipping"));
    Check(Trial.RemoteReady()&&Trial.Sell(Peer,true)==1&&!Peer.Load,TEXT("Remote shipment enabled exactly at 97 percent"));
    SeedWork(Campaign::Threshold(Trial.Total,72)-1);
    Check(ProgressPercent(Trial.Cleaned(),Trial.Total)==TEXT("98.99%")&&Trial.NextGoal().Left(Trial.Cleaned())==1,
        TEXT("Last orbital sweep countdown stays below 99 percent"));
    const int Last=Trial.Nearest(Peer.Up);
    Check(G.Grade==71&&Last!=INDEX_NONE&&Trial.CellsLeft[Last]==1,TEXT("Sparse final scanner locates remaining dust"));
    SeedWork(Campaign::Threshold(Trial.Total,72));
    Check(G.Grade==72&&G.Purchased()==2304&&G.Valid()&&G.Claimed==63&&Trial.Progress()==1&&Trial.Nearest(Peer.Up)==INDEX_NONE
        &&Trial.Polished==Trial.Total-Campaign::Threshold(Trial.Total,72)&&G.Shipped+Trial.Polished==Trial.Total,
        TEXT("Exactly 99 percent triggers the final sweep, all awards and all 2304 affordable ranks"));
    TArray<uint8> Packed;
    Trial.Pack(Packed);
    UE_LOG(LogTemp,Display,TEXT("SUNTEST V2 model samples=%d dust=%d minimum=%.2fs polished=%d complete_bytes=%d"),
        Cells,Trial.Total,Fastest,Trial.Polished,Packed.Num());
    CheckFailures+=Fail;
    UE_LOG(LogTemp,Display,TEXT("SUNTEST CORE failures=%d"),Fail);
}
#endif
