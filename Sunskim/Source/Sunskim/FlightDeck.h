#pragma once
#include "SunGame.h"
#include "Engine/Canvas.h"
#include "Engine/Texture2D.h"
#include "Fonts/CompositeFont.h"
#include "CanvasItem.h"

class FFlightDeck
{
public:
    ASunHUD& Hud;
    ASunPlayer& P;
    Sun::FOrbit& Orb;
    Sun::FPilot& Pilot;
    UCanvas* C;
    float S,W,H,CX,CY;
    bool Pad,Touch,Tall;
    using Ink=FLinearColor;
    const Ink White=Hex(0xfff9ed),Gold=Hex(0xffc445),Mint=Hex(0x62f0d1),Orange=Hex(0xff7546),
        Dark=Hex(0x0c182a),Deep=Hex(0x060f21),Dull=Hex(0xa5bcce),Slate=Hex(0x24344b),Grey=Hex(0x425673);
    static Ink Hex(uint32 Code, float Alpha=1) { auto R=FLinearColor::FromSRGBColor(FColor(Code>>16,(Code>>8)&255,Code&255));R.A=Alpha;return R; }
    static Ink A(Ink Tone,float Alpha) { Tone.A=Alpha;return Tone; }
    FFlightDeck(ASunHUD& Owner,ASunPlayer& Player,UCanvas* Canvas);
    void Draw();
    void Icon(FName Key,float X,float Y,float Size,Ink Color);
    void Pic(FName Key,float X,float Y,float Wide,float High,Ink Color);
    void Shade(float Top,float Height,bool FromBottom,float Opacity);
    void Box(float X,float Y,float Wide,float High,Ink Color,float Radius=0);
    void Dot(float X,float Y,float Radius,Ink Color);
    void Edge(float X,float Y,float Radius,Ink Color);
    void Line(float X,float Y,float DX,float DY,float Thick,Ink Color);
    void Label(const FString& Text,float X,float Y,float Size,Ink Color,int Font=0,int Align=0,bool Shadow=false,float Limit=0);
    void Hit(float X,float Y,float Wide,float High,int Action);
    float Key(const FString& PC,const FString& Xbox,float X,float Y,float Size=29);
    void Badge(FName Art,float X,float Y,float Size,Ink Color);
    void Bar(float X,float Y,float Wide,float Height,float Fraction,Ink Color);
    void Row(int Index,FName Art,const FString& Text,float X,float Y,float Width,float Height=67,bool Live=false);
    void Header(FName Art,const FString& Kicker,const FString& Title,float X,float Y,float Width);
    void Footer(float X,float Y,float Width,const FString& Primary=TEXT("Select"));
    void Panel(float X,float Y,float Width,float Height);
    void Title();
    void Shop();
    void Blueprints();
    void Construction();
    void Garage();
    void PaintShop();
    void Atlas();
    void Pause();
    void Guide();
    void Settings();
    void DisplaySettings();
    void Link();
    void Finish();
    void InGame();
    void Markers();
    void VirtualPad();
    void Feedback();
    FString Address() const;
};
