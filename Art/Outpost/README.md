# SUNSKIM · Relay 01

Six original, static environmental meshes for the lunar landing zone. Each file is a single indexed buffer. The lettering, split sunrise insignia, lamps, faces, cables and indicators are geometry with vertex colours. The hub and kiosk are closed machines. The capsule is a separate game object.

[Landing-zone preview](../../QA/Outpost/landing.png) · [Hub](../../QA/Outpost/relay.png) · [Counter](../../QA/Outpost/counter.png) · [Equipment](../../QA/Outpost/equipment.png) · [Route](../../QA/Outpost/route.png)

## Placement

Use the keys below relative to [MediaData](../../Sunskim/Content/MediaData/). All positions are local Unreal centimetres at unit scale. Put the origin on the terrain at the centre of the footprint. Align local +Z to the ground normal and local +X toward the approaching player. Local +Y is the asset's right when looking along +X. The front lettering reads left to right when seen from +X, with screen right toward −Y.

| Load key | X range | Y range | Z range | Vertices | Triangles |
|---|---:|---:|---:|---:|---:|
| `Outpost/hub` | −280 to 319.9 | −322 to 322 | −61 to 956 | 46,639 | 45,576 |
| `Outpost/pad` | −185 to 185 | −185 to 185 | −42 to 20 | 8,629 | 7,495 |
| `Outpost/beacon` | −85.2 to 79.1 | −90 to 90 | −38 to 300 | 6,857 | 7,045 |
| `Outpost/array` | −64 to 110.2 | −175 to 175 | −43 to 340 | 9,160 | 8,564 |
| `Outpost/light` | −19 to 19 | −19 to 19 | −27 to 95 | 1,036 | 1,028 |
| `Outpost/gate` | −118.5 to 118.5 | −756.7 to 756.7 | −166 to 653.1 | 21,284 | 17,796 |

The set uses 87,504 triangles and 3,671,060 bytes on disk. Overhangs, recessed supports and asymmetrical controls are included in those bounds.

### Gameplay attachments

- **Hub**. The CRT face is at `(280, 0, 165)`. The illuminated confirm button is at `(305.6, −43, 101)`. A prompt at `(324, 0, 145)` sits just in front of the assembly. The RELAY sign is centred at `(285, 0, 272)`. The front step extends to X = 319.9 and the widest radial extent of the base is 334.7. There is no interior or opening animation.
- **Pad**. The radius is 185. The highest marking is exactly Z = 20. Place the capsule's bottom at `(0, 0, 20)` plus any desired hover clearance, accounting for its pivot. No part of the pad projects above that plane.
- **Beacon**. The network screen is at `(68.4, −20, 130)`, the small button at `(76.1, −42, 88.5)` and the mast optic at `(−10, 59, 256)`. The base fits inside a radius of 99.
- **Array**. The foot radius is 64. The panel banks are pitched 36° toward the sky around local Y at `(0, 0, 224.26)`. This pose is baked into the mesh. The collector overhang reaches X = 110.2 and Y = ±175.
- **Light**. The optic centre is at `(0, 0, 74)`. The arrow badges face ±X.
- **Gate**. Travel along ±X. At unit scale the two foot centres are at `(0, ±610, 0)`, each with a 235 × 220 plinth. The opening is 1,000 wide for a vehicle 300 high. The minimum overhead clearance across that entire width is 348.97. Model the two feet separately for collision to preserve the open route. The central roundel faces both ways at Z = 554. Amber mast tips sit at `(0, ±667, 434)`. Telescoping foundations extend under the terrain to bridge curvature and local height changes. Uniform scaling also scales the clear span and height.

## Build and verification

Run from the workspace root using Python 3.12 with NumPy, SciPy and Pillow. No engine, external models, font files, texture maps or online services are needed.

```powershell
.venv/Scripts/python.exe -B Art/Outpost/build.py
.venv/Scripts/python.exe -B Art/Outpost/verify.py --views 32 --size 544
.venv/Scripts/python.exe -B Art/Outpost/showcase.py --width 1920 --ss 2 --ambient 16 --gallery
```

Pass one or more asset names to `build.py` to regenerate a subset. To check just the shipped files, use `verify.py --quick`. For an arbitrary close-up, use the standalone software renderer.

```powershell
.venv/Scripts/python.exe -B Art/Outpost/render.py hub --size 900x720 --az 17 --el 4 --target 241 0 159 --span 450 --ss 2 --night
```

The [validation report](../../QA/Outpost/validation.json) records the hashes, sizes, bounds, normal alignment and exposure tests. The exporter removes a triangle only when all its vertices are strictly inside another closed convex volume. Verification compares the pre-trim and shipped depth maps from six axial directions and 32 distributed directions per asset. The clearance test projects all gate triangles along the road and clips them to the requested width and height.

The QA images come from the exported SKM files in a custom CPU rasterizer. The planet, ground, shadows, illustrative object placements and bloom are preview scenery. Only the six SKM files belong in game content. The studio sheets frame each asset independently. The night view on the route sheet exposes the footings for inspection.

### Binary contract

All values use little-endian encoding. The 12-byte header holds ASCII `SKM1`, a uint32 vertex count and a uint32 index count. Each 28-byte vertex stores six float32 values for position and unit normal, then four bytes for sRGB red, green, blue and material. The final buffer contains uint32 triangle indices. The mathematical cross product `(B−A) × (C−A)` points outward. The Unreal loader swaps the second and third indices once.

For material bytes 0 through 200, roughness is `code / 200`. Bytes 201 through 255 encode emission as `(code − 200) / 12` with roughness 0.35. The fourth byte is material data and must survive colour conversion unchanged.
