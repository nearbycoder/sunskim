# SUNSKIM · Vesper

**[Play in your browser](https://nearbycoder.github.io/sunskim/play/)** · **[Download SUNSKIM](https://nearbycoder.github.io/sunskim/#download)** · [Watch the gameplay trailer](https://nearbycoder.github.io/sunskim/assets/sunskim-trailer.mp4)

## 2.0.2 for browsers and portable apps

- **Touch and mouse** — Menu buttons stay where you pressed them when the control hints change. The touch footer shows how to select and scroll.
- **Xbox** — Press Menu while holding RT to pause. You can use the D-pad without releasing the trigger. A held stick must return to centre before it can move the menu selection. The Apple adapter keeps short button presses it receives between frames.
- **Graphics** — The game prepares the conveyor shader during loading to avoid a pause when the first belt comes into view.
- **Offline play** — A temporary connection failure during installation gets one retry. A file with the wrong checksum still cancels the update and keeps your installed version.

Your campaign, tuning and balance carry forward. Windows Unreal remains on 2.0.0. The [2.0.2 checksums](https://nearbycoder.github.io/sunskim/downloads/2.0.2/SHA256SUMS.txt) cover the current six packages and full-resolution trailer.

## Updating your game

- **Browser** — Finish your current shift, close every SUNSKIM tab and reopen the game online. Wait for **Offline ready** before going offline. The previous version keeps running until you close the last open game.
- **Portable** — Back up your shift from **Campaign saves**, then get the updated package from the [download page](https://nearbycoder.github.io/sunskim/#download). On Android, update the existing installation so it keeps your data.
- **Field guide** — Browse [all 72 blueprints](https://nearbycoder.github.io/sunskim/guide/), compare upgrades or choose an exported save to find your next worksite. The guide reads a copy locally. Your save stays on your device.

## 2.0.1 for browsers and portable apps

The courier's launch light stays in the scene as a depot crosses the horizon. This removes a repeatable pause from loading new shaders while sweeping past a depot. The [2.0.1 checksums](https://nearbycoder.github.io/sunskim/downloads/2.0.1/SHA256SUMS.txt) and the [original 2.0.0 release](https://github.com/nearbycoder/sunskim/releases/tag/v2.0.0) remain available.

## 2.0.0 campaign

A bigger moon, a longer shift and a new way to get dust home. Start on foot with the Whisk broom. Build a line of hoppers to feed your depot while you work, or take the shuttle to a relay and ride back to the strip you just cleared.

### What's new

- Vesper has **30 times the surface area** of the original moon, six sectors, 72 named worksites and 72 hidden sun cores.
- Earn **72 blueprints** and spend delivery credits on **2,304 tuning ranks** across 12 systems. Pick each rank yourself, fit a balanced set or turn on automatic tuning.
- Try eight hand tools, six vehicles, jet boots and three scout drones. Build up to 64 conveyor sections and 24 field relays. Your balance changes when freight reaches its destination.
- Remote shipping unlocks at **97%** restoration and pays 80%. The orbital array handles the last 1%.
- Rebuilt suits, equipment, outposts and a Bloodshot courier appear in both editions. Unlock 12 paint finishes and time a lap on six optional survey circuits.
- Play with keyboard and mouse, an Xbox controller or touch. The browser now has the full campaign, offline play and private network co-op.

Fifteen [automated playthroughs](https://github.com/nearbycoder/sunskim/blob/main/Verification.md) finished in 9 hours 18 minutes to 9 hours 34 minutes of simulated play. New blueprints arrived about every 7–10 minutes. Exploring, racing, learning the equipment and choosing upgrades will affect your time.

### Pick your build

| Platform | Installation |
| --- | --- |
| [Windows Unreal Engine 5.9](https://nearbycoder.github.io/sunskim/#platform-unreal) | Extract the ZIP. Open `Windows` and run `Sunskim.exe`. Use `-d3d11` if DirectX 12 is unavailable. |
| [Windows portable](https://nearbycoder.github.io/sunskim/#platform-windows) | Windows 10 or 11 x64 with the Edge WebView2 runtime. Extract the ZIP, then run `Sunskim.exe`. |
| [macOS](https://nearbycoder.github.io/sunskim/#platform-mac) | macOS 14+ on Intel or Apple silicon. The app is ad hoc signed and unnotarized. Gatekeeper may block it. |
| [Linux](https://nearbycoder.github.io/sunskim/#platform-linux) | Extract the archive and run `./Sunskim` with GTK 3 and WebKitGTK. See the [Linux guide](https://github.com/nearbycoder/sunskim/blob/main/Platforms/Desktop/Linux.txt). |
| [Android](https://nearbycoder.github.io/sunskim/#platform-android) | Signed APK for Android 8.0+, OpenGL ES 3.0 and an up-to-date WebView supporting WebGL 2. |
| [iPhone and iPad](https://nearbycoder.github.io/sunskim/#platform-ios) | Open the game in Safari and choose Share → Add to Home Screen. The separate iOS 17+ IPA is unsigned and requires [personal signing on a Mac](https://github.com/nearbycoder/sunskim/blob/main/Platforms/Apple/README.md#sign-the-downloaded-ipa-for-your-own-device). |

Open an installed web app once online and wait for **Offline ready**. The downloadable portable apps play solo. Browser and Windows Unreal players each have separate co-op sessions for up to 16 pilots on a trusted LAN.

### Keep your progress

The new campaign has its own save slot. Your original shift stays available in [version 1.0.0](https://github.com/nearbycoder/sunskim/releases/tag/v1.0.0). In the browser and portable apps, use **Campaign saves → Export campaign** to make a backup or move your shift to another device. Unreal uses a separate Windows save format.

[Controls and first delivery](https://github.com/nearbycoder/sunskim/blob/main/Play%20guide.txt) · [Installation and build instructions](https://github.com/nearbycoder/sunskim/blob/main/README.md)
