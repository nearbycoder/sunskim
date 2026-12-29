param([ValidatePattern('^[a-zA-Z0-9_-]+$')][string]$Label='Crew',[switch]$DropHost,[switch]$Packaged,[string]$Engine='D:\Epic Games\UE_5.9')
$ErrorActionPreference='Stop'
$Bin=Join-Path $Engine 'Engine\Binaries\Win64\UnrealEditor.exe'
$Project=Join-Path $PSScriptRoot 'Sunskim\Sunskim.uproject'
$Lead="""$Project"" -game"
if ($Packaged) {
    $Bin=Join-Path $PSScriptRoot 'TestBuild\Windows\Sunskim\Binaries\Win64\Sunskim.exe'
    $Lead=''
}
$Shots=Join-Path $PSScriptRoot "QA\$Label"
$LogDir=Join-Path $PSScriptRoot 'BuildLogs'
New-Item -ItemType Directory -Path $Shots,$LogDir -Force | Out-Null
$Base="-CrewTest -multihome=127.0.0.1 -SolarDir=""$Shots"" -windowed -ResX=960 -ResY=540 -ForceRes -RenderOffscreen -Unattended -NoSplash -nop4 -NoLiveCoding -NoScreenMessages -NoSound"
if($DropHost){$Base+=' -HostEnds'}
$ServerLog=Join-Path $LogDir "$($Label)Host.log"
$ClientLog=Join-Path $LogDir "$($Label)Guest.log"
function Start-CrewInstance([string]$Command, [string]$Log) {
    if(Test-Path -LiteralPath $Log){Clear-Content -LiteralPath $Log}
    Start-Process -FilePath $Bin -WindowStyle Hidden -PassThru -ArgumentList "$Lead $Command $Base -abslog=""$Log"" -FORCELOGFLUSH"
}
$ServerProc=$null
$ClientProc=$null
try {
    $ServerProc=Start-CrewInstance '-port=17873 -ModelContextProtocolPort=17874' $ServerLog
    $Limit=(Get-Date).AddSeconds(100)
    while (!(Test-Path -LiteralPath $ServerLog) -or !(Select-String -LiteralPath $ServerLog -Pattern 'SOLARNET LISTEN 1' -Quiet)) {
        if($ServerProc.HasExited -or ((Get-Date) -gt $Limit)){ throw "Host unavailable. See $ServerLog" }
        Start-Sleep -Milliseconds 350
    }
    $ClientProc=Start-CrewInstance '127.0.0.1:17873 -CrewGuest -ModelContextProtocolPort=17875' $ClientLog
    Write-Output "Loopback crew, PID $($ServerProc.Id) and $($ClientProc.Id)"
    if(!$ClientProc.WaitForExit(115000) -or !$ServerProc.WaitForExit(95000)){throw "Co-op run exceeded timeout."}
    foreach($Path in @($ServerLog,$ClientLog)){
        Select-String -LiteralPath $Path 'SOLARNET|LogTemp: Display: SUNSKIM |Fatal error|Assertion failed|ensure condition failed|Network Failure|Connection Error' | ForEach-Object {$_.Line}
    }
    $HostDone=if($DropHost){'SOLARNET HOST LEAVING'}else{'SOLARNET LOGOUT PASS'}
    $GuestDone=if($DropHost){'SOLARNET GUEST RETURN PASS'}else{'SOLARNET GUEST SELL PASS'}
    if ($ServerProc.ExitCode -or $ClientProc.ExitCode -or !(Select-String -LiteralPath $ServerLog $HostDone -Quiet) -or !(Select-String -LiteralPath $ClientLog $GuestDone -Quiet) -or !(Select-String -LiteralPath $ClientLog 'SOLARNET GUEST SELL PASS' -Quiet)) { throw "Co-op verification failed." }
} finally {
    foreach($Running in @($ClientProc,$ServerProc)){
        if($Running -and !$Running.HasExited){$Running.Kill();$Running.WaitForExit()}
    }
}
