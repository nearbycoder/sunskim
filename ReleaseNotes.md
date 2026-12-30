# SUNSKIM · Vesper

**[Play in your browser](https://nearbycoder.github.io/sunskim/play/)** · **[Download SUNSKIM](https://nearbycoder.github.io/sunskim/#download)** · [Watch the gameplay trailer](https://nearbycoder.github.io/sunskim/assets/sunskim-trailer.mp4)

## 2.1.3 for browsers and portable apps

### Smoother starts and travel

Turn toward a survey tower, start your broom or apply a new finish. The game prepares the graphics for these first encounters while the moon loads. The change fixes a brief pause that appeared on a portrait test route.

In the travel map, move between worksites with the D-pad or keyboard. The markers now move over a shared image of the terrain. Clearing dust, receiving a crew update or loading a campaign refreshes that image.

### More room for your thumbs

The scanner now sits clear of the shuttle and sprint buttons on tablets. On a phone, turn the screen or move the pad to the right in **Settings**. The scanner follows the movement controls, leaving the other side free to aim. The jet meter and frame counter also have more room on small screens.

Your existing save, upgrades, controls and crew rules carry over. The Windows Unreal edition stays at 2.1.0 and uses its own save folder. In the browser, close any other SUNSKIM game tabs and reopen the game to finish an offline update.

[Downloads](https://nearbycoder.github.io/sunskim/#download) · [Game checksums](https://nearbycoder.github.io/sunskim/downloads/2.1.3/SHA256SUMS.txt) · [Xcode project](https://nearbycoder.github.io/sunskim/apple/2.1.3/Sunskim-2.1.3-Xcode.zip) · [Project checksum](https://nearbycoder.github.io/sunskim/apple/2.1.3/Sunskim-2.1.3-Xcode.zip.sha256) · [Verification](Verification.md)

## 2.1.2 for browsers and portable apps

### Find a clear strip

Open the scanner and follow the mint ring. It looks for fresh dust beyond nearby obstacles, allowing extra room for larger vehicles. It also reacts when you build an intake or change vehicles. On a fast run the ring moves ahead before you drive past it. You still choose your line and steer.

### Pick up where you paused

A drag or a quick jump just as you resume a shift could disappear. The game now holds that input until the next playable frame. Your 2.x saves, tuning ranks, conveyors and shipments carry forward. Remote shipping still opens at 97% and pays 80% of the load.

### Run on Apple devices

The [Xcode project](https://nearbycoder.github.io/sunskim/apple/2.1.2/Sunskim-2.1.2-Xcode.zip) includes the game, both native app targets and the offline resources. [Open the project on a Mac](Platforms/Apple/README.md#run-the-included-project) to build locally or choose a team to sign for an iPhone or iPad. The separate IPA needs signing and the Mac download is ad hoc signed and unnotarized. Safari’s **Share → Add to Home Screen** also lets you play without Xcode. Wait for **Offline ready** before disconnecting.

The Windows Unreal download remains at 2.1.0. Keep using its separate save folder for that edition.

[Downloads](https://nearbycoder.github.io/sunskim/#download) · [Checksums](https://nearbycoder.github.io/sunskim/downloads/2.1.2/SHA256SUMS.txt) · [Project checksum](https://nearbycoder.github.io/sunskim/apple/2.1.2/Sunskim-2.1.2-Xcode.zip.sha256) · [Scanner comparison](QA/Evidence/ScannerRoutes.csv) · [Verification](Verification.md)

## 2.1.1 for browsers and portable apps

### Stay in view

Walk behind a solar panel, drive past a hopper or back up against a ridge. The camera now clears the ground and fades the part of the scenery that blocks your view. The surface and structures still stop movement. Cycling the camera gives you a helmet view and a higher angle for tight turns.

### Tune the controls

Choose **Test your controller** under [Controls](https://nearbycoder.github.io/sunskim/#controls). Push either stick to see the motion before and after the game’s dead zone and response curve. Choose **Check drift**, let both sticks rest for three seconds, then try the suggested value. You can also drag the dials or use the arrow keys without a gamepad. The preview runs on your device. Set your preferred values in the game’s **Settings**.

### Follow the prompts

The shortcut for remote delivery now follows the active controller even when you switch with a full tank. If a crewmate earns a rank, the cargo panel updates while you stand still. Your first conveyor also tells you when the payment is due.

On Android, a quick trigger release between frames now stops sweeping. A second tap of LT switches continuous sweep back off, even if you rest the trigger partway down.

### Plan a shift

See the [next 10, 20, 30 or 60 minutes](https://nearbycoder.github.io/sunskim/guide/?grade=0#plan) from any grade. Read a save to start partway through a grade. Choose an upcoming blueprint to see its equipment and tuning options. The estimates include delivery time from simulated solo campaigns. Your save stays on your device.

### Take a shift to your phone

Open [phone setup](https://nearbycoder.github.io/sunskim/#install) on a computer and scan the QR code with your phone, or follow the link on the phone itself. To keep your progress, export a backup from **Campaign saves** first. Once you’ve installed the browser game, open its icon while online and wait for **Offline ready**. Import the backup there to resume.

### Display and saves

- A steady 30 FPS at a 30 FPS limit keeps the automatic resolution from dropping. The meter counts frames the game draws, including when the limit falls between screen refreshes.
- Changing **Display size** on Android pauses a live shift and resizes the controls. Tap **Resume shift** to carry on. A workshop that was already open keeps your selection.
- Wait for **Campaign imported** or **New shift started** before closing the game. Both messages now appear after your device has saved the change. You can safely reload as soon as you see the confirmation.
- Existing 2.x campaigns carry forward. The browser and portable editions exchange `.sunskim` backups in **Campaign saves**. The Windows Unreal edition stays on 2.1.0 with its own saves.

[Downloads](https://nearbycoder.github.io/sunskim/#download) · [Checksums](https://nearbycoder.github.io/sunskim/downloads/2.1.1/SHA256SUMS.txt) · [Android tests](Platforms/Android/VALIDATION.md) · [Verification](Verification.md)

## 2.1.0 for every edition

### Plan a loadout

Your first full tank pays for three tuning ranks. Open the workshop and choose how to spend them. **Wide passes** gives you two ranks of brush span and one of filter mesh. **Long hauls** starts with cargo capacity, belt reach and roller speed. **Scouting** invests in movement, flight and scanning. **Fit evenly** brings up the lowest tracks first.

Preview the exact price and each rank change. Buy the plan once, spend on individual tracks or turn on **Auto-fit** for ongoing balanced upgrades. When a crewmate spends the shared credits on a different upgrade, the old quote expires. In Unreal, cycle plans with C or a right-stick click and confirm with B on the keyboard or RB on the controller.

### Know how far you have to go

The workshop counts down to your next blueprint. On the last grade it counts down to remote shipping, then the orbital array. Small sweeps register immediately. The percentage stays below 97% until the remote is available.

The Windows Unreal download checks each file as it arrives and saves a single ZIP. The [individual files](https://nearbycoder.github.io/sunskim/downloads/2.1.0/windows/#files) are available if you prefer to use 7-Zip. [SHA-256 checksums](https://nearbycoder.github.io/sunskim/downloads/2.1.0/SHA256SUMS.txt) cover the six game packages and the original 2.0.0 trailer. Existing 2.0 campaigns carry forward in their respective editions.

## 2.0.2 for browsers and portable apps

- **Touch and mouse** — Menu buttons stay where you pressed them when the control hints change. The touch footer shows how to select and scroll.
- **Xbox** — Press Menu while holding RT to pause. You can use the D-pad without releasing the trigger. A held stick must return to centre before it can move the menu selection. The Apple adapter keeps short button presses it receives between frames.
- **Graphics** — The game prepares the conveyor shader during loading to avoid a pause when the first belt comes into view.
- **Offline play** — A temporary connection failure during installation gets one retry. A file with the wrong checksum still cancels the update and keeps your installed version.

This patch preserved existing campaigns. Windows Unreal stayed on 2.0.0 for this release. The [2.0.2 checksums](https://nearbycoder.github.io/sunskim/downloads/2.0.2/SHA256SUMS.txt) cover the six packages and full-resolution trailer from that release.

## Updating your game

- **Browser** — Finish your current shift, close every SUNSKIM tab and reopen the game online. Wait for **Offline ready** before going offline. The previous version keeps running until you close the last open game.
- **Windows Unreal** — Extract the new ZIP to a separate folder. Keep the saves in `%LOCALAPPDATA%\Sunskim\Saved\SaveGames`. Ask everyone in your LAN crew to use the same build.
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
