#pragma once
#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "GameFramework/PlayerController.h"
#include "GameFramework/HUD.h"
#include "Subsystems/GameInstanceSubsystem.h"
#include "Orbit.h"
#include "Circuits.h"
#include "SunGame.generated.h"

class ASunStage;
class ASunPlayer;
class UTexture2D;
struct FSunSounds;
class FSunMixCheck;

// The last garage row pairs the paint shop with the eighth tool.
inline constexpr int PaintEntry=Sun::ToolCount+Sun::VehicleCount+1;
static_assert(Sun::ToolCount==Sun::VehicleCount+2);
enum class EScreen : uint8 { Title, Play, Workshop, Survey, Pause, Settings, Guide, Link, Address, Restart, Victory, Garage, Devices, Display, Construction, Blueprints, PaintShop };
enum class EDevice : uint8 { Desktop, Controller, Fingers };
enum class EOrder : uint8 { Use, Upgrade, Fill, Balance, AutoTune, Build, Remote, Ride, SelectTool, Travel, Home, Save };
namespace Cmd
{
    constexpr int Accept=101,Back=102,Pause=103,Work=104,Jump=105,Shop=106,Map=107,Use=108,
        Scan=109,Drive=110,ForwardTool=111,PrevTool=112,View=113,Deploy=114,Sprint=115,
        Home=116,SweepLock=117,Send=118,Left=119,Right=120,FireAim=121,PrevPage=122,NextPage=123,
        Batch=124,Balance=125,AutoTune=126,Catalog=127,ReturnShop=128,Priority=129;
}
struct FButton
{
    FBox2D Bounds;
    int Action;
};
struct FContact
{
    FVector2D Start=FVector2D::ZeroVector,Now=FVector2D::ZeroVector;
    int Action=-1;
    bool bActive=false;
};
struct FControls
{
    TSet<FKey> Pressed;
    FVector2D Mouse=FVector2D::ZeroVector;
    FVector2D Stick=FVector2D::ZeroVector, Aim=FVector2D::ZeroVector;
    FVector2D TouchLook=FVector2D::ZeroVector, TouchMove=FVector2D::ZeroVector;
    FVector2D Pointer=FVector2D(-1,-1);
    FContact Fingers[10];
    int LeftFinger=-1, RightFinger=-1;
    bool bJump=false, bContinuous=false, bRunLock=false,bTrigger=false,bHasTriggerAxis=false,bJumpTouch=false;
    float Wait=0;
    int LastDirection=0;
    bool Held(const FKey& Key) const { return Pressed.Contains(Key); }
    void Release(bool KeepToggles=false);
};
struct FOptions
{
    int Look=5, PadLook=5, TouchLook=5, Music=5, Fx=7, Fov=90, Motion=4, Frame=2;
    int RenderScale=6, ShadowTier=2, Finish=0;
    int BestMs[Sun::Circuit::Count]={};
    bool bVSync=false, bOcclusion=true, bBloom=true, bFrameMeter=false;
    int MoveDead=16, AimDead=14, Response=1, Rumble=7;
    bool bInvert=false,bTouch=false,bThird=false,bHighCam=false;
    bool bLeftHand=false, bFixedPad=false, bToggleSprint=false, bKeepSweep=true;
    void Read();
    void Write() const;
    void Apply() const;
    void ChangeDisplay(int Row, int Sign);
    FString FrameLabel() const;
};
USTRUCT()
struct FSunPose
{
    GENERATED_BODY()
    UPROPERTY() int32 Id=0;
    UPROPERTY() FVector_NetQuantizeNormal Up=FVector::UpVector;
    UPROPERTY() FVector_NetQuantizeNormal Front=FVector::ForwardVector;
    UPROPERTY() float Lift=0;
    UPROPERTY() float Pitch=0;
    UPROPERTY() uint16 WarpSerial=0;
    UPROPERTY() uint8 Flags=0;
    UPROPERTY() uint8 Tool=0;
    UPROPERTY() uint8 Vehicle=0;
    UPROPERTY() uint8 Finish=0;
};

UCLASS()
class USunLink : public UGameInstanceSubsystem
{
    GENERATED_BODY()
public:
    virtual void Initialize(FSubsystemCollectionBase& Collection) override;
    virtual void Deinitialize() override;
    FString Notice;
};
UCLASS()
class ASunMode : public AGameModeBase
{
    GENERATED_BODY()
public:
    ASunMode();
    virtual void InitGame(const FString& Map, const FString& Options, FString& Error) override;
    virtual void Tick(float DeltaSeconds) override;
    virtual void Logout(AController* Exiting) override;
    TSharedPtr<Sun::FOrbit> Orb;
    FString Slot=TEXT("Vesper2");
    TFuture<bool> PendingSave;
    Sun::FPilot SavedPilot;
    int NextId=1;
    bool bHasSave=false,bStarted=false,bTest=false;
    float NetClock=0,SaveClock=0;
    void SaveNow(ASunPlayer* Host,bool bQuiet=false);
    Sun::FPilot SavePilot(ASunPlayer* Host) const;
    void StartNew(ASunPlayer* Host);
    void SettleGuests();
    virtual void PreLogin(const FString& Options,const FString& Address,const FUniqueNetIdRepl& UniqueId,FString& ErrorMessage) override;
    void Snapshot(ASunPlayer* Client);
    ASunPlayer* Local() const;
};
UCLASS()
class ASunPlayer : public APlayerController
{
    GENERATED_BODY()
public:
    ASunPlayer();
    virtual void BeginPlay() override;
    virtual void EndPlay(const EEndPlayReason::Type Reason) override;
    virtual void PlayerTick(float DeltaSeconds) override;
    virtual bool InputKey(const FInputKeyEventArgs& Args) override;
    virtual bool InputTouch(const FTouchId TouchId, const ETouchType::Type Type, const FVector2D& Location, const float Force, const uint64 Timestamp) override;
    virtual void FlushPressedKeys() override;
    UPROPERTY() TObjectPtr<ASunStage> Stage;
    TSharedPtr<Sun::FOrbit> Orb;
    TSharedPtr<FSunSounds> Sounds;
    Sun::FPilot Pilot;
    FOptions Options;
    Sun::Circuit::FRoute Routes[Sun::Circuit::Count];
    Sun::Circuit::FLap Lap;
    void MarkCircuit();
    void UpdateCircuit(float Dt);
    FControls Keys;
    TArray<FButton> Buttons;
    TArray<FSunPose> Crew;
    EScreen Screen=EScreen::Title,Previous=EScreen::Title;
    EDevice Device=EDevice::Desktop;
    int Id=0, Selection=0, Hovered=-1, Focus=0, HintCell=-1;
    float Clock=0, ScreenAge=0, ScanLeft=0, ToastLeft=0, PickTime=0, SellTime=0, NetClock=0, ServerClock=0;
    float MeterTime=0, MeterFPS=0;
    int MeterFrames=0;
    double LastStep=0;
    float LastDustSound=0,EmptySweep=0,PickupGlow=0;
    int Streak=0,LastGrade=0,LastRank=0,BookPage=0;
    int PlanFocus=0,PlanOrder=0;
    uint32 KnownFinishes=0;
    void UpdateFinish();
    float GradeTime=0,ScanDuration=0;
    int LastLoad=0, LastTrips=0, LastBoom=0, LastBonus=0, LastEvent=0, LastRemaining=-1;
    float InputScale=1, ViewW=1600, ViewH=900;
    bool bExists=false,bReady=true,bWon=false,bRunning=false,bReframe=true,bPhoto=false,bJumped=false;
    bool bCheck=false,bDemo=false,bSkipSave=false,bDirtyNet=false;
    bool bTestConnect=false,bStress=false,bTestCrew=false,bDiagnostics=false;
    void DiagnosticsTick(float Dt);
    FString Toast;
    FString Address=TEXT("127.0.0.1");
    bool bConnecting=false;
    double ConnectionStart=0.;
    void CancelJoin(bool Timeout);
    void UpdateLink();
    FVector ScanTarget=FVector::ZeroVector;
    uint16 WarpSerial=0;
    void SetScreen(EScreen New,int Selected=0);
    void StartShift(bool bNew=false);
    void SetDevice(EDevice New);
    void Dispatch(int Key);
    void Navigate(int Dir);
    void Adjust(int Dir);
    void Activate(int Index);
    void Interaction(EOrder Order,int Arg=0);
    void Perform(EOrder Order,int Arg);
    void Pulse();
    Sun::FDrive ReadInput(float Dt);
    void UpdateCapture();
    int Hit(const FVector2D& Location) const;
    static bool Portrait(float W,float H) { return W<H*.97f; }
    bool Portrait() const { return Portrait(ViewW,ViewH); }
    bool TouchMode() const { return Device==EDevice::Fingers || Options.bTouch; }
    FVector2D PadCenter() const { return FVector2D(Options.bLeftHand?ViewW-161.f:161.f,ViewH-166.f); }
    bool IsHost() const { return HasAuthority(); }
    int MenuCount() const;
    void Notify(const FString& S, float Time=2.45f);
    void Sfx(FName Key,float Gain=1.f,float Pitch=1.f);
    void Feedback(float Strength,float Seconds);
    void TestTick(float Dt);
    void ValidateCore();
    void FrameShot(const FString& Name);
    void UpdateSync(float DeltaTime);
    void TestInput();
    void TestCrew(float Dt);
    void TestScale(float Dt);
    int LoadCrew=0;
    void TestJourney();
    void TestConnection();
    void TestStress(float Dt);
    void TestDemo(float Dt);
    bool bScoreCheck=false;
    void TestScore();
    void TestCovers();
    void CaptureMix(bool bStart);
    void AdvanceMix(float Seconds);
    TSharedPtr<FSunMixCheck, ESPMode::ThreadSafe> CheckMix;
    int CheckFailures=0;
    float BenchmarkWarm=0;
    FVector CheckPosition=FVector::ZeroVector;
    int PreviousCount=0;
    float BlockUntil=0;
    float TestClock=0;
    int TestStep=0;
    FString CheckDir;
    TArray<uint8> Incoming,Outgoing;
    TArray<int32> Deferred;
    int SentBytes=0,AckedBytes=0,ExpectedBytes=0,LastLayout=-1;
    float StreamAllowance=0,TravelBudget=124,SyncAge=0;
    bool bReceiving=false,bApplied=false;
    void SendState(bool Full);
    void PumpStream(float Dt);
    TArray<float> Durations;
    UFUNCTION(Server,Reliable) void ServerOrder(uint8 Order,int Arg);
    UFUNCTION(Server,Reliable) void ServerInit();
    UFUNCTION(Server,Unreliable) void ServerPose(FSunPose Pose);
    UFUNCTION(Server,Reliable) void ServerChunkAck(int TotalBytes);
    UFUNCTION(Client,Reliable) void ReceiveBits(int Offset,const TArray<uint8>& Data,int TotalBytes);
    UFUNCTION(Client,Reliable) void ReceiveCells(const TArray<uint8>& Cells);
    UFUNCTION(Client,Reliable) void ReceiveStatus(const TArray<uint8>& Data);
    UFUNCTION(Client,Reliable) void ReceiveLayout(const TArray<uint8>& Data);
    UFUNCTION(Client,Unreliable) void ReceiveCrew(const TArray<FSunPose>& People);
    UFUNCTION(Client,Reliable) void ReceiveNotice(const FString& S);
    UFUNCTION(Client,Reliable) void ReceiveWarp(FVector_NetQuantizeNormal Destination, FVector_NetQuantizeNormal Front, uint16 Serial,bool bMayResume);
    UFUNCTION(Client,Reliable) void ReceiveMotionMode(uint8 Tool,uint8 Vehicle);
    UFUNCTION(Client,Reliable) void ReceiveFlight(FVector_NetQuantizeNormal Destination,FVector_NetQuantizeNormal Front,float Seconds,uint16 Serial,bool bMayResume);
    FSunPose CurrentPose() const;
};

UCLASS()
class ASunHUD : public AHUD
{
    GENERATED_BODY()
public:
    virtual void DrawHUD() override;
    UPROPERTY() TMap<FName,TObjectPtr<UTexture2D>> Textures;
    UTexture2D* Image(FName Name);
};
