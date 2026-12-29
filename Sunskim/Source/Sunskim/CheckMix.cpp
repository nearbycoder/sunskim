#include "SunGame.h"

#if !UE_BUILD_SHIPPING
#include "Engine/World.h"
#include "AudioDevice.h"
#include "AudioMixerDevice.h"
#include "AudioMixerPlatformNonRealtime.h"
#include "ISubmixBufferListener.h"
#include "Sound/SoundSubmix.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "Serialization/MemoryWriter.h"
#include "Misc/CommandLine.h"
#include "HAL/FileManager.h"

// Development captures use the deterministic Unreal renderer. No recording
// devices or other applications' playback are accessed.
class FSunMixCheck final : public ISubmixBufferListener
{
public:
    Audio::FMixerPlatformNonRealtime* Renderer=nullptr;
    FCriticalSection Guard;
    TArray<int16> Samples;
    int32 Hz=0,Channels=0;
    float Peak=0;
    double Energy=0;
    bool bFinished=false;
    virtual bool IsRenderingAudio() const override {return true;}
    virtual const FString& GetListenerName() const override
    {
        static const FString Label=TEXT("SUNSKIM offline mix");
        return Label;
    }
    virtual void OnNewSubmixBuffer(const USoundSubmix*,float* Source,int32 Count,int32 Width,int32 Rate,double) override
    {
        FScopeLock Lock(&Guard);
        if(bFinished||Samples.Num()>48000*2*100) return;
        if(!Hz) {Hz=Rate;Channels=Width;}
        if(Hz!=Rate||Channels!=Width) return;
        int First=Samples.AddUninitialized(Count);
        for(int j=0;j<Count;++j)
        {
            float Value=FMath::IsFinite(Source[j])?Source[j]:0;
            Peak=FMath::Max(Peak,FMath::Abs(Value));
            Energy+=double(Value)*Value;
            Samples[First+j]=int16(FMath::RoundToInt(FMath::Clamp(Value,-1.f,1.f)*32767));
        }
    }
    bool Finish(FString Dest)
    {
        FScopeLock Lock(&Guard);
        bFinished=true;
        if(!Channels||!Hz||Samples.IsEmpty()) return false;
        TArray<uint8> Wave;
        FMemoryWriter W(Wave,true);
        auto Tag=[&W](const char* Name) { W.Serialize(const_cast<char*>(Name),4); };
        uint32 Bytes=Samples.Num()*2,Total=Bytes+36,Header=16,Rate=Hz*Channels*2;
        uint16 Width=Channels,Stride=2*Channels,Format=1,Depth=16;
        Tag("RIFF");W<<Total;Tag("WAVE");Tag("fmt ");
        W<<Header<<Format<<Width<<Hz<<Rate<<Stride<<Depth;
        Tag("data");W<<Bytes;W.Serialize(Samples.GetData(),Bytes);W.Close();
        UE_LOG(LogTemp,Display,TEXT("SUNTEST MIX hz=%d channels=%d seconds=%.3f peak=%.4f rms=%.4f"),Hz,Channels,double(Samples.Num())/(Channels*Hz),Peak,FMath::Sqrt(Energy/Samples.Num()));
        return FFileHelper::SaveArrayToFile(Wave,*Dest)&&Energy>0.1&&Peak<1.f;
    }
};
void ASunPlayer::AdvanceMix(float Seconds)
{
    if(CheckMix&&CheckMix->Renderer&&Seconds>0.f) CheckMix->Renderer->RenderAudio(Seconds);
}
void ASunPlayer::CaptureMix(bool bStart)
{
    auto* DeviceOut=GetWorld()->GetAudioDeviceRaw();
    if(bStart)
    {
        if(!DeviceOut||!DeviceOut->IsNonRealtime()||CheckMix) return;
        CheckMix=MakeShared<FSunMixCheck,ESPMode::ThreadSafe>();
        auto* Mixer=static_cast<Audio::FMixerDevice*>(DeviceOut);
        CheckMix->Renderer=static_cast<Audio::FMixerPlatformNonRealtime*>(Mixer->GetAudioMixerPlatform());
        // UE's automatic offline render uses the initial engine dt. Drive the
        // submix with the actual simulation steps so picture and sound stay in sync.
        CheckMix->Renderer->SetRenderOnRequestOnly(true);
        DeviceOut->RegisterSubmixBufferListener(CheckMix.ToSharedRef(),DeviceOut->GetMainSubmixObject());
        return;
    }
    if(!CheckMix) return;
    if(CheckMix->Renderer) CheckMix->Renderer->SetRenderOnRequestOnly(false);
    if(DeviceOut) DeviceOut->UnregisterSubmixBufferListener(CheckMix.ToSharedRef(),DeviceOut->GetMainSubmixObject());
    if(CheckDir.IsEmpty()) FParse::Value(FCommandLine::Get(),TEXT("SolarDir="),CheckDir);
    if(CheckDir.IsEmpty()) CheckDir=FPaths::ProjectSavedDir()/TEXT("Shots");
    IFileManager::Get().MakeDirectory(*CheckDir,true);
    if(!CheckMix->Finish(CheckDir/TEXT("GameMix.wav")))
    {
        UE_LOG(LogTemp,Warning,TEXT("SUNTEST FAIL Offline mix missing or clipped"));
        ++CheckFailures;
    }
    CheckMix.Reset();
}
#endif
