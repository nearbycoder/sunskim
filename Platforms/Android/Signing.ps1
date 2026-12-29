# Validate the private release-key directory without reading or printing secrets.
# -Prepare can provision an empty folder for restoring the owner's existing key.
[CmdletBinding()]
param([switch]$Prepare)
$ErrorActionPreference = 'Stop'
$Owner = [System.Security.Principal.WindowsIdentity]::GetCurrent().User
$Build = Join-Path (Split-Path -Parent (Split-Path -Parent $PSScriptRoot)) 'BuildLogs'
$Work = Join-Path $Build 'AndroidV2'
$Signing = Join-Path $Work 'Signing'

function Assert-LocalItem([string]$Path) {
    $Item = Get-Item -LiteralPath $Path -Force
    if (($Item.Attributes -band [IO.FileAttributes]::ReparsePoint) -ne 0) {
        throw 'Signing paths must not be junctions or symlinks.'
    }
}

function Assert-PrivateItem([string]$Path) {
    Assert-LocalItem $Path
    $Acl = Get-Acl -LiteralPath $Path
    $Rules = @($Acl.GetAccessRules($true, $true, [System.Security.Principal.SecurityIdentifier]))
    if ($Acl.GetOwner([System.Security.Principal.SecurityIdentifier]) -ne $Owner -or
        $Rules.Count -ne 1 -or $Rules[0].IdentityReference -ne $Owner -or
        $Rules[0].AccessControlType -ne 'Allow' -or
        $Rules[0].FileSystemRights -ne 'FullControl') {
        throw 'Release material must have exactly one owner-only FullControl rule.'
    }
    if ($Path -eq $Signing -and !$Acl.AreAccessRulesProtected) {
        throw 'Disable inherited permissions on the signing directory.'
    }
}

foreach ($Path in @($Build, $Work)) {
    if ($Prepare -and !(Test-Path -LiteralPath $Path)) {
        [void][IO.Directory]::CreateDirectory($Path)
    }
    Assert-LocalItem $Path
}
if ($Prepare -and !(Test-Path -LiteralPath $Signing)) {
    $Private = New-Object System.Security.AccessControl.DirectorySecurity
    $Private.SetOwner($Owner)
    $Private.SetAccessRuleProtection($true, $false)
    $Rule = [System.Security.AccessControl.FileSystemAccessRule]::new(
        $Owner, 'FullControl', 'ContainerInherit, ObjectInherit', 'None', 'Allow')
    $Private.AddAccessRule($Rule)
    [void][IO.Directory]::CreateDirectory($Signing, $Private)
}
Assert-PrivateItem $Signing
if (!$Prepare) {
    foreach ($Name in @('sunskim-2.p12', 'passphrase.txt')) {
        Assert-PrivateItem (Join-Path $Signing $Name)
    }
}
