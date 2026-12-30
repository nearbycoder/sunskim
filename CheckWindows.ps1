param(
    [switch]$Development, [switch]$D3D11,
    [ValidatePattern('^[a-zA-Z0-9_-]+$')][string]$Label='Shipping',
    [string]$Directory='',
    [ValidateRange(320,8192)][int]$Width=1600,
    [ValidateRange(320,8192)][int]$Height=900
)
$ErrorActionPreference='Stop'
if(!$Directory){
    $Paths=& "$PSScriptRoot\BuildPaths.ps1"
    $Base=if($Development){$Paths.Development}else{$Paths.Shipping}
    $Directory=Join-Path $Base 'Windows'
}
$Directory=(Resolve-Path -LiteralPath $Directory).Path
$Output=Join-Path $PSScriptRoot "QA\$Label"
$UserPath=Join-Path $Output 'Profile'
New-Item -ItemType Directory -Path $UserPath -Force |Out-Null
$Launcher=Join-Path $Directory 'Sunskim.exe'
$Driver=if($D3D11){'-d3d11'}else{'-d3d12'}
$Flags="-SunskimDiagnostics -RenderOffscreen -Unattended -NoSplash -NoSound -NoScreenMessages -windowed -ResX=$Width -ResY=$Height -ForceRes $Driver -UserDir=""$UserPath"""
$Started=(Get-Date).AddSeconds(-1)
$Proc=Start-Process -FilePath $Launcher -WorkingDirectory $Directory -WindowStyle Hidden -ArgumentList $Flags -PassThru
if(!$Proc.WaitForExit(120000)){
    if(!$Proc.HasExited){$Proc.Kill();$Proc.WaitForExit()}
    throw 'Startup check did not return within two minutes.'
}
if($Proc.ExitCode){throw "Sunskim launcher returned $($Proc.ExitCode)"}
$Candidates=@("$UserPath\Saved\Diagnostics")
foreach($Path in $Candidates){
    $Report=Join-Path $Path 'Report.txt'
    if(!(Test-Path -LiteralPath $Report) -or ((Get-Item -LiteralPath $Report).LastWriteTime -lt $Started)){continue}
    foreach($Check in 'Title.png','Sweep.png','Delivery.png','Map.png','Report.txt'){
        $Item=Get-Item -LiteralPath (Join-Path $Path $Check)
        if($Item.LastWriteTime -lt $Started -or ($Check.EndsWith('png') -and $Item.Length -lt 16384)) {throw "Incomplete $Check"}
        if($Check.EndsWith('.png')){
            $Image=[System.IO.File]::OpenRead($Item.FullName)
            try {
                $Png=New-Object byte[] 24
                if($Image.Read($Png,0,24) -ne 24 -or [BitConverter]::ToString($Png,0,8) -ne '89-50-4E-47-0D-0A-1A-0A'){throw "Invalid PNG $Check"}
                [Array]::Reverse($Png,16,4)
                [Array]::Reverse($Png,20,4)
                $ActualWidth=[BitConverter]::ToUInt32($Png,16)
                $ActualHeight=[BitConverter]::ToUInt32($Png,20)
                if($ActualWidth -ne $Width -or $ActualHeight -ne $Height){throw "Unexpected dimensions in $Check ($ActualWidth x $ActualHeight)"}
            } finally {$Image.Dispose()}
        }
        Copy-Item -LiteralPath $Item.FullName -Destination $Output -Force
    }
    Get-Content -LiteralPath $Report
    if(!(Select-String -LiteralPath $Report -Pattern '^Failures=0$' -Quiet)){throw "Diagnostics reported an error."}
    if(!(Select-String -LiteralPath $Report -Pattern '^SUNSKIM 2 startup check$' -Quiet)){throw 'Wrong version of the game.'}
    $Profiles=Get-ChildItem -LiteralPath $UserPath -Recurse -File -Filter 'Vesper*.sun*'
    if($Profiles){throw "Unexpected save in the diagnostic profile."}
    Write-Output "Passed $Driver at $Width x $Height on $Launcher, reports in $Output"
    exit 0
}
throw "No recent report found after launching $Launcher"
