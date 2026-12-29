# Build our private film against the locally pinned Bloodshot toolchain on Windows.
# A distinct source snapshot keeps the shared checkout and all its films untouched.
param([string]$Bloodshot="$PSScriptRoot\..\..\Tools\bloodshot",
      [switch]$VerifyOnly, [switch]$CheckFraming)
$ErrorActionPreference = 'Stop'
$Root = (Resolve-Path -LiteralPath "$PSScriptRoot\..\..").Path
$Bloodshot = (Resolve-Path -LiteralPath $Bloodshot).Path
$Python = "$Root\.venv\Scripts\python.exe"
$Scratch = "$Root\BuildLogs\OutpostV2\bloodshot"
$Pin = 'f3fc22cb0beab5bef698feaf274a7d472deb61af'
if ((Get-Content -LiteralPath "$Bloodshot\scripts\BLOOD_SHA" -Raw).Trim() -ne $Pin) {
    throw 'Use the pinned Blood 0.0.23 toolchain shipped with this project.'
}
if (Test-Path -LiteralPath "$HOME\scoop\apps\git\current\bin\bash.exe") {
    $env:BLOOD_BASH = "$HOME\scoop\apps\git\current\bin\bash.exe"
}
New-Item -ItemType Directory -Path "$Scratch\target" -Force | Out-Null
if (-not (Test-Path -LiteralPath "$Scratch\target\snapshot-$Pin")) {
    foreach ($Entry in @('workspace.blood','blood-lint.json','scripts','tools','src','pkg','assets')) {
        Copy-Item -LiteralPath "$Bloodshot\$Entry" -Destination $Scratch -Recurse -Force
    }
    New-Item -ItemType File -Path "$Scratch\target\snapshot-$Pin" -Force | Out-Null
}
. "$Bloodshot\target\win\env.ps1"
$env:BLOODSHOT_NATIVE_ROOT = $Scratch
$env:BLOOD_BIN = "$Bloodshot\target\win\bin\blood.exe".Replace('\','/')
$env:BLOOD_STD_STORE = "$Bloodshot\target\win\std-store"
$Film = "$Scratch\src\examples\flagship\heliolift.blood"
if (-not (Test-Path -LiteralPath $Film) -or
    (Get-FileHash -LiteralPath $Film).Hash -ne (Get-FileHash -LiteralPath "$PSScriptRoot\heliolift.blood").Hash) {
    Copy-Item -LiteralPath "$PSScriptRoot\heliolift.blood" -Destination $Film -Force
}
Push-Location -LiteralPath $Scratch
try {
    & .\scripts\bloodshot.cmd verify heliolift
    if ($LASTEXITCODE) { throw 'Bloodshot verification failed' }
    if ($VerifyOnly) { return }
    & .\target\heliolift.exe --export-glb "$PSScriptRoot\Courier.glb" --at f0
    if ($LASTEXITCODE) { throw 'Bloodshot export failed' }
} finally { Pop-Location }
& $Python -B "$PSScriptRoot\convert.py"
if ($LASTEXITCODE) { throw 'Mesh conversion failed' }
$MotionArgs = @("$Scratch\target\heliolift.exe")
if ($CheckFraming) { $MotionArgs += '--check-framing' }
& $Python -B "$PSScriptRoot\motion.py" @MotionArgs
if ($LASTEXITCODE) { throw 'Motion conversion failed' }
