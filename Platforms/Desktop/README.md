# SUNSKIM 2.0.2 desktop campaign

These two portable builds run the supplied solo web campaign in a native window. The Windows Unreal edition has a separate build and a separate save. The player instructions are in [Linux.txt](Linux.txt) and [Windows.txt](Windows.txt). Each archive includes its instructions and third-party notices.

## Build both downloads

Use a Windows x64 checkout. The command takes the portable HTML root and the destination directory. For example, run this from the repository root in PowerShell with the campaign staged in the folder shown.

~~~powershell
& .\.venv\Scripts\python.exe -B Platforms\prepare.py
& .\.venv\Scripts\python.exe -B Platforms\Desktop\build.py .\BuildLogs\PortableSite .\Release\2.0.2\Downloads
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

Include every file needed by dynamic references, such as workshop cutouts and audio. Leave marketing screenshots, trailers and other website files outside the staging tree. The packager embeds all files under both directories. It checks the HTML and CSS references and warns if the input still labels itself as the solo demo. Use the finished 2.0 campaign for a release. The build does not upgrade an older game. Keep scripts in external local files and use simple ASCII URL paths.

The packager reads the Barlow and Three.js licenses from the staged assets/OFL.txt and play/THREE-LICENSE.txt. If omitted, it uses their copies in the repository's docs tree. It also extracts Microsoft’s license and notices from the pinned SDK.

### Requirements on the build machine

- Python 3.12 or newer with Pillow, Windows curl.exe, Visual Studio 2022 C++ x64 Build Tools and a current Windows 10 or 11 SDK. The Windows build uses MSVC, the static C runtime and the static Microsoft WebView2 loader.
- Local x86-64 WSL Ubuntu with GCC, binutils, dpkg-deb, pkg-config, GTK 3 runtime libraries, GLib, Cairo and HarfBuzz development files. The build here used Ubuntu 26.04. Pass --wsl followed by a distribution name if it differs from Ubuntu.
- Initial HTTPS access to the official NuGet and Ubuntu package archives. [SDK.sha256](SDK.sha256) lists every downloaded package and digest. After the first build the verified cache supports offline repacking. The script extracts SDK files into Tools/DesktopV2 and runs without package installation or elevated access. It does not use WSLg or start a server.

The script regenerates the payload and both executables on each run. It keeps private inputs, source-generated headers and intermediates under Tools/DesktopV2. It writes inspection reports and copies extracted from the archives to BuildLogs/DesktopV2/archive check. Run one build at a time in a checkout. Only verified archives go to the requested destination. Existing same-name downloads there are replaced.

| Download | Entry point | Runtime |
| --- | --- | --- |
| Sunskim-2.0.2-Linux-x86_64.tar.gz | ./Sunskim | GTK 3 and WebKitGTK 4.1 or an updated 4.0 |
| Sunskim-2.0.2-Windows-x64.zip | Sunskim.exe | Microsoft Edge WebView2 Evergreen |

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

With the 2.0.0 asset set, the Windows WebView2 and Linux WebKitGTK 2.52.6 probes each entered a shift, collected and delivered dust, opened the garage, marked a survey route and reloaded the save. The recovered balances matched the initial deliveries of 327 and 330 credits respectively. Repeating the route with 2.0.1 recovered 326 credits on Windows and 342 on Linux. On 2.0.2, Windows recovered 329 credits and Linux recovered 332. The Linux tests used an isolated Ubuntu 26.04 environment, Xvfb and llvmpipe.

These tests do not establish support for every GPU, audio driver, input device or display server. On a new machine, check mouse capture, full screen, resizing and resumption after closing. Try exporting and importing a save through the native file dialogs and cancelling a second export. Verify that project links open separately from the game.
