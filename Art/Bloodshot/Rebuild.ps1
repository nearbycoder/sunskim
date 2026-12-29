# Requires the anomalyco/bloodshot source tree with its local Windows toolchain already set up.
param([string]$Bloodshot="$PSScriptRoot\..\..\Tools\bloodshot")
$ErrorActionPreference='Stop'
if(Test-Path "$HOME\scoop\apps\git\current\bin\bash.exe") { $env:BLOOD_BASH="$HOME\scoop\apps\git\current\bin\bash.exe" }
Copy-Item -LiteralPath "$PSScriptRoot\heliolift.blood" -Destination "$Bloodshot\src\examples\flagship\heliolift.blood" -Force
Push-Location $Bloodshot
try {
    & .\scripts\bloodshot.cmd verify heliolift
    if($LASTEXITCODE) { throw 'Bloodshot verification failed' }
    . .\target\win\env.ps1
    & .\target\heliolift.exe --export-glb "$PSScriptRoot\Courier.glb" --at f0
    if($LASTEXITCODE) { throw 'Bloodshot export failed' }
} finally { Pop-Location }
& "$PSScriptRoot\..\..\.venv\Scripts\python.exe" "$PSScriptRoot\convert.py"
if($LASTEXITCODE) { throw 'Mesh conversion failed' }
& "$PSScriptRoot\..\..\.venv\Scripts\python.exe" "$PSScriptRoot\motion.py" "$Bloodshot\target\heliolift.exe"
if($LASTEXITCODE) { throw 'Motion conversion failed' }
