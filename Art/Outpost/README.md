# SUNSKIM 2.0 · Relay 01

The landing zone uses nine original SKM1 meshes. Exposed steel trusses support the relay cabin and route gate. Warm ceramic panels, orange service edges and copper lines distinguish removable parts from the charcoal frames. The small sunrise, RELAY 01 stencil, scope traces, switches and lamps are all vertex-coloured geometry.

[Landing zone](../../QA/Outpost/landing.png) · [Relay](../../QA/Outpost/relay.png) · [Instruments](../../QA/Outpost/counter.png) · [Equipment](../../QA/Outpost/equipment.png) · [Route and pad](../../QA/Outpost/route.png) · [Conveyor](../../QA/Outpost/conveyor.png) · [Courier](../../QA/Outpost/courier.png)

## Placement

[RigV2.json](RigV2.json) gives the local attachment points, limits and cargo sockets. Load the keys below relative to [MediaData](../../Sunskim/Content/MediaData/). Dimensions are centimetres at unit scale. Local +Z points up, +X faces the approaching player and +Y points to the right when looking along +X. Lettering faces +X and reads toward −Y when viewed from the front.

Place the origin on the terrain at the footprint centre. Negative Z values describe buried supports. The ore and [courier](../Bloodshot/README.md) use bottom-centred pivots on their respective contact planes.

| Load key | X range | Y range | Z range | Vertices | Triangles |
|---|---:|---:|---:|---:|---:|
| `Outpost/hub` | −280 to 319.9 | −322 to 322 | −61 to 956 | 41,940 | 30,678 |
| `Outpost/pad` | −185 to 185 | −185 to 185 | −42 to 20 | 14,602 | 11,228 |
| `Outpost/beacon` | −85.175 to 79.093 | −90 to 90 | −38 to 300 | 7,180 | 5,037 |
| `Outpost/array` | −64 to 110.176 | −175 to 175 | −43 to 340 | 9,917 | 7,176 |
| `Outpost/light` | −19 to 19 | −19 to 19 | −27 to 95 | 1,034 | 886 |
| `Outpost/gate` | −118.45 to 118.45 | −756.715 to 756.715 | −166 to 653.1 | 22,600 | 13,508 |
| `Outpost/belt` | −200 to 200 | −59 to 59 | −58 to 94 | 5,172 | 3,248 |
| `Outpost/hopper` | −100 to 100 | −110 to 110 | −58 to 147.5 | 9,609 | 6,639 |
| `Outpost/ore` | −22.5 to 22.5 | −18 to 18 | 0 to 22 | 784 | 268 |

The nine files total 112,838 vertices, 78,668 triangles and 4,103,588 bytes. Each is a single indexed buffer with fewer than 65,535 vertices. The courier has its own mesh and track.

### Existing attachment points

- **Hub** — Target the scope at `(280, 0, 165)`, the illuminated confirm button at `(305.6, −43, 101)` and the prompt at `(324, 0, 145)`. The sign centre is `(285, 0, 272)`. The front step reaches X = 319.9. The roof carries a segmented reflector with a three-arm feed. The controls and sealed rear hatch are static.
- **Pad** — The radius is 185. Match courier and pad yaw at rest and put the courier origin at `(0, 0, 20)`. Four bearing plates land the shoes clear of the central exhaust grate. Every point on the deck is at or below that contact plane.
- **Beacon** — The scope is at `(68.4, −20, 130)`, the switch at `(76.1, −42, 88.5)` and the mast optic at `(−10, 59, 256)`. The base fits inside a radius of 99.
- **Array** — Four photovoltaic banks share a bearing at `(0, 0, 224.26)`. Their surface normals point 36° above the horizon. This pose is baked in. The foot radius is 64.
- **Light** — Place the light source at `(0, 0, 74)`. The arrow plates face ±X.
- **Gate** — Travel along ±X. Keep collision separate for the two 235 × 220 plinths centred at `(0, ±610, 0)`. The guaranteed opening is 1,000 wide by 348 high. The measured minimum height across that width is 358.126. The two-sided overhead sign centres on Z = 554. The amber optics are at `(0, ±667, 434)`. Foundations reach Z = −166.

### Conveyor assembly

1. **Run a straight line along +X.** The 400 cm belt carries material from `(−200, 0, 80)` to `(200, 0, 80)`. The 82 cm deck is level. A 78 cm corridor stays clear of both guards up to and above the rail tops at Z = 94.
2. **Fit the run.** Apply scale `s` in the range 0.75–1.35 to local X only. The inlet and outlet move to ±200 × `s`. Two collinear belts with scales `a` and `b` meet at centre spacing `200 × (a + b)`. Align the actual deck sockets on sloping ground. Four legs per unit include 58 cm of buried extension for terrain variation.
3. **Seat the hopper.** Keep the open −X side facing the last belt. The hopper origin sits 100 cm beyond the outlet and 80 cm below it. The lip at `(−100, 0, 80)` joins the deck exactly. The chute descends 46 cm per metre toward the breaker at `(0, 0, 34)`.
4. **Move ore as an independent instance.** Set its pivot on the deck at Z = 80. A centred pile clears both rails at every yaw. For the chute, align its base with the slope and reduce the pile as it reaches the breaker. Recycle the payload at the throat. The belt, rollers and hopper are static geometry. Gameplay supplies the payload transforms.

The [conveyor sheet](../../QA/Outpost/conveyor.png) uses two belts centred at X = −170 and 200 with X scales 1.05 and 0.8. Their seam is at X = 40. The hopper centre is X = 460 and its lip is X = 360. The lower-left image exposes the buried legs.

## Regeneration and checks

Run from the workspace root with the local Python 3.12 environment, NumPy, SciPy and Pillow. The outpost generators need no engine, font files or external art. The pad verification and launch previews read the independent [Bloodshot exports](../Bloodshot/README.md).

```powershell
.venv/Scripts/python.exe -B Art/Outpost/build.py
.venv/Scripts/python.exe -B Art/Outpost/verify.py --views 32 --size 544
.venv/Scripts/python.exe -B Art/Outpost/showcase.py --width 1920 --ss 2 --ambient 16 --gallery
```

Pass asset names to `build.py` for a subset. Use `verify.py --quick` to inspect the game files without rewriting the report. Use `showcase.py --plate conveyor --ss 2 --ambient 16` for one sheet. The general renderer also accepts a camera, a target and a field width.

```powershell
.venv/Scripts/python.exe -B Art/Outpost/render.py hub --size 900x720 --az 17 --el 4 --target 264 0 160 --span 450 --ss 2 --night
```

The [validation report](../../QA/Outpost/validation.json) records file hashes, measured bounds, triangle counts, winding, material and clearance checks. The verifier reproduces the web coordinate conversion and quantization, tests both confirm buttons, probes 52 pad contacts, clips all gate triangles against the route and checks belt endpoints and the hopper grade. It compares the original six bounds against their previous envelopes to within 0.0011 cm.

The exporter culls a triangle only when all three vertices are strictly inside the same closed convex part. The full test rebuilds all nine meshes in memory, checks the exact exported buffers, then compares depth images before and after culling from six axial and 32 distributed directions per asset.

These images are offscreen CPU renders of the game buffers. The studio sheets frame each asset independently. The night gate view exposes the buried foundations. The landing-zone placements, mountain ridges, planet, regolith, lighting and bloom are illustrative preview scenery. Engine lighting, terrain compliance and gameplay motion need separate runtime checks.

## SKM1 encoding

All fields are little-endian. The 12-byte header contains ASCII `SKM1`, a uint32 vertex count and a uint32 index count. A 28-byte vertex stores float32 XYZ position, float32 XYZ unit normal, then four bytes for sRGB red, green, blue and material. The final buffer contains uint32 triangle indices. The cross product `(B−A) × (C−A)` points outward. Unreal swaps the second and third indices once.

For material bytes 0–200, roughness is `code / 200`. Bytes 201–255 encode emission as `(code − 200) / 12` with roughness 0.35. Preserve the fourth byte through colour conversion.
