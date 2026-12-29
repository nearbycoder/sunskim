"""Run in UnrealEditor-Cmd with -run=pythonscript -script=.../Art/Import.py."""
import unreal as u
from pathlib import Path

here=Path(__file__).resolve().parents[1]/'Sunskim'/'SourceArt'
A=u.AssetToolsHelpers.get_asset_tools()
E=u.EditorAssetLibrary
M=u.MaterialEditingLibrary
dst='/Game/Art'
E.make_directory(dst)
# Keep source names relative when this project moves between PCs.
u.SystemLibrary.execute_console_command(None, 'Interchange.FeatureFlags.Import.PNG 0')
def png(name):
    path=dst+'/'+name
    task=u.AssetImportTask()
    for k,v in dict(automated=True,filename=(here/(name+'.png')).as_posix(),destination_path=dst,replace_existing=True,replace_existing_settings=True,save=False,factory=u.TextureFactory()).items():
        task.set_editor_property(k,v)
    A.import_asset_tasks([task])
    texture=E.load_asset(path)
    if not texture: raise RuntimeError('No texture '+path)
    texture.set_editor_property('srgb',False)
    texture.set_editor_property('compression_settings',u.TextureCompressionSettings.TC_BC7)
    texture.set_editor_property('never_stream',True)
    E.save_loaded_asset(texture,False)
    return texture

def material(name,unlit=False,two=False):
    global mat
    mat=E.load_asset(dst+'/'+name) if E.does_asset_exist(dst+'/'+name) else A.create_asset(name,dst,u.Material,u.MaterialFactoryNew())
    M.delete_all_material_expressions(mat)
    mat.set_editor_property('two_sided',two)
    if unlit:
        mat.set_editor_property('shading_model',u.MaterialShadingModel.MSM_UNLIT)
    return mat
def prop(node,key,out=''):
    if not M.connect_material_property(node,out,getattr(u.MaterialProperty,'MP_'+key)): raise RuntimeError('Material pin '+key)
def node(cls,x,y,**args):
    obj=M.create_material_expression(mat,getattr(u,'MaterialExpression'+cls),x,y)
    for k,v in args.items(): obj.set_editor_property(k,v)
    return obj
def wire(a,b,pin):
    src,out=a if isinstance(a,tuple) else (a,'')
    if not M.connect_material_expressions(src,out,b,pin): raise RuntimeError('Expression connection failed '+str((src,out,b,pin)))
def code(body,inputs,y,channels=3,x=-540):
    allpins=[]
    for key in inputs:
        pin=u.CustomInput()
        pin.set_editor_property('input_name',key)
        allpins.append(pin)
    nodeH=node('Custom',x,y,code=body,inputs=allpins,output_type=getattr(u.CustomMaterialOutputType,'CMOT_FLOAT'+str(channels)))
    for name,val in inputs.items(): wire(val,nodeH,name)
    return nodeH
def done():
    M.recompile_material(mat)
    E.save_loaded_asset(mat,False)
    u.log('SUNSKIM BUILT '+mat.get_path_name())
def sample(tex,uv,y,key=None):
    opt=dict(texture=tex,sampler_type=u.MaterialSamplerType.SAMPLERTYPE_LINEAR_COLOR)
    if key: opt['parameter_name']=key
    val=node('TextureSampleParameter2D' if key else 'TextureSample',-1700,y,**opt)
    if uv: wire(uv,val,'UVs')
    return val
def constant(v,y):
    return node('Constant',-320,y,r=v)
def mask(v,channels,x,y):
    m=node('ComponentMask',x,y,**{a:a in channels for a in 'rgba'})
    wire(v,m,'')
    return m

u.log('SUNSKIM MATERIALS START')
sky=png('Firmament')
grain=png('Grain')
material('M_DeepSpace',True,True)
space=sample(sky,None,0)
prop(code('float3 t = max(0.0,Field); return pow(t,2.13) * (1.10 + 1.9*smoothstep(.86,1.,max(t.x,max(t.y,t.z))));',dict(Field=space),0),'EMISSIVE_COLOR')
done()

material('M_Enamel',False,True)
vc=node('VertexColor',-1300,0)
norm=node('PixelNormalWS',-1280,420)
eye=node('CameraVectorWS',-1300,650)
rgb=code('return pow(max(Coat,0.001),2.16);',dict(Coat=vc),-220,x=-920)
prop(rgb,'BASE_COLOR')
prop(code('return Level > .785 ? .34 : clamp(Level*1.275,.14,.95);',dict(Level=(vc,'A')),180,1),'ROUGHNESS')
prop(code('return Level<.28 ? .34 : .026;',dict(Level=(vc,'A')),355,1),'METALLIC')
prop(code("""
float front=abs(dot(N,E));
float rim=pow(saturate(1-front),3.);
float3 R=reflect(-E,N);
float gloss=1.-smoothstep(.11,.40,Level);
float band=pow(saturate(1.-abs(R.z-.16)*2.3),4.);
float3 fill=rgbPigment*float3(.165,.192,.259);
fill+=rim*(float3(.040,.062,.098)+.059*rgbPigment);
fill+=gloss*(rim*float3(.25,.35,.48)+band*float3(.16,.21,.24)+smoothstep(.08,.10,R.z)*float3(.04,.056,.082));
return fill + rgbPigment*max(0.,(Level*255.-200.)/12.);
""",dict(rgbPigment=rgb,Level=(vc,'A'),N=norm,E=eye),610),'EMISSIVE_COLOR')
done()

material('M_Phosphor',True,True)
vtx=node('VertexColor',-960,0)
prop(code('return pow(max(Tint,.001),2.2)*4.3;',dict(Tint=vtx),0),'EMISSIVE_COLOR')
done()

material('M_Loess',False,True)
uv=node('TextureCoordinate',-2030,-390,coordinate_index=0)
fine=node('TextureCoordinate',-2020,40,coordinate_index=0,u_tiling=15.,v_tiling=15.)
grainSample=sample(grain,fine,45)
field=sample(grain,uv,-401,'AshMask')
vc=node('VertexColor',-1680,470)
# The mask packs the remaining dust and illuminated guide zones at 25cm resolution.
s=code("""
float2 tile = UV * 28.;
float2 q=abs(frac(tile)-.5);
float width=max(.0015,min(.04,max(fwidth(tile.x),fwidth(tile.y))));
float edge=max(q.x,q.y);
float gap=smoothstep(.491-width,.491+width,edge);
float rim=smoothstep(.468-width,.468+width,edge)*(1.-gap);
float2 squares=abs(frac(tile*6.)-.5);
float bars=smoothstep(.472-width*2.,.487+width*2.,max(squares.x,squares.y));
float hash=frac(52.982*frac(dot(floor(tile),float2(.06711,.00584))));
float3 glass=lerp(float3(.015,.048,.105),float3(.031,.191,.24),.13+hash*.6+T.z*.3);
glass+=float3(.02,.065,.078)*bars*(1.-smoothstep(.014,.065,width));
glass=lerp(glass,float3(.52,.27,.089),rim*.86);
glass=lerp(glass,float3(.006,.011,.024),gap*.9);
float grainP=(D.r-.5)*.7+(D.g-.5)*.23;
float cover=T.r+.41*(D.b-.5)+.24*(D.r-.54)+.16*(D.g-.50);
float dust=smoothstep(.35,.64,cover);
float lip=smoothstep(.42,.68,cover)*(1.-smoothstep(.68,.93,cover));
float3 cold=float3(.295,.283,.443);
float3 warm=float3(.626,.492,.501);
float3 base=lerp(cold,warm,saturate(.25+V.g*.65+(D.b-.5)*.27));
float3 tint=lerp(float3(.62,.86,1.29),float3(1.35,.81,.61),V.b);
tint=lerp(tint,float3(1.1,.66,1.2),smoothstep(.42,1.,Ice)*.66);
base=lerp(base,base*tint,.82);
base*=.55+.60*V.r+grainP*1.16+lip*.19;
float3 dark=lerp(float3(.116,.088,.156),float3(.367,.264,.298),.38*V.r+.5*D.r);
float bare=smoothstep(.2,.86,T.b);
base=lerp(base,dark*(.79+grainP*1.5),bare);
float3 result=lerp(glass,base,dust);
result*=1.-.25*(1.-abs(.5-dust)*2.);
return float4(result,dust);
""",dict(UV=uv,D=grainSample,T=field,V=vc,Ice=(vc,'A')),-220,4,-1180)
pigment=mask(s,'rgb',-850,-120)
cover=mask(s,'a',-850,210)
prop(pigment,'BASE_COLOR')
prop(code('return lerp(.32,.91,Dust);',dict(Dust=cover),145,1),'ROUGHNESS')
prop(code('return lerp(.36,.015,Dust);',dict(Dust=cover),290,1),'METALLIC')
# Normal perturbations follow real texture gradients. The glass underneath stays polished.
prop(code("""
float2 du=ddx(UV),dv=ddy(UV);
float det=du.x*dv.y-du.y*dv.x;
float h=(.055*(D.g-.5)+.23*(D.r-.5)+.23*(D.b-.5))*Dust+smoothstep(.12,.92,T.r)*2.65;
float2 slope=float2(ddx(h)*dv.y-ddy(h)*du.y,ddy(h)*du.x-ddx(h)*dv.x);
float2 g=slope*(det<0?-1.:1.)/max(1.e-9,abs(det)*8350.);
return normalize(float3(-clamp(g,-.58,.58),1.));
""",dict(UV=uv,D=grainSample,T=field,Dust=cover),1110,3,-415),'NORMAL')
normal=node('PixelNormalWS',-990,610)
eye=node('CameraVectorWS',-990,850)
pulse=node('ScalarParameter',-980,1050,parameter_name='Survey',default_value=0.)
prop(code("""
float rim=pow(1.-abs(dot(N,E)),4.);
float2 coord=frac(UV*28.);
float2 uv=abs(coord-.5);
float edge=max(uv.x,uv.y);
float stripes=smoothstep(.473,.48,edge)*(1.-smoothstep(.48,.494,edge));
float marks=step(.35,min(uv.x,uv.y));
float random=frac(52.982*frac(dot(floor(UV*28.),float2(.06711,.00584))));
float3 glow=(.35*stripes+.65*stripes*marks)*float3(.15,.94,.79);
float glass=1.-Dust;
float3 base=Coat*float3(.19,.235,.36);
base+=rim*float3(.068,.08,.126);
base+=glass*(glow+float3(.023,.114,.129)*(.18+random*.4)+rim*float3(.05,.22,.30));
base+=Scan*float3(1.2,.35,.04)*Dust*(1.-smoothstep(.2,.65,T.b));
return base;
""",dict(Coat=pigment,Dust=cover,UV=uv,N=normal,E=eye,Scan=pulse,T=field),525),'EMISSIVE_COLOR')
done()
u.log('SUNSKIM MATERIALS READY')
