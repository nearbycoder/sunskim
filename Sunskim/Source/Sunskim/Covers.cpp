#include "SunGame.h"
#if !UE_BUILD_SHIPPING
#include "SunStage.h"
#include "HAL/PlatformMisc.h"

using namespace Sun;
void ASunPlayer::TestCovers()
{
    // Capture clean key art directly from the active game scene. The
    // negatives are native-resolution PNGs, with no title or retouching.
    const TCHAR* Names[]={
        TEXT("Cover01-FirstLight"),TEXT("Cover02-Harvest"),TEXT("Cover03-Aurora"),
        TEXT("Cover04-Pilot"),TEXT("Cover05-Survey"),TEXT("Cover06-Visor"),
        TEXT("Cover07-Courier"),TEXT("Cover08-Transit"),TEXT("Cover09-Breccia"),
        TEXT("Cover10-Seam"),TEXT("Cover11-SunCore"),TEXT("Cover12-Skimmer"),
        TEXT("Cover13-Stride"),TEXT("Cover14-Rose"),TEXT("Cover15-Combine"),
        TEXT("Cover16-Switchback"),TEXT("Cover17-Glass"),TEXT("Cover18-Sunrise")};
    const int Shot=TestStep/2;
    if(Shot>=UE_ARRAY_COUNT(Names))
    {
        UE_LOG(LogTemp,Display,TEXT("SUNTEST END failures=%d covers=%d"),CheckFailures,Shot);
        FPlatformMisc::RequestExit(false);return;
    }
    if(TestStep++%2)
    {
        FrameShot(Names[Shot]);BlockUntil=TestClock+.16f;return;
    }
    if(!bRunning) StartShift();
    SetScreen(EScreen::Play);Keys.Release();bPhoto=true;
    Options.bThird=true;Options.Motion=0;
    Pilot.Vehicle=0;Pilot.Tool=0;Pilot.Load=0;
    Stage->Motes.Reset();Stage->PhotoFleet.Reset();Stage->PhotoPose.Reset();
    GradeTime=SellTime=ToastLeft=0.f;
    BlockUntil=TestClock+.74f;
    const bool Tall=Portrait();
    auto Lens=[&](FVector Eye,FVector Target,FVector Up,float Fov)
    {
        Stage->PhotoLens=FTransform(FRotationMatrix::MakeFromXZ(Target-Eye,Up).ToQuat(),Eye);
        Stage->PhotoFov=Fov;
    };
    auto Park=[&](int V,FVector N,FVector Face)
    {
        Stage->PhotoFleet.Add(V,Stage->Socket(N,Face,Hovercraft(V)?44.:4.,1.,true));
    };
    auto Scene=[&](FVector Origin,float Fov,float Pitch,float Yaw,double EyeHeightCM,
        int Tool,double HeroX,double Range,double Facing)
    {
        FVector F=ForwardAt(Origin);
        F=FQuat(Origin,FMath::DegreesToRadians(Yaw)).RotateVector(F);
        FVector R=Origin^F;
        const double S=FMath::Tan(FMath::DegreesToRadians(Fov*.5));
        const FVector Hero=Offset(Origin,F*Range+R*(Range*S*(HeroX-.5)*2.));
        Pilot.Warp(Hero,FQuat(Origin,FMath::DegreesToRadians(Facing)).RotateVector(-F));
        Pilot.Pitch=4;Pilot.Tool=Tool;
        const FQuat Look=Basis(F,Origin)*FRotator(Pitch,0,0).Quaternion();
        Stage->PhotoLens=FTransform(Look,Ground(Origin,EyeHeightCM));
        Stage->PhotoFov=Fov;
    };
    auto OnSet=[&](int V,FVector Origin,double D,double Lateral,double Azimuth)
    {
        const FVector F=ForwardAt(Origin),R=Origin^F;
        const FVector N=Offset(Origin,F*D+R*Lateral);
        Park(V,N,FQuat(Origin,FMath::DegreesToRadians(Azimuth)).RotateVector(-F));
    };
    // Take the long exposure at the head of an actual curved sweep. Work
    // on the normal tile masks, so the newly exposed surface follows every
    // rise of the terrain, right underneath the moving intake.
    auto Sweep=[&](double Stride,double Width,double Bend)
    {
        Orb->RestoreSurface();
        const FVector Up=Pilot.Up,F=Pilot.Front,R=Pilot.Right();
        const FVector Anchor=Offset(Up,F*(Pilot.Vehicle?141.:82.)+R*(Pilot.Vehicle?0.:23.));
        for(int I=0;I<=116;++I)
        {
            const double D=24.*I;
            const double X=Bend*(1.-FMath::Cos(D*.0047));
            const FVector P=Offset(Anchor,-F*D+R*X);
            Orb->Brush(P,Width*(.91+.09*FMath::Cos(D*.013)),2400,false);
        }
        auto& Pose=Stage->PhotoPose.Emplace(Pilot);
        Pose.Travel=Stride/.0367;
        Pose.Velocity=F*481.;
        Pose.bWorking=true;
        Pose.Lean=-.53f;
        Pose.Pitch=-53;
        Pose.Lift=0.f;
        FRandomStream Spray(81561+Shot);
        for(int I=0;I<259;++I)
        {
            const double Sign=(I%3==0?-1.:1.);
            const double T=Spray.FRand(),V=Spray.FRand();
            const bool Spark=I%17==0;
            const double Span=Pilot.Vehicle?Width*.83:24.;
            const double Plume=Pilot.Vehicle?0.:FMath::Max(0.,1.-T*1.33);
            const FVector Lateral=R*(Sign*Span*(.35+T+Spray.FRand()*.65)*(1.-.57*Plume)-Plume*9.);
            const FVector Ahead=F*(Spray.FRandRange(-.21f,.22f)*Width*(1.-Plume)+T*V*32.+Plume*7.);
            const FVector P=Offset(Anchor,Lateral+Ahead);
            const double H=2.+(1.-FMath::Square(2.*V-1.))*T*Spray.FRandRange(7.f,54.f)+Plume*65.;
            const FColor Rose=I%4==0?FColor(248,159,110,162):I%5?FColor(198,98,126,135):FColor(255,184,179,95);
            const FColor Glow=I%24?FColor(66,239,209):FColor(255,188,82);
            const float Size=Spray.FRandRange(.25f,2.06f)*(Pilot.Vehicle?2.0f:1.f)*(1.f-.29f*T);
            Stage->Emit(Ground(P,H),FVector::ZeroVector,Size,1.f,Spark?Glow:Rose,Spark);
        }
    };
    const FVector Rim=Landing(-1280,4170);
    const FVector Flats=Landing(1060,-4060);
    const FVector Ridge=Landing(-2070,-1410);
    const FVector Centre=Landing(-315,-154);
    if(Shot==0)
    {
        Scene(Rim,78,Tall?-3.5f:-3.8f,Tall?17.f:1.f,119,4,Tall?.541:.677,Tall?328:330,Tall?21:32);
        OnSet(1,Rim,682,421,37);OnSet(2,Rim,1420,699,12);
    }
    else if(Shot==1)
    {
        Scene(Flats,71,Tall?4.5f:-3.1f,Tall?17.f:1.f,127,7,Tall?.547:.693,Tall?299:353,Tall?19:30);
        OnSet(5,Flats,745,475,25);OnSet(3,Flats,1030,210,-11);
    }
    else if(Shot==2)
    {
        Scene(Rim,81,-2.3f,Tall?18.f:0.f,115,2,Tall?.534:.655,Tall?307:356,Tall?21:29);
        OnSet(6,Rim,1200,668,37);OnSet(1,Rim,880,226,-9);
    }
    else if(Shot==3)
    {
        Scene(Flats,64,Tall?4.5f:-1.f,Tall?18.f:3.f,131,0,Tall?.562:.726,Tall?291:286,Tall?14:19);
        Pilot.Pitch=-6;
        OnSet(4,Flats,940,510,-19);
    }
    else if(Shot==4)
    {
        Scene(Rim,78,-3.3f,Tall?17.f:2.f,128,6,Tall?.548:.695,Tall?342:359,Tall?23:36);
        OnSet(3,Rim,695,455,29);OnSet(2,Rim,1250,344,19);
    }
    else if(Shot==5)
    {
        Scene(Rim,57,2.f,Tall?21.f:7.f,145,5,Tall?.53:.721,Tall?178:184,18);
        Pilot.Pitch=-4;
    }
    else if(Shot==6)
    {
        Scene(Centre,81,Tall?-7.5f:-3.5f,Tall?23.f:1.6f,129,0,Tall?.52:.714,Tall?305:380,22);
        OnSet(1,Centre,1100,691,14);
    }
    else if(Shot==7)
    {
        Orb->Gear.Grade=6;
        Pilot.Warp(Landing(-980,-3330),FVector(-.84,.54,0));Pilot.Tool=4;
        FString Detail;
        if(Orb->AddLine(Pilot,Detail))
        {
            Pilot.Load=3600;
            Orb->LoadBelt(Pilot,0);
            Orb->AdvanceFreight(.28,true);
        }
        else ++CheckFailures;
        const FVector Toward=Reject(FOrbit::Home(),Pilot.Up).GetSafeNormal();
        Pilot.Front=Toward;
        FVector Eye=Ground(Offset(Pilot.Up,-Toward*(Tall?762.:541.)-Pilot.Right()*(Tall?226.:294.)),261.);
        Lens(Eye,Ground(Offset(Pilot.Up,Toward*414.+Pilot.Right()*(Tall?267.:131.)),Tall?18.:117.),Pilot.Up,73);
    }
    else if(Shot==8||Shot==9)
    {
        const FVector F=ForwardAt(Ridge),R=Ridge^F;
        const FVector Position=Offset(Ridge,-F*(Shot==8?1080.:524.)-R*(Shot==8?953.:480.));
        const FVector Target=Ground(Ridge,Shot==8?219.:147.)+(Tall&&Shot==8?F*68.-R*68.:FVector::ZeroVector);
        Lens(Ground(Position,Shot==8?139.:197.),Target,Ridge,Shot==8?65:59);
        Pilot.Warp(Shot==8?Offset(Ridge,-F*550.-R*130.):Landing(-3900,-4200),-F-R);
        Pilot.Tool=3;
    }
    else if(Shot==10)
    {
        const FVector N=Orb->Lost[16],F=Reject(Orb->Sites[16].N,N).GetSafeNormal();
        const FVector Eye=Ground(Offset(N,F*296.-(N^F)*80.),131.);
        Lens(Eye,Ground(N,83.),N,66);
        Pilot.Warp(Offset(N,F*453.),-F);
    }
    else if(Shot==11)
    {
        const FVector Eye=Ground(Rim,106.),F=ForwardAt(Rim),R=Rim^F;
        const FVector N=Offset(Rim,F*(Tall?1480.:772.)+R*213.);
        Park(6,N,-F-R*.52);
        Lens(Eye,Ground(N,156.),Rim,76);
        Pilot.Warp(Offset(N,-F*143.-R*398.),-F+R*.3);
        Pilot.Tool=4;
    }
    else if(Shot==12)
    {
        Scene(Flats,68,Tall?3.f:-2.f,Tall?17.f:3.f,142,4,Tall?.556:.782,Tall?358:310,Tall?29:56);
        OnSet(4,Flats,977,Tall?470:527,-12);
        Sweep(1.1,113.,-169.);
    }
    else if(Shot==13)
    {
        Scene(Flats,74,Tall?4.f:-2.f,Tall?19.f:1.f,146,0,Tall?.55:.757,Tall?304:285,Tall?26:63);
        OnSet(2,Flats,1178,696,24);
        Sweep(-.92,99.,-133.);
    }
    else if(Shot==14)
    {
        const FVector N=Offset(Rim,FVector(0.,650.,0.)),F=ForwardAt(N),R=N^F;
        Pilot.Warp(N,-F-R*.76);
        Pilot.Vehicle=5;
        Lens(Ground(Offset(N,-F*(Tall?1238.:636.)-R*96.),Tall?455.:137.),Ground(N,99.),N,65);
        OnSet(6,Rim,1070,1044,18);
        Sweep(.8,215.,161.);
    }
    else if(Shot==15)
    {
        const FVector N=Landing(-1390,5280),F=ForwardAt(N),R=N^F;
        Pilot.Warp(N,-F-R*.44);
        Pilot.Vehicle=1;
        const FVector Target=Offset(N,F*517.+R*365.);
        Lens(Ground(Offset(Target,-F*589.-R*458.),1967.),Ground(Target),F+R*.17,Tall?89:69);
        Sweep(.7,160.,-286.);
    }
    else if(Shot==16)
    {
        Scene(Rim,76,Tall?-4.f:-6.f,Tall?17.f:3.f,91,4,Tall?.54:.769,Tall?362:300,Tall?33:61);
        OnSet(1,Rim,Tall?925:759,Tall?474:546,44);
        Sweep(.93,131.,-156.);
    }
    else
    {
        const FVector Sunward=Landing(2180,-2870);
        Scene(Sunward,71,Tall?1.f:-1.f,Tall?19.f:3.f,118,6,Tall?.545:.743,Tall?340:318,Tall?27:47);
        OnSet(3,Sunward,1015,535,14);
        Sweep(-1.05,131.,-209.);
    }
}
#endif
