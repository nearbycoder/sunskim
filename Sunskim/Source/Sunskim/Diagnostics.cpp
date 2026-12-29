#include "SunGame.h"
#include "SunStage.h"
#include "Engine/World.h"
#include "UnrealClient.h"
#include "Misc/Paths.h"
#include "Misc/FileHelper.h"
#include "HAL/PlatformMisc.h"
#include "HAL/FileManager.h"

// An opt-in, offline startup check for the installed game. Uses the real HUD,
// controller, camera and terrain, no test inventory or existing profile.
void ASunPlayer::DiagnosticsTick(float Dt)
{
    TestClock+=FMath::Min(Dt,.1f);
    if(FScreenshotRequest::IsScreenshotRequested()||TestClock<BlockUntil) return;
    if(CheckDir.IsEmpty())
    {
        CheckDir=FPaths::ConvertRelativePathToFull(FPaths::ProjectSavedDir()/TEXT("Diagnostics"));
        IFileManager::Get().MakeDirectory(*CheckDir,true);
    }
    auto Shot=[this](const TCHAR* Name)
    {
        FScreenshotRequest::RequestScreenshot(CheckDir/(FString(Name)+TEXT(".png")),false,false);
    };
    switch(TestStep++)
    {
        case 0: BlockUntil=TestClock+1.1f;break;
        case 1: Shot(TEXT("Title"));BlockUntil=TestClock+.25f;break;
        case 2:
            if(Screen!=EScreen::Title||!Stage->Terrain||!Stage->Stars||!Stage->Coat||!Stage->Emission||Stage->LiftPath.Num()!=100||!bSkipSave) ++CheckFailures;
            Activate(0);
            Keys.Pressed.Add(EKeys::S);Keys.Pressed.Add(EKeys::LeftMouseButton);
            CheckPosition=Pilot.Up; Keys.Mouse.Y=-115.;
            BlockUntil=TestClock+1.6f;break;
        case 3:
            if(Pilot.Load<=5||Sun::Distance(CheckPosition,Pilot.Up)<190||Screen!=EScreen::Play) ++CheckFailures;
            Shot(TEXT("Sweep"));Keys.Release();BlockUntil=TestClock+.16f;break;
        case 4:
            PreviousCount=Pilot.Load;Interaction(EOrder::Remote);
            if(Orb->Gear.Credits||Pilot.Load!=PreviousCount) ++CheckFailures;
            Interaction(EOrder::Home);SetDevice(EDevice::Controller);
            BlockUntil=TestClock+.2f;break;
        case 5:
            if(Pilot.Returning()&&TestClock<20.f) {--TestStep;break;}
            if(!Orb->CanSell(Pilot)||Pilot.Load!=PreviousCount||Orb->Gear.Credits) ++CheckFailures;
            Interaction(EOrder::Use);
            if(Orb->Gear.Credits!=PreviousCount||Pilot.Load) ++CheckFailures;
            BlockUntil=TestClock+.89f;break;
        case 6: Shot(TEXT("Delivery"));BlockUntil=TestClock+.21f;break;
        case 7:
            SetDevice(EDevice::Fingers);Dispatch(Cmd::Map);
            BlockUntil=TestClock+.75f;break;
        case 8: Shot(TEXT("Map"));BlockUntil=TestClock+.24f;break;
        default:
        {
            if(Screen!=EScreen::Survey||Stage->Masks.Num()!=Sun::MaskCount||Orb->Depots.Num()!=Sun::Sectors||Orb->Lost.Num()!=Sun::SiteCount||Orb->Gear.Trips!=1||Orb->Total-Orb->Remaining!=PreviousCount)
                ++CheckFailures;
            FString Report=FString::Printf(TEXT("SUNSKIM 2 startup check\nFailures=%d\nDust=%d\nCredits=%d\nShipments=%d\nNo profile written\n"),
                CheckFailures,Orb->Total-Orb->Remaining,Orb->Gear.Credits,Orb->Gear.Trips);
            FFileHelper::SaveStringToFile(Report,*(CheckDir/TEXT("Report.txt")),FFileHelper::EEncodingOptions::ForceUTF8WithoutBOM);
            FPlatformMisc::RequestExit(false);
            break;
        }
    }
}
