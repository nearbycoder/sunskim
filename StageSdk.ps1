# Extract Microsoft's SDK into a project-local Unreal AutoSDK tree without a system install.
$ErrorActionPreference='Stop'
$Tools=Join-Path $PSScriptRoot 'Tools'
$Payload=Join-Path $Tools 'sdk'
$Kit=Join-Path $Tools 'AutoSDK\HostWin64\Win64\Windows Kits\NETFXSDK\4.6.2'
New-Item -ItemType Directory -Force -Path $Payload,$Kit | Out-Null
$Payloads = @{
    'sdk_tools462.msi'='1b4cec03d3021206b147db59ac08aed2b15fb5de29e678e01afda6ef3945174b'
    'sdk_tools462.cab'='efa71d8fa8e5711d8fc6a7a1bfa761bb9cd97760dea0eb4b779bbadef8b49a6c'
}
foreach ($File in $Payloads.Keys) {
    $Hash=$Payloads[$File]
    $Destination=Join-Path $Payload $File
    curl.exe -fsSL --retry 3 "https://download.visualstudio.microsoft.com/download/pr/3e04be02-cc29-4ce0-aea5-2ad7c040b6f9/$Hash/$File" -o $Destination
    if ((Get-FileHash -LiteralPath $Destination).Hash -ne $Hash) {throw "Unexpected digest for $File"}
}
$Msi=Join-Path $Payload 'sdk_tools462.msi'
$Staging=Join-Path $Payload 'Extracted'
$p=Start-Process -WindowStyle Hidden -Wait -PassThru -FilePath msiexec.exe -ArgumentList "/a ""$Msi"" /qn TARGETDIR=""$Staging"" /log ""$Payload\extract.log"""
if ($p.ExitCode -ne 0) {throw "SDK extraction failed with $($p.ExitCode)"}
$Header=Get-ChildItem -LiteralPath $Staging -Recurse -Filter 'mscoree.h' | Select-Object -First 1
if (!$Header) {throw 'The SDK does not contain mscoree.h'}
$Source=$Header.Directory.Parent.Parent.FullName
foreach ($Folder in 'Include','Lib') {
    Copy-Item -LiteralPath (Join-Path $Source $Folder) -Destination $Kit -Recurse -Force
}
Get-Item -LiteralPath "$Kit\Include\um\mscoree.h","$Kit\Lib\um\x64\mscoree.lib" | Select-Object -ExpandProperty FullName
