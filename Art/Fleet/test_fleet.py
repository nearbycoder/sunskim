"""Regression checks for fleet geometry, animation and offscreen presentation.

Run with Python -B Art/Fleet/test_fleet.py from the workspace root.
"""
import json
from math import pi, radians, degrees
import unittest
import numpy as np
from PIL import Image

from fleet import build
from geometry import DEST, QA, X, Y, Z, read_skm, ry, rz
from render import assembly, camera, catalog_cutout, raster, render, CHASE, CLEAN
from rig import RIGS, PARTS, instances
from verify import stats, validate_contract, clearance, runout, view_bounds


class TestFleet(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.keys = [*RIGS, *PARTS]
        cls.meshes = {key: read_skm(DEST/(key+'.skm')) for key in cls.keys}
        cls.report = json.loads((QA/'checks.json').read_text(encoding="utf-8"))

    def test_contract(self):
        self.assertTrue(validate_contract())
        for key, rig in RIGS.items():
            self.assertEqual(len(list(instances(key))),
                             self.report['vehicles'][key]['mesh_instances'])
            self.assertEqual(CHASE[key][0], tuple(rig['camera']['chase'][0]))
            self.assertEqual(CLEAN[key][0], tuple(rig['camera']['clean'][0]))

    def test_reproducible_export(self):
        """Generator and report must agree byte for byte with the shipping meshes."""
        for key in self.keys:
            with self.subTest(key=key):
                v, f = build(key).encode()
                disk_v, disk_f = self.meshes[key]
                self.assertEqual(v.tobytes(), disk_v.tobytes())
                self.assertEqual(f.tobytes(), disk_f.tobytes())
                self.assertEqual(stats(DEST/(key+'.skm')), self.report['files'][key])

    def test_original_transforms(self):
        """Recompute the original five-file art API independently of RigV2.json."""
        for key in ('buggy', 'hover'):
            with self.subTest(key=key):
                scene = assembly(key, .45, 7)
                body, triangles = self.meshes[key]
                self.assertTrue(np.array_equal(body['p'], scene[0][:len(body)]))
                self.assertTrue(np.array_equal(triangles, scene[3][:len(triangles)]))
                index = len(body)
                if key == 'buggy':
                    expected = [('wheel', (x,y,34),
                                 ry(.45*np.sign(y)) @ rz((pi if y<0 else 0) +
                                                          (radians(7) if x>0 else 0)))
                                for x in (-75,57) for y in (-76,76)]
                    expected.extend(('brush',(140,y,10),rz(-.45*np.sign(y)))
                                    for y in (-52.5,52.5))
                else:
                    expected = [('fan',(-4,y,82),rz(.45*np.sign(y))) for y in (-146,146)]
                for part, offset, rotation in expected:
                    v, _ = self.meshes[part]
                    sl = slice(index,index+len(v))
                    np.testing.assert_array_equal((v['p'] @ rotation + offset).astype('f'),scene[0][sl])
                    np.testing.assert_array_equal((v['n'] @ rotation).astype('f'),scene[1][sl])
                    np.testing.assert_array_equal(v['mat'],scene[2][sl])
                    index += len(v)
                self.assertEqual(len(scene[0]), index)

    def test_names_ids_and_static_shapes(self):
        for key,rig in RIGS.items():
            with self.subTest(key=key):
                base=assembly(key,.2)
                for name in [rig['id'],rig['name']]:
                    scene=assembly(name,.2)
                    for a,b in zip(base,scene,strict=True):
                        np.testing.assert_array_equal(a,b)
                self.assertEqual(len(base[-1]),self.report['assembled_triangles'][key])
                self.assertLessEqual(len(base[-1]),50000)
                self.assertLess(int(base[-1].max()), len(base[0]))
        with self.assertRaises(KeyError):
            assembly('unsupported')

    def test_roll_sign_steering_and_drive_phase(self):
        """After one quarter turn every wheel top advances towards the nose."""
        for key,rig in RIGS.items():
            radius=(rig['wheels'] or rig['rotors'])['spinRadiusCm']
            for sign in (-1.,1.):
                steer=sign*rig['steerRad']
                rows=instances(key,steering=degrees(steer),travel_cm=radius*pi/2,work_phase=pi/2)
                for part,pos,rotation,scale in rows:
                    with self.subTest(key=key,part=part,mount=pos):
                        np.testing.assert_allclose(np.linalg.det(rotation),1.,atol=1e-12)
                        if part=='wheel':
                            target=steer if pos[0]>0 else 0.
                            np.testing.assert_allclose(Z@rotation,X@rz(target),atol=1e-12)
                            side=-1. if pos[1]<0 else 1.
                            np.testing.assert_allclose(Y@rotation,side*Y@rz(target),atol=1e-12)
                            self.assertAlmostEqual(pos[2],scale*34.)
                        elif part in ('brush','fan'):
                            group=rig['discs'] or rig['rotors']
                            i=group['mounts'].index(list(pos))
                            np.testing.assert_allclose(X@rotation,Y*group['spinSign'][i],atol=1e-12)
                            np.testing.assert_allclose(Z@rotation,Z,atol=1e-12)

    def test_rotational_clearance(self):
        self.assertLess(runout(self.meshes)*1.4,.025)
        for key in RIGS:
            with self.subTest(key=key):
                bounds=clearance(key,self.meshes)
                self.assertGreater(min(bounds.values()),1.)
                self.assertEqual(bounds,self.report['vehicles'][key]['clearance_cm_capped_at_25'])

    def test_moving_contact(self):
        for key,rig in RIGS.items():
            if not rig['wheels']:
                continue
            for phase in np.linspace(0.,2*pi,19,endpoint=False):
                for part,pos,rotation,scale in instances(key,phase,steering=degrees(rig['steerRad'])):
                    if part not in PARTS:
                        continue
                    v,_=self.meshes[part]
                    z=(v['p'] @ rotation[:,2])*scale+pos[2]
                    self.assertGreaterEqual(z.min(),-.0001)
                    self.assertLess(z.min(),.025 if part=='wheel' else .0001)

    def test_render_front_rear_and_chase(self):
        """Actual rasterized visibility, backface culling and camera coverage."""
        for key,rig in RIGS.items():
            scene=assembly(key,.48)
            for view,preset in [('front',None),('rear',None),('chase',CHASE[key]),
                                ('clean',CLEAN[key])]:
                with self.subTest(key=key,view=view):
                    if preset:
                        view_bounds(scene[0],preset[:2],preset[2])
                    image=render(scene,view,288,162,bg='transparent',chase=preset)
                    alpha=np.array(image.getchannel('A'))
                    self.assertGreater((alpha>0).mean(),.022)
                    self.assertEqual(alpha[[0,-1],:].max(),0)
                    self.assertEqual(alpha[:,[0,-1]].max(),0)
                    self.assertGreater(np.asarray(image)[:,:,:3][alpha>0].std(),18.)

    def test_transparent_catalog_cutouts(self):
        for key in RIGS:
            with self.subTest(key=key):
                image=catalog_cutout(key,(260,160),samples=1,crop=False)
                self.assertEqual(image.mode,'RGBA')
                self.assertEqual(image.size,(260,160))
                self.assertIsNotNone(image.getbbox())
                self.assertEqual(image.getpixel((0,0))[3],0)
                with Image.open(QA/'catalog'/(key+'.png')) as saved:
                    self.assertEqual(saved.mode,'RGBA')
                    self.assertEqual(saved.getbbox(),(0,0,*saved.size))
                    alpha=np.asarray(saved)[:,:,3]
                    self.assertTrue(np.any((alpha>0)&(alpha<255)))
                    self.assertGreater(int((alpha==255).sum()),10000)

    def test_outward_surface_coverage(self):
        """Backface culling must retain the solid surfaces from all six directions.

        Single-sided paint and tire ribs can show at the edge of a silhouette.
        Allow those hairlines while rejecting a reversed body panel or fan foil.
        """
        views=[(1,0,.15),(-1,0,.15),(0,1,.15),(0,-1,.15),(-.001,0,1),(-.001,0,-1)]
        for key in self.keys:
            p,_,_,faces=assembly(key,.48)
            for eye in views:
                with self.subTest(key=key,view=eye):
                    cam=camera(eye)
                    z,_,scale,_=raster(p,faces,cam,(360,256))
                    both,ix,_,_=raster(p,faces,cam,(360,256),two_sided=True)
                    visible=ix>=0
                    lost=(both>z+scale)&visible
                    self.assertLess(lost.sum()/visible.sum(),.0025)

    def test_inspection_boards(self):
        expected={**{k:(2080,1390) for k in RIGS}, 'catalog':(2280,1430),
                  'cameras':(1860,3476), 'contact':(2280,1834), 'hardware':(2016,770)}
        for name,size in expected.items():
            with self.subTest(board=name):
                with Image.open(QA/(name+'.png')) as image:
                    self.assertEqual(image.size,size)
                    self.assertEqual(image.mode,'RGB')
                    image.verify()


if __name__=='__main__':
    unittest.main(verbosity=2)
