import {V,cellAt,R,cores} from './world.js';
import {route} from './navigation.js';
import {node} from './freight.js';

// The map reads the actual dust mask. Sampling a small local window is
// independent of total map resolution and works over cube-chart seams.
export class Radar {
  constructor(canvas) {
    this.canvas=canvas;
    this.g=canvas.getContext('2d');
    this.texture=document.createElement('canvas');
    this.texture.width=this.texture.height=80;
    this.source=this.texture.getContext('2d');
    this.image=this.source.createImageData(80,80);
    this.next=0;
  }
  draw(s,t) {
    const visible=s.scanTime>0&&!s.flight;
    this.canvas.hidden=!visible;
    if(!visible) {this.next=0;return;}
    this.next-=t;
    if(this.next>0&&t>0) return;
    this.next=.087;
    const right=s.right,front=s.front,span=s.vehicle?51:32,point=V();
    const g=this.g,tex=this.image.data;
    for(let y=0;y<80;y++) for(let x=0;x<80;x++) {
      point.copy(s.up).addScaledVector(right,(x-39.5)*span/40/R).addScaledVector(front,(39.5-y)*span/40/R).normalize();
      const i=cellAt(point),k=4*(y*80+x),dust=s.surface.mask[i]>0;
      tex[k]=dust?132:10;tex[k+1]=dust?87:55;tex[k+2]=dust?112:70;tex[k+3]=255;
    }
    this.source.putImageData(this.image,0,0);
    g.clearRect(0,0,256,256);
    const ring=(r,color,width)=>{
      g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.arc(128,128,r,0,Math.PI*2);g.stroke();
    };
    g.save();
    ring(121,'#091427',12);g.clip();
    g.drawImage(this.texture,7,7,242,242);
    ring(62,'#fff8e64c',1);
    const project=(n,edge=false)=>{
      const a=n.dot(right),b=n.dot(front),m=R*121/span;
      const w=edge?Math.min(m,106/(Math.hypot(a,b)||1)):m;
      return [128+a*w,128-b*w];
    };
    const dot=(n,r,c)=>{
      if(n.dot(s.up)<.94) return;
      const [x,y]=project(n);
      g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill();g.strokeStyle='#071228';g.lineWidth=3;g.stroke();
    };
    for(const n of s.depots) dot(n,9,'#fff8e4');
    for(const l of s.lines) {
      const end=node(s,l.to);
      if(l.n.dot(s.up)<.42||end.dot(s.up)<.42) continue;
      g.strokeStyle='#ff975e';g.lineWidth=4;g.beginPath();g.moveTo(...project(l.n));g.lineTo(...project(end));g.stroke();
      dot(l.n,7,'#ff975e');
    }
    for(let i=0;i<cores.length;i++) if(!s.found[i]) dot(cores[i],7,'#ffd54a');
    for(const p of s.peers.values()) dot(p.up,6,'#6fe4ff');
    if(!s.done) {
      if(!this.route||s.elapsed-this.at>1||this.at>s.elapsed||!s.surface.tileLeft[this.route.i]) {
        this.route=route(s);this.at=s.elapsed;
      }
      if(this.route) {
        const [x,y]=project(this.route.n,true);
        g.beginPath();g.arc(x,y,10,0,Math.PI*2);
        g.strokeStyle='#74ffdc';g.lineWidth=4;g.stroke();
      }
    }
    g.beginPath();g.moveTo(128,110);g.lineTo(140,142);g.lineTo(128,136);g.lineTo(116,142);g.closePath();
    g.fillStyle='#fff8e6';g.fill();g.lineWidth=3;g.strokeStyle='#091528';g.stroke();
    g.restore();ring(121,'#7debdb',3);
  }
}
