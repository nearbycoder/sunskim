# SUNSKIM 2.1 for Apple devices

Both apps run the portable solo campaign in the system WKWebView. The game, models, fonts, textures, audio and license notices travel with the app. The bundle ID is `com.nearbycoder.sunskim`, the version is `2.1.3` and the build number is `213`.

| Download | Target | Signing and installation |
| --- | --- | --- |
| `Sunskim-2.1.3-macOS-universal.zip` | macOS 14 or newer, Intel and Apple silicon | Contains `SUNSKIM.app`. The local build has an ad-hoc signature and a resource seal. It lacks Developer ID signing and notarization. Gatekeeper can block a downloaded copy. A local Xcode build is available below. |
| `Sunskim-2.1.3-iOS-unsigned.ipa` | iOS or iPadOS 17 or newer, arm64 devices | Contains `Payload/SUNSKIM.app`. It has no code signature or provisioning profile. Each player needs personal development signing and a registered device. A website download alone cannot install it. |
| [Xcode project ZIP](https://nearbycoder.github.io/sunskim/apple/2.1.3/Sunskim-2.1.3-Xcode.zip) | Xcode 16 or later on a Mac | Includes both app targets and all offline resources. Choose your own team for an iOS device. |

## Run the included project

1. Download the [project](https://nearbycoder.github.io/sunskim/apple/2.1.3/Sunskim-2.1.3-Xcode.zip) and [SHA-256 file](https://nearbycoder.github.io/sunskim/apple/2.1.3/Sunskim-2.1.3-Xcode.zip.sha256) into the same directory. On a Mac you can check the ZIP with `shasum -a 256 -c Sunskim-2.1.3-Xcode.zip.sha256`.
2. Extract the ZIP. Open `SUNSKIM.xcodeproj` in Xcode. Keep the extracted folder together so the game can load its assets.
3. For a local Mac build, pick **SUNSKIM Mac** and **My Mac**, then press Command-R. For a simulator, choose **SUNSKIM iOS** and an installed iPhone or iPad simulator.
4. For a real device, sign in to Xcode with your Apple Account. Select the **SUNSKIM iOS** target, then **Signing & Capabilities**. Leave automatic signing enabled, select your team and set a unique bundle identifier. A Personal Team works for development. Connect and unlock the device, follow Apple's trust and Developer Mode prompts and run the iOS scheme on that device.
5. Development signing expires. Use the same team and bundle identifier when refreshing your build. Choose **Campaign saves → Export campaign** to back up progress before removing the app or changing its identifier.

The [project builder](xcode.py) verifies the Mac and iOS downloads against the [published inventory](../Pages/downloads.json). It copies the shared resources once, adds the Objective-C source, app icons, configuration and two shared schemes. It includes no executables, developer certificates, provisioning profiles, shell scripts or package dependencies. Recreate the project with `python Platforms/Apple/xcode.py BuildLogs/PersonalBuild` after staging the two downloads in `Release/2.1.3/Downloads`.

## Refresh both downloads on Windows

Run this command from the repository root, substituting the directory that contains the final campaign.

~~~powershell
.\.venv\Scripts\python.exe -B Platforms\Apple\build.py "C:\path\to\portable-root"
~~~

The output directory defaults to `BuildLogs/AppleV2/dist`. Override it with `--output DIRECTORY`. The build creates both archives and `Apple-build.json` with file counts, hashes, signing status, architecture details, deployment versions, entry points, imported libraries and verified page counts. A failed validation leaves the earlier downloads in place.

The input directory must contain `assets/` and `play/`. Include the original `assets/emblem.png`, `play/index.html`, `play/game.js`, `play/game.css`, `play/assets/fleet.bin`, the MP3s and all resources referenced by the game. Keep `assets/OFL.txt` with the Barlow fonts and `play/THREE-LICENSE.txt` with Three.js. The packager snapshots both trees once, omits the site's `assets/sunskim-trailer.mp4` and ignores desktop metadata. It rejects links, unresolved LFS pointers, hidden files, ambiguous filenames and missing HTML or CSS dependencies. The game files themselves stay byte-for-byte intact. The build uses the contents of the supplied root, so use the release campaign when producing the public downloads.

### Build tools

The prepared Windows workspace has these tools. A clean workspace can use the same versions.

- Python 3.12 and Pillow 13.0.0 in `.venv`.
- LLVM 21.1.8 with `clang.exe` and `ld64.lld.exe` under `Tools/LLVM/bin`. A different folder can be passed with `--llvm DIRECTORY`.
- The MPL-2.0 `apple-codesign` 0.29.0 CLI at `Tools/AppleV2/bin/rcodesign.exe`, on PATH or supplied with `--rcodesign FILE`. To build just this utility from the published Rust package, run `cargo install apple-codesign --version 0.29.0 --locked --no-default-features --root Tools/AppleV2`.

The build itself is offline. Clang compiles the Objective-C source with ARC. The cross-build uses the local 64-bit declarations in `AppleABI.h` and creates temporary text stubs for the public OS interfaces in `toolchain.py`. The linker requires resolved imports. No Apple SDK code, framework, signing tool or compiler ships in the app. The build uses fixed ZIP metadata, sorted file order, POSIX executable modes and an offline ad-hoc signature. With the same tool versions and game bytes, the cross-build is reproducible.

## Build from source on a Mac

Use a recent Xcode with the macOS and iPhoneOS SDKs selected and a Python environment with Pillow. The same source compiles against Apple's headers and libraries. The default Mac signature is ad hoc. The default IPA stays unsigned.

~~~sh
python3 -B Platforms/Apple/build.py /path/to/portable-root --xcode
~~~

Use `--platform macos` or `--platform ios` for a single target. An existing Mac identity can be selected with `--mac-identity`. This script never submits anything for notarization. Apple certificate and trust checks still apply.

## Sign the downloaded IPA for your own device

On a Mac, use your own Apple development team and a device registered to that team. An Apple Development identity with its private key must already be in your Keychain. Use a valid iOS development provisioning profile for that identity and device. A personal team may need its own unique bundle ID. Use the ID covered by your profile consistently to retain the same app container across updates.

The standalone `sign_ios.py` script uses Python 3.9 or newer and Apple's local tools. It does not need the game source or Pillow. Verify the download against the [published SHA-256](https://nearbycoder.github.io/sunskim/downloads/2.1.3/SHA256SUMS.txt). You can pass the expected digest with `--sha256`.

~~~sh
python3 sign_ios.py Sunskim-2.1.3-iOS-unsigned.ipa \
  --profile /path/to/your-development.mobileprovision \
  --ios-identity "Apple Development: Your Name (XXXXXXXXXX)" \
  --ios-id com.example.your-sunskim
~~~

The script checks the unsigned archive layout, profile expiration, device registration list, bundle ID and signing certificate. It creates a separate `Sunskim-2.1.3-iOS-development.ipa`. To rebuild and sign in one step, pass the same three options to `build.py /path/to/portable-root --xcode --platform ios`. Install the development build with Xcode's Devices and Simulators window on a device covered by your profile. Follow Apple's prompts for device trust and Developer Mode. Development profiles expire and may require a new build. This flow does not provide public distribution, TestFlight or over-the-air installation.

## Runtime behavior

- The only game entry is `sunskim://game/play/index.html`. In JavaScript, the protocol is `sunskim:` and the hostname is `game`. A URL scheme handler maps exact, decoded paths to a build-time catalog of local resources. It supports GET, HEAD, single byte ranges and media MIME types. It has no HTTP listener, file URL access or script-callable native file bridge.
- A content security policy restricts scripts, assets and fetches to the local app. Only user-activated project and release links can open the system browser. The Mac sandbox permits user-selected file access. It has no network entitlement.
- WebKit uses its persistent website data store for IndexedDB and local storage. Switching away from the app signals the game's pause and save handling. The web process can reload the local entry after termination.
- Standard gamepad input is supplied by GameController, including both sticks, triggers, D-pad, stick clicks, menu and options. The adapter keeps up to 12 pending button changes, so a press and release received between two frames can still reach the game. Stick samples with the same button state replace older positions. Disconnecting drops pending input. Touch, keyboard, mouse, WebGL 2, Web Audio, reduced motion and responsive layouts stay in WebKit. iOS supports portrait and landscape. If the game asks for motion access, only the local main frame can request the system prompt.
- For saves, use a file input that accepts `.sunskim,.json` and a user-initiated Blob download with a `.sunskim` filename. The Mac open panel and both export paths check a 4 MiB cap and JSON fields `game: "sunskim"` and `version: 2`. On iOS, WebKit presents the system import picker. The game must validate the selected file size and the complete campaign state on both platforms. Exports use private temporary storage, then a Mac save panel or iOS Files picker. No save destination is taken from page text.

## Verification

Every build rereads the finished ZIP and IPA, compares every bundled site file to the snapshot and verifies executable permissions, CPU slices, platform, dynamic loader, import bindings, `LC_MAIN` against `_main`, signature status and resource hashes. On Mac builds it checks the SHA-256 CodeDirectory for each slice, all code pages and special slots, including the sandbox entitlements. The Xcode path also runs Apple's `codesign --verify --strict`. A hash or signature integrity check cannot establish Gatekeeper trust or prove that WebKit rendered a frame.

Run the regression tests from the repository root after a default build. The shared controller test needs the [web dependencies](../../Web/README.md#build-and-verify) and exercises the JavaScript adapters against the game's input code.

~~~powershell
.\Tools\LLVM\bin\clang.exe -std=c11 -O2 -Wall -Wextra -Werror -fuse-ld=lld Platforms\Apple\tests\requests.c -o BuildLogs\AppleV2\requests.exe
.\BuildLogs\AppleV2\requests.exe
bun Platforms/Apple/tests/controller.mjs
bun Platforms/test-controller.mjs
.\.venv\Scripts\python.exe -B Platforms\Apple\tests\packages.py "C:\path\to\portable-root" BuildLogs\AppleV2\dist
~~~

The [project test](tests/project.py) also needs Pillow and `openstep-parser`. After generating the Xcode project ZIP under `BuildLogs/PersonalBuild`, run `python Platforms/Apple/tests/project.py BuildLogs/PersonalBuild`. The test follows project references, checks both build configurations and shared schemes, compares the icons and 82 resources with the Apple downloads and rejects damaged inputs.

On a Mac, the following test exercises the real Foundation JSON and URL checks without opening a window.

~~~sh
mkdir -p BuildLogs/AppleV2
xcrun --sdk macosx clang -fobjc-arc -fblocks -mmacosx-version-min=14.0 -DSK_IOS=0 \
  Platforms/Apple/tests/native.m -framework AppKit -framework Foundation -framework WebKit \
  -framework GameController -framework UniformTypeIdentifiers -o BuildLogs/AppleV2/native-test
BuildLogs/AppleV2/native-test
~~~

Before describing a build as device-tested, launch it offline on the intended OS, load a sector, check sound after input, exercise both sticks and triggers, rotate an iPhone or iPad, background and relaunch the game, and round-trip a save through the system picker. A Windows cross-build cannot complete those runtime checks.
