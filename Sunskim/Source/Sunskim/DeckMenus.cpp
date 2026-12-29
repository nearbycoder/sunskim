#include "FlightDeck.h"
#include "SunStage.h"
#include "SocketSubsystem.h"
#include "IPAddress.h"
using namespace Sun;
FString FFlightDeck::Address() const
{
    static FString Local;
    if(Local.IsEmpty())
    {
        ISocketSubsystem* Service=ISocketSubsystem::Get(PLATFORM_SOCKETSUBSYSTEM);
        if(!Service) return TEXT("Offline");
        bool Any=false;
        auto IP=Service->GetLocalHostAddr(*GLog,Any);
        Local=IP->IsValid()?IP->ToString(false):TEXT("Offline");
    }
    return Local;
}
void FFlightDeck::Title()
{
    const FName Icons[]={"Play","Crew","Book","Options","Power"};
    const FString Words[]={P.bExists?TEXT("Continue shift"):TEXT("Start shift"),TEXT("Play co-op"),TEXT("How to play"),TEXT("Settings"),TEXT("Quit")};
    if(Tall)
    {
        const float Upper=H*.046f;
        const float Start=H-494;
        Shade(0,H*.31f,false,.88f);
        Shade(Start-234,H-Start+234,true,.98f);
        Icon("Emblem",CX-141,Upper,53,Ink::White);
        Label(TEXT("VESPER    /    SOLAR RECOVERY"),CX-101,Upper,20,Mint,1,0,true);
        Pic("Wordmark",CX-289,Upper+40,578,91,Ink::White);
        Label(TEXT("Clean the moon. Bring back the light."),CX,Upper+167,25,White,0,1,true);
        for(int i=0;i<5;++i) Row(i,Icons[i],Words[i],CX-250,Start+81*i,500,69,true);
        if(P.bExists)
            Label(FString::Printf(TEXT("VESPER   /   %.2f%% RESTORED"),Orb.Progress()*100),CX,H-51,21,Mint,1,1,true);
        else if(P.Device==EDevice::Fingers) Label(TEXT("Tap to choose"),CX,H-51,21,Dull,0,1);
        else
        {
            float Left=CX-(Pad?132.f:186.f);
            float Advance=Key(TEXT("Enter"),TEXT("A"),Left,H-51,28);
            Label(TEXT("Select"),Left+Advance+12,H-52,20,Dull);
            if(Pad) Icon("DPad",CX+1,H-51,30,White);
            else Key(TEXT("W / S"),TEXT(""),CX-1,H-51,28);
            Label(TEXT("Navigate"),CX+(Pad?25.f:82.f),H-52,20,Dull);
        }
        return;
    }
    Pic("Fade",0,0,FMath::Min(1170.f,W*.72f),H,Hex(0x02091c,.99f));
    const float X=FMath::Clamp(W*.055f,65.f,140.f), Y=CY-332;
    Icon("Emblem",X+28,Y+14,64,Ink::White);
    Label(TEXT("VESPER    /    SOLAR RECOVERY"),X+73,Y+14,20,Mint,1,0,true);
    Pic("Wordmark",X-7,Y+73,595,94,Ink::White);
    Label(TEXT("Clean the moon. Bring back the light."),X+10,Y+210,26,White,0,0,true);
    float Top=Y+283;
    for(int i=0;i<5;++i)
    {
        bool Sel=P.Selection==i;
        float Left=X+6+(Sel?8:0), Mid=Top+36;
        if(Sel)
        {
            Box(Left,Top+5,378,68,Hex(0xed702f),16);
            Box(Left,Top,378,68,Gold,16);
            Icon("Next",Left+336,Mid-2,32,Dark);
        }
        Icon(Icons[i],Left+37,Mid-2,30,Sel?Dark:White);
        Label(Words[i],Left+74,Mid-3,Sel?32:29,Sel?Dark:White,1,0,!Sel);
        Hit(X,Top,404,68,i);
        Top+=75;
    }
    if(P.bExists)
    {
        float X0=W-310;
        Box(X0,H-113,275,78,A(Deep,.86f),18);
        Badge("Sun",X0+42,H-74,52,Gold);
        Label(TEXT("VESPER RESTORED"),X0+80,H-90,15,Dull,1);
        Label(FString::Printf(TEXT("%.2f%%"),Orb.Progress()*100),X0+80,H-62,28,White,1);
    }
    if(P.Device==EDevice::Fingers) Label(TEXT("Tap to choose"),X+13,H-37,19,White,0,0,true);
    else
    {
        float k=Key(TEXT("Enter"),TEXT("A"),X+12,H-39,26);
        Label(TEXT("Select"),X+k+25,H-40,19,White,0,0,true);
        if(Pad) Icon("DPad",X+158,H-39,28,White);
        else Key(TEXT("W / S"),TEXT(""),X+174,H-39,26);
        Label(TEXT("Navigate"),X+(Pad?181:249),H-40,19,White,0,0,true);
    }
}
void FFlightDeck::Pause()
{
    float X=CX-290,Y=CY-387;
    Panel(X,Y,580,774);
    Header("Pause",P.GetNetMode()==NM_Standalone?TEXT("SHIFT PAUSED"):TEXT("CREW SESSION  /  STILL LIVE"),TEXT("Break time"),X+36,Y+24,508);
    const FName Symbols[]={"Play","Book","Options","Home","Save","Restart","Power"};
    const FString Labels[]={TEXT("Resume"),TEXT("How to play"),TEXT("Settings"),TEXT("Return to relay"),TEXT("Save shift"),P.IsHost()?(P.GetNetMode()==NM_ListenServer?TEXT("Close crew session"):TEXT("Restart moon")):TEXT("Leave crew"),P.IsHost()?TEXT("Save and quit"):TEXT("Quit")};
    for(int i=0;i<7;++i) Row(i,Symbols[i],Labels[i],X+36,Y+131+i*76,508,64,true);
    if(P.GetNetMode()!=NM_Standalone)
        Label(P.IsHost()?TEXT("Host  ")+Address()+TEXT("  /  7777"):TEXT("Connected to crew"),CX,Y+682,18,Mint,1,1);
    Footer(X+40,Y+732,500);
}
void FFlightDeck::Shop()
{
    const float Wide=Tall?664:1270, High=Tall?1248:754;
    const float X=CX-Wide*.5f,Y=CY-High*.5f;
    Panel(X,Y,Wide,High);
    Header("Shop",TEXT("VESPER   /   EQUIPMENT"),TEXT("Workshop"),X+38,Y+26,Wide-76);
    const float CoinX=X+Wide-(Tall?318:371);
    Box(CoinX,Y+45,Tall?194:242,52,Hex(0x24334a),17);
    Icon("Coin",CoinX+30,Y+71,30,Gold);
    Label(Digits(Orb.Gear.Credits),CoinX+(Tall?174:210),Y+70,29,Gold,1,2,false,Tall?122:155);
    const FName Icons[]={"Brush","Pack","Upgrade","Jump","Relay","Ride","Hover","Drone"};
    for(int i=0;i<ShopItems;++i)
    {
        const float L=X+38+(Tall?0:(i/4)*605),Top=Y+136+(Tall?i:i%4)*132;
        const FOffer Offer=Orb.Gear.Offer(i,Orb.Depots.Num()-1);
        bool Sel=P.Selection==i, CanBuy=Orb.Gear.Credits>=Offer.Price;
        if(Sel) Box(L-3,Top-3,594,122,Gold,19);
        Box(L,Top,588,116,Sel?Hex(0x2c3e57):Hex(0x19293e),17);
        Badge(Icons[i],L+52,Top+57,69,Sel?Gold:Mint);
        Label(Offer.Name,L+105,Top+33,28,White,1,0,false,255);
        Label(Offer.Tag,L+106,Top+63,15,Sel?Gold:Mint,1);
        Label(Offer.Info,L+105,Top+90,18.5,Dull,0,0,false,464);
        if(Offer.bMax)
        {
            Icon("Check",L+507,Top+34,21,Mint);
            Label(TEXT("MAX"),L+565,Top+34,17,Mint,1,2);
        }
        else
        {
            Box(L+423,Top+14,145,41,CanBuy?Gold:Hex(0x0e192b),11);
            Icon("Coin",L+446,Top+34,22,CanBuy?Dark:Gold);
            Label(Digits(Offer.Price),L+552,Top+34,22,CanBuy?Dark:White,1,2);
        }
        Hit(L,Top,588,116,i);
    }
    Footer(X+43,Y+High-50,Wide-90,TEXT("Purchase"));
    if(!Tall) Label(TEXT("The crew shares credits and upgrades."),CX,Y+704,19,Dull,0,1);
}
void FFlightDeck::Garage()
{
    float X=CX-499,Y=CY-300;
    Panel(X,Y,998,600);
    Header("Ride",TEXT("SWITCH AT ANY TIME"),TEXT("Garage"),X+36,Y+24,926);
    const FName Icons[]={"Brush","Ride","Hover"};
    const FString Subtitle[]={TEXT("Use any of your handheld tools."),TEXT("Twin brushes   /   Steer with left and right"),TEXT("High-speed strafe   /   Hold jump to climb")};
    for(int i=0;i<3;++i)
    {
        bool Sel=P.Selection==i,Owned=Orb.Gear.Vehicles>=i;
        float L=X+37,T=Y+131+i*132;
        if(Sel) Box(L-3,T-3,930,121,Gold,21);
        Box(L,T,924,115,Sel?Hex(0x2c3e57):Slate,19);
        Badge(Icons[i],L+63,T+57,77,Sel?Gold:Mint);
        Label(VehicleName(i),L+126,T+37,32,White,1);
        Label(Subtitle[i],L+126,T+78,20,Dull);
        FString Status=Owned?(i==Pilot.Vehicle?TEXT("ACTIVE"):TEXT("EQUIP")):TEXT("SHOP");
        Label(Status,L+851,T+55,21,Gold,1,2);
        Icon("Right",L+884,T+55,25,Gold);
        Hit(L,T,924,115,i);
    }
    Footer(X+39,Y+554,920,TEXT("Select rig"));
}
void FFlightDeck::Settings()
{
    float X=CX-435,Y=CY-419;
    Panel(X,Y,870,838);
    const bool Devices=P.Screen==EScreen::Devices;
    Header("Options",Devices?TEXT("INPUT PREFERENCES"):TEXT("GAME & CONTROLS"),Devices?TEXT("Controller & touch"):TEXT("Settings"),X+36,Y+19,798);
    const TCHAR* Names[]={TEXT("Mouse sensitivity"),TEXT("Right stick sensitivity"),TEXT("Swipe sensitivity"),TEXT("Invert vertical look"),TEXT("Always show touch controls"),TEXT("Field of view"),TEXT("Camera sway"),TEXT("Graphics & frame rate"),TEXT("Music"),TEXT("Sound effects")};
    const TCHAR* Advanced[]={TEXT("Move stick dead zone"),TEXT("Look stick dead zone"),TEXT("Look stick response"),TEXT("Vibration strength"),TEXT("Touch layout"),TEXT("Movement pad"),TEXT("Keyboard sprint"),TEXT("Keep toggles after menus")};
    const TCHAR* Curves[]={TEXT("Linear"),TEXT("Smooth"),TEXT("Precise")};
    const auto& A0=P.Options;
    const int Values[]={A0.Look,A0.PadLook,A0.TouchLook,A0.bInvert,A0.bTouch,A0.Fov,A0.Motion,A0.Frame,A0.Music,A0.Fx};
    for(int i=0;i<(Devices?8:10);++i)
    {
        const float L=X+36,T=Y+119+i*58;
        bool Sel=P.Selection==i;
        if(Sel) Box(L,T,798,53,Slate,13);
        Label(Devices?Advanced[i]:Names[i],L+22,T+26,23,Sel?Gold:White,Sel?1:0);
        FString Value=FString::FromInt(Values[i]);
        if(i==3||i==4) Value=Values[i]?TEXT("On"):TEXT("Off");
        if(i==7&&!Devices)
        {
            Label(A0.FrameLabel(),L+700,T+25,22,Sel?Gold:Dull,1,2);
            Icon("Right",L+761,T+26,27,Sel?Gold:Dull);
            Hit(L,T,798,53,i);
            continue;
        }
        if(Devices)
        {
            switch(i)
            {
                case 0: case 1:
                {
                    int Dead=i?A0.AimDead:A0.MoveDead;
                    Value=FString::FromInt(Dead)+TEXT("%");
                    Bar(L+388,T+23,176,7,Dead/38.f,Sel?Gold:Mint);
                    break;
                }
                case 2: Value=Curves[A0.Response];break;
                case 3: Value=A0.Rumble?FString::FromInt(A0.Rumble):TEXT("Off");Bar(L+388,T+23,176,7,A0.Rumble*.1f,Sel?Gold:Mint);break;
                case 4: Value=A0.bLeftHand?TEXT("Left"):TEXT("Right");break;
                case 5: Value=A0.bFixedPad?TEXT("Fixed"):TEXT("Free");break;
                case 6: Value=A0.bToggleSprint?TEXT("Toggle"):TEXT("Hold");break;
                case 7: Value=A0.bKeepSweep?TEXT("On"):TEXT("Off");break;
            }
        }
        else if(i!=3&&i!=4&&i!=5&&i!=7) Bar(L+388,T+23,176,7,Values[i]*.1f,Sel?Gold:Mint);
        Icon("Back",L+619,T+26,27,Sel?Gold:Dull);
        Icon("Right",L+761,T+26,27,Sel?Gold:Dull);
        Label(Value,L+689,T+25,24,Sel?Gold:White,1,1,false,105);
        Hit(L,T,798,53,i);
        Hit(L+577,T,99,54,300+2*i);
        Hit(L+702,T,96,54,301+2*i);
    }
    if(Devices)
    {
        const TCHAR* Tips[]={TEXT("Raise this if your pilot walks when the stick is at rest."),TEXT("Raise this if the camera moves on its own."),TEXT("Precise gives you finer aim near the centre of the stick."),TEXT("Set to zero to turn off controller vibration."),TEXT("The named hand uses the brush. The other hand moves."),TEXT("A free pad follows the first touch on the movement side."),TEXT("Toggle lets you tap Shift once to start or stop sprinting."),TEXT("Leave continuous sweep and sprint on while using menus."),TEXT("Changes save when you leave this page.")};
        Box(X+36,Y+612,798,74,A(Slate,.53f),16);
        Label(Tips[FMath::Clamp(P.Selection,0,8)],CX,Y+649,21,Mint,0,1,false,744);
        Row(8,"Check",TEXT("Done"),X+36,Y+710,798,58,true);
    }
    else
    {
        Row(10,"Options",TEXT("Controller & touch"),X+36,Y+710,490,58,true);
        Row(11,"Check",TEXT("Done"),X+542,Y+710,292,58,true);
    }
    Footer(X+42,Y+801,786,TEXT("Adjust"));
}
void FFlightDeck::Guide()
{
    const float Wide=Tall?778:1208,High=Tall?1164:782;
    const float X=CX-Wide*.5f,Y=CY-High*.5f;
    Panel(X,Y,Wide,High);
    Header("Book",TEXT("FIELD MANUAL"),TEXT("How to play"),X+38,Y+27,Wide-76);
    if(Tall)
    {
        Label(TEXT("Sweep the dust to uncover solar panels."),X+42,Y+148,25,White,1);
        Label(TEXT("Ship at a relay for full value, or from the field for 80%."),X+42,Y+184,23,Dull);
        Label(TEXT("Buy new tools and find 12 sun cores for bonus credits."),X+42,Y+216,23,Dull);
    }
    else
    {
        Label(TEXT("Sweep dust to uncover solar panels. Ship it at a relay for full value, or send it from the field for 80%."),X+42,Y+148,24,White,0,0,false,1118);
        Label(TEXT("Buy better tools, plant relays and send drones. Recover all 12 sun cores for bonus credits."),X+42,Y+184,22,Dull,0,0,false,1118);
    }
    if(P.Device==EDevice::Fingers)
    {
        const TCHAR* Help[]={P.Options.bLeftHand?TEXT("Drag right to walk. Swipe on the left to look around."):TEXT("Drag on the left to walk. Swipe on the right to look around."),TEXT("Tap the large brush to keep sweeping as you move."),TEXT("Tap the chevrons to jump. Hold with jet boots to fly."),TEXT("Use the arrow to interact with a relay or pick up a sun core."),TEXT("Open the globe to travel. The radar highlights leftover dust."),TEXT("Tap the vehicle icon to change rigs. Use the shop for upgrades.")};
        FName Icons[]={"Run","Brush","Jump","Use","Globe","Ride"};
        for(int i=0;i<6;++i)
        {
            const float Centre=Y+(Tall?323+i*117:264+i*61);
            if(Tall) Box(X+33,Centre-49,Wide-66,98,Hex(0x192b41),15);
            Badge(Icons[i],X+78,Centre,48,Mint);
            Label(Help[i],X+127,Centre,23,White,0,0,false,Wide-178);
        }
    }
    else
    {
        const TCHAR* Action[]={TEXT("Move / look"),TEXT("Jump / hold for jet boots"),TEXT("Sprint"),TEXT("Sweep / keep sweeping"),TEXT("Next / previous tool"),TEXT("Ship cargo or interact"),TEXT("Remote shipment"),TEXT("Workshop"),TEXT("Garage"),TEXT("Install relay"),TEXT("Scan remaining dust"),TEXT("Travel map"),TEXT("Switch camera"),TEXT("Return to relay")};
        const TCHAR* Desk[]={TEXT("WASD + Mouse"),TEXT("Space"),TEXT("Shift"),TEXT("LMB / RMB"),TEXT("Wheel"),TEXT("E"),TEXT("V"),TEXT("Q"),TEXT("R"),TEXT("G"),TEXT("F"),TEXT("Tab"),TEXT("C"),TEXT("H")};
        const TCHAR* Gamepad[]={TEXT("LS + RS"),TEXT("A"),TEXT("LS"),TEXT("RT / LT"),TEXT("RB / LB"),TEXT("X"),TEXT("RS"),TEXT("Y"),TEXT("D-D"),TEXT("D-L"),TEXT("D-U"),TEXT("View"),TEXT("D-R"),TEXT("B")};
        for(int i=0;i<14;++i)
        {
            float L=X+41+(Tall?0:i/7*573),T=Y+(Tall?254+i*54:239+i%7*55);
            Box(L,T,Tall?696:550,49,Hex(0x192b41),9);
            Label(Action[i],L+18,T+24,21,White);
            Key(Desk[i],Gamepad[i],L+(Tall?473:336),T+25,27);
        }
    }
    Label(TEXT("Restore every sector to finish the shift. Progress saves automatically."),CX,Y+High-128,21,Mint,1,1,false,Wide-60);
    Row(0,"Check",TEXT("Got it"),CX-146,Y+High-87,292,58,true);
}
void FFlightDeck::Link()
{
    float X=CX-380,Y=CY-330;
    Panel(X,Y,760,660);
    if(P.Screen==EScreen::Link)
    {
        Header("Crew",TEXT("UP TO 16 PLAYERS"),TEXT("Play co-op"),X+38,Y+26,684);
        Label(TEXT("Host a shift or join by IPv4 address."),X+43,Y+163,25,White,1);
        Label(TEXT("Play on the same network. The host keeps the save."),X+43,Y+202,21,Dull);
        Box(X+38,Y+242,684,70,Slate,16);
        Icon("Relay",X+79,Y+277,36,Mint);
        Label(TEXT("This PC"),X+116,Y+276,21,White,1);
        Label(Address()+TEXT("   /   UDP 7777"),X+695,Y+276,21,Mint,1,2);
        Row(0,"Play",TEXT("Host shift"),X+38,Y+352,684,65,true);
        Row(1,"Crew",TEXT("Join crew"),X+38,Y+431,684,65,true);
        Row(2,"Back",TEXT("Back"),X+38,Y+510,684,65,true);
    }
    else
    {
        Header("Relay",TEXT("ENTER HOST ADDRESS"),TEXT("Join crew"),X+38,Y+22,684);
        Box(X+38,Y+120,684,70,Deep,13);
        Label(P.Address.IsEmpty()?TEXT("192.168.1.20"):P.Address,CX,Y+154,32,P.Address.IsEmpty()?Grey:White,1,1);
        for(int i=0;i<12;++i)
        {
            float L=X+38+(i%3)*231,T=Y+209+(i/3)*69;
            bool Sel=P.Selection==i;
            Box(L,T,222,60,Sel?Gold:Slate,13);
            FString K=i<9?FString::FromInt(i+1):i==9?TEXT("."):i==10?TEXT("0"):TEXT("Delete");
            Label(K,L+111,T+29,25,Sel?Deep:White,1,1);
            Hit(L,T,222,60,i);
        }
        Row(12,P.bConnecting?"Cross":"Play",P.bConnecting?TEXT("Cancel"):TEXT("Connect"),X+38,Y+511,362,62,true);
        Row(13,"Back",TEXT("Back"),X+412,Y+511,310,62,true);
    }
    Footer(X+40,Y+615,680);
}
void FFlightDeck::Atlas()
{
    const float Span=Tall?FMath::Min(W-92,718.f):492.f;
    const float X=Tall?CX-Span*.5f:57.f,Y=Tall?H-850:CY-390;
    if(Tall) Shade(Y-200,H-Y+200,true,.93f);
    else Pic("Fade",0,0,970,H,A(Deep,.96f));
    Header("Globe",TEXT("VESPER   /   ORBITAL SURVEY"),TEXT("Travel map"),X,Y,Span);
    for(int i=0;i<6;++i)
    {
        float Top=Y+117+i*85;
        bool Sel=P.Selection==i;
        float F=Orb.Progress(i);
        Box(X,Top,Span,74,Sel?Gold:A(Slate,.91f),14);
        Label(FString::Printf(TEXT("0%d"),i+1),X+20,Top+32,19,Sel?Deep:Dull,1);
        Label(SectorName(i),X+75,Top+30,26,Sel?Deep:White,1);
        Label(FString::Printf(TEXT("%.2f%%"),F*100),X+Span-27,Top+31,19,Sel?Deep:Mint,1,2);
        Bar(X+75,Top+54,Span-102,5,F,Sel?Dark:Mint);
        Hit(X,Top,Span,74,i);
    }
    Label(TEXT("Jump to uncleaned ground in any sector."),X+5,Y+656,21,White,0,0,true);
    Row(6,"Back",TEXT("Return to work"),X,Y+692,Span,58);
    Footer(X,Y+798,Span,TEXT("Travel"));
    Box(W-294,38,252,77,A(Dark,.88f),18);
    Icon("Core",W-255,76,36,Gold);
    Label(FString::Printf(TEXT("%d / 12  sun cores"),Orb.Gear.Relics()),W-219,75,22,White,1);
    FVector2D Pos;
    for(int i=0;i<Orb.Lost.Num();++i)
    {
        if(((Orb.Gear.Finds>>i)&1)||(P.Stage->MapNormal|Orb.Lost[i])<.42||FaceAt(Orb.Lost[i])!=P.Focus) continue;
        FVector2D Pin;
        if(P.ProjectWorldLocationToScreen(Ground(Orb.Lost[i],120.),Pin))
        {
            Pin/=S;
            if(Tall?Pin.Y>Y-20:Pin.X<X+Span+25) continue;
            Dot(Pin.X,Pin.Y,19,A(Deep,.92f));
            Icon("Core",Pin.X,Pin.Y,26,Gold);
        }
    }
    if((P.Stage->MapNormal|Pilot.Up)>.37&&P.ProjectWorldLocationToScreen(Pilot.Point()+Pilot.Up*180.,Pos))
    {
        Pos/=S;if(Tall?Pos.Y>Y-20:Pos.X<X+Span+25) return;
        Dot(Pos.X,Pos.Y,18,Deep);Dot(Pos.X,Pos.Y,11,Gold);
        Label(TEXT("YOU"),Pos.X,Pos.Y-36,19,White,1,1,true);
    }
}
void FFlightDeck::Finish()
{
    if(P.Screen==EScreen::Restart)
    {
        float L=CX-365,T=CY-182;
        Panel(L,T,730,364);
        const bool Online=P.GetNetMode()==NM_ListenServer;
        Header(Online?"Crew":"Restart",Online?TEXT("HOST SESSION"):TEXT("NEW SHIFT"),Online?TEXT("Close crew?"):TEXT("Restart Vesper?"),L+40,T+22,650);
        Label(Online?TEXT("Save the shift, ship crew cargo and disconnect everyone."):TEXT("This replaces your current progress and all upgrades."),CX,T+160,23,Dull,0,1,false,662);
        Row(0,"Back",TEXT("Keep playing"),L+39,T+238,322,68,true);
        Row(1,Online?"Save":"Restart",Online?TEXT("Save & close"):TEXT("Restart"),L+377,T+238,304,68,true);
        return;
    }
    float X=Tall?CX-226:84,Y=Tall?H-645:CY-273;
    if(Tall) Shade(Y-175,H-Y+175,true,.94f);
    else Pic("Fade",0,0,1110,H,A(Deep,.955f));
    Icon("Emblem",X+42,Y+40,89,Ink::White);
    Label(TEXT("VESPER   /   SHIFT COMPLETE"),X+110,Y+40,23,Mint,1);
    Label(TEXT("100%"),X,Y+168,145,Gold,2);
    Label(TEXT("You lit up a moon."),X+8,Y+273,46,White,2);
    Label(FString::Printf(TEXT("%d %s    /    %d %s    /    %02d:%02d"),Orb.Gear.Trips,Orb.Gear.Trips==1?TEXT("shipment"):TEXT("shipments"),Orb.Gear.Relics(),Orb.Gear.Relics()==1?TEXT("sun core"):TEXT("sun cores"),int(Orb.Elapsed/60),int(Orb.Elapsed)%60),X+8,Y+337,23,Dull);
    Row(0,"Globe",TEXT("Explore Vesper"),X+8,Y+418,437);
    Row(1,"Restart",P.GetNetMode()==NM_Standalone?TEXT("New shift"):TEXT("Quit"),X+8,Y+502,437);
}
