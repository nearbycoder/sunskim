# SUNSKIM 2.1.3 desktop campaign

These two portable builds run the supplied solo web campaign in a native window. The Windows Unreal edition has a separate build and a separate save. The player instructions are in [Linux.txt](Linux.txt) and [Windows.txt](Windows.txt). Each archive includes its instructions and third-party notices.

## Build both downloads

Use a Windows x64 checkout. The command takes the portable HTML root and the destination directory. For example, run this from the repository root in PowerShell with the campaign staged in the folder shown.

~~~powershell
& .\.venv\Scripts\python.exe -B Platforms\prepare.py
& .\.venv\Scripts\python.exe -B Platforms\Desktop\build.py .\BuildLogs\PortableSite .\Release\2.1.3\Downloads
~~~

The folder passed as the first argument must have this structure.

~~~text
assets/
  emblem.png
  ... shared images and fonts used by the game
play/
  index.html
  game.js
  game.css
  assets/
    fleet.bin
    ... every gameplay image and sound
~~~

Include every file needed by dynamic references, such as workshop cutouts and audio. Leave marketing screenshots, trailers and other website files outside the staging tree. The packager embeds all files under both directories. It checks the HTML and CSS references and warns if the input still labels itself as the solo demo. Use the matching campaign version for each release. The build does not upgrade an older game. Keep scripts in external local files and use simple ASCII URL paths.

The packager reads the Barlow and Three.js licenses from the staged assets/OFL.txt and play/THREE-LICENSE.txt. If omitted, it uses their copies in the repository's docs tree. It also extracts Microsoft’s license and notices from the pinned SDK.

### Requirements on the build machine

- Python 3.12 or newer with Pillow, Windows curl.exe, Visual Studio 2022 C++ x64 Build Tools and a current Windows 10 or 11 SDK. The Windows build uses MSVC, the static C runtime and the static Microsoft WebView2 loader.
- Local x86-64 WSL Ubuntu with GCC, binutils, dpkg-deb, pkg-config, GTK 3 runtime libraries, GLib, Cairo and HarfBuzz development files. The build here used Ubuntu 26.04. Pass --wsl followed by a distribution name if it differs from Ubuntu.
- Initial HTTPS access to the official NuGet and Ubuntu package archives. [SDK.sha256](SDK.sha256) lists every downloaded package and digest. After the first build the verified cache supports offline repacking. The script extracts SDK files into Tools/DesktopV2 and runs without package installation or elevated access. It does not use WSLg or start a server.

The script regenerates the payload and both executables on each run. It keeps private inputs, source-generated headers and intermediates under Tools/DesktopV2. It writes inspection reports and copies extracted from the archives to BuildLogs/DesktopV2/archive check. Run one build at a time in a checkout. Only verified archives go to the requested destination. Existing same-name downloads there are replaced.

| Download | Entry point | Runtime |
| --- | --- | --- |
| Sunskim-2.1.3-Linux-x86_64.tar.gz | ./Sunskim | GTK 3 and WebKitGTK 4.1 or an updated 4.0 |
| Sunskim-2.1.3-Windows-x64.zip | Sunskim.exe | Microsoft Edge WebView2 Evergreen |

Outputs are unsigned. Fixed archive metadata, sorted asset paths and deterministic compiler options make repeated builds with the same inputs and toolchain reproducible. The script prints sizes and SHA-256 digests and rejects downloads of 95 MiB or more.

## Runtime boundaries

The game, including the fleet and audio packs, is compiled into a read-only ELF section or a PE resource. The entry page gets a local-only content security policy. The launchers validate the data digest before starting, then serve matching GET requests from a compiled asset catalogue. They never convert a requested URL into a filesystem path. Neither package needs a listener, browser shortcut or extracted web directory.

- Linux uses sunskim://campaign/play/index.html. Its registered WebKit scheme is secure, CORS-capable and display-isolated. The launcher requires the WebKit process sandbox. It enables WebGL, Web Audio, full screen, local storage and pointer lock for the game. WebKitGTK is loaded at runtime using the shared GTK 3 API. No distribution-specific WebKit binaries ship in the archive.
- Windows uses https://sunskim.invalid/play/index.html. WebView2 intercepts requests in memory before navigation and denies unknown resources. Native host objects, page messaging, external drops, browser controls and unapproved protocol launches are disabled. The default renderer sandbox remains enabled.
- Only user-initiated SUNSKIM site and repository links can open in the system browser. Other navigations and new windows are blocked. F11 and Alt+Enter toggle the native display mode. The in-game full screen control also drives the window. Closing gives the game's pagehide handler a chance to save.
- File imports use a single user-selected file. The game must check the 4 MiB limit and validate the entire JSON save, including game equal to “sunskim” and version 2, before changing state. Exports use a local application/json Blob and a plain filename ending in .sunskim. Both launchers check the origin, type, length and name and require a native save dialog. Other downloads are cancelled. The launchers do not grant the page general filesystem access.

## Verification and limits

The build inspects the ELF architecture, glibc symbol versions and loader paths, the Windows x64 GUI subsystem and runtime imports, archive contents, Linux execute permissions and the size limit. It runs both extracted executables with --verify. This tests the actual linked payload, routing rules, invalid paths, external link policy, save constraints, asset streams and SHA-256 digest. These checks do not open a window or create a player profile.

On a Linux installation with WebKitGTK available, ./Sunskim --verify-webkit additionally resolves all required WebKit functions and constructs the real WebKit URI responses for each asset. It does not initialize a display or start a web process.

The launcher was checked from WSL with privately extracted Ubuntu packages. The headless tests passed with both of these library sets.

| Package source | glibc | GTK 3 | WebKitGTK |
| --- | --- | --- | --- |
| Ubuntu 22.04 LTS | 2.35 | 3.24.33 | 4.0 API, version 2.50.4 |
| Ubuntu 26.04 LTS | 2.43 | 3.24.52 | 4.1 API, version 2.52.6 |

The Windows executable was built with MSVC 14.44 and Windows SDK 10.0.26100.0. The release build verified all 82 assets in both extracted archives.

For a graphical test, [playtest.py](playtest.py) compiles separate launchers with an embedded gameplay probe. The release binaries omit that code. Run the following from the project root. The script runs the Windows probe and writes the Linux test executable to `BuildLogs/DesktopV2/probes/SunskimTest`. Run the latter as an unprivileged user under a disposable X11 display with accelerated WebGL 2 or Mesa software rendering.

~~~powershell
& .\.venv\Scripts\python.exe -B Platforms\Desktop\playtest.py .\BuildLogs\PortableSite
~~~

The Windows WebView2 and Linux WebKitGTK 2.52.6 probes each entered a shift, collected and delivered dust, opened the garage, marked a survey route and reloaded the save. The recovered balances matched each initial delivery. From 2.1.1 through 2.1.3 both probes then captured the exported Blob in memory, restarted the moon and reloaded after each save confirmation. They checked that the new moon had no progress, imported the original shift through the file input and compared all terrain bands, deliveries, credits, ranks, cores and freight after reloading. These probes leave the native dialogs closed. The Linux tests used an isolated Ubuntu 26.04 environment, Xvfb and llvmpipe.

| Campaign | Windows credits | Linux credits |
| --- | ---: | ---: |
| 2.1.3 | 333 | 326 |
| 2.1.2 | 330 | 329 |
| 2.1.1 | 328 | 327 |
| 2.1.0 | 330 | 332 |
| 2.0.2 | 329 | 332 |
| 2.0.1 | 326 | 342 |
| 2.0.0 | 327 | 330 |

### Linux release file dialogs

The [2.1.3 test](../../QA/Evidence/Linux213Transfer.csv) used the unchanged executable from the Linux download. It ran offline on a private Xvfb display. The test sent keyboard and pointer events to the game and its native GTK dialogs.

1. Export a [312-dust load](../../QA/Evidence/Linux213Swept.webp), cancel a second export and decline the [grade 60 import](../../QA/Evidence/Linux213ReviewLate.webp). A fresh export matched the original file byte for byte.
2. Sweep 121 more dust in the offline browser, import the file in Linux and restart. All [433 dust](../../QA/Evidence/Linux213LoadAgain.webp) survived. The [relay sale](../../QA/Evidence/Linux213Deliver.webp) paid 433 credits.
3. Accept the grade 60 import. The [garage](../../QA/Evidence/Linux213LateGarage.webp) showed all 14 loadouts. The new export retained 1,920 ranks, 39 conveyors, 16 field relays and 3,737,568 credits.
4. Import the [completed Android shift](../Android/VALIDATION.md#endgame-checkpoints), [relaunch](../../QA/Evidence/Linux213FinaleCold.webp), resize to [420 × 574](../../QA/Evidence/Linux213WorkshopCompact.webp) and restore the 921 × 518 window. The offline browser loaded the Linux export, reopened it and travelled to a different sector. It retained the original finish time, all 72 cores, 2,304 ranks and 5,195,484 credits.

### Earlier Linux dialog tests

The [2.1.2 test](../../QA/Evidence/Linux212Transfer.csv) used the executable extracted from the release archive in an isolated Ubuntu 26.04 environment. It ran offline on a private Xvfb display with llvmpipe and WebKitGTK 2.52.6. XTest sent keyboard and pointer events to the game and its GTK dialogs.

- Exporting a [312-dust load](../../QA/Evidence/Linux212Swept.webp) a second time gave identical bytes after cancelling an export and declining [a replacement](../../QA/Evidence/Linux212ReviewLate.webp). The browser swept another 128. After importing and relaunching, [440 dust remained aboard](../../QA/Evidence/Linux212LoadAgain.webp). [Selling at the relay](../../QA/Evidence/Linux212Deliver.webp) earned 440 credits.
- The [grade 60 garage](../../QA/Evidence/Linux212LateGarage.webp) showed all 14 loadouts. Its export retained 1,920 ranks, 39 conveyors, 16 field relays and 3,737,568 credits.
- The completed [Android campaign](../Android/VALIDATION.md#final-shipments-and-restoring-the-moon) survived [a restart](../../QA/Evidence/Linux212FinaleCold.webp) and a resize from 921 × 518 to [420 × 574](../../QA/Evidence/Linux212WorkshopCompact.webp) and back. The offline browser reopened the export, travelled to another worksite and preserved all 72 cores, 2,304 ranks, 5,195,484 credits and the original finish time.

The extracted **2.1.1** Linux executable ran separately in a disposable Ubuntu 26.04 environment with no network, WebKitGTK 2.52.6, llvmpipe and a private Xvfb display. The test used XTest keyboard and pointer events and the normal GTK file dialogs. The campaign and launcher contained no test code. The [ten save records](../../QA/Evidence/Linux211Transfer.csv) include two imports generated by earlier pilots.

1. [Sweep a strip](../../QA/Evidence/Linux211Swept.webp) and export the first load. Cancel a second export. Choose a [grade 60 campaign](../../QA/Evidence/Linux211ReviewLate.webp) in the import dialog, then keep the current shift. A fresh export was byte-identical to the original 371-dust backup.
2. Use the [offline browser test](../../Web/test/offline-play.py) to import the backup and sweep again. Import its 490-dust return file in Linux. After terminating and relaunching, the [same cargo](../../QA/Evidence/Linux211LoadAgain.webp) was aboard. The shuttle and [relay sale](../../QA/Evidence/Linux211Deliver.webp) paid 490 credits and marked the strip for the return journey.
3. Load the grade 60 save. The [garage](../../QA/Evidence/Linux211LateGarage.webp) had 14 loadouts. The next export retained its 1,920 ranks, 39 conveyors and 3,737,568 credits.
4. Import the [completed Android test campaign](../Android/VALIDATION.md#shipping-and-recovery). [Relaunch](../../QA/Evidence/Linux211FinaleCold.webp), resize from 921 × 518 to [420 × 574](../../QA/Evidence/Linux211WorkshopCompact.webp) and back, then export. The browser reopened this file offline and travelled to another worksite. Terrain, finish time, 5,195,484 credits, 72 cores, 2,304 ranks, 55 conveyors and 18 field relays survived the round trip.

These cases used an isolated test display. The Windows dialog paths have only been checked programmatically. On a new machine, verify mouse capture, full screen, native save dialogs, resumption after closing and links to the project. GPU, audio driver, input device and display server support vary by machine.
