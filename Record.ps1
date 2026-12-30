# Capture 40 seconds of the packaged development game on a fixed 60 Hz timeline.
param([ValidatePattern('^[a-zA-Z0-9_-]+$')][string]$Label='Reel',[switch]$EncodeOnly)
$ErrorActionPreference='Stop'
$Frames=Join-Path $PSScriptRoot "QA\$Label"
$Paths=& "$PSScriptRoot\BuildPaths.ps1"
$Output=Join-Path $Paths.Shipping 'Media'
$Preview=Join-Path $Output "Sunskim-$($Paths.Version)-Gameplay.stage.mp4"
$Final=Join-Path $Output "Sunskim-$($Paths.Version)-Gameplay.mp4"
$Audio=Join-Path $Frames 'GameMix.wav'
New-Item -ItemType Directory -Path $Output -Force|Out-Null
Get-Command ffmpeg.exe,ffprobe.exe -ErrorAction Stop | Out-Null
if(!$EncodeOnly){
    $Start=(Get-Date).AddSeconds(-1)
    & powershell.exe -NoProfile -ExecutionPolicy Bypass -File "$PSScriptRoot\Verify.ps1" -Packaged -Label $Label -Audio -Option SolarDemo -Width 1920 -Height 1080 |
        Where-Object { $_ -match 'Test process|SUNTEST|Fatal|[Ff]ailed' }
    if($LASTEXITCODE){throw "Capture failed. Check BuildLogs\$Label.log"}
}
$Images=Get-ChildItem -LiteralPath $Frames -File -Filter 'f?????.png'|Sort-Object Name
if($Images.Count -ne 2400){throw "Expected 2400 captured frames. Found $($Images.Count)"}
for($i=0;$i -lt 2400;$i++){
    if($Images[$i].Name -ne ('f{0:D5}.png' -f $i) -or $Images[$i].Length -lt 32000){throw "Missing or incomplete frame $i"}
    if(!$EncodeOnly -and $Images[$i].LastWriteTime -lt $Start){throw "Stale frame $i"}
}
if(!$EncodeOnly -and (Get-Item -LiteralPath $Audio).LastWriteTime -lt $Start){throw 'Stale game mix'}
$Mix=& ffprobe.exe -v error -select_streams a:0 -show_entries stream=channels,sample_rate,duration -of json $Audio | ConvertFrom-Json
if($LASTEXITCODE -or $Mix.streams[0].channels -ne 2 -or $Mix.streams[0].sample_rate -ne 48000 -or [Math]::Abs([double]$Mix.streams[0].duration-40) -gt .025){throw 'Unexpected mix format or duration.'}
$MixFilters="volume=5dB,alimiter=limit=0.84:level=0:latency=1,afade=t=in:st=0:d=0.35,afade=t=out:st=38.7:d=1.3"
& ffmpeg.exe -hide_banner -loglevel error -y -framerate 60 -i "$Frames\f%05d.png" -i $Audio -map 0:v -map 1:a -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -threads 6 -c:a aac -b:a 192k -af $MixFilters -movflags +faststart -shortest $Preview
if($LASTEXITCODE){throw 'Video encoding failed.'}
$Media=& ffprobe.exe -v error -show_entries stream=codec_name,codec_type,width,height,r_frame_rate,duration,nb_frames,sample_rate,channels -of json $Preview|ConvertFrom-Json
$V=$Media.streams|Where-Object codec_type -eq 'video'
$A=$Media.streams|Where-Object codec_type -eq 'audio'
$V,$A|Format-Table -AutoSize
if($V.width -ne 1920 -or $V.height -ne 1080 -or $V.r_frame_rate -ne '60/1' -or $V.nb_frames -ne 2400 -or $A.sample_rate -ne 48000 -or [Math]::Abs([double]$A.duration-40) -gt .025){throw 'Unexpected encoded media.'}
& ffmpeg.exe -v error -xerror -i $Preview -map 0:v -map 0:a -f null -
if($LASTEXITCODE){throw 'Video or audio failed the decode check.'}
Move-Item -LiteralPath $Preview -Destination $Final -Force
$Site=Join-Path $PSScriptRoot 'docs\assets\sunskim-trailer.mp4'
$Small=Join-Path $PSScriptRoot "BuildLogs\$Label-720p.mp4"
& ffmpeg.exe -v error -nostdin -y -i $Final -map 0:v -map 0:a -vf 'scale=1280:720:flags=lanczos' -c:v libx264 -crf 20 -maxrate 2950k -bufsize 4800k -preset slow -pix_fmt yuv420p -threads 6 -c:a copy -movflags +faststart $Small
if($LASTEXITCODE){throw 'Web trailer encoding failed.'}
$WebVideo=& ffprobe.exe -v error -select_streams v:0 -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames -of json $Small | ConvertFrom-Json
$Track=$WebVideo.streams[0]
if($Track.width -ne 1280 -or $Track.height -ne 720 -or $Track.r_frame_rate -ne '60/1' -or $Track.nb_frames -ne 2400){throw 'Invalid web trailer.'}
& ffmpeg.exe -v error -xerror -i $Small -map 0:v -map 0:a -f null -
if($LASTEXITCODE){throw 'Web trailer decode failed.'}
Move-Item -LiteralPath $Small -Destination $Site -Force
Get-Item -LiteralPath $Final,$Site|Select-Object FullName,Length
