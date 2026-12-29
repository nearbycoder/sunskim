# SUNSKIM fleet

The two original vehicles use five vertex-coloured SKM1 files. No textures, scripts or third-party libraries are needed at run time. All dimensions are in centimetres. The rigid body origin is on the ground below the chassis. Forward is +X, right is +Y and up is +Z.

| Vehicle | Assembled length × width × height above ground | Triangle count including all moving parts |
| --- | --- | ---: |
| Vacuum buggy | 318.45 × 206 × 176.9 | 36,162 |
| Turbine hovercraft | 429.92 × 487.83 × 155 | 30,728 |

## Mounting points

All offsets are relative to the rigid body. For each ± pair, the positive sign is the right side. Mount at unit scale. The same file serves both sides.

| Body | Part | Centres (X, Y, Z) | Radius | Local axis |
| --- | --- | --- | ---: | --- |
| buggy | wheel, front | (57, ±76, 34) | 34 | +Y |
| buggy | wheel, rear | (-75, ±76, 34) | 34 | +Y |
| buggy | brush | (140, ±52.5, 10) | 50.5 | +Z |
| hover | fan | (-4, ±146, 82) | 66.5 | +Z |

The detailed wheel face points toward local +Y. Yaw each left wheel 180° around Z, then spin it about local Y with the sign reversed. The magnitude in radians is travel distance divided by 34. Positive motion in +X requires the top of every tire to move forward. Counter-rotate the brushes so their leading edges sweep inward. The fans can also counter-rotate. Attach all moving parts under the corresponding rigid root so they bank together.

The full brush sweep spans X from 89.5 to 190.5 and Y from -103 to 103. Emit dust at (140, ±52.5, 3). The buggy has electric drive. The hovercraft's exhaust sockets are at (-192, ±38, 76) facing -X. Direct downwash toward -Z from (-4, ±146, 32). Its lowest magnetic shoe sits 18.44 cm above the nominal ground, so the mesh already includes its static ride height.

## Cameras

These 16:9 setups use a 76° horizontal field of view. The lower chase camera prioritizes the route ahead. The raised cleaning camera reveals the brush heads and lift fans. See the perspective checks in `QA/Fleet/cameras.png`.

| Vehicle | View | Camera | Aim point |
| --- | --- | --- | --- |
| buggy | Chase | (-520, 0, 420) | (155, 0, 50) |
| buggy | Cleaning | (-220, 0, 735) | (115, 0, 55) |
| hover | Chase | (-705, 0, 520) | (195, 0, 45) |
| hover | Cleaning | (-440, 0, 910) | (135, 0, 50) |

## Rebuild and inspect

Run these commands from the project root. The generator and checks use Python 3.12 and NumPy. Only the offline renderers need Pillow and SciPy.

```powershell
.venv\Scripts\python.exe Art\Fleet\fleet.py
.venv\Scripts\python.exe Art\Fleet\verify.py
.venv\Scripts\python.exe Art\Fleet\sheets.py
```

The generator writes to `Sunskim/Content/MediaData/Fleet`. Pass one or more names such as `buggy wheel` to rebuild a subset. Each body is a single rigid mesh with separately instanced moving pieces. The window reflections, headrests and instrument panel are opaque coloured geometry.

The verifier reads the shipping files and checks lengths, index ranges, normals, triangle areas, winding against vertex normals, wheel runout and rotational clearance. It writes measurements and checksums to `QA/Fleet/checks.json`. Clearances use conservative swept cylinders at the documented pivots and allow intentional overlap at the central axles. The straight wheels have 4.12 cm of radial clearance inside the arches. The front wheels retain at least 1.64 cm throughout the rig's ±0.255 radian steering range. The brushes are 4 cm apart, and each fan tip clears its duct by at least 2.89 cm.

The inspection boards in `QA/Fleet` are software renders of the exported files. They use fixed studio lighting and an approximate material response. To inspect another angle or rotation phase, run the following from the root.

```powershell
.venv\Scripts\python.exe Art\Fleet\render.py hover --view rear bottom --phase 0.7 --output inspection.png
```

## Binary layout

All numeric fields are little-endian. Each header has the four bytes `SKM1`, a uint32 vertex count and a uint32 index count. The 28-byte vertex records contain six float32 values (XYZ in cm, then a unit normal) and four bytes (sRGB and the material code). Read the remaining uint32 indices as triangle triples. The mathematical cross product of B-A and C-A points out. Reverse the winding once when creating the Unreal mesh.

Decode RGB from sRGB exactly once. For codes through 200, roughness is code / 200 and emission is zero. Higher codes use roughness 0.35 and emission (code - 200) / 12. The last byte carries material information and should remain intact.
