# SUNSKIM 2.0 · Helio Lift

[heliolift.blood](heliolift.blood) defines an original unmanned relay courier. Eight replaceable ceramic panels surround a narrow pressure hull. Four pairs of service hardpoints support the instrument heads, lower braces, copper lines and dust-sealed landing gear. The open engine bell clears the centre of the [landing pad](../Outpost/README.md). The front canister carries the same small sunrise used on Relay 01.

[Parked, launch and underside views](../../QA/Outpost/courier.png) · [Landing zone](../../QA/Outpost/landing.png) · [Motion report](../../QA/Outpost/courier.json) · [Rig contract](../Outpost/RigV2.json)

## Files and scale

| File | Purpose |
|---|---|
| [Courier.glb](Courier.glb) | Parked frame 0 in Y-up metres. 336 nodes, 37 shared meshes, 10 materials, 233,812 bytes. |
| [Courier.skm](../../Sunskim/Content/MediaData/Courier.skm) | One rigid game mesh in Z-up centimetres. 28,444 vertices, 20,104 triangles, 1,037,692 bytes. |
| [Courier.ska](../../Sunskim/Content/MediaData/Courier.ska) | Original 100-frame launch at 60 Hz, 812 bytes. The rebuilt track is byte-identical. |

The origin sits on the four shoe soles. The maximum swept diameter is 244 cm, including the gear. The parked mesh extends from Z = 0 to 344.5 cm. Match the yaw of `Outpost/pad` and place the origin at pad-local `(0, 0, 20)`. All 52 distinct sole contact points sit on the pad's four bearing plates in that pose. Apply launch height and yaw to the whole mesh. The gear stays deployed.

The little-endian `SKA1` header stores four ASCII magic bytes, a uint32 rate and a uint32 frame count. Each key holds two float32 values in order, height in centimetres and yaw in radians. Frame 0 starts at zero. Frame 99 reaches 182 cm and approximately 0.728 radians. The track SHA-256 is `f4b3281a32bb181d5dcc30364eec85d38935f0dee3887053178186b20201e107`.

## Rebuild on Windows

Run from the workspace root with the prepared local `Tools/bloodshot` checkout, its Windows environment, Git Bash and `.venv/Scripts/python.exe`. The tested Bloodshot revision is `aab30fb9f9a734af03599244416dfc6c677d23ed`. Its Blood 0.0.23 compiler pin is `f3fc22cb0beab5bef698feaf274a7d472deb61af`.

```powershell
& .\Art\Bloodshot\Rebuild.ps1 -CheckFraming
.venv/Scripts/python.exe -B Art/Outpost/verify.py --quick
.venv/Scripts/python.exe -B Art/Outpost/showcase.py --plate courier --ss 2 --ambient 16
```

[Rebuild.ps1](Rebuild.ps1) copies the required Bloodshot sources into the ignored `BuildLogs/OutpostV2/bloodshot` workspace. It places the film there and uses the shared Windows compiler and libraries. The engine checkout and other films stay untouched. The cached snapshot can be regenerated from the pinned checkout by starting with an empty scratch directory.

The default rebuild runs Bloodshot verification, exports the parked GLB, converts it to SKM1 and samples every launch frame. `-VerifyOnly` stops after the native verifier. `-CheckFraming` adds an offscreen 480 × 270 native render of all 100 frames and checks subject size and edge clearance. This optional test needs the Bloodshot graphics runtime and Pillow. Temporary stills are discarded after inspection.

## Conversion and verification

[convert.py](convert.py) bakes the instance matrices, transforms normals with the inverse transpose, and maps Bloodshot `(X, Y, Z)` to game `(Z, X, Y) × 100`. It orients triangles to the authored normals and welds identical position, normal and colour records. The fourth colour byte carries roughness or emission under the [SKM1 convention](../Outpost/README.md#skm1-encoding). The game mesh uses baked vertex colour. The Bloodshot camera, studio lights and clearcoat belong to the film.

[motion.py](motion.py) requires an exact match between the parked GLB and a new frame 0 export. For each frame it checks all 336 transforms against the moving root and parked part transforms. The measured maximum matrix error was 0.0000005. The baker also regenerates the mesh in memory, checks the original track hash and records the four source and export hashes in the [report](../../QA/Outpost/courier.json).

The native film passed the 100-frame verifier with zero findings. The camera follows the same altitude curve as the launch. At 480 × 270 the minimum observed margins were 25 pixels above the antenna and 31 below the shoes. The linked inspection images use the exported SKM1 buffers, the actual launch keys and an independent offscreen CPU renderer. They do not exercise engine or browser playback.
