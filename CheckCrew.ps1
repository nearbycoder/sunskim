param(
    [ValidatePattern('^[a-zA-Z0-9_-]+$')][string]$Label='Crew',
    [switch]$DropHost,[switch]$Large,[switch]$Finale,[switch]$Packaged,
    [string]$Engine='D:\Epic Games\UE_5.9',[switch]$NoGraphics
)
$ErrorActionPreference='Stop'
$Bin=Join-Path $Engine 'Engine\Binaries\Win64\UnrealEditor.exe'
$Project=Join-Path $PSScriptRoot 'Sunskim\Sunskim.uproject'
$Lead="""$Project"" -game"
if ($Packaged) {
    $Bin=Join-Path (& "$PSScriptRoot\BuildPaths.ps1").Development 'Windows\Sunskim\Binaries\Win64\Sunskim.exe'
    $Lead=''
}
$Shots=Join-Path $PSScriptRoot "QA\$Label"
$LogDir=Join-Path $PSScriptRoot 'BuildLogs'
New-Item -ItemType Directory -Path $Shots,$LogDir -Force | Out-Null
$Base="-CrewTest -multihome=127.0.0.1 -SolarDir=""$Shots"" -windowed -ResX=960 -ResY=540 -ForceRes -RenderOffscreen -Unattended -NoSplash -nop4 -NoLiveCoding -NoScreenMessages -NoSound"
if($NoGraphics){$Base+=' -nullrhi -NoVSync'}
if($Finale -and ($DropHost -or $Large)){throw 'The final shipment is a separate scenario.'}
if($DropHost){$Base+=' -HostEnds'}
if($Large){$Base+=' -CrewLarge'}
if($Finale){$Base+=' -CrewFinale'}
$ServerLog=Join-Path $LogDir "$($Label)Host.log"
$ClientLog=Join-Path $LogDir "$($Label)Guest.log"
function Start-CrewInstance([string]$Command, [string]$Log) {
    if(Test-Path -LiteralPath $Log){Clear-Content -LiteralPath $Log}
    $Profile=Join-Path $Shots ([IO.Path]::GetFileNameWithoutExtension($Log)+'Profile')
    New-Item -ItemType Directory -Path $Profile -Force | Out-Null
    Start-Process -FilePath $Bin -WindowStyle Hidden -PassThru -ArgumentList "$Lead $Command $Base -abslog=""$Log"" -UserDir=""$Profile"" -FORCELOGFLUSH"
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
    if($ServerProc.ExitCode -or $ClientProc.ExitCode){throw 'A co-op process failed.'}
    if($Finale) {
        $Final=@()
        foreach($Path in @($ServerLog,$ClientLog)){
            $Pass=Select-String -LiteralPath $Path -Pattern 'SOLARNET (HOST|GUEST) FINAL PASS (shipped=\d+ polished=\d+ credits=\d+ surface=[0-9a-f]+)' | Select-Object -First 1
            if(!$Pass){throw 'Missing final delivery.'}
            $Final+=$Pass.Matches[0].Groups[2].Value
        }
        if($Final[0] -ne $Final[1]){throw 'Hosts and guests have different final states.'}
    } else {
        $HostDone=if($DropHost){'SOLARNET HOST LEAVING'}else{'SOLARNET LOGOUT PASS'}
        $GuestDone=if($DropHost){'SOLARNET GUEST RETURN PASS'}else{'SOLARNET GUEST SELL PASS'}
        foreach($Expected in @($HostDone,'SOLARNET HOST PAINT PASS','SOLARNET HOST BELT PASS','SOLARNET HOST PASS')){
            if(!(Select-String -LiteralPath $ServerLog -Pattern $Expected -Quiet)){throw "Missing $Expected"}
        }
        foreach($Expected in @($GuestDone,'SOLARNET GUEST PAINT PASS','SOLARNET GUEST SYNC PASS','SOLARNET GUEST UPGRADE PASS','SOLARNET GUEST BELT PASS','SOLARNET GUEST SELL PASS','SOLARNET GUEST LOCK PASS')){
            if(!(Select-String -LiteralPath $ClientLog -Pattern $Expected -Quiet)){throw "Missing $Expected"}
        }
    }
} finally {
    foreach($Running in @($ClientProc,$ServerProc)){
        if($Running -and !$Running.HasExited){$Running.Kill();$Running.WaitForExit()}
    }
}
