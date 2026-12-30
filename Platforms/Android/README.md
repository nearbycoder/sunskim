# SUNSKIM for Android

This directory builds the offline solo game as a native Android activity with
a hardware-accelerated WebView. The APK uses application ID
`com.nearbycoder.sunskim`, version name `2.1.2` and version code `20102`.
It targets Android 17 (API 37), supports Android 8.0 (API 26) or newer, and
requires OpenGL ES 3.0 and an up-to-date Android System WebView with WebGL 2.
WebGL support can still depend on the device's GPU driver and WebView version.

## Build the release

Use a 64-bit Windows machine with Python 3.12 or newer and Windows PowerShell
5.1. Run from the repository root. Substitute the portable game folder and the
desired APK filename. The repository's existing Python environment works.
A plain CPython interpreter also works without installing any Python packages.

```powershell
.\.venv\Scripts\python.exe -B Platforms\Android\build.py --input "C:\Games\SUNSKIM\portable" --output "C:\Games\SUNSKIM\SUNSKIM-Android.apk"
```

The first build downloads about 440 MiB of pinned, open-source tool archives
into the ignored `Tools\AndroidV2\` directory. Each invocation verifies their
SHA-256 digests and extracts executables into a fresh temporary directory under
`BuildLogs\AndroidV2\`. There is no system installation, Android Studio, Gradle,
SDK manager or license acceptance step. Add `--offline` to require the local
cache. Building needs the original release key described below.

The input must be a prepared game folder, without the promotional site.
The packager copies two complete trees without modifying their bytes.

| Path relative to the input | Content |
| --- | --- |
| `play/index.html` | Entry document with relative script, style and asset URLs |
| `play/game.js`, `play/game.css` | Bundled JavaScript including Three.js, and game styles |
| `play/assets/**` | Game models, textures, icons, audio and other runtime data |
| `assets/**` | Shared fonts, graphics and other runtime resources |
| `play/THREE-LICENSE.txt`, `assets/OFL.txt` | Required notices for Three.js and Barlow |

Use ASCII filenames made of letters, digits, underscores, dots and hyphens.
Start each segment with a letter, digit or underscore. Do not include secrets,
symlinks, service workers, trailers, backups or source maps. The output must be
outside the input. Unknown resource types and missing startup assets fail
validation. For future releases, change the version and increment the version
code in the manifest and update the matching package checks in `build.py`.

## Signing and recovery

**Back up the entire ignored `BuildLogs\AndroidV2\Signing\` directory before
moving or cleaning the checkout.** A fresh clone does not contain it. It holds
`sunskim-2.p12` (PKCS#12 alias `sunskim-2`) and `passphrase.txt` (a randomly
generated passphrase). These private files belong in encrypted, access-controlled
backup storage, separate from distributable artifacts. Never commit them,
include them in support logs or release archives, or pass the password in
command-line arguments. Treat any copy of both files as the signing identity.

The original 3072-bit RSA key is dedicated to this Android app. Its public
certificate digest is pinned in [release-cert.sha256](release-cert.sha256).
The build reads the password directly from the protected file and refuses a
different certificate. It never generates a replacement key. Losing the
original key prevents normal signed updates to existing installations.

For recovery on a new Windows account, first run this from the repository root.

```powershell
powershell.exe -NoProfile -NonInteractive -File Platforms\Android\Signing.ps1 -Prepare
```

Restore both files into the newly created directory, inheriting that folder's
access rules. The folder's permissions must be protected from parent inheritance.
Only its current owner should have full control. Run the release command above.
The build checks ownership, permissions, links and the certificate before signing.

## Offline behavior

* The only entry point is `https://appassets.androidplatform.net/play/index.html`.
  That is a private origin intercepted inside WebView. No HTTP listener, internet
  permission, cleartext access, external script host or JavaScript interface is
  used. The application declares no Android permissions. Resources are streamed
  from the APK with explicit MIME types and a local-only content security policy.
* A main-frame tap can send exactly the [game site](https://nearbycoder.github.io/sunskim/)
  or [source repository](https://github.com/nearbycoder/sunskim) to the default
  browser. Redirects, other destinations, downloads and subframe navigation are
  rejected. Keep online co-op hidden at this origin.
* Rotation follows the user's system preference. The native viewport excludes
  cutouts. The game fills the remaining space and the HUD respects Android's
  mandatory gesture areas through the game's responsive CSS margins.
  Changing Android's **Display size** during play pauses the shift and fits
  the controls to the new scale. Tap **Resume shift** to keep playing with
  the same cargo. Ordinary rotation keeps the current screen.
  Touch and keyboard events reach the game directly. A single Android
  controller is mapped to the standard Gamepad API, with analog triggers,
  two sticks and D-pad support. Trigger and D-pad transitions are read from
  the full history of each Android motion event. The adapter keeps short
  taps between frames and merges repeated stick updates.
* Android Back presses the game's pause or back button. Back at the title exits.
  Backgrounding dispatches the game's existing blur handler to save and pause,
  clear input and suspend Web Audio. WebView timers resume on return. The game
  stays paused until the player chooses to continue. Local storage and IndexedDB
  persist for this app. Clearing its data or uninstalling it removes local saves.
* A normal `<input type="file" accept=".sunskim,.json">` opens Android's single-file
  picker. For export, pass a serialized campaign string to
  `window.sunskimAndroid.exportCampaign(json)` when available. The local document
  receives a one-way message port for this purpose. Android prompts for a local
  destination with the suggested filename `SUNSKIM.sunskim`. Transfers are
  restricted to a 4 MiB JSON envelope with `game` equal to `sunskim` and
  `version` equal to `2`. The game validates the full save. No persistent file
  grants or broad storage access are required.

## Verification

Builds check the launch activity, version, manifest flags, lack of permissions,
DEX, ZIP alignment, CRCs, resource paths, MIME coverage and exact input bytes.
The Android apksig verifier checks APK Signature Schemes v2 and v3 and the
pinned certificate before the output file is replaced. These schemes cover
the entire supported Android range. There are no native libraries or ABI splits.

Use this command to verify a distributed APK without the private key. Supplying
the original input root also checks every packaged game file against the source.

```powershell
.\.venv\Scripts\python.exe -B Platforms\Android\build.py --verify "C:\Games\SUNSKIM\SUNSKIM-Android.apk" --input "C:\Games\SUNSKIM\portable" --offline
```

The packager runs Java tests for routing, allowed browser links, content types
bounded campaign parsing and 2,004,002 pairs of trigger values. Simulate
Back, focus loss, controller input and the export channel with Bun. After
installing the web dependencies, use the second test to pass both mobile
adapters through the game’s actual controller input code.

```powershell
bun Platforms/Android/tests/shell.test.mjs
bun Platforms/test-controller.mjs
```

Before distributing new game assets, verify a cold start offline, play and
pause, rotate through both orientations, switch away and return, restart to
check the save, and round-trip a campaign through Android's document picker.
Change **Display size** in both directions after collecting fresh dust. Check
the tank before and after resuming, reach the outermost buttons and verify
the load again after a cold restart.
Physical GPU, controller and audio behavior can differ from emulation.
See the [Android 13 test report](VALIDATION.md) for the checks performed on
the 2.1.2 APK, earlier builds and their limitations.

## Components and notices

The APK includes the Three.js MIT license and Barlow SIL Open Font License
1.1 from the portable tree. It also includes [credits](notices/NOTICE.txt) and
the [Bloodshot MIT notice](notices/BLOODSHOT-LICENSE.txt) for the offline art
pipeline. The vector launcher icon uses the game's original artwork in
[Art/FlightDeck.py](../../Art/FlightDeck.py). Android supplies the WebView.

The following build tools are downloaded separately and do not ship in the APK.
Exact URLs and hashes are in [toolchain.py](toolchain.py).

| Build component | Source and terms |
| --- | --- |
| Eclipse Temurin 21.0.13.1+2 | [OpenJDK](https://adoptium.net/), GPLv2 with Classpath Exception and bundled notices |
| Robolectric android-all 17-robolectric-16653203 | [AOSP framework classes and resources](https://repo.maven.apache.org/maven2/org/robolectric/android-all/17-robolectric-16653203/android-all-17-robolectric-16653203.pom), Apache 2.0 |
| AAPT2 9.5.3-16666295 | [Android resource tools](https://dl.google.com/dl/android/maven2/com/android/tools/build/aapt2/9.5.3-16666295/aapt2-9.5.3-16666295.pom), Apache 2.0 |
| D8 from R8 9.5.39 | [R8 and bundled dependencies](https://dl.google.com/dl/android/maven2/com/android/tools/r8/9.5.39/r8-9.5.39.pom), BSD-3-Clause and listed third-party licenses |
| apksig 9.5.3 | [Android signing library](https://dl.google.com/dl/android/maven2/com/android/tools/build/apksig/9.5.3/apksig-9.5.3.pom), Apache 2.0 |
