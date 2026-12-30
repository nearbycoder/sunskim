import {MAP_SIDE,FACE_PIXELS,grid} from './coverage.js';
import {digits,pad} from './plan.js';

// The guide reads no 3D assets or game state. Chart bytes are block averages
// from the private preview worker. Paint just the visible face, never a URL.
export function paintSector(canvas,chart,index) {
  canvas.width=canvas.height=MAP_SIDE;
  const ctx=canvas.getContext('2d',{alpha:false});
  const tile=ctx.createImageData(MAP_SIDE,MAP_SIDE),rgba=tile.data;
  const start=index*FACE_PIXELS;
  for(let i=0;i<FACE_PIXELS;i++) {
    const v=chart[start+i],offset=i*4;
    const x=i%MAP_SIDE,y=Math.floor(i/MAP_SIDE);
    // The horizontal lines fall on solar glass. Dust uses a separate colour
    // and a plain fill so the tracks remain legible without relying on hue.
    const line=x%22===0||y%22===0?15:0;
    const light=1-(x+y)/(2*MAP_SIDE);
    const d=(v-1)/16;
    rgba[offset]=v?Math.round((22+line)*(1-d)+(218+31*light)*d):20;
    rgba[offset+1]=v?Math.round((93+26*light+line)*(1-d)+(139+36*light)*d):41;
    rgba[offset+2]=v?Math.round((125+26*light+line)*(1-d)+(161+34*light)*d):65;
    rgba[offset+3]=255;
  }
  ctx.putImageData(tile,0,0);
}

export function sweepMap(root,onSelect) {
  const canvas=root.querySelector('canvas'),areas=root.querySelector('.areas');
  const buttons=Array.from({length:12},(_,i)=>{
    const b=document.createElement('button');
    b.type='button';
    b.append(document.createElement('b'));
    b.addEventListener('click',()=>onSelect(i));
    b.addEventListener('keydown',e=>{
      if(e.altKey||e.metaKey||e.ctrlKey) return;
      const next={ArrowLeft:i%4?i-1:i,ArrowRight:i%4!==3?i+1:i,
        ArrowUp:i>=4?i-4:i,ArrowDown:i<8?i+4:i,Home:0,End:11}[e.key];
      if(!Number.isInteger(next)) return;
      e.preventDefault();
      onSelect(next);
      buttons[next].focus();
    });
    return b;
  });
  function show(save,index,sites) {
    root.hidden=!save?.chart;
    if(root.hidden) {
      // Wipe the backing store and accessible labels on Clear preview.
      canvas.width=canvas.height=0;
      areas.replaceChildren();
      for(const b of buttons) {
        b.removeAttribute('aria-label');
        b.removeAttribute('title');
        b.firstChild.textContent='';
      }
      return;
    }
    const {cols,rows}=grid(save.edition==='Windows Unreal');
    areas.style.gridTemplateColumns=cols.map(w=>w+'fr').join(' ');
    areas.style.gridTemplateRows=rows.map(h=>h+'fr').join(' ');
    paintSector(canvas,save.chart,index);
    sites.forEach(({name,left,found,index},i)=>{
      const btn=buttons[i];
      const id=pad(index+1);
      const label=id+' '+name+', '+digits(left)+' dust left, core '+(found?'recovered':'available');
      btn.setAttribute('aria-label',label);
      btn.title=label;
      btn.firstChild.textContent=id;
      btn.classList.toggle('has-core',!found);
    });
    areas.replaceChildren(...buttons);
  }
  function select(index) {
    buttons.forEach((b,i)=>{
      b.tabIndex=i===index?0:-1;
      b.setAttribute('aria-pressed',String(i===index));
    });
  }
  return {show,select};
}
