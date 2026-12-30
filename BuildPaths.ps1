# One source of truth for Windows packages. Keep builds of a running version
# separate from the next one, including all of the Development test launchers.
$Config = Join-Path $PSScriptRoot 'Sunskim\Config\DefaultGame.ini'
$VersionLine = Select-String -LiteralPath $Config -Pattern '^ProjectVersion=(\d+\.\d+\.\d+)$'
if ($null -eq $VersionLine -or @($VersionLine).Count -ne 1) { throw 'Expected one Unreal project version.' }
$Version = $VersionLine.Matches[0].Groups[1].Value
[PSCustomObject]@{
    Version = $Version
    Development = Join-Path $PSScriptRoot "TestBuild\$Version"
    Shipping = Join-Path $PSScriptRoot "Release\$Version"
}
