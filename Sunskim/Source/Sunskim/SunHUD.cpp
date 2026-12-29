#include "SunGame.h"
#include "FlightDeck.h"
#include "Engine/Engine.h"
#include "Engine/Font.h"
#include "Engine/Texture2D.h"
#include "ImageUtils.h"
#include "Misc/Paths.h"
#include "Framework/Application/SlateApplication.h"
#include "Fonts/FontMeasure.h"
#include "Rendering/SlateRenderer.h"

UTexture2D* ASunHUD::Image(FName Name)
{
    if(auto* Found=Textures.Find(Name)) return Found->Get();
    auto Path=FPaths::ProjectContentDir()/TEXT("MediaData/UI")/(Name.ToString()+TEXT(".png"));
    UTexture2D* Tex=FImageUtils::ImportFileAsTexture2D(Path);
    if(Tex){ Tex->AddressX=Tex->AddressY=TA_Clamp; Tex->UpdateResource(); }
    if(!Tex) UE_LOG(LogTemp,Warning,TEXT("SUNSKIM UI image missing: %s"),*Path);
    Textures.Add(Name,Tex);
    return Tex;
}
void ASunHUD::DrawHUD()
{
    Super::DrawHUD();
    auto* PC=Cast<ASunPlayer>(GetOwningPlayerController());
    if(!PC||!Canvas||!PC->Orb||!PC->Stage||Canvas->SizeX<2) return;
    FFlightDeck(*this,*PC,Canvas).Draw();
}
FFlightDeck::FFlightDeck(ASunHUD& Owner,ASunPlayer& Player,UCanvas* Canvas)
    :Hud(Owner),P(Player),Orb(*Player.Orb),Pilot(Player.Pilot),C(Canvas)
{
    Tall=ASunPlayer::Portrait(C->SizeX,C->SizeY);
    float MinW=1440.f,MinH=900.f;
    // On a tall display, preserve room for the world above the menu. Keep the
    // drawing and hit testing in the same virtual coordinates at every scale.
    if(Tall)
    {
        switch(P.Screen)
        {
            case EScreen::Title: MinW=760;MinH=1280;break;
            case EScreen::Survey: MinW=706;MinH=1720;break;
            case EScreen::Victory: MinW=680;MinH=1260;break;
            case EScreen::Play: MinW=1230;break;
            case EScreen::Workshop: MinW=760;MinH=1440;break;
            case EScreen::Blueprints: MinW=875;MinH=1120;break;
            case EScreen::Construction: MinW=862;MinH=1000;break;
            case EScreen::Garage: MinW=1060;break;
            case EScreen::PaintShop: MinW=900;MinH=1200;break;
            case EScreen::Guide: MinW=830;MinH=1220;break;
            case EScreen::Link: case EScreen::Address: case EScreen::Restart: MinW=844;break;
            case EScreen::Pause: MinW=734;break;
            default: MinW=940;break;
        }
    }
    S=FMath::Min(C->SizeX/MinW,C->SizeY/MinH);
    if(!FMath::IsNearlyEqual(S,P.InputScale)) P.Keys.Pointer=FVector2D(-1,-1);
    P.InputScale=S;
    P.ViewW=W=C->SizeX/S; P.ViewH=H=C->SizeY/S;
    CX=W*.5f;CY=H*.5f;
    Pad=P.Device==EDevice::Controller;Touch=P.TouchMode();
    P.Buttons.Reset();
}
void FFlightDeck::Pic(FName Name,float X,float Y,float Width,float Height,Ink Color)
{
    auto* T=Hud.Image(Name);
    if(!T||Width<=0||Height<=0) return;
    C->K2_DrawTexture(T,{X*S,Y*S},{Width*S,Height*S},{0,0},{1,1},Color);
}
void FFlightDeck::Shade(float Top,float Height,bool FromBottom,float Opacity)
{
    auto* T=Hud.Image("Fade");
    if(!T) return;
    const FVector2D Size(Height*S,W*S);
    const FVector2D Centre(CX*S,(Top+Height*.5f)*S);
    C->K2_DrawTexture(T,Centre-Size*.5,Size,{0,0},{1,1},A(Deep,Opacity),BLEND_Translucent,
        FromBottom?-90.f:90.f,{.5,.5});
}
void FFlightDeck::Icon(FName KeyId,float X,float Y,float Size,Ink Color)
{
    Pic(KeyId,X-Size*.5f,Y-Size*.5f,Size,Size,Color);
}
void FFlightDeck::Dot(float X,float Y,float R,Ink Color) { Icon("Disc",X,Y,R*2,Color); }
void FFlightDeck::Edge(float X,float Y,float R,Ink Color) { Icon("Outline",X,Y,R*2,Color); }
void FFlightDeck::Box(float X,float Y,float Wide,float High,Ink Color,float R)
{
    if(Wide<=0||High<=0) return;
    R=FMath::Min3(Wide*.5f,High*.5f,R);
    auto Rect=[&](float A0,float B0,float A1,float B1)
    {
        float L=FMath::RoundToFloat(A0*S),T=FMath::RoundToFloat(B0*S);
        float Width=FMath::RoundToFloat(A1*S)-L,Height=FMath::RoundToFloat(B1*S)-T;
        if(Width>0&&Height>0) Hud.DrawRect(Color,L,T,Width,Height);
    };
    if(R<1) { Rect(X,Y,X+Wide,Y+High); return; }
    Rect(X+R,Y,X+Wide-R,Y+High);
    Rect(X,Y+R,X+R,Y+High-R);
    Rect(X+Wide-R,Y+R,X+Wide,Y+High-R);
    UTexture2D* Circle=Hud.Image("Disc");
    if(!Circle) return;
    for(int j=0;j<2;++j) for(int i=0;i<2;++i)
    {
        float L=X+i*(Wide-R),T=Y+j*(High-R);
        FVector2D LT(FMath::RoundToDouble(L*S),FMath::RoundToDouble(T*S));
        FVector2D RB(FMath::RoundToDouble((L+R)*S),FMath::RoundToDouble((T+R)*S));
        C->K2_DrawTexture(Circle,LT,RB-LT,{.5*i,.5*j},{.5,.5},Color);
    }
}
void FFlightDeck::Line(float X,float Y,float DX,float DY,float Thick,Ink Color)
{
    C->K2_DrawLine({X*S,Y*S},{(X+DX)*S,(Y+DY)*S},FMath::Max(1.f,Thick*S),Color);
}
void FFlightDeck::Label(const FString& Str,float X,float Y,float Size,Ink Color,int Style,int Align,bool Shadow,float Limit)
{
    if(Str.IsEmpty()) return;
    static TSharedPtr<FCompositeFont> Fonts[3];
    if(!Fonts[Style])
    {
        const TCHAR* Names[]={TEXT("Barlow-SemiBold.ttf"),TEXT("Barlow-ExtraBold.ttf"),TEXT("Barlow-BlackItalic.ttf")};
        Fonts[Style]=MakeShared<FCompositeFont>(FName("Regular"),FPaths::ProjectContentDir()/TEXT("MediaData/UI")/Names[Style],EFontHinting::Default,EFontLoadingPolicy::LazyLoad);
    }
    FSlateFontInfo Font(Fonts[Style],FMath::Max(7.f,FMath::RoundToFloat(Size*S*.75f)));
    float Start=X*S;
    if(Align==2||Limit>0)
    {
        const auto Service=FSlateApplication::Get().GetRenderer()->GetFontMeasureService();
        float Width=Service->Measure(Str,Font).X;
        if(Limit>0&&Width>Limit*S)
        {
            Font.Size=FMath::Max(7.f,FMath::FloorToFloat(Font.Size*Limit*S/Width));
            Width=Service->Measure(Str,Font).X;
        }
        if(Align==2) Start-=Width;
    }
    FCanvasTextStringViewItem Item({FMath::RoundToDouble(Start),FMath::RoundToDouble(Y*S)},FStringView(Str),Font,Color);
    Item.Font=GEngine->GetLargeFont();
    Item.bCentreX=Align==1; Item.bCentreY=true;
    if(Shadow) Item.EnableShadow(Hex(0x030918,.78f),{0.,FMath::Max(1.f,1.8f*S)});
    C->DrawItem(Item);
}
void FFlightDeck::Hit(float X,float Y,float Wide,float High,int Action)
{
    P.Buttons.Add({FBox2D(FVector2D(X,Y),FVector2D(X+Wide,Y+High)),Action});
}
void FFlightDeck::Badge(FName Art,float X,float Y,float Size,Ink Color)
{
    Dot(X,Y,Size*.5f,A(Color,.15f)); Icon(Art,X,Y,Size*.6f,Color);
}
void FFlightDeck::Bar(float X,float Y,float Wide,float Height,float Fraction,Ink Color)
{
    Box(X,Y,Wide,Height,Hex(0x44546a,.78f),Height*.5f);
    if(Fraction>0) Box(X,Y,FMath::Max(Height,Wide*FMath::Clamp(Fraction,0.f,1.f)),Height,Color,Height*.5f);
}
float FFlightDeck::Key(const FString& PCName,const FString& Xbox,float X,float Y,float Size)
{
    FString Name=Pad?Xbox:PCName;
    if(Name.IsEmpty()) return 0;
    if(Pad)
    {
        if(Name.Contains(TEXT(" / "))||Name.Contains(TEXT(" + ")))
        {
            FString Split=Name.Contains(TEXT("/"))?TEXT("/"):TEXT("+");
            FString LeftName,RightName;
            Name.Split(TEXT(" ")+Split+TEXT(" "),&LeftName,&RightName);
            float Tail=Key(TEXT(""),LeftName,X,Y,Size);
            Label(Split,X+Tail+14,Y,Size*.7f,Dull,1,1);
            return Tail+28+Key(TEXT(""),RightName,X+Tail+28,Y,Size);
        }
        if(Name==TEXT("LS")||Name==TEXT("RS"))
        {
            Dot(X+Size*.5f,Y,Size*.58f,Grey);
            Dot(X+Size*.5f,Y-Size*.063f,Size*.52f,White);
            Dot(X+Size*.5f,Y-Size*.063f,Size*.448f,Dark);
            Label(Name,X+Size*.5f,Y-Size*.092f,Size*.53f,White,1,1);
            return Size;
        }
        if(Name==TEXT("A")||Name==TEXT("B")||Name==TEXT("X")||Name==TEXT("Y"))
        {
            Ink Button=Name==TEXT("A")?Hex(0x81de5b):Name==TEXT("B")?Hex(0xff7374):Name==TEXT("X")?Hex(0x69bcff):Gold;
            Dot(X+Size/2,Y,Size*.53f,Deep);Dot(X+Size/2,Y,Size*.464f,Button);
            Label(Name,X+Size*.5f,Y-.7f,Size*.75f,Deep,1,1);
            return Size;
        }
        if(Name==TEXT("Menu")||Name==TEXT("View"))
        {
            Dot(X+Size/2,Y,Size*.5f,Slate);Edge(X+Size/2,Y,Size*.5f,Dull);
            Icon(Name==TEXT("Menu")?"XboxMenu":"XboxView",X+Size/2,Y,Size*.78f,White);
            return Size;
        }
        if(Name.StartsWith(TEXT("D-")))
        {
            int DX=Name.EndsWith(TEXT("R"))?1:Name.EndsWith(TEXT("L"))?-1:0;
            int DY=Name.EndsWith(TEXT("D"))?1:Name.EndsWith(TEXT("U"))?-1:0;
            Box(X+Size*.34f,Y-Size*.5f,Size*.32f,Size,Grey,3);
            Box(X,Y-Size*.16f,Size,Size*.32f,Grey,3);
            Box(X+Size*(.5f+.34f*DX)-Size*.145f,Y+Size*(.34f*DY-.145f),Size*.29f,Size*.29f,Gold,2);
            return Size;
        }
    }
    float Width=FMath::Max(Size,Size*(.39f+Name.Len()*.42f));
    bool Trigger=Pad&&(Name==TEXT("RT")||Name==TEXT("LT"));
    Box(X,Y-Size*.46f,Width,Size,Hex(0x536479),Trigger?9:6);
    Box(X,Y-Size*.49f,Width,Size*.88f,White,Trigger?10:5);
    Label(Name,X+Width*.5f,Y-Size*.067f,Size*.64f,Dark,1,1);
    return Width;
}
void FFlightDeck::Row(int I,FName Art,const FString& Text,float X,float Y,float Width,float Height,bool Live)
{
    bool Selected=P.Selection==I;
    float Mid=Y+Height*.5;
    Ink Paper=Selected?Gold:Live?A(Slate,.88f):A(Dark,.73f);
    if(Selected) Box(X,Y+4,Width,Height,Hex(0xe4712a),15);
    Box(X,Y,Width,Height,Paper,15);
    Ink Pen=Selected?Dark:White;
    Icon(Art,X+38,Mid,30,Selected?Dark:Dull);
    Label(Text,X+72,Mid-1,27,Pen,1,0,false,Width-135);
    if(Selected) Icon("Right",X+Width-32,Mid,27,Dark);
    Hit(X,Y,Width,Height,I);
}
void FFlightDeck::Panel(float X,float Y,float Width,float Height)
{
    Box(0,0,W,H,Hex(0x030c1e,.58f));
    Box(X,Y+9,Width,Height,A(Deep,.38f),29);
    Box(X,Y,Width,Height,Hex(0x0e1b2e,.978f),29);
}
void FFlightDeck::Header(FName Art,const FString& Kicker,const FString& TitleText,float X,float Y,float Width)
{
    Badge(Art,X+37,Y+42,72,Gold);
    Label(Kicker,X+93,Y+17,17,Mint,1);
    Label(TitleText,X+91,Y+55,46,White,2);
    Dot(X+Width-22,Y+38,23,Slate);
    Icon("Cross",X+Width-22,Y+38,25,White);
    Hit(X+Width-58,Y+3,72,70,Cmd::Back);
}
void FFlightDeck::Footer(float X,float Y,float Width,const FString& Primary)
{
    if(P.Device!=EDevice::Fingers)
    {
        const float L=Key(TEXT("Enter"),TEXT("A"),X,Y,27);
        Label(Primary,X+L+12,Y,20,Dull,0);
        float BackStart=X+Width-(Pad?91:114);
        const float B=Key(TEXT("Esc"),TEXT("B"),BackStart,Y,27);
        Label(TEXT("Back"),BackStart+B+12,Y,20,Dull);
    }
    else
    {
        Label(TEXT("Tap to select"),X,Y,20,Dull);
        Icon("Back",X+Width-76,Y,27,White);
        Label(TEXT("Back"),X+Width-52,Y,21,White,1);
    }
    Hit(X+Width-136,Y-28,145,56,Cmd::Back);
}
void FFlightDeck::Draw()
{
    switch(P.Screen)
    {
        case EScreen::Title: Title(); break;
        case EScreen::Play: if(!P.bPhoto) InGame();break;
        case EScreen::Workshop: Shop();break;
        case EScreen::Blueprints: Blueprints();break;
        case EScreen::Construction: Construction();break;
        case EScreen::Garage: Garage();break;
        case EScreen::PaintShop: PaintShop();break;
        case EScreen::Settings: case EScreen::Devices: Settings();break;
        case EScreen::Display: DisplaySettings(); break;
        case EScreen::Guide: Guide();break;
        case EScreen::Survey: Atlas();break;
        case EScreen::Pause: Pause();break;
        case EScreen::Link: case EScreen::Address: Link();break;
        case EScreen::Victory: case EScreen::Restart: Finish();break;
    }
    if(!P.bPhoto) Feedback();
}
