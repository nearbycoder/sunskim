# SUNSKIM 2.1 verification

[2.1 results](QA/Evidence/Workshop.json) · [Unreal checkpoints](QA/Evidence/WorkshopUnrealGrades.csv) · [Browser checkpoints](QA/Evidence/BrowserGrades.csv) · [2.0 baseline](QA/Evidence/Results.json) · [Release files](https://nearbycoder.github.io/sunskim/#download)

These are automated checks. The pilot runs estimate the timing of consistent play. A person learning the controls, designing a route, exploring or choosing upgrades may take longer. The checks do not measure enjoyment.

## Workshop and progression in 2.1.0

The [original shop](https://github.com/nearbycoder/sunskim/blob/v1.0.0/Sunskim/Source/Sunskim/Economy.cpp) offered 33 purchases at maximum level. These covered three new tools, six cargo upgrades, four width upgrades, three jet upgrades, twelve relay kits, two vehicles and three drones. The current workshop offers 12 tracks of 192 ranks each. That adds **2,271 purchases** before counting the 72 blueprints earned by clearing dust.

Three new accelerated runs of the packaged Unreal game completed every blueprint and fitted all 2,304 ranks. The mixed fleet took 9 h 25 min 27 s, the walking pilot took 9 h 29 min 37 s and the 60 Hz simulation took 9 h 23 min 7 s. All 216 intervals between upgrades were within the 5–10 minute target, ranging from 435.7 to 535.9 seconds. These runs used auto-fit.

The Development build passed [164 checks](QA/Evidence/WorkshopControlsQA.txt) on each of [seven layouts](QA/Evidence/WorkshopLayouts.csv). All 406 PNGs had the expected dimensions. The checks covered the four workshop plans, stale orders, individual rank limits, actual charges, switching input methods and the exact dust countdown. With one grain left, remote shipment stayed locked and the HUD stayed below 97%. The same check covered the 99% orbital sweep.

[Long hauls on desktop](QA/Evidence/WorkshopLongHauls.webp) · [Scouting on a narrow screen](QA/Evidence/WorkshopScouting.webp) · [Tablet workshop](QA/Evidence/WorkshopShop.webp)

The [browser tests](Web/test) passed 50 tests with 32,233 assertions. In the minified browser game, a 6,200-credit delivery paid for three Wide passes ranks at 4,626 credits. The exported save had 1,574 credits left. Across 11 viewport sizes, [44 previews and 798 tap points](Web/test/plan-layout.js) exercised the four plans. In [three connected browsers](Web/test/plans.fixture.js), competing orders charged the shared balance once. Each player saw the same ranks. The host rejected stale and malformed orders.

The [field guide tests](Web/test/guide.test.js) checked the next rank against all 2,304 thresholds on each moon. They also compared a crew's relay sale with a quote from the exported save. The [layout checks](Web/test/field-guide.html) covered every grade at 11 widths and compared the available payment options just below 97% and 99%. The guide estimates solo sweep time on uninterrupted dust with a fixed loadout. The campaign runs below include deliveries and movement.

The [sweep map](https://nearbycoder.github.io/sunskim/guide/#survey) passed in Chrome Headless Shell 159, Firefox 162.0.2 and WebKitGTK 2.52.6. In each engine the test selected all 72 worksites in both editions and checked six grids, arrow navigation and 132 touch points per edition. The [coverage tests](Web/test/coverage.test.js) checked the different worksite boundaries and the distinction between rock, glass and dust. Clearing a preview removed the canvas contents, campaign details and interactive labels. The checks used generated test saves.

[Browser save on a wide screen](QA/Evidence/SurveyBrowser.webp) · [Unreal save on a narrow screen](QA/Evidence/SurveyUnreal.webp)

## Shared campaign pacing

These four accelerated [crew runs](QA/Evidence/CrewCampaigns.json) spread the pilots across the moon so they could keep the shared filter full. They used one host simulation without rendering or network delay. Each run started fresh, used all 14 tools and vehicles, recovered all 72 cores and spent 14,182,912 credits on 2,304 ranks. The pilots swept 18,184,580 cells and the orbital array polished the remaining 183,683.

| Pilots | Campaign time | Longest blueprint interval | Conveyor deliveries | Remote shipments |
| ---: | ---: | ---: | ---: | ---: |
| 2 | 8 h 25 min 24.6 s | 430.2 s | 57 | 2 |
| 4 | 8 h 24 min 1.3 s | 420.5 s | 59 | 4 |
| 8 | 8 h 24 min 3.2 s | 423.1 s | 56 | 8 |
| 16 | 8 h 24 min 2.0 s | 421.9 s | 52 | 16 |

All 288 [blueprint intervals](QA/Evidence/CrewGrades.csv) lasted at least 420 seconds. At every grade the host tried to ship a loaded tank remotely before 97%. All 288 attempts failed without a charge. The [pilot](Web/simulation/team.mjs) checked cargo conservation every 100 ms and restored a copy of the host campaign every six grades. The [individual contributions](QA/Evidence/CrewPilots.csv) sum to the exact amount swept in each run. See the [reproduction steps](Web/README.md#build-and-verify).

## Original 2.0 campaign baseline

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

### Release input checks in 2.1.0

The [controller route](Web/test/pad-route.js) supplied only a standard virtual gamepad to an unmodified copy of the public game. The pilot navigated by observing D-pad focus. It reached 134 targets per run, including 12 tuning tracks, all four plans and 72 worksites. The conveyor paid on arrival. The relay paid 6,200 for the next tank and Wide passes cost 4,626. Each run restored the correct balance and three ranks after disconnecting the server, then marked a survey and swept again.

| Game viewport | Conveyor dust | Balance after offline reload |
| --- | ---: | ---: |
| 390 × 844 | 334 | 1,908 |
| 844 × 390 | 345 | 1,919 |
| 800 × 450 | 327 | 1,901 |
| 1280 × 720 | 332 | 1,906 |

The [touch pilot](Web/test/handset.fixture.js) passed [16 checks](QA/Evidence/TouchCases.csv) in portrait and landscape with both a floating left pad and a fixed right pad. Each first run sold a full tank, bought three Long hauls ranks, travelled and reloaded in 57.2–57.5 seconds. The grade 60 tests combined movement, camera swipes and jump for all 14 loadouts. Short endgame tests crossed the 97% shipping threshold and restored the moon from the 98.98% checkpoint.

The [mouse route](Web/test/mouse-route.js) ran the downloaded game offline. Dragging 192 pixels right and 80 pixels up changed the camera by 0.432 radians horizontally and 0.168 radians vertically. Movement after release left the angle unchanged. Left-button sweeping stopped on release. Right click toggled continuous sweep. With a grade 60 save, the mouse wheel cycled through all 14 loadouts once, ignored closely spaced duplicates and reversed direction. These synthetic events do not test hardware cursor capture.

### Offline play across three browser engines

[Results from nine runs](QA/Evidence/BrowserOffline.csv) · [How to repeat the tests](Web/README.md#build-and-verify)

All three engines upgraded a local copy of the public 2.0.2 game to 2.1.0. Each kept the old shift open during a failed installation, retried one temporary model download error and activated the update on exit. Each reloaded offline, checked the four workshop plans, fitted three ranks and kept 1,574 credits. Every sampled menu point stayed on its original action when the input method changed.

| Test environment | Menu points | Controller targets | Worksites reached | Dust on first conveyor | Balance after both deliveries and purchase |
| --- | ---: | ---: | ---: | ---: | ---: |
| Chrome Headless Shell 159.0.8154.112 on Windows | 948 | 134 | 72 | 347 | 1,921 |
| Firefox 162.0.2 on Linux | 948 | 134 | 72 | 326 | 1,900 |
| WebKitGTK 2.52.6 on Linux | 882 | 134 | 72 | 326 | 1,900 |

The last four columns come from separate controller-only runs at 800 × 450. The initial parcel varies with when the pilot stops sweeping. The WebKitGTK build lacked WebRTC, so it correctly showed fewer menu actions. These tests used software rendering and synthetic inputs. They do not establish Safari, iPhone or iPad compatibility.

A third run in each engine imported the same grade 60 save offline. All three recovered 39 belts, 3,737,568 credits and 13,234,392 cleaned cells. The pilot cycled through the 14 loadouts by mouse wheel, swept more dust and exported its new cargo. Cancelling an import or choosing a damaged file left the original campaign intact.

### Earlier builds

The 2.0.0 Development game passed [154 checks](QA/Evidence/ControlsQA.txt) on each of [seven layouts](QA/Evidence/Layouts.csv). All 392 captured PNGs had the expected sizes. The six-second movement route at 30, 60, 120 and 144 Hz finished within 0.463 cm of the 30 Hz reference. All six survey circuits were completed on foot and in every vehicle in each engine. The tests verified ordered gates, warp resets, local records and no bonus shipments from marking a circuit.

The input checks used synthetic signals. They covered analog movement, triggers, controller button prompts, mouse look, simultaneous touch actions, handedness, drift rejection, control switching and focus loss. [The browser tests](Web/test) passed 41 tests with 10,592 assertions for 2.0.2. Across 11 viewport sizes, all 948 sampled pause-menu points stayed on the same action when switching between controller, touch and mouse. Simultaneous Menu and RT opened Pause, and the D-pad worked with RT held. The release page and [field guide](https://nearbycoder.github.io/sunskim/guide/) each passed 11 layout widths. The guide loaded all 73 grade states, previewed both save formats, rejected damaged files and cleared the previews. The 3D equipment viewer loaded all 14 tools and vehicles and 12 finishes in a disposable WebGL 2 test profile.

| Captures | More examples |
| --- | --- |
| [Keyboard and mouse](QA/Evidence/Sweep.webp) · [Xbox](QA/Evidence/Xbox.webp) · [Touch](QA/Evidence/Touch.webp) | [Portrait title](QA/Evidence/PortraitTitle.webp) · [Portrait travel map](QA/Evidence/RouteMap.webp) |
| [Workshop](QA/Evidence/Shop.webp) · [Paint shop](QA/Evidence/PaintShop.webp) | [Conveyor](QA/Evidence/Conveyor.webp) · [Survey lap](QA/Evidence/Timed.webp) |

## Frame timing

The [2.1.0 timing and audio checks](QA/Evidence/WorkshopBatch.json) used the packaged Windows Development build on a GeForce RTX 4080 and Core i9-13900K. The DirectX 12 stress route ran offscreen with the default 120 FPS limit. The other endurance tests continued in the background. The 99th percentile was below 8.35 ms in both runs. Each run had one frame over 16.67 ms and none over 33.34 ms.

| Viewport | Frames | Mean FPS | Median | 99th percentile | Maximum |
| --- | ---: | ---: | ---: | ---: | ---: |
| [1920 × 1080](QA/Evidence/WorkshopTiming1080.csv) | 7,674 | 119.91 | 8.33 ms | 8.35 ms | 22.42 ms |
| [2560 × 1440](QA/Evidence/WorkshopTiming1440.csv) | 7,675 | 119.93 | 8.33 ms | 8.34 ms | 24.18 ms |

### Previous Unreal measurements

The 2.0.0 Unreal 5.9 Development build rendered offscreen under DirectX 12 on Windows 11 with a Core i9-13900K, 64 GB RAM and GeForce RTX 4080. The [stress route](Sunskim/Source/Sunskim/Stress.cpp) gives a test pilot a fixed loadout for eight consecutive eight-second passes with the Vortex, all six vehicles and the Plasma array. The output size refers to the viewport. The measurements use the default graphics settings and exclude startup, physical input latency and display latency.

| Viewport | Frames | Mean FPS | Median | 99th percentile | Maximum |
| --- | ---: | ---: | ---: | ---: | ---: |
| [1920 × 1080](QA/Evidence/Timing1080.csv) | 7,418 | 115.90 | 8.46 ms | 10.13 ms | 14.62 ms |
| [2560 × 1440](QA/Evidence/Timing1440.csv) | 7,434 | 116.17 | 8.45 ms | 10.05 ms | 16.41 ms |

No frame in these two runs exceeded 16.67 ms. Other GPUs, mobile devices and software WebGL renderers will give different results.

### Browser equipment route

[Runs](QA/Evidence/BrowserFrames.csv) · [Each tool and vehicle](QA/Evidence/BrowserEquipment.csv) · [Reproduction steps](Web/README.md#field-guide)

A disposable Chrome Headless Shell profile loaded a grade 60 save with 39 conveyors and 16 field relays. It then moved and swept for six seconds with each of the 14 tools and vehicles. Each [test](Web/test/frame-pacing.html) loaded the minified game and measured animation callbacks after the import. All runs used ANGLE Direct3D 11 on the RTX 4080. The first 15 runs used a 1920 × 1080 viewport. The renderer automatically adjusts the drawing buffer. The tables include buffer dimensions at the end of each pass and overall GPU use where sampled. They cannot establish display or input latency.

The seven **2.1.0** runs used files downloaded from the public site. Each recorded 5,054 intervals over 84.23 seconds, or 60.0 callbacks per second. The median interval was 16.7 ms. The 99th percentile and maximum were 16.8 ms in all seven runs.

| Input during movement | Viewport | Drawing buffer | Runs |
| --- | --- | --- | ---: |
| Keyboard | 1920 × 1080 | 1789 × 1006 | 3 |
| Keyboard | 1280 × 720 | 1280 × 720 | 1 |
| Virtual gamepad | 1920 × 1080 | 1789 × 1006 | 1 |
| Touch in portrait | 390 × 844 | 390 × 844 | 1 |
| Touch in landscape | 844 × 390 | 844 × 390 | 1 |

The game polled the virtual controller 6,772 times. Keys and clicks handled setup and equipment selection in that test. Each touch run used 5,068 camera movements and 14 jumps, with up to three contacts at once. All measurements came from a desktop GPU. Phone performance and physical input latency remain unmeasured.

The first three builds used the same route under varying GPU loads. Across five 2.0.0 runs the average ranged from 45.64 to 59.86 callbacks per second. The three runs near 60 all paused for 150–233 ms during the Spin mop pass and about 67 ms during Manta. Keeping the launch lighting stable in 2.0.1 removed those repeated pauses. All five 2.0.1 runs had a shorter 33–50 ms gap during Vortex as a conveyor came into view.

Version 2.0.2 prepares the instanced conveyor shader during startup. Three local runs averaged 59.91–59.99 callbacks per second, with 99th percentiles of 16.8 ms. No Vortex interval exceeded 16.8 ms. The longest overall gap was 66.6 ms during one Kestrel pass. Two more runs using files fetched from the public site each recorded 5,054 intervals over 84.23 seconds with a maximum gap of 16.8 ms. Changing device load can still cause individual delays.

## Saves and crew sessions

- The [IndexedDB test](QA/Evidence/IndexedDB.json) ran the freight pilot through the real database in an isolated Headless Shell profile. It completed 2,778 saves, reopened 55 loads in transit, checked 12 independent resumes against the portable save and reloaded the page at 100%. [Samples](QA/Evidence/IndexedDBSamples.csv) record both simulated and wall-clock time. This accelerated run reuses the same freight seed as one of the twelve browser simulations.
- The [offline test](Web/test/offline-play.py) installed the 86-file cache from the minified website game, made a delivery and denied further requests to the game origin. On reload, the same credits, six route menus, touch controls, sweeping and a partial audio-file request worked from cache. The game rejected a truncated file and retained the current campaign after a cancelled import.
- The offline test also upgraded from 2.0.0 to 2.0.1. It deliberately returned an incomplete JavaScript file during installation. The old game stayed active. A second installation waited for the open game to close. The test cut off the network and restored the same credits with the new cache, then swept and exported a save.
- The 2.0.2 update also passed from both 2.0.0 and 2.0.1. One test returned HTTP 503 for the model pack, checked that the installer retried once and continued the same shift with no network access. The [input test](Web/test/input-swap.js) uses rendered menu geometry and synthetic events.
- The [2.1.0 update](#offline-play-across-three-browser-engines) passed in three engines. The Menu button and D-pad worked while RT was held. The homepage and field guide passed 11 viewport widths. The guide accepted both save types, rejected damaged files and loaded all 73 grade states.
- [Crew tests](QA/Evidence/Crew.txt) used loopback on one machine. Unreal checked 16 separate processes, a late join, shared freight, personal paint, unexpected host loss, cargo recovery on departure and a synchronized finale. Browser WebRTC covered 3 and 16 pilots, a 3,122,791-byte late join, 5,168 live changes and recovery of all 15 guest solo campaigns. These tests do not establish reliability on a congested Wi-Fi network.
- In the [2.1 crew checks](QA/Evidence/WorkshopCrew.txt), 16 Unreal processes agreed on 6,701 delivered dust and 16 trips. In separate sessions, the host recovered 36 unshipped dust on departure, a late join replayed 5,964 changes and the host and guest finished with the same surface and 18,339,058 credits. The 3- and 16-pilot browser WebRTC checks passed again. The three-pilot check included competing workshop orders. All connections used local loopback.
- The game handles an interrupted database write, an older valid checkpoint, and a second tab trying to overwrite a newer save. The 1.0 save slot remains separate. [Version 1 results](https://github.com/nearbycoder/sunskim/blob/v1.0.0/Verification.md) document that release.

## Shipping packages

All six game downloads are version 2.1.0. The gameplay video shows version 2.0.0. The [inventory](Platforms/Pages/downloads.json) records exact sizes and SHA-256 hashes. The [public audit](Platforms/Pages/verify_public.py) downloads the site and packages without sign-in.

The anonymous download check matched 125 site files and all 86 offline game resources. A fresh build of the web source and field guide in a separate directory reproduced all 125 public files byte for byte. The 82 portable files from that build also matched the downloaded apps. All six packages, the trailer and the checksum file matched the inventory, totalling 534,971,643 bytes. The twelve older package and checksum URLs under 2.0.1 and 2.0.2 still served the original bytes. The downloaded game passed the offline update, workshop and input tests. All three Windows launch tests passed again from the downloaded archive.

The [Windows downloader](Platforms/Pages/download.js) verifies eight pieces before saving one 353,185,050-byte ZIP. The [transfer tests](Platforms/Pages/test.py) checked cancellation, a repeatedly corrupted part and a transient failure. Both the in-memory download and a simulated file stream produced the original ZIP digest.

| Download | Checks performed |
| --- | --- |
| Windows Unreal | All 27 files matched their counterparts in the staging folder. Verified the ZIP and extracted the PAK with UnrealPak. All 105 MediaData assets matched the source. The [Shipping launcher](QA/Evidence/WorkshopShipping.webp) ran from the extracted ZIP in DirectX 12 at 1920 × 1080 and [900 × 1600](QA/Evidence/WorkshopPortraitTitle.webp) and DirectX 11 at 1600 × 900. Each [check](QA/Evidence/WorkshopShipping.json) covered title, sweep, sale and travel with a separate user directory and no player save. All three cases passed again after extracting to a path containing spaces. |
| Windows and Linux portable | Both release executables verified their own embedded assets and routing. Separate diagnostic builds with the same campaign played a shift, delivered dust, visited the garage, marked a circuit and recovered the balance in WebView2 and WebKitGTK 2.52.6. See [desktop verification](Platforms/Desktop/README.md#verification-and-limits). |
| Android | The public APK uses v2 and v3 signatures and requests no Android permissions. A 2.0.2 → 2.1.0 update kept 6,200 dust. In the Android 13 emulator, a portrait workshop purchase and a conveyor shipment survived separate restarts. After two imported checkpoints, the pilot verified the last unlocks, completed restoration and recovered all 72 cores by touch. The browser reloaded the completed Android save offline with 2,304 ranks, 55 belts and 18 field relays. [Measurements](QA/Evidence/Android210Transfer.csv) · [Touch](QA/Evidence/Android210Bought.webp) · [Simulated Xbox](QA/Evidence/Android210FieldGuide.webp) · [Endgame](QA/Evidence/Android210Polish.webp) · [Methods and limits](Platforms/Android/VALIDATION.md) |
| macOS and iOS | Cross-built on Windows. Checked Mach-O slices, deployment targets, local resources, signatures or unsigned status, controller mapping, URL handling, signing-profile constraints and rejection of modified archives. The Mac app is ad hoc signed and unnotarized. The unsigned iOS IPA requires personal signing. No Apple runtime or device test was performed. See [Apple instructions](Platforms/Apple/README.md). |

All five portable downloads contain the same 82 campaign files as the staged game. The two desktop launchers add a local-only content security policy. The [release audit](Platforms/release.py) reconstructs both payloads, compares embedded bytes, checks the Unreal media, inspects both gameplay videos and verifies the sizes, links and SHA-256 manifest.

## Art, score and capture

The 42 original SKM meshes contain 482,128 vertices and 470,080 triangles before instancing. See [explorer checks](QA/Explorer/mesh-audit.json), [fleet clearances](QA/Fleet/checks.json), [outpost checks](QA/Outpost/validation.json) and [courier measurements](QA/Outpost/courier.json). The courier uses 336 components. Its Bloodshot motion bake evaluated 100 frames at 60 Hz. The [upstream testing record](QA/Evidence/BloodshotTests.txt) for this toolchain pin includes nine successful GLB exporter checks and separate upstream GPU test failures.

The Unreal offline audio renderer ran through Starwake, Driftglass, Railglow and Umbra. Starwake resumed at 832.56 seconds. [Per-second levels](QA/Evidence/Score.csv) were measured from stereo 48 kHz output. The game recorded 2,400 frames and a 40-second mix. The opening delivery uses ordinary play. Later cuts stage locations and gear to show the larger campaign. Both H.264 videos decoded completely at 60 FPS. FFmpeg measured −22.0 LUFS integrated and −3.8 dBFS true peak. Audio was checked numerically. No listening test or physical controller, touch panel or vibration test was conducted.

The [2.1 audio run](QA/Evidence/WorkshopScore.csv) reproduced the same 832 one-second measurements. The peak amplitude was 0.1423. These meters cover the four tracks and the silent intervals between them.

## Reproduce the checks

Follow the [Windows build](README.md#build-from-source) and [web build](Web/README.md#build-and-verify) instructions first. Use a short working directory. The fleet test needs memory for 16 local development processes. The capture needs FFmpeg, FFprobe and several gigabytes for temporary lossless frames.

For the network checks alone, use `.\VerifyBatch.ps1 -Group LAN -NoGraphicsLAN -Prefix V210Network`. This runs the six packaged Unreal connection tests with rendering disabled. The browser loopback command is in the [web guide](Web/README.md#build-and-verify).

~~~powershell
.\VerifyBatch.ps1 -Prefix V210QA
.\Distribute.ps1 -Mode Game
.\CheckWindows.ps1 -Label V210LocalZipD3D12 -Directory 'path\to\extracted\Windows' -Width 1920 -Height 1080
.\CheckWindows.ps1 -Label V210LocalZipD3D11 -Directory 'path\to\extracted\Windows' -D3D11
.\CheckWindows.ps1 -Label V210LocalZipTall -Directory 'path\to\extracted\Windows' -Width 900 -Height 1600
python QA/Evidence/collect.py --supplement-only --workshop V210QA --workshop-zip V210LocalZip
python Web/test/loopback.py C:\path\to\chrome-headless-shell.exe --case all *> BuildLogs/V210BrowserCrew.run.txt
python QA/Evidence/collect.py --supplement-only --workshop-batch V210QA --workshop-loopback BuildLogs/V210BrowserCrew.run.txt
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
