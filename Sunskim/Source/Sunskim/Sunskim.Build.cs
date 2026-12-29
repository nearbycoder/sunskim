using UnrealBuildTool;

public class Sunskim : ModuleRules
{
    public Sunskim(ReadOnlyTargetRules Target) : base(Target)
    {
        PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;
        if (Target.Configuration != UnrealTargetConfiguration.Shipping)
            PrivateDependencyModuleNames.AddRange(new[] { "AudioMixerCore", "NonRealtimeAudioRenderer", "SignalProcessing" });
        PublicDependencyModuleNames.AddRange(new[] {
            "EnhancedInput", "ApplicationCore", "Core", "CoreUObject", "Engine", "InputCore", "ProceduralMeshComponent",
            "Slate", "SlateCore", "RenderCore", "RHI", "ImageWrapper", "Projects",
            "Sockets", "Networking", "AudioMixer"
        });
    }
}
