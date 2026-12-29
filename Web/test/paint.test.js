import {test,expect} from 'bun:test';
import {Shift} from '../src/shift.js';
import {readFleet,meshFactory} from '../src/art.js';
import {Profile,encode,inspect,applySave} from '../src/save.js';
import {CORE_REWARD,CORE_COUNT,GRADES,RANK_CAP} from '../../Campaign/rules.js';
import {enamel,finishes,earned,progress,owned,worn} from '../../Campaign/paint.js';

test('Twelve finishes follow earned objectives and reject invalid or locked choices',()=>{
  const s=new Shift(),peer=s.join(1);
  expect(earned(s)).toBe(1);
  expect(new Set(finishes.map(f=>f.name)).size).toBe(12);
  for(const id of [1,11,12,-1,2.5,'1',Infinity,NaN,{},null]) expect(worn(s,id)).toBe(0);
  for(let i=0;i<CORE_COUNT;i++) {
    s.found[i]=1;
    expect(worn(peer,1)).toBe(1);
    for(let sector=0;sector<6;sector++) {
      const n=Math.min(12,Math.max(0,i+1-12*sector));
      expect(progress(peer,2+sector)).toBe(n);
      expect(owned(s,2+sector)).toBe(n>=6);
    }
    expect(owned(s,10)).toBe(i===CORE_COUNT-1);
  }
  s.ranks.fill(RANK_CAP);s.ranks[0]--;
  s.lines.length=9;
  s.grade=GRADES-1;
  for(const id of [8,9,11]) expect(owned(s,id)).toBeFalse();
  s.lines.length++;s.ranks[0]++;s.grade++;
  expect(earned(peer)).toBe(12);
  for(let i=0;i<12;i++) expect(worn(s,i)).toBe(i);
  expect(worn(s,'1')).toBe(0);
  expect(s.credits).toBe(0);
});

test('Unlocked finishes travel in campaign progress and the chosen finish stays personal',()=>{
  const s=new Shift(),other=new Shift(),data=new Map();
  const profile=new Profile({getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)});
  expect(profile.preferences().paint).toBe(0);
  s.found.fill(1,36,42);
  s.credits=6*CORE_REWARD;
  const save=encode(s);
  s.paint=5;
  profile.savePreferences({paint:s.paint});
  expect(encode(s)).toBe(save);
  const selected=profile.preferences().paint;
  expect(selected).toBe(5);
  expect(worn(other,selected)).toBe(0);
  applySave(other,inspect(other,save));
  expect(worn(other,selected)).toBe(5);
  expect(other.credits).toBe(s.credits);
});

test('Bundled artwork has four enamel zones without recoloring lights, outposts or the courier',async()=>{
  const file=Bun.file(import.meta.dir+'/../../docs/play/assets/fleet.bin');
  const raw=Bun.gunzipSync(new Uint8Array(await file.arrayBuffer()));
  const {meshes}=readFleet(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
  expect(meshes.size).toBe(52);
  const environment=new Set(['Courier','array','beacon','belt','gate','hopper','hub','light','ore','pad']);
  const channels=new Set();
  for(const [key,m] of meshes) {
    const zones=m.attributes.enamelZone.array;
    const details=m.attributes.finish.array;
    expect(zones.length).toBe(m.attributes.position.count);
    expect(zones.some(n=>n>0)).toBe(!environment.has(key)&&!key.startsWith('Garden'));
    expect(zones.some((n,i)=>n&&details[i]>200)).toBeFalse();
    for(const n of zones) channels.add(n);
  }
  expect([...channels].sort()).toEqual([0,1,2,3,4]);
  expect(enamel.size).toBe(10);
  const factory=meshFactory({meshes});
  for(let i=0;i<finishes.length;i++) {
    const mat=factory.finish(i);
    expect(factory.finish(i)).toBe(mat);
    const shader={uniforms:{},vertexShader:'#include <color_vertex>',fragmentShader:''};
    mat.onBeforeCompile(shader);
    if(!i) expect(shader.uniforms.enamelSwatches).toBeUndefined();
    else expect(shader.uniforms.enamelSwatches.value.map(c=>c.getHexString())).toEqual(finishes[i].panels);
  }
});
