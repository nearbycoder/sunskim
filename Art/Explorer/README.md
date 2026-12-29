# SUNSKIM | Explorer

[The rig contract](RigV2.json) defines every pivot, working axis, grip and contact point. The [shipping meshes](../../Sunskim/Content/MediaData/Explorer/) are generated locally in Python. They contain original geometry, vertex colours and material codes. There are no external models or textures.

The suited explorer stands **190 cm** tall on a flat floor. Eye height is **173 cm**. The helmet measures **33.78 cm** across the low-profile communications modules. A black pressure seal and copper edge surround a wraparound visor. The dark blue sky and fine amber horizon are baked into the vertex colours. Scene lighting supplies the specular response. The sunrise on the chest, shoulder and life-support pack uses raised geometry.

## Mounting the suit

Positions are absolute centimetres in UE coordinates, facing +X with +Y to the wearer's right and +Z up. The bind origin is on the floor between the boots. Each of the six body parts rotates independently around its pivot. For pivot `P`, rotation `R` and vertex `V`, use `P + R * (V - P)`. Apply the common character transform last.

| Mesh | Pivot XYZ in cm | Vertices | Triangles |
| --- | --- | ---: | ---: |
| body.skm | (0, 0, 121) | 16,589 | 21,028 |
| helmet.skm | (2, 0, 171) | 10,597 | 15,884 |
| legL.skm | (0, −10, 94) | 7,753 | 10,678 |
| legR.skm | (0, 10, 94) | 7,753 | 10,678 |
| armL.skm | (0, −22, 143) | 8,005 | 12,388 |
| armR.skm | (0, 22, 143) | 7,769 | 12,102 |
| glove.skm | (0, 0, 0) in tool space | 5,132 | 8,012 |

The six character parts total 58,466 vertices and 82,758 triangles. The chest includes shoulder bearings, a flexible neck seal, pressure and return hoses, waist webbing, twin air bottles and a removable scrubber cover. The arms include the hands. Their shaped finger pads follow each knuckle in a fixed grasp. Knees and elbows are modelled for a six-part rigid rig.

### Third person

Mount the tool at **(34, 25, 113)** in the character's bind space. Use Unreal pitch, yaw and roll **(−11°, 0°, −1°)** and apply the right shoulder transform to the mounted tool. If the tool is already parented to the right shoulder pivot, its local offset is **(34, 3, −30)**. The static housing, rotor and tool tip share this transform.

A working shoulder pitch limited to −28° on the downward swing, with −2° roll, keeps the battery and brush clear of the advancing right leg in the tested poses. Apply this limit after walk and drive oscillation. The helmet rotates about the shell centre while its lower edge rides the soft collar. The joint seals intentionally overlap.

### First person

Mount `glove.skm` and both tool halves together at the grip origin without any additional shoulder or grip rotation. The first-person forearm extends below and behind the camera. Both views use the same 2,880 hand vertices and the same trigger geometry.

The [camera plate](../../QA/Explorer/FirstPerson.png) uses a camera-relative grip at **(37, 20.7, −19)** and pitch, yaw and roll of **(−7°, −7.6°, −5°)** at a 90° horizontal field of view. The small centre cross is a framing reference. The working pose adds (4, −3.5, 0.88) cm to the grip and −3.7° to pitch. Runtime zoom, display aspect ratio and camera motion may alter the framing.

## Tools

Use `toolN.skm` for the fixed assembly and `toolNspin.skm` for its moving parts. Display both at rest. Rotate the moving part about its local pivot before applying the common mount. The transverse brushes and magnetic armature turn about +Y. All axial drives turn about +X. Tip coordinates describe the nominal working plane. Individual bristles can extend slightly past it.

| Index | Model | Tool | Rotating assembly | Axis | Pivot XYZ in cm | Tip XYZ in cm |
| ---: | ---: | --- | --- | --- | --- | --- |
| 0 | 01 | Whisk field broom | Helical bristle drum | +Y | (72, 0, 7) | (81, 0, 7) |
| 1 | 02 | Spin mop | Five rows of microfibre strips | +X | (62, 0, 7) | (77, 0, 7) |
| 2 | 03 | Vortex suction | Rear exhaust fan | +X | (29, 0, 7) | (68, 0, 7) |
| 3 | 04 | Sun lance | Three curved copper rails | +X | (55, 0, 7) | (80, 0, 7) |
| 4 | 05 | Split wide bristle broom | Opposite-handed brush pair | +Y | (80, 0, 7) | (88, 0, 7) |
| 5 | 06 | Twin axial extractor | Tandem compressor stages | +X | (41, 0, 7) | (74, 0, 7) |
| 6 | 07 | Magnetic rake | Copper-wound transverse armature | +Y | (67, 0, 7) | (83, 0, 7) |
| 7 | 08 | Solar plasma finishing array | Six orbiting emitters | +X | (64, 0, 7) | (85, 0, 7) |

Model numbers are permanent markings on the rear handpiece displays. Game progression can order the tools independently. The wide broom turns both halves on one axle. The extractor has two fixed inlet bells and two axial stages on a shared shaft. The plasma heads orbit a fixed central lens.

## Rebuild and inspect

Run at the workspace root with Python 3.12, NumPy, SciPy and Pillow. The local CPU inspection renderer also needs g++ with C++17 and OpenMP. The generator and renderer operate without the game engine or a browser.

```powershell
.venv\Scripts\python.exe -B Art/Explorer/build.py
.venv\Scripts\python.exe -B Art/Explorer/build.py --check
.venv\Scripts\python.exe -B Art/Explorer/fit.py
.venv\Scripts\python.exe -B Art/Explorer/sheets.py --quality 1.35
```

The generator checks all mesh bytes in memory before installing changed files. The `--check` pass rebuilds in memory and compares all 23 exports byte for byte without writing. The pose checks read the installed data. Temporary render binaries, raw buffers and posed meshes stay in `BuildLogs/ExplorerV2`.

After a web build, run `.venv\Scripts\python.exe -B Art/Explorer/audit.py --web-bundle docs/play/assets/fleet.bin` to check the packed positions, normals, colours and indices against the current exports. The 23 Explorer entries occupy **3,891,584 bytes** before gzip, including per-mesh headers and alignment.

Use `sheets.py --quality .08` for drafts under `BuildLogs/ExplorerV2/draft`. To select plates, add `--only Explorer Fieldwork` or any other plate names from the table below. For isolated modelling, set `SUNSKIM_EXPLORER_PREVIEW=1` in the process environment. Both the mesh source and proof destination then resolve under `BuildLogs/ExplorerV2`.

### Binary and clearance checks

The 23 SKM1 files total **185,064 vertices, 247,532 triangles and 8,152,452 bytes**. Each little-endian header stores the four-byte magic, uint32 vertex count and uint32 index count. Each 28-byte vertex has three position floats, three unit-normal floats, three sRGB bytes and a material byte. Values up to 200 give roughness `code / 200`. Higher values give emission `(code - 200) / 12` and roughness 0.35. The uint32 triangle indices use outward mathematical cross products. Unreal reverses the winding on import.

The web path reflects Y and reverses winding. It rounds positions to 1/16 cm and normal components to 1/127, then stores indices as uint16. The generator requires fewer than 65,535 vertices in every file and repeats the area and orientation tests after that conversion.

- [Mesh audit](../../QA/Explorer/mesh-audit.json) checks inventory, header lengths, finite coordinates, index use, vertex budgets, unit normals, area, winding, material continuity, mirrored legs, floor contact and the tip planes.
- [Drive clearance](../../QA/Explorer/drive-clearance.json) checks all eight fixed and rotating pairs. Rotation preserves axial position and distance to the axis. Each triangle projects into a conservative rectangle in that space, including flat caps. The test covers these rectangles with 0.0125 cm cells and expands the fixed bounds by 0.08 cm. The native and web-rounded surfaces remain disjoint through a full turn.
- [Pose audit](../../QA/Explorer/rig-audit.json) checks triangle surfaces at 90 helmet and arm poses and 48 downward tool poses. It also covers 32 full rotor turns across eight tools, two camera poses and both native and web-rounded meshes. For each 6° interval, the test expands the endpoint bounds by the maximum distance from the arc to its chord. The smallest verified clearance from the centre ray is 1.315° for native meshes and 1.312° after web rounding. The pose tests cover the listed angles and flat terrain. Full game movement and arbitrary terrain require runtime tests.

## Inspection plates

| Plate | Contents |
| --- | --- |
| [01 · Explorer](../../QA/Explorer/Explorer.png) | Front, right profile and rear at a common scale |
| [02 · Fieldwork](../../QA/Explorer/Fieldwork.png) | Stride, wrist fit and split broom from the rear |
| [03 · Helmet and collar](../../QA/Explorer/HeadPitch.png) | Visor, shoulder harness and both pitch limits |
| [04 · Tools](../../QA/Explorer/Tools.png) | All eight complete tools |
| [05 · Working heads](../../QA/Explorer/Mechanisms.png) | Contact surfaces and both sides of the Vortex |
| [06 · First person](../../QA/Explorer/FirstPerson.png) | Hand, tool and aim reference in the inspection camera |

The offscreen renderer reads the exported meshes, culls back faces and traces studio lights, shadows and ambient occlusion. The walking plate places the lowest tread on a flat floor. Lighting, terrain and post-processing differ in the game.
