# SUNSKIM

[![SUNSKIM. Clean the moon. Bring back the light.](docs/assets/sunskim.jpg)](https://nearbycoder.github.io/sunskim/)

**[Play the full game in your browser](https://nearbycoder.github.io/sunskim/play/)** · **[Download for your device](https://nearbycoder.github.io/sunskim/#download)** · [Gameplay trailer](https://nearbycoder.github.io/sunskim/assets/sunskim-trailer.mp4) · [Field guide](https://nearbycoder.github.io/sunskim/guide/) · [Play guide](Play%20guide.txt) · [Test results](Verification.md)

Vesper's solar panels are buried under rose dust. Start with a broom and a tank. Clear a trail of blue glass, send a load home on the Helio Lift and put the proceeds into your next run. Build conveyors across craters, collect hidden sun cores and move up to a six-vehicle fleet.

SUNSKIM is an original game. The Windows edition uses Unreal Engine 5.9. The full browser campaign and offline portable editions use Three.js and WebGL 2. The two engines share equipment, progression, art, music and an animated courier built with [Bloodshot](https://github.com/anomalyco/bloodshot).

## Choose an edition

| Edition | How to play | Crew |
| --- | --- | --- |
| [Browser](https://nearbycoder.github.io/sunskim/play/) | Use a current WebGL 2 browser. Wait for **Offline ready** before disconnecting. | Solo or up to 16 browser players on a trusted LAN |
| [Windows Unreal](https://nearbycoder.github.io/sunskim/#download) | Extract the entire ZIP and run `Windows/Sunskim.exe`. Keep the Engine and Sunskim folders alongside it. | Solo or up to 16 Windows Unreal players on a trusted LAN |
| [Windows portable](Platforms/Desktop/Windows.txt) | Windows 10 or 11 x64 with Edge WebView2 Evergreen | Solo |
| [Linux portable](Platforms/Desktop/Linux.txt) | x86-64 with GTK 3 and WebKitGTK 4.1 or a recent 4.0 | Solo |
| [macOS](Platforms/Apple/README.md) | macOS 14+, Intel or Apple silicon. Ad hoc signed, unnotarized. Gatekeeper may block the app. | Solo |
| [Android](Platforms/Android/README.md) | Install the signed APK on Android 8.0+ with OpenGL ES 3.0 and a current WebGL 2 WebView. | Solo |
| [iPhone and iPad](Platforms/Apple/README.md#sign-the-downloaded-ipa-for-your-own-device) | [Open the phone setup guide](https://nearbycoder.github.io/sunskim/#install) or use Safari’s Share → Add to Home Screen. The separate iOS 17+ IPA is unsigned and needs personal signing on a Mac. | Solo in the IPA |

[**Version 2.1.3 for the browser and portable apps**](ReleaseNotes.md) prepares survey towers, paint finishes and sweeping effects during loading. The travel map reuses the terrain image as you move between worksites. On touchscreens the scanner follows the movement pad and stays clear of the shuttle and sprint buttons. **Windows Unreal remains at 2.1.0**.

On a Mac, the [Xcode project](https://nearbycoder.github.io/sunskim/apple/2.1.3/Sunskim-2.1.3-Xcode.zip) includes both Apple targets and all offline resources. [Choose your signing team](Platforms/Apple/README.md#run-the-included-project) to run it on an iPhone or iPad.

All six [downloads and checksums](https://nearbycoder.github.io/sunskim/#download) are free. The browser and portable apps can exchange `.sunskim` files via **Campaign saves**. Export a backup before clearing site data or removing an app. The Unreal edition has its own terrain and saves in `%LOCALAPPDATA%\Sunskim\Saved\SaveGames\Vesper2.sun`. Keep the entire folder when moving to another PC. Version 2 leaves your [original moon](https://github.com/nearbycoder/sunskim/releases/tag/v1.0.0) in its own save slot.

## Your first load

1. Move through rose dust and sweep. Watch for the blue strip left under your boots. If you run out of fresh ground, use the scanner.
2. Carry up to **6,200 dust** to a relay. The shuttle takes you there with your load. Dispatch the courier, then take the empty shuttle back to the same strip.
3. Spend your credits in the workshop. Try a wider brush or a larger tank. One full load buys three tuning ranks. Preview **Wide passes**, **Long hauls**, **Scouting** or **Fit evenly** before buying. **Auto-fit** keeps your lowest tracks moving up as you earn ranks.
4. Try a conveyor on clear ground 15–45 m from the depot. Load its hopper and head back to work. Payment arrives when the cargo reaches the relay.
5. Look for the Split broom at the first blueprint, jet boots at the second and a deployable relay at the third. Recover a core to unlock your first paint finish.

| Action | Keyboard and mouse | Xbox | Touch |
| --- | --- | --- | --- |
| Move and look | WASD and mouse | Left and right sticks | Drag pad and swipe |
| Sweep | Hold left button | Hold RT | Tap brush to toggle |
| Continuous sweep | Right button | LT | Brush |
| Sprint or boost | Shift | Click left stick | Runner |
| Jump or fly | Space | A | Chevrons |
| Collect, load or deliver | E | X | Arrow or action prompt |
| Shuttle or return to strip | H | B | House |
| Workshop and garage | Q and R | Y and D-pad down | Store and vehicle |
| Cycle tools | Wheel or 1–8 | LB and RB | Two arrows |
| Travel map and scanner | Tab or M, F | View and D-pad up | Globe and radar |
| Build conveyor or relay | G | D-pad left | Antenna |
| Camera | C | D-pad right | Eye |
| Remote shipment at 97% | V | Click right stick | Rocket |
| Pause | P | Menu | Pause |

In the Unreal workshop, press C or click the right stick to cycle plans. Press B on the keyboard or RB on the controller to fit the plan once. With touch, tap the plan name to cycle, then tap the gold price. In the browser and portable editions, select one of the four plan buttons, then choose **Fit**.

Button prompts follow the active input. Open [Controls](https://nearbycoder.github.io/sunskim/#controls) and choose **Test your controller** to try the browser and portable stick settings. For a drift check, rest both sticks for three seconds. Choose the suggested dead zone in the game’s **Settings**. The [play guide](Play%20guide.txt) and the in-game handbook cover the settings and shortcuts for each edition.

## What's on Vesper

The new moon has **30 times the original surface area**. Its radius is 54√30 metres. Six 1,760 × 1,760 terrain charts contain 18,585,600 samples before permanent structures and rocks are masked out. Each sector has 12 named worksites, 12 cores and a 12-gate survey circuit. Mark a route on the map, cross the gold arch and follow the mint gates. You can keep sweeping while you race your personal best.

There are **72 equipment blueprints** and **2,304 individually purchased ranks** across 12 systems. That gives you [2,271 more purchases](Verification.md#workshop-and-progression-in-210) than the original shop. The eight hand tools, six vehicles and three scout drones use a shared dust filter. Its throughput rises at each grade. Each grade requires at least seven minutes of productive work, a minimum of 8 hours 24 minutes for a fresh campaign. Menus and idle time earn no stored capacity. Travel, exploration and delivery add time. See the [automated playthroughs](Verification.md) for the measured cadence.

Six permanent depots can support up to 24 field relays and 64 conveyor sections. Chain hoppers to carry dust across the surface. Empty the tank before fast travel. Remote shipping opens at **97%** and pays 80% of the load. At 99% the orbital array polishes the last specks. You can keep exploring after the celebration.

### Plan your next shift

**Use your grade to judge how far you’ve come.** The percentage measures ground cleared. Later tools cover more ground in the same time. In [one real-time browser run](QA/Evidence/WallClockRenderedGrades.csv), the pilot reached the following milestones while sweeping, making deliveries and using Auto-fit. Your route will change these times.

| Time played | Blueprint | Glass cleared | What to try |
| ---: | --- | ---: | --- |
| 9 min | [1 · Split broom](https://nearbycoder.github.io/sunskim/guide/?grade=1) | 0.34% | Switch brushes in the garage and sweep wider arcs. |
| 27 min | [3 · Relay station](https://nearbycoder.github.io/sunskim/guide/?grade=3) | 1.12% | Place a depot at a favourite worksite, then run belts out from it. |
| 1 h 2 min | [7 · Bumble](https://nearbycoder.github.io/sunskim/guide/?grade=7) | 3.02% | Drive the first rover through a long strip of dust. |
| 3 h 37 min | [26 · Manta](https://nearbycoder.github.io/sunskim/guide/?grade=26) | 18.39% | Strafe between obstacles and skim low to keep collecting. |
| 4 h 55 min | [36 · Mule](https://nearbycoder.github.io/sunskim/guide/?grade=36) | 30.69% | Take a larger tank to a worksite far from the nearest relay. |
| 7 h 58 min | [60 · Aurora](https://nearbycoder.github.io/sunskim/guide/?grade=60) | 72.05% | Use the widest intake on the untouched side of a ridge. |

[Plan a shift](https://nearbycoder.github.io/sunskim/guide/?grade=0#plan) for 10, 20, 30 or 60 minutes. Start from a fresh moon, a grade or your own save. Choose a blueprint in the timeline to see what it adds. The times come from simulated campaigns and include deliveries. Your route and equipment will affect them.

In the [field guide](https://nearbycoder.github.io/sunskim/guide/?grade=0), choose your equipment and a tuning plan. **Next solo pass** shows how much dust earns the next rank, how long a steady sweep would take and how many times you'll need to unload before the next milestone. Travel and deliveries add time.

Choose **Read a save** to preview an exported `.sunskim` or Windows Unreal `.sun` file. Compare the ranks you can afford now with the ones you could fit after a delivery. Your save stays on your device and the guide leaves it unchanged.

Choose **See sweep map** to find your blue trails through the rose dust. Select a numbered patch or a named worksite to check the exact dust left and whether its sun core is still there. Choose **Show suggested site** to return to the recommendation. Empty your tank, then pick the same number on the game’s travel map.

## Play together

Use the same version and edition on a trusted local network. The host keeps the shared campaign. Pilots have individual tanks and paint selections, and share the restored glass, workshop, credits and freight network. Crew sessions keep running in menus.

- In Windows Unreal, choose **Play co-op → Host shift**. Guests use **Join crew** and enter the local IPv4 address shown in the host's pause menu. Keep UDP 7777 private to your LAN.
- In the browser, choose **Play co-op** and exchange the invitation and reply privately. Keep the host tab visible. See the [web guide](Web/README.md) for connection and save details.

## Build from source

Use a short local path. Install Unreal Engine 5.9, Visual Studio 2022 C++ Build Tools with MSVC v143, the Windows SDK and a .NET Framework SDK. The Windows builds used MSVC 14.44 and SDK 10.0.26100.0. The PowerShell scripts default to `D:\Epic Games\UE_5.9`. Supply `-Engine` to use a different installation.

~~~powershell
.\Build.ps1 -Mode Editor
.\Build.ps1 -Mode Play
.\Build.ps1 -Mode DevPackage
.\Build.ps1 -Mode Package
.\Distribute.ps1 -Mode Game
~~~

If UnrealBuildTool reports a missing NETFXSDK, run `.\StageSdk.ps1`. It downloads and verifies Microsoft's .NET Framework 4.6.2 SDK components and stages the headers and libraries under `Tools\AutoSDK` for the build process. This makes no system-wide installation.

Open `Sunskim\Sunskim.uproject` after building the editor target. The startup level is Unreal's Entry map. C++ builds the terrain, lights, equipment and UI at runtime. Development output is under `TestBuild\2.1.0\Windows`. Shipping goes to `Release\2.1.0\Windows`. Packaging the ZIP requires 7-Zip. Ready-to-cook assets are included.

For the web and portable editions, follow the [browser build instructions](Web/README.md). Prepare a shared offline asset tree with `python Platforms/prepare.py` and follow the guides for [desktop](Platforms/Desktop/README.md), [Android](Platforms/Android/README.md) and [Apple](Platforms/Apple/README.md).

### Project map

| Area | Source |
| --- | --- |
| Equipment, grade thresholds, paint and survey routes | [Campaign](Campaign) |
| Terrain, movement, vehicles and brush reach | [Unreal C++](Sunskim/Source/Sunskim) · [Web modules](Web/src) |
| Workshop priorities and prices | [Shared weights](Campaign/plans.js) · [Unreal](Sunskim/Source/Sunskim/Economy.cpp) · [Browser](Web/src/tuning.js) |
| Delivery, routing and credits | [Logistics.cpp](Sunskim/Source/Sunskim/Logistics.cpp) · [freight.js](Web/src/freight.js) |
| Saves and recovery | [Profile.cpp](Sunskim/Source/Sunskim/Profile.cpp) · [save.js](Web/src/save.js) · [storage.js](Web/src/storage.js) |
| Shared crew state | [Network.cpp](Sunskim/Source/Sunskim/Network.cpp) · [StateSync.cpp](Sunskim/Source/Sunskim/StateSync.cpp) · [crew.js](Web/src/crew.js) |
| Playthroughs and checks | [VerifyBatch.ps1](VerifyBatch.ps1) · [Web tests](Web/test) · [Campaign driver](Web/simulation/drive.mjs) |

After editing campaign data, run `bun Campaign/generate.mjs`, `bun Campaign/paint.mjs` and `bun Campaign/circuits.mjs` before rebuilding both engines. Each accepts `--check` to verify the corresponding C++ header without writing it.

### Art and Bloodshot

The [Helio Lift scene](Art/Bloodshot/heliolift.blood) defines the courier and its ignition motion. The [GLB](Art/Bloodshot/Courier.glb) uses 336 components, 37 mesh definitions and 20,104 triangles. The converter writes a compact mesh stream. The motion baker verifies the transform of every part across 100 poses at 60 Hz. Both games interpolate the launch from the depot serving the player. Bloodshot is only needed to regenerate this asset.

To rebuild it, use Python 3.12 x64, Git for Windows, LLVM 19 or newer and the pinned Bloodshot checkout. If LLVM is outside its usual location set `BLOOD_CC` to the path to `clang.exe`.

~~~powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r Art\requirements.txt
git clone https://github.com/anomalyco/bloodshot.git Tools\bloodshot
git -C Tools\bloodshot checkout aab30fb9f9a734af03599244416dfc6c677d23ed
.\Tools\bloodshot\scripts\windows-setup.ps1
.\Art\Bloodshot\Rebuild.ps1
~~~

The script checks the Blood 0.0.23 toolchain pin and prepares a private build snapshot under `BuildLogs`. Pass `-Bloodshot` to point it at another prepared checkout. See the [explorer and tools](Art/Explorer/README.md), [fleet](Art/Fleet/README.md) and [outpost](Art/Outpost/README.md) guides for the other models.

[Art/Audio.py](Art/Audio.py) and [Art/Score.py](Art/Score.py) prepare the original recordings for the four-track score and effects. To regenerate music, use the lossless sources in [Art/Recordings](Art/Recordings) and FFmpeg. `.\Build.ps1 -Mode Sound` refreshes the Unreal imports. `-Mode Score` only imports the three additional cues.

## Credits

Unreal Engine is a trademark or registered trademark of Epic Games, Inc. in the United States of America and elsewhere. Unreal Engine, Copyright 1998–2026, Epic Games, Inc. All rights reserved.

Barlow is by the Barlow Project Authors under the [SIL Open Font License](Sunskim/Content/MediaData/UI/OFL.txt). Bloodshot is by Anomaly under the [MIT license](Art/Bloodshot/LICENSE.txt). [Three.js](docs/play/THREE-LICENSE.txt) is by the Three.js authors under the MIT license. Distribution packages include applicable notices.
