# Exercises a packaged Development build. Every case runs in an isolated profile.
param(
    [ValidatePattern('^[a-zA-Z0-9_-]+$')][string]$Prefix='V2Final',
    [ValidateSet('All','Layouts','Journeys','LAN','Audio','Timing')][string]$Group='All',
    [switch]$SkipMain,
    [switch]$NoGraphicsLAN
)
$ErrorActionPreference='Stop'
$Bin=Join-Path (& "$PSScriptRoot\BuildPaths.ps1").Development 'Windows\Sunskim\Binaries\Win64\Sunskim.exe'
if(!(Test-Path -LiteralPath $Bin)){throw 'Run Build.ps1 -Mode DevPackage first.'}
$Logs=Join-Path $PSScriptRoot 'BuildLogs'
New-Item -ItemType Directory -Path $Logs -Force | Out-Null
function Invoke-SunskimCase([string]$Case,[string]$Script,[string[]]$Options) {
    $Name=$Prefix+$Case
    $Log=Join-Path $Logs "$Name.run.txt"
    Write-Output "Starting $Name"
    & powershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot $Script) -Label $Name @Options *> $Log
    if($LASTEXITCODE -ne 0){
        Get-Content -LiteralPath $Log -Tail 25
        throw "Failed $Name. See $Log"
    }
    Write-Output "PASS $Name"
}
if($Group -in 'All','Layouts'){
    $Screens=@(
        @('Main',1920,1080),@('Tall',900,1600),@('Ultra',2560,1080),
        @('Narrow',800,1728),@('Standard',1440,1080),@('Square',1080,1080),@('Slate',1080,1440)
    )
    foreach($Test in $Screens){
        if($SkipMain -and $Test[0] -eq 'Main'){continue}
        Invoke-SunskimCase $Test[0] 'Verify.ps1' @('-Packaged','-Width',$Test[1],'-Height',$Test[2])
    }
}
if($Group -in 'All','Journeys'){
    Invoke-SunskimCase 'Mixed' 'Verify.ps1' @('-Packaged','-Option','SolarJourney')
    Invoke-SunskimCase 'Boots' 'Verify.ps1' @('-Packaged','-Option','SolarJourney','-Extra','-FootOnly')
    Invoke-SunskimCase 'Sixty' 'Verify.ps1' @('-Packaged','-Option','SolarJourney','-Extra','-JourneyHz=60')
}
if($Group -in 'All','LAN'){
    $ConnectArgs=@('-Packaged','-Option','SolarConnect')
    $CrewArgs=@('-Packaged')
    if($NoGraphicsLAN){
        $ConnectArgs+=@('-Extra','-nullrhi -NoVSync')
        $CrewArgs+='-NoGraphics'
    }
    Invoke-SunskimCase 'Connect' 'Verify.ps1' $ConnectArgs
    Invoke-SunskimCase 'Crew' 'CheckCrew.ps1' $CrewArgs
    Invoke-SunskimCase 'Drop' 'CheckCrew.ps1' ($CrewArgs+'-DropHost')
    Invoke-SunskimCase 'Large' 'CheckCrew.ps1' ($CrewArgs+'-Large')
    Invoke-SunskimCase 'Finale' 'CheckCrew.ps1' ($CrewArgs+'-Finale')
    Invoke-SunskimCase 'Fleet' 'CheckFleet.ps1' @('-Players','16')
}
if($Group -in 'All','Audio'){
    # The offline submix is clocked by the game. Rendering every frame can
    # starve the score test on a busy GPU without changing what it measures.
    Invoke-SunskimCase 'Score' 'Verify.ps1' @('-Packaged','-Option','SolarScore','-Width','640','-Height','360','-Extra','-nullrhi -NoVSync')
}
if($Group -in 'All','Timing'){
    Invoke-SunskimCase 'Fluid' 'Verify.ps1' @('-Packaged','-Option','SolarStress','-Width','1920','-Height','1080')
    Invoke-SunskimCase 'High' 'Verify.ps1' @('-Packaged','-Option','SolarStress','-Width','2560','-Height','1440')
}
