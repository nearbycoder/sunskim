# SUNSKIM 1.0 verification

The Windows build uses Unreal Engine 5.9, 64-bit Shipping, DirectX 12 by default, and a DirectX 11 fallback. The game was built and checked on Windows 11 with an Intel Core i9-13900K, 64 GB RAM and an NVIDIA GeForce RTX 4080.

## Release

The Windows ZIP passed the 7-Zip integrity check. All 27 extracted files matched their SHA-256 hashes in the staging directory. The launcher ran from a newly extracted directory with spaces in its path on [DirectX 12](QA/Evidence/ZipD3D12.txt) and [DirectX 11](QA/Evidence/ZipD3D11.txt) at 1600 × 900. A [third run](QA/Evidence/ZipTall.txt) used DirectX 12 at 900 × 1600. The diagnostic checked the dimensions of each of four captured frames per run.

In each test the Shipping executable loaded the moon's materials, six terrain masks and courier animation, opened the title screen, moved while sweeping, collected 68 or 69 dust, delivered the entire load at one credit per unit and opened the travel map. The test used a separate user directory and left no Vesper profile. The [delivery image](QA/Evidence/Shipping.png) came from the extracted game.

The extracted project built the Unreal Editor target using the SDK staged by the included script. Its own gameplay suite then ran from the extracted directory. Rebuilding the courier from its source is optional.

## Gameplay and input

* The [Development checks](QA/Evidence/ControlsQA.txt) recorded 71 passes and zero failures at each of [seven display sizes](QA/Evidence/Layouts.csv) from 800 × 1728 to 2560 × 1080. They cover movement, terrain seams, all 60 scanner comparisons, inventory, shipping, relays, core recovery, settings, controls, cameras, victory, a fresh restart, and recovery from a corrupted main save.
* The six-second turn, jump and landing route ended within **1.265 cm** across 30, 60, 120 and 144 Hz.
* Simulated input went through Unreal's viewport. The tests drove keyboard and mouse, analog sticks, RT, Xbox face buttons, shoulder buttons, D-pad, menu navigation and simultaneous touch movement, aiming, jump and sweeping. They checked release on focus loss, simultaneous analog and digital trigger events, stick drift, held D-pad navigation, the mirrored layout and graphics changes applied to the renderer.
* The tests projected the pilot, glider wings and orbital horizon into the viewport. They also checked that button centres selected the correct actions. All 217 PNG files had the requested dimensions. Portrait examples show the [start menu](QA/Evidence/PortraitTitle.png), [touch controls](QA/Evidence/PortraitTouch.png), [travel map](QA/Evidence/PortraitMap.png) and [workshop](QA/Evidence/PortraitShop.png).
* The [full shift](QA/Evidence/FinalJourney.txt) started with the basic brush and zero credits. A scripted pilot used both shipment paths, bought all equipment tiers, saved and resumed mid-run and completed all six sectors. All 576,836 cleanable samples were accounted for once. The 451.2 seconds of simulated movement exclude shopping and human decision time.
* [Gamepad prompts](QA/Evidence/XboxGuide.png), [touch](QA/Evidence/Touch.png), [left-handed touch](QA/Evidence/LeftTouch.png), [raised camera](QA/Evidence/Overhead.png), and [graphics controls](QA/Evidence/Graphics.png) are in-engine captures.

## Performance

Each run lasted 60 seconds after warmup. It included handheld cleaning, the rover, the glider, three autonomous drones, the sun lance, scanning, jumping, and switching sectors. The packaged Development game rendered offscreen with DirectX 12. Unreal recorded engine frame intervals. This measures the game loop on the test PC and excludes display latency and physical input latency.

| Output and cap | Frames | Mean FPS | Median | 99th percentile | Longest |
| --- | ---: | ---: | ---: | ---: | ---: |
| [1920 × 1080, cap 120](QA/Evidence/Release120.txt) | 7,181 | 119.69 | 8.333 ms | 8.631 ms | 17.812 ms |
| [2560 × 1440, uncapped](QA/Evidence/ReleaseFree.txt) | 8,946 | 149.10 | 6.771 ms | 9.468 ms | 41.773 ms |

Two [1080p frames](QA/Evidence/Release120.csv) took longer than 16.67 ms. Eight [1440p frames](QA/Evidence/ReleaseFree.csv) exceeded that threshold, including one over 33.34 ms. These runs used automatic render scale. The output resolution describes the viewport.

GPU load on the shared PC remained at 100% after the uncapped test exited. Results can vary considerably with other workloads. An earlier build before the portrait and controller changes measured [119.94 FPS at 1080p](QA/Evidence/Fluid1080.txt) and [367.12 FPS at 1440p](QA/Evidence/FluidHigh.txt) with the same test options. The two runs are not a controlled comparison. Earlier [1080p](QA/Evidence/Fluid1080.csv) and [1440p](QA/Evidence/FluidHigh.csv) measurements are included for reference.

## Co-op

Two graphical instances on the same PC verified a late join, the terrain snapshot, a shared upgrade, sector travel, cleaning, delivery, and guest logout. See the [host](QA/Evidence/CoopQAHost.txt) and [guest](QA/Evidence/CoopQAGuest.txt) reports. A separate [disconnect test](QA/Evidence/ReconnectQAGuest.txt) returned the guest to the title after the host closed. The [connection checks](QA/Evidence/FinalConnect.txt) exercised rejection, cancel and timeout.

The [four-player](QA/Evidence/FleetLoad4.txt) and [sixteen-player](QA/Evidence/FleetLoad16.txt) tests each used independent Development game processes and loopback networking. Rendering and sound were disabled for these tests. All sixteen participants agreed on 287,332 dust shipped, 232,471 credits, 16 trips, and 289,504 dust remaining.

## Courier and recorded gameplay

Bloodshot verified the [original courier](QA/Evidence/Courier.txt) with zero findings. The bake checked all 79 parts on each of 100 frames. Unreal loaded the resulting mesh and motion track during both the Development tests and Shipping startup.

The packaged source was extracted to a separate directory. The courier rebuild in a new Python 3.12 virtual environment reproduced the GLB, Unreal vertex stream and animation track byte for byte. All nine GLB exporter tests passed with the verdict cache disabled.

Bloodshot's separate [repository-wide checks](QA/Evidence/BloodshotTests.txt) on Windows reported 7 failures among 2,743 cases with shaderc available. The Direct3D 12 and DXC pass reported 8 failures among the same cases, with 1,383 cached verdicts. The failing tests cover upstream rendering and platform behavior. SUNSKIM loads the precomputed assets and renders with Unreal.

The [capture log](QA/Evidence/Reel.txt) shows a 40-second fixed-step recording of real gameplay. FFprobe reported 2,400 1920 × 1080 H.264 frames at 60 FPS and stereo AAC audio at 48 kHz. Both streams decoded through the end without errors. The encoded audio measured −22.5 LUFS integrated and −3.1 dB true peak. A gain adjustment, peak limiter and short fades were applied to the recorded game mix.

## Test limits

No physical Xbox controller or touch panel was exercised. Vibration, device-specific touch behavior and end-to-end controller latency remain unverified. The co-op tests used a single computer, so Wi-Fi loss, other PCs and firewall setup remain unverified. The target is Windows with optional multitouch. Mobile operating systems were not built. Audio was checked numerically and has not had a listening review.
