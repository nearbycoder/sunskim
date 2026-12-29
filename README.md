# SUNSKIM

[![SUNSKIM — Clean the moon. Bring back the light.](docs/assets/sunskim.jpg)](https://nearbycoder.github.io/sunskim/)

**[Play in browser](https://nearbycoder.github.io/sunskim/play/)** · **[Download for Windows](https://github.com/nearbycoder/sunskim/releases/download/v1.0.0/Sunskim-Windows.zip)** · [Game site and trailer](https://nearbycoder.github.io/sunskim/) · [All downloads and checksums](https://github.com/nearbycoder/sunskim/releases/tag/v1.0.0)

Clean the dust off a moon full of solar panels. Bring each load to a relay, watch the courier launch, and spend the credits on faster ways to sweep. Vesper is a continuous globe with six sectors, twelve hidden sun cores, craters and working observatories.

SUNSKIM is an original Windows game built with Unreal Engine 5.9 and [Bloodshot](https://github.com/anomalyco/bloodshot). The suit, rigs, terrain, characters, graphics, music, and missions were created for this project.

## Play

The [browser demo](https://nearbycoder.github.io/sunskim/play/) is a complete solo shift on a smaller moon. See the [web guide](Web/README.md) for browser controls, tests and deployment. Use a current browser with WebGL 2. It saves locally on this device. The full Unreal Engine game for Windows includes LAN co-op and keeps its own save.

Extract **Sunskim-Windows.zip** and run **Windows/Sunskim.exe**. Keep the two neighboring folders with the executable. You can play solo offline or host a shift for up to 16 players on a trusted LAN. See the [play guide](Play%20guide.txt) for the full control list, gear, saves, troubleshooting, and hosting.

Walk through pink dust with your brush on. Once the tank reaches 220, recall to the relay and ship. Your first full load buys a spin mop for 195 credits. Sweep wider strips, fit a bigger tank, unlock jet boots, and work toward the Bumble rover, Manta glider, and three autonomous cleaners. The scanner, fast travel, and a final automatic sweep help you reach 100%.

| Action | Keyboard and mouse | Xbox | Windows touch |
| --- | --- | --- | --- |
| Move and look | WASD and mouse | Left and right sticks | Drag pad and swipe open space |
| Sweep | Hold left button | Hold RT | Tap brush to toggle |
| Continuous sweep | Right button | LT | Brush |
| Sprint or boost | Shift | Click left stick | Runner |
| Jump or fly | Space | A | Chevrons |
| Recall to base | H | B | House |
| Ship at relay or collect a core | E | X | Arrow or action prompt |
| Remote shipment at 80% | V | Click right stick | Rocket |
| Workshop and garage | Q and R | Y and D-pad down | Store and car |
| Cycle tools | Wheel or 1–4 | LB and RB | Two arrows |
| Travel and scan | Tab or M, F | View and D-pad up | Globe and radar |
| Relay kit | G | D-pad left | Antenna |
| Camera | C | D-pad right | Eye |
| Pause | Esc | Menu | Pause |

The button prompts follow the active device. Touch supports simultaneous move, aim, and jump while sweeping. On narrow screens the title and orbit sit above their controls, and upgrades appear in a single column. Hold the D-pad or arrow keys to repeat navigation without repeating a purchase. The raised vehicle camera has a separate preference from the first- and third-person views on foot.

In **Settings**, open **Controller & touch** to tune dead zones, response curves, vibration, sprint, and the left-handed or fixed touch layout. Open **Graphics & frame rate** to adjust the cap, vertical sync, 3D resolution, shadows, ambient occlusion, bloom, and live frame meter. Use a lower render scale to keep text and controls sharp while reducing GPU load.

## Network and saves

Choose **Play co-op → Host shift**. On other PCs on the same private network, choose **Join crew** and enter the host's IPv4 address. The pause menu lists the host address. The game uses UDP port 7777. This direct connection is intended for trusted local players. There is no account service, public matchmaking, or split screen.

The host owns the shared save and settles guests' cargo when the session closes. Each player carries a separate load. Credits, equipment, relays, discoveries and clean terrain are shared. Solo menus pause the shift. A crew session stays live.

The packaged game keeps its profile in `%LOCALAPPDATA%\Sunskim\Saved\SaveGames\Vesper.sun`. Each save includes the pilot, load, upgrades, relay positions, recovered cores, elapsed time, and the entire exposed surface. The game checks a pending write and the last good `.previous` copy if needed. Keep a separate backup before choosing **Restart moon**.

## Build from the source ZIP

Use a local directory with a short path. Install Unreal Engine 5.9, Visual Studio 2022 C++ Build Tools with MSVC v143, the Windows SDK, and a .NET Framework SDK. These builds used MSVC 14.44 and Windows SDK 10.0.26100.0. The included PowerShell scripts default to `D:\Epic Games\UE_5.9`. Supply `-Engine` to point at another installation.

~~~powershell
.\Build.ps1 -Mode Editor -Engine 'D:\Epic Games\UE_5.9'
.\Build.ps1 -Mode Play
.\Build.ps1 -Mode DevPackage
.\Build.ps1 -Mode Package
~~~

If UnrealBuildTool reports a missing NETFXSDK, run `.\StageSdk.ps1` first. It downloads Microsoft's .NET Framework 4.6.2 SDK components, checks their SHA-256 hashes and stages the headers and libraries under `Tools\AutoSDK`. It makes no system-wide installation. The build script selects this SDK for its process.

Open `Sunskim\Sunskim.uproject` in the editor after building the editor target. Start Play to see the world. The startup level is Unreal's Entry map. C++ builds the terrain, lights, orbit, structures, rigs and HUD at runtime. `TestBuild\Windows` holds the Development version. `Release\Windows` holds Shipping. The project includes the ready-to-cook assets, so normal builds need neither a Python environment nor the Bloodshot toolchain.

## Project map

| Area | Source in Sunskim/Source/Sunskim |
| --- | --- |
| Spherical terrain, dust, scanner | Orbit.h and Orbit.cpp |
| Tangent-frame motion, jumping, steering and brush reach | Locomotion.cpp |
| Purchases, capacity, shipping and persistence | Economy.cpp and Profile.cpp |
| Input, menus, graphics, HUD and accessibility | Controls.cpp, Operations.cpp, Performance.cpp, SunHUD.cpp, DeckMenus.cpp and Helmet.cpp |
| Rendering, rigs, suspension and camera | SunStage.cpp, Geometry.cpp, Gardens.cpp, Rigs.cpp, ParticleFX.cpp and Camera.cpp |
| Crew snapshots, orders, dust deltas and disconnect handling | Network.cpp and SunGame.cpp |
| Development checks and footage | Checks.cpp, Journey.cpp, Stress.cpp, FleetCheck.cpp, CheckMix.cpp and PlayReel.cpp |
| Opt-in packaged startup check | Diagnostics.cpp |

The six 320 × 320 charts contain 576,836 cleanable samples after the permanent terrain mask. Only changed regions of a chart upload during a sweep. A spatial index tracks occupied bins. A normalized tangent frame follows the surface, and movement integration uses steps of at most about 8.3 ms under ordinary frame times. The camera recovers smoothly after an obstruction and vehicles use four terrain probes.

## Art and Bloodshot

The Bloodshot integration is an offline asset pipeline. The original [Helio Lift scene](Art/Bloodshot/heliolift.blood) defines the courier's hull, fixtures, materials and ignition arc. The [GLB](Art/Bloodshot/Courier.glb) contains 79 parts and 39,708 triangles. The converter writes a compact vertex stream, and the baker samples all 100 poses at 60 Hz and checks every part's transform against the hull. Unreal loads `Courier.skm` and `Courier.ska` from `Sunskim/Content/MediaData`, interpolates the ignition keys at 1.55×, then continues the launch from the active relay. No extra service is required during play.

To rebuild the art, use 64-bit Python 3.12 and [the pinned packages](Art/requirements.txt). For the optional courier rebuild, set up Git for Windows, LLVM 19 or newer with Clang, and the pinned Bloodshot checkout per its Windows setup instructions. If LLVM is outside its usual location, set `BLOOD_CC` to the absolute path to clang.exe. The upstream GPU test suite also needs glslc.exe from shaderc or the Vulkan SDK.

~~~powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r Art\requirements.txt
git clone https://github.com/anomalyco/bloodshot.git Tools\bloodshot
git -C Tools\bloodshot checkout aab30fb9f9a734af03599244416dfc6c677d23ed
.\Tools\bloodshot\scripts\windows-setup.ps1
.\Art\Bloodshot\Rebuild.ps1
~~~

The asset rebuild script copies this project's scene into the checkout's flagship examples before verification. It exports the model, then bakes the animation. Pass `-Bloodshot` to use an existing prepared checkout.

For the original meshes, see the [pilot and tools](Art/Explorer/README.md), [vehicle rigs](Art/Fleet/README.md) and [outpost](Art/Outpost/README.md). `Art/FlightDeck.py` draws the icons, wordmark and executable icon. `Art/Space.py` produces the sky and dust textures. `Art/Audio.py` shapes five original Sound-generated recordings into the music loop and eleven effects. The import sources are under `Sunskim/SourceArt`. To refresh Unreal's materials or sounds after changes, use `.\Build.ps1 -Mode Art` or `.\Build.ps1 -Mode Sound` respectively.

## Tests and capture

See [Verification](Verification.md) for the measured results, test boundaries, and evidence. Run these from the project root after building both packages. All automated game runs are offscreen. Development tests use temporary or in-memory progress.

~~~powershell
.\Verify.ps1 -Label Controls -Packaged -Audio -Width 1920 -Height 1080
.\Verify.ps1 -Label Portrait -Packaged -Width 900 -Height 1600
.\Verify.ps1 -Label Journey -Packaged -Option SolarJourney -Extra '-nullrhi'
.\Verify.ps1 -Label Timing -Packaged -Audio -Option SolarStress -Width 1920 -Height 1080
.\Verify.ps1 -Label Timeout -Packaged -Option SolarConnect -Extra '-multihome=127.0.0.1'
.\CheckCrew.ps1 -Label Crew -Packaged
.\CheckCrew.ps1 -Label HostExit -Packaged -DropHost
.\CheckFleet.ps1 -Players 4
.\CheckWindows.ps1 -Label Shipping12
.\CheckWindows.ps1 -Label Shipping11 -D3D11
.\CheckWindows.ps1 -Label ShippingTall -Width 900 -Height 1600
.\Record.ps1
.\Distribute.ps1
~~~

Run the controls suite for every tested layout using the included dimensions.

~~~powershell
Import-Csv .\QA\Evidence\Layouts.csv | ForEach-Object {
    & powershell.exe -NoProfile -File .\Verify.ps1 -Label $_.run -Packaged -Width $_.width -Height $_.height
    if ($LASTEXITCODE) { throw "Layout check failed for $($_.run)" }
}
~~~

`CheckFleet.ps1` supports two to sixteen local headless peers and stops if available memory is low. `CheckWindows.ps1` starts the actual Shipping launcher and checks the title, sweep, delivery and travel map in an isolated profile. `Record.ps1` needs FFmpeg, FFprobe and about 7 GB of temporary storage for lossless frames. It uses the game's own offline audio bus. The first shipment uses ordinary play. Later cuts select equipment and locations to demonstrate the controls. `Distribute.ps1` uses 7-Zip to verify both archives and write SHA-256 checksums.

## Credits

Unreal Engine is a trademark or registered trademark of Epic Games, Inc. in the United States of America and elsewhere. Unreal Engine, Copyright 1998–2026, Epic Games, Inc. All rights reserved.

Barlow is by the Barlow Project Authors under the [SIL Open Font License](Sunskim/Content/MediaData/UI/OFL.txt). Bloodshot is by Anomaly under the [MIT license](Art/Bloodshot/LICENSE.txt). The Windows package retains the engine's third-party notices. The source ZIP excludes Unreal Engine, SDK installers, third-party compiler binaries, generated build products and player profiles.
