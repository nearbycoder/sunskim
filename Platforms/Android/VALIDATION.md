# SUNSKIM Android validation

Tests use a disposable Android 13 guest with no external network. The launch build and later APKs use the application ID `com.nearbycoder.sunskim`. The launch build was 2.0.0, code 20000. Each edition packages the same 82 gameplay files as the corresponding desktop and Apple downloads.

## Version 2.1.0

The [public APK](https://nearbycoder.github.io/sunskim/downloads/2.1.0/Sunskim-2.1.0-Android.apk) had SHA-256 `459740c07a1c991cacf2f37fef688ee71fdc890f498cc8f6a4723b066e6e658c`. Android reported version code 20100. The guest installed this package over 2.0.2 without clearing data. The crash log was empty at shutdown.

| Test | Observed result |
| --- | --- |
| Update in the field | A [full tank](../../QA/Evidence/Android210BeforeRoadB.webp) 237 m from the relay [retained all 6,200 dust](../../QA/Evidence/Android210Retained.webp). Riding back and dispatching the courier paid 6,200 credits. |
| Workshop | All four plans were previewed by touch. In portrait, [Wide passes](../../QA/Evidence/Android210WideTall.webp) cost 4,626 credits and [fitted two brush ranks and one filter rank](../../QA/Evidence/Android210Bought.webp). A cold restart restored the remaining 1,574 credits. |
| Xbox prompts | A virtual controller moved and swept with RT. Menu paused with RT held. D-pad, A and B opened and closed the [Xbox guide](../../QA/Evidence/Android210FieldGuide.webp). Resuming and sweeping brought the tank to [814 dust](../../QA/Evidence/Android210FieldSweep.webp). Disconnecting paused play. |
| Conveyor | The pilot built a 33.7 m line and handed over all 814 dust. After saving and stopping the app, a cold launch restored the [unpaid load](../../QA/Evidence/Android210InTransit.webp). [Arrival](../../QA/Evidence/Android210Arrival.webp) took the balance from 1,574 to 2,388. |
| Cross-device save | The browser imported the Android export and swept another 121 dust. Android [restored the new cargo](../../QA/Evidence/Android210BrowserBack.webp) with the same three ranks, 2,388 credits and conveyor. |

The next two tests started from [freight pilot saves](../../Web/test/endgame.mjs). The pilot supplied over nine hours of the recorded game time. These checks only played the approach to each milestone on Android.

- The HUD showed [96.98% with 1,890 dust left](../../QA/Evidence/Android210Locked97.webp). The rocket was hidden. Sweeping by touch reached [97.00% with 133,073 aboard](../../QA/Evidence/Android210Beyond97.webp). The [106,458-credit shipment](../../QA/Evidence/Android210Shipment.webp) paid 80% rounded down.
- At [98.98%](../../QA/Evidence/Android210Before99.webp) both the workshop and HUD reported 1,858 dust left. The orbital sweep ran at the last grade and [fitted the final rank](../../QA/Evidence/Android210Polish.webp). A [cold launch](../../QA/Evidence/Android210Complete.webp) restored 100%, 5,122,099 credits and 60,482 cargo. Remote delivery paid another 48,385 credits.
- The map and scanner led to Foam Pool and Tidal Lock. Collecting both [remaining cores](../../QA/Evidence/Android210Core72.webp) brought the balance to 5,195,484. An offline browser reload of this export showed 72 clean worksites, 72 cores, 2,304 ranks, 55 conveyor sections and 18 field relays. Travel changed the pilot's position and preserved the campaign. The [transfer measurements](../../QA/Evidence/Android210Transfer.csv) include both exports and the returned files.

## Version 2.0.2

The public APK had SHA-256 `ed3915e8e2167e32550a54e5b0aafc39e5752012c7accc31ca19c3e4fb19a53e`. Holding the right trigger and moving the left stick while pressing Menu paused the game. D-pad, A and B opened and closed the handbook. Sweeping continued after resuming and reached 409 dust. Disconnecting the simulated pad paused the game. A tap seven pixels inside the handbook row opened the touch instructions. Moving and sweeping by touch took the load to 717. A physical delivery, force stop and cold launch in portrait restored the same 717 credits.

A freight pilot created [two endgame checkpoints](../../Web/test/endgame.mjs). The first had 17,815,326 cleared and 130,078 aboard. It was 1,890 dust short of the remote unlock. The rocket was correctly hidden, but rounding displayed 97.0% early. Sweeping to 133,502 aboard unlocked the rocket. The remote shipment earned 106,801 credits, taking the balance from 4,668,099 to 4,774,900.

The other checkpoint started 1,858 dust short of the orbital sweep with 2,303 ranks. An earlier test report counted one extra grain by rounding 99% upward. The last grade uses the nearest whole grain. Finishing by touch brought the victory screen, 254 shipments, 70 cores and 2,304 ranks. A second cold start restored 100% and 5,122,099 credits. The displayed time of 9 h 18 min 39 s includes the simulated pilot's earlier work. The 2.1.0 display changes address the early rounding at both milestones.

[Xbox sweep](../../QA/Evidence/Android202Sweep.webp) · [Touch controls](../../QA/Evidence/Android202TouchHelp.webp) · [717 credits](../../QA/Evidence/Android202ResumePortrait.webp) · [Locked](../../QA/Evidence/Android202Locked.webp) · [Unlocked](../../QA/Evidence/Android202Unlock97.webp) · [Remote payment](../../QA/Evidence/Android202RemotePaid.webp) · [Victory](../../QA/Evidence/Android202Closing2.webp) · [Cold restore](../../QA/Evidence/Android202FinalRestored.webp)

## Updating to 2.0.1

The public APK was installed over 2.0.0 while 1,468 dust was on its way down a 46.4 m conveyor. On the first launch after the update, the belt and unpaid load were present. Exactly 1,468 credits arrived at the relay. The game retained the balance through a cold start in portrait.

A virtual Xbox-compatible pad moved and swept 310 dust, navigated Pause and the Xbox guide and paused on disconnect. An early Menu press about 1.5 seconds after device registration did not appear on screen. Short 90 ms presses worked after registration settled.

The guest imported a browser save with all 14 tools and vehicles available, 1,920 fitted ranks, 39 conveyors and 16 field relays. In portrait the pilot collected core 67, equipped Aurora and swept 6,899 dust. A cold launch restored Aurora with 3,750,068 credits and the same cargo. The offline production browser game accepted the file from Android's picker and collected another 111 dust without changing the balance.

[Unpaid cargo](../../QA/Evidence/PatchDeparting.webp) · [After installation](../../QA/Evidence/PatchResume3.webp) · [Payment](../../QA/Evidence/PatchSettled.webp) · [Xbox handbook](../../QA/Evidence/PatchTapHelp.webp) · [Aurora in portrait](../../QA/Evidence/PatchLateStill.webp) · [Cold start](../../QA/Evidence/PatchColdAurora.webp) · [Transfer counts](../../QA/Evidence/AndroidTransfer.csv)

| Artifact | SHA-256 |
| --- | --- |
| Public 2.0.1 APK | `2994f856ee9e325c82472cfee917db9a5c73346a037a6c82df7036d3fc7aa4e2` |
| Browser save, 1,465,817 bytes | `40345b5549906c64ea23792ad2a0bcb35d1bf083c6775143fdde212c2144dde7` |
| Android export, 1,466,804 bytes | `087ce5b7633025fd00ef2c7fbfc7275fd32d391ef18a49ef844c153280601038` |
| Browser export, 1,466,811 bytes | `0e8ba4b67790219faea017d85afee0b28860cd4ec6de1b6f6d8e82ce1e022b40` |

## Launch build

| Test | Result |
| --- | --- |
| Installation | Android's Package Manager installed the release APK. The guest SHA-256 matched the download. APK v2 and v3 signature checks passed. The manifest requests no permissions. |
| Touch and freight | A touch sweep collected 1,086 dust. The pilot built a 37.545 m conveyor and delivered at the hopper. The tank cleared while credits stayed at zero. All 1,086 credits arrived at the relay. |
| Cold restart | After Android Back, a force-stop and a new launch, Continue shift loaded the same cleared glass, conveyor, pilot and balance. |
| Portrait transfer | The system picker exported a 3,003-byte save in portrait. The web save reader verified 1,086 cleaned cells, one delivery, zero aboard and one conveyor. |
| Browser round trip | The offline minified browser game rejected a damaged file, honoured cancellation, loaded the Android save and swept another 102 dust. It exported 3,047 bytes. The Android picker imported this file and prompted for confirmation. The game resumed in portrait with the same belt, 1,086 credits and 102 dust in the tank. |
| Xbox prompts | A temporary guest controller opened Pause and navigated to the Xbox guide with Start, D-pad and A. B returned to Pause. Left stick and RT moved and swept, increasing cargo from 102 to 414. Disconnect paused the shift. |
| Shutdown | No Android crash records appeared. The guest exited cleanly. |

| File | SHA-256 |
| --- | --- |
| Release APK | `c1c7a904287c6d3363a158b1cd2bb7c138bd4c96d06fbd9e67653ff43541cc7e` |
| Android → browser | `b7d4ed1f65acdb77b129ba1c2ecf820443e2dae6f7d472e054571b9465c3caf7` |
| Browser → Android | `08dbada3d863260a0b8a0f01fafaa321cc7edd6baf41d74285f029ce19be245f` |

See [the transfer fixture](../../Web/test/offline-play.py) for the browser leg.
The release APK contains no QA commands or test saves.

## Environment

The emulator ran Android 13 (API 33) from a read-only Bliss OS 16.9.7 FOSS
x86_64 image under headless QEMU 11.2.0 with four virtual CPUs, 4608 MiB
of RAM and a 1024 × 620 virtual display. The guest had no network interface,
sound device, host filesystem share or ADB connection. A read-only copy of
each APK was transferred to the guest. Its SHA-256 was checked there before
installation through Android's Package Manager. All guest writes were volatile.

The launched activity was `com.nearbycoder.sunskim/.GameActivity`. The guest
used `com.android.webview` 129.0.6668.70 with WebGL 2 via Google SwiftShader.
A separate diagnostic page in the same wrapper confirmed a secure context,
localStorage and IndexedDB access, the private export channel and local fetches
of MP3, WebP and binary model data with their expected MIME types.

## Earlier snapshots

| Check | Observed result |
| --- | --- |
| Offline launch | The 3D campaign ran without an internet permission or network device. |
| Touch | The stick moved the character. Jump lifted and landed. The brush swept a visible path and collected 71 cargo. The shuttle returned to a relay and delivery yielded 71 credits. |
| Save and resume | After a forced stop and cold launch, Continue shift restored the position, cleaned terrain and 71 cargo. Backgrounding and returning left the game paused. |
| Android Back and rotation | Back paused gameplay and navigated out of nested menus. Rotation between landscape and portrait preserved the menu, elapsed game time and active shift. |
| Campaign transfer | The Android picker exported a 1,930-byte save. The browser game code independently validated and restored the exported terrain and cargo. Import prompted before replacement and restored the pre-delivery location, cargo and credit balance. |
| Invalid files | The real game rejected malformed saves and a 4,194,305-byte file. A separate transfer test round-tripped a 4,194,304-byte JSON file and a normal save byte for byte. |
| Updated game assets | Installing the second signed build over the first retained the save. Settings opened from the title and Pause. Render quality and frame meter toggles worked. The relay marker cleared the cargo card, and the portable title omitted the download and online co-op buttons. |
| Gamepad | An Android virtual controller used Start, D-pad, A and B to navigate to the Xbox guide and back. Its analog stick and right trigger moved the character and swept from 71 to 351 cargo. Disconnect paused play. |
| Package integrity | Both builds passed DEX, launch activity, manifest, asset, ZIP and signature checks. Two separate builds of the second snapshot were byte-identical. The guest crash log was empty at shutdown. |

| Test artifact | SHA-256 |
| --- | --- |
| First campaign snapshot | `8488e024e3900b1aa32a150d637905d4b3119b0ea9c0de07050ec8463dac8523` |
| Second campaign snapshot | `5d6efe791b8b7b772dde7645b4370f7d6e7d7c9d437c41760b0ecf4b239de0b4` |
| 1,930-byte exported save | `0104a32d682efef8b8f9174bc6bc6663ec8ba000d5e549fc9985d9c1c364f7f7` |

## Limits

The software renderer ran at only a few frames per second in this guest.
These checks establish functional behavior under emulation. They cannot
predict frame rate, battery use or driver compatibility on physical phones.
Real-device cutouts, physical controller mappings, vibration and audible output
were not tested. A host test used the game's actual controls and sound code
with a mock AudioContext to verify suspension on blur and resumption on touch.
The URL allowlist was tested on the host. The browser transfer used a separate
headless profile. Only Android 13 received runtime coverage.

The optional emulator, operating system image, test saves and diagnostic APKs
are local QA materials. None is bundled in the distributable game or required
by the [release build](README.md).
