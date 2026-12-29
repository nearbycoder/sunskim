# Assemble archives from an explicit list of project files. Requires 7-Zip in PATH.
param([ValidateSet('All','Game','Source')][string]$Mode='All')
$ErrorActionPreference='Stop'
$Root=(Resolve-Path -LiteralPath $PSScriptRoot).Path
$Release=Join-Path $Root 'Release'
$Run=Join-Path $Release 'Windows'
New-Item -ItemType Directory -Force -Path $Release | Out-Null
Get-Command 7z.exe -ErrorAction Stop|Out-Null

function New-SunskimBundle([string]$Base,[string]$Filename,[string[]]$Items) {
    $Zip=Join-Path $Release $Filename
    $Draft=Join-Path $Release ("Sunskim-"+[Guid]::NewGuid().ToString('N')+'.zip')
    Push-Location $Base
    try {
        foreach($Path in $Items){
            if(!(Test-Path -LiteralPath $Path)){throw "Required bundle input is missing. $Path"}
        }
        & 7z.exe a -tzip -mx=5 -mmt=4 '-xr!__pycache__' '-xr!*.pyc' '-xr!Saved' '-xr!*.log' '-xr!.git' '-xr!*.pdb' $Draft @Items | Select-Object -Last 5
        if($LASTEXITCODE){throw "Cannot package $Filename"}
        & 7z.exe t -mmt=4 $Draft | Select-Object -Last 6
        if($LASTEXITCODE){throw "Failed integrity check for $Filename"}
        Move-Item -LiteralPath $Draft -Destination $Zip -Force
    } finally {Pop-Location}
}

if($Mode -ne 'Source'){
    if(!(Test-Path -LiteralPath "$Run\Sunskim\Binaries\Win64\Sunskim-Win64-Shipping.exe")){throw 'Build.ps1 -Mode Package must complete first.'}
    Copy-Item -LiteralPath "$Root\Play guide.txt" -Destination "$Run\START HERE.txt" -Force
    Copy-Item -LiteralPath "$Root\Sunskim\Content\MediaData\UI\OFL.txt" -Destination "$Run\Barlow-OFL.txt" -Force
    Copy-Item -LiteralPath "$Root\Art\Bloodshot\LICENSE.txt" -Destination "$Run\Bloodshot-MIT.txt" -Force
    $Game=@('Windows\Sunskim.exe','Windows\START HERE.txt','Windows\Barlow-OFL.txt','Windows\Bloodshot-MIT.txt','Windows\NOTICES.txt','Windows\Engine','Windows\Sunskim')
    New-SunskimBundle $Release 'Sunskim-Windows.zip' $Game
}
if($Mode -ne 'Game'){
    if(Select-String -LiteralPath "$Root\Sunskim\Config\DefaultEngine.ini" -Quiet -Pattern '^SecurityToken=.+'){throw 'Remove generated Android plugin settings before bundling.'}
    $Files=@('README.md','Play guide.txt','Verification.md','.gitignore','Build.ps1','StageSdk.ps1','Verify.ps1','Record.ps1','CheckWindows.ps1','CheckCrew.ps1','CheckFleet.ps1','Distribute.ps1',
        'Sunskim\Sunskim.uproject','Sunskim\Source','Sunskim\SourceArt','Sunskim\Content','Sunskim\Config','Sunskim\Build\Windows\Application.ico',
        'Art','QA\Explorer','QA\Fleet','QA\Outpost','QA\Evidence')
    New-SunskimBundle $Root 'Sunskim-UE59-Source.zip' $Files
}

$Paths=@('Sunskim-Windows.zip','Sunskim-UE59-Source.zip','Sunskim-Gameplay.mp4')
$Lines=foreach($File in $Paths){
    $Location=Join-Path $Release $File
    if(Test-Path -LiteralPath $Location){
        $Hash=Get-FileHash -LiteralPath $Location -Algorithm SHA256
        $Hash.Hash.ToLowerInvariant()+'  '+$File
    }
}
$Lines | Set-Content -LiteralPath "$Release\SHA256SUMS.txt" -Encoding ASCII
$Lines
