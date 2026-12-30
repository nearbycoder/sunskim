# Isolated loopback load test using the packaged development game without graphics or audio.
param([ValidateRange(2,16)][int]$Players=4,[ValidatePattern('^[a-zA-Z0-9_-]+$')][string]$Label='Fleet')
$ErrorActionPreference='Stop'
$Bin=Join-Path (& "$PSScriptRoot\BuildPaths.ps1").Development 'Windows\Sunskim\Binaries\Win64\Sunskim.exe'
$Logs=Join-Path $PSScriptRoot "BuildLogs\$Label$Players"
$QA=Join-Path $PSScriptRoot "QA\$Label$Players"
New-Item -ItemType Directory -Path $Logs,$QA -Force|Out-Null
$Running=[System.Collections.Generic.List[System.Diagnostics.Process]]::new()
$Summary=[System.Collections.Generic.List[string]]::new()
$Base="-nullrhi -NoSound -multihome=127.0.0.1 -CrewTest -CrewSize=$Players -NoScreenMessages -NoSplash -Unattended -NoVerifyGC -FORCELOGFLUSH -NoSteam -NoLiveCoding -NoVSync -NoMessaging -NoCrashDialog -nomcp"
function Start-FleetPeer([int]$Number){
    $Info=Get-CimInstance -ClassName Win32_OperatingSystem
    if($Info.FreeVirtualMemory -lt 2700000 -or $Info.FreePhysicalMemory -lt 3300000){throw "Pausing fleet check at peer $Number because the PC is low on free memory."}
    $Out=Join-Path $Logs "$Number.log"
    if(Test-Path -LiteralPath $Out){Clear-Content -LiteralPath $Out}
    $Url=if($Number -eq 1){'-port=17881'}else{'127.0.0.1:17881 -CrewGuest'}
    $Options="$Url $Base -abslog=""$Out"" -UserDir=""$Logs\Profile$Number"""
    $Worker=Start-Process -FilePath $Bin -WindowStyle Hidden -PassThru -ArgumentList $Options
    $Running.Add($Worker)
}
try{
    Start-FleetPeer 1
    $Server=Join-Path $Logs '1.log'
    $Timeout=(Get-Date).AddSeconds(45)
    while(!(Test-Path $Server) -or !(Select-String -LiteralPath $Server -Pattern 'SOLARSCALE LISTEN 1' -Quiet)){
        if($Running[0].HasExited -or (Get-Date) -gt $Timeout){throw "Failed to host. See $Server"}
        Start-Sleep -Milliseconds 200
    }
    for($n=2;$n -le $Players;$n++){
        Start-FleetPeer $n
        Start-Sleep -Milliseconds 475
    }
    Write-Output "$Players local processes using UDP 17881"
    $Timeout=(Get-Date).AddSeconds(115)
    do {
        $Active=0
        foreach($Proc in $Running){if(!$Proc.HasExited){$Active++}}
        if((Get-Date) -gt $Timeout){throw "Timeout waiting for $Active instances."}
        if($Active){Start-Sleep -Milliseconds 500}
    } while($Active)
    $Shared=$null
    $Valid=0
    for($n=1;$n -le $Players;$n++){
        $File=Join-Path $Logs "$n.log"
        $Line=Select-String -LiteralPath $File -Pattern 'SOLARSCALE (PASS|FAIL)'|Select-Object -Last 1
        if(!$Line){Write-Warning "Missing status for $n. Inspect $File"; continue}
        $Text=$Line.Line.Substring($Line.Line.IndexOf('SOLARSCALE'))
        $Summary.Add($Text)
        Write-Output $Text
        if($Line.Line -match 'SOLARSCALE PASS id=\d+ tank=\d+ (shipped=\d+ balance=\d+ trips=\d+ left=\d+)'){
            if(!$Shared){$Shared=$Matches[1]}
            if($Shared -eq $Matches[1] -and $Running[$n-1].ExitCode -eq 0 -and (Select-String -LiteralPath $File -Pattern 'SOLARSCALE DONE' -Quiet)){$Valid++}
        }
    }
    $Summary | Set-Content -Path "$QA\Report.txt"
    if ($Valid -ne $Players){throw "Only $Valid of $Players peers completed with identical results. Logs in $Logs"}
    Write-Output "PASS. $Valid peers agree on every field."
} finally{
    foreach($Proc in $Running){if(!$Proc.HasExited){$Proc.Kill();$Proc.WaitForExit()}}
}
