param([ValidateSet('Editor','Game','Package','DevPackage','Art','Sound','Score','Play')][string]$Mode='Editor',[string]$Engine='D:\Epic Games\UE_5.9')
$ErrorActionPreference = 'Stop'
$AutoSDK = Join-Path $PSScriptRoot 'Tools\AutoSDK'
if (Test-Path -LiteralPath "$AutoSDK\HostWin64\Win64\Windows Kits\NETFXSDK\4.6.2\Include\um\mscoree.h") {
    $env:UE_SDKS_ROOT = $AutoSDK
}
$Project = Join-Path $PSScriptRoot 'Sunskim\Sunskim.uproject'
$Batch = Join-Path $Engine 'Engine\Build\BatchFiles'
$Binary = Join-Path $Engine 'Engine\Binaries\Win64'
$Paths = & "$PSScriptRoot\BuildPaths.ps1"
$Out = $Paths.Shipping
if (!(Test-Path -LiteralPath "$Batch\Build.bat")) { throw "Unreal Engine 5.9 not found in $Engine. Pass -Engine with your installation path." }
if ($Mode -eq 'Editor' -or $Mode -eq 'Game') {
    $Target = if ($Mode -eq 'Editor') { 'SunskimEditor' } else { 'Sunskim' }
    & "$Batch\Build.bat" $Target Win64 Development "-Project=$Project" -WaitMutex -NoHotReload -MaxParallelActions=6
} elseif ($Mode -in 'Art','Sound','Score') {
    $Script = if ($Mode -eq 'Art') { 'Import.py' } else { 'ImportSound.py' }
    $ImportOptions = @()
    if ($Mode -eq 'Score') { $ImportOptions += '-NewScoreOnly' }
    & "$Binary\UnrealEditor-Cmd.exe" $Project -run=pythonscript "-script=$PSScriptRoot\Art\$Script" "-ini:Engine:[SystemSettings]:Interchange.FeatureFlags.Import.PNG=0" -unattended -nop4 -nosplash -AllowCommandletRendering -RenderOffscreen -d3d12 -NoSound -stdout -FullStdOutLogOutput @ImportOptions
} elseif ($Mode -eq 'Play') {
    & "$Binary\UnrealEditor.exe" $Project -game -windowed -ResX=1600 -ResY=900 -nosplash -NoLiveCoding
} else {
    $Config = if ($Mode -eq 'Package') { 'Shipping' } else { 'Development' }
    if ($Mode -eq 'DevPackage') { $Out = $Paths.Development }
    # BuildCookRun can fail immediately if another local project is compiling.
    $Limit=(Get-Date).AddMinutes(30)
    while(Get-CimInstance Win32_Process -Filter "Name='dotnet.exe'" | Where-Object { $_.CommandLine -like '*UnrealBuildTool.dll*' }){
        if((Get-Date) -gt $Limit){throw 'UnrealBuildTool is still in use by another build.'}
        Start-Sleep -Seconds 3
    }
    & "$Batch\RunUAT.bat" BuildCookRun "-project=$Project" -nop4 -unattended -build -cook -stage -archive "-archivedirectory=$Out" -pak -iostore -compressed -platform=Win64 "-clientconfig=$Config" -nodebuginfo -utf8output "-ubtargs=-MaxParallelActions=6"
}
exit $LASTEXITCODE
