# SUNSKIM | Explorer

All lengths are in centimetres. The character faces +X with +Y to the wearer's right and +Z up. The origin is on the floor between the boots. Standing height is 163.85 cm. The game files are in `Sunskim/Content/MediaData/Explorer`.

## Suit pivots

The six character meshes are already assembled in the same coordinate space. For a joint rotation R about pivot P, transform each position V to `P + R * (V - P)`. The six parts total 50,313 vertices and 72,216 triangles.

| File | Pivot XYZ | Vertices | Triangles | Function |
| --- | --- | ---: | ---: | --- |
| body.skm | (0, 0, 57) | 14,531 | 19,912 | Pressure suit, collar and life-support pack |
| helmet.skm | (0, 0, 108) | 8,346 | 12,312 | Collar yaw and small nods |
| legL.skm | (0, -13, 57) | 6,500 | 9,216 | Left hip and boot |
| legR.skm | (0, 13, 57) | 6,500 | 9,216 | Right hip and boot |
| armL.skm | (0, -28, 91) | 7,218 | 10,780 | Free shoulder and glove |
| armR.skm | (0, 28, 91) | 7,218 | 10,780 | Working shoulder and glove |
| glove.skm | (0, 0, 0) | 5,217 | 7,748 | First-person arm in tool space |

For a broad look range, use **(0, 0, 134)** as the helmet pivot. Both pivots give identical pure yaw. At 38 degrees of upward head pitch, the lower collar pivot swings the rear of the helmet into the pack fittings. The higher pivot keeps the shell over the collar and gives a closer fit through the full nod. See the [pitch comparison](../../QA/Explorer/HeadPitch.png).

The right-hand **grip is (36, 25, 80)** in the character's bind pose. Mount the selected tool there and apply the right arm's shoulder transform to the complete assembly. The authored grip points along +X. The third-person inspection image includes the game's additional -11 degrees of grip pitch and -1 degree of roll. The hand is part of armR.skm.

For first person, mount **glove.skm** and both tool parts with the same transform. The grip origin is **(0, 0, 0)**. The glove comes from the rear lower right. The first-person sheet uses a camera looking along +X with a 90-degree horizontal field of view, grip at (33, 22.8, -21) in camera space and tool rotation of (-5, -7.6, -5) degrees in Unreal pitch, yaw, roll order. The central reference dot is an inspection overlay.

## Tools

Each tool has a stationary part and a rotor. Keep both visible at rest. Apply the spin in tool space before applying the common mount transform. All drive centre lines are 7 cm above the grip. Contact points are nominal, allowing for the texture of the bristles and cloth.

| Tool | File | Vertices | Triangles | Spin axis | Pivot XYZ | Contact XYZ |
| --- | --- | ---: | ---: | --- | --- | --- |
| Powered bristle brush | tool0.skm | 10,176 | 13,536 | | | (63, 0, 7) |
| Helical bristle drum | tool0spin.skm | 4,970 | 6,760 | +Y | (54, 0, 7) | |
| Spin mop | tool1.skm | 10,514 | 14,128 | | | (77, 0, 7) |
| Microfibre head | tool1spin.skm | 5,708 | 8,848 | +X | (62, 0, 7) | |
| Turbine vacuum | tool2.skm | 13,204 | 19,384 | | | (62, 0, 7) |
| Exhaust impeller | tool2spin.skm | 1,498 | 2,316 | +X | (22, 0, 7) | |
| Solar beam cannon | tool3.skm | 13,220 | 18,432 | | | (73, 0, 7) |
| Collector vanes | tool3spin.skm | 3,008 | 4,816 | +X | (48, 0, 7) | |

The bind-pose lengths along +X are 70.28 cm for the brush, 84.02 cm for the mop, 68.74 cm for the vacuum and 79.65 cm for the cannon. Each moving assembly shares its stationary part's coordinates. In Unreal, +Y is the pitch axis and +X is the roll axis.

## Rebuild and inspect

Run from the workspace root with Python 3.12 and NumPy, SciPy and Pillow. The final command also needs g++ with C++17 and OpenMP. The local renderer is independent of Unreal.

```powershell
.venv\Scripts\python.exe -B Art/Explorer/build.py
.venv\Scripts\python.exe -B Art/Explorer/build.py --check
.venv\Scripts\python.exe -B Art/Explorer/sheets.py
```

The first command regenerates only the Explorer assets and reports. The second regenerates the meshes in memory and compares the binary data byte for byte. Both commands check header sizes, indices, finite positions, unit normals, face winding relative to the supplied normals, triangle area, emission boundaries, dimensions and the tool clearances. The clearance test samples axial sections at 0.0125 cm intervals and projects their surface segments into radii swept over a full turn. This is a sampled check.

The 15 files total 117,828 vertices, 168,184 triangles and 5,317,572 bytes. Each has a little-endian `SKM1` header followed by vertex and index counts. The 28-byte vertex stores six floats for position and normal, then sRGB bytes and a material byte. For codes up to 200, roughness is `code / 200`. Higher values mean emission of `(code - 200) / 12` with roughness 0.35. The uint32 index triples use outward mathematical cross products. The game importer reverses the triangle order.

The visor reflection is a vertex-colour gradient and curved highlight geometry. Hard trim, stitching, the sunrise insignia and status lights use geometry. All mesh data is generated locally with no external models or textures.

## Offline inspection

- [Explorer, front and rear](../../QA/Explorer/Explorer.png)
- [Four tools](../../QA/Explorer/Tools.png)
- [First-person view](../../QA/Explorer/FirstPerson.png)
- [Binary audit](../../QA/Explorer/mesh-audit.json)
- [Spin clearances](../../QA/Explorer/drive-clearance.json)

The offline renderer reads the exported files directly. It approximates material response, soft shadows and ambient occlusion. In-game lighting and post-processing may differ.

