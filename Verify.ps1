param(
    [ValidatePattern('^[a-zA-Z0-9_-]+$')][string]$Label='Playtest',
    [ValidateSet('SolarCheck','SolarJourney','SolarDemo','SolarStress','SolarEndurance','SolarCovers','SolarScore','CrewTest','SolarConnect')][string]$Option='SolarCheck',
    [int]$Width=1600,[int]$Height=900,[string]$Extra='',[switch]$Packaged,[switch]$Audio,
    [string]$Engine='D:\Epic Games\UE_5.9'
)
$ErrorActionPreference='Stop'
$Log=Join-Path $PSScriptRoot "BuildLogs\$Label.log"
$Shots=Join-Path $PSScriptRoot "QA\$Label"
New-Item -ItemType Directory -Path $Shots, (Split-Path $Log) -Force | Out-Null
if(Test-Path -LiteralPath $Log){Clear-Content -LiteralPath $Log}
$Project=Join-Path $PSScriptRoot 'Sunskim\Sunskim.uproject'
$UserPath=Join-Path $Shots 'Profile'
New-Item -ItemType Directory -Path $UserPath -Force | Out-Null
$LongShift=$Option -eq 'SolarEndurance'
if($LongShift) { $Option='SolarStress'; $Extra+=' -LongShift' }
if ($Option -eq 'SolarScore') { $Option='SolarCheck'; $Extra+=' -SolarScore'; $Audio=$true }
if ($Option -eq 'SolarCovers') { $Option='SolarCheck'; $Extra+=' -SolarCovers' }
if ($Packaged) {
    $Exe=Join-Path (& "$PSScriptRoot\BuildPaths.ps1").Development 'Windows\Sunskim\Binaries\Win64\Sunskim.exe'
    $ProjectArgs=''
} else {
    $Exe=Join-Path $Engine 'Engine\Binaries\Win64\UnrealEditor.exe'
    $ProjectArgs="""$Project"" -game -ModelContextProtocolPort=17877"
}
$SoundSwitch=if($Audio){'-DeterministicAudio'}else{'-NoSound'}
$Arguments="$ProjectArgs $Extra -UserDir=""$UserPath"" -$Option -SolarDir=""$Shots"" -abslog=""$Log"" -ResX=$Width -ResY=$Height -windowed -ForceRes -RenderOffscreen -Unattended -NoSplash -nop4 -NoLiveCoding -NoScreenMessages -NoVerifyGC $SoundSwitch"
$Proc=Start-Process -FilePath $Exe -WindowStyle Hidden -PassThru -ArgumentList $Arguments
Write-Output "Test process $($Proc.Id) recording $Label"
$Timeout=if($LongShift){14*60*60*1000}elseif($Option -eq 'SolarDemo'){1800000}else{600000}
if(!$Proc.WaitForExit($Timeout)){
    if(!$Proc.HasExited) {$Proc.Kill();$Proc.WaitForExit()}
    throw "Timeout. See $Log"
}
Get-Content -LiteralPath $Log | Where-Object { $_ -match 'SUNTEST|SUNSKIM FRAME|SUNSKIM stage ready|Failed to compile|Fatal error|Assertion failed|ensure condition failed|Error:.*Shader' } | Select-Object -Last 88
if($Proc.ExitCode){exit $Proc.ExitCode}
if($LongShift -and !(Select-String -LiteralPath $Log -Pattern 'SUNTEST END failures=0 endurance=' -Quiet)){throw "Endurance run missing or failed. Rebuild the Development target."}
if($Option -in 'SolarCheck','SolarJourney','SolarStress','SolarDemo','SolarConnect'){
    if(!(Select-String -LiteralPath $Log -Pattern 'SUNTEST END failures=0' -Quiet)){throw "Gameplay checks failed. See $Log"}
}
if(Select-String -LiteralPath $Log -Pattern 'Fatal error|Assertion failed|ensure condition failed|Missing sound |Missing mesh |SUNSKIM UI image missing|Failed to compile Material' -Quiet){throw "Runtime errors. See $Log"}
exit 0
