"""Build SUNSKIM's native outcrop material. Run after the Grain texture import.

From the project root, set $Editor to UE 5.9's UnrealEditor-Cmd.exe and run

& $Editor "$PWD/Sunskim/Sunskim.uproject" -run=pythonscript `
    "-script=$PWD/Art/Geology/BuildBreccia.py" -unattended -nop4 -nosplash `
    -AllowCommandletRendering -RenderOffscreen -d3d12 -NoSound -stdout

Only /Game/Art/M_Breccia is created or updated. The source Grain texture
and all other material graphs stay untouched.
"""
import unreal as u

assets = u.EditorAssetLibrary
edit = u.MaterialEditingLibrary
directory = '/Game/Art'
name = 'M_Breccia'
path = directory + '/' + name
grain = assets.load_asset(directory + '/Grain')
if not grain:
    raise RuntimeError('Run the art import before building the outcrop material.')

if assets.does_asset_exist(path):
    mat = assets.load_asset(path)
else:
    mat = u.AssetToolsHelpers.get_asset_tools().create_asset(
        name, directory, u.Material, u.MaterialFactoryNew())
edit.delete_all_material_expressions(mat)
mat.set_editor_property('two_sided', False)
mat.set_editor_property('tangent_space_normal', False)


def node(kind, x, y, **properties):
    obj = edit.create_material_expression(mat, getattr(u, 'MaterialExpression'+kind), x, y)
    for key, value in properties.items():
        obj.set_editor_property(key, value)
    return obj


def connect(src, dest, pin):
    if not edit.connect_material_expressions(src, '', dest, pin):
        raise RuntimeError('Could not connect material input ' + pin)


def output(src, prop):
    if not edit.connect_material_property(src, '', getattr(u.MaterialProperty, 'MP_'+prop)):
        raise RuntimeError('Could not set material property ' + prop)


def custom(label, hlsl, inputs, channels, x, y):
    pins = []
    for key in inputs:
        pin = u.CustomInput()
        pin.set_editor_property('input_name', key)
        pins.append(pin)
    result = node('Custom', x, y, description=label, code=hlsl, inputs=pins,
                  output_type=getattr(u.CustomMaterialOutputType, 'CMOT_FLOAT'+str(channels)))
    for key, src in inputs.items():
        connect(src, result, key)
    return result


position = node('WorldPosition', -2120, -310)
normal = node('VertexNormalWS', -2120, -130)
color = node('VertexColor', -2120, 50)
noise = node('TextureObject', -2120, 300, texture=grain,
             sampler_type=u.MaterialSamplerType.SAMPLERTYPE_LINEAR_COLOR)

# Two world-space scales of the original grain field cover centimetre-scale
# fragments and metre-scale bedding. Triplanar weighting keeps a fracture
# continuous from one face of a boulder to another, without a UV seam.
rock = custom('Ash, pyroxene and silica', r"""
float3 n = normalize(Outward);
float3 p = Point.xyz;
float3 w = n*n;
w = w*w;
w /= max(0.0001, w.x+w.y+w.z);
float3 a = p * 0.00286;
float3 grains = w.x * Texture2DSample(GrainMap,GrainMapSampler,a.yz+float2(.31,.19)).rgb
              + w.y * Texture2DSample(GrainMap,GrainMapSampler,a.zx+float2(.17,.03)).rgb
              + w.z * Texture2DSample(GrainMap,GrainMapSampler,a.xy+float2(.63,.91)).rgb;
float3 b = p * 0.0119;
float3 fines = w.x * Texture2DSample(GrainMap,GrainMapSampler,b.zy+float2(.26,.44)).rgb
             + w.y * Texture2DSample(GrainMap,GrainMapSampler,b.xz+float2(.13,.09)).rgb
             + w.z * Texture2DSample(GrainMap,GrainMapSampler,b.yx+float2(.43,.61)).rgb;
float macro = grains.b-.5;
float chips = grains.r-.55;
float grit = fines.g-.5;
float weather = fines.b-.5;
float dip = length(p)*.021+dot(p,float3(.008,-.006,.003))+.42*macro+.22*chips;
float beds = abs(frac(dip)-.5);
float aa = clamp(fwidth(dip)*.65,.006,.12);
float bed = (1.-smoothstep(.024,.049+aa,beds)) * saturate(.61+2.*weather);
float ridge = abs(macro+.18*weather+.049*chips-.04);
float seam = (1.-smoothstep(.002,.009+min(.055,fwidth(ridge)),ridge)) * saturate(.49+4.*chips);
float pit = smoothstep(.59,.86,fines.g)*smoothstep(.38,.74,grains.g);
float iron = smoothstep(.13,.40,macro-.31*weather);
float3 stone = Tint.rgb * (1.+.45*macro+.50*chips+.31*weather+.34*grit);
stone *= lerp(float3(1.,1.,1.),float3(1.22,.90,.68),iron);
stone = lerp(stone,float3(.81,.764,.704),seam*.59);
stone *= 1.-.39*bed-.21*pit;
float3 albedo = pow(clamp(stone,.024,.94),2.16);
float heightCm = 1.12*macro + .60*chips + .106*weather + .047*grit - .36*bed + .09*seam - .09*pit;
return float4(albedo,heightCm);
""", dict(Point=position, Outward=normal, Tint=color, GrainMap=noise), 4, -1580, -190)

base = node('ComponentMask', -710, -510, r=True, g=True, b=True, a=False)
connect(rock, base, '')
output(base, 'BASE_COLOR')
output(node('Constant', -380, 165, r=.91), 'ROUGHNESS')
output(node('Constant', -380, 245, r=.24), 'SPECULAR')

# Surface-gradient bump mapping in world space avoids tangent discontinuities
# on the deliberately hard-edged, procedurally split fracture planes.
relief = custom('Mineral relief', r"""
float3 n = normalize(Outward);
float3 dx = ddx(Point.xyz), dy = ddy(Point.xyz);
float3 sx = cross(dy,n), sy = cross(n,dx);
float det = dot(dx,sx);
float3 gradient = (ddx(Stone.a)*sx + ddy(Stone.a)*sy) * (sign(det)/max(abs(det),.000001));
return normalize(n-gradient*rsqrt(1.+dot(gradient,gradient)*2.7));
""", dict(Point=position, Outward=normal, Stone=rock), 3, -810, 390)
output(relief, 'NORMAL')
ambient = custom('Indirect starlight', 'return Stone.rgb*float3(.145,.178,.225);',
                 dict(Stone=rock), 3, -810, -200)
output(ambient, 'EMISSIVE_COLOR')
edit.recompile_material(mat)
if not assets.save_loaded_asset(mat, False):
    raise RuntimeError('Failed to save ' + path)
u.log('SUNSKIM GEOLOGY BUILT ' + mat.get_path_name())
