# SUNSKIM for browsers and portable apps

**[Play the full campaign](https://nearbycoder.github.io/sunskim/play/)** · [Explore the garage](https://nearbycoder.github.io/sunskim/#garage) · [Field guide](https://nearbycoder.github.io/sunskim/guide/) · [Downloads](https://nearbycoder.github.io/sunskim/#download)

This edition runs on WebGL 2 and Three.js. It shares the Unreal campaign's 72 blueprints, 2,304 tuning ranks, 72 sun cores, freight upgrades, 12 finishes and six survey circuits. The web terrain has 18,368,263 dusty cells across six charts. The art pack includes the original Bloodshot courier animation, suit, tools, fleet, outpost and belts.

## First shift

Choose **Start shift**. Move with WASD and hold the left mouse button or Z on rose dust. Right-click or press T to keep sweeping. Click for mouse capture or drag to look. Press Esc to release the pointer and P to pause.

Your tank holds 6,200 dust. Press H to shuttle to a relay, E to launch the courier, then H to go back. You can deliver a partial load. Use Q to preview a workshop plan and R for equipment and paint. Fit evenly, Wide passes, Long hauls and Scouting each show which ranks are included and the total cost. Auto-fit spends credits on the lowest tracks as ranks become available. Place a conveyor with G, then unload at its hopper with E. A moving load pays when it reaches a relay. Remote shipping opens at 97% restoration.

Scan with F or open the map with M. Follow the mint ring for fresh dust. It checks nearby obstacles and adjusts for your vehicle’s width. Empty your tank before travelling. Mark a survey circuit on the map with T, the Xbox Y button or the route button. Cross the gold arch to start. The remaining gates light up in order. A return through the starting arch completes the lap.

On a standard Xbox controller, move with the left stick, aim with the right and hold RT or tap LT to sweep. B calls the shuttle, X ships the load and Y opens the workshop. On touch, tap the brush, move with the pad and swipe the other side to look. See **How to play** for device-specific controls.

### Try the stick settings

Open [Controls](https://nearbycoder.github.io/sunskim/#controls) and choose **Test your controller**. Press a pad button to connect. The white ring shows the input and the mint dot shows the response. Try Soft, Fine and Linear while turning the right stick. **Check drift** records the largest movement during a three-second rest. Apply the suggested dead zone in the game’s **Settings**. The page stops reading the pad on blur or close. The test also supports a drag on each dial and keyboard arrows.

With no gamepad, the brush toggles continuous sweeping on touch. Flip the move pad to the right in **Settings** if you prefer to aim with your left thumb. **Pad position** keeps it fixed or lets it follow your first touch. The scanner stays on the pad side when you switch hands or rotate your device.

## Saves and offline play

- See [phone setup](https://nearbycoder.github.io/sunskim/#install) for the game link, QR code and install steps. On the website, wait for **Offline ready** on the title screen. The service worker verifies the game, fonts, images, meshes and audio before promoting the cache. Open the installed icon once while online. iPhone and iPad users can install from Safari with Share → Add to Home Screen. Site storage may be evicted.
- The game autosaves roughly every 12 seconds of play and on important events. The save journal stores 330 compressed bands and a manifest. Changed bands can be written individually. The IndexedDB and local storage paths retain a previous generation for recovery. The old demo's slot stays separate.
- To switch devices, choose **Campaign saves → Export campaign**. Import the `.sunskim` file in a browser or portable edition. The game checks the file size, terrain, equipment, freight, crew and credit totals before replacing the current campaign. Wait for **Campaign imported** before closing the game. Starting over also waits for storage before showing **New shift started**. If storage is unavailable, keep a separate export. Personal settings and best lap times are local.
- The browser version and portable apps can exchange campaign files. The Windows Unreal build uses a different terrain mask and a separate save format. A backup from one engine cannot be loaded into the other.

## Browser co-op

Use current WebRTC-capable browsers on a trusted local network. The host chooses **Play co-op → Host this campaign** and privately sends an invitation to one guest. That player uses **Join a crew**, pastes the invitation and chooses **Create reply**. Send the reply back to the host, who selects **Connect with reply**. Use a fresh invitation for each player, up to 16 including the host. Codes can contain local network addresses.

Keep the host tab visible. The host owns the shift and validates orders. Guests retain their solo campaigns. This direct connection has no account server, STUN or TURN relay. Networks that isolate wireless clients may block it. Browser co-op is available on the official site and loopback during development. Portable apps play solo. Windows Unreal has its own LAN sessions.

## Build and verify

Run `python Web/test/field-guide.py /path/to/chrome-headless-shell --touch-layout` to check the [touch HUD](test/touch-layout.html). The test loads the game’s HTML, fonts and styles with scripts disabled inside the game frame. It shows the scanner, jet meter, late-game shipment button, a large balance and active prompts together. It checks button hits, bounds and spacing at 36 screen sizes in both orientations, with both control layouts and selected camera cutouts. Use `--engine webkitgtk` without an executable or `--engine firefox /path/to/firefox` on a private Linux display for the other engines. Pass `--docs` to test a downloaded site.

Install Bun 1.4+ and run from the repository root.

~~~sh
cd Web
bun install --frozen-lockfile
bun test
bun run build
cd ..
bun Web/offline.mjs --check
bun Campaign/generate.mjs --check
bun Campaign/paint.mjs --check
bun Campaign/circuits.mjs --check
~~~

The build writes [game.js](../docs/play/game.js), the [service worker](../docs/play/sw.js), the [equipment data](../docs/equipment.js), the optional [3D showroom](../docs/showroom.js), the [controller check](controller.js) and both [field guide](guide) scripts. It copies the Three.js license and disables fixture controls in the release game. Serve the [docs](../docs) directory from a static HTTPS origin or localhost. Direct file URLs can block asset requests and service workers.

The gameplay driver exercises the actual movement, navigation, cargo and save code. Run this after creating `BuildLogs`. Pass a different seed or replace `mixed` with `boots`, `wheels` or `freight`. Add `--realtime` at the end for a wall-clock run with journal saves.

~~~sh
bun Web/simulation/drive.mjs 72 22 BuildLogs/mixed-22.json mixed
~~~

The [crew pilot](simulation/team.mjs) tests the fastest steady route with 2 to 16 pilots sharing one host. It spreads them across worksites, rotates through unlocked gear, tries to send a loaded tank remotely at every grade and restores a copy of the host save every six grades. Guests use individual controls on the same simulation. There is no renderer or network delay. The WebRTC tests below check actual connections separately.

~~~sh
bun Web/simulation/team.mjs 2 Pair
bun Web/simulation/team.mjs 4 Quartet
bun Web/simulation/team.mjs 8 Eight
bun Web/simulation/team.mjs 16 Sixteen
python QA/Evidence/collect.py --supplement-only --teams BuildLogs/Pair.json BuildLogs/Quartet.json BuildLogs/Eight.json BuildLogs/Sixteen.json
~~~

Use unique report names. For a wall-clock replay, run `bun Web/simulation/team.mjs 16 SixteenLive --realtime` and append `BuildLogs/SixteenLive.json` to the four inputs above. The pilot waits after each 100 ms of simulated play. Each interval includes six movement and sweeping steps.

For an actual data channel test, the [three-player pilot](test/crew-shift.fixture.js) uses the same WebRTC guest and host code as the game. Each guest follows its own scanner and sends orders over the channel. This fixture runs separate game states in the same disposable Headless Shell without graphics. The first and grade 60 routes disconnect and rejoin a loaded pilot. The two late routes check the 97% threshold and shared finale. Run from the repository root with the test saves from `bun Web/test/late-game.mjs` and `bun Web/test/endgame.mjs`. Use fresh report paths.

~~~sh
python Web/test/crew-shift.py /path/to/chrome-headless-shell BuildLogs/PeerStart.json --case first
python Web/test/crew-shift.py /path/to/chrome-headless-shell BuildLogs/PeerFleet.json --case late
python Web/test/crew-shift.py /path/to/chrome-headless-shell BuildLogs/PeerRemote.json --case remote
python Web/test/crew-shift.py /path/to/chrome-headless-shell BuildLogs/PeerFinish.json --case finale
python QA/Evidence/collect.py --supplement-only --peer-sessions BuildLogs/PeerStart.json BuildLogs/PeerFleet.json BuildLogs/PeerRemote.json BuildLogs/PeerFinish.json
~~~

For a fresh campaign at normal speed, run `python Web/test/crew-shift.py /path/to/chrome-headless-shell BuildLogs/PeerCampaign.json --case campaign` and append that report to the four collector inputs. Allow at least 8 h 24 min. This test checks each grade, compares replicas at six-grade intervals, validates the host’s save after a sync, and tests leave and rejoin at grades 24 and 48. Private session codes stay inside the fixture. To check reports from an older checkout, pass its root as `--peer-source` to the collector. The scripts, lockfile and source files must match the recorded hashes.

The following optional checks use Python 3.12 and a standalone Chrome Headless Shell executable. Each check creates a disposable profile. The offline test boots the minified release, installs the service worker and cuts off access to the game origin during reload.

~~~sh
python Web/test/loopback.py /path/to/chrome-headless-shell --case all
python Web/test/offline-play.py /path/to/chrome-headless-shell --docs docs --transient --inputs --plans
python Web/test/endurance.py /path/to/chrome-headless-shell BuildLogs/quick.json --fast
~~~

On Linux, the same test can use Firefox or WebKitGTK 4.1 on a private X display. Both need WebGL 2. Install GTK 3, Xvfb, a D-Bus session and graphics drivers such as Mesa. The [launcher](test/linux-shell.py) gives each run its own temporary profile. WebKitGTK uses the installed library. Firefox needs the path to its executable. The browser game offers co-op only if WebRTC is available.

~~~sh
xvfb-run -a dbus-run-session -- python3 Web/test/offline-play.py --engine firefox /path/to/firefox --docs docs --transient --inputs --mouse --plans
xvfb-run -a dbus-run-session -- python3 Web/test/offline-play.py --engine webkitgtk --docs docs --transient --inputs --mouse --plans
~~~

To test a version change, add `--previous path/to/older/docs` to the offline command. Use a previous release with a different game bundle and worker. The fixture makes a delivery, interrupts the update with a damaged file, verifies recovery and installs the intact release. It closes the old game, takes the server offline and continues from the saved balance.

With `--transient`, the test interrupts one model download with an HTTP 503 and requires one retry. With `--inputs`, it checks menu targets through input changes at 11 viewport sizes and opens the Xbox help screen while testing overlapping inputs.

The [controller route](test/pad-route.js) uses a synthetic standard gamepad as the only input. It discovers the D-pad paths by observing which control gains focus, makes a conveyor shipment and a relay delivery, then buys a workshop plan. After a reload with the origin offline it visits each worksite button, starts a survey and continues sweeping. Use `--size WIDTH HEIGHT` to change the game viewport.

The [mouse test](test/mouse-route.js) measures look angles and travel using campaign exports. It checks that releasing the left button stops sweeping and that a right click toggles continuous sweep. With the disposable grade 60 save from `bun Web/test/late-game.mjs` it also cycles all 14 loadouts. The test also resumes during a queued frame and checks the next drag, swipe and jump. These synthetic events test drag look without requiring the operating system to grant pointer lock.

~~~sh
python Web/test/offline-play.py /path/to/chrome-headless-shell --docs docs --controller --size 390 844 --transient
python Web/test/offline-play.py /path/to/chrome-headless-shell --docs docs --inputs --mouse --transfer BuildLogs/FleetTest.sunskim
~~~

For the [three-engine comparison](../QA/Evidence/BrowserOffline213.csv), save each command's output as `BuildLogs/V213Check<engine><case>.run.txt`. Use `Chrome`, `Gecko` and `Gtk` for the engines. Use the corresponding options below. The controller run uses the default 800 × 450 viewport. The update requires a mirror of the old site and the mouse test uses the grade 60 save.

| Case | Options |
| --- | --- |
| Update | `--transient --inputs --mouse --plans --previous /path/to/2.1.2` |
| Pad | `--controller` |
| Late | `--replacement --inputs --mouse --transfer BuildLogs/FleetTest.sunskim` |

Run `python QA/Evidence/collect.py --supplement-only --offline-suite V213Check --offline-version 2.1.3` to check all nine reports and write the table. This comparison expects the 2.1.2 and 2.1.3 worker identifiers.

With `--plans`, the offline test makes a full first delivery, reloads the save and checks each plan at 11 viewport sizes. It fits Wide passes, then checks the exported balance and ranks. Add `--previous /path/to/older/site` to test a failed download and successful cache migration. The offline test also verifies cancellation and invalid imports. Use `--replacement` to test an immediate reload after starting over and after importing. A second IndexedDB connection holds each write for at least 300 ms while the test tries Back and a second confirmation. It compares every terrain band and the exported balances after the reload. For a device round trip pass `--transfer example.sunskim --returned updated.sunskim` to [offline-play.py](test/offline-play.py). Use a disposable test save on foot, with room for more than 100 dust, no active shipments and fresh dust to the right. The harness loads that file, sweeps another strip and writes the return file to a new path.

For a completed campaign, use the same transfer command with an empty tank and no active shipments. The test reopens the journal offline, verifies the final workshop and core markers at all 72 worksites, travels to another sector and exports the result. See the [Android transfer results](../Platforms/Android/VALIDATION.md). To reproduce the two late checkpoints separately, run `bun Web/test/endgame.mjs Recheck` from the repository root. The pilot writes new files in `BuildLogs/Recheck` and leaves existing saves untouched.

Run `bun Web/simulation/scanner.mjs --check` from the repository root to reproduce the [scanner comparison](../QA/Evidence/ScannerRoutes.csv). It uses three input styles and three fixed seeds with the old and new guidance. It stops a run when a single blueprint takes more than 1,250 simulated seconds. The [navigation tests](test/navigation.test.js) cover walking and six vehicles at every worksite, plus new obstacles and the last dusty tile.

The [radar pilot](test/radar-route.js) steers using the mint ring on the visible scanner in the minified, offline release. It holds W and drags the mouse to sweep. It reads the cargo panel, follows the shuttle prompt, visits the garage and uses the map to reach fresh ground. It checks exported campaign summaries at each blueprint, then reloads offline every twelve blueprints. The parent page handles every test action. The game receives no test hooks.

~~~sh
python Web/test/radar.py /path/to/chrome-headless-shell BuildLogs/RadarFirst.json --case first
python Web/test/radar.py /path/to/chrome-headless-shell BuildLogs/RadarCampaign.json --case campaign
python Web/test/radar.py /path/to/chrome-headless-shell BuildLogs/ControllerCampaign.json --controller --case campaign
python Web/test/radar.py /path/to/chrome-headless-shell BuildLogs/TouchHUD.json --touch --case campaign
python QA/Evidence/collect.py --supplement-only --play-site docs --radar BuildLogs/RadarCampaign.json --controller BuildLogs/ControllerCampaign.json --touch-hud BuildLogs/TouchHUD.json
~~~

Run from the repository root. The `first` case checks one relay delivery, three ranks, a map trip and a reload. The `campaign` case runs at normal speed through all 72 blueprints. Allow at least 8 h 24 min for it. The `late`, `remote` and `finale` options accept the same generated saves as the other rendered tests. Use `--docs /path/to/site` to exercise an exact download of the production files.

The [controller-only pilot](test/pad-campaign.js) follows the scanner using the two sticks. It operates menus with D-pad and A, opens the journal through Menu, and checks for Xbox prompts. The [touch-only pilot](test/touch-campaign.js) alternates a floating left pad in portrait with a fixed right pad in landscape. It simulates touch contacts on visible targets and reloads in the other orientation every twelve grades. Both routes place a conveyor before their first full tank. The touch test checks that the rocket stays hidden before 97%. The keyboard and controller pilots try the locked shortcut.

To measure callback timing during a whole shift, run the [keyboard pilot](test/radar-route.js) with `--timing`. It uses a 1920 × 1080 game viewport, **Display** frame limit and **Auto** resolution. Use `--case first` for a short check. The evidence collector expects a complete campaign and the release test machine’s graphics configuration.

~~~sh
python Web/test/radar.py /path/to/chrome-headless-shell BuildLogs/DisplayCampaign.json --timing --case campaign
python QA/Evidence/collect.py --supplement-only --play-site docs --radar BuildLogs/DisplayCampaign.json
~~~

The [observer](test/frame-shift.js) counts animation callbacks on the surrounding page, which stays open across game reloads. It starts at the first sweep and stops when the pilot sees the finale. It excludes the initial load and the last export and reload. The report separates sweeping, deliveries, menus and offline reloads. A gap crossing a menu boundary counts toward a menu. A gap between sweeping and shipping counts toward delivery. A delayed paint can finish after another action has begun, so the labels describe what the pilot was doing when it observed a gap. Buffer widths show when automatic resolution scaled the world. These intervals measure browser scheduling. They cannot establish how many distinct images reached a physical display or how quickly a controller responded.

[The rendered campaign test](test/live.py) drives the real game at 960 × 540 with the 30 fps setting. It polls a simulated Xbox controller, uses keyboard events and presses visible menu buttons. The harness reads game state to steer and check outcomes. It never edits the campaign or advances time. Its private test bundle is compiled from the release sources with read access for assertions. Use `--case first` for just the first delivery and workshop visit or `--case campaign` for the full wall-clock run. Both require a fresh report path. The optional `remote` and `finale` cases require the ordinary playthrough checkpoints from `bun Web/test/endgame.mjs`.

~~~sh
python Web/test/live.py /path/to/chrome-headless-shell BuildLogs/Rendered.json --case campaign
~~~

The [touch pilot](test/handset.fixture.js) plays in a 390 × 844 portrait or 844 × 390 landscape viewport. It steers with the movement pad, swipes to aim and presses the jump control, sometimes at the same time. It uses the workshop buttons for every purchase, rotating through the four plans. It records the price and balance of every order and verifies the final state after reloading. Add `--mirror` for a fixed pad on the right.

~~~sh
python Web/test/live.py /path/to/chrome-headless-shell BuildLogs/TouchFirst.json --case first --touch landscape --mirror
python Web/test/live.py /path/to/chrome-headless-shell BuildLogs/Touch.json --case campaign --touch portrait
python QA/Evidence/collect.py --supplement-only --handset BuildLogs/Touch.json
~~~

The shorter `late` test uses the grade 60 fixture from `bun Web/test/late-game.mjs`. The `remote` and `finale` tests use the two endgame checkpoints above. To reproduce [the 16 short checks](../QA/Evidence/TouchCases.csv), run all four cases in each orientation with and without `--mirror`. Pass the 16 resulting JSON paths to `python QA/Evidence/collect.py --supplement-only --touch-cases`.

The [test contacts](test/touch-pointer.js) begin on visible targets. The harness scrolls menu items into view and emulates pointer capture for synthetic contacts. These tests run on desktop WebGL and do not measure a phone’s frame rate, physical touch latency or how the controls feel in the hand.

[The IndexedDB endurance test](test/endurance.py) runs the same freight pilot with a real browser database. It reopens the database during conveyor shipments, checks exported saves every six grades and fully reloads the page after completion. Omit `--fast` for a wall-clock run of about 9½ hours. Supply a new filename each time. This fixture exercises the simulation and persistence without rendering frames.

### Field guide

[Plan a shift](https://nearbycoder.github.io/sunskim/guide/?grade=0#plan) estimates which upgrades you could reach in 10, 20, 30 or 60 minutes. Start at a grade or read a save to count only the remaining part of your current grade. The timeline includes the 97% shipping unlock separately and stops at the orbital sweep.

The compiler reads 12 [browser routes](../QA/Evidence/BrowserGrades.csv) and three [Unreal routes](../QA/Evidence/WorkshopUnrealGrades.csv). Keep those two tables with the source when building the site. The [planner](guide/shift-plan.js) subtracts the starting time from each route, interpolating within a partially cleared grade, then takes the median time to each event. The numbers include time spent delivering and moving in the simulations. They do not predict individual play speed. Changing a time or grade never changes the game.

Open the [guide](https://nearbycoder.github.io/sunskim/guide/) or link directly to a grade, for example [Aurora at grade 60](https://nearbycoder.github.io/sunskim/guide/?grade=60). The planner uses the campaign's tuning rules. Fit evenly follows the game's auto-fit order. The other priorities are suggestions. Previewing a different grade assumes all ranks earned at the start of that grade have been fitted.

**Next solo pass** estimates time on fresh dust with the selected equipment and tuning held constant. It counts the tank stops needed before the next milestone. The last load can stay in your tank. Travel, turning, unloading and time over bare glass take longer. The preview uses the browser moon unless you open a save, in which case the guide uses that edition's terrain size. At grade 71 it switches from the remote shipping threshold to the orbital array as soon as remote shipping unlocks.

When a save includes cargo, **Workshop budget** compares current credits with a relay sale. The relay pays for the pilot's tank and any recovered crew cargo. From 97% onward the guide also quotes a remote shipment for the tank alone. Cargo still on conveyors earns credits on arrival and stays out of both quotes.

Choose **Map a save** in [Worksites](https://nearbycoder.github.io/sunskim/guide/#survey). Each sector has a 440 × 440 map. Pink marks remaining dust, blue marks the glass you have swept and dark patches mark permanent obstacles. A gold diamond means that the worksite still has a sun core. Use the arrow keys, choose a numbered area or select its name. Each pixel summarizes a 4 × 4 block of cells. The counts use the full resolution of each edition’s terrain.

A short-lived worker reads the selected file in memory, returns a summary and six small maps, then exits. The page preloads the same artwork for every visitor. The worker contains the fixed Unreal terrain mask and needs no network requests for a particular save. **Clear preview** removes the maps and campaign details. The guide never opens a player profile or writes to a save. Browser and portable files use the game's save inspector. For Windows Unreal saves, the reader checks the format, CRC, bounded terrain data, ranks and cargo before counting cleaned cells per worksite. The guide cannot convert saves between engines.

Recheck the Windows worksite counts and playable terrain with the editor build below from PowerShell. Use a new label for each test and keep `BuildLogs` and `QA` out of the published site. The file at `BuildLogs/FleetTest.sunskim` is a generated late-game fixture. Generate it once for both the guide and timing tests.

~~~powershell
.\Build.ps1 -Mode Editor
.\Verify.ps1 -Option SolarJourney -Label V210MapSurvey -Extra "-ExportSurvey -NullRHI"
bun Web/guide/survey.mjs BuildLogs/V210MapSurvey.log --check
bun Web/guide/native-surface.mjs V210MapSurvey --check
bun Web/test/late-game.mjs
bun Web/test/endgame.mjs
python Web/test/field-guide.py C:\path\to\chrome-headless-shell.exe --docs docs --native-run V210MapSurvey
~~~

The survey run writes a completed test slot under `QA`. The [terrain extractor](guide/native-surface.mjs) checks its CRC and the playable mask against the packaged Unreal crew finale. Only the compressed terrain mask goes into the guide. To regenerate the counts, omit `--check` from the survey command. To regenerate the mask, use `bun Web/guide/native-surface.mjs V210MapSurvey --write`. If the terrain changes, verify the new mask against the packaged finale before updating the fingerprint.

Run `python Web/guide/art.py` to render the five guide cutouts using the original models. Rebuild just the planner with `bun Web/guide/build.mjs`. The full web build runs it too. The [guide test](test/field-guide.html) exercises both save formats, damaged files, all blueprints, search, tuning, crew cargo and the two late milestones at 11 layout widths in a temporary profile. For both formats it checks all 72 map selections, touch targets, keyboard navigation and clearing.

The same fixtures work on Linux using the private display described above. If Bun runs outside the test environment, run `bun Web/test/guide-cargo.mjs > BuildLogs/GuideCargo.sunskim` in a shell with binary redirection and add `--cached-cargo` to the commands below.

~~~sh
xvfb-run -a dbus-run-session -- python3 Web/test/field-guide.py --engine firefox /path/to/firefox --docs docs --native-run V210MapSurvey
xvfb-run -a dbus-run-session -- python3 Web/test/field-guide.py --engine webkitgtk --docs docs --native-run V210MapSurvey
~~~

### Controller check, cameras and frame timing

The [controller check](test/controller-check.html) exercises keyboard navigation and all 16 actions under the three control tabs. It supplies a virtual standard pad, dual touch contacts, keyboard arrows and a blocked Gamepad API. It checks input thresholds, rest measurements, disconnects and focus. At 14 screen sizes it also checks 70 controller targets and 154 link locations. Each link must be reachable on screen, including Play, the six game packages, both Xcode project links and the two checksum files. The same fixture supports the Linux engines above. The optional `--simulate-focus` exercises the focus guard on a private display where a browser prompt prevents the test tab from receiving focus.

~~~sh
python Web/test/field-guide.py /path/to/chrome-headless-shell --docs docs --controller-check
python Web/test/loopback.py /path/to/chrome-headless-shell --case camera
~~~

To check the [phone setup link](test/phone-setup.py), install Pillow, NumPy and zxing-cpp (tested with 2.3.0). The test captures the installation section at 12 sizes and decodes the QR code from eight of them. It also checks smaller, rotated, low-contrast and blurred versions. Narrower layouts use the direct link. Use a new output directory or omit `--output` for temporary files.

~~~sh
python Web/test/phone-setup.py /path/to/chrome-headless-shell --docs docs --output BuildLogs/PhoneSetup
~~~

To check the text over the homepage artwork, install the [art dependencies](../Art/requirements.txt). The [contrast test](test/landing-contrast.py) hides the lettering without changing its layout. It checks each visible text box against the pixels behind it, including the hover color for navigation. Use a new output path.

~~~sh
python Web/test/landing-contrast.py /path/to/chrome-headless-shell --docs docs --output BuildLogs/LandingContrast.csv
~~~

The [camera test](test/camera.fixture.js) compares rendered pilot and vehicle pixels with and without nearby scenery. The [terrain check](test/terrain-camera.test.js) runs with the Bun tests and checks the view against ridges at different slopes.

[The frame pacing test](test/frame-pacing.py) takes the minified game and the grade 60 fixture through all 14 tools and vehicles. It records animation callback intervals, collected dust, graphics backend, viewport and buffer size at the end of each pass. The readings exclude startup and file import. They do not measure display latency. Use a new output path under `BuildLogs`. Add `--sample-gpu` to sample overall GPU use with NVIDIA's command-line utility.

~~~sh
python Web/test/frame-pacing.py /path/to/chrome-headless-shell --docs docs --output BuildLogs/Frames.json
python Web/test/frame-pacing.py /path/to/chrome-headless-shell --controls pad --viewport 1920x1080 --output BuildLogs/PadFrames.json
python Web/test/frame-pacing.py /path/to/chrome-headless-shell --controls touch --viewport 390x844 --output BuildLogs/TouchFrames.json
python Web/test/frame-pacing.py /path/to/chrome-headless-shell --controls touch --viewport 844x390 --output BuildLogs/WideFrames.json
python Web/test/frame-pacing.py /path/to/chrome-headless-shell --controls caps --viewport 1280x720 --output BuildLogs/DrawLimits.json
~~~

Use `--controls caps` to exercise all five frame limit options. The fixture compares the frame meter and drawing buffer to changes in the rendered game. The default is `--controls keys`. The pad test uses ordinary clicks and keys for setup and equipment selection, then steers, jumps and sweeps with a virtual pad during each pass. The touch test attaches the [contact helper](test/touch-pointer.js) only to the temporary game frame. It checks three simultaneous contacts while moving, aiming and jumping. Neither test requires a connected device.

[Sweep response](test/frame-input.html) starts a new shift and alternates continuous sweep on and off while moving. Each run tests 24 pairs at the default Display setting, then another 24 at 30 FPS. Eight starts per setting follow a resume immediately. The test checks the Auto label, cargo count, input prompts and a separate simulated loss of focus. It uses a right click while holding W, a virtual LT with the left stick forward, or a second finger on the brush. Menus are set up separately. This measures the delay until the browser callback sees the HUD change. It excludes display scanout and physical input.

~~~sh
python Web/test/frame-pacing.py /path/to/chrome-headless-shell --controls response-keys --viewport 1920x1080 --output BuildLogs/KeyResponse.json
python Web/test/frame-pacing.py /path/to/chrome-headless-shell --controls response-pad --viewport 1920x1080 --output BuildLogs/PadResponse.json
python Web/test/frame-pacing.py /path/to/chrome-headless-shell --controls response-touch --viewport 390x844 --output BuildLogs/TallResponse.json
python Web/test/frame-pacing.py /path/to/chrome-headless-shell --controls response-touch --viewport 844x390 --output BuildLogs/WideResponse.json
python QA/Evidence/collect.py --supplement-only --responses BuildLogs/KeyResponse.json BuildLogs/PadResponse.json BuildLogs/TallResponse.json BuildLogs/WideResponse.json
~~~

Use `--docs` to supply a copy of the downloaded site for each run. The collector checks the bundle, fixture and touch helper hashes and the recorded GPU before writing [SweepResponse.csv](../QA/Evidence/SweepResponse.csv).

### Graphics startup and map navigation

After preparing the grade 60 save, run the [graphics probes](test/frame-graphics.html) in fresh Chrome Headless Shell profiles. Supply a separate directory for each version with `--docs`. The first example compares the original and improved game in portrait. Repeat in reverse order and at 1920 × 1080 to check for drift.

~~~sh
python Web/test/frame-pacing.py /path/to/chrome-headless-shell --controls shaders --viewport 390x844 --docs /path/to/2.1.2 --output BuildLogs/StartOld.json
python Web/test/frame-pacing.py /path/to/chrome-headless-shell --controls shaders --viewport 390x844 --docs docs --output BuildLogs/StartNew.json
python Web/test/frame-pacing.py /path/to/chrome-headless-shell --controls charts --viewport 390x844 --docs /path/to/2.1.2 --output BuildLogs/MapOld.json
python Web/test/frame-pacing.py /path/to/chrome-headless-shell --controls charts --viewport 390x844 --docs docs --output BuildLogs/MapNew.json
~~~

The startup probe records the first animation callback with Play enabled, then counts WebGL program links while visiting worksites, starting a circuit, sweeping and applying paint. The map test times synchronous focus handlers on a fresh moon and the imported campaign. It copies the pixels after timing. Route lines use anti-aliasing, so a repeated route can differ by one level in up to 32 color channels.

To reproduce the [startup](../QA/Evidence/BrowserStartup.csv) and [map](../QA/Evidence/BrowserMap.csv) tables on the test hardware, pass each pair of matching viewports together. The collector compares the two game hashes, driver and save, then checks every base image and worksite marker. It also verifies that the newer build linked no additional programs on this route.

~~~sh
python QA/Evidence/collect.py --supplement-only --graphics BuildLogs/StartOld.json BuildLogs/StartNew.json BuildLogs/MapOld.json BuildLogs/MapNew.json
~~~

### Assets and downloads

Normal builds use the checked-in pack. To regenerate the original assets install the [art requirements](../Art/requirements.txt), Brotli and FFmpeg. Rebuild the three extra sound cues first. The optional `--campaign`, `--portrait` and `--controls` arguments to `assets.py` accept directories of Unreal screenshots.

~~~sh
python Art/Score.py
python Web/assets.py
python Web/catalog.py
bun Web/build.mjs
python Platforms/prepare.py
~~~

[Platforms/prepare.py](../Platforms/prepare.py) copies the files required by the solo game into `BuildLogs/PortableSite`, excluding web installation metadata and marketing assets. Use that directory as input for [Windows and Linux](../Platforms/Desktop/README.md), [Android](../Platforms/Android/README.md) and [Apple](../Platforms/Apple/README.md) packages.

## Publication

The [Pages deployment guide](../Platforms/Pages/README.md) covers both the public site and a fully static mirror. Use `Platforms/Pages/tree.py` to combine the committed website with the current portable downloads and SHA-256 list. Publishing only `HEAD:docs` would remove the current and archived downloads.

Verify the published game, cache manifest and downloads without account cookies using `python Platforms/Pages/verify_public.py BuildLogs/PublishedCheck`. Supply a fresh directory for each run. The service worker checks each content digest, so a partially propagated update may need a reload after the site cache refreshes.
