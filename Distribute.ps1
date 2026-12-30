# Assemble archives from an explicit list of project files. Requires 7-Zip in PATH.
param([ValidateSet('All','Game','Source')][string]$Mode='All')
$ErrorActionPreference='Stop'
$Root=(Resolve-Path -LiteralPath $PSScriptRoot).Path
$Paths=& "$PSScriptRoot\BuildPaths.ps1"
$Version=$Paths.Version
$Stage=$Paths.Shipping
$Release=Join-Path $Stage 'Downloads'
$Run=Join-Path $Stage 'Windows'
New-Item -ItemType Directory -Force -Path $Release | Out-Null
if($Mode -ne 'Source'){Get-Command 7z.exe -ErrorAction Stop|Out-Null}

function New-SunskimBundle([string]$Base,[string]$Filename,[string[]]$Items) {
    $Zip=Join-Path $Release $Filename
    $Draft=Join-Path $Release ("Sunskim-"+[Guid]::NewGuid().ToString('N')+'.zip')
    Push-Location $Base
    try {
        foreach($Path in $Items){
            if(!(Test-Path -LiteralPath $Path)){throw "Required bundle input is missing. $Path"}
        }
        & 7z.exe a -tzip -mx=5 -mmt=4 '-xr!__pycache__' '-xr!*.pyc' '-xr!Saved' '-xr!*.log' '-xr!.git' '-xr!*.pdb' '-xr!*.sun*' '-xr!*.jks' '-xr!*.dat.tmp' '-xr!*.p12' '-xr!*.key' '-xr!*.keystore' $Draft @Items | Select-Object -Last 5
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
    if(!(Select-String -LiteralPath "$Root\Sunskim\Config\DefaultGame.ini" -Pattern "^ProjectVersion=$([Regex]::Escape($Version))$" -Quiet)){throw 'Project version mismatch.'}
    if(!(Test-Path -LiteralPath "$Run\Sunskim\Content\Paks\Sunskim-Windows.ucas")){throw 'Missing Unreal game data.'}
    New-SunskimBundle $Stage "Sunskim-$Version-Windows-UE5.9-x64.zip" $Game
}
if($Mode -ne 'Game'){
    if(Select-String -LiteralPath "$Root\Sunskim\Config\DefaultEngine.ini" -Quiet -Pattern '^SecurityToken=.+'){throw 'Remove generated Android plugin settings before bundling.'}
    # Restrict the source bundle to the recorded tree. Local build caches,
    # private signing material, regenerated PCM and untracked files stay out.
    $VersionLine=& git -C $Root show 'HEAD:Sunskim/Config/DefaultGame.ini' | Select-String -Pattern "^ProjectVersion=$([Regex]::Escape($Version))$"
    if($LASTEXITCODE -or !$VersionLine){throw 'Commit the current project version before building the source archive.'}
    $Archive=Join-Path $Stage "Sunskim-$Version-Source.zip"
    & git -C $Root archive --format=zip --prefix="Sunskim-$Version/" --output=$Archive HEAD
    if($LASTEXITCODE){throw 'Could not archive the committed source.'}
    Get-FileHash -LiteralPath $Archive -Algorithm SHA256
}
if($Mode -ne 'Source'){
    Get-FileHash -LiteralPath (Join-Path $Release "Sunskim-$Version-Windows-UE5.9-x64.zip") -Algorithm SHA256
}
