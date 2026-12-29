"""Validate the SKM1 exports, web packing, mounts, runout and rotating clearances."""
import json
import hashlib
from itertools import combinations
import numpy as np
from geometry import DEST, QA, read_skm, unit, dot
from rig import CONTRACT, RIGS, PARTS, IDS, assemble, instances


def stats(path):
    v, f = read_skm(path)
    assert 0 < len(v) < 65535 and len(path.stem) < 16, 'outside browser index/key limits'
    assert f.max() < len(v) and len(np.unique(f)) == len(v), 'bad index range'
    assert v.dtype.itemsize == 28
    assert np.isfinite(v['p']).all() and np.isfinite(v['n']).all()
    lengths = np.linalg.norm(v['n'], axis=1)
    assert np.max(abs(lengths-1)) < 1e-5, 'non-unit normal'
    # Detect coincident triangles across material or hard-normal splits too.
    _, points = np.unique(v['p'],axis=0,return_inverse=True)
    sorted_faces = np.sort(points[f],axis=1)
    assert len(np.unique(sorted_faces, axis=0)) == len(f), 'duplicate face'
    a, b, c = v['p'][f].astype(float).transpose(1, 0, 2)
    cross = np.cross(b-a, c-a)
    areas = np.linalg.norm(cross, axis=1)*.5
    assert np.all(areas > 1e-5), 'zero-area triangle'
    ndot = dot(unit(cross)[:, None], v['n'][f])
    assert np.all(ndot > 0), 'normal opposes triangle'
    assert np.sum(dot(a, cross)) > 0, 'negative signed volume'
    # Exercise the exact precision and handedness conversion used by Web/assets.py.
    q = np.rint(v['p']*[16,-16,16])
    assert np.abs(q).max() < 32768, 'web position outside int16'
    q = q.astype('<i2').astype(float)
    n = np.rint(v['n']*[127,-127,127]).astype('i1').astype(float)
    tri = f[:,[0,2,1]].astype('<u2')
    a,b,c = q[tri].transpose(1,0,2)
    product = np.cross(b-a,c-a)
    assert np.all(dot(product,n[tri].sum(1)) > 0), 'collapsed or reversed web face'
    return {'vertices': len(v), 'triangles': len(f), 'bytes': path.stat().st_size,
            'web_geometry_bytes': 13*len(v)+2*f.size,
            'web_min_area_cm2': round(float(np.linalg.norm(product,axis=1).min()/512),6),
            'min_cm': v['p'].min(0).astype(float).round(4).tolist(),
            'max_cm': v['p'].max(0).astype(float).round(4).tolist(),
            'min_area_cm2': round(float(areas.min()), 5),
            'min_normal_dot_face': round(float(ndot.min()), 5),
            'max_unit_normal_error': float(abs(lengths-1).max()),
            'sha256': hashlib.sha256(path.read_bytes()).hexdigest()}


def clip(p, z, sign):
    """Clip a single convex polygon to a constant-height half space."""
    out = []
    a = p[-1]
    for b in p:
        inside = (b[2]-z)*sign >= 0
        if inside != ((a[2]-z)*sign >= 0):
            out.append(a + (b-a)*((z-a[2])/(b[2]-a[2])))
        if inside:
            out.append(b)
        a = b
    return np.asarray(out)


def annulus_clearance(tri, z0, z1, inner, outer, verbose=False):
    """Minimum distance to a swept radial envelope across a height interval.
    Exclude the intentional overlap with a mounting hub inside 'inner'.
    Project the clipped triangles, including their interiors, onto the radial
    plane so a large panel crossing the rotor cannot pass unnoticed.
    """
    tri = tri[(tri[:, :, 2].max(1) > z0) & (tri[:, :, 2].min(1) < z1)]
    limit = outer + 25
    tri = tri[(tri[:, :, :2].max(1) > -limit).all(1) & (tri[:, :, :2].min(1) < limit).all(1)]
    clearance = 25.
    nearest = None
    for face in tri:
        p = clip(clip(face, z0, 1), z1, -1)[:, :2]
        if np.max(dot(p, p)) <= inner**2:
            continue
        b = np.roll(p, -1, axis=0)
        d = b-p
        a = p[:, 0]*b[:, 1] - p[:, 1]*b[:, 0]
        # If the projected polygon is degenerate, only its edges matter.
        if (np.all(a >= 0) or np.all(a <= 0)) and abs(a.sum()) > 1e-9:
            dist = 0.
        else:
            t = np.clip(-dot(p, d)/np.maximum(dot(d, d), 1e-15), 0, 1)
            dist = np.linalg.norm(p+t[:, None]*d, axis=1).min()
        if dist-outer < clearance:
            nearest, clearance = face, dist-outer
    if clearance < 0 and verbose:
        print('Intrusion', clearance, nearest)
    return float(clearance)




def validate_contract():
    """Keep the original rigs compatible while allowing optional scaled instances."""
    expected = {
        1: ('Bumble','buggy',4,2,0), 2: ('Manta','hover',0,0,2),
        3: ('Kestrel','scout',3,1,0), 4: ('Mule','hauler',6,2,0),
        5: ('Strata','combine',4,3,0), 6: ('Aurora','skimmer',0,0,4)
    }
    assert CONTRACT['format']=='SKM1' and CONTRACT['units']=='cm'
    assert len(RIGS)==len(IDS)==len(CONTRACT['vehicles'])==6
    assert set(IDS)==set(expected)
    assert PARTS=={'wheel':{'axis':'Y','radiusCm':34},'brush':{'axis':'Z','radiusCm':50.5},
                   'fan':{'axis':'Z','radiusCm':66.5}}
    assert RIGS['buggy']['wheels']['mounts']==[[x,y,34] for x in (-75,57) for y in (-76,76)]
    assert RIGS['buggy']['discs']['mounts']==[[140,y,10] for y in (-52.5,52.5)]
    assert RIGS['hover']['rotors']['mounts']==[[-4,y,82] for y in (-146,146)]
    assert RIGS['buggy']['discs']['spinSign']==[1,-1]
    assert RIGS['hover']['rotors']['spinSign']==[-1,1]
    assert RIGS['buggy']['steerRad']==.255
    for key,rig in RIGS.items():
        assert CONTRACT['origin']==[0,0,0]
        assert rig['key']==key and IDS[rig['id']]==key
        groups=('wheels','discs','rotors')
        counts=tuple(len(rig[group]['mounts']) if rig[group] else 0 for group in groups)
        assert (rig['name'],key,*counts)==expected[rig['id']]
        assert (rig['mode']=='wheel')==bool(rig['wheels'])
        assert (rig['mode']=='hover')==bool(rig['rotors'])
        assert rig['contactCm'][2]==0 and all(r>0 for r in rig['probeXYCm'])
        assert 0 <= rig['steerRad'] <= .3 and 0 <= rig['bankRad'] < .2
        for group,part in zip(groups,('wheel','brush','fan')):
            moving=rig[group]
            if not moving:
                continue
            assert moving['key']==part
            assert moving['scale']>0 and (rig['id']>2 or moving['scale']==1.)
            radius=PARTS[part]['radiusCm']*moving['scale']
            assert abs(moving['spinRadiusCm']-radius)<1.e-6
            if part!='wheel':
                assert len(moving['mounts'])==len(moving['spinSign'])
                assert set(moving['spinSign']) <= {-1,1}
            if part=='brush':
                mean=np.mean(moving['mounts'],axis=0)
                assert np.allclose(mean[:2],rig['contactCm'][:2])
    return True


def runout(geo):
    """Bound all roll angles, including the gap between adjacent contact points."""
    for key,spec in PARTS.items():
        p=geo[key][0]['p'].astype(float)
        axes=[0,2] if spec['axis']=='Y' else [0,1]
        r=np.linalg.norm(p[:,axes],axis=1)
        assert abs(r.max()-spec['radiusCm'])<1e-4, f'{key} radius changed'
    p=geo['wheel'][0]['p'].astype(float)
    x,y,z=p.T
    rho=np.hypot(x,z)
    assert y.min()>=-13.201 and y.max()<=18.5
    assert rho[y>13.].max()<=29. and rho.max()<=34.0001
    assert np.linalg.norm(p,axis=1).max()<=np.hypot(34.,13.2)
    # Tread corner phases bound continuous runout. For every rotation at least
    # one of them lies within half of the largest gap from downward vertical.
    tread=rho>=33.9999
    phase=np.sort(np.arctan2(z[tread],x[tread]))
    spacing=np.diff(np.r_[phase,phase[0]+2*np.pi]).max()
    gap=34.-rho[tread].min()*np.cos(.5*spacing)
    assert gap*1.4<.25, f'wheel runout {gap:.4f} cm'
    assert abs(geo['brush'][0]['p'][:,2].min()+10.)<1e-5
    # Check that the radial bands used in the clearance calculation contain
    # the actual hardware at their transitions, not just at the tips.
    for key,limits in [('brush',[(-10.,2.7,50.5),(2.7,8.,40.4),(8.,11.6,13.9)]),
                       ('fan',[(-10.,-6.1,17.1),(-6.1,3.5,66.5),(3.5,12.75,17.1)])]:
        verts,faces=geo[key]
        tri=verts['p'][faces].astype(float)
        assert tri[:,:,2].min()>=limits[0][0]-.0001
        assert tri[:,:,2].max()<=limits[-1][1]+.0001
        for z0,z1,r in limits:
            mask=(tri[:,:,2].max(1)>z0)&(tri[:,:,2].min(1)<z1)
            for face in tri[mask]:
                p=clip(clip(face,z0,1),z1,-1)
                assert np.linalg.norm(p[:,:2],axis=1).max()<r+.0001, f'{key} envelope {z0}..{z1}'
    return gap


def clearance(key, geo):
    """All bounds are in cm. Each moving part is checked in its own scaled frame."""
    rig=RIGS[key]
    v,f=geo[key]
    body=v['p'][f].astype(float)
    result={}
    wheels=rig['wheels']
    def record(label, value):
        value=float(value)
        assert value>.1, f'{key} {label} clearance is {value:.4f} cm'
        result[label]=round(min(25.,value),4)
    if wheels:
        scale=wheels['scale']
        angle=rig['steerRad']
        # A sphere encloses the wheel under any yaw. Its projection onto the
        # XZ plane gives a conservative radial bound. The two lateral supports
        # are monotone throughout all the steering ranges used by this fleet.
        radial=np.hypot(34.,13.2)
        inside=13.201*np.cos(angle)+34.0001*np.sin(angle)
        outside=18.5*np.cos(angle)+29.*np.sin(angle)
        assert 0<angle<.3
        for i,(x,y,z) in enumerate(wheels['mounts']):
            assert abs(z-wheels['spinRadiusCm'])<1.e-6, f'{key} wheel contact'
            q=((body-(x,y,z))/scale)[:,:,[0,2,1]]
            if y<0:
                q[:,:,2]*=-1.
            # Intentional axle overlap is confined to a 12 cm central hub.
            record(f'tread_{i}',scale*annulus_clearance(q,-13.201,13.,12.,34.0001))
            record(f'outer_hub_{i}',scale*annulus_clearance(q,13.,18.5,0.,29.))
            if x>0:
                record(f'full_steering_sweep_{i}',scale*annulus_clearance(
                    q,-inside,outside,12.,radial))
        wheel_gap=min(np.linalg.norm(np.subtract(a,b))-2*radial*scale
                      for a,b in combinations(wheels['mounts'],2))
        record('between_wheels',wheel_gap)
        brushes=rig['discs']
        s=brushes['scale']
        for i,(x,y,z) in enumerate(brushes['mounts']):
            assert abs(z-10*s)<1.e-6, f'{key} bristle contact'
            q=(body-(x,y,z))/s
            for label,z0,z1,r0,r1 in [('bristles',-10.,2.7,0.,50.5),
                                       ('brush_cap',2.7,8.,0.,40.4),
                                       ('brush_hub',8.,11.601,9.6,13.9)]:
                record(f'{label}_{i}',s*annulus_clearance(q,z0,z1,r0,r1))
        # Separation along X suffices even at maximum steering angle. At a
        # given brush height a tire cannot occupy its full equatorial radius.
        for label,top,r in [('bristles',12.7,50.5),('cap',21.6,40.4)]:
            def reach(x,y,z):
                return x+np.sqrt((radial*scale)**2-max(0.,z-top*s)**2)
            max_x=max(reach(*p) for p in wheels['mounts'])
            min_x=min(p[0]-r*s for p in brushes['mounts'])
            record(f'tire_to_{label}',min_x-max_x)
    else:
        assert v['p'][:,2].min()>=15., 'hover clearance lost'
        fans=rig['rotors']
        s=fans['scale']
        for i,p in enumerate(fans['mounts']):
            q=(body-p)/s
            record(f'fan_blades_{i}',s*annulus_clearance(q,-6.1,3.5,0.,66.5))
            record(f'fan_motor_{i}',s*annulus_clearance(q,-10.,12.75,16.6,17.1))
    for group in ('discs','rotors'):
        if rig[group] and len(rig[group]['mounts'])>1:
            parts=rig[group]
            record('between_'+group,min(np.linalg.norm(np.subtract(a[:2],b[:2]))
                     for a,b in combinations(parts['mounts'],2))-2*parts['spinRadiusCm'])
    return result


def view_bounds(p, preset, hfov):
    """Independently project the complete vehicle into a normalised 16:9 frame."""
    origin,target=np.array(preset,float)
    eye=unit(origin-target)
    right=unit(np.cross(eye,[0,0,1]))
    down=np.cross(eye,right)
    v=(p-origin)@np.column_stack([right,down,eye])
    assert np.all(v[:,2]<0)
    xy=.5+v[:,:2]*[-.5,-.5*16/9]/np.tan(np.radians(hfov)/2)/v[:,2:]
    assert xy.min()>.025 and xy.max()<.975, 'camera clipping'
    lo,hi=xy.min(0),xy.max(0)
    assert np.all(hi-lo>[.13,.22]), 'subject too small in frame'
    return np.round(np.r_[lo,hi],5).tolist()


def checks():
    validate_contract()
    names=[*RIGS,*PARTS]
    paths={k:DEST/(k+'.skm') for k in names}
    data={k:stats(path) for k,path in paths.items()}
    geo={k:read_skm(path) for k,path in paths.items()}
    gap=runout(geo)
    payload={'files':data,'assembled_triangles':{},'vehicles':{},
             'web_geometry_bytes':sum(v['web_geometry_bytes'] for v in data.values()),
             'contract_version':CONTRACT['version']}
    for key,rig in RIGS.items():
        p,n,mats,f=assemble(geo.__getitem__,key,.48)
        assert len(f)<=50000, f'{key} exceeds the assembled browser budget'
        assert p[:,2].min()>-.0001
        bounds=p.max(0)-p.min(0)
        bounds[2]=p[:,2].max()
        assert np.all(bounds<=np.array(rig['sizeCm'])+.01), f'{key} outside design envelope'
        clear=clearance(key,geo)
        camera=rig['camera']
        views={v:view_bounds(p,camera[v],camera['hfov']) for v in ('chase','clean')}
        # Check both steering locks with independent cleaning and wheel phases.
        for side in (-1,1):
            angle=side*np.degrees(rig['steerRad'])
            scene=assemble(geo.__getitem__,key,steering=angle,travel_cm=87.,work_phase=2.1)
            for view in ('chase','clean'):
                view_bounds(scene[0],camera[view],camera['hfov'])
        moving=rig['wheels'] or rig['rotors']
        payload['assembled_triangles'][key]=len(f)
        payload['vehicles'][key]={
            'id':rig['id'],'name':rig['name'],'mesh_instances':len(list(instances(key))),
            'size_cm_at_phase_0_48':bounds.astype(float).round(3).tolist(),
            'spin_radius_cm':moving['spinRadiusCm'],
            'steering_limit_radians':rig['steerRad'],
            'max_tire_runout_cm':round(float(gap*rig['wheels']['scale']),5) if rig['wheels'] else None,
            'minimum_body_height_cm':round(float(geo[key][0]['p'][:,2].min()),4),
            'clearance_cm_capped_at_25':clear,
            'normalized_frame_xyxy':views
        }
        print(f"{key:9} {len(f):6,d} triangles, minimum clearance {min(clear.values()):.3f} cm",
              flush=True)
    QA.mkdir(parents=True,exist_ok=True)
    (QA/'checks.json').write_text(json.dumps(payload,indent=2)+'\n',encoding='utf-8')
    return payload


if __name__=='__main__':
    checks()
