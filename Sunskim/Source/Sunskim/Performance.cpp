#include "FlightDeck.h"
#include "Engine/Engine.h"
#include "HAL/IConsoleManager.h"

namespace
{
constexpr int FrameLimits[]={60,90,120,144,0};
constexpr int RenderPercent[]={50,60,70,80,90,100,0};
}
FString FOptions::FrameLabel() const
{
    return FrameLimits[Frame]?FString::Printf(TEXT("%d FPS"),FrameLimits[Frame]):TEXT("Uncapped");
}
void FOptions::Apply() const
{
    if(GEngine) GEngine->SetMaxFPS(float(FrameLimits[Frame]));
    // Keep the editor's other viewports untouched. In the game, scaling only
    // the scene preserves the native-resolution canvas and its hit regions.
    if(GIsEditor) return;
    const auto Set=[](const TCHAR* Name,int32 Value)
    {
        if(auto* Variable=IConsoleManager::Get().FindConsoleVariable(Name))
            Variable->Set(Value,ECVF_SetByGameOverride);
    };
    Set(TEXT("r.VSync"),bVSync);
    Set(TEXT("r.ScreenPercentage"),RenderPercent[RenderScale]);
    Set(TEXT("r.ShadowQuality"),ShadowTier==2?5:ShadowTier==1?3:0);
    Set(TEXT("r.Shadow.CSM.MaxCascades"),ShadowTier==2?4:2);
    Set(TEXT("r.AmbientOcclusionLevels"),bOcclusion?-1:0);
    Set(TEXT("r.BloomQuality"),bBloom?5:0);
}
void FOptions::ChangeDisplay(int Row,int Sign)
{
    switch(Row)
    {
        case 0: Frame=(Frame+Sign+5)%5;break;
        case 1: bVSync=!bVSync;break;
        case 2: RenderScale=(RenderScale+Sign+7)%7;break;
        case 3: ShadowTier=(ShadowTier+Sign+3)%3;break;
        case 4: bOcclusion=!bOcclusion;break;
        case 5: bBloom=!bBloom;break;
        case 6: bFrameMeter=!bFrameMeter;break;
        case 7:
        {
            const FOptions Defaults;
            Frame=Defaults.Frame; RenderScale=Defaults.RenderScale; ShadowTier=Defaults.ShadowTier;
            bVSync=Defaults.bVSync; bBloom=Defaults.bBloom; bOcclusion=Defaults.bOcclusion; bFrameMeter=Defaults.bFrameMeter;
            break;
        }
        default: return;
    }
    Apply();
}
void FFlightDeck::DisplaySettings()
{
    const auto& O=P.Options;
    const float X=CX-435,Y=CY-419;
    Panel(X,Y,870,838);
    Header("Eye",TEXT("DISPLAY SETTINGS"),TEXT("Graphics & frame rate"),X+36,Y+19,798);
    const TCHAR* Names[]={TEXT("Frame limit"),TEXT("Vertical sync"),TEXT("Render scale"),TEXT("Shadows"),
        TEXT("Ambient occlusion"),TEXT("Bloom"),TEXT("Show frame rate")};
    const TCHAR* Help[]={
        TEXT("Choose a rate your PC can hold for steadier movement."),
        TEXT("Match the display refresh to reduce tearing. This can add input delay."),
        TEXT("Lower the 3D resolution to gain speed. Text stays sharp."),
        TEXT("Medium uses two shadow cascades. High uses four."),
        TEXT("Adds soft shading around objects that touch the ground."),
        TEXT("Adds a glow to bright surfaces and lights."),
        TEXT("See average frame rate and frame time while playing."),
        TEXT("Restore the seven graphics settings on this page."),
        TEXT("Your changes apply immediately and save when you leave.")
    };
    const auto Enabled=[](bool On){return On?TEXT("On"):TEXT("Off");};
    const TCHAR* Tiers[]={TEXT("Off"),TEXT("Medium"),TEXT("High")};
    const FString Values[]={O.FrameLabel(),Enabled(O.bVSync),
        O.RenderScale==6?FString(TEXT("Auto")):FString::Printf(TEXT("%d%%"),RenderPercent[O.RenderScale]),
        Tiers[O.ShadowTier],Enabled(O.bOcclusion),Enabled(O.bBloom),Enabled(O.bFrameMeter)};
    for(int i=0;i<7;++i)
    {
        const float L=X+36,T=Y+126+i*64;
        const bool Sel=P.Selection==i;
        if(Sel) Box(L,T,798,58,Slate,13);
        Label(Names[i],L+22,T+28,24,Sel?Gold:White,Sel?1:0);
        Icon("Back",L+550,T+29,27,Sel?Gold:Dull);
        Icon("Right",L+755,T+29,27,Sel?Gold:Dull);
        Label(Values[i],L+652,T+28,24,Sel?Gold:White,1,1,false,140);
        Hit(L,T,798,58,i);
        Hit(L+498,T,104,58,300+2*i);
        Hit(L+702,T,96,58,301+2*i);
    }
    Box(X+36,Y+601,798,80,A(Slate,.55f),16);
    Label(Help[FMath::Clamp(P.Selection,0,8)],CX,Y+641,21,Mint,0,1,false,752);
    Row(7,"Restart",TEXT("Restore defaults"),X+36,Y+710,490,58,true);
    Row(8,"Check",TEXT("Done"),X+542,Y+710,292,58,true);
    Footer(X+42,Y+801,786,TEXT("Adjust"));
}
