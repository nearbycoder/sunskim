# SUNSKIM for browsers and portable apps

**[Play the full campaign](https://nearbycoder.github.io/sunskim/play/)** · [Explore the garage](https://nearbycoder.github.io/sunskim/#garage) · [Field guide](https://nearbycoder.github.io/sunskim/guide/) · [Downloads](https://nearbycoder.github.io/sunskim/#download)

This edition runs on WebGL 2 and Three.js. It shares the Unreal campaign's 72 blueprints, 2,304 tuning ranks, 72 sun cores, freight upgrades, 12 finishes and six survey circuits. The web terrain has 18,368,263 dusty cells across six charts. The art pack includes the original Bloodshot courier animation, suit, tools, fleet, outpost and belts.

## First shift

Choose **Start shift**. Move with WASD and hold the left mouse button or Z on rose dust. Right-click or press T to keep sweeping. Click for mouse capture or drag to look. Press Esc to release the pointer and P to pause.

Your tank holds 6,200 dust. Press H to shuttle to a relay, E to launch the courier, then H to go back. You can deliver a partial load. Use Q to preview a workshop plan and R for equipment and paint. Fit evenly, Wide passes, Long hauls and Scouting each show which ranks are included and the total cost. Auto-fit spends credits on the lowest tracks as ranks become available. Place a conveyor with G, then unload at its hopper with E. A moving load pays when it reaches a relay. Remote shipping opens at 97% restoration.

Scan with F or open the map with M. Empty your tank before travelling. Mark a survey circuit on the map with T, the Xbox Y button or the route button. Cross the gold arch to start. The remaining gates light up in order. A return through the starting arch completes the lap.

On a standard Xbox controller, move with the left stick, aim with the right and hold RT or tap LT to sweep. B calls the shuttle, X ships the load and Y opens the workshop. On touch, tap the brush, move with the pad and swipe the other side to look. See **How to play** for device-specific controls.

## Saves and offline play

- On the website, wait for **Offline ready** on the title screen. The service worker verifies the game, fonts, images, meshes and audio before promoting the cache. Open the installed icon once while online. iPhone and iPad users can install from Safari with Share → Add to Home Screen. Site storage may be evicted.
- The game autosaves roughly every 12 seconds of play and on important events. The save journal stores 330 compressed bands and a manifest. Changed bands can be written individually. The IndexedDB and local storage paths retain a previous generation for recovery. The old demo's slot stays separate.
- To switch devices, choose **Campaign saves → Export campaign**. Import the `.sunskim` file in a browser or portable edition. The game checks the file size, terrain, equipment, freight, crew and credit totals before replacing the current campaign. Keep a separate backup. Personal settings and best lap times are local.
- The browser version and portable apps can exchange campaign files. The Windows Unreal build uses a different terrain mask and a separate save format. A backup from one engine cannot be loaded into the other.

## Browser co-op

Use current WebRTC-capable browsers on a trusted local network. The host chooses **Play co-op → Host this campaign** and privately sends an invitation to one guest. That player uses **Join a crew**, pastes the invitation and chooses **Create reply**. Send the reply back to the host, who selects **Connect with reply**. Use a fresh invitation for each player, up to 16 including the host. Codes can contain local network addresses.

Keep the host tab visible. The host owns the shift and validates orders. Guests retain their solo campaigns. This direct connection has no account server, STUN or TURN relay. Networks that isolate wireless clients may block it. Browser co-op is available on the official site and loopback during development. Portable apps play solo. Windows Unreal has its own LAN sessions.

## Build and verify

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

The build writes [game.js](../docs/play/game.js), the [service worker](../docs/play/sw.js), the [equipment data](../docs/equipment.js), the optional [3D showroom](../docs/showroom.js) and both [field guide](guide) scripts. It copies the Three.js license and disables fixture controls in the release game. Serve the [docs](../docs) directory from a static HTTPS origin or localhost. Direct file URLs can block asset requests and service workers.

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

The [mouse test](test/mouse-route.js) measures look angles and travel using campaign exports. It checks that releasing the left button stops sweeping and that a right click toggles continuous sweep. With the disposable grade 60 save from `bun Web/test/late-game.mjs` it also cycles all 14 loadouts. These synthetic events test drag look without requiring the operating system to grant pointer lock.

~~~sh
python Web/test/offline-play.py /path/to/chrome-headless-shell --docs docs --controller --size 390 844 --transient
python Web/test/offline-play.py /path/to/chrome-headless-shell --docs docs --inputs --mouse --transfer BuildLogs/FleetTest.sunskim
~~~

For the [three-engine comparison](../QA/Evidence/BrowserOffline.csv), save each command's output as `BuildLogs/V210<engine><case>.run.txt`. Use `Chrome`, `Gecko` and `Gtk` for the engines. Use the corresponding options below. The controller run uses the default 800 × 450 viewport. The update requires a mirror of the old site and the mouse test uses the grade 60 save.

| Case | Options |
| --- | --- |
| Update | `--transient --inputs --mouse --plans --previous /path/to/2.0.2` |
| Pad | `--controller` |
| Late | `--inputs --mouse --transfer BuildLogs/FleetTest.sunskim` |

Run `python QA/Evidence/collect.py --supplement-only --offline-suite V210` to check all nine reports and write the table. This comparison expects the 2.0.2 and 2.1.0 worker identifiers.

With `--plans`, the offline test makes a full first delivery, reloads the save and checks each plan at 11 viewport sizes. It fits Wide passes, then checks the exported balance and ranks. Add `--previous /path/to/older/site` to test a failed download and successful cache migration. The offline test also verifies cancellation and invalid imports. For a device round trip pass `--transfer example.sunskim --returned updated.sunskim` to [offline-play.py](test/offline-play.py). Use a disposable test save on foot, with an empty tank, no active shipments and fresh dust to the right. The harness loads that file, sweeps another strip and writes the return file to a new path.

For a completed campaign, use the same transfer command with an empty tank and no active shipments. The test reopens the journal offline, verifies the final workshop and core markers at all 72 worksites, travels to another sector and exports the result. See the [Android transfer results](../Platforms/Android/VALIDATION.md). To reproduce the two late checkpoints separately, run `bun Web/test/endgame.mjs Recheck` from the repository root. The pilot writes new files in `BuildLogs/Recheck` and leaves existing saves untouched.

The [radar pilot](test/radar-route.js) steers using the mint ring on the visible scanner in the minified, offline release. It holds W and drags the mouse to sweep. It reads the cargo panel, follows the shuttle prompt, visits the garage and uses the map to reach fresh ground. It checks exported campaign summaries at each blueprint, then reloads offline every twelve blueprints. The parent page handles every test action. The game receives no test hooks.

~~~sh
python Web/test/radar.py /path/to/chrome-headless-shell BuildLogs/RadarFirst.json --case first
python Web/test/radar.py /path/to/chrome-headless-shell BuildLogs/RadarCampaign.json --case campaign
~~~

Run from the repository root. The `first` case checks one relay delivery, three ranks, a map trip and a reload. The `campaign` case runs at normal speed through all 72 blueprints. Allow at least 8 h 24 min for it. The `late`, `remote` and `finale` options accept the same generated saves as the other rendered tests. Use `--docs /path/to/site` to exercise an exact download of the production files.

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

[The frame pacing test](test/frame-pacing.py) takes the minified game and the grade 60 fixture through all 14 tools and vehicles. It records animation callback intervals, collected dust, graphics backend, viewport and buffer size at the end of each pass. The readings exclude startup and file import. They do not measure display latency. Use a new output path under `BuildLogs`. Add `--sample-gpu` to sample overall GPU use with NVIDIA's command-line utility.

~~~sh
python Web/test/frame-pacing.py /path/to/chrome-headless-shell --docs docs --output BuildLogs/Frames.json
python Web/test/frame-pacing.py /path/to/chrome-headless-shell --controls pad --viewport 1920x1080 --output BuildLogs/PadFrames.json
python Web/test/frame-pacing.py /path/to/chrome-headless-shell --controls touch --viewport 390x844 --output BuildLogs/TouchFrames.json
python Web/test/frame-pacing.py /path/to/chrome-headless-shell --controls touch --viewport 844x390 --output BuildLogs/WideFrames.json
~~~

The default is `--controls keys`. The pad test uses ordinary clicks and keys for setup and equipment selection, then steers, jumps and sweeps with a virtual pad during each pass. The touch test attaches the [contact helper](test/touch-pointer.js) only to the temporary game frame. It checks three simultaneous contacts while moving, aiming and jumping. Neither test requires a connected device.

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
