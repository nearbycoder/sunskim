# SUNSKIM fleet

The six original utility vehicles share three moving parts. Every model ships as vertex-coloured SKM1 geometry. Ceramics, heat-stained copper, graphite, rubber, tinted glass, lamps, service markings and identification numbers are all built into the mesh. No external textures or modelling tools are needed at runtime.

[Catalog](../../QA/Fleet/catalog.png) · [Ground contact at common scale](../../QA/Fleet/contact.png) · [Camera views](../../QA/Fleet/cameras.png) · [Moving parts](../../QA/Fleet/hardware.png) · [Measured checks](../../QA/Fleet/checks.json)

## Models

The table shows the exported assemblies at phase 0.48 radians with straight wheels. The height is measured from the ground. Dimensions are rounded to the nearest centimetre. Each name links to a sheet with front and rear quarters, profile, plan and rear elevation.

| ID | Vehicle | Body key | Moving parts | Length × width × height, cm | Assembled triangles |
| ---: | --- | --- | --- | ---: | ---: |
| 1 | [Bumble](../../QA/Fleet/buggy.png) | `buggy` | 4 wheels, 2 brushes | 325 × 206 × 120 | 34,472 |
| 2 | [Manta](../../QA/Fleet/hover.png) | `hover` | 2 lift fans | 427 × 490 × 141 | 25,930 |
| 3 | [Kestrel](../../QA/Fleet/scout.png) | `scout` | 3 wheels, 1 brush | 345 × 177 × 125 | 20,930 |
| 4 | [Mule](../../QA/Fleet/hauler.png) | `hauler` | 6 wheels, 2 brushes | 423 × 217 × 159 | 48,990 |
| 5 | [Strata](../../QA/Fleet/combine.png) | `combine` | 4 wheels, 3 brushes | 471 × 350 × 184 | 48,834 |
| 6 | [Aurora](../../QA/Fleet/skimmer.png) | `skimmer` | 4 lift fans | 491 × 679 × 154 | 28,286 |

Bumble is a short-wheelbase sweeper with a low instrument roof. Kestrel rides on a single rear wheel and two exposed front wishbones. Mule carries an open hopper over tandem axles. Strata has an offset cab, paired filters, a transverse separator and a three-head pickup. Manta uses two outboard ducts and twin axial jets. Aurora integrates four fans into a broad, swept wing with slotted thrusters.

## Rig contract

[RigV2.json](RigV2.json) contains the runtime dimensions, mounts, local spin axes, rotation signs, steering limits, terrain probe spans, cleaning contacts and camera settings. The vehicle ID is stable across progression changes. Each key is the file stem below `Sunskim/Content/MediaData/Fleet`.

All coordinates are in centimetres with +X forward, +Y right and +Z up. The root is on the ground under the chassis. The `sizeCm` values are rounded clearance envelopes for the nominal static configuration. A turning front wheel can extend beyond this static width. The `contactCm` vector gives the centre of the cleaning footprint on the ground plane. Body meshes include their static ride height. Manta's lowest shoe is at Z = 17 cm and Aurora's at Z = 18 cm.

| Body | Wheel centres | Brush centres | Fan centres |
| --- | --- | --- | --- |
| `buggy` | (−75, ±76, 34), (57, ±76, 34) | (140, ±52.5, 10) | — |
| `hover` | — | — | (−4, ±146, 82) |
| `scout` | (−103, 0, 34), (63, ±70, 34) | (151, 0, 10) | — |
| `hauler` | (−145, ±88, 34), (−50, ±88, 34), (91, ±88, 34) | (177, ±52.5, 10) | — |
| `combine` | (−120, ±110, 47.6), (88, ±110, 47.6) | (206, −114 / 0 / 114, 11) | — |
| `skimmer` | — | — | (54, ±108, 74), (−68, ±222, 82) |

Apply the scale to the moving mesh at its own origin. The coordinates above already include the final offsets. The base radii of `wheel`, `brush` and `fan` are 34, 50.5 and 66.5 cm. Strata uses a 1.4× wheel (47.6 cm) and 1.1× brush (55.55 cm). Aurora uses a 0.8× fan (53.2 cm). All other scales are one.

For wheels, use sign −1 at Y < 0 and +1 at Y ≥ 0. Kestrel's central rear wheel uses +1. Roll about local Y by sign × travel in cm divided by the scaled spin radius. Then yaw each left wheel π around Z. For X > 0, add steering input times `steerRad` to yaw. The wheel top travels forward during positive motion. In Unreal the rotation product is `Turn * Roll`.

Brushes and fans spin around local Z. Multiply the working phase by the corresponding `spinSign`. The paired brushes on Bumble and Mule sweep inward. When converting the mesh to a browser basis that mirrors Y, reverse the Z spin and steering angles. The browser stores positions in metres after decoding.

The 16:9 inspection cameras use 76° horizontal field of view. The `chase` and `clean` entries contain eye and aim vectors. The two `boomCm` values are suggestions for the runtime orbit camera. Terrain probes, bank, collision avoidance, lift and camera smoothing belong to the runtime. The QA boards show a level reference surface and the local inspection cameras.

## Rebuild and inspect

Run from the workspace root. Mesh generation and verification require Python and NumPy. Offline images and the complete test suite also use Pillow and SciPy. Dependency versions are in [the art requirements](../requirements.txt).

```powershell
.venv\Scripts\python.exe -B Art\Fleet\fleet.py
.venv\Scripts\python.exe -B Art\Fleet\verify.py
.venv\Scripts\python.exe -B Art\Fleet\sheets.py --samples 2
.venv\Scripts\python.exe -B Art\Fleet\test_fleet.py
```

The generator accepts individual keys such as `buggy wheel`. The board generator supports `--only buggy hover scout hauler combine skimmer cameras hardware catalog contact` with any subset of names. It writes the inspection boards and transparent PNG cutouts under `QA/Fleet`. The verifier reads the actual shipping files and writes `QA/Fleet/checks.json`. After changing a mesh, rebuild its board, the affected shared boards, and the checks before running the tests.

For an alternate pose or a transparent single view, specify an output name. Relative output names resolve under `QA/Fleet`.

```powershell
.venv\Scripts\python.exe -B Art\Fleet\render.py combine --view front rear chase --width 960 --height 540 --phase 0.7 --steering 7 --columns 1 --output alternate.png
.venv\Scripts\python.exe -B Art\Fleet\render.py skimmer --view hero --bg transparent --samples 2 --output isolated.png
```

## Catalog API

Add `Art/Fleet` to the Python import path. The assembly function accepts a body key, integer ID, vehicle name or individual moving-part key. It returns positions, unit normals, four material bytes and triangle indices. The phase argument is in radians and the steering argument is in degrees. Optional travel and working phases let a caller display independent wheel and tool positions.

```python
import render as studio

scene = studio.assembly('buggy', .45, 7)
scout = studio.assembly(3, steering=-8, travel_cm=46, work_phase=.73)
chase = studio.render(scout, 'chase', 960, 540, chase=studio.CHASE['scout'])
icon = studio.catalog_cutout('Aurora', size=(680, 560), samples=2)
tile = studio.catalog_cutout('hauler', size=(512, 384), crop=False)
```

The cutout function returns a Pillow RGBA image with a transparent background, antialiased edges and no ground shadow. Its default crop fits inside the requested dimensions. Set `crop=False` for a fixed canvas. The display board scales each model to its own tile. The ground contact board uses one fixed scale for all six.

## Verification and file layout

The tests check source-to-export byte equality, legacy rotations, steering locks, rolling direction, exposed hub alignment, brush and fan spin, contact at multiple phases, camera visibility and cutout alpha. The verifier also projects clipped chassis triangles into each moving part's conservative swept envelope. Designed axle and spindle interfaces are excluded at their centres. The minimum clearances across these bounds are 1.257 cm for steering and 2.109 cm for fan tips. The worst continuous tire runout bound is 0.01672 cm. Checks use a flat ground plane and static rigid mounts. They do not simulate suspension travel or terrain deformation.

The binary format is little-endian. A header consists of four bytes `SKM1`, a uint32 vertex count and a uint32 index count. Each 28-byte vertex holds XYZ in cm, a unit normal (six float32 values total), then sRGB and a material code (four bytes). Read the remaining uint32 indices in triples. The mathematical cross product (B − A) × (C − A) points outward. Reverse the winding once when constructing the Unreal mesh.

Decode RGB from sRGB once. For material codes through 200, roughness equals code / 200 and emission is zero. Higher codes use roughness 0.35 and emission (code − 200) / 12. Keep this byte intact in the asset pipeline.

Browser packing mirrors Y, reverses face order, rounds position to 1/16 cm, packs normals into signed bytes and uses uint16 indices per mesh. The verifier checks these transformations for overflow, collapsed faces and reversed normals. Each SKM stays below 65,535 vertices and each assembled rig below 50,000 triangles. The nine meshes occupy 5,847,316 bytes on disk and 2,767,822 bytes of packed browser geometry before headers and compression. Wheel, brush and fan instances reuse their source meshes.
