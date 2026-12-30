# SUNSKIM 2.1.3 verification

[Real-time campaigns](#real-time-campaigns) · [Touch controls](QA/Evidence/TouchLayout213.csv) · [Camera](QA/Evidence/CameraCoverage.csv) · [Scanner comparison](QA/Evidence/ScannerRoutes.csv) · [Offline tests](QA/Evidence/BrowserOffline213.csv) · [Unreal 2.1.0](QA/Evidence/Workshop.json) · [Unreal checkpoints](QA/Evidence/WorkshopUnrealGrades.csv) · [Browser checkpoints](QA/Evidence/BrowserGrades.csv) · [2.0 baseline](QA/Evidence/Results.json) · [Release files](https://nearbycoder.github.io/sunskim/#download)

These are automated checks. The pilot runs estimate the timing of consistent play. A person learning the controls, designing a route, exploring or choosing upgrades may take longer. The checks do not measure enjoyment.

## Real-time campaigns

The pilots start fresh and wait for the clock between steps. The duration includes travel and delivery. The first two tests run the game logic without drawing a scene. Their blueprint intervals use the game clock. The timestamps in their sample files show how that clock tracks real time.

| Pilot | Total wall time | Shortest to longest blueprint | Deliveries | Fitted ranks |
| --- | ---: | ---: | ---: | ---: |
| [Mixed fleet](QA/Evidence/WallClockMixed.json) · [72 grades](QA/Evidence/WallClockMixedGrades.csv) | 9 h 26 min 57 s | 7:17–9:18 | 253 | 2,304 |
| [Freight and IndexedDB](QA/Evidence/WallClockFreight.json) · [72 grades](QA/Evidence/WallClockFreightGrades.csv) | 9 h 18 min 26 s | 7:07–9:31 | 254 | 2,304 |
| [WebGL 2.1.0, mixed controls](QA/Evidence/WallClockRendered.json) · [72 grades](QA/Evidence/WallClockRenderedGrades.csv) | 9 h 26 min 40 s | 7:12–9:32 | 311 | 2,304 |
| [WebGL 2.1.0, touch and manual plans](QA/Evidence/WallClockTouch.json) · [72 grades](QA/Evidence/WallClockTouchGrades.csv) | 9 h 22 min 54 s | 7:06–9:33 | 303 | 2,304 |
| [Unreal 2.0, Auto-fit](QA/Evidence/WallClockUnreal.json) · [72 grades](QA/Evidence/WallClockUnrealGrades.csv) | 9 h 36 min 20 s | 7:15–10:38 | 311 | 2,304 |

The [mixed pilot](QA/Evidence/WallClockMixedSamples.csv) recovered all 72 cores, checked 12 resumes and used an in-memory implementation of the local save journal. Its recorded source hashes predate a change to the save reader. The [freight pilot](QA/Evidence/WallClockFreightSamples.csv) used the updated reader and the browser’s IndexedDB. It built 55 conveyors and 18 field relays, reopened the database during 55 shipments and reloaded the page after restoring the moon. Across 2,778 saves, the median write took 2.6 ms and the 99th percentile took 13.7 ms.

The [WebGL pilot](Web/test/live.fixture.js) used keyboard events, a simulated gamepad and on-screen controls to play the 2.1.0 campaign. Its test bundle read the game state to steer. It drew 1,018,912 frames at a 30 FPS limit, saved 3,926 times and reloaded the completed moon. It used all 14 loadouts, placed 64 conveyors and 24 field relays and shipped 244 loads at relays, 65 by conveyor and two remotely. All 72 blueprints arrived within ten minutes of the previous one. The [five-minute samples](QA/Evidence/WallClockRenderedSamples.csv) run independently of the grade clock. Two sample gaps reached 303.8 and 304.2 seconds in windows with shuttle deliveries.

The [touch pilot](Web/test/handset.fixture.js) played the 2.1.0 game at 390 × 844 with up to three simultaneous synthetic contacts. It used all 14 loadouts and paid 14,182,912 credits across [73 manual orders](QA/Evidence/WallClockTouchPurchases.csv) using the four workshop plans. It shipped 237 loads by relay, 64 by belt and two remotely. Over [1,012,252 frames](QA/Evidence/WallClockTouchSamples.csv), the game averaged 29.97 FPS with the 30 FPS limit. All 72 intervals were within the target, including the finale. These tests used desktop hardware.

The Unreal pilot ran the packaged Development build at 960 × 540 with a 16 FPS cap. The wall clock includes the final screenshot. The game’s [finish screen](QA/Evidence/LiveRestored.webp) shows 9 h 36 min 7 s on the simulation clock. During the shift the pilot used every tool and vehicle, sent 244 loads at relays, 64 by conveyor and three remotely, and verified 13 save reloads. The restored terrain matched the field guide at all 18,312,665 playable cells.

[First conveyor](QA/Evidence/LiveMovingDust.webp) · [Mule at grade 36](QA/Evidence/LiveShift36.webp) · [Aurora at grade 60](QA/Evidence/LiveShift60.webp)

The [Unreal samples](QA/Evidence/WallClockUnrealSamples.csv) show two five-minute windows below 4 FPS while several jobs shared the test machine. Grade 45 took 638.2 seconds on the wall clock and 443.0 seconds of productive sweeping. [Movement and dust collection](Sunskim/Source/Sunskim/Locomotion.cpp) advance by at most 0.2 seconds per tick. The other 71 blueprints were within the requested 5–10 minutes.

A manual workshop run stalled at grade 70 with a partial tank. The automated pilot had called a shuttle because it stopped finding dust, but its idle timer reset during the flight. It drove away from the relay before selling and called the shuttle again. This incomplete run is excluded from the table. The [Development pilot](Sunskim/Source/Sunskim/Endurance.cpp) now finishes the handoff before moving. In a [separate regression test](QA/Evidence/PartialHandoff.json), it sold 2,504 of a possible 6,200, spent 1,537 on a tuning rank, [continued sweeping](QA/Evidence/PartialHandoff.webp) and reopened its save. The Shipping game excludes the test pilot.

The [replay](QA/Evidence/ReplayedHandoff.json) started from a copy of the stalled grade 70 save. On trip 299 the pilot unloaded all 58,641 dust from the Aurora. It collected another 51,117, sent 20,877 on trip 300 and [retained 30,240](QA/Evidence/ReplayedHandoff.webp). After 72.6 seconds the new slot reopened with the same totals. The original slot was unchanged. A [second replay from the rebuilt package](QA/Evidence/PackagedHandoff.json) used a copy taken 48 seconds earlier. It sold the same load, swept another 60,214 dust and saved all 60,214 aboard.

### Development builds

Two development builds ran offline using a virtual Xbox pad as their only input. Each pilot used all 14 loadouts, exported 72 saves, reloaded six times and finished with 2,304 ranks. In the [first trial](QA/Evidence/WallClockControllerPreview.json), the [67th blueprint](QA/Evidence/WallClockControllerPreviewGrades.csv) took 600.493 seconds. In the [camera trial](QA/Evidence/WallClockControllerCamera.json), the [42nd](QA/Evidence/WallClockControllerCameraGrades.csv) took 603.625 seconds. The other 71 intervals in each trial were within five to ten minutes. These 9 h 47 min and 9 h 51 min runs predate the 2.1.1 release and are excluded from the published-build timing comparison.

On the same camera build a [keyboard and mouse pilot](QA/Evidence/WallClockRadarCamera.json) finished in 9 h 38 min 50 s. It reached 70 of the 72 blueprints within ten minutes. [Two stretches in the Mule](QA/Evidence/WallClockRadarCameraGrades.csv) took 737.020 and 727.204 seconds at grades 39 and 42. These intervals predate the scanner changes in 2.1.2.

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

In [four WebRTC tests](QA/Evidence/WebRTCRoutes.csv) a host and two guests each steered from their own copy of the game. At the start and at grade 60, a guest left and rejoined with 192 and 1,192 dust respectively. The host held that cargo for pickup, the returning tank was empty, and the full amount was delivered once. The other two tests crossed the 97% threshold and finished from just below 99%. Both guests saw the finale and recovered their separate solo campaigns after disconnection. The [test](Web/test/crew-shift.fixture.js) used local data channels without graphics.

A [real-time crew of 16](QA/Evidence/CrewCampaigns.json) finished in **8 h 24 min 2.4 s** on the wall clock, compared with 8 h 24 min 2.0 s on the simulation clock. All 72 wall intervals were between 419.7 and 421.9 seconds. The team made 158 relay deliveries, 52 conveyor deliveries and 16 remote shipments. The host rejected 72 early remote attempts, restored 12 checkpoints and accounted for every pilot’s cargo. This test measured a shared campaign on a single host without graphics or network latency. The rows labelled `wall-16` give the [timing](QA/Evidence/CrewGrades.csv) and [contribution of each pilot](QA/Evidence/CrewPilots.csv).

These four accelerated [crew runs](QA/Evidence/CrewCampaigns.json) spread the pilots across the moon so they could keep the shared filter full. They used one host simulation without rendering or network delay. Each run started fresh, used all 14 tools and vehicles, recovered all 72 cores and spent 14,182,912 credits on 2,304 ranks. The pilots swept 18,184,580 cells and the orbital array polished the remaining 183,683.

| Pilots | Campaign time | Longest blueprint interval | Conveyor deliveries | Remote shipments |
| ---: | ---: | ---: | ---: | ---: |
| 2 | 8 h 25 min 24.6 s | 430.2 s | 57 | 2 |
| 4 | 8 h 24 min 1.3 s | 420.5 s | 59 | 4 |
| 8 | 8 h 24 min 3.2 s | 423.1 s | 56 | 8 |
| 16 | 8 h 24 min 2.0 s | 421.9 s | 52 | 16 |

In the accelerated runs, all 288 [blueprint intervals](QA/Evidence/CrewGrades.csv) lasted at least 420 seconds. At every grade the host tried to ship a loaded tank remotely before 97%. All 288 attempts failed without a charge. The [pilot](Web/simulation/team.mjs) checked cargo conservation every 100 ms and restored a copy of the host campaign every six grades. The [individual contributions](QA/Evidence/CrewPilots.csv) sum to the exact amount swept in each run. See the [reproduction steps](Web/README.md#build-and-verify).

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

### Touch controls in 2.1.3

At 1024 × 620 and 140 DPI in the Android guest, the scanner covered the shuttle and sprint buttons. The layout now reserves space using the movement pad and button sizes. The scanner follows the side chosen in Settings. Smaller landscape screens place it beside the pad.

The [layout test](Web/test/touch-layout.html) uses the game’s markup, styles and fonts with scripts disabled in the game frame. It shows all 14 buttons, a full set of instruments and late-game values at the same time. On 2.1.2 Chromium reported 15 kinds of conflict, including the scanner crossing the movement pad and a mirrored pad entering a simulated screen cutout. On 2.1.3 [each of three engines](QA/Evidence/TouchLayout213.csv) passed all 264 layouts, including 132 mirrored cases and 3,696 button-center hit tests. The dimensions cover 36 phone and tablet sizes in both orientations, plus selected safe-area insets. These measurements cover stationary controls. The floating pad follows the player’s finger during a drag.

### Offline updates and input in 2.1.3

The [offline tests](QA/Evidence/BrowserOffline213.csv) use Chromium, Firefox and WebKitGTK. Each engine keeps the running 2.1.2 game usable through a damaged update, retries a missing model, installs 86 files and continues the campaign with the server offline. The controller route reaches all 72 worksites and buys three ranks. A separate import recovers 39 conveyors, 13,234,392 cleared cells and 3,737,568 credits. Reset and import each finish writing before the game reloads.

In [nine checkpoint runs](QA/Evidence/CheckpointRoutes213.csv), each control scheme played from three saves. At grade 60, the pilot swept fresh dust with the Aurora and collected sun cores. Near 97%, the game rejected a shipment, then paid for one after the threshold. Near 99%, the orbital array completed the moon. All nine runs reloaded once without a network request for missing game files. All three finales restored 18,368,263 cells and fitted 2,304 ranks.

The [controller and download checks](QA/Evidence/ControllerCheck213.csv) include button selection, focus, drift calibration and 154 download targets per run across 14 window sizes. The synthetic sticks had a 10% offset at rest and the suggested dead zone was 12%.

### Scanner, controls and offline play in 2.1.2

Some vehicle runs spent several minutes pushing against the same rock. The scanner used to suggest the closest useful patch of dust without checking the space needed to reach it. [Guidance](Web/src/navigation.js) now checks 21 metres ahead for rocks, structures and player-built freight equipment. It considers vehicle width, low stones and the distance needed to turn. It refreshes the target sooner when a fast vehicle approaches it. A player can still steer anywhere or approach the last dusty patch from another angle.

The [scanner test](Web/simulation/scanner.mjs) repeats three steering styles with three seeds under both guidance rules. The same pilot uses the ring, sweeps, unloads, changes vehicles and jumps if stuck. It stops a run if a single blueprint takes more than 1,250 simulated seconds. The test uses the same filtration rate and prices in both versions. The baseline uses the previous scanner logic in the current simulation. These are accelerated runs.

| [Scanner rules](QA/Evidence/ScannerRoutes.csv) | Finished runs | Earned blueprints in 5–10 min | Longest completed interval |
| --- | ---: | ---: | ---: |
| 2.1.1 | 8 of 9 | 583 of 593 | 845.52 s |
| 2.1.2 | 9 of 9 | 648 of 648 | 558.95 s |

The earlier keyboard run with seed 11 stopped at grade 17. With the update all nine finished between 33,645.03 and 33,753.22 seconds. The shortest interval was 432.25 seconds. The [navigation tests](Web/test/navigation.test.js) also check the actual travel arc from 72 worksites on foot and in six vehicles. All seven modes had fewer blocked suggestions. Separate cases cover a new relay, a change of vehicle and the last remaining tile.

The [mouse regression test](Web/test/mouse-route.js) resumes just before a queued animation frame. On the downloaded 2.1.1 game that frame consumed the drag with zero movement. The new build waits until a frame can advance the simulation. Exports now record 0.432 radians of turn and 0.168 of pitch. The same test checks a short touch swipe and a jump on the first frame after resuming. Each sequence passed twice in Chromium, Firefox and WebKitGTK.

The [nine offline checks](QA/Evidence/BrowserOffline212.csv) cover an update from 2.1.1, a corrupt download, a retry, 86 cached files, 44 workshop previews per engine, controller access to all 72 worksites and a late save with 39 conveyors. Reloads after confirmed resets and imports kept the new data. In [nine separate checkpoint runs](QA/Evidence/CheckpointRoutes212.csv), keyboard and mouse, Xbox-style input and touch each played the grade 60 fleet, the 97% shipment and the last approach to the orbital array. All three finales restored 18,368,263 cells and fitted 2,304 ranks.

In [four runs across three engines](QA/Evidence/ControllerCheck212.csv) the downloaded homepage passed 70 controller hit tests and 154 link checks per run. The test scrolled each link into view at 14 sizes and checked that its centre was clickable. It covered Play, all six game packages, both Xcode links and both checksum files. Firefox used simulated focus changes. Chromium and WebKitGTK used the browser’s focus state. All three engines also opened both save formats in the field guide and checked the shift planner with early and completed Unreal saves.

The [phone setup test](Web/test/phone-setup.py) reproduced the [12 layouts](QA/Evidence/PhoneSetup.csv) on the public copy. All 40 reads of the rendered QR code returned the [game URL](https://nearbycoder.github.io/sunskim/play/), including reduced, tilted, blurred and low-contrast images. This test uses image decoding. It does not use a phone camera.

The [loopback tests](Web/test/loopback.py) passed with three and 16 local WebRTC players. The larger session transferred a 3,122,791-byte late join and 5,168 changes. All 15 guests recovered their own campaigns. Two competing workshop orders charged the crew once. The storage test recovered an interrupted write, and the [456 camera views](QA/Evidence/CameraCoverage.csv) reproduced the earlier cutaway result.

The [web test suite](Web/test) passed all 67 tests with over 37,000 assertions. The [Android update](Platforms/Android/VALIDATION.md#version-212) and [Linux release](Platforms/Desktop/README.md#linux-release-file-dialogs) also exchanged early and completed saves with the offline game.

### Browser and portable checks in 2.1.1

A clean build passed [64 tests](Web/test) with 36,043 assertions. All five portable downloads matched the 82 campaign files from that build. The [HUD checks](Web/test/hud.test.js) cover a crewmate earning a rank, Auto-fit changes, the first conveyor handoff and a switch between keyboard, Xbox and touch prompts without changing the tank.

The [save replacement test](Web/test/replacement.js) holds an IndexedDB transaction open while the player confirms a new shift or an import. On an earlier build, reloading as soon as “Campaign imported” appeared could bring back the previous 326 credits instead of the imported 5,195,484. The new build waits for the write to finish. During the delay it ignores Back and a second confirmation. After each success message the test immediately reloads offline and checks the saved state. Four separate reloads also recovered the completed Android campaign in Chromium.

The [nine checkpoint routes](QA/Evidence/CheckpointRoutes.csv) use a keyboard and mouse, a virtual Xbox controller or touch. Each pilot starts offline with a grade 60 fleet, a tank just short of remote shipping or a shift just short of the orbital array. Each route reloads once. The collector reconciles cargo, delivery fees, purchases and credits from the exported state. All three final routes restored 18,368,263 cells and fitted 2,304 ranks.

The [shift planner](https://nearbycoder.github.io/sunskim/guide/?grade=0#plan) estimates when the next few blueprints will arrive, including time for deliveries. It takes the median from 12 browser or three Unreal solo simulations. For a partial grade it scales the first leg by the dust left. Each [browser engine](QA/Evidence/ShiftGuide.csv) checked four durations, 11 screen widths, 132 tap targets per run and the separate 97% and 99% events. Tests read an early and a finished Unreal save, a grade 60 portable save and files near both final milestones. A damaged file left the previous plan intact. Clearing a save removed its details.

The [forecast check](QA/Evidence/ShiftTiming.csv) starts a new plan at each blueprint boundary, including the beginning of the campaign. It compares the forecast with the wall time of the last predicted blueprint, including time spent on deliveries and in the workshop. For ten-minute plans the two WebGL 2.1.0 runs earned the expected number of blueprints at all 144 starting points. Their median absolute timing errors were 6.4 seconds with mixed controls and 7.6 seconds with touch. The 2.0 Unreal run matched 71 of 72, with a median error of 10.4 seconds.

[First 30 minutes on a phone](QA/Evidence/ShiftPortrait.webp) · [Desktop plan](QA/Evidence/ShiftDesktop.webp) · [Last six blueprints](QA/Evidence/ShiftFinal.webp) · [Timing tests](Web/test/shift-plan.test.js)

The [camera fixture](Web/test/camera.fixture.js) compared 456 views of pilots and vehicles near equipment, relays, gates and solar arrays. Across 605,072 visible subject pixels, solid objects [obscured 204,262](QA/Evidence/CameraCoverage.csv). The cutaway left 56 obscured pixels. At the worst single angle 0.74% of the subject remained covered. The [terrain test](Web/test/terrain-camera.test.js) checked another 10,080 views for ground clearance, camera distance and framing. On Android, the same save shows the [original view](QA/Evidence/Android211OldField.webp) and the [cutaway](QA/Evidence/Android211Panel.webp).

The [control guide](https://nearbycoder.github.io/sunskim/#controls) pairs 16 actions with keyboard, Xbox and touch controls. The keyboard test switched between those tabs and checked the expanded list at seven widths. The [cover contrast test](Web/test/landing-contrast.py) sampled the image behind 846 visible lines and labels at [37 sizes](QA/Evidence/LandingContrast.csv). The lowest ratios were 5.09 to 1 for normal text and 5.76 to 1 for large text. These checks cover the header and introduction, excluding lettering in images.

The [phone setup](https://nearbycoder.github.io/sunskim/#install) link opened the installation instructions from the iOS row and the FAQ. The three browser engines checked the layout, link and image visibility at 14 sizes. In [12 Chromium captures](QA/Evidence/PhoneSetup.csv), four narrow screens showed the [direct game link](QA/Evidence/PhoneSetupPortrait.webp) and eight wider ones showed the [QR code](QA/Evidence/PhoneSetupDesktop.webp) too. ZXing-C++ 2.3.0 returned the exact public game URL from each of the eight captures, including separate reduced, tilted, low contrast and blurred versions. These were image tests. A phone camera was not used.

In a separate local check, axe-core 4.10.3 reported no violations in nine states of the homepage, guide and Windows download page at four sizes. The scan covered the controller dialog, screenshot viewer, shift planner, blueprint search, file picker prompt and imported map. Some checks still require judgment, including text over images and screen-reader behavior.

The website’s [controller check](https://nearbycoder.github.io/sunskim/#controls) uses the game’s stick and button code. The [tests](QA/Evidence/ControllerCheck.csv) exercised 16 buttons, all three curves, two simultaneous touch contacts, keyboard input and a blocked Gamepad API. A 10% radial drift led to a 12% dead zone after three seconds. The controller stopped polling when the dialog closed or lost focus. Each run tested 70 tap points at 14 sizes. The Firefox test simulated focus changes on an isolated display. Chromium and WebKitGTK used the browser’s own focus state.

[Wide display](QA/Evidence/ControllerDesktop.webp) · [Portrait](QA/Evidence/ControllerPortrait.webp) · [Landscape](QA/Evidence/ControllerLandscape.webp)

In [nine offline tests](QA/Evidence/BrowserOffline211.csv), Chromium, Firefox and WebKitGTK updated a local copy of 2.1.0 to the new game. A damaged download left the previous shift intact. The installer retried a temporary failure, and the installed game kept working after disconnection. Each engine loaded 86 cached files, exercised 44 plan previews, reached 134 controller targets including all 72 worksites, and imported a late save with 39 belts and 3,737,568 credits. The mouse wheel selected all 14 loadouts. Each engine held a database read open while the player confirmed a restart or an import. All six immediate reloads kept the just-confirmed change. WebKitGTK used software graphics and lacked WebRTC. These tests cannot establish Safari or iOS performance.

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

### First encounters and travel in 2.1.3

The [graphics test](Web/test/frame-graphics.html) tracks WebGL program links after Play becomes available. It visits four worksites, starts a circuit, sweeps, loads a freight save, changes paint and switches equipment. Across [24 fresh profiles](QA/Evidence/BrowserStartup.csv), 2.1.2 linked seven more programs during play at 390 × 844 and four at 1920 × 1080. The 2.1.3 build linked zero on these routes. The median wait for Play was 1,138 ms on 2.1.2 and 877 ms on 2.1.3. These launches used local copies of the public files, so the times exclude internet download delays. Both versions used the same RTX 4080 and Direct3D 11. The order alternated within each window size.

The [map test](QA/Evidence/BrowserMap.csv) timed 4,032 changes of focus across six sectors, both on a fresh moon and after importing a grade 60 campaign. Median time per change ranged from 15.90 to 16.75 ms in 2.1.2 and 0.40 to 0.50 ms in 2.1.3. Switching sectors still draws fresh terrain. All 156 terrain and worksite images matched in each of 12 pairs. Repeated circuit overlays differed by at most one colour level along antialiased edges. These timings cover the focus handler only.

### Sweep response in 2.1.2 and 2.1.3

In [four runs per release](QA/Evidence/SweepResponse.csv), a moving pilot started or stopped continuous sweeping **384 times per version**, including 64 starts immediately after resuming from pause. All took effect. The [test](Web/test/frame-input.html) used W and right click or a virtual left stick and LT at 1920 × 1080. It also pressed the brush while dragging the touch pad at 390 × 844 and 844 × 390. The tank gained dust after each start and stopped changing after each stop. In a separate focus check per run, the game paused on blur and cleared the active sweep before resuming.

| Release | Display median by input | Longest at Display | 30 FPS median by input | Longest at 30 FPS |
| --- | ---: | ---: | ---: | ---: |
| 2.1.3 | 10.25–11.30 ms | 21.1 ms | 26.00–27.00 ms | 51.7 ms |
| 2.1.2 | 10.95–12.50 ms | 28.3 ms | 26.20–27.40 ms | 51.8 ms |

At the default Display setting the Auto indicator changed on the next animation callback in all 192 cases per release. On the first keyboard start in 2.1.3 the indicator changed in one callback and the first two dust appeared in the tank on the second. The 30 FPS cap could take three callbacks after a resume. The table measures the time from synthetic input to the Auto indicator on an RTX 4080 in Chrome Headless Shell. It excludes physical controls and screen refresh.

### Browser equipment route

[Runs](QA/Evidence/BrowserFrames.csv) · [Each tool and vehicle](QA/Evidence/BrowserEquipment.csv) · [Reproduction steps](Web/README.md#controller-check-cameras-and-frame-timing)

A disposable Chrome Headless Shell profile loaded a grade 60 save with 39 conveyors and 16 field relays. It then moved and swept for six seconds with each of the 14 tools and vehicles. Each [test](Web/test/frame-pacing.html) loaded the minified game and measured animation callbacks after the import. All runs used ANGLE Direct3D 11 on the RTX 4080. The first 15 runs used a 1920 × 1080 viewport. The renderer automatically adjusts the drawing buffer. The tables include buffer dimensions at the end of each pass and overall GPU use where sampled. They cannot establish display or input latency.

The **2.1.3** release ran alongside the endurance tests in runs 39–42. Keyboard and virtual Xbox at 1920 × 1080 and synthetic touch at 390 × 844 and 844 × 390 each averaged 60 callbacks per second. All four had a 16.8 ms longest interval. The [30 FPS checks](QA/Evidence/BrowserFrameLimits.csv) kept the full buffer at 390, 800 and 1280 pixels. The meter showed 30 FPS and the tank display updated 30 times per second.

The public **2.1.2** game ran alongside the endurance tests in runs 35–38. Keyboard and virtual Xbox at 1920 × 1080, and touch at 844 × 390, all averaged 60 callbacks per second. Portrait touch at 390 × 844 averaged 59.98. All four recorded a 16.8 ms 99th percentile. One portrait gap lasted 50.1 ms when a survey tower came into view during the Split broom pass. A separate WebGL trace reproduced that gap and identified a new tower program.

Four **2.1.1** runs (31–34) shared a desktop with the endurance tests. Over 84.23 seconds each, the 1080p keyboard and virtual gamepad runs both averaged 60 callbacks per second with a 1789 × 1006 buffer. The 844 × 390 touch run averaged 60 and the 390 × 844 touch run averaged 59.99. All four had a 16.8 ms 99th percentile. One portrait interval lasted 33.3 ms. Both touch runs used the full viewport and logged three simultaneous contacts.

The [frame limit checks](QA/Evidence/BrowserFrameLimits.csv) compare animation callbacks, the meter and changes in the tank display during a continuous sweep. At 30 FPS in 2.1.0, a 390-pixel drawing buffer shrank to 238 pixels even as the tank changed 30 times a second. The 2.1.1 runs at 390, 800 and 1280 pixels (13–15) kept their full width at 30 FPS, and the meter read 30 in all three. The browser delivered 60 callbacks per second. The 90, 120 and Display settings therefore topped out at 60 in these measurements. The [clock tests](Web/test/display.test.js) exercise faster simulated displays.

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

The browser and five portable downloads use version 2.1.3. The Windows Unreal ZIP remains at 2.1.0. The gameplay video shows version 2.0.0. The [inventory](Platforms/Pages/downloads.json) records exact sizes and SHA-256 hashes. The [public audit](Platforms/Pages/verify_public.py) downloads the site and packages without sign-in.

For [2.1.3](https://github.com/nearbycoder/sunskim/tree/v2.1.3), all six downloads, the gameplay video and the checksum file totalled **534,984,525 bytes**. The anonymous audit verified their SHA-256 hashes, the separate Xcode project and its checksum, 127 site files, 86 offline resources and all 32 older download links. All 970 files in the [public source ZIP](https://github.com/nearbycoder/sunskim/archive/refs/tags/v2.1.3.zip) matched the tagged commit. Rebuilding that ZIP with Bun 1.4.4 reproduced the website and 82 portable game files. All 69 web tests passed in that clean folder.

After reassembling the eight parts of the Windows Unreal ZIP, all 27 files matched the staged build. Three launches from an extracted path containing spaces used DirectX 12 at 1920 × 1080 and 900 × 1600, and DirectX 11 at 1600 × 900. Each swept and sold 208 dust, showed the travel map and exited without creating a player save. UnrealPak extracted 105 media files that matched the source.

Independent builds of each of the five 2.1.3 portable apps produced identical bytes. Both Apple packages contained the same 82 campaign files. The separate [Xcode project](Platforms/Apple/README.md#run-the-included-project) passed checks for 65 project objects, the two shared schemes, four build configurations, icons and resources. Its ZIP is 17,491,134 bytes. No Apple SDK or signing team was available for an on-device test.

For [2.1.2](https://github.com/nearbycoder/sunskim/tree/v2.1.2), an anonymous client downloaded all six game packages, the video and the checksum file. All **534,982,630 bytes** matched the inventory. It separately verified the 17,489,719-byte Xcode ZIP and its checksum, the 127 website files, the 86 offline URLs and 24 older download URLs. Rebuilding the tagged source in a clean folder reproduced all 127 web files and the 82 campaign files in each portable download.

The eight public Windows parts formed a 353,185,050-byte ZIP. All 27 extracted files matched the release folder. From this copy the [launcher checks](CheckWindows.ps1) swept, sold and travelled without creating a player save. The two DirectX 12 runs at 1920 × 1080 and 900 × 1600 each delivered 208 dust for 208 credits. DirectX 11 at 1600 × 900 delivered 207 for 207.

The five 2.1.2 portable builds were each built twice with identical hashes. The [Xcode project](Platforms/Apple/README.md#run-the-included-project) is a separate ZIP. Its [tests](Platforms/Apple/tests/project.py) check the project graph, build settings, shared schemes, icons and all 82 offline resources against both Apple downloads. The Python OpenStep and JavaScript Xcode project parsers accepted both targets. These checks ran without an Apple SDK. The project still needs a build and runtime test on a Mac.

For [2.1.1](https://github.com/nearbycoder/sunskim/tree/v2.1.1), an anonymous client downloaded all six game packages, the trailer and the checksum file, totalling 534,980,969 bytes. All eight matched the inventory. It also fetched 127 site files and 86 offline installer URLs. A separate rebuild of the tagged source reproduced all 127 files, and all 82 portable inputs matched each downloaded app. All 18 earlier app and checksum links under 2.0.1, 2.0.2 and 2.1.0 still served the original bytes.

The reconstructed public Windows ZIP matched all 27 files in the release folder. Its launch tests passed on both DirectX versions and in portrait, each earning 208 credits on the first delivery. The [nine checkpoint runs](QA/Evidence/CheckpointRoutes.csv), phone setup, controller check, cover contrast and field guide tests also passed on the downloaded site. No account or token was used for those downloads.

The [three-engine offline table](QA/Evidence/BrowserOffline211.csv) includes a repeat of the Chromium late-game route. The first run lost a mouse drag immediately after closing the pause menu. An unchanged retry passed. A separate fixture reproduced a zero turn on the downloaded 2.1.1 build by resuming just before a queued animation callback. That callback consumed the drag even though the simulation had no time to advance.

For 2.1.0, the anonymous download check matched 125 site files and all 86 offline game resources. A fresh build of the web source and field guide in a separate directory reproduced all 125 public files byte for byte. The 82 portable files from that build also matched the downloaded apps. All six packages, the trailer and the checksum file matched the inventory, totalling 534,971,643 bytes. The twelve older package and checksum URLs under 2.0.1 and 2.0.2 still served the original bytes. The downloaded game passed the offline update, workshop and input tests. All three Windows launch tests passed again from the downloaded archive.

The [Windows downloader](Platforms/Pages/download.js) verifies eight pieces before saving one 353,185,050-byte ZIP. The [transfer tests](Platforms/Pages/test.py) checked cancellation, a repeatedly corrupted part and a transient failure. Both the in-memory download and a simulated file stream produced the original ZIP digest.

| Download | Checks performed |
| --- | --- |
| Windows Unreal | All 27 files matched their counterparts in the staging folder. Verified the ZIP and extracted the PAK with UnrealPak. All 105 MediaData assets matched the source. The [Shipping launcher](QA/Evidence/WorkshopShipping.webp) ran from the extracted ZIP in DirectX 12 at 1920 × 1080 and [900 × 1600](QA/Evidence/WorkshopPortraitTitle.webp) and DirectX 11 at 1600 × 900. Each [check](QA/Evidence/WorkshopShipping.json) covered title, sweep, sale and travel with a separate user directory and no player save. All three cases passed again after extracting to a path containing spaces. |
| Windows and Linux portable | Both release executables verified their embedded assets and routing. WebView2 and WebKitGTK 2.52.6 diagnostic builds recovered 333 and 326 credits respectively. They verified an empty moon after a reset and restored the original terrain and balance after import. The unchanged Linux download used the [native file dialogs](Platforms/Desktop/README.md#linux-release-file-dialogs) to exchange saves with the browser, recover [433 dust after a restart](QA/Evidence/Linux213LoadAgain.webp) and open the completed Android campaign. [Ten records](QA/Evidence/Linux213Transfer.csv) cover cancelled transfers, deliveries and progress through grade 72. |
| Android | The APK uses v2 and v3 signatures and requests no Android permissions. Updating from 2.1.2 with 1,049 dust in transit paid once. A virtual Xbox pad tested both triggers. The guest switched to a [mirrored fixed pad](QA/Evidence/Android213TallMirror.webp) and kept 3,903 dust through rotation and a cold start. At 97.00% remote shipment paid 106,299 for 132,874 dust. [Ten records](QA/Evidence/Android213.csv) cover two browser round trips, including a [restored campaign after a reset and restart](QA/Evidence/Android213ReturnCold.webp). See [methods and limits](Platforms/Android/VALIDATION.md). |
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

### Full shifts at real speed

The Unreal endurance pilot uses a disposable slot and renders the normal game offscreen. The test caps the renderer at 16 FPS to reduce the cost of a long run. Use the [separate performance tests](Sunskim/Source/Sunskim/Stress.cpp) for frame timing. Each of the following commands can take ten hours. The second pilot buys a plan in the workshop at each grade, then enables Auto-fit for the finale.

~~~powershell
.\Verify.ps1 -Label AutoShift -Option SolarEndurance -Width 960 -Height 540 -Packaged
.\Verify.ps1 -Label ManualShift -Option SolarEndurance -Width 960 -Height 540 -Packaged -Extra '-PlanShift'
python QA/Evidence/collect.py --supplement-only --native AutoShift --plans ManualShift
bun Web/guide/native-surface.mjs AutoShift --check
bun Web/guide/native-surface.mjs ManualShift --check
~~~

For the partial tank test, use the Development package built from this source. The extra options run the short pilot in its own test profile.

~~~powershell
.\Verify.ps1 -Label PartialTank -Option SolarEndurance -Width 960 -Height 540 -Packaged -Extra '-PlanShift -LongSmoke'
python QA/Evidence/collect.py --supplement-only --partial-handoff PartialTank
~~~

For a replay, use a fresh test label. Put a copy of a Development pilot’s partial save in `QA/RetryTank/SaveGames/SunskimTest_Handoff.sun`. Choose a checkpoint away from the relay with at least one purchased rank, no cargo in transit, at least 2,500 dust aboard and room left in the tank. The pilot must be on the ground before remote dispatch unlocks. The test reads this copy and writes to a separate slot.

~~~powershell
.\Verify.ps1 -Label RetryTank -Option SolarEndurance -Width 960 -Height 540 -Packaged -Extra '-LongSmoke -RetryHandoff'
python QA/Evidence/collect.py --supplement-only --replay-handoff RetryTank
~~~

To repeat the manual shift on an otherwise idle test machine, give it a new label and use `--plans-solo` in place of `--plans`. The resulting tables and images use separate filenames.

The [browser test instructions](Web/README.md#build-and-verify) cover the real-time crew, rendered WebGL and offline release pilots. The two logic runs below use a memory journal and IndexedDB respectively. Use fresh filenames. For the rendered WebGL pilots, run the collector from the same source and game build used for the test. The collector checks the input hashes before writing the summary.

~~~powershell
bun Web/simulation/drive.mjs 72 22 BuildLogs/Mixed.json mixed --realtime
python Web/test/endurance.py C:\path\to\chrome-headless-shell.exe BuildLogs/Freight.json
python QA/Evidence/collect.py --supplement-only --mixed BuildLogs/Mixed.json --freight BuildLogs/Freight.json
~~~

### Compare forecasts with playthroughs

Run `bun QA/Evidence/cadence.mjs --check` to verify the [timing table](QA/Evidence/ShiftTiming.csv) from the committed real-time grade records. Use `--write` to include a new completed release run. The [comparison](QA/Evidence/cadence.mjs) checks 10, 20, 30 and 60 minutes at every grade, using the same schedule function as the field guide. The guide itself uses separate simulated runs. Preview builds and unrendered campaigns are excluded.

### Accelerated campaigns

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
