# SUNSKIM Android validation

Tests use a disposable Android 13 guest with no external network. The launch build and later APKs use the application ID `com.nearbycoder.sunskim`. The launch build was 2.0.0, code 20000. Each edition packages the same 82 gameplay files as the corresponding desktop and Apple downloads.

## Version 2.1.3

Two independent builds of the [signed APK](https://nearbycoder.github.io/sunskim/downloads/2.1.3/Sunskim-2.1.3-Android.apk) produced SHA-256 `cc767c0d5d5d0e3f89e9ff2f296929b86a905f39400b2ea8ae9b94580900a078`. The guest verified both APKs and installed 2.1.3 over 2.1.2. Package Manager reported version code 20103.

### Touch controls and the first upgrades

1. Place a [40.2 m belt](../../QA/Evidence/Android213Quote.webp) on 2.1.2. Load [1,049 dust](../../QA/Evidence/Android213Pending.webp), pause and stop the app. After the update the [tank is empty](../../QA/Evidence/Android213Travelling.webp) and the relay [pays once](../../QA/Evidence/Android213Settled.webp). The first export shows a single trip, a single conveyor and 1,049 credits.
2. On the initial build the [scanner covered two controls](../../QA/Evidence/Android213RadarBefore.webp) at 1024 × 620 and 140 DPI. The [updated layout](../../QA/Evidence/Android213RadarReady.webp) keeps both buttons clear. A virtual controller releases RT and continues walking. The tank stays at 1,032 from the [first](../../QA/Evidence/Android213Pad14.webp) to the [second](../../QA/Evidence/Android213Pad19.webp) sample. A short LT press [starts continuous sweeping](../../QA/Evidence/Android213Pad27.webp). A second press [stops it](../../QA/Evidence/Android213Pad32.webp).
3. Rotate to portrait at 240 DPI and [scan with the pad on the left](../../QA/Evidence/Android213TallRadar.webp). Set the [pad to the right](../../QA/Evidence/Android213TallMirror.webp) and keep it fixed. The next [touch sweep](../../QA/Evidence/Android213TallMirroredRun.webp) raises the load from 3,377 to 3,903. Restore the original settings, rotate and [relaunch](../../QA/Evidence/Android213Cold.webp).
4. Export through Android Files and sweep another 114 dust in the offline browser. [Import the return file](../../QA/Evidence/Android213RestoredWeb.webp) and [relaunch](../../QA/Evidence/Android213ImportCold.webp) with 4,017 aboard. Use a virtual keyboard to shuttle home and [send the load](../../QA/Evidence/Android213Dispatched.webp). The [Long hauls quote](../../QA/Evidence/Android213RankQuote.webp) and [purchase](../../QA/Evidence/Android213Rank.webp) agree. One tank rank and one belt rank cost 3,084 credits, leaving 1,982 and [capacity for 6,510 dust](../../QA/Evidence/Android213Tank.webp).

### Endgame checkpoints

The [pilot saves](../../Web/test/endgame.mjs) supply the first nine hours for these checks. The guest plays only the final steps of each route.

- At [96.98%](../../QA/Evidence/Android213Refused97.webp) the keyboard shortcut leaves all 130,078 dust aboard. At [97.00%](../../QA/Evidence/Android213Cross97.webp) the [keyboard](../../QA/Evidence/Android213Keys97.webp) and [touch](../../QA/Evidence/Android213Touch97.webp) prompts agree. [Shipping 132,874](../../QA/Evidence/Android213Ship97.webp) pays 106,299 credits. A [restart](../../QA/Evidence/Android213RemoteCold.webp) retains 4,774,398 credits.
- At 98.98%, the [workshop](../../QA/Evidence/Android213Workshop99.webp) shows 1,858 dust to the orbital array. Completing the sweep [fits rank 2,304](../../QA/Evidence/Android213Victory.webp). A [restart](../../QA/Evidence/Android213ColdVictory.webp) retains 60,482 dust. The pilot ships that load, visits Foam Pool and Tidal Lock and [collects the last two cores](../../QA/Evidence/Android213Core72.webp).
- Travel to a new sector in the offline browser and export again. On the same isolated Android installation [reset the shift](../../QA/Evidence/Android213NewShiftSeen.webp) and [verify an empty save after relaunch](../../QA/Evidence/Android213NewShiftCold.webp). [Import the browser export](../../QA/Evidence/Android213ReturnSeen.webp) and [restart a final time](../../QA/Evidence/Android213ReturnCold.webp). Night Garden reopens with 5,195,484 credits, 55 conveyors, 18 relays and all ranks and cores.

The [ten records](../../QA/Evidence/Android213.csv) include two pilot saves, six Android exports and two browser exports. The [collector](../../QA/Evidence/collect.py) checks byte hashes, terrain, cargo conservation, rank costs, travel and the final balances. The Android crash log was empty. See the [guest setup](#environment) and [limits](#limits).

## Version 2.1.2

The Android 13 guest verified the [2.1.1](#version-211) and [2.1.2](https://nearbycoder.github.io/sunskim/downloads/2.1.2/Sunskim-2.1.2-Android.apk) APKs before installing the update in place. The new build reported version code 20102 and SHA-256 `e4743206cc97370a5977e73e4ff27ebe0843041ce311c00c7ca002da1021a65f`. Both builds of the new APK produced identical bytes. The crash log was empty at shutdown.

### Moving a load between versions and devices

1. On 2.1.1, place a [29.7 m conveyor](../../QA/Evidence/Android212Quote.webp), hand over [733 dust](../../QA/Evidence/Android212Pending.webp), pause and stop the app before payment. After the update the [moving load](../../QA/Evidence/Android212Travelling.webp) reaches the relay and [pays 733](../../QA/Evidence/Android212Settled.webp). The first exported save holds one trip and one conveyor.
2. Turn on [the scanner](../../QA/Evidence/Android212RadarReady.webp) and switch to a virtual Xbox controller. Release RT and leave it slightly depressed. While walking from [37 m](../../QA/Evidence/Android212Pad14.webp) to [55 m](../../QA/Evidence/Android212Pad19.webp) from a relay, the tank stays at 984. LT [starts continuous sweeping](../../QA/Evidence/Android212Pad27.webp). The next tap stops it. Walking from [100 m](../../QA/Evidence/Android212Pad32.webp) to [126 m](../../QA/Evidence/Android212Pad41.webp) leaves the load at 1,902.
3. Continue sweeping by touch. At 240 DPI in [portrait](../../QA/Evidence/Android212Tall.webp) the tank holds 2,687. Return to landscape and [relaunch](../../QA/Evidence/Android212Cold.webp). Export through Android Files, import in the offline browser and sweep another 102. Android [accepts the return file](../../QA/Evidence/Android212RestoredWeb.webp). A [cold launch](../../QA/Evidence/Android212ImportCold.webp) keeps all 2,789 aboard.
4. A virtual USB keyboard calls the shuttle and [launches the courier](../../QA/Evidence/Android212Dispatched.webp). The [Long hauls quote](../../QA/Evidence/Android212RankQuote.webp) offers one earned tank rank for 1,542, even with enough credits to pay for two. [Fitting the rank](../../QA/Evidence/Android212Rank.webp) leaves 1,980 credits and raises [tank capacity to 6,510](../../QA/Evidence/Android212Tank.webp).

### Final shipments and restoring the moon

The [pilot checkpoints](../../Web/test/endgame.mjs) supply the first nine hours of play. The following checks cover only the last stages on Android.

- Pressing V at [96.98%](../../QA/Evidence/Android212Refused97.webp) leaves the 130,078 dust aboard. At [97.00%](../../QA/Evidence/Android212Cross97.webp) the [keyboard](../../QA/Evidence/Android212Keys97.webp) and [touch](../../QA/Evidence/Android212Touch97.webp) quotes agree. The pilot [sells 132,842 for 106,273](../../QA/Evidence/Android212Ship97.webp), retaining 4,774,372 credits after a [restart](../../QA/Evidence/Android212RemoteCold.webp).
- At 98.98%, the [workshop](../../QA/Evidence/Android212Workshop99.webp) shows 1,858 dust to the orbital array. Sweeping by touch [finishes the moon](../../QA/Evidence/Android212Victory.webp) and fits rank 2,304. A [cold launch](../../QA/Evidence/Android212ColdVictory.webp) retains 60,482 dust. Shipping earns another 48,385. Two cores at Foam Pool and Tidal Lock bring the count to [72](../../QA/Evidence/Android212Core72.webp).
- Export the completed campaign and travel to a different sector in the offline browser. On the disposable Android installation [reset the moon](../../QA/Evidence/Android212NewShiftSeen.webp) and check [the fresh game after a restart](../../QA/Evidence/Android212NewShiftCold.webp). [Import the browser return](../../QA/Evidence/Android212ReturnSeen.webp) and [restart again](../../QA/Evidence/Android212ReturnCold.webp). The last export retains all terrain, ranks, equipment, trips, 55 conveyors, 18 relays and 5,195,484 credits.

The [ten save records](../../QA/Evidence/Android212.csv) include six Android exports, two browser exports and two checkpoints. The [collector](../../QA/Evidence/collect.py) reconciles their contents, SHA-256 values, workshop costs, cargo, core rewards and fees. See the [guest setup](#environment) and [limits](#limits).

## Version 2.1.1

The [signed APK](https://nearbycoder.github.io/sunskim/downloads/2.1.1/Sunskim-2.1.1-Android.apk) has SHA-256 `2e84e5587c9c3751ed68ee6efa020b8eb90f3eb1c1daaf88ccb491e930faaa5f`. Two independent builds matched byte for byte.

The Android 13 guest checked both APK hashes and installed 2.1.1 over 2.1.0. Package Manager reported version code 20101. The crash log had zero entries at shutdown. [Ten save records](../../QA/Evidence/Android211Signed.csv) cover six Android exports, two browser exports and two late-game checkpoints. The [collector](../../QA/Evidence/collect.py) compares the transferred bytes and independently checks the balance, rank prices, core rewards and fees.

### Freight and controls

1. Place a [35.5 m conveyor](../../QA/Evidence/Android211SignedQuote.webp) in 2.1.0. Load 1,034 dust and stop the app [before payment](../../QA/Evidence/Android211SignedUnpaid.webp). After the update the HUD shows [the pending load](../../QA/Evidence/Android211SignedResumed.webp). It [pays once](../../QA/Evidence/Android211SignedPaid.webp) and the exported save shows one trip.
2. Walk with a virtual Xbox controller. Release RT through the lower threshold and leave it partly depressed. The pilot keeps walking from [97 m](../../QA/Evidence/Android211SignedFree14.webp) to [117 m](../../QA/Evidence/Android211SignedFree19.webp) from the relay with 1,774 aboard. Tap LT to [toggle sweeping](../../QA/Evidence/Android211SignedFree27.webp). Tap again to stop. The tank holds 2,825 from [168 m](../../QA/Evidence/Android211SignedFree32.webp) to [197 m](../../QA/Evidence/Android211SignedFree41.webp).
3. Switch to touch, change the density to 240 DPI and rotate to [portrait](../../QA/Evidence/Android211SignedTall.webp). A [cold start](../../QA/Evidence/Android211SignedCold.webp) and export retain 2,825. In the offline browser add 118 dust. Import [the return file](../../QA/Evidence/Android211SignedRestored.webp) on Android and [restart the app](../../QA/Evidence/Android211SignedImportCold.webp). The second load delivers 2,943. The [Long hauls plan](../../QA/Evidence/Android211SignedRank.webp) fits one cargo rank and one belt frame rank for 3,084 credits. The balance is 893 and the [tank holds 6,510](../../QA/Evidence/Android211SignedTank.webp).

### Shipping and recovery

The [late-game saves](../../Web/test/endgame.mjs) come from the browser simulation. The guest plays only the end of each route.

- At [96.98%](../../QA/Evidence/Android211SignedLocked.webp), V leaves the load aboard. At 97.01%, switching from [keyboard](../../QA/Evidence/Android211SignedKeys97.webp) to [touch](../../QA/Evidence/Android211SignedTouch97.webp) changes the shortcut while keeping the quote. Shipping 134,635 [pays 107,708](../../QA/Evidence/Android211SignedShip97.webp). After a [restart](../../QA/Evidence/Android211SignedRemoteCold.webp) the tank is empty and the balance is 4,775,807.
- The [last workshop](../../QA/Evidence/Android211SignedWorkshop99.webp) at 98.98% shows 1,858 dust remaining. A touch sweep triggers [the orbital array](../../QA/Evidence/Android211SignedVictory.webp) and fits rank 2,304. After [relaunch](../../QA/Evidence/Android211SignedColdVictory.webp), the last 60,482 dust sell for 48,385 credits. The cores at Foam Pool and Tidal Lock bring the total to [72](../../QA/Evidence/Android211SignedLastCore.webp).
- Export the completed moon and travel in the browser offline. On the disposable Android installation, [start over](../../QA/Evidence/Android211SignedNewShiftSeen.webp), force-stop the process and [confirm the fresh moon](../../QA/Evidence/Android211SignedNewShiftCold.webp). Import the browser return file. The game shows [the write in progress](../../QA/Evidence/Android211SignedReturnSeen.webp). After another forced stop, [the relaunched app](../../QA/Evidence/Android211SignedReturnCold.webp) has all 72 cores, 2,304 ranks and 5,195,484 credits. A final export matches every terrain band, shipment, rank and core in the import. When playing, wait for the success message before leaving.

## Camera build of 2.1.1

The following tests used the earlier signed APK with SHA-256 `fb8699c322fae78f4247ab268990b7348bfe82666ec04315bc2e84e130a4198c`. The Android 13 guest verified this hash and updated 2.1.0 in place from version code 20100 to 20101. The Android crash log was empty at shutdown. These checks predate the trigger release and save confirmation changes.

### Update with freight on the line

The pilot [placed a conveyor 41.2 m from Relay 1](../../QA/Evidence/Android211Quote.webp) and [loaded 1,215 dust](../../QA/Evidence/Android211Built.webp). We stopped the app while the payment was [still pending](../../QA/Evidence/Android211Unpaid.webp). On the new APK, the [shipment counter](../../QA/Evidence/Android211Saved.webp) and [settings](../../QA/Evidence/Android211Updated.webp) matched the old images pixel for pixel. The settings included a 30 FPS limit, the frame meter, high contrast, a 20% stick dead zone and Fine look response. The [1,215-credit payment](../../QA/Evidence/Android211Paid.webp) arrived once. A [cold launch](../../QA/Evidence/Android211Cold.webp) restored 1,215 credits and an empty tank.

### Camera and display size

| 2.1.0 | 2.1.1 |
| --- | --- |
| ![The panel covers the pilot’s head and shoulders](../../QA/Evidence/Android211OldField.webp) | ![A cutaway in the panel keeps the pilot visible](../../QA/Evidence/Android211Panel.webp) |

Both images use the same browser save at Ribbon Sea. The newer run has the high-contrast HUD and frame meter enabled. Rotating to [portrait](../../QA/Evidence/Android211TallPanel.webp) kept the pilot visible.

An earlier candidate reopened the game after Android display-size changes. During one portrait test it restored only 391 of 671 dust and clipped controls. The [released activity](src/GameActivity.java) keeps the game view alive and updates its layout when the density changes. A diagnostic build measured [18 combinations of orientation and pixel density](../../QA/Evidence/Android211Display.csv). At 140–320 DPI the page matched the reported screen width and height within one CSS pixel. The release APK contains no diagnostic commands.

On the camera build, a touch sweep brought the load from 136 to [776 dust](../../QA/Evidence/Android211TallLoad.webp). Switching from 260 to 210 DPI immediately after sweeping paused the game. [Resume shift](../../QA/Evidence/Android211TallAfter.webp) kept all 776. After a background change to 320 DPI the eye button switched to [helmet](../../QA/Evidence/Android211EyeOne.webp) and [raised](../../QA/Evidence/Android211EyeTwo.webp) views. A [cold start](../../QA/Evidence/Android211ColdAfter.webp) and export still showed 776 dust, 2,682 credits and three ranks.

### Inputs and transfer

- The [six save records](../../QA/Evidence/Android211Transfer.csv) include a browser preview save, the export after resizing, its browser return, the next workshop purchase and two postgame saves. The production browser game rejected a broken file, honoured cancellation, imported the Android backup offline and swept 116 more dust. The Android picker [restored 892 dust](../../QA/Evidence/Android211WebReturn.webp). H and E delivered it. The [Long hauls quote](../../QA/Evidence/Android211PlanQuote.webp) charged 1,542 credits for cargo capacity. The [workshop remained open](../../QA/Evidence/Android211BigShop.webp) through another display-size change and the [tank grew to 6,510](../../QA/Evidence/Android211BigAfter.webp). A cold export held 2,032 credits, four ranks and the shuttle return point.
- In a separate run from the same browser preview save, a virtual Xbox pad [moved and swept](../../QA/Evidence/Android211PadMove.webp). Menu paused with RT held. After a display-size change, the D-pad, A and B opened and closed the [Xbox guide](../../QA/Evidence/Android211PadBook.webp). Sweeping resumed and the game [paused on disconnect](../../QA/Evidence/Android211PadLost.webp).
- The guest keyboard resumed the shift. V [refused remote delivery](../../QA/Evidence/Android211KeysHold.webp) and left 663 dust aboard. W and the [emulated mouse](../../QA/Evidence/Android211MousePlay.webp) swept to 1,235 dust. H and E [delivered it](../../QA/Evidence/Android211KeyboardPaid.webp) and raised the balance to 3,917.

### Last two milestones

These runs used [pilot checkpoints](../../Web/test/endgame.mjs). The earlier nine hours of play came from the simulation. Only the last part of each milestone ran on Android.

- At [96.98%](../../QA/Evidence/Android211At97.webp), the rocket was hidden and 1,890 dust remained before remote shipping. Sweeping to [97.00%](../../QA/Evidence/Android211Unlock97.webp) with 133,449 aboard opened the rocket. The [106,759-credit payment](../../QA/Evidence/Android211Paid97.webp) was 80% rounded down. A [cold start](../../QA/Evidence/Android21197Restored.webp) restored the empty tank and 4,774,858 credits.
- At 98.98%, the [HUD](../../QA/Evidence/Android211Before99.webp) and [workshop](../../QA/Evidence/Android211Workshop99.webp) both showed 1,858 dust left. Touch sweeping triggered the orbital array and [completed all 2,304 ranks](../../QA/Evidence/Android211Victory.webp). A [cold start](../../QA/Evidence/Android211Complete.webp) restored 100% with 60,482 aboard. The final shipment paid 48,385 credits. Collecting the remaining cores at Foam Pool and Tidal Lock brought the total to [72 cores and 5,195,484 credits](../../QA/Evidence/Android211Core72.webp).
- The offline browser game imported the completed save, checked 72 clean worksites, reloaded and travelled. The returned save kept the finish time, balance, ranks, 55 belts and 18 field relays.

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
