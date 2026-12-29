# SUNSKIM 2.0 verification

[Machine-readable results](QA/Evidence/Results.json) · [Unreal checkpoints](QA/Evidence/UnrealGrades.csv) · [Browser checkpoints](QA/Evidence/BrowserGrades.csv) · [Release files](https://nearbycoder.github.io/sunskim/#download)

These are automated checks. The pilot runs estimate the timing of consistent play. A person learning the controls, designing a route, exploring or choosing upgrades may take longer. The checks do not measure enjoyment.

## From the first broom to the last grade

Fifteen fresh campaigns reached 100% restoration with 72 blueprint milestones and all 2,304 tuning ranks purchased. The 1,080 measured intervals ranged from 7 minutes 6 seconds to 9 minutes 35 seconds. The timing includes sweeping, flight and deliveries. The automated pilots make decisions quickly and use the workshop's auto-fit option.

| Pilot | Runs | Campaign time | Fastest to slowest blueprint |
| --- | ---: | ---: | ---: |
| Unreal, mixed fleet | 1 | 9 h 25 min | 7.47–8.91 min |
| Unreal, on foot | 1 | 9 h 30 min | 7.51–8.91 min |
| Unreal, 60 Hz simulation | 1 | 9 h 23 min | 7.26–8.93 min |
| Browser logic, four play styles | 12 | 9 h 18 min to 9 h 34 min | 7.10–9.58 min |

These accelerated runs advance the gameplay simulation without waiting between frames. The [Unreal pilot](Sunskim/Source/Sunskim/Journey.cpp) starts with empty inventory and uses ordinary controls. The [browser pilot](Web/simulation/pilot.js) steers at 10 Hz through the same movement code as the game. It selects the next patch using the map's guidance. Each browser run restores a portable save every six blueprints. Three seeds each exercise a mixed fleet, hand tools, wheeled vehicles and freight. The freight pilots made 55–58 conveyor deliveries and installed 18 field relays each.

The [campaign rules](Campaign/rules.js) set a progressively higher dust target and throughput at each grade. A full filter can process one grade in 420 seconds. A fresh campaign requires at least 72 × 420 seconds, or **8 h 24 min**. The filter shares its budget across pilots and drones. Standing on bare glass cannot build a backlog of unused capacity. This limit applies to ordinary play on an unmodified game and a fresh save. Loading an advanced campaign resumes earlier progress.

The geometric surface is 30 times that of the original 54 m radius moon. Each engine uses six 1,760 × 1,760 charts. After masking rocks and structures, Unreal has 18,312,665 dusty cells and the browser has 18,368,263. Remote delivery failed one grain before the 97% threshold, worked at the first eligible cell and paid 80% of that load. The orbital array finished the last 1% after the player reached 99%. The tests check conservation across cleaned cells, cargo tanks, queued freight, settlements and the final sweep.

## Input, routes and visuals

The packaged Development game passed [154 checks](QA/Evidence/ControlsQA.txt) on each of [seven layouts](QA/Evidence/Layouts.csv). All 392 captured PNGs had the expected sizes. The six-second movement route at 30, 60, 120 and 144 Hz finished within 0.463 cm of the 30 Hz reference. All six survey circuits were completed on foot and in every vehicle in each engine. The tests verified ordered gates, warp resets, local records and no bonus shipments from marking a circuit.

The input checks used synthetic signals. They covered analog movement, triggers, controller button prompts, mouse look, simultaneous touch actions, handedness, drift rejection, control switching and focus loss. [The browser tests](Web/test) passed 41 tests with 10,592 assertions for 2.0.2. Across 11 viewport sizes, all 948 sampled pause-menu points stayed on the same action when switching between controller, touch and mouse. Simultaneous Menu and RT opened Pause, and the D-pad worked with RT held. The release page and [field guide](https://nearbycoder.github.io/sunskim/guide/) each passed 11 layout widths. The guide loaded all 73 grade states, previewed both save formats, rejected damaged files and cleared the previews. The 3D equipment viewer loaded all 14 tools and vehicles and 12 finishes in a disposable WebGL 2 test profile.

| Captures | More examples |
| --- | --- |
| [Keyboard and mouse](QA/Evidence/Sweep.webp) · [Xbox](QA/Evidence/Xbox.webp) · [Touch](QA/Evidence/Touch.webp) | [Portrait title](QA/Evidence/PortraitTitle.webp) · [Portrait travel map](QA/Evidence/RouteMap.webp) |
| [Workshop](QA/Evidence/Shop.webp) · [Paint shop](QA/Evidence/PaintShop.webp) | [Conveyor](QA/Evidence/Conveyor.webp) · [Survey lap](QA/Evidence/Timed.webp) |

## Frame timing

The Unreal 5.9 Development build rendered offscreen under DirectX 12 on Windows 11 with a Core i9-13900K, 64 GB RAM and GeForce RTX 4080. The [stress route](Sunskim/Source/Sunskim/Stress.cpp) gives a test pilot a fixed loadout for eight consecutive eight-second passes with the Vortex, all six vehicles and the Plasma array. The output size refers to the viewport. The measurements use the default graphics settings and exclude startup, physical input latency and display latency.

| Viewport | Frames | Mean FPS | Median | 99th percentile | Maximum |
| --- | ---: | ---: | ---: | ---: | ---: |
| [1920 × 1080](QA/Evidence/Timing1080.csv) | 7,418 | 115.90 | 8.46 ms | 10.13 ms | 14.62 ms |
| [2560 × 1440](QA/Evidence/Timing1440.csv) | 7,434 | 116.17 | 8.45 ms | 10.05 ms | 16.41 ms |

No frame in these two runs exceeded 16.67 ms. Other GPUs, mobile devices and software WebGL renderers will give different results.

### Browser equipment route

[Runs](QA/Evidence/BrowserFrames.csv) · [Each tool and vehicle](QA/Evidence/BrowserEquipment.csv) · [Reproduction steps](Web/README.md#field-guide)

A disposable Chrome Headless Shell profile loaded a grade 60 save with 39 conveyors and 16 field relays. It then moved and swept for six seconds with each of the 14 tools and vehicles. Each [test](Web/test/frame-pacing.html) loaded the minified game and measured animation callbacks after the import. The viewport was 1920 × 1080 with ANGLE Direct3D 11 on the RTX 4080. The renderer automatically adjusts the drawing buffer. The tables include buffer dimensions at the end of each pass and overall GPU use where sampled. They cannot establish display or input latency.

The first three builds used the same route under varying GPU loads. Across five 2.0.0 runs the average ranged from 45.64 to 59.86 callbacks per second. The three runs near 60 all paused for 150–233 ms during the Spin mop pass and about 67 ms during Manta. Keeping the launch lighting stable in 2.0.1 removed those repeated pauses. All five 2.0.1 runs had a shorter 33–50 ms gap during Vortex as a conveyor came into view.

Version 2.0.2 prepares the instanced conveyor shader during startup. Three local runs averaged 59.91–59.99 callbacks per second, with 99th percentiles of 16.8 ms. No Vortex interval exceeded 16.8 ms. The longest overall gap was 66.6 ms during one Kestrel pass. Changing device load can still cause individual delays.

## Saves and crew sessions

- The [IndexedDB test](QA/Evidence/IndexedDB.json) ran the freight pilot through the real database in an isolated Headless Shell profile. It completed 2,778 saves, reopened 55 loads in transit, checked 12 independent resumes against the portable save and reloaded the page at 100%. [Samples](QA/Evidence/IndexedDBSamples.csv) record both simulated and wall-clock time. This accelerated run reuses the same freight seed as one of the twelve browser simulations.
- The [offline test](Web/test/offline-play.py) installed the 86-file cache from the minified website game, made a delivery and denied further requests to the game origin. On reload, the same credits, six route menus, touch controls, sweeping and a partial audio-file request worked from cache. The game rejected a truncated file and retained the current campaign after a cancelled import.
- The offline test also upgraded from 2.0.0 to 2.0.1. It deliberately returned an incomplete JavaScript file during installation. The old game stayed active. A second installation waited for the open game to close. The test cut off the network and restored the same credits with the new cache, then swept and exported a save.
- The 2.0.2 update also passed from both 2.0.0 and 2.0.1. One test returned HTTP 503 for the model pack, checked that the installer retried once and continued the same shift with no network access. The [input test](Web/test/input-swap.js) uses rendered menu geometry and synthetic events.
- [Crew tests](QA/Evidence/Crew.txt) used loopback on one machine. Unreal checked 16 separate processes, a late join, shared freight, personal paint, unexpected host loss, cargo recovery on departure and a synchronized finale. Browser WebRTC covered 3 and 16 pilots, a 3,122,791-byte late join, 5,168 live changes and recovery of all 15 guest solo campaigns. These tests do not establish reliability on a congested Wi-Fi network.
- The game handles an interrupted database write, an older valid checkpoint, and a second tab trying to overwrite a newer save. The 1.0 save slot remains separate. [Version 1 results](https://github.com/nearbycoder/sunskim/blob/v1.0.0/Verification.md) document that release.

## Shipping packages

The Windows Unreal build and gameplay video are version 2.0.0. The five portable downloads are version 2.0.2. The [inventory](Platforms/Pages/downloads.json) records exact sizes and SHA-256 hashes. The [public audit](Platforms/Pages/verify_public.py) downloads the site and packages without sign-in.

| Download | Checks performed |
| --- | --- |
| Windows Unreal | All 27 files matched their counterparts in the staging folder. Verified the ZIP and extracted the PAK with UnrealPak. All 105 MediaData assets matched the source. The [Shipping launcher](QA/Evidence/Shipping.webp) ran from the extracted ZIP in DirectX 12 at 1920 × 1080 and 900 × 1600 and DirectX 11 at 1600 × 900. Each run checked title, sweep, sale and travel with a separate user directory and no player save. All three checks also passed after extraction to a second path containing spaces. |
| Windows and Linux portable | Both release executables verified their own embedded assets and routing. Separate diagnostic builds with the same campaign played a shift, delivered dust, visited the garage, marked a circuit and recovered the balance in WebView2 and WebKitGTK 2.52.6. See [desktop verification](Platforms/Desktop/README.md#verification-and-limits). |
| Android | Signed APK v2 and v3, no Android permissions. In an offline Android 13 emulator the 2.0.0 APK passed touch, physical freight, cold restart, portrait import, Xbox input and a browser round trip. Updating to 2.0.1 preserved an in-transit load of 1,468 dust. A second browser round trip preserved a grade 60 campaign with 39 lines and 16 field relays. [Details and limitations](Platforms/Android/VALIDATION.md) · [Hopper](QA/Evidence/LaunchBuild02.webp) · [Imported shift](QA/Evidence/LaunchMobileBack.webp) · [Xbox guide](QA/Evidence/LaunchXbox.webp) |
| macOS and iOS | Cross-built on Windows. Checked Mach-O slices, deployment targets, local resources, signatures or unsigned status, controller mapping, URL handling, signing-profile constraints and rejection of modified archives. The Mac app is ad hoc signed and unnotarized. The unsigned iOS IPA requires personal signing. No Apple runtime or device test was performed. See [Apple instructions](Platforms/Apple/README.md). |

All five portable downloads contain the same 82 campaign files as the staged game. The two desktop launchers add a local-only content security policy. The [release audit](Platforms/release.py) reconstructs both payloads, compares embedded bytes, checks the Unreal media, inspects both gameplay videos and verifies the sizes, links and SHA-256 manifest.

## Art, score and capture

The 42 original SKM meshes contain 482,128 vertices and 470,080 triangles before instancing. See [explorer checks](QA/Explorer/mesh-audit.json), [fleet clearances](QA/Fleet/checks.json), [outpost checks](QA/Outpost/validation.json) and [courier measurements](QA/Outpost/courier.json). The courier uses 336 components. Its Bloodshot motion bake evaluated 100 frames at 60 Hz. The [upstream testing record](QA/Evidence/BloodshotTests.txt) for this toolchain pin includes nine successful GLB exporter checks and separate upstream GPU test failures.

The Unreal offline audio renderer ran through Starwake, Driftglass, Railglow and Umbra. Starwake resumed at 832.56 seconds. [Per-second levels](QA/Evidence/Score.csv) were measured from stereo 48 kHz output. The game recorded 2,400 frames and a 40-second mix. The opening delivery uses ordinary play. Later cuts stage locations and gear to show the larger campaign. Both H.264 videos decoded completely at 60 FPS. FFmpeg measured −22.0 LUFS integrated and −3.8 dBFS true peak. Audio was checked numerically. No listening test or physical controller, touch panel or vibration test was conducted.

## Reproduce the checks

Follow the [Windows build](README.md#build-from-source) and [web build](Web/README.md#build-and-verify) instructions first. Use a short working directory. The fleet test needs memory for 16 local development processes. The capture needs FFmpeg, FFprobe and several gigabytes for temporary lossless frames.

~~~powershell
.\VerifyBatch.ps1 -Prefix V2Launch
.\Record.ps1 -Label V2LaunchReel
.\Distribute.ps1 -Mode Game
.\CheckWindows.ps1 -Label V2ZipD3D12 -Directory 'path\to\extracted\Windows' -Width 1920 -Height 1080
.\CheckWindows.ps1 -Label V2ZipD3D11 -Directory 'path\to\extracted\Windows' -D3D11
.\CheckWindows.ps1 -Label V2ZipTall -Directory 'path\to\extracted\Windows' -Width 900 -Height 1600
~~~

Run the twelve browser pilot cases using Bun. These outputs contain game state measurements, without a player profile.

~~~powershell
$styles = @{ mixed = 1,22,73; boots = 9,14,29; wheels = 5,15,54; freight = 11,34,43 }
foreach ($style in $styles.Keys) {
    foreach ($seed in $styles[$style]) {
        bun Web/simulation/drive.mjs 72 $seed "BuildLogs/radar-$seed.json" $style
        if ($LASTEXITCODE) { throw 'Campaign failed' }
    }
}
~~~

[collect.py](QA/Evidence/collect.py) reads the local runs, including browser loopback, audio meters and the indicated Android screenshots. It writes reduced CSVs, selected images and summaries. It never publishes raw machine logs. Use `python Platforms/release.py --write` after assembling all downloads. Omit `--write` to audit an existing release. Both commands require the [art dependencies](Art/requirements.txt). For an Unreal installation in a different directory, pass the path to UnrealPak with `--unrealpak`.
