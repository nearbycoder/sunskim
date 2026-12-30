/*! SUNSKIM | Includes Three.js, copyright 2010-2025 Three.js authors. See THREE-LICENSE.txt */
(()=>{class Ll{constructor(){this.reset(0,0)}reset(t,e){this.period=e?1000/e:0,this.painted=t,this.due=t+this.period}advance(t){let e=(t-this.painted)*0.001;if(e<=0||t+0.45<this.due)return 0;let n=t-this.due;if(n<0.45||n>=this.period-0.45)this.due=t;return this.due+=this.period,this.painted=t,e}}class Dl{constructor(){this.reset()}reset(){this.frames=0,this.time=0,this.fps=0}advance(t){if(this.frames++,this.time+=t,this.time>=0.5)this.fps=this.frames/this.time,this.time=this.frames=0;return this.fps}}function Wu(t,e,n,i){let s=Math.min(60,i||60);if(n<Math.min(44,s*0.85))return Math.max(0.61,t-0.14);if(n>s*57/60)return Math.min(e,t+0.07);return t}var Ci=["Whisk broom","Spin mop","Vortex","Sun lance","Split broom","Twin extractor","Magnetic rake","Plasma array"],Ii=["On foot","Bumble","Manta","Kestrel","Mule","Strata","Aurora"],cs=[["Brush span","Widen every broom and vehicle intake."],["Filter mesh","Process more dust per second on every pass."],["Cargo tank","Pack more dust before each delivery."],["Drive train","Move faster on foot and in every vehicle."],["Jet cells","Extend sustained flight and hover time."],["Heat sinks","Recharge flight cells faster on the ground."],["Servos","Accelerate, turn and brake more sharply."],["Survey lens","Keep dust and core markers active longer."],["Belt frame","Reach more distant relays and hoppers."],["Rollers","Move every shipment along the belts faster."],["Hopper bins","Queue larger shipments on each line."],["Drone optics","Expand the search radius of wing drones."]],ls=(t,e)=>[Ci[t],e,"tool",t],Bs=(t,e)=>[Ii[t],e,"rig",t],xn=[["First light","Sweep, deliver to the relay and tune your kit."],ls(4,"Rake a wider path with a split bristle head."),["Jet boots","Hold jump on foot to fly. Land to recharge.","jet",1.55],["Relay station","Build a permanent shipping point in the field.","relay",1],ls(1,"Twin spinning discs pull in dust at a distance."),["Cinch pack","Carry 4,000 more dust in every load.","cargo",4000],["Transfer spur","Lay three extra conveyors from any inlet.","belts",3],Bs(1,"Drive a four-wheel sweeper with a twin brush."),["Field winding","Extend conveyor reach by 24 metres.","length",24],ls(6,"Lift a broad strip with a magnetic comb."),["Horizon scan","Track cores and dust for 8 extra seconds.","scan",8],["Firefly","A scout drone collects missed dust as you work.","drones",1],["Twin beacons","Build two more field relays.","relay",2],ls(2,"Use suction to reach dust beyond obstacles."),["Capillary liners","Carry 6,000 more dust in each load.","cargo",6000],Bs(3,"Ride a fast trike with tight steering."),["Coil drive","Roll conveyor cargo 3 metres faster per second.","rollers",3],["Low-gravity fins","Extend every boosted flight by 0.9 seconds.","jet",0.9],["Switchyard","Build five more conveyor branches.","belts",5],["Diffuser vanes","Add 9% of base span to every intake.","width",0.09],["Ridge stations","Build two more field relays.","relay",2],["Feeder stacks","Add 60,000 storage to every hopper.","hopper",60000],["Flight leader","A second drone joins the sweep.","drones",1],ls(5,"Draw from a distance with a pair of axial fans."),["Solar fabric","Carry 10,000 more dust in every load.","cargo",1e4],["Servo clutch","Add 14% to steering and brake response.","steer",0.14],Bs(2,"Glide laterally over outcrops on twin lift fans."),["Interchange","Build six more conveyor branches.","belts",6],["Flare packs","Gain 12% more flight charge per second.","regen",0.12],["Sunward link","Extend conveyor reach by 30 metres.","length",30],["Transit domes","Build three more field relays.","relay",3],["Prism wings","Expand drone search by 3 metres.","droneRange",3],ls(3,"Aim a focused beam across a long stretch of glass."),["Flywheel","Add 12% of base speed while boosting.","boost",0.12],["Silo banks","Add 90,000 storage to every hopper.","hopper",90000],["Long haul","Roll conveyor cargo 4 metres faster per second.","rollers",4],Bs(4,"Move heavy loads with a six-wheel hauler."),["Surface link","Build seven more conveyor branches.","belts",7],["Rim mirrors","Add 10% of base span to every intake.","width",0.1],["Moth wing","A third drone recovers missed dust.","drones",1],["Crater stations","Build three more field relays.","relay",3],["Vacuum liners","Carry 14,000 more dust in every load.","cargo",14000],["Rangefinder","Extend handheld reach by 1.5 metres.","reach",1.5],["Lift vanes","Add 1.2 seconds to sustained flight.","jet",1.2],["Span bridge","Extend conveyor reach by 36 metres.","length",36],["Night shift","Track cores and dust for 14 extra seconds.","scan",14],Bs(5,"Strip wide rows with three independent brushes."),["Arterial loop","Build eight more conveyor branches.","belts",8],["Vector drive","Add 15% to steering and brake response.","steer",0.15],["Shelf stations","Build three more field relays.","relay",3],["Flux gate","Roll conveyor cargo 5 metres faster per second.","rollers",5],ls(7,"Project a broad solar field from high above the dust."),["Crown bins","Add 120,000 storage to every hopper.","hopper",120000],["Halo optics","Expand drone search by 4 metres.","droneRange",4],["Vacuum lattice","Carry 18,000 more dust in every load.","cargo",18000],["Sunburst","Add 14% of base speed while boosting.","boost",0.14],["Meridian loop","Build nine more conveyor branches.","belts",9],["Cooled cells","Gain 15% more flight charge per second.","regen",0.15],["Polar stations","Build four more field relays.","relay",4],["Light catcher","Add 14% of base span to every intake.","width",0.14],Bs(6,"Fly on four rotors with the widest intake."),["Causeway","Extend conveyor reach by 45 metres.","length",45],["Overdrive","Roll conveyor cargo 6 metres faster per second.","rollers",6],["Crescent loop","Build eleven more conveyor branches.","belts",11],["High orbit","Add 1.5 seconds to sustained flight.","jet",1.5],["Glass prism","Add 2 m of tool reach and 14 m of drone range.","reach",2,"droneRange",14],["Eclipse stations","Build the last six field relays.","relay",6],["Moon vault","Carry 24,000 more dust in every load.","cargo",24000],["Far side loop","Build the final fourteen conveyor branches.","belts",14],["Star tracker","Expand drone search by 22 metres.","droneRange",22],["Corona vanes","Add 18% of base span to every intake.","width",0.18],["Sweep beacon","Scan 45 s longer and extend drones by 30 m.","scan",45,"droneRange",30],["Vesper restored","The orbital array gathers the last scattered grains."]],hs=Ci.map((t,e)=>e?xn.findIndex((n)=>n[2]==="tool"&&n[3]===e):0),us=Ii.map((t,e)=>e?xn.findIndex((n)=>n[2]==="rig"&&n[3]===e):0),Hr={cargo:0,width:0,steer:0,belts:1,relay:0,jet:0,regen:0,scan:0,drones:0,droneRange:0,rollers:0,hopper:0,length:0,boost:0,reach:0},Qe=xn.map(([,,t,e,n,i])=>{if(t in Hr)Hr[t]+=e;if(n in Hr)Hr[n]+=i;return{...Hr}}),Pi=["Daybreak","Ember Shelf","Ribbon Sea","Blue Hour","Petal Crater","Night Garden"],Xu=[["Relay Plain","Dawn Quay","Beryl Rim","First Steps","Delta Field","Dew Catch","Star Rails","East Pier","Sundial","Kiln Lake","Pale Canyon","Driftglass"],["Red Steps","Furnace","Saffron Bend","Copper Arch","Sparks","Fire Well","Heat Haze","Lava Shelf","South Bend","Brass Gate","Ash Pit","Kindling"],["Ripples","Opal Bank","Salt Flats","The Divide","Foam Pool","Sail Reef","Dry Dock","Moonwake","Rain Chain","Swell","The Sound","Tidal Lock"],["Lapis Mesa","Quiet Pool","Blue Vault","Waterline","Indigo Row","Dusk Point","Cold Steps","Sapphire","The Drop","Wind Chill","Halo Lake","Sky Needle"],["Bud Field","Orchid Bay","Rose Bowl","Pollen Drift","Sunflower","Lotus Lake","Jade Ring","Stem Gate","Sweet Pea","Magnolia","Thistle","Wild Iris"],["Long Shadow","Northstar","Briar Gate","Nightfall","Eclipse","Star Moss","Noon Shade","Quiet Rest","The Lantern","Lullaby","Last Light","The Nursery"]];var vt=1760,qu=54*Math.sqrt(30),Je=72,Hs=12,Rn=192,Ue=Hs*Rn,zs=Ue/Je,ds=12500,Gr=35000,Ul=420,Yu=72;function Ve(t,e){let n=Math.max(0,Math.min(Je,e));return Math.round(t*99*n*(24*Je+76*n)/(1e4*Je*Je))}function Nl(t,e){let n=0,i=Je;while(n<i){let s=n+i+1>>1;if(Ve(t,s)<=e)n=s;else i=s-1}return n}var Fl=(t,e)=>(Ve(t,e+1)-Ve(t,e))/Ul,$u=(t,e)=>e*100>=t*97;function Gs(t,e,n=Nl(t,e)){if(n===Je)return Ue;let i=Ve(t,n);return n*zs+Math.floor((e-i)*zs/(Ve(t,n+1)-i))}function ni(t,e){if(e>=Ue)return 0;let n=Math.floor(e/zs);return Math.max(1,Math.floor((Ve(t,n+1)-Ve(t,n))*78/(100*zs)))}var Li={ToolSpan:[1.36,1.95,2.42,3.24,1.72,2.91,2.31,3.92],RigSpan:[0,2.21,3.48,1.95,3.06,4.11,4.48],ToolReach:[2.22,3.35,5.7,8.65,2.65,6.92,3.84,10.35],RigReach:[0,1.4,1.55,1.51,1.77,2.06,1.65],RigSpeed:[5.25,10.1,14.3,16.2,9.35,10.45,18.05],RigTank:[0,8200,17000,5600,52000,39000,32000],ToolFlow:[0.925,0.953,0.969,0.98,0.94,0.974,0.963,0.99],RigFlow:[0,0.96,0.979,0.967,0.972,0.985,0.993]};function Jo(t){return Qe[t].belts}function Ko(t){return Qe[t].relay}function Zu(t){return Qe[t].drones}function Di(t,e,n){return 6200+295*t+310*e[2]+Qe[t].cargo+Li.RigTank[n]}function Ui(t,e){return 64000+3100*e[10]+Qe[t].hopper}function Vr(t,e,n,i){return(i?Li.RigSpan[i]:Li.ToolSpan[n])*(1+0.00325*e[0]+Qe[t].width)}function Ju(t,e,n){return n?Li.RigReach[n]:Li.ToolReach[e]+Qe[t].reach}function jo(t,e,n,i){return(i?Li.RigFlow[i]:Li.ToolFlow[n])*(0.935+0.065*e[1]/192)}function Qo(t,e,n){return Li.RigSpeed[n]*(1+0.0021*e[3])}function Ku(t,e,n){return(n?1.32:1.58)+Qe[t].boost+0.00045*e[3]}function ta(t,e,n){return(n?1.65:0)+Qe[t].jet+0.015*e[4]}function ea(t,e){return 0.48+Qe[t].regen+0.00275*e[5]}function na(t,e){return 1+Qe[t].steer+0.0023*e[6]}function ia(t,e){return 14+Qe[t].scan+0.18*e[7]}function Vs(t,e){return 56+Qe[t].length+0.52*e[8]}function Wr(t,e){return 5.25+Qe[t].rollers+0.065*e[9]}function Ws(t,e){return 6.6+Qe[t].droneRange+0.052*e[11]}var di=[["Fit evenly","Spread ranks across your least upgraded systems.",[]],["Wide passes","Widen the brush and improve filtration, cargo and steering.",[7,5,3,2]],["Long hauls","Carry more dust and build longer, faster conveyor lines.",[1,1,5,2,1,1,1,1,4,4,3]],["Scouting","Fly for longer and keep the scanner active.",[1,1,1,3,4,3,2,5]]],Qm=di.map(([,,t])=>Array.from({length:Hs},(e,n)=>t[n]||1));function kl(t,e,n){let i=t.slice(),s=Qm[n];for(let r=0;r<e;r++){let o=-1;for(let a=0;a<i.length;a++){if(i[a]>=Rn)continue;if(o<0||(i[a]+1)*s[o]<(i[o]+1)*s[a])o=a}if(o<0)break;i[o]++}return i}function ju({ranks:t,total:e,cleaned:n,grade:i,credits:s}){let r=t.reduce((c,h)=>c+h,0),o=Gs(e,n,i),a=0,l=0;while(r+l<o){let c=ni(e,r+l);if(a+c>s)break;a+=c,l++}return{paid:r,earned:o,canFit:l,cost:a,price:ni(e,r)}}var Sd="180";var wd=0,ac=1,Td=2;var eo=1,wa=2,ii=3,hr=0,dn=1,zn=2,Hi=0,no=1,lc=2,cc=3,hc=4,Ed=5,ur=100,Ad=101,Rd=102,Cd=103,Id=104,Pd=200,Ld=201,Dd=202,Ud=203,Nd=204,Fd=205,kd=206,Od=207,Bd=208,zd=209,Hd=210,Gd=211,Vd=212,Wd=213,Xd=214,Ta=0,Ea=1,Aa=2,io=3,Ra=4,Ca=5,Ia=6,Pa=7,qd=0,Yd=1,$d=2,yi=0,Zd=1,Jd=2,Kd=3,jd=4,Qd=5,tf=6,ef=7;var dr=301,vs=302,La=303,Da=304,so=306,Ua=1000,nf=1001,sf=1002,fr=1003,rf=1004;var ro=1005;var bi=1006,Na=1007;var pr=1008;var Gi=1009,of=1010,af=1011,oo=1012,uc=1013,mr=1014,Vi=1015,ao=1016,dc=1017,fc=1018,gr=1020,lf=35902,cf=35899,hf=1021,uf=1022,si=1023,Fa=1026,lo=1027,co=1028,pc=1029,df=1030,mc=1031;var gc=1033,ka=33776,Oa=33777,Ba=33778,za=33779,vc=35840,_c=35841,xc=35842,yc=35843,bc=36196,Mc=37492,Sc=37496,wc=37808,Tc=37809,Ec=37810,Ac=37811,Rc=37812,Cc=37813,Ic=37814,Pc=37815,Lc=37816,Dc=37817,Uc=37818,Nc=37819,Fc=37820,kc=37821,Oc=36492,Bc=36494,zc=36495,Hc=36283,Gc=36284,Vc=36285,Wc=36286;var ff=3201;var pf=0,mf=1,_s="",Ha="srgb",ho="srgb-linear",Xc="linear",me="srgb";var gf=512,vf=513,_f=514,qc=515,xf=516,yf=517,bf=518,Mf=519;var Yc=35048;var $c="300 es",Zc=2000;class Wi{addEventListener(t,e){if(this._listeners===void 0)this._listeners={};let n=this._listeners;if(n[t]===void 0)n[t]=[];if(n[t].indexOf(e)===-1)n[t].push(e)}hasEventListener(t,e){let n=this._listeners;if(n===void 0)return!1;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let i=n[t];if(i!==void 0){let s=i.indexOf(e);if(s!==-1)i.splice(s,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let i=n.slice(0);for(let s=0,r=i.length;s<r;s++)i[s].call(this,t);t.target=null}}}var tn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Qu=1234567,jr=Math.PI/180,ar=180/Math.PI;function vr(){let t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(tn[t&255]+tn[t>>8&255]+tn[t>>16&255]+tn[t>>24&255]+"-"+tn[e&255]+tn[e>>8&255]+"-"+tn[e>>16&15|64]+tn[e>>24&255]+"-"+tn[n&63|128]+tn[n>>8&255]+"-"+tn[n>>16&255]+tn[n>>24&255]+tn[i&255]+tn[i>>8&255]+tn[i>>16&255]+tn[i>>24&255]).toLowerCase()}function Zt(t,e,n){return Math.max(e,Math.min(n,t))}function Jc(t,e){return(t%e+e)%e}function tg(t,e,n,i,s){return i+(t-e)*(s-i)/(n-e)}function eg(t,e,n){if(t!==e)return(n-t)/(e-t);else return 0}function Qr(t,e,n){return(1-n)*t+n*e}function ng(t,e,n,i){return Qr(t,e,1-Math.exp(-n*i))}function ig(t,e=1){return e-Math.abs(Jc(t,e*2)-e)}function sg(t,e,n){if(t<=e)return 0;if(t>=n)return 1;return t=(t-e)/(n-e),t*t*(3-2*t)}function rg(t,e,n){if(t<=e)return 0;if(t>=n)return 1;return t=(t-e)/(n-e),t*t*t*(t*(t*6-15)+10)}function og(t,e){return t+Math.floor(Math.random()*(e-t+1))}function ag(t,e){return t+Math.random()*(e-t)}function lg(t){return t*(0.5-Math.random())}function cg(t){if(t!==void 0)Qu=t;let e=Qu+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function hg(t){return t*jr}function ug(t){return t*ar}function dg(t){return(t&t-1)===0&&t!==0}function fg(t){return Math.pow(2,Math.ceil(Math.log(t)/Math.LN2))}function pg(t){return Math.pow(2,Math.floor(Math.log(t)/Math.LN2))}function mg(t,e,n,i,s){let{cos:r,sin:o}=Math,a=r(n/2),l=o(n/2),c=r((e+i)/2),h=o((e+i)/2),u=r((e-i)/2),d=o((e-i)/2),f=r((i-e)/2),g=o((i-e)/2);switch(s){case"XYX":t.set(a*h,l*u,l*d,a*c);break;case"YZY":t.set(l*d,a*h,l*u,a*c);break;case"ZXZ":t.set(l*u,l*d,a*h,a*c);break;case"XZX":t.set(a*h,l*g,l*f,a*c);break;case"YXY":t.set(l*f,a*h,l*g,a*c);break;case"ZYZ":t.set(l*g,l*f,a*h,a*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function rr(t,e){switch(e.constructor){case Float32Array:return t;case Uint32Array:return t/4294967295;case Uint16Array:return t/65535;case Uint8Array:return t/255;case Int32Array:return Math.max(t/2147483647,-1);case Int16Array:return Math.max(t/32767,-1);case Int8Array:return Math.max(t/127,-1);default:throw Error("Invalid component type.")}}function un(t,e){switch(e.constructor){case Float32Array:return t;case Uint32Array:return Math.round(t*4294967295);case Uint16Array:return Math.round(t*65535);case Uint8Array:return Math.round(t*255);case Int32Array:return Math.round(t*2147483647);case Int16Array:return Math.round(t*32767);case Int8Array:return Math.round(t*127);default:throw Error("Invalid component type.")}}var xs={DEG2RAD:jr,RAD2DEG:ar,generateUUID:vr,clamp:Zt,euclideanModulo:Jc,mapLinear:tg,inverseLerp:eg,lerp:Qr,damp:ng,pingpong:ig,smoothstep:sg,smootherstep:rg,randInt:og,randFloat:ag,randFloatSpread:lg,seededRandom:cg,degToRad:hg,radToDeg:ug,isPowerOfTwo:dg,ceilPowerOfTwo:fg,floorPowerOfTwo:pg,setQuaternionFromProperEuler:mg,normalize:un,denormalize:rr};class Vt{constructor(t=0,e=0){Vt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Zt(this.x,t.x,e.x),this.y=Zt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Zt(this.x,t,e),this.y=Zt(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Zt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Zt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),i=Math.sin(e),s=this.x-t.x,r=this.y-t.y;return this.x=s*n-r*i+t.x,this.y=s*i+r*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class rn{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,s,r,o){let a=n[i+0],l=n[i+1],c=n[i+2],h=n[i+3],u=s[r+0],d=s[r+1],f=s[r+2],g=s[r+3];if(o===0){t[e+0]=a,t[e+1]=l,t[e+2]=c,t[e+3]=h;return}if(o===1){t[e+0]=u,t[e+1]=d,t[e+2]=f,t[e+3]=g;return}if(h!==g||a!==u||l!==d||c!==f){let v=1-o,m=a*u+l*d+c*f+h*g,p=m>=0?1:-1,w=1-m*m;if(w>Number.EPSILON){let S=Math.sqrt(w),R=Math.atan2(S,m*p);v=Math.sin(v*R)/S,o=Math.sin(o*R)/S}let _=o*p;if(a=a*v+u*_,l=l*v+d*_,c=c*v+f*_,h=h*v+g*_,v===1-o){let S=1/Math.sqrt(a*a+l*l+c*c+h*h);a*=S,l*=S,c*=S,h*=S}}t[e]=a,t[e+1]=l,t[e+2]=c,t[e+3]=h}static multiplyQuaternionsFlat(t,e,n,i,s,r){let o=n[i],a=n[i+1],l=n[i+2],c=n[i+3],h=s[r],u=s[r+1],d=s[r+2],f=s[r+3];return t[e]=o*f+c*h+a*d-l*u,t[e+1]=a*f+c*u+l*h-o*d,t[e+2]=l*f+c*d+o*u-a*h,t[e+3]=c*f-o*h-a*u-l*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let{_x:n,_y:i,_z:s,_order:r}=t,{cos:o,sin:a}=Math,l=o(n/2),c=o(i/2),h=o(s/2),u=a(n/2),d=a(i/2),f=a(s/2);switch(r){case"XYZ":this._x=u*c*h+l*d*f,this._y=l*d*h-u*c*f,this._z=l*c*f+u*d*h,this._w=l*c*h-u*d*f;break;case"YXZ":this._x=u*c*h+l*d*f,this._y=l*d*h-u*c*f,this._z=l*c*f-u*d*h,this._w=l*c*h+u*d*f;break;case"ZXY":this._x=u*c*h-l*d*f,this._y=l*d*h+u*c*f,this._z=l*c*f+u*d*h,this._w=l*c*h-u*d*f;break;case"ZYX":this._x=u*c*h-l*d*f,this._y=l*d*h+u*c*f,this._z=l*c*f-u*d*h,this._w=l*c*h+u*d*f;break;case"YZX":this._x=u*c*h+l*d*f,this._y=l*d*h+u*c*f,this._z=l*c*f-u*d*h,this._w=l*c*h-u*d*f;break;case"XZY":this._x=u*c*h-l*d*f,this._y=l*d*h-u*c*f,this._z=l*c*f+u*d*h,this._w=l*c*h+u*d*f;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+r)}if(e===!0)this._onChangeCallback();return this}setFromAxisAngle(t,e){let n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],i=e[4],s=e[8],r=e[1],o=e[5],a=e[9],l=e[2],c=e[6],h=e[10],u=n+o+h;if(u>0){let d=0.5/Math.sqrt(u+1);this._w=0.25/d,this._x=(c-a)*d,this._y=(s-l)*d,this._z=(r-i)*d}else if(n>o&&n>h){let d=2*Math.sqrt(1+n-o-h);this._w=(c-a)/d,this._x=0.25*d,this._y=(i+r)/d,this._z=(s+l)/d}else if(o>h){let d=2*Math.sqrt(1+o-n-h);this._w=(s-l)/d,this._x=(i+r)/d,this._y=0.25*d,this._z=(a+c)/d}else{let d=2*Math.sqrt(1+h-n-o);this._w=(r-i)/d,this._x=(s+l)/d,this._y=(a+c)/d,this._z=0.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;if(n<0.00000001)if(n=0,Math.abs(t.x)>Math.abs(t.z))this._x=-t.y,this._y=t.x,this._z=0,this._w=n;else this._x=0,this._y=-t.z,this._z=t.y,this._w=n;else this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n;return this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Zt(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();if(t===0)this._x=0,this._y=0,this._z=0,this._w=1;else t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t;return this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let{_x:n,_y:i,_z:s,_w:r}=t,{_x:o,_y:a,_z:l,_w:c}=e;return this._x=n*c+r*o+i*l-s*a,this._y=i*c+r*a+s*o-n*l,this._z=s*c+r*l+n*a-i*o,this._w=r*c-n*o-i*a-s*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,i=this._y,s=this._z,r=this._w,o=r*t._w+n*t._x+i*t._y+s*t._z;if(o<0)this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o;else this.copy(t);if(o>=1)return this._w=r,this._x=n,this._y=i,this._z=s,this;let a=1-o*o;if(a<=Number.EPSILON){let d=1-e;return this._w=d*r+e*this._w,this._x=d*n+e*this._x,this._y=d*i+e*this._y,this._z=d*s+e*this._z,this.normalize(),this}let l=Math.sqrt(a),c=Math.atan2(l,o),h=Math.sin((1-e)*c)/l,u=Math.sin(e*c)/l;return this._w=r*h+this._w*u,this._x=n*h+this._x*u,this._y=i*h+this._y*u,this._z=s*h+this._z*u,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),s*Math.sin(e),s*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class D{constructor(t=0,e=0,n=0){D.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){if(n===void 0)n=this.z;return this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(td.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(td.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,i=this.z,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6]*i,this.y=s[1]*e+s[4]*n+s[7]*i,this.z=s[2]*e+s[5]*n+s[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,s=t.elements,r=1/(s[3]*e+s[7]*n+s[11]*i+s[15]);return this.x=(s[0]*e+s[4]*n+s[8]*i+s[12])*r,this.y=(s[1]*e+s[5]*n+s[9]*i+s[13])*r,this.z=(s[2]*e+s[6]*n+s[10]*i+s[14])*r,this}applyQuaternion(t){let e=this.x,n=this.y,i=this.z,{x:s,y:r,z:o,w:a}=t,l=2*(r*i-o*n),c=2*(o*e-s*i),h=2*(s*n-r*e);return this.x=e+a*l+r*h-o*c,this.y=n+a*c+o*l-s*h,this.z=i+a*h+s*c-r*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,i=this.z,s=t.elements;return this.x=s[0]*e+s[4]*n+s[8]*i,this.y=s[1]*e+s[5]*n+s[9]*i,this.z=s[2]*e+s[6]*n+s[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Zt(this.x,t.x,e.x),this.y=Zt(this.y,t.y,e.y),this.z=Zt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Zt(this.x,t,e),this.y=Zt(this.y,t,e),this.z=Zt(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Zt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let{x:n,y:i,z:s}=t,{x:r,y:o,z:a}=e;return this.x=i*a-s*o,this.y=s*r-n*a,this.z=n*o-i*r,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Ol.copy(this).projectOnVector(t),this.sub(Ol)}reflect(t){return this.sub(Ol.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Zt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}var Ol=new D,td=new rn;class Gt{constructor(t,e,n,i,s,r,o,a,l){if(Gt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0)this.set(t,e,n,i,s,r,o,a,l)}set(t,e,n,i,s,r,o,a,l){let c=this.elements;return c[0]=t,c[1]=i,c[2]=o,c[3]=e,c[4]=s,c[5]=a,c[6]=n,c[7]=r,c[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,s=this.elements,r=n[0],o=n[3],a=n[6],l=n[1],c=n[4],h=n[7],u=n[2],d=n[5],f=n[8],g=i[0],v=i[3],m=i[6],p=i[1],w=i[4],_=i[7],S=i[2],R=i[5],T=i[8];return s[0]=r*g+o*p+a*S,s[3]=r*v+o*w+a*R,s[6]=r*m+o*_+a*T,s[1]=l*g+c*p+h*S,s[4]=l*v+c*w+h*R,s[7]=l*m+c*_+h*T,s[2]=u*g+d*p+f*S,s[5]=u*v+d*w+f*R,s[8]=u*m+d*_+f*T,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],r=t[4],o=t[5],a=t[6],l=t[7],c=t[8];return e*r*c-e*o*l-n*s*c+n*o*a+i*s*l-i*r*a}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],r=t[4],o=t[5],a=t[6],l=t[7],c=t[8],h=c*r-o*l,u=o*a-c*s,d=l*s-r*a,f=e*h+n*u+i*d;if(f===0)return this.set(0,0,0,0,0,0,0,0,0);let g=1/f;return t[0]=h*g,t[1]=(i*l-c*n)*g,t[2]=(o*n-i*r)*g,t[3]=u*g,t[4]=(c*e-i*a)*g,t[5]=(i*s-o*e)*g,t[6]=d*g,t[7]=(n*a-l*e)*g,t[8]=(r*e-n*s)*g,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,s,r,o){let a=Math.cos(s),l=Math.sin(s);return this.set(n*a,n*l,-n*(a*r+l*o)+r+t,-i*l,i*a,-i*(-l*r+a*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(Bl.makeScale(t,e)),this}rotate(t){return this.premultiply(Bl.makeRotation(-t)),this}translate(t,e){return this.premultiply(Bl.makeTranslation(t,e)),this}makeTranslation(t,e){if(t.isVector2)this.set(1,0,t.x,0,1,t.y,0,0,1);else this.set(1,0,t,0,1,e,0,0,1);return this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}var Bl=new Gt;function Kc(t){for(let e=t.length-1;e>=0;--e)if(t[e]>=65535)return!0;return!1}function lr(t){return document.createElementNS("http://www.w3.org/1999/xhtml",t)}function Sf(){let t=lr("canvas");return t.style.display="block",t}var ed={};function cr(t){if(t in ed)return;ed[t]=!0,console.warn(t)}function wf(t,e,n){return new Promise(function(i,s){function r(){switch(t.clientWaitSync(e,t.SYNC_FLUSH_COMMANDS_BIT,0)){case t.WAIT_FAILED:s();break;case t.TIMEOUT_EXPIRED:setTimeout(r,n);break;default:i()}}setTimeout(r,n)})}var nd=new Gt().set(0.4123908,0.3575843,0.1804808,0.212639,0.7151687,0.0721923,0.0193308,0.1191948,0.9505322),id=new Gt().set(3.2409699,-1.5373832,-0.4986108,-0.9692436,1.8759675,0.0415551,0.0556301,-0.203977,1.0569715);function gg(){let t={enabled:!0,workingColorSpace:"srgb-linear",spaces:{},convert:function(s,r,o){if(this.enabled===!1||r===o||!r||!o)return s;if(this.spaces[r].transfer==="srgb")s.r=xi(s.r),s.g=xi(s.g),s.b=xi(s.b);if(this.spaces[r].primaries!==this.spaces[o].primaries)s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ);if(this.spaces[o].transfer==="srgb")s.r=or(s.r),s.g=or(s.g),s.b=or(s.b);return s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){if(s==="")return"linear";return this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return cr("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),t.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return cr("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),t.colorSpaceToWorking(s,r)}},e=[0.64,0.33,0.3,0.6,0.15,0.06],n=[0.2126,0.7152,0.0722],i=[0.3127,0.329];return t.define({["srgb-linear"]:{primaries:e,whitePoint:i,transfer:"linear",toXYZ:nd,fromXYZ:id,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:"srgb"},outputColorSpaceConfig:{drawingBufferColorSpace:"srgb"}},["srgb"]:{primaries:e,whitePoint:i,transfer:"srgb",toXYZ:nd,fromXYZ:id,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:"srgb"}}}),t}var jt=gg();function xi(t){return t<0.04045?t*0.0773993808:Math.pow(t*0.9478672986+0.0521327014,2.4)}function or(t){return t<0.0031308?t*12.92:1.055*Math.pow(t,0.41666)-0.055}var Xs;class jc{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src))return t.src;if(typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{if(Xs===void 0)Xs=lr("canvas");Xs.width=t.width,Xs.height=t.height;let i=Xs.getContext("2d");if(t instanceof ImageData)i.putImageData(t,0,0);else i.drawImage(t,0,0,t.width,t.height);n=Xs}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=lr("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let i=n.getImageData(0,0,t.width,t.height),s=i.data;for(let r=0;r<s.length;r++)s[r]=xi(s[r]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)if(e instanceof Uint8Array||e instanceof Uint8ClampedArray)e[n]=Math.floor(xi(e[n]/255)*255);else e[n]=xi(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}var vg=0;class uo{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:vg++}),this.uuid=vr(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;if(typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement)t.set(e.videoWidth,e.videoHeight,0);else if(e instanceof VideoFrame)t.set(e.displayHeight,e.displayWidth,0);else if(e!==null)t.set(e.width,e.height,e.depth||0);else t.set(0,0,0);return t}set needsUpdate(t){if(t===!0)this.version++}toJSON(t){let e=t===void 0||typeof t==="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let s;if(Array.isArray(i)){s=[];for(let r=0,o=i.length;r<o;r++)if(i[r].isDataTexture)s.push(zl(i[r].image));else s.push(zl(i[r]))}else s=zl(i);n.url=s}if(!e)t.images[this.uuid]=n;return n}}function zl(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap)return jc.getDataURL(t);else if(t.data)return{data:Array.from(t.data),width:t.width,height:t.height,type:t.data.constructor.name};else return console.warn("THREE.Texture: Unable to serialize Texture."),{}}var _g=0,Hl=new D;class Ke extends Wi{constructor(t=Ke.DEFAULT_IMAGE,e=Ke.DEFAULT_MAPPING,n=1001,i=1001,s=1006,r=1008,o=1023,a=1009,l=Ke.DEFAULT_ANISOTROPY,c=""){super();this.isTexture=!0,Object.defineProperty(this,"id",{value:_g++}),this.uuid=vr(),this.name="",this.source=new uo(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=s,this.minFilter=r,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=a,this.offset=new Vt(0,0),this.repeat=new Vt(1,1),this.center=new Vt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Gt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=c,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=t&&t.depth&&t.depth>1?!0:!1,this.pmremVersion=0}get width(){return this.source.getSize(Hl).x}get height(){return this.source.getSize(Hl).y}get depth(){return this.source.getSize(Hl).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);continue}if(i&&n&&(i.isVector2&&n.isVector2))i.copy(n);else if(i&&n&&(i.isVector3&&n.isVector3))i.copy(n);else if(i&&n&&(i.isMatrix3&&n.isMatrix3))i.copy(n);else this[e]=n}}toJSON(t){let e=t===void 0||typeof t==="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};if(Object.keys(this.userData).length>0)n.userData=this.userData;if(!e)t.textures[this.uuid]=n;return n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==300)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case 1000:t.x=t.x-Math.floor(t.x);break;case 1001:t.x=t.x<0?0:1;break;case 1002:if(Math.abs(Math.floor(t.x)%2)===1)t.x=Math.ceil(t.x)-t.x;else t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case 1000:t.y=t.y-Math.floor(t.y);break;case 1001:t.y=t.y<0?0:1;break;case 1002:if(Math.abs(Math.floor(t.y)%2)===1)t.y=Math.ceil(t.y)-t.y;else t.y=t.y-Math.floor(t.y);break}if(this.flipY)t.y=1-t.y;return t}set needsUpdate(t){if(t===!0)this.version++,this.source.needsUpdate=!0}set needsPMREMUpdate(t){if(t===!0)this.pmremVersion++}}Ke.DEFAULT_IMAGE=null;Ke.DEFAULT_MAPPING=300;Ke.DEFAULT_ANISOTROPY=1;class ne{constructor(t=0,e=0,n=0,i=1){ne.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,s=this.w,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i+r[12]*s,this.y=r[1]*e+r[5]*n+r[9]*i+r[13]*s,this.z=r[2]*e+r[6]*n+r[10]*i+r[14]*s,this.w=r[3]*e+r[7]*n+r[11]*i+r[15]*s,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);if(e<0.0001)this.x=1,this.y=0,this.z=0;else this.x=t.x/e,this.y=t.y/e,this.z=t.z/e;return this}setAxisAngleFromRotationMatrix(t){let e,n,i,s,r=0.01,o=0.1,a=t.elements,l=a[0],c=a[4],h=a[8],u=a[1],d=a[5],f=a[9],g=a[2],v=a[6],m=a[10];if(Math.abs(c-u)<0.01&&Math.abs(h-g)<0.01&&Math.abs(f-v)<0.01){if(Math.abs(c+u)<0.1&&Math.abs(h+g)<0.1&&Math.abs(f+v)<0.1&&Math.abs(l+d+m-3)<0.1)return this.set(1,0,0,0),this;e=Math.PI;let w=(l+1)/2,_=(d+1)/2,S=(m+1)/2,R=(c+u)/4,T=(h+g)/4,E=(f+v)/4;if(w>_&&w>S)if(w<0.01)n=0,i=0.707106781,s=0.707106781;else n=Math.sqrt(w),i=R/n,s=T/n;else if(_>S)if(_<0.01)n=0.707106781,i=0,s=0.707106781;else i=Math.sqrt(_),n=R/i,s=E/i;else if(S<0.01)n=0.707106781,i=0.707106781,s=0;else s=Math.sqrt(S),n=T/s,i=E/s;return this.set(n,i,s,e),this}let p=Math.sqrt((v-f)*(v-f)+(h-g)*(h-g)+(u-c)*(u-c));if(Math.abs(p)<0.001)p=1;return this.x=(v-f)/p,this.y=(h-g)/p,this.z=(u-c)/p,this.w=Math.acos((l+d+m-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Zt(this.x,t.x,e.x),this.y=Zt(this.y,t.y,e.y),this.z=Zt(this.z,t.z,e.z),this.w=Zt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Zt(this.x,t,e),this.y=Zt(this.y,t,e),this.z=Zt(this.z,t,e),this.w=Zt(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Zt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Qc extends Wi{constructor(t=1,e=1,n={}){super();n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:1006,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new ne(0,0,t,e),this.scissorTest=!1,this.viewport=new ne(0,0,t,e);let i={width:t,height:e,depth:n.depth},s=new Ke(i);this.textures=[];let r=n.count;for(let o=0;o<r;o++)this.textures[o]=s.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(t={}){let e={minFilter:1006,generateMipmaps:!1,flipY:!1,internalFormat:null};if(t.mapping!==void 0)e.mapping=t.mapping;if(t.wrapS!==void 0)e.wrapS=t.wrapS;if(t.wrapT!==void 0)e.wrapT=t.wrapT;if(t.wrapR!==void 0)e.wrapR=t.wrapR;if(t.magFilter!==void 0)e.magFilter=t.magFilter;if(t.minFilter!==void 0)e.minFilter=t.minFilter;if(t.format!==void 0)e.format=t.format;if(t.type!==void 0)e.type=t.type;if(t.anisotropy!==void 0)e.anisotropy=t.anisotropy;if(t.colorSpace!==void 0)e.colorSpace=t.colorSpace;if(t.flipY!==void 0)e.flipY=t.flipY;if(t.generateMipmaps!==void 0)e.generateMipmaps=t.generateMipmaps;if(t.internalFormat!==void 0)e.internalFormat=t.internalFormat;for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){if(this._depthTexture!==null)this._depthTexture.renderTarget=null;if(t!==null)t.renderTarget=this;this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let i=0,s=this.textures.length;i<s;i++)this.textures[i].image.width=t,this.textures[i].image.height=e,this.textures[i].image.depth=n,this.textures[i].isArrayTexture=this.textures[i].image.depth>1;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let i=Object.assign({},t.textures[e].image);this.textures[e].source=new uo(i)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null)this.depthTexture=t.depthTexture.clone();return this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Mi extends Qc{constructor(t=1,e=1,n={}){super(t,e,n);this.isWebGLRenderTarget=!0}}class Ga extends Ke{constructor(t=null,e=1,n=1,i=1){super(null);this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class th extends Ke{constructor(t=null,e=1,n=1,i=1){super(null);this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Si{constructor(t=new D(1/0,1/0,1/0),e=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Vn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Vn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Vn.copy(e).multiplyScalar(0.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(0.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let s=n.getAttribute("position");if(e===!0&&s!==void 0&&t.isInstancedMesh!==!0)for(let r=0,o=s.count;r<o;r++){if(t.isMesh===!0)t.getVertexPosition(r,Vn);else Vn.fromBufferAttribute(s,r);Vn.applyMatrix4(t.matrixWorld),this.expandByPoint(Vn)}else{if(t.boundingBox!==void 0){if(t.boundingBox===null)t.computeBoundingBox();sa.copy(t.boundingBox)}else{if(n.boundingBox===null)n.computeBoundingBox();sa.copy(n.boundingBox)}sa.applyMatrix4(t.matrixWorld),this.union(sa)}}let i=t.children;for(let s=0,r=i.length;s<r;s++)this.expandByObject(i[s],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Vn),Vn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;if(t.normal.x>0)e=t.normal.x*this.min.x,n=t.normal.x*this.max.x;else e=t.normal.x*this.max.x,n=t.normal.x*this.min.x;if(t.normal.y>0)e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y;else e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y;if(t.normal.z>0)e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z;else e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z;return e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Xr),ra.subVectors(this.max,Xr),qs.subVectors(t.a,Xr),Ys.subVectors(t.b,Xr),$s.subVectors(t.c,Xr),Ni.subVectors(Ys,qs),Fi.subVectors($s,Ys),fs.subVectors(qs,$s);let e=[0,-Ni.z,Ni.y,0,-Fi.z,Fi.y,0,-fs.z,fs.y,Ni.z,0,-Ni.x,Fi.z,0,-Fi.x,fs.z,0,-fs.x,-Ni.y,Ni.x,0,-Fi.y,Fi.x,0,-fs.y,fs.x,0];if(!Gl(e,qs,Ys,$s,ra))return!1;if(e=[1,0,0,0,1,0,0,0,1],!Gl(e,qs,Ys,$s,ra))return!1;return oa.crossVectors(Ni,Fi),e=[oa.x,oa.y,oa.z],Gl(e,qs,Ys,$s,ra)}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Vn).distanceTo(t)}getBoundingSphere(t){if(this.isEmpty())t.makeEmpty();else this.getCenter(t.center),t.radius=this.getSize(Vn).length()*0.5;return t}intersect(t){if(this.min.max(t.min),this.max.min(t.max),this.isEmpty())this.makeEmpty();return this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){if(this.isEmpty())return this;return fi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),fi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),fi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),fi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),fi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),fi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),fi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),fi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(fi),this}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}}var fi=[new D,new D,new D,new D,new D,new D,new D,new D],Vn=new D,sa=new Si,qs=new D,Ys=new D,$s=new D,Ni=new D,Fi=new D,fs=new D,Xr=new D,ra=new D,oa=new D,ps=new D;function Gl(t,e,n,i,s){for(let r=0,o=t.length-3;r<=o;r+=3){ps.fromArray(t,r);let a=s.x*Math.abs(ps.x)+s.y*Math.abs(ps.y)+s.z*Math.abs(ps.z),l=e.dot(ps),c=n.dot(ps),h=i.dot(ps);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var xg=new Si,qr=new D,Vl=new D;class ys{constructor(t=new D,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;if(e!==void 0)n.copy(e);else xg.setFromPoints(t).getCenter(n);let i=0;for(let s=0,r=t.length;s<r;s++)i=Math.max(i,n.distanceToSquared(t[s]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);if(e.copy(t),n>this.radius*this.radius)e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center);return e}getBoundingBox(t){if(this.isEmpty())return t.makeEmpty(),t;return t.set(this.center,this.center),t.expandByScalar(this.radius),t}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;qr.subVectors(t,this.center);let e=qr.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),i=(n-this.radius)*0.5;this.center.addScaledVector(qr,i/n),this.radius+=i}return this}union(t){if(t.isEmpty())return this;if(this.isEmpty())return this.copy(t),this;if(this.center.equals(t.center)===!0)this.radius=Math.max(this.radius,t.radius);else Vl.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(qr.copy(t.center).add(Vl)),this.expandByPoint(qr.copy(t.center).sub(Vl));return this}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}}var pi=new D,Wl=new D,aa=new D,ki=new D,Xl=new D,la=new D,ql=new D;class eh{constructor(t=new D,e=new D(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,pi)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);if(n<0)return e.copy(this.origin);return e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=pi.subVectors(t,this.origin).dot(this.direction);if(e<0)return this.origin.distanceToSquared(t);return pi.copy(this.origin).addScaledVector(this.direction,e),pi.distanceToSquared(t)}distanceSqToSegment(t,e,n,i){Wl.copy(t).add(e).multiplyScalar(0.5),aa.copy(e).sub(t).normalize(),ki.copy(this.origin).sub(Wl);let s=t.distanceTo(e)*0.5,r=-this.direction.dot(aa),o=ki.dot(this.direction),a=-ki.dot(aa),l=ki.lengthSq(),c=Math.abs(1-r*r),h,u,d,f;if(c>0)if(h=r*a-o,u=r*o-a,f=s*c,h>=0)if(u>=-f)if(u<=f){let g=1/c;h*=g,u*=g,d=h*(h+r*u+2*o)+u*(r*h+u+2*a)+l}else u=s,h=Math.max(0,-(r*u+o)),d=-h*h+u*(u+2*a)+l;else u=-s,h=Math.max(0,-(r*u+o)),d=-h*h+u*(u+2*a)+l;else if(u<=-f)h=Math.max(0,-(-r*s+o)),u=h>0?-s:Math.min(Math.max(-s,-a),s),d=-h*h+u*(u+2*a)+l;else if(u<=f)h=0,u=Math.min(Math.max(-s,-a),s),d=u*(u+2*a)+l;else h=Math.max(0,-(r*s+o)),u=h>0?s:Math.min(Math.max(-s,-a),s),d=-h*h+u*(u+2*a)+l;else u=r>0?-s:s,h=Math.max(0,-(r*u+o)),d=-h*h+u*(u+2*a)+l;if(n)n.copy(this.origin).addScaledVector(this.direction,h);if(i)i.copy(Wl).addScaledVector(aa,u);return d}intersectSphere(t,e){pi.subVectors(t.center,this.origin);let n=pi.dot(this.direction),i=pi.dot(pi)-n*n,s=t.radius*t.radius;if(i>s)return null;let r=Math.sqrt(s-i),o=n-r,a=n+r;if(a<0)return null;if(o<0)return this.at(a,e);return this.at(o,e)}intersectsSphere(t){if(t.radius<0)return!1;return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0){if(t.distanceToPoint(this.origin)===0)return 0;return null}let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);if(n===null)return null;return this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);if(e===0)return!0;if(t.normal.dot(this.direction)*e<0)return!0;return!1}intersectBox(t,e){let n,i,s,r,o,a,l=1/this.direction.x,c=1/this.direction.y,h=1/this.direction.z,u=this.origin;if(l>=0)n=(t.min.x-u.x)*l,i=(t.max.x-u.x)*l;else n=(t.max.x-u.x)*l,i=(t.min.x-u.x)*l;if(c>=0)s=(t.min.y-u.y)*c,r=(t.max.y-u.y)*c;else s=(t.max.y-u.y)*c,r=(t.min.y-u.y)*c;if(n>r||s>i)return null;if(s>n||isNaN(n))n=s;if(r<i||isNaN(i))i=r;if(h>=0)o=(t.min.z-u.z)*h,a=(t.max.z-u.z)*h;else o=(t.max.z-u.z)*h,a=(t.min.z-u.z)*h;if(n>a||o>i)return null;if(o>n||n!==n)n=o;if(a<i||i!==i)i=a;if(i<0)return null;return this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,pi)!==null}intersectTriangle(t,e,n,i,s){Xl.subVectors(e,t),la.subVectors(n,t),ql.crossVectors(Xl,la);let r=this.direction.dot(ql),o;if(r>0){if(i)return null;o=1}else if(r<0)o=-1,r=-r;else return null;ki.subVectors(this.origin,t);let a=o*this.direction.dot(la.crossVectors(ki,la));if(a<0)return null;let l=o*this.direction.dot(Xl.cross(ki));if(l<0)return null;if(a+l>r)return null;let c=-o*ki.dot(ql);if(c<0)return null;return this.at(c/r,s)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class se{constructor(t,e,n,i,s,r,o,a,l,c,h,u,d,f,g,v){if(se.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0)this.set(t,e,n,i,s,r,o,a,l,c,h,u,d,f,g,v)}set(t,e,n,i,s,r,o,a,l,c,h,u,d,f,g,v){let m=this.elements;return m[0]=t,m[4]=e,m[8]=n,m[12]=i,m[1]=s,m[5]=r,m[9]=o,m[13]=a,m[2]=l,m[6]=c,m[10]=h,m[14]=u,m[3]=d,m[7]=f,m[11]=g,m[15]=v,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new se().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,i=1/Zs.setFromMatrixColumn(t,0).length(),s=1/Zs.setFromMatrixColumn(t,1).length(),r=1/Zs.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*s,e[5]=n[5]*s,e[6]=n[6]*s,e[7]=0,e[8]=n[8]*r,e[9]=n[9]*r,e[10]=n[10]*r,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,{x:n,y:i,z:s}=t,r=Math.cos(n),o=Math.sin(n),a=Math.cos(i),l=Math.sin(i),c=Math.cos(s),h=Math.sin(s);if(t.order==="XYZ"){let u=r*c,d=r*h,f=o*c,g=o*h;e[0]=a*c,e[4]=-a*h,e[8]=l,e[1]=d+f*l,e[5]=u-g*l,e[9]=-o*a,e[2]=g-u*l,e[6]=f+d*l,e[10]=r*a}else if(t.order==="YXZ"){let u=a*c,d=a*h,f=l*c,g=l*h;e[0]=u+g*o,e[4]=f*o-d,e[8]=r*l,e[1]=r*h,e[5]=r*c,e[9]=-o,e[2]=d*o-f,e[6]=g+u*o,e[10]=r*a}else if(t.order==="ZXY"){let u=a*c,d=a*h,f=l*c,g=l*h;e[0]=u-g*o,e[4]=-r*h,e[8]=f+d*o,e[1]=d+f*o,e[5]=r*c,e[9]=g-u*o,e[2]=-r*l,e[6]=o,e[10]=r*a}else if(t.order==="ZYX"){let u=r*c,d=r*h,f=o*c,g=o*h;e[0]=a*c,e[4]=f*l-d,e[8]=u*l+g,e[1]=a*h,e[5]=g*l+u,e[9]=d*l-f,e[2]=-l,e[6]=o*a,e[10]=r*a}else if(t.order==="YZX"){let u=r*a,d=r*l,f=o*a,g=o*l;e[0]=a*c,e[4]=g-u*h,e[8]=f*h+d,e[1]=h,e[5]=r*c,e[9]=-o*c,e[2]=-l*c,e[6]=d*h+f,e[10]=u-g*h}else if(t.order==="XZY"){let u=r*a,d=r*l,f=o*a,g=o*l;e[0]=a*c,e[4]=-h,e[8]=l*c,e[1]=u*h+g,e[5]=r*c,e[9]=d*h-f,e[2]=f*h-d,e[6]=o*c,e[10]=g*h+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(yg,t,bg)}lookAt(t,e,n){let i=this.elements;if(Cn.subVectors(t,e),Cn.lengthSq()===0)Cn.z=1;if(Cn.normalize(),Oi.crossVectors(n,Cn),Oi.lengthSq()===0){if(Math.abs(n.z)===1)Cn.x+=0.0001;else Cn.z+=0.0001;Cn.normalize(),Oi.crossVectors(n,Cn)}return Oi.normalize(),ca.crossVectors(Cn,Oi),i[0]=Oi.x,i[4]=ca.x,i[8]=Cn.x,i[1]=Oi.y,i[5]=ca.y,i[9]=Cn.y,i[2]=Oi.z,i[6]=ca.z,i[10]=Cn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,s=this.elements,r=n[0],o=n[4],a=n[8],l=n[12],c=n[1],h=n[5],u=n[9],d=n[13],f=n[2],g=n[6],v=n[10],m=n[14],p=n[3],w=n[7],_=n[11],S=n[15],R=i[0],T=i[4],E=i[8],L=i[12],b=i[1],M=i[5],C=i[9],B=i[13],H=i[2],z=i[6],Z=i[10],W=i[14],j=i[3],G=i[7],at=i[11],dt=i[15];return s[0]=r*R+o*b+a*H+l*j,s[4]=r*T+o*M+a*z+l*G,s[8]=r*E+o*C+a*Z+l*at,s[12]=r*L+o*B+a*W+l*dt,s[1]=c*R+h*b+u*H+d*j,s[5]=c*T+h*M+u*z+d*G,s[9]=c*E+h*C+u*Z+d*at,s[13]=c*L+h*B+u*W+d*dt,s[2]=f*R+g*b+v*H+m*j,s[6]=f*T+g*M+v*z+m*G,s[10]=f*E+g*C+v*Z+m*at,s[14]=f*L+g*B+v*W+m*dt,s[3]=p*R+w*b+_*H+S*j,s[7]=p*T+w*M+_*z+S*G,s[11]=p*E+w*C+_*Z+S*at,s[15]=p*L+w*B+_*W+S*dt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],i=t[8],s=t[12],r=t[1],o=t[5],a=t[9],l=t[13],c=t[2],h=t[6],u=t[10],d=t[14],f=t[3],g=t[7],v=t[11],m=t[15];return f*(+s*a*h-i*l*h-s*o*u+n*l*u+i*o*d-n*a*d)+g*(+e*a*d-e*l*u+s*r*u-i*r*d+i*l*c-s*a*c)+v*(+e*l*h-e*o*d-s*r*h+n*r*d+s*o*c-n*l*c)+m*(-i*o*c-e*a*h+e*o*u+i*r*h-n*r*u+n*a*c)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let i=this.elements;if(t.isVector3)i[12]=t.x,i[13]=t.y,i[14]=t.z;else i[12]=t,i[13]=e,i[14]=n;return this}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],r=t[4],o=t[5],a=t[6],l=t[7],c=t[8],h=t[9],u=t[10],d=t[11],f=t[12],g=t[13],v=t[14],m=t[15],p=h*v*l-g*u*l+g*a*d-o*v*d-h*a*m+o*u*m,w=f*u*l-c*v*l-f*a*d+r*v*d+c*a*m-r*u*m,_=c*g*l-f*h*l+f*o*d-r*g*d-c*o*m+r*h*m,S=f*h*a-c*g*a-f*o*u+r*g*u+c*o*v-r*h*v,R=e*p+n*w+i*_+s*S;if(R===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let T=1/R;return t[0]=p*T,t[1]=(g*u*s-h*v*s-g*i*d+n*v*d+h*i*m-n*u*m)*T,t[2]=(o*v*s-g*a*s+g*i*l-n*v*l-o*i*m+n*a*m)*T,t[3]=(h*a*s-o*u*s-h*i*l+n*u*l+o*i*d-n*a*d)*T,t[4]=w*T,t[5]=(c*v*s-f*u*s+f*i*d-e*v*d-c*i*m+e*u*m)*T,t[6]=(f*a*s-r*v*s-f*i*l+e*v*l+r*i*m-e*a*m)*T,t[7]=(r*u*s-c*a*s+c*i*l-e*u*l-r*i*d+e*a*d)*T,t[8]=_*T,t[9]=(f*h*s-c*g*s-f*n*d+e*g*d+c*n*m-e*h*m)*T,t[10]=(r*g*s-f*o*s+f*n*l-e*g*l-r*n*m+e*o*m)*T,t[11]=(c*o*s-r*h*s-c*n*l+e*h*l+r*n*d-e*o*d)*T,t[12]=S*T,t[13]=(c*g*i-f*h*i+f*n*u-e*g*u-c*n*v+e*h*v)*T,t[14]=(f*o*i-r*g*i-f*n*a+e*g*a+r*n*v-e*o*v)*T,t[15]=(r*h*i-c*o*i+c*n*a-e*h*a-r*n*u+e*o*u)*T,this}scale(t){let e=this.elements,{x:n,y:i,z:s}=t;return e[0]*=n,e[4]*=i,e[8]*=s,e[1]*=n,e[5]*=i,e[9]*=s,e[2]*=n,e[6]*=i,e[10]*=s,e[3]*=n,e[7]*=i,e[11]*=s,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){if(t.isVector3)this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1);else this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1);return this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),i=Math.sin(e),s=1-n,{x:r,y:o,z:a}=t,l=s*r,c=s*o;return this.set(l*r+n,l*o-i*a,l*a+i*o,0,l*o+i*a,c*o+n,c*a-i*r,0,l*a-i*o,c*a+i*r,s*a*a+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,s,r){return this.set(1,n,s,0,t,1,r,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){let i=this.elements,{_x:s,_y:r,_z:o,_w:a}=e,l=s+s,c=r+r,h=o+o,u=s*l,d=s*c,f=s*h,g=r*c,v=r*h,m=o*h,p=a*l,w=a*c,_=a*h,{x:S,y:R,z:T}=n;return i[0]=(1-(g+m))*S,i[1]=(d+_)*S,i[2]=(f-w)*S,i[3]=0,i[4]=(d-_)*R,i[5]=(1-(u+m))*R,i[6]=(v+p)*R,i[7]=0,i[8]=(f+w)*T,i[9]=(v-p)*T,i[10]=(1-(u+g))*T,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){let i=this.elements,s=Zs.set(i[0],i[1],i[2]).length(),r=Zs.set(i[4],i[5],i[6]).length(),o=Zs.set(i[8],i[9],i[10]).length();if(this.determinant()<0)s=-s;t.x=i[12],t.y=i[13],t.z=i[14],Wn.copy(this);let l=1/s,c=1/r,h=1/o;return Wn.elements[0]*=l,Wn.elements[1]*=l,Wn.elements[2]*=l,Wn.elements[4]*=c,Wn.elements[5]*=c,Wn.elements[6]*=c,Wn.elements[8]*=h,Wn.elements[9]*=h,Wn.elements[10]*=h,e.setFromRotationMatrix(Wn),n.x=s,n.y=r,n.z=o,this}makePerspective(t,e,n,i,s,r,o=2000,a=!1){let l=this.elements,c=2*s/(e-t),h=2*s/(n-i),u=(e+t)/(e-t),d=(n+i)/(n-i),f,g;if(a)f=s/(r-s),g=r*s/(r-s);else if(o===2000)f=-(r+s)/(r-s),g=-2*r*s/(r-s);else if(o===2001)f=-r/(r-s),g=-r*s/(r-s);else throw Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=f,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,i,s,r,o=2000,a=!1){let l=this.elements,c=2/(e-t),h=2/(n-i),u=-(e+t)/(e-t),d=-(n+i)/(n-i),f,g;if(a)f=1/(r-s),g=r/(r-s);else if(o===2000)f=-2/(r-s),g=-(r+s)/(r-s);else if(o===2001)f=-1/(r-s),g=-s/(r-s);else throw Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=0,l[12]=u,l[1]=0,l[5]=h,l[9]=0,l[13]=d,l[2]=0,l[6]=0,l[10]=f,l[14]=g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}var Zs=new D,Wn=new se,yg=new D(0,0,0),bg=new D(1,1,1),Oi=new D,ca=new D,Cn=new D,sd=new se,rd=new rn;class qn{constructor(t=0,e=0,n=0,i=qn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let i=t.elements,s=i[0],r=i[4],o=i[8],a=i[1],l=i[5],c=i[9],h=i[2],u=i[6],d=i[10];switch(e){case"XYZ":if(this._y=Math.asin(Zt(o,-1,1)),Math.abs(o)<0.9999999)this._x=Math.atan2(-c,d),this._z=Math.atan2(-r,s);else this._x=Math.atan2(u,l),this._z=0;break;case"YXZ":if(this._x=Math.asin(-Zt(c,-1,1)),Math.abs(c)<0.9999999)this._y=Math.atan2(o,d),this._z=Math.atan2(a,l);else this._y=Math.atan2(-h,s),this._z=0;break;case"ZXY":if(this._x=Math.asin(Zt(u,-1,1)),Math.abs(u)<0.9999999)this._y=Math.atan2(-h,d),this._z=Math.atan2(-r,l);else this._y=0,this._z=Math.atan2(a,s);break;case"ZYX":if(this._y=Math.asin(-Zt(h,-1,1)),Math.abs(h)<0.9999999)this._x=Math.atan2(u,d),this._z=Math.atan2(a,s);else this._x=0,this._z=Math.atan2(-r,l);break;case"YZX":if(this._z=Math.asin(Zt(a,-1,1)),Math.abs(a)<0.9999999)this._x=Math.atan2(-c,l),this._y=Math.atan2(-h,s);else this._x=0,this._y=Math.atan2(o,d);break;case"XZY":if(this._z=Math.asin(-Zt(r,-1,1)),Math.abs(r)<0.9999999)this._x=Math.atan2(u,l),this._y=Math.atan2(o,s);else this._x=Math.atan2(-c,d),this._y=0;break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}if(this._order=e,n===!0)this._onChangeCallback();return this}setFromQuaternion(t,e,n){return sd.makeRotationFromQuaternion(t),this.setFromRotationMatrix(sd,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return rd.setFromEuler(this),this.setFromQuaternion(rd,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){if(this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0)this._order=t[3];return this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}qn.DEFAULT_ORDER="XYZ";class Va{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}var Mg=0,od=new D,Js=new rn,mi=new se,ha=new D,Yr=new D,Sg=new D,wg=new rn,ad=new D(1,0,0),ld=new D(0,1,0),cd=new D(0,0,1),hd={type:"added"},Tg={type:"removed"},Ks={type:"childadded",child:null},Yl={type:"childremoved",child:null};class Me extends Wi{constructor(){super();this.isObject3D=!0,Object.defineProperty(this,"id",{value:Mg++}),this.uuid=vr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Me.DEFAULT_UP.clone();let t=new D,e=new qn,n=new rn,i=new D(1,1,1);function s(){n.setFromEuler(e,!1)}function r(){e.setFromQuaternion(n,void 0,!1)}e._onChange(s),n._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new se},normalMatrix:{value:new Gt}}),this.matrix=new se,this.matrixWorld=new se,this.matrixAutoUpdate=Me.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Me.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Va,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){if(this.matrixAutoUpdate)this.updateMatrix();this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Js.setFromAxisAngle(t,e),this.quaternion.multiply(Js),this}rotateOnWorldAxis(t,e){return Js.setFromAxisAngle(t,e),this.quaternion.premultiply(Js),this}rotateX(t){return this.rotateOnAxis(ad,t)}rotateY(t){return this.rotateOnAxis(ld,t)}rotateZ(t){return this.rotateOnAxis(cd,t)}translateOnAxis(t,e){return od.copy(t).applyQuaternion(this.quaternion),this.position.add(od.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(ad,t)}translateY(t){return this.translateOnAxis(ld,t)}translateZ(t){return this.translateOnAxis(cd,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(mi.copy(this.matrixWorld).invert())}lookAt(t,e,n){if(t.isVector3)ha.copy(t);else ha.set(t,e,n);let i=this.parent;if(this.updateWorldMatrix(!0,!1),Yr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight)mi.lookAt(Yr,ha,this.up);else mi.lookAt(ha,Yr,this.up);if(this.quaternion.setFromRotationMatrix(mi),i)mi.extractRotation(i.matrixWorld),Js.setFromRotationMatrix(mi),this.quaternion.premultiply(Js.invert())}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}if(t===this)return console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this;if(t&&t.isObject3D)t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(hd),Ks.child=t,this.dispatchEvent(Ks),Ks.child=null;else console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t);return this}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);if(e!==-1)t.parent=null,this.children.splice(e,1),t.dispatchEvent(Tg),Yl.child=t,this.dispatchEvent(Yl),Yl.child=null;return this}removeFromParent(){let t=this.parent;if(t!==null)t.remove(this);return this}clear(){return this.remove(...this.children)}attach(t){if(this.updateWorldMatrix(!0,!1),mi.copy(this.matrixWorld).invert(),t.parent!==null)t.parent.updateWorldMatrix(!0,!1),mi.multiply(t.parent.matrixWorld);return t.applyMatrix4(mi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(hd),Ks.child=t,this.dispatchEvent(Ks),Ks.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){let r=this.children[n].getObjectByProperty(t,e);if(r!==void 0)return r}return}getObjectsByProperty(t,e,n=[]){if(this[t]===e)n.push(this);let i=this.children;for(let s=0,r=i.length;s<r;s++)i[s].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Yr,t,Sg),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Yr,wg,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;if(e!==null)t(e),e.traverseAncestors(t)}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){if(this.matrixAutoUpdate)this.updateMatrix();if(this.matrixWorldNeedsUpdate||t){if(this.matrixWorldAutoUpdate===!0)if(this.parent===null)this.matrixWorld.copy(this.matrix);else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix);this.matrixWorldNeedsUpdate=!1,t=!0}let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null)n.updateWorldMatrix(!0,!1);if(this.matrixAutoUpdate)this.updateMatrix();if(this.matrixWorldAutoUpdate===!0)if(this.parent===null)this.matrixWorld.copy(this.matrix);else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix);if(e===!0){let i=this.children;for(let s=0,r=i.length;s<r;s++)i[s].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t==="string",n={};if(e)t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"};let i={};if(i.uuid=this.uuid,i.type=this.type,this.name!=="")i.name=this.name;if(this.castShadow===!0)i.castShadow=!0;if(this.receiveShadow===!0)i.receiveShadow=!0;if(this.visible===!1)i.visible=!1;if(this.frustumCulled===!1)i.frustumCulled=!1;if(this.renderOrder!==0)i.renderOrder=this.renderOrder;if(Object.keys(this.userData).length>0)i.userData=this.userData;if(i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1)i.matrixAutoUpdate=!1;if(this.isInstancedMesh){if(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null)i.instanceColor=this.instanceColor.toJSON()}if(this.isBatchedMesh){if(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map((o)=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map((o)=>({...o})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null)i.colorsTexture=this._colorsTexture.toJSON(t);if(this.boundingSphere!==null)i.boundingSphere=this.boundingSphere.toJSON();if(this.boundingBox!==null)i.boundingBox=this.boundingBox.toJSON()}function s(o,a){if(o[a.uuid]===void 0)o[a.uuid]=a.toJSON(t);return a.uuid}if(this.isScene){if(this.background){if(this.background.isColor)i.background=this.background.toJSON();else if(this.background.isTexture)i.background=this.background.toJSON(t).uuid}if(this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0)i.environment=this.environment.toJSON(t).uuid}else if(this.isMesh||this.isLine||this.isPoints){i.geometry=s(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let a=o.shapes;if(Array.isArray(a))for(let l=0,c=a.length;l<c;l++){let h=a[l];s(t.shapes,h)}else s(t.shapes,a)}}if(this.isSkinnedMesh){if(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0)s(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid}if(this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let a=0,l=this.material.length;a<l;a++)o.push(s(t.materials,this.material[a]));i.material=o}else i.material=s(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let a=this.animations[o];i.animations.push(s(t.animations,a))}}if(e){let o=r(t.geometries),a=r(t.materials),l=r(t.textures),c=r(t.images),h=r(t.shapes),u=r(t.skeletons),d=r(t.animations),f=r(t.nodes);if(o.length>0)n.geometries=o;if(a.length>0)n.materials=a;if(l.length>0)n.textures=l;if(c.length>0)n.images=c;if(h.length>0)n.shapes=h;if(u.length>0)n.skeletons=u;if(d.length>0)n.animations=d;if(f.length>0)n.nodes=f}return n.object=i,n;function r(o){let a=[];for(let l in o){let c=o[l];delete c.metadata,a.push(c)}return a}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let i=t.children[n];this.add(i.clone())}return this}}Me.DEFAULT_UP=new D(0,1,0);Me.DEFAULT_MATRIX_AUTO_UPDATE=!0;Me.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Xn=new D,gi=new D,$l=new D,vi=new D,js=new D,Qs=new D,ud=new D,Zl=new D,Jl=new D,Kl=new D,jl=new ne,Ql=new ne,tc=new ne;class Bn{constructor(t=new D,e=new D,n=new D){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),Xn.subVectors(t,e),i.cross(Xn);let s=i.lengthSq();if(s>0)return i.multiplyScalar(1/Math.sqrt(s));return i.set(0,0,0)}static getBarycoord(t,e,n,i,s){Xn.subVectors(i,e),gi.subVectors(n,e),$l.subVectors(t,e);let r=Xn.dot(Xn),o=Xn.dot(gi),a=Xn.dot($l),l=gi.dot(gi),c=gi.dot($l),h=r*l-o*o;if(h===0)return s.set(0,0,0),null;let u=1/h,d=(l*a-o*c)*u,f=(r*c-o*a)*u;return s.set(1-d-f,f,d)}static containsPoint(t,e,n,i){if(this.getBarycoord(t,e,n,i,vi)===null)return!1;return vi.x>=0&&vi.y>=0&&vi.x+vi.y<=1}static getInterpolation(t,e,n,i,s,r,o,a){if(this.getBarycoord(t,e,n,i,vi)===null){if(a.x=0,a.y=0,"z"in a)a.z=0;if("w"in a)a.w=0;return null}return a.setScalar(0),a.addScaledVector(s,vi.x),a.addScaledVector(r,vi.y),a.addScaledVector(o,vi.z),a}static getInterpolatedAttribute(t,e,n,i,s,r){return jl.setScalar(0),Ql.setScalar(0),tc.setScalar(0),jl.fromBufferAttribute(t,e),Ql.fromBufferAttribute(t,n),tc.fromBufferAttribute(t,i),r.setScalar(0),r.addScaledVector(jl,s.x),r.addScaledVector(Ql,s.y),r.addScaledVector(tc,s.z),r}static isFrontFacing(t,e,n,i){return Xn.subVectors(n,e),gi.subVectors(t,e),Xn.cross(gi).dot(i)<0?!0:!1}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Xn.subVectors(this.c,this.b),gi.subVectors(this.a,this.b),Xn.cross(gi).length()*0.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(0.3333333333333333)}getNormal(t){return Bn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return Bn.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,s){return Bn.getInterpolation(t,this.a,this.b,this.c,e,n,i,s)}containsPoint(t){return Bn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return Bn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,i=this.b,s=this.c,r,o;js.subVectors(i,n),Qs.subVectors(s,n),Zl.subVectors(t,n);let a=js.dot(Zl),l=Qs.dot(Zl);if(a<=0&&l<=0)return e.copy(n);Jl.subVectors(t,i);let c=js.dot(Jl),h=Qs.dot(Jl);if(c>=0&&h<=c)return e.copy(i);let u=a*h-c*l;if(u<=0&&a>=0&&c<=0)return r=a/(a-c),e.copy(n).addScaledVector(js,r);Kl.subVectors(t,s);let d=js.dot(Kl),f=Qs.dot(Kl);if(f>=0&&d<=f)return e.copy(s);let g=d*l-a*f;if(g<=0&&l>=0&&f<=0)return o=l/(l-f),e.copy(n).addScaledVector(Qs,o);let v=c*f-d*h;if(v<=0&&h-c>=0&&d-f>=0)return ud.subVectors(s,i),o=(h-c)/(h-c+(d-f)),e.copy(i).addScaledVector(ud,o);let m=1/(v+g+u);return r=g*m,o=u*m,e.copy(n).addScaledVector(js,r).addScaledVector(Qs,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}var Tf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Bi={h:0,s:0,l:0},ua={h:0,s:0,l:0};function ec(t,e,n){if(n<0)n+=1;if(n>1)n-=1;if(n<0.16666666666666666)return t+(e-t)*6*n;if(n<0.5)return e;if(n<0.6666666666666666)return t+(e-t)*6*(0.6666666666666666-n);return t}class Dt{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let i=t;if(i&&i.isColor)this.copy(i);else if(typeof i==="number")this.setHex(i);else if(typeof i==="string")this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e="srgb"){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,jt.colorSpaceToWorking(this,e),this}setRGB(t,e,n,i=jt.workingColorSpace){return this.r=t,this.g=e,this.b=n,jt.colorSpaceToWorking(this,i),this}setHSL(t,e,n,i=jt.workingColorSpace){if(t=Jc(t,1),e=Zt(e,0,1),n=Zt(n,0,1),e===0)this.r=this.g=this.b=n;else{let s=n<=0.5?n*(1+e):n+e-n*e,r=2*n-s;this.r=ec(r,s,t+0.3333333333333333),this.g=ec(r,s,t),this.b=ec(r,s,t-0.3333333333333333)}return jt.colorSpaceToWorking(this,i),this}setStyle(t,e="srgb"){function n(s){if(s===void 0)return;if(parseFloat(s)<1)console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let s,r=i[1],o=i[2];switch(r){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,e);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){let s=i[1],r=s.length;if(r===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);else if(r===6)return this.setHex(parseInt(s,16),e);else console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e="srgb"){let n=Tf[t.toLowerCase()];if(n!==void 0)this.setHex(n,e);else console.warn("THREE.Color: Unknown color "+t);return this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=xi(t.r),this.g=xi(t.g),this.b=xi(t.b),this}copyLinearToSRGB(t){return this.r=or(t.r),this.g=or(t.g),this.b=or(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t="srgb"){return jt.workingToColorSpace(en.copy(this),t),Math.round(Zt(en.r*255,0,255))*65536+Math.round(Zt(en.g*255,0,255))*256+Math.round(Zt(en.b*255,0,255))}getHexString(t="srgb"){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=jt.workingColorSpace){jt.workingToColorSpace(en.copy(this),e);let{r:n,g:i,b:s}=en,r=Math.max(n,i,s),o=Math.min(n,i,s),a,l,c=(o+r)/2;if(o===r)a=0,l=0;else{let h=r-o;switch(l=c<=0.5?h/(r+o):h/(2-r-o),r){case n:a=(i-s)/h+(i<s?6:0);break;case i:a=(s-n)/h+2;break;case s:a=(n-i)/h+4;break}a/=6}return t.h=a,t.s=l,t.l=c,t}getRGB(t,e=jt.workingColorSpace){return jt.workingToColorSpace(en.copy(this),e),t.r=en.r,t.g=en.g,t.b=en.b,t}getStyle(t="srgb"){jt.workingToColorSpace(en.copy(this),t);let{r:e,g:n,b:i}=en;if(t!=="srgb")return`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`;return`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(Bi),this.setHSL(Bi.h+t,Bi.s+e,Bi.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Bi),t.getHSL(ua);let n=Qr(Bi.h,ua.h,e),i=Qr(Bi.s,ua.s,e),s=Qr(Bi.l,ua.l,e);return this.setHSL(n,i,s),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,i=this.b,s=t.elements;return this.r=s[0]*e+s[3]*n+s[6]*i,this.g=s[1]*e+s[4]*n+s[7]*i,this.b=s[2]*e+s[5]*n+s[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}var en=new Dt;Dt.NAMES=Tf;var Eg=0;class bs extends Wi{constructor(){super();this.isMaterial=!0,Object.defineProperty(this,"id",{value:Eg++}),this.uuid=vr(),this.name="",this.type="Material",this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Dt(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=7680,this.stencilZFail=7680,this.stencilZPass=7680,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){if(this._alphaTest>0!==t>0)this.version++;this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t===void 0)return;for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}if(i&&i.isColor)i.set(n);else if(i&&i.isVector3&&(n&&n.isVector3))i.copy(n);else this[e]=n}}toJSON(t){let e=t===void 0||typeof t==="string";if(e)t={textures:{},images:{}};let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};if(n.uuid=this.uuid,n.type=this.type,this.name!=="")n.name=this.name;if(this.color&&this.color.isColor)n.color=this.color.getHex();if(this.roughness!==void 0)n.roughness=this.roughness;if(this.metalness!==void 0)n.metalness=this.metalness;if(this.sheen!==void 0)n.sheen=this.sheen;if(this.sheenColor&&this.sheenColor.isColor)n.sheenColor=this.sheenColor.getHex();if(this.sheenRoughness!==void 0)n.sheenRoughness=this.sheenRoughness;if(this.emissive&&this.emissive.isColor)n.emissive=this.emissive.getHex();if(this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1)n.emissiveIntensity=this.emissiveIntensity;if(this.specular&&this.specular.isColor)n.specular=this.specular.getHex();if(this.specularIntensity!==void 0)n.specularIntensity=this.specularIntensity;if(this.specularColor&&this.specularColor.isColor)n.specularColor=this.specularColor.getHex();if(this.shininess!==void 0)n.shininess=this.shininess;if(this.clearcoat!==void 0)n.clearcoat=this.clearcoat;if(this.clearcoatRoughness!==void 0)n.clearcoatRoughness=this.clearcoatRoughness;if(this.clearcoatMap&&this.clearcoatMap.isTexture)n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid;if(this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture)n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid;if(this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture)n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray();if(this.sheenColorMap&&this.sheenColorMap.isTexture)n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid;if(this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture)n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid;if(this.dispersion!==void 0)n.dispersion=this.dispersion;if(this.iridescence!==void 0)n.iridescence=this.iridescence;if(this.iridescenceIOR!==void 0)n.iridescenceIOR=this.iridescenceIOR;if(this.iridescenceThicknessRange!==void 0)n.iridescenceThicknessRange=this.iridescenceThicknessRange;if(this.iridescenceMap&&this.iridescenceMap.isTexture)n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid;if(this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture)n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid;if(this.anisotropy!==void 0)n.anisotropy=this.anisotropy;if(this.anisotropyRotation!==void 0)n.anisotropyRotation=this.anisotropyRotation;if(this.anisotropyMap&&this.anisotropyMap.isTexture)n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid;if(this.map&&this.map.isTexture)n.map=this.map.toJSON(t).uuid;if(this.matcap&&this.matcap.isTexture)n.matcap=this.matcap.toJSON(t).uuid;if(this.alphaMap&&this.alphaMap.isTexture)n.alphaMap=this.alphaMap.toJSON(t).uuid;if(this.lightMap&&this.lightMap.isTexture)n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity;if(this.aoMap&&this.aoMap.isTexture)n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity;if(this.bumpMap&&this.bumpMap.isTexture)n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale;if(this.normalMap&&this.normalMap.isTexture)n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray();if(this.displacementMap&&this.displacementMap.isTexture)n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias;if(this.roughnessMap&&this.roughnessMap.isTexture)n.roughnessMap=this.roughnessMap.toJSON(t).uuid;if(this.metalnessMap&&this.metalnessMap.isTexture)n.metalnessMap=this.metalnessMap.toJSON(t).uuid;if(this.emissiveMap&&this.emissiveMap.isTexture)n.emissiveMap=this.emissiveMap.toJSON(t).uuid;if(this.specularMap&&this.specularMap.isTexture)n.specularMap=this.specularMap.toJSON(t).uuid;if(this.specularIntensityMap&&this.specularIntensityMap.isTexture)n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid;if(this.specularColorMap&&this.specularColorMap.isTexture)n.specularColorMap=this.specularColorMap.toJSON(t).uuid;if(this.envMap&&this.envMap.isTexture){if(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0)n.combine=this.combine}if(this.envMapRotation!==void 0)n.envMapRotation=this.envMapRotation.toArray();if(this.envMapIntensity!==void 0)n.envMapIntensity=this.envMapIntensity;if(this.reflectivity!==void 0)n.reflectivity=this.reflectivity;if(this.refractionRatio!==void 0)n.refractionRatio=this.refractionRatio;if(this.gradientMap&&this.gradientMap.isTexture)n.gradientMap=this.gradientMap.toJSON(t).uuid;if(this.transmission!==void 0)n.transmission=this.transmission;if(this.transmissionMap&&this.transmissionMap.isTexture)n.transmissionMap=this.transmissionMap.toJSON(t).uuid;if(this.thickness!==void 0)n.thickness=this.thickness;if(this.thicknessMap&&this.thicknessMap.isTexture)n.thicknessMap=this.thicknessMap.toJSON(t).uuid;if(this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0)n.attenuationDistance=this.attenuationDistance;if(this.attenuationColor!==void 0)n.attenuationColor=this.attenuationColor.getHex();if(this.size!==void 0)n.size=this.size;if(this.shadowSide!==null)n.shadowSide=this.shadowSide;if(this.sizeAttenuation!==void 0)n.sizeAttenuation=this.sizeAttenuation;if(this.blending!==1)n.blending=this.blending;if(this.side!==0)n.side=this.side;if(this.vertexColors===!0)n.vertexColors=!0;if(this.opacity<1)n.opacity=this.opacity;if(this.transparent===!0)n.transparent=!0;if(this.blendSrc!==204)n.blendSrc=this.blendSrc;if(this.blendDst!==205)n.blendDst=this.blendDst;if(this.blendEquation!==100)n.blendEquation=this.blendEquation;if(this.blendSrcAlpha!==null)n.blendSrcAlpha=this.blendSrcAlpha;if(this.blendDstAlpha!==null)n.blendDstAlpha=this.blendDstAlpha;if(this.blendEquationAlpha!==null)n.blendEquationAlpha=this.blendEquationAlpha;if(this.blendColor&&this.blendColor.isColor)n.blendColor=this.blendColor.getHex();if(this.blendAlpha!==0)n.blendAlpha=this.blendAlpha;if(this.depthFunc!==3)n.depthFunc=this.depthFunc;if(this.depthTest===!1)n.depthTest=this.depthTest;if(this.depthWrite===!1)n.depthWrite=this.depthWrite;if(this.colorWrite===!1)n.colorWrite=this.colorWrite;if(this.stencilWriteMask!==255)n.stencilWriteMask=this.stencilWriteMask;if(this.stencilFunc!==519)n.stencilFunc=this.stencilFunc;if(this.stencilRef!==0)n.stencilRef=this.stencilRef;if(this.stencilFuncMask!==255)n.stencilFuncMask=this.stencilFuncMask;if(this.stencilFail!==7680)n.stencilFail=this.stencilFail;if(this.stencilZFail!==7680)n.stencilZFail=this.stencilZFail;if(this.stencilZPass!==7680)n.stencilZPass=this.stencilZPass;if(this.stencilWrite===!0)n.stencilWrite=this.stencilWrite;if(this.rotation!==void 0&&this.rotation!==0)n.rotation=this.rotation;if(this.polygonOffset===!0)n.polygonOffset=!0;if(this.polygonOffsetFactor!==0)n.polygonOffsetFactor=this.polygonOffsetFactor;if(this.polygonOffsetUnits!==0)n.polygonOffsetUnits=this.polygonOffsetUnits;if(this.linewidth!==void 0&&this.linewidth!==1)n.linewidth=this.linewidth;if(this.dashSize!==void 0)n.dashSize=this.dashSize;if(this.gapSize!==void 0)n.gapSize=this.gapSize;if(this.scale!==void 0)n.scale=this.scale;if(this.dithering===!0)n.dithering=!0;if(this.alphaTest>0)n.alphaTest=this.alphaTest;if(this.alphaHash===!0)n.alphaHash=!0;if(this.alphaToCoverage===!0)n.alphaToCoverage=!0;if(this.premultipliedAlpha===!0)n.premultipliedAlpha=!0;if(this.forceSinglePass===!0)n.forceSinglePass=!0;if(this.wireframe===!0)n.wireframe=!0;if(this.wireframeLinewidth>1)n.wireframeLinewidth=this.wireframeLinewidth;if(this.wireframeLinecap!=="round")n.wireframeLinecap=this.wireframeLinecap;if(this.wireframeLinejoin!=="round")n.wireframeLinejoin=this.wireframeLinejoin;if(this.flatShading===!0)n.flatShading=!0;if(this.visible===!1)n.visible=!1;if(this.toneMapped===!1)n.toneMapped=!1;if(this.fog===!1)n.fog=!1;if(Object.keys(this.userData).length>0)n.userData=this.userData;function i(s){let r=[];for(let o in s){let a=s[o];delete a.metadata,r.push(a)}return r}if(e){let s=i(t.textures),r=i(t.images);if(s.length>0)n.textures=s;if(r.length>0)n.images=r}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let i=e.length;n=Array(i);for(let s=0;s!==i;++s)n[s]=e[s].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){if(t===!0)this.version++}}class Pn extends bs{constructor(t){super();this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Dt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new qn,this.combine=0,this.reflectivity=1,this.refractionRatio=0.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}var Ne=new D,da=new Vt,Ag=0;class ce{constructor(t,e,n=!1){if(Array.isArray(t))throw TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Ag++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=35044,this.updateRanges=[],this.gpuType=1015,this.version=0}onUploadCallback(){}set needsUpdate(t){if(t===!0)this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,s=this.itemSize;i<s;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)da.fromBufferAttribute(this,e),da.applyMatrix3(t),this.setXY(e,da.x,da.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Ne.fromBufferAttribute(this,e),Ne.applyMatrix3(t),this.setXYZ(e,Ne.x,Ne.y,Ne.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Ne.fromBufferAttribute(this,e),Ne.applyMatrix4(t),this.setXYZ(e,Ne.x,Ne.y,Ne.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ne.fromBufferAttribute(this,e),Ne.applyNormalMatrix(t),this.setXYZ(e,Ne.x,Ne.y,Ne.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ne.fromBufferAttribute(this,e),Ne.transformDirection(t),this.setXYZ(e,Ne.x,Ne.y,Ne.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];if(this.normalized)n=rr(n,this.array);return n}setComponent(t,e,n){if(this.normalized)n=un(n,this.array);return this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];if(this.normalized)e=rr(e,this.array);return e}setX(t,e){if(this.normalized)e=un(e,this.array);return this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];if(this.normalized)e=rr(e,this.array);return e}setY(t,e){if(this.normalized)e=un(e,this.array);return this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];if(this.normalized)e=rr(e,this.array);return e}setZ(t,e){if(this.normalized)e=un(e,this.array);return this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];if(this.normalized)e=rr(e,this.array);return e}setW(t,e){if(this.normalized)e=un(e,this.array);return this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){if(t*=this.itemSize,this.normalized)e=un(e,this.array),n=un(n,this.array);return this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){if(t*=this.itemSize,this.normalized)e=un(e,this.array),n=un(n,this.array),i=un(i,this.array);return this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,s){if(t*=this.itemSize,this.normalized)e=un(e,this.array),n=un(n,this.array),i=un(i,this.array),s=un(s,this.array);return this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=s,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};if(this.name!=="")t.name=this.name;if(this.usage!==35044)t.usage=this.usage;return t}}class Wa extends ce{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class Xa extends ce{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class pe extends ce{constructor(t,e,n){super(new Float32Array(t),e,n)}}var Rg=0,On=new se,nc=new Me,tr=new D,In=new Si,$r=new Si,We=new D;class Fe extends Wi{constructor(){super();this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Rg++}),this.uuid=vr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){if(Array.isArray(t))this.index=new((Kc(t))?Xa:Wa)(t,1);else this.index=t;return this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;if(e!==void 0)e.applyMatrix4(t),e.needsUpdate=!0;let n=this.attributes.normal;if(n!==void 0){let s=new Gt().getNormalMatrix(t);n.applyNormalMatrix(s),n.needsUpdate=!0}let i=this.attributes.tangent;if(i!==void 0)i.transformDirection(t),i.needsUpdate=!0;if(this.boundingBox!==null)this.computeBoundingBox();if(this.boundingSphere!==null)this.computeBoundingSphere();return this}applyQuaternion(t){return On.makeRotationFromQuaternion(t),this.applyMatrix4(On),this}rotateX(t){return On.makeRotationX(t),this.applyMatrix4(On),this}rotateY(t){return On.makeRotationY(t),this.applyMatrix4(On),this}rotateZ(t){return On.makeRotationZ(t),this.applyMatrix4(On),this}translate(t,e,n){return On.makeTranslation(t,e,n),this.applyMatrix4(On),this}scale(t,e,n){return On.makeScale(t,e,n),this.applyMatrix4(On),this}lookAt(t){return nc.lookAt(t),nc.updateMatrix(),this.applyMatrix4(nc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(tr).negate(),this.translate(tr.x,tr.y,tr.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let i=0,s=t.length;i<s;i++){let r=t[i];n.push(r.x,r.y,r.z||0)}this.setAttribute("position",new pe(n,3))}else{let n=Math.min(t.length,e.count);for(let i=0;i<n;i++){let s=t[i];e.setXYZ(i,s.x,s.y,s.z||0)}if(t.length>e.count)console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.");e.needsUpdate=!0}return this}computeBoundingBox(){if(this.boundingBox===null)this.boundingBox=new Si;let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){let s=e[n];if(In.setFromBufferAttribute(s),this.morphTargetsRelative)We.addVectors(this.boundingBox.min,In.min),this.boundingBox.expandByPoint(We),We.addVectors(this.boundingBox.max,In.max),this.boundingBox.expandByPoint(We);else this.boundingBox.expandByPoint(In.min),this.boundingBox.expandByPoint(In.max)}}else this.boundingBox.makeEmpty();if(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){if(this.boundingSphere===null)this.boundingSphere=new ys;let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(t){let n=this.boundingSphere.center;if(In.setFromBufferAttribute(t),e)for(let s=0,r=e.length;s<r;s++){let o=e[s];if($r.setFromBufferAttribute(o),this.morphTargetsRelative)We.addVectors(In.min,$r.min),In.expandByPoint(We),We.addVectors(In.max,$r.max),In.expandByPoint(We);else In.expandByPoint($r.min),In.expandByPoint($r.max)}In.getCenter(n);let i=0;for(let s=0,r=t.count;s<r;s++)We.fromBufferAttribute(t,s),i=Math.max(i,n.distanceToSquared(We));if(e)for(let s=0,r=e.length;s<r;s++){let o=e[s],a=this.morphTargetsRelative;for(let l=0,c=o.count;l<c;l++){if(We.fromBufferAttribute(o,l),a)tr.fromBufferAttribute(t,l),We.add(tr);i=Math.max(i,n.distanceToSquared(We))}}if(this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius))console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let{position:n,normal:i,uv:s}=e;if(this.hasAttribute("tangent")===!1)this.setAttribute("tangent",new ce(new Float32Array(4*n.count),4));let r=this.getAttribute("tangent"),o=[],a=[];for(let E=0;E<n.count;E++)o[E]=new D,a[E]=new D;let l=new D,c=new D,h=new D,u=new Vt,d=new Vt,f=new Vt,g=new D,v=new D;function m(E,L,b){l.fromBufferAttribute(n,E),c.fromBufferAttribute(n,L),h.fromBufferAttribute(n,b),u.fromBufferAttribute(s,E),d.fromBufferAttribute(s,L),f.fromBufferAttribute(s,b),c.sub(l),h.sub(l),d.sub(u),f.sub(u);let M=1/(d.x*f.y-f.x*d.y);if(!isFinite(M))return;g.copy(c).multiplyScalar(f.y).addScaledVector(h,-d.y).multiplyScalar(M),v.copy(h).multiplyScalar(d.x).addScaledVector(c,-f.x).multiplyScalar(M),o[E].add(g),o[L].add(g),o[b].add(g),a[E].add(v),a[L].add(v),a[b].add(v)}let p=this.groups;if(p.length===0)p=[{start:0,count:t.count}];for(let E=0,L=p.length;E<L;++E){let b=p[E],{start:M,count:C}=b;for(let B=M,H=M+C;B<H;B+=3)m(t.getX(B+0),t.getX(B+1),t.getX(B+2))}let w=new D,_=new D,S=new D,R=new D;function T(E){S.fromBufferAttribute(i,E),R.copy(S);let L=o[E];w.copy(L),w.sub(S.multiplyScalar(S.dot(L))).normalize(),_.crossVectors(R,L);let M=_.dot(a[E])<0?-1:1;r.setXYZW(E,w.x,w.y,w.z,M)}for(let E=0,L=p.length;E<L;++E){let b=p[E],{start:M,count:C}=b;for(let B=M,H=M+C;B<H;B+=3)T(t.getX(B+0)),T(t.getX(B+1)),T(t.getX(B+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new ce(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let u=0,d=n.count;u<d;u++)n.setXYZ(u,0,0,0);let i=new D,s=new D,r=new D,o=new D,a=new D,l=new D,c=new D,h=new D;if(t)for(let u=0,d=t.count;u<d;u+=3){let f=t.getX(u+0),g=t.getX(u+1),v=t.getX(u+2);i.fromBufferAttribute(e,f),s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,v),c.subVectors(r,s),h.subVectors(i,s),c.cross(h),o.fromBufferAttribute(n,f),a.fromBufferAttribute(n,g),l.fromBufferAttribute(n,v),o.add(c),a.add(c),l.add(c),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(v,l.x,l.y,l.z)}else for(let u=0,d=e.count;u<d;u+=3)i.fromBufferAttribute(e,u+0),s.fromBufferAttribute(e,u+1),r.fromBufferAttribute(e,u+2),c.subVectors(r,s),h.subVectors(i,s),c.cross(h),n.setXYZ(u+0,c.x,c.y,c.z),n.setXYZ(u+1,c.x,c.y,c.z),n.setXYZ(u+2,c.x,c.y,c.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)We.fromBufferAttribute(t,e),We.normalize(),t.setXYZ(e,We.x,We.y,We.z)}toNonIndexed(){function t(o,a){let{array:l,itemSize:c,normalized:h}=o,u=new l.constructor(a.length*c),d=0,f=0;for(let g=0,v=a.length;g<v;g++){if(o.isInterleavedBufferAttribute)d=a[g]*o.data.stride+o.offset;else d=a[g]*c;for(let m=0;m<c;m++)u[f++]=l[d++]}return new ce(u,c,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new Fe,n=this.index.array,i=this.attributes;for(let o in i){let a=i[o],l=t(a,n);e.setAttribute(o,l)}let s=this.morphAttributes;for(let o in s){let a=[],l=s[o];for(let c=0,h=l.length;c<h;c++){let u=l[c],d=t(u,n);a.push(d)}e.morphAttributes[o]=a}e.morphTargetsRelative=this.morphTargetsRelative;let r=this.groups;for(let o=0,a=r.length;o<a;o++){let l=r[o];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!=="")t.name=this.name;if(Object.keys(this.userData).length>0)t.userData=this.userData;if(this.parameters!==void 0){let a=this.parameters;for(let l in a)if(a[l]!==void 0)t[l]=a[l];return t}t.data={attributes:{}};let e=this.index;if(e!==null)t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)};let n=this.attributes;for(let a in n){let l=n[a];t.data.attributes[a]=l.toJSON(t.data)}let i={},s=!1;for(let a in this.morphAttributes){let l=this.morphAttributes[a],c=[];for(let h=0,u=l.length;h<u;h++){let d=l[h];c.push(d.toJSON(t.data))}if(c.length>0)i[a]=c,s=!0}if(s)t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative;let r=this.groups;if(r.length>0)t.data.groups=JSON.parse(JSON.stringify(r));let o=this.boundingSphere;if(o!==null)t.data.boundingSphere=o.toJSON();return t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;if(n!==null)this.setIndex(n.clone());let i=t.attributes;for(let l in i){let c=i[l];this.setAttribute(l,c.clone(e))}let s=t.morphAttributes;for(let l in s){let c=[],h=s[l];for(let u=0,d=h.length;u<d;u++)c.push(h[u].clone(e));this.morphAttributes[l]=c}this.morphTargetsRelative=t.morphTargetsRelative;let r=t.groups;for(let l=0,c=r.length;l<c;l++){let h=r[l];this.addGroup(h.start,h.count,h.materialIndex)}let o=t.boundingBox;if(o!==null)this.boundingBox=o.clone();let a=t.boundingSphere;if(a!==null)this.boundingSphere=a.clone();return this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}var dd=new se,ms=new eh,fa=new ys,fd=new D,pa=new D,ma=new D,ga=new D,ic=new D,va=new D,pd=new D,_a=new D;class Se extends Me{constructor(t=new Fe,e=new Pn){super();this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){if(super.copy(t,e),t.morphTargetInfluences!==void 0)this.morphTargetInfluences=t.morphTargetInfluences.slice();if(t.morphTargetDictionary!==void 0)this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary);return this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=i.length;s<r;s++){let o=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(t,e){let n=this.geometry,i=n.attributes.position,s=n.morphAttributes.position,r=n.morphTargetsRelative;e.fromBufferAttribute(i,t);let o=this.morphTargetInfluences;if(s&&o){va.set(0,0,0);for(let a=0,l=s.length;a<l;a++){let c=o[a],h=s[a];if(c===0)continue;if(ic.fromBufferAttribute(h,t),r)va.addScaledVector(ic,c);else va.addScaledVector(ic.sub(e),c)}e.add(va)}return e}raycast(t,e){let n=this.geometry,i=this.material,s=this.matrixWorld;if(i===void 0)return;if(n.boundingSphere===null)n.computeBoundingSphere();if(fa.copy(n.boundingSphere),fa.applyMatrix4(s),ms.copy(t.ray).recast(t.near),fa.containsPoint(ms.origin)===!1){if(ms.intersectSphere(fa,fd)===null)return;if(ms.origin.distanceToSquared(fd)>(t.far-t.near)**2)return}if(dd.copy(s).invert(),ms.copy(t.ray).applyMatrix4(dd),n.boundingBox!==null){if(ms.intersectsBox(n.boundingBox)===!1)return}this._computeIntersections(t,e,ms)}_computeIntersections(t,e,n){let i,s=this.geometry,r=this.material,o=s.index,a=s.attributes.position,l=s.attributes.uv,c=s.attributes.uv1,h=s.attributes.normal,{groups:u,drawRange:d}=s;if(o!==null)if(Array.isArray(r))for(let f=0,g=u.length;f<g;f++){let v=u[f],m=r[v.materialIndex],p=Math.max(v.start,d.start),w=Math.min(o.count,Math.min(v.start+v.count,d.start+d.count));for(let _=p,S=w;_<S;_+=3){let R=o.getX(_),T=o.getX(_+1),E=o.getX(_+2);if(i=xa(this,m,t,n,l,c,h,R,T,E),i)i.faceIndex=Math.floor(_/3),i.face.materialIndex=v.materialIndex,e.push(i)}}else{let f=Math.max(0,d.start),g=Math.min(o.count,d.start+d.count);for(let v=f,m=g;v<m;v+=3){let p=o.getX(v),w=o.getX(v+1),_=o.getX(v+2);if(i=xa(this,r,t,n,l,c,h,p,w,_),i)i.faceIndex=Math.floor(v/3),e.push(i)}}else if(a!==void 0)if(Array.isArray(r))for(let f=0,g=u.length;f<g;f++){let v=u[f],m=r[v.materialIndex],p=Math.max(v.start,d.start),w=Math.min(a.count,Math.min(v.start+v.count,d.start+d.count));for(let _=p,S=w;_<S;_+=3){let R=_,T=_+1,E=_+2;if(i=xa(this,m,t,n,l,c,h,R,T,E),i)i.faceIndex=Math.floor(_/3),i.face.materialIndex=v.materialIndex,e.push(i)}}else{let f=Math.max(0,d.start),g=Math.min(a.count,d.start+d.count);for(let v=f,m=g;v<m;v+=3){let p=v,w=v+1,_=v+2;if(i=xa(this,r,t,n,l,c,h,p,w,_),i)i.faceIndex=Math.floor(v/3),e.push(i)}}}}function Cg(t,e,n,i,s,r,o,a){let l;if(e.side===1)l=i.intersectTriangle(o,r,s,!0,a);else l=i.intersectTriangle(s,r,o,e.side===0,a);if(l===null)return null;_a.copy(a),_a.applyMatrix4(t.matrixWorld);let c=n.ray.origin.distanceTo(_a);if(c<n.near||c>n.far)return null;return{distance:c,point:_a.clone(),object:t}}function xa(t,e,n,i,s,r,o,a,l,c){t.getVertexPosition(a,pa),t.getVertexPosition(l,ma),t.getVertexPosition(c,ga);let h=Cg(t,e,n,i,pa,ma,ga,pd);if(h){let u=new D;if(Bn.getBarycoord(pd,pa,ma,ga,u),s)h.uv=Bn.getInterpolatedAttribute(s,a,l,c,u,new Vt);if(r)h.uv1=Bn.getInterpolatedAttribute(r,a,l,c,u,new Vt);if(o){if(h.normal=Bn.getInterpolatedAttribute(o,a,l,c,u,new D),h.normal.dot(i.direction)>0)h.normal.multiplyScalar(-1)}let d={a,b:l,c,normal:new D,materialIndex:0};Bn.getNormal(pa,ma,ga,d.normal),h.face=d,h.barycoord=u}return h}class Xi extends Fe{constructor(t=1,e=1,n=1,i=1,s=1,r=1){super();this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:s,depthSegments:r};let o=this;i=Math.floor(i),s=Math.floor(s),r=Math.floor(r);let a=[],l=[],c=[],h=[],u=0,d=0;f("z","y","x",-1,-1,n,e,t,r,s,0),f("z","y","x",1,-1,n,e,-t,r,s,1),f("x","z","y",1,1,t,n,e,i,r,2),f("x","z","y",1,-1,t,n,-e,i,r,3),f("x","y","z",1,-1,t,e,n,i,s,4),f("x","y","z",-1,-1,t,e,-n,i,s,5),this.setIndex(a),this.setAttribute("position",new pe(l,3)),this.setAttribute("normal",new pe(c,3)),this.setAttribute("uv",new pe(h,2));function f(g,v,m,p,w,_,S,R,T,E,L){let b=_/T,M=S/E,C=_/2,B=S/2,H=R/2,z=T+1,Z=E+1,W=0,j=0,G=new D;for(let at=0;at<Z;at++){let dt=at*M-B;for(let Nt=0;Nt<z;Nt++){let Kt=Nt*b-C;G[g]=Kt*p,G[v]=dt*w,G[m]=H,l.push(G.x,G.y,G.z),G[g]=0,G[v]=0,G[m]=R>0?1:-1,c.push(G.x,G.y,G.z),h.push(Nt/T),h.push(1-at/E),W+=1}}for(let at=0;at<E;at++)for(let dt=0;dt<T;dt++){let Nt=u+dt+z*at,Kt=u+dt+z*(at+1),Le=u+(dt+1)+z*(at+1),te=u+(dt+1)+z*at;a.push(Nt,Kt,te),a.push(Kt,Le,te),j+=6}o.addGroup(d,j,L),d+=j,u+=W}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Xi(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function Ms(t){let e={};for(let n in t){e[n]={};for(let i in t[n]){let s=t[n][i];if(s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion))if(s.isRenderTargetTexture)console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[n][i]=null;else e[n][i]=s.clone();else if(Array.isArray(s))e[n][i]=s.slice();else e[n][i]=s}}return e}function on(t){let e={};for(let n=0;n<t.length;n++){let i=Ms(t[n]);for(let s in i)e[s]=i[s]}return e}function Ig(t){let e=[];for(let n=0;n<t.length;n++)e.push(t[n].clone());return e}function nh(t){let e=t.getRenderTarget();if(e===null)return t.outputColorSpace;if(e.isXRRenderTarget===!0)return e.texture.colorSpace;return jt.workingColorSpace}var Ef={clone:Ms,merge:on},Pg=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Lg=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Hn extends bs{constructor(t){super();if(this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Pg,this.fragmentShader=Lg,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0)this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Ms(t.uniforms),this.uniformsGroups=Ig(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let i in this.uniforms){let r=this.uniforms[i].value;if(r&&r.isTexture)e.uniforms[i]={type:"t",value:r.toJSON(t).uuid};else if(r&&r.isColor)e.uniforms[i]={type:"c",value:r.getHex()};else if(r&&r.isVector2)e.uniforms[i]={type:"v2",value:r.toArray()};else if(r&&r.isVector3)e.uniforms[i]={type:"v3",value:r.toArray()};else if(r&&r.isVector4)e.uniforms[i]={type:"v4",value:r.toArray()};else if(r&&r.isMatrix3)e.uniforms[i]={type:"m3",value:r.toArray()};else if(r&&r.isMatrix4)e.uniforms[i]={type:"m4",value:r.toArray()};else e.uniforms[i]={value:r}}if(Object.keys(this.defines).length>0)e.defines=this.defines;e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let i in this.extensions)if(this.extensions[i]===!0)n[i]=!0;if(Object.keys(n).length>0)e.extensions=n;return e}}class qa extends Me{constructor(){super();this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new se,this.projectionMatrix=new se,this.projectionMatrixInverse=new se,this.coordinateSystem=2000,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}var zi=new D,md=new Vt,gd=new Vt;class nn extends qa{constructor(t=50,e=1,n=0.1,i=2000){super();this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=0.5*this.getFilmHeight()/t;this.fov=ar*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(jr*0.5*this.fov);return 0.5*this.getFilmHeight()/t}getEffectiveFOV(){return ar*2*Math.atan(Math.tan(jr*0.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){zi.set(-1,-1,0.5).applyMatrix4(this.projectionMatrixInverse),e.set(zi.x,zi.y).multiplyScalar(-t/zi.z),zi.set(1,1,0.5).applyMatrix4(this.projectionMatrixInverse),n.set(zi.x,zi.y).multiplyScalar(-t/zi.z)}getViewSize(t,e){return this.getViewBounds(t,md,gd),e.subVectors(gd,md)}setViewOffset(t,e,n,i,s,r){if(this.aspect=t/e,this.view===null)this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1};this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){if(this.view!==null)this.view.enabled=!1;this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(jr*0.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,s=-0.5*i,r=this.view;if(this.view!==null&&this.view.enabled){let{fullWidth:a,fullHeight:l}=r;s+=r.offsetX*i/a,e-=r.offsetY*n/l,i*=r.width/a,n*=r.height/l}let o=this.filmOffset;if(o!==0)s+=t*o/this.getFilmWidth();this.projectionMatrix.makePerspective(s,s+i,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);if(e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null)e.object.view=Object.assign({},this.view);return e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}var er=-90,nr=1;class ih extends Me{constructor(t,e,n){super();this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new nn(er,nr,t,e);i.layers=this.layers,this.add(i);let s=new nn(er,nr,t,e);s.layers=this.layers,this.add(s);let r=new nn(er,nr,t,e);r.layers=this.layers,this.add(r);let o=new nn(er,nr,t,e);o.layers=this.layers,this.add(o);let a=new nn(er,nr,t,e);a.layers=this.layers,this.add(a);let l=new nn(er,nr,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,i,s,r,o,a]=e;for(let l of e)this.remove(l);if(t===2000)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),r.up.set(0,0,1),r.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),a.up.set(0,1,0),a.lookAt(0,0,-1);else if(t===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),r.up.set(0,0,-1),r.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),a.up.set(0,-1,0),a.lookAt(0,0,-1);else throw Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let l of e)this.add(l),l.updateMatrixWorld()}update(t,e){if(this.parent===null)this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;if(this.coordinateSystem!==t.coordinateSystem)this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem();let[s,r,o,a,l,c]=this.children,h=t.getRenderTarget(),u=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),f=t.xr.enabled;t.xr.enabled=!1;let g=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,i),t.render(e,s),t.setRenderTarget(n,1,i),t.render(e,r),t.setRenderTarget(n,2,i),t.render(e,o),t.setRenderTarget(n,3,i),t.render(e,a),t.setRenderTarget(n,4,i),t.render(e,l),n.texture.generateMipmaps=g,t.setRenderTarget(n,5,i),t.render(e,c),t.setRenderTarget(h,u,d),t.xr.enabled=f,n.texture.needsPMREMUpdate=!0}}class Ya extends Ke{constructor(t=[],e=301,n,i,s,r,o,a,l,c){super(t,e,n,i,s,r,o,a,l,c);this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class sh extends Mi{constructor(t=1,e={}){super(t,t,e);this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new Ya(i),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new Xi(5,5,5),s=new Hn({name:"CubemapFromEquirect",uniforms:Ms(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});s.uniforms.tEquirect.value=e;let r=new Se(i,s),o=e.minFilter;if(e.minFilter===1008)e.minFilter=1006;return new ih(1,10,this).update(t,r),e.minFilter=o,r.geometry.dispose(),r.material.dispose(),this}clear(t,e=!0,n=!0,i=!0){let s=t.getRenderTarget();for(let r=0;r<6;r++)t.setRenderTarget(this,r),t.clear(e,n,i);t.setRenderTarget(s)}}class sn extends Me{constructor(){super();this.isGroup=!0,this.type="Group"}}var Dg={type:"move"};class fo{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){if(this._hand===null)this._hand=new sn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1};return this._hand}getTargetRaySpace(){if(this._targetRay===null)this._targetRay=new sn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D;return this._targetRay}getGripSpace(){if(this._grip===null)this._grip=new sn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D;return this._grip}dispatchEvent(t){if(this._targetRay!==null)this._targetRay.dispatchEvent(t);if(this._grip!==null)this._grip.dispatchEvent(t);if(this._hand!==null)this._hand.dispatchEvent(t);return this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){if(this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null)this._targetRay.visible=!1;if(this._grip!==null)this._grip.visible=!1;if(this._hand!==null)this._hand.visible=!1;return this}update(t,e,n){let i=null,s=null,r=null,o=this._targetRay,a=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){r=!0;for(let g of t.hand.values()){let v=e.getJointPose(g,n),m=this._getHandJoint(l,g);if(v!==null)m.matrix.fromArray(v.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=v.radius;m.visible=v!==null}let c=l.joints["index-finger-tip"],h=l.joints["thumb-tip"],u=c.position.distanceTo(h.position),d=0.02,f=0.005;if(l.inputState.pinching&&u>d+f)l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this});else if(!l.inputState.pinching&&u<=d-f)l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this})}else if(a!==null&&t.gripSpace){if(s=e.getPose(t.gripSpace,n),s!==null){if(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity)a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity);else a.hasLinearVelocity=!1;if(s.angularVelocity)a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity);else a.hasAngularVelocity=!1}}if(o!==null){if(i=e.getPose(t.targetRaySpace,n),i===null&&s!==null)i=s;if(i!==null){if(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity)o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity);else o.hasLinearVelocity=!1;if(i.angularVelocity)o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity);else o.hasAngularVelocity=!1;this.dispatchEvent(Dg)}}}if(o!==null)o.visible=i!==null;if(a!==null)a.visible=s!==null;if(l!==null)l.visible=r!==null;return this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new sn;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}class $a extends Me{constructor(){super();if(this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new qn,this.environmentIntensity=1,this.environmentRotation=new qn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u")__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){if(super.copy(t,e),t.background!==null)this.background=t.background.clone();if(t.environment!==null)this.environment=t.environment.clone();if(t.fog!==null)this.fog=t.fog.clone();if(this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null)this.overrideMaterial=t.overrideMaterial.clone();return this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);if(this.fog!==null)e.object.fog=this.fog.toJSON();if(this.backgroundBlurriness>0)e.object.backgroundBlurriness=this.backgroundBlurriness;if(this.backgroundIntensity!==1)e.object.backgroundIntensity=this.backgroundIntensity;if(e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1)e.object.environmentIntensity=this.environmentIntensity;return e.object.environmentRotation=this.environmentRotation.toArray(),e}}class _r extends Ke{constructor(t=null,e=1,n=1,i,s,r,o,a,l=1003,c=1003,h,u){super(null,r,o,a,l,c,i,s,h,u);this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class to extends ce{constructor(t,e,n,i=1){super(t,e,n);this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}var ir=new se,vd=new se,ya=[],_d=new Si,Ug=new se,Zr=new Se,Jr=new ys;class qi extends Se{constructor(t,e,n){super(t,e);this.isInstancedMesh=!0,this.instanceMatrix=new to(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,Ug)}computeBoundingBox(){let t=this.geometry,e=this.count;if(this.boundingBox===null)this.boundingBox=new Si;if(t.boundingBox===null)t.computeBoundingBox();this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,ir),_d.copy(t.boundingBox).applyMatrix4(ir),this.boundingBox.union(_d)}computeBoundingSphere(){let t=this.geometry,e=this.count;if(this.boundingSphere===null)this.boundingSphere=new ys;if(t.boundingSphere===null)t.computeBoundingSphere();this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,ir),Jr.copy(t.boundingSphere).applyMatrix4(ir),this.boundingSphere.union(Jr)}copy(t,e){if(super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null)this.morphTexture=t.morphTexture.clone();if(t.instanceColor!==null)this.instanceColor=t.instanceColor.clone();if(this.count=t.count,t.boundingBox!==null)this.boundingBox=t.boundingBox.clone();if(t.boundingSphere!==null)this.boundingSphere=t.boundingSphere.clone();return this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,s=n.length+1,r=t*s+1;for(let o=0;o<n.length;o++)n[o]=i[r+o]}raycast(t,e){let n=this.matrixWorld,i=this.count;if(Zr.geometry=this.geometry,Zr.material=this.material,Zr.material===void 0)return;if(this.boundingSphere===null)this.computeBoundingSphere();if(Jr.copy(this.boundingSphere),Jr.applyMatrix4(n),t.ray.intersectsSphere(Jr)===!1)return;for(let s=0;s<i;s++){this.getMatrixAt(s,ir),vd.multiplyMatrices(n,ir),Zr.matrixWorld=vd,Zr.raycast(t,ya);for(let r=0,o=ya.length;r<o;r++){let a=ya[r];a.instanceId=s,a.object=this,e.push(a)}ya.length=0}}setColorAt(t,e){if(this.instanceColor===null)this.instanceColor=new to(new Float32Array(this.instanceMatrix.count*3).fill(1),3);e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){let n=e.morphTargetInfluences,i=n.length+1;if(this.morphTexture===null)this.morphTexture=new _r(new Float32Array(i*this.count),i,this.count,1028,1015);let s=this.morphTexture.source.data.data,r=0;for(let l=0;l<n.length;l++)r+=n[l];let o=this.geometry.morphTargetsRelative?1:1-r,a=i*t;s[a]=o,s.set(n,a+1)}updateMorphTargets(){}dispose(){if(this.dispatchEvent({type:"dispose"}),this.morphTexture!==null)this.morphTexture.dispose(),this.morphTexture=null}}var sc=new D,Ng=new D,Fg=new Gt;class _i{constructor(t=new D(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let i=sc.subVectors(n,e).cross(Ng.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(sc),i=this.normal.dot(n);if(i===0){if(this.distanceToPoint(t.start)===0)return e.copy(t.start);return null}let s=-(t.start.dot(this.normal)+this.constant)/i;if(s<0||s>1)return null;return e.copy(t.start).addScaledVector(n,s)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||Fg.getNormalMatrix(t),i=this.coplanarPoint(sc).applyMatrix4(t),s=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(s),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}var gs=new ys,kg=new Vt(0.5,0.5),ba=new D;class po{constructor(t=new _i,e=new _i,n=new _i,i=new _i,s=new _i,r=new _i){this.planes=[t,e,n,i,s,r]}set(t,e,n,i,s,r){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(i),o[4].copy(s),o[5].copy(r),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=2000,n=!1){let i=this.planes,s=t.elements,r=s[0],o=s[1],a=s[2],l=s[3],c=s[4],h=s[5],u=s[6],d=s[7],f=s[8],g=s[9],v=s[10],m=s[11],p=s[12],w=s[13],_=s[14],S=s[15];if(i[0].setComponents(l-r,d-c,m-f,S-p).normalize(),i[1].setComponents(l+r,d+c,m+f,S+p).normalize(),i[2].setComponents(l+o,d+h,m+g,S+w).normalize(),i[3].setComponents(l-o,d-h,m-g,S-w).normalize(),n)i[4].setComponents(a,u,v,_).normalize(),i[5].setComponents(l-a,d-u,m-v,S-_).normalize();else if(i[4].setComponents(l-a,d-u,m-v,S-_).normalize(),e===2000)i[5].setComponents(l+a,d+u,m+v,S+_).normalize();else if(e===2001)i[5].setComponents(a,u,v,_).normalize();else throw Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0){if(t.boundingSphere===null)t.computeBoundingSphere();gs.copy(t.boundingSphere).applyMatrix4(t.matrixWorld)}else{let e=t.geometry;if(e.boundingSphere===null)e.computeBoundingSphere();gs.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(gs)}intersectsSprite(t){gs.center.set(0,0,0);let e=kg.distanceTo(t.center);return gs.radius=0.7071067811865476+e,gs.applyMatrix4(t.matrixWorld),this.intersectsSphere(gs)}intersectsSphere(t){let e=this.planes,n=t.center,i=-t.radius;for(let s=0;s<6;s++)if(e[s].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let i=e[n];if(ba.x=i.normal.x>0?t.max.x:t.min.x,ba.y=i.normal.y>0?t.max.y:t.min.y,ba.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(ba)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Za extends Ke{constructor(t,e,n=1014,i,s,r,o=1003,a=1003,l,c=1026,h=1){if(c!==1026&&c!==1027)throw Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:t,height:e,depth:h};super(u,i,s,r,o,a,c,n,l);this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new uo(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);if(this.compareFunction!==null)e.compareFunction=this.compareFunction;return e}}class Ja extends Ke{constructor(t=null){super();this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}}class fn extends Fe{constructor(t=1,e=1,n=1,i=32,s=1,r=!1,o=0,a=Math.PI*2){super();this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a};let l=this;i=Math.floor(i),s=Math.floor(s);let c=[],h=[],u=[],d=[],f=0,g=[],v=n/2,m=0;if(p(),r===!1){if(t>0)w(!0);if(e>0)w(!1)}this.setIndex(c),this.setAttribute("position",new pe(h,3)),this.setAttribute("normal",new pe(u,3)),this.setAttribute("uv",new pe(d,2));function p(){let _=new D,S=new D,R=0,T=(e-t)/n;for(let E=0;E<=s;E++){let L=[],b=E/s,M=b*(e-t)+t;for(let C=0;C<=i;C++){let B=C/i,H=B*a+o,z=Math.sin(H),Z=Math.cos(H);S.x=M*z,S.y=-b*n+v,S.z=M*Z,h.push(S.x,S.y,S.z),_.set(z,T,Z).normalize(),u.push(_.x,_.y,_.z),d.push(B,1-b),L.push(f++)}g.push(L)}for(let E=0;E<i;E++)for(let L=0;L<s;L++){let b=g[L][E],M=g[L+1][E],C=g[L+1][E+1],B=g[L][E+1];if(t>0||L!==0)c.push(b,M,B),R+=3;if(e>0||L!==s-1)c.push(M,C,B),R+=3}l.addGroup(m,R,0),m+=R}function w(_){let S=f,R=new Vt,T=new D,E=0,L=_===!0?t:e,b=_===!0?1:-1;for(let C=1;C<=i;C++)h.push(0,v*b,0),u.push(0,b,0),d.push(0.5,0.5),f++;let M=f;for(let C=0;C<=i;C++){let H=C/i*a+o,z=Math.cos(H),Z=Math.sin(H);T.x=L*Z,T.y=v*b,T.z=L*z,h.push(T.x,T.y,T.z),u.push(0,b,0),R.x=z*0.5+0.5,R.y=Z*0.5*b+0.5,d.push(R.x,R.y),f++}for(let C=0;C<i;C++){let B=S+C,H=M+C;if(_===!0)c.push(H,H+1,B);else c.push(H+1,H,B);E+=3}l.addGroup(m,E,_===!0?1:2),m+=E}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new fn(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class mo extends Fe{constructor(t=[],e=[],n=1,i=0){super();this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:i};let s=[],r=[];if(o(i),l(n),c(),this.setAttribute("position",new pe(s,3)),this.setAttribute("normal",new pe(s.slice(),3)),this.setAttribute("uv",new pe(r,2)),i===0)this.computeVertexNormals();else this.normalizeNormals();function o(p){let w=new D,_=new D,S=new D;for(let R=0;R<e.length;R+=3)d(e[R+0],w),d(e[R+1],_),d(e[R+2],S),a(w,_,S,p)}function a(p,w,_,S){let R=S+1,T=[];for(let E=0;E<=R;E++){T[E]=[];let L=p.clone().lerp(_,E/R),b=w.clone().lerp(_,E/R),M=R-E;for(let C=0;C<=M;C++)if(C===0&&E===R)T[E][C]=L;else T[E][C]=L.clone().lerp(b,C/M)}for(let E=0;E<R;E++)for(let L=0;L<2*(R-E)-1;L++){let b=Math.floor(L/2);if(L%2===0)u(T[E][b+1]),u(T[E+1][b]),u(T[E][b]);else u(T[E][b+1]),u(T[E+1][b+1]),u(T[E+1][b])}}function l(p){let w=new D;for(let _=0;_<s.length;_+=3)w.x=s[_+0],w.y=s[_+1],w.z=s[_+2],w.normalize().multiplyScalar(p),s[_+0]=w.x,s[_+1]=w.y,s[_+2]=w.z}function c(){let p=new D;for(let w=0;w<s.length;w+=3){p.x=s[w+0],p.y=s[w+1],p.z=s[w+2];let _=v(p)/2/Math.PI+0.5,S=m(p)/Math.PI+0.5;r.push(_,1-S)}f(),h()}function h(){for(let p=0;p<r.length;p+=6){let w=r[p+0],_=r[p+2],S=r[p+4],R=Math.max(w,_,S),T=Math.min(w,_,S);if(R>0.9&&T<0.1){if(w<0.2)r[p+0]+=1;if(_<0.2)r[p+2]+=1;if(S<0.2)r[p+4]+=1}}}function u(p){s.push(p.x,p.y,p.z)}function d(p,w){let _=p*3;w.x=t[_+0],w.y=t[_+1],w.z=t[_+2]}function f(){let p=new D,w=new D,_=new D,S=new D,R=new Vt,T=new Vt,E=new Vt;for(let L=0,b=0;L<s.length;L+=9,b+=6){p.set(s[L+0],s[L+1],s[L+2]),w.set(s[L+3],s[L+4],s[L+5]),_.set(s[L+6],s[L+7],s[L+8]),R.set(r[b+0],r[b+1]),T.set(r[b+2],r[b+3]),E.set(r[b+4],r[b+5]),S.copy(p).add(w).add(_).divideScalar(3);let M=v(S);g(R,b+0,p,M),g(T,b+2,w,M),g(E,b+4,_,M)}}function g(p,w,_,S){if(S<0&&p.x===1)r[w]=p.x-1;if(_.x===0&&_.z===0)r[w]=S/2/Math.PI+0.5}function v(p){return Math.atan2(p.z,-p.x)}function m(p){return Math.atan2(-p.y,Math.sqrt(p.x*p.x+p.z*p.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new mo(t.vertices,t.indices,t.radius,t.details)}}class go extends mo{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],s=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,s,t,e);this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new go(t.radius,t.detail)}}class vo extends mo{constructor(t=1,e=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],i=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,i,t,e);this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new vo(t.radius,t.detail)}}class _o extends Fe{constructor(t=1,e=1,n=1,i=1){super();this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};let s=t/2,r=e/2,o=Math.floor(n),a=Math.floor(i),l=o+1,c=a+1,h=t/o,u=e/a,d=[],f=[],g=[],v=[];for(let m=0;m<c;m++){let p=m*u-r;for(let w=0;w<l;w++){let _=w*h-s;f.push(_,-p,0),g.push(0,0,1),v.push(w/o),v.push(1-m/a)}}for(let m=0;m<a;m++)for(let p=0;p<o;p++){let w=p+l*m,_=p+l*(m+1),S=p+1+l*(m+1),R=p+1+l*m;d.push(w,_,R),d.push(_,S,R)}this.setIndex(d),this.setAttribute("position",new pe(f,3)),this.setAttribute("normal",new pe(g,3)),this.setAttribute("uv",new pe(v,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new _o(t.width,t.height,t.widthSegments,t.heightSegments)}}class xo extends Fe{constructor(t=1,e=32,n=16,i=0,s=Math.PI*2,r=0,o=Math.PI){super();this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:s,thetaStart:r,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let a=Math.min(r+o,Math.PI),l=0,c=[],h=new D,u=new D,d=[],f=[],g=[],v=[];for(let m=0;m<=n;m++){let p=[],w=m/n,_=0;if(m===0&&r===0)_=0.5/e;else if(m===n&&a===Math.PI)_=-0.5/e;for(let S=0;S<=e;S++){let R=S/e;h.x=-t*Math.cos(i+R*s)*Math.sin(r+w*o),h.y=t*Math.cos(r+w*o),h.z=t*Math.sin(i+R*s)*Math.sin(r+w*o),f.push(h.x,h.y,h.z),u.copy(h).normalize(),g.push(u.x,u.y,u.z),v.push(R+_,1-w),p.push(l++)}c.push(p)}for(let m=0;m<n;m++)for(let p=0;p<e;p++){let w=c[m][p+1],_=c[m][p],S=c[m+1][p],R=c[m+1][p+1];if(m!==0||r>0)d.push(w,_,R);if(m!==n-1||a<Math.PI)d.push(_,S,R)}this.setIndex(d),this.setAttribute("position",new pe(f,3)),this.setAttribute("normal",new pe(g,3)),this.setAttribute("uv",new pe(v,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new xo(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class yo extends Fe{constructor(t=1,e=0.4,n=12,i=48,s=Math.PI*2){super();this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:i,arc:s},n=Math.floor(n),i=Math.floor(i);let r=[],o=[],a=[],l=[],c=new D,h=new D,u=new D;for(let d=0;d<=n;d++)for(let f=0;f<=i;f++){let g=f/i*s,v=d/n*Math.PI*2;h.x=(t+e*Math.cos(v))*Math.cos(g),h.y=(t+e*Math.cos(v))*Math.sin(g),h.z=e*Math.sin(v),o.push(h.x,h.y,h.z),c.x=t*Math.cos(g),c.y=t*Math.sin(g),u.subVectors(h,c).normalize(),a.push(u.x,u.y,u.z),l.push(f/i),l.push(d/n)}for(let d=1;d<=n;d++)for(let f=1;f<=i;f++){let g=(i+1)*d+f-1,v=(i+1)*(d-1)+f-1,m=(i+1)*(d-1)+f,p=(i+1)*d+f;r.push(g,v,p),r.push(v,m,p)}this.setIndex(r),this.setAttribute("position",new pe(o,3)),this.setAttribute("normal",new pe(a,3)),this.setAttribute("uv",new pe(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new yo(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}}class Yn extends bs{constructor(t){super();this.isMeshPhongMaterial=!0,this.type="MeshPhongMaterial",this.color=new Dt(16777215),this.specular=new Dt(1118481),this.shininess=30,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Dt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new Vt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new qn,this.combine=0,this.reflectivity=1,this.refractionRatio=0.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.specular.copy(t.specular),this.shininess=t.shininess,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class rh extends bs{constructor(t){super();this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=3200,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class oh extends bs{constructor(t){super();this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}function Ma(t,e){if(!t||t.constructor===e)return t;if(typeof e.BYTES_PER_ELEMENT==="number")return new e(t);return Array.prototype.slice.call(t)}function Og(t){return ArrayBuffer.isView(t)&&!(t instanceof DataView)}class xr{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,i=e[n],s=e[n-1];n:{t:{let r;e:{i:if(!(t<i)){for(let o=n+2;;){if(i===void 0){if(t<s)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(s=i,i=e[++n],t<i)break t}r=e.length;break e}if(!(t>=s)){let o=e[1];if(t<o)n=2,s=o;for(let a=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(i=s,s=e[--n-1],t>=s)break t}r=n,n=0;break e}break n}while(n<r){let o=n+r>>>1;if(t<e[o])r=o;else n=o+1}if(i=e[n],s=e[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,i)}return this.interpolate_(n,s,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=t*i;for(let r=0;r!==i;++r)e[r]=n[s+r];return e}interpolate_(){throw Error("call to abstract method")}intervalChanged_(){}}class ah extends xr{constructor(t,e,n,i){super(t,e,n,i);this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:2400,endingEnd:2400}}intervalChanged_(t,e,n){let i=this.parameterPositions,s=t-2,r=t+1,o=i[s],a=i[r];if(o===void 0)switch(this.getSettings_().endingStart){case 2401:s=t,o=2*e-n;break;case 2402:s=i.length-2,o=e+i[s]-i[s+1];break;default:s=t,o=n}if(a===void 0)switch(this.getSettings_().endingEnd){case 2401:r=t,a=2*n-e;break;case 2402:r=1,a=n+i[1]-i[0];break;default:r=t-1,a=e}let l=(n-e)*0.5,c=this.valueSize;this._weightPrev=l/(e-o),this._weightNext=l/(a-n),this._offsetPrev=s*c,this._offsetNext=r*c}interpolate_(t,e,n,i){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,a=t*o,l=a-o,c=this._offsetPrev,h=this._offsetNext,u=this._weightPrev,d=this._weightNext,f=(n-e)/(i-e),g=f*f,v=g*f,m=-u*v+2*u*g-u*f,p=(1+u)*v+(-1.5-2*u)*g+(-0.5+u)*f+1,w=(-1-d)*v+(1.5+d)*g+0.5*f,_=d*v-d*g;for(let S=0;S!==o;++S)s[S]=m*r[c+S]+p*r[l+S]+w*r[a+S]+_*r[h+S];return s}}class lh extends xr{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,a=t*o,l=a-o,c=(n-e)/(i-e),h=1-c;for(let u=0;u!==o;++u)s[u]=r[l+u]*h+r[a+u]*c;return s}}class ch extends xr{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}}class Gn{constructor(t,e,n,i){if(t===void 0)throw Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Ma(e,this.TimeBufferType),this.values=Ma(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Ma(t.times,Array),values:Ma(t.values,Array)};let i=t.getInterpolation();if(i!==t.DefaultInterpolation)n.interpolation=i}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new ch(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new lh(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new ah(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case 2300:e=this.InterpolantFactoryMethodDiscrete;break;case 2301:e=this.InterpolantFactoryMethodLinear;break;case 2302:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return 2300;case this.InterpolantFactoryMethodLinear:return 2301;case this.InterpolantFactoryMethodSmooth:return 2302}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t}return this}trim(t,e){let n=this.times,i=n.length,s=0,r=i-1;while(s!==i&&n[s]<t)++s;while(r!==-1&&n[r]>e)--r;if(++r,s!==0||r!==i){if(s>=r)r=Math.max(r,1),s=r-1;let o=this.getValueSize();this.times=n.slice(s,r),this.values=this.values.slice(s*o,r*o)}return this}validate(){let t=!0,e=this.getValueSize();if(e-Math.floor(e)!==0)console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1;let n=this.times,i=this.values,s=n.length;if(s===0)console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1;let r=null;for(let o=0;o!==s;o++){let a=n[o];if(typeof a==="number"&&isNaN(a)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,a),t=!1;break}if(r!==null&&r>a){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,a,r),t=!1;break}r=a}if(i!==void 0){if(Og(i))for(let o=0,a=i.length;o!==a;++o){let l=i[o];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,l),t=!1;break}}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===2302,s=t.length-1,r=1;for(let o=1;o<s;++o){let a=!1,l=t[o],c=t[o+1];if(l!==c&&(o!==1||l!==t[0]))if(!i){let h=o*n,u=h-n,d=h+n;for(let f=0;f!==n;++f){let g=e[h+f];if(g!==e[u+f]||g!==e[d+f]){a=!0;break}}}else a=!0;if(a){if(o!==r){t[r]=t[o];let h=o*n,u=r*n;for(let d=0;d!==n;++d)e[u+d]=e[h+d]}++r}}if(s>0){t[r]=t[s];for(let o=s*n,a=r*n,l=0;l!==n;++l)e[a+l]=e[o+l];++r}if(r!==t.length)this.times=t.slice(0,r),this.values=e.slice(0,r*n);else this.times=t,this.values=e;return this}clone(){let t=this.times.slice(),e=this.values.slice(),i=new this.constructor(this.name,t,e);return i.createInterpolant=this.createInterpolant,i}}Gn.prototype.ValueTypeName="";Gn.prototype.TimeBufferType=Float32Array;Gn.prototype.ValueBufferType=Float32Array;Gn.prototype.DefaultInterpolation=2301;class Ss extends Gn{constructor(t,e,n){super(t,e,n)}}Ss.prototype.ValueTypeName="bool";Ss.prototype.ValueBufferType=Array;Ss.prototype.DefaultInterpolation=2300;Ss.prototype.InterpolantFactoryMethodLinear=void 0;Ss.prototype.InterpolantFactoryMethodSmooth=void 0;class hh extends Gn{constructor(t,e,n,i){super(t,e,n,i)}}hh.prototype.ValueTypeName="color";class uh extends Gn{constructor(t,e,n,i){super(t,e,n,i)}}uh.prototype.ValueTypeName="number";class dh extends xr{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let s=this.resultBuffer,r=this.sampleValues,o=this.valueSize,a=(n-e)/(i-e),l=t*o;for(let c=l+o;l!==c;l+=4)rn.slerpFlat(s,0,r,l-o,r,l,a);return s}}class Ka extends Gn{constructor(t,e,n,i){super(t,e,n,i)}InterpolantFactoryMethodLinear(t){return new dh(this.times,this.values,this.getValueSize(),t)}}Ka.prototype.ValueTypeName="quaternion";Ka.prototype.InterpolantFactoryMethodSmooth=void 0;class ws extends Gn{constructor(t,e,n){super(t,e,n)}}ws.prototype.ValueTypeName="string";ws.prototype.ValueBufferType=Array;ws.prototype.DefaultInterpolation=2300;ws.prototype.InterpolantFactoryMethodLinear=void 0;ws.prototype.InterpolantFactoryMethodSmooth=void 0;class fh extends Gn{constructor(t,e,n,i){super(t,e,n,i)}}fh.prototype.ValueTypeName="vector";var Sa={enabled:!1,files:{},add:function(t,e){if(this.enabled===!1)return;this.files[t]=e},get:function(t){if(this.enabled===!1)return;return this.files[t]},remove:function(t){delete this.files[t]},clear:function(){this.files={}}};class ph{constructor(t,e,n){let i=this,s=!1,r=0,o=0,a=void 0,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.abortController=new AbortController,this.itemStart=function(c){if(o++,s===!1){if(i.onStart!==void 0)i.onStart(c,r,o)}s=!0},this.itemEnd=function(c){if(r++,i.onProgress!==void 0)i.onProgress(c,r,o);if(r===o){if(s=!1,i.onLoad!==void 0)i.onLoad()}},this.itemError=function(c){if(i.onError!==void 0)i.onError(c)},this.resolveURL=function(c){if(a)return a(c);return c},this.setURLModifier=function(c){return a=c,this},this.addHandler=function(c,h){return l.push(c,h),this},this.removeHandler=function(c){let h=l.indexOf(c);if(h!==-1)l.splice(h,2);return this},this.getHandler=function(c){for(let h=0,u=l.length;h<u;h+=2){let d=l[h],f=l[h+1];if(d.global)d.lastIndex=0;if(d.test(c))return f}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}}var Af=new ph;class bo{constructor(t){this.manager=t!==void 0?t:Af,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(i,s){n.load(t,i,e,s)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}}bo.DEFAULT_MATERIAL_NAME="__DEFAULT";var sr=new WeakMap;class mh extends bo{constructor(t){super(t)}load(t,e,n,i){if(this.path!==void 0)t=this.path+t;t=this.manager.resolveURL(t);let s=this,r=Sa.get(`image:${t}`);if(r!==void 0){if(r.complete===!0)s.manager.itemStart(t),setTimeout(function(){if(e)e(r);s.manager.itemEnd(t)},0);else{let h=sr.get(r);if(h===void 0)h=[],sr.set(r,h);h.push({onLoad:e,onError:i})}return r}let o=lr("img");function a(){if(c(),e)e(this);let h=sr.get(this)||[];for(let u=0;u<h.length;u++){let d=h[u];if(d.onLoad)d.onLoad(this)}sr.delete(this),s.manager.itemEnd(t)}function l(h){if(c(),i)i(h);Sa.remove(`image:${t}`);let u=sr.get(this)||[];for(let d=0;d<u.length;d++){let f=u[d];if(f.onError)f.onError(h)}sr.delete(this),s.manager.itemError(t),s.manager.itemEnd(t)}function c(){o.removeEventListener("load",a,!1),o.removeEventListener("error",l,!1)}if(o.addEventListener("load",a,!1),o.addEventListener("error",l,!1),t.slice(0,5)!=="data:"){if(this.crossOrigin!==void 0)o.crossOrigin=this.crossOrigin}return Sa.add(`image:${t}`,o),s.manager.itemStart(t),o.src=t,o}}class ja extends bo{constructor(t){super(t)}load(t,e,n,i){let s=new Ke,r=new mh(this.manager);return r.setCrossOrigin(this.crossOrigin),r.setPath(this.path),r.load(t,function(o){if(s.image=o,s.needsUpdate=!0,e!==void 0)e(s)},n,i),s}}class Mo extends Me{constructor(t,e=1){super();this.isLight=!0,this.type="Light",this.color=new Dt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);if(e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0)e.object.groundColor=this.groundColor.getHex();if(this.distance!==void 0)e.object.distance=this.distance;if(this.angle!==void 0)e.object.angle=this.angle;if(this.decay!==void 0)e.object.decay=this.decay;if(this.penumbra!==void 0)e.object.penumbra=this.penumbra;if(this.shadow!==void 0)e.object.shadow=this.shadow.toJSON();if(this.target!==void 0)e.object.target=this.target.uuid;return e}}class Qa extends Mo{constructor(t,e,n){super(t,n);this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Me.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Dt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}var rc=new se,xd=new D,yd=new D;class gh{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Vt(512,512),this.mapType=1009,this.map=null,this.mapPass=null,this.matrix=new se,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new po,this._frameExtents=new Vt(1,1),this._viewportCount=1,this._viewports=[new ne(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,n=this.matrix;if(xd.setFromMatrixPosition(t.matrixWorld),e.position.copy(xd),yd.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(yd),e.updateMatrixWorld(),rc.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(rc,e.coordinateSystem,e.reversedDepth),e.reversedDepth)n.set(0.5,0,0,0.5,0,0.5,0,0.5,0,0,1,0,0,0,0,1);else n.set(0.5,0,0,0.5,0,0.5,0,0.5,0,0,0.5,0.5,0,0,0,1);n.multiply(rc)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){if(this.map)this.map.dispose();if(this.mapPass)this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};if(this.intensity!==1)t.intensity=this.intensity;if(this.bias!==0)t.bias=this.bias;if(this.normalBias!==0)t.normalBias=this.normalBias;if(this.radius!==1)t.radius=this.radius;if(this.mapSize.x!==512||this.mapSize.y!==512)t.mapSize=this.mapSize.toArray();return t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}var bd=new se,Kr=new D,oc=new D;class Rf extends gh{constructor(){super(new nn(90,1,0.5,500));this.isPointLightShadow=!0,this._frameExtents=new Vt(4,2),this._viewportCount=6,this._viewports=[new ne(2,1,1,1),new ne(0,1,1,1),new ne(3,1,1,1),new ne(1,1,1,1),new ne(3,0,1,1),new ne(1,0,1,1)],this._cubeDirections=[new D(1,0,0),new D(-1,0,0),new D(0,0,1),new D(0,0,-1),new D(0,1,0),new D(0,-1,0)],this._cubeUps=[new D(0,1,0),new D(0,1,0),new D(0,1,0),new D(0,1,0),new D(0,0,1),new D(0,0,-1)]}updateMatrices(t,e=0){let n=this.camera,i=this.matrix,s=t.distance||n.far;if(s!==n.far)n.far=s,n.updateProjectionMatrix();Kr.setFromMatrixPosition(t.matrixWorld),n.position.copy(Kr),oc.copy(n.position),oc.add(this._cubeDirections[e]),n.up.copy(this._cubeUps[e]),n.lookAt(oc),n.updateMatrixWorld(),i.makeTranslation(-Kr.x,-Kr.y,-Kr.z),bd.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(bd,n.coordinateSystem,n.reversedDepth)}}class tl extends Mo{constructor(t,e,n=0,i=2){super(t,e);this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new Rf}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}}class el extends qa{constructor(t=-1,e=1,n=1,i=-1,s=0.1,r=2000){super();this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=s,this.far=r,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,s,r){if(this.view===null)this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1};this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){if(this.view!==null)this.view.enabled=!1;this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,s=n-t,r=n+t,o=i+e,a=i-e;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,c=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=l*this.view.offsetX,r=s+l*this.view.width,o-=c*this.view.offsetY,a=o-c*this.view.height}this.projectionMatrix.makeOrthographic(s,r,o,a,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);if(e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null)e.object.view=Object.assign({},this.view);return e}}class Cf extends gh{constructor(){super(new el(-5,5,5,-5,0.5,500));this.isDirectionalLightShadow=!0}}class So extends Mo{constructor(t,e){super(t,e);this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Me.DEFAULT_UP),this.updateMatrix(),this.target=new Me,this.shadow=new Cf}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class vh extends nn{constructor(t=[]){super();this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}}var _h="\\[\\]\\.:\\/",Bg=new RegExp("["+_h+"]","g"),xh="[^"+_h+"]",zg="[^"+_h.replace("\\.","")+"]",Hg=/((?:WC+[\/:])*)/.source.replace("WC",xh),Gg=/(WCOD+)?/.source.replace("WCOD",zg),Vg=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",xh),Wg=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",xh),Xg=new RegExp("^"+Hg+Gg+Vg+Wg+"$"),qg=["material","materials","bones","map"];class If{constructor(t,e,n){let i=n||re.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];if(i!==void 0)i.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,s=n.length;i!==s;++i)n[i].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}}class re{constructor(t,e,n){this.path=e,this.parsedPath=n||re.parseTrackName(e),this.node=re.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){if(!(t&&t.isAnimationObjectGroup))return new re(t,e,n);else return new re.Composite(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Bg,"")}static parseTrackName(t){let e=Xg.exec(t);if(e===null)throw Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let s=n.nodeName.substring(i+1);if(qg.indexOf(s)!==-1)n.nodeName=n.nodeName.substring(0,i),n.objectName=s}if(n.propertyName===null||n.propertyName.length===0)throw Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(s){for(let r=0;r<s.length;r++){let o=s[r];if(o.name===e||o.uuid===e)return o;let a=n(o.children);if(a)return a}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,{objectName:n,propertyName:i,propertyIndex:s}=e;if(!t)t=re.findNode(this.rootNode,e.nodeName),this.node=t;if(this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let c=0;c<t.length;c++)if(t[c].name===l){l=c;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(l!==void 0){if(t[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let r=t[i];if(r===void 0){let l=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+i+" but it wasn't found.",t);return}let o=this.Versioning.None;if(this.targetObject=t,t.isMaterial===!0)o=this.Versioning.NeedsUpdate;else if(t.isObject3D===!0)o=this.Versioning.MatrixWorldNeedsUpdate;let a=this.BindingType.Direct;if(s!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}if(t.morphTargetDictionary[s]!==void 0)s=t.morphTargetDictionary[s]}a=this.BindingType.ArrayElement,this.resolvedProperty=r,this.propertyIndex=s}else if(r.fromArray!==void 0&&r.toArray!==void 0)a=this.BindingType.HasFromToArray,this.resolvedProperty=r;else if(Array.isArray(r))a=this.BindingType.EntireArray,this.resolvedProperty=r;else this.propertyName=i;this.getValue=this.GetterByBindingType[a],this.setValue=this.SetterByBindingTypeAndVersioning[a][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}}re.Composite=If;re.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};re.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};re.prototype.GetterByBindingType=[re.prototype._getValue_direct,re.prototype._getValue_array,re.prototype._getValue_arrayElement,re.prototype._getValue_toArray];re.prototype.SetterByBindingTypeAndVersioning=[[re.prototype._setValue_direct,re.prototype._setValue_direct_setNeedsUpdate,re.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[re.prototype._setValue_array,re.prototype._setValue_array_setNeedsUpdate,re.prototype._setValue_array_setMatrixWorldNeedsUpdate],[re.prototype._setValue_arrayElement,re.prototype._setValue_arrayElement_setNeedsUpdate,re.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[re.prototype._setValue_fromArray,re.prototype._setValue_fromArray_setNeedsUpdate,re.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Gb=new Float32Array(1);var Md=new Vt;class nl{constructor(t=new Vt(1/0,1/0),e=new Vt(-1/0,-1/0)){this.isBox2=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Md.copy(e).multiplyScalar(0.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=1/0,this.max.x=this.max.y=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y}getCenter(t){return this.isEmpty()?t.set(0,0):t.addVectors(this.min,this.max).multiplyScalar(0.5)}getSize(t){return this.isEmpty()?t.set(0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Md).distanceTo(t)}intersect(t){if(this.min.max(t.min),this.max.min(t.max),this.isEmpty())this.makeEmpty();return this}union(t){return this.min.min(t.min),this.max.max(t.max),this}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}function yh(t,e,n,i){let s=Yg(i);switch(n){case 1021:return t*e;case 1028:return t*e/s.components*s.byteLength;case 1029:return t*e/s.components*s.byteLength;case 1030:return t*e*2/s.components*s.byteLength;case 1031:return t*e*2/s.components*s.byteLength;case 1022:return t*e*3/s.components*s.byteLength;case 1023:return t*e*4/s.components*s.byteLength;case 1033:return t*e*4/s.components*s.byteLength;case 33776:case 33777:return Math.floor((t+3)/4)*Math.floor((e+3)/4)*8;case 33778:case 33779:return Math.floor((t+3)/4)*Math.floor((e+3)/4)*16;case 35841:case 35843:return Math.max(t,16)*Math.max(e,8)/4;case 35840:case 35842:return Math.max(t,8)*Math.max(e,8)/2;case 36196:case 37492:return Math.floor((t+3)/4)*Math.floor((e+3)/4)*8;case 37496:return Math.floor((t+3)/4)*Math.floor((e+3)/4)*16;case 37808:return Math.floor((t+3)/4)*Math.floor((e+3)/4)*16;case 37809:return Math.floor((t+4)/5)*Math.floor((e+3)/4)*16;case 37810:return Math.floor((t+4)/5)*Math.floor((e+4)/5)*16;case 37811:return Math.floor((t+5)/6)*Math.floor((e+4)/5)*16;case 37812:return Math.floor((t+5)/6)*Math.floor((e+5)/6)*16;case 37813:return Math.floor((t+7)/8)*Math.floor((e+4)/5)*16;case 37814:return Math.floor((t+7)/8)*Math.floor((e+5)/6)*16;case 37815:return Math.floor((t+7)/8)*Math.floor((e+7)/8)*16;case 37816:return Math.floor((t+9)/10)*Math.floor((e+4)/5)*16;case 37817:return Math.floor((t+9)/10)*Math.floor((e+5)/6)*16;case 37818:return Math.floor((t+9)/10)*Math.floor((e+7)/8)*16;case 37819:return Math.floor((t+9)/10)*Math.floor((e+9)/10)*16;case 37820:return Math.floor((t+11)/12)*Math.floor((e+9)/10)*16;case 37821:return Math.floor((t+11)/12)*Math.floor((e+11)/12)*16;case 36492:case 36494:case 36495:return Math.ceil(t/4)*Math.ceil(e/4)*16;case 36283:case 36284:return Math.ceil(t/4)*Math.ceil(e/4)*8;case 36285:case 36286:return Math.ceil(t/4)*Math.ceil(e/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function Yg(t){switch(t){case 1009:case 1010:return{byteLength:1,components:1};case 1012:case 1011:case 1016:return{byteLength:2,components:1};case 1017:case 1018:return{byteLength:2,components:4};case 1014:case 1013:case 1015:return{byteLength:4,components:1};case 35902:case 35899:return{byteLength:4,components:3}}throw Error(`Unknown texture type ${t}.`)}if(typeof __THREE_DEVTOOLS__<"u")__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));if(typeof window<"u")if(window.__THREE__)console.warn("WARNING: Multiple instances of Three.js being imported.");else window.__THREE__="180";function tp(){let t=null,e=!1,n=null,i=null;function s(r,o){n(r,o),i=t.requestAnimationFrame(s)}return{start:function(){if(e===!0)return;if(n===null)return;i=t.requestAnimationFrame(s),e=!0},stop:function(){t.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){n=r},setContext:function(r){t=r}}}function Qg(t){let e=new WeakMap;function n(a,l){let{array:c,usage:h}=a,u=c.byteLength,d=t.createBuffer();t.bindBuffer(l,d),t.bufferData(l,c,h),a.onUploadCallback();let f;if(c instanceof Float32Array)f=t.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=t.HALF_FLOAT;else if(c instanceof Uint16Array)if(a.isFloat16BufferAttribute)f=t.HALF_FLOAT;else f=t.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=t.SHORT;else if(c instanceof Uint32Array)f=t.UNSIGNED_INT;else if(c instanceof Int32Array)f=t.INT;else if(c instanceof Int8Array)f=t.BYTE;else if(c instanceof Uint8Array)f=t.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=t.UNSIGNED_BYTE;else throw Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:u}}function i(a,l,c){let{array:h,updateRanges:u}=l;if(t.bindBuffer(c,a),u.length===0)t.bufferSubData(c,0,h);else{u.sort((f,g)=>f.start-g.start);let d=0;for(let f=1;f<u.length;f++){let g=u[d],v=u[f];if(v.start<=g.start+g.count+1)g.count=Math.max(g.count,v.start+v.count-g.start);else++d,u[d]=v}u.length=d+1;for(let f=0,g=u.length;f<g;f++){let v=u[f];t.bufferSubData(c,v.start*h.BYTES_PER_ELEMENT,h,v.start,v.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){if(a.isInterleavedBufferAttribute)a=a.data;return e.get(a)}function r(a){if(a.isInterleavedBufferAttribute)a=a.data;let l=e.get(a);if(l)t.deleteBuffer(l.buffer),e.delete(a)}function o(a,l){if(a.isInterleavedBufferAttribute)a=a.data;if(a.isGLBufferAttribute){let h=e.get(a);if(!h||h.version<a.version)e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=e.get(a);if(c===void 0)e.set(a,n(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var t0=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,e0=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,n0=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,i0=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,s0=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,r0=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,o0=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,a0=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,l0=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,c0=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,h0=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,u0=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,d0=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,f0=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,p0=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,m0=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,g0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,v0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,_0=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,x0=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,y0=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,b0=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,M0=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,S0=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,w0=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,T0=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,E0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,A0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,R0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,C0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,I0="gl_FragColor = linearToOutputTexel( gl_FragColor );",P0=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,L0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,D0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,U0=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,N0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,F0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,k0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,O0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,B0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,z0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,H0=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,G0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,V0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,W0=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,X0=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,q0=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Y0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,$0=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Z0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,J0=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,K0=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,j0=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Q0=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,tv=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,ev=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,nv=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,iv=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,sv=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,rv=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,ov=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,av=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,lv=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,cv=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,hv=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,uv=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,dv=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,fv=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,pv=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,mv=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,gv=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,vv=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,_v=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,xv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,yv=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,bv=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Mv=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Sv=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,wv=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Tv=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Ev=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Av=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Rv=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Cv=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Iv=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Pv=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Lv=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Dv=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Uv=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Nv=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Fv=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,kv=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Ov=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Bv=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,zv=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Hv=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Gv=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Vv=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Wv=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Xv=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,qv=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Yv=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,$v=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Zv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Jv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Kv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,jv=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Qv=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,t_=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,e_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,n_=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,i_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,s_=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,r_=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,o_=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,a_=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,l_=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,c_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,h_=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,u_=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,d_=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,f_=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,p_=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,m_=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`;var g_=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,v_=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,__=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,x_=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,y_=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,b_=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,M_=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,S_=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,w_=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,T_=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,E_=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,A_=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,R_=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,C_=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,I_=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,P_=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,L_=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Wt={alphahash_fragment:t0,alphahash_pars_fragment:e0,alphamap_fragment:n0,alphamap_pars_fragment:i0,alphatest_fragment:s0,alphatest_pars_fragment:r0,aomap_fragment:o0,aomap_pars_fragment:a0,batching_pars_vertex:l0,batching_vertex:c0,begin_vertex:h0,beginnormal_vertex:u0,bsdfs:d0,iridescence_fragment:f0,bumpmap_pars_fragment:p0,clipping_planes_fragment:m0,clipping_planes_pars_fragment:g0,clipping_planes_pars_vertex:v0,clipping_planes_vertex:_0,color_fragment:x0,color_pars_fragment:y0,color_pars_vertex:b0,color_vertex:M0,common:S0,cube_uv_reflection_fragment:w0,defaultnormal_vertex:T0,displacementmap_pars_vertex:E0,displacementmap_vertex:A0,emissivemap_fragment:R0,emissivemap_pars_fragment:C0,colorspace_fragment:I0,colorspace_pars_fragment:P0,envmap_fragment:L0,envmap_common_pars_fragment:D0,envmap_pars_fragment:U0,envmap_pars_vertex:N0,envmap_physical_pars_fragment:q0,envmap_vertex:F0,fog_vertex:k0,fog_pars_vertex:O0,fog_fragment:B0,fog_pars_fragment:z0,gradientmap_pars_fragment:H0,lightmap_pars_fragment:G0,lights_lambert_fragment:V0,lights_lambert_pars_fragment:W0,lights_pars_begin:X0,lights_toon_fragment:Y0,lights_toon_pars_fragment:$0,lights_phong_fragment:Z0,lights_phong_pars_fragment:J0,lights_physical_fragment:K0,lights_physical_pars_fragment:j0,lights_fragment_begin:Q0,lights_fragment_maps:tv,lights_fragment_end:ev,logdepthbuf_fragment:nv,logdepthbuf_pars_fragment:iv,logdepthbuf_pars_vertex:sv,logdepthbuf_vertex:rv,map_fragment:ov,map_pars_fragment:av,map_particle_fragment:lv,map_particle_pars_fragment:cv,metalnessmap_fragment:hv,metalnessmap_pars_fragment:uv,morphinstance_vertex:dv,morphcolor_vertex:fv,morphnormal_vertex:pv,morphtarget_pars_vertex:mv,morphtarget_vertex:gv,normal_fragment_begin:vv,normal_fragment_maps:_v,normal_pars_fragment:xv,normal_pars_vertex:yv,normal_vertex:bv,normalmap_pars_fragment:Mv,clearcoat_normal_fragment_begin:Sv,clearcoat_normal_fragment_maps:wv,clearcoat_pars_fragment:Tv,iridescence_pars_fragment:Ev,opaque_fragment:Av,packing:Rv,premultiplied_alpha_fragment:Cv,project_vertex:Iv,dithering_fragment:Pv,dithering_pars_fragment:Lv,roughnessmap_fragment:Dv,roughnessmap_pars_fragment:Uv,shadowmap_pars_fragment:Nv,shadowmap_pars_vertex:Fv,shadowmap_vertex:kv,shadowmask_pars_fragment:Ov,skinbase_vertex:Bv,skinning_pars_vertex:zv,skinning_vertex:Hv,skinnormal_vertex:Gv,specularmap_fragment:Vv,specularmap_pars_fragment:Wv,tonemapping_fragment:Xv,tonemapping_pars_fragment:qv,transmission_fragment:Yv,transmission_pars_fragment:$v,uv_pars_fragment:Zv,uv_pars_vertex:Jv,uv_vertex:Kv,worldpos_vertex:jv,background_vert:Qv,background_frag:t_,backgroundCube_vert:e_,backgroundCube_frag:n_,cube_vert:i_,cube_frag:s_,depth_vert:r_,depth_frag:o_,distanceRGBA_vert:a_,distanceRGBA_frag:l_,equirect_vert:c_,equirect_frag:h_,linedashed_vert:u_,linedashed_frag:d_,meshbasic_vert:f_,meshbasic_frag:p_,meshlambert_vert:m_,meshlambert_frag:g_,meshmatcap_vert:v_,meshmatcap_frag:__,meshnormal_vert:x_,meshnormal_frag:y_,meshphong_vert:b_,meshphong_frag:M_,meshphysical_vert:S_,meshphysical_frag:w_,meshtoon_vert:T_,meshtoon_frag:E_,points_vert:A_,points_frag:R_,shadow_vert:C_,shadow_frag:I_,sprite_vert:P_,sprite_frag:L_},rt={common:{diffuse:{value:new Dt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Gt},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Gt}},envmap:{envMap:{value:null},envMapRotation:{value:new Gt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:0.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Gt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Gt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Gt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Gt},normalScale:{value:new Vt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Gt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Gt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Gt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Gt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:0.00025},fogNear:{value:1},fogFar:{value:2000},fogColor:{value:new Dt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Dt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0},uvTransform:{value:new Gt}},sprite:{diffuse:{value:new Dt(16777215)},opacity:{value:1},center:{value:new Vt(0.5,0.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Gt},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0}}},ri={basic:{uniforms:on([rt.common,rt.specularmap,rt.envmap,rt.aomap,rt.lightmap,rt.fog]),vertexShader:Wt.meshbasic_vert,fragmentShader:Wt.meshbasic_frag},lambert:{uniforms:on([rt.common,rt.specularmap,rt.envmap,rt.aomap,rt.lightmap,rt.emissivemap,rt.bumpmap,rt.normalmap,rt.displacementmap,rt.fog,rt.lights,{emissive:{value:new Dt(0)}}]),vertexShader:Wt.meshlambert_vert,fragmentShader:Wt.meshlambert_frag},phong:{uniforms:on([rt.common,rt.specularmap,rt.envmap,rt.aomap,rt.lightmap,rt.emissivemap,rt.bumpmap,rt.normalmap,rt.displacementmap,rt.fog,rt.lights,{emissive:{value:new Dt(0)},specular:{value:new Dt(1118481)},shininess:{value:30}}]),vertexShader:Wt.meshphong_vert,fragmentShader:Wt.meshphong_frag},standard:{uniforms:on([rt.common,rt.envmap,rt.aomap,rt.lightmap,rt.emissivemap,rt.bumpmap,rt.normalmap,rt.displacementmap,rt.roughnessmap,rt.metalnessmap,rt.fog,rt.lights,{emissive:{value:new Dt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Wt.meshphysical_vert,fragmentShader:Wt.meshphysical_frag},toon:{uniforms:on([rt.common,rt.aomap,rt.lightmap,rt.emissivemap,rt.bumpmap,rt.normalmap,rt.displacementmap,rt.gradientmap,rt.fog,rt.lights,{emissive:{value:new Dt(0)}}]),vertexShader:Wt.meshtoon_vert,fragmentShader:Wt.meshtoon_frag},matcap:{uniforms:on([rt.common,rt.bumpmap,rt.normalmap,rt.displacementmap,rt.fog,{matcap:{value:null}}]),vertexShader:Wt.meshmatcap_vert,fragmentShader:Wt.meshmatcap_frag},points:{uniforms:on([rt.points,rt.fog]),vertexShader:Wt.points_vert,fragmentShader:Wt.points_frag},dashed:{uniforms:on([rt.common,rt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Wt.linedashed_vert,fragmentShader:Wt.linedashed_frag},depth:{uniforms:on([rt.common,rt.displacementmap]),vertexShader:Wt.depth_vert,fragmentShader:Wt.depth_frag},normal:{uniforms:on([rt.common,rt.bumpmap,rt.normalmap,rt.displacementmap,{opacity:{value:1}}]),vertexShader:Wt.meshnormal_vert,fragmentShader:Wt.meshnormal_frag},sprite:{uniforms:on([rt.sprite,rt.fog]),vertexShader:Wt.sprite_vert,fragmentShader:Wt.sprite_frag},background:{uniforms:{uvTransform:{value:new Gt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Wt.background_vert,fragmentShader:Wt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Gt}},vertexShader:Wt.backgroundCube_vert,fragmentShader:Wt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Wt.cube_vert,fragmentShader:Wt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Wt.equirect_vert,fragmentShader:Wt.equirect_frag},distanceRGBA:{uniforms:on([rt.common,rt.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1000}}]),vertexShader:Wt.distanceRGBA_vert,fragmentShader:Wt.distanceRGBA_frag},shadow:{uniforms:on([rt.lights,rt.fog,{color:{value:new Dt(0)},opacity:{value:1}}]),vertexShader:Wt.shadow_vert,fragmentShader:Wt.shadow_frag}};ri.physical={uniforms:on([ri.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Gt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Gt},clearcoatNormalScale:{value:new Vt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Gt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Gt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Gt},sheen:{value:0},sheenColor:{value:new Dt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Gt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Gt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Gt},transmissionSamplerSize:{value:new Vt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Gt},attenuationDistance:{value:0},attenuationColor:{value:new Dt(0)},specularColor:{value:new Dt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Gt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Gt},anisotropyVector:{value:new Vt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Gt}}]),vertexShader:Wt.meshphysical_vert,fragmentShader:Wt.meshphysical_frag};var il={r:0,b:0,g:0},Ts=new qn,D_=new se;function U_(t,e,n,i,s,r,o){let a=new Dt(0),l=r===!0?0:1,c,h,u=null,d=0,f=null;function g(_){let S=_.isScene===!0?_.background:null;if(S&&S.isTexture)S=(_.backgroundBlurriness>0?n:e).get(S);return S}function v(_){let S=!1,R=g(_);if(R===null)p(a,l);else if(R&&R.isColor)p(R,1),S=!0;let T=t.xr.getEnvironmentBlendMode();if(T==="additive")i.buffers.color.setClear(0,0,0,1,o);else if(T==="alpha-blend")i.buffers.color.setClear(0,0,0,0,o);if(t.autoClear||S)i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil)}function m(_,S){let R=g(S);if(R&&(R.isCubeTexture||R.mapping===so)){if(h===void 0)h=new Se(new Xi(1,1,1),new Hn({name:"BackgroundCubeMaterial",uniforms:Ms(ri.backgroundCube.uniforms),vertexShader:ri.backgroundCube.vertexShader,fragmentShader:ri.backgroundCube.fragmentShader,side:dn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(T,E,L){this.matrixWorld.copyPosition(L.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h);if(Ts.copy(S.backgroundRotation),Ts.x*=-1,Ts.y*=-1,Ts.z*=-1,R.isCubeTexture&&R.isRenderTargetTexture===!1)Ts.y*=-1,Ts.z*=-1;if(h.material.uniforms.envMap.value=R,h.material.uniforms.flipEnvMap.value=R.isCubeTexture&&R.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(D_.makeRotationFromEuler(Ts)),h.material.toneMapped=jt.getTransfer(R.colorSpace)!==me,u!==R||d!==R.version||f!==t.toneMapping)h.material.needsUpdate=!0,u=R,d=R.version,f=t.toneMapping;h.layers.enableAll(),_.unshift(h,h.geometry,h.material,0,0,null)}else if(R&&R.isTexture){if(c===void 0)c=new Se(new _o(2,2),new Hn({name:"BackgroundMaterial",uniforms:Ms(ri.background.uniforms),vertexShader:ri.background.vertexShader,fragmentShader:ri.background.fragmentShader,side:hr,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c);if(c.material.uniforms.t2D.value=R,c.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,c.material.toneMapped=jt.getTransfer(R.colorSpace)!==me,R.matrixAutoUpdate===!0)R.updateMatrix();if(c.material.uniforms.uvTransform.value.copy(R.matrix),u!==R||d!==R.version||f!==t.toneMapping)c.material.needsUpdate=!0,u=R,d=R.version,f=t.toneMapping;c.layers.enableAll(),_.unshift(c,c.geometry,c.material,0,0,null)}}function p(_,S){_.getRGB(il,nh(t)),i.buffers.color.setClear(il.r,il.g,il.b,S,o)}function w(){if(h!==void 0)h.geometry.dispose(),h.material.dispose(),h=void 0;if(c!==void 0)c.geometry.dispose(),c.material.dispose(),c=void 0}return{getClearColor:function(){return a},setClearColor:function(_,S=1){a.set(_),l=S,p(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(_){l=_,p(a,l)},render:v,addToRenderList:m,dispose:w}}function N_(t,e){let n=t.getParameter(t.MAX_VERTEX_ATTRIBS),i={},s=d(null),r=s,o=!1;function a(M,C,B,H,z){let Z=!1,W=u(H,B,C);if(r!==W)r=W,c(r.object);if(Z=f(M,H,B,z),Z)g(M,H,B,z);if(z!==null)e.update(z,t.ELEMENT_ARRAY_BUFFER);if(Z||o){if(o=!1,S(M,C,B,H),z!==null)t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,e.get(z).buffer)}}function l(){return t.createVertexArray()}function c(M){return t.bindVertexArray(M)}function h(M){return t.deleteVertexArray(M)}function u(M,C,B){let H=B.wireframe===!0,z=i[M.id];if(z===void 0)z={},i[M.id]=z;let Z=z[C.id];if(Z===void 0)Z={},z[C.id]=Z;let W=Z[H];if(W===void 0)W=d(l()),Z[H]=W;return W}function d(M){let C=[],B=[],H=[];for(let z=0;z<n;z++)C[z]=0,B[z]=0,H[z]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:C,enabledAttributes:B,attributeDivisors:H,object:M,attributes:{},index:null}}function f(M,C,B,H){let z=r.attributes,Z=C.attributes,W=0,j=B.getAttributes();for(let G in j)if(j[G].location>=0){let dt=z[G],Nt=Z[G];if(Nt===void 0){if(G==="instanceMatrix"&&M.instanceMatrix)Nt=M.instanceMatrix;if(G==="instanceColor"&&M.instanceColor)Nt=M.instanceColor}if(dt===void 0)return!0;if(dt.attribute!==Nt)return!0;if(Nt&&dt.data!==Nt.data)return!0;W++}if(r.attributesNum!==W)return!0;if(r.index!==H)return!0;return!1}function g(M,C,B,H){let z={},Z=C.attributes,W=0,j=B.getAttributes();for(let G in j)if(j[G].location>=0){let dt=Z[G];if(dt===void 0){if(G==="instanceMatrix"&&M.instanceMatrix)dt=M.instanceMatrix;if(G==="instanceColor"&&M.instanceColor)dt=M.instanceColor}let Nt={};if(Nt.attribute=dt,dt&&dt.data)Nt.data=dt.data;z[G]=Nt,W++}r.attributes=z,r.attributesNum=W,r.index=H}function v(){let M=r.newAttributes;for(let C=0,B=M.length;C<B;C++)M[C]=0}function m(M){p(M,0)}function p(M,C){let B=r.newAttributes,H=r.enabledAttributes,z=r.attributeDivisors;if(B[M]=1,H[M]===0)t.enableVertexAttribArray(M),H[M]=1;if(z[M]!==C)t.vertexAttribDivisor(M,C),z[M]=C}function w(){let M=r.newAttributes,C=r.enabledAttributes;for(let B=0,H=C.length;B<H;B++)if(C[B]!==M[B])t.disableVertexAttribArray(B),C[B]=0}function _(M,C,B,H,z,Z,W){if(W===!0)t.vertexAttribIPointer(M,C,B,z,Z);else t.vertexAttribPointer(M,C,B,H,z,Z)}function S(M,C,B,H){v();let z=H.attributes,Z=B.getAttributes(),W=C.defaultAttributeValues;for(let j in Z){let G=Z[j];if(G.location>=0){let at=z[j];if(at===void 0){if(j==="instanceMatrix"&&M.instanceMatrix)at=M.instanceMatrix;if(j==="instanceColor"&&M.instanceColor)at=M.instanceColor}if(at!==void 0){let dt=at.normalized,Nt=at.itemSize,Kt=e.get(at);if(Kt===void 0)continue;let{buffer:Le,type:te,bytesPerElement:q}=Kt,ot=te===t.INT||te===t.UNSIGNED_INT||at.gpuType===uc;if(at.isInterleavedBufferAttribute){let it=at.data,Mt=it.stride,kt=at.offset;if(it.isInstancedInterleavedBuffer){for(let Ot=0;Ot<G.locationSize;Ot++)p(G.location+Ot,it.meshPerAttribute);if(M.isInstancedMesh!==!0&&H._maxInstanceCount===void 0)H._maxInstanceCount=it.meshPerAttribute*it.count}else for(let Ot=0;Ot<G.locationSize;Ot++)m(G.location+Ot);t.bindBuffer(t.ARRAY_BUFFER,Le);for(let Ot=0;Ot<G.locationSize;Ot++)_(G.location+Ot,Nt/G.locationSize,te,dt,Mt*q,(kt+Nt/G.locationSize*Ot)*q,ot)}else{if(at.isInstancedBufferAttribute){for(let it=0;it<G.locationSize;it++)p(G.location+it,at.meshPerAttribute);if(M.isInstancedMesh!==!0&&H._maxInstanceCount===void 0)H._maxInstanceCount=at.meshPerAttribute*at.count}else for(let it=0;it<G.locationSize;it++)m(G.location+it);t.bindBuffer(t.ARRAY_BUFFER,Le);for(let it=0;it<G.locationSize;it++)_(G.location+it,Nt/G.locationSize,te,dt,Nt*q,Nt/G.locationSize*it*q,ot)}}else if(W!==void 0){let dt=W[j];if(dt!==void 0)switch(dt.length){case 2:t.vertexAttrib2fv(G.location,dt);break;case 3:t.vertexAttrib3fv(G.location,dt);break;case 4:t.vertexAttrib4fv(G.location,dt);break;default:t.vertexAttrib1fv(G.location,dt)}}}}w()}function R(){L();for(let M in i){let C=i[M];for(let B in C){let H=C[B];for(let z in H)h(H[z].object),delete H[z];delete C[B]}delete i[M]}}function T(M){if(i[M.id]===void 0)return;let C=i[M.id];for(let B in C){let H=C[B];for(let z in H)h(H[z].object),delete H[z];delete C[B]}delete i[M.id]}function E(M){for(let C in i){let B=i[C];if(B[M.id]===void 0)continue;let H=B[M.id];for(let z in H)h(H[z].object),delete H[z];delete B[M.id]}}function L(){if(b(),o=!0,r===s)return;r=s,c(r.object)}function b(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:L,resetDefaultState:b,dispose:R,releaseStatesOfGeometry:T,releaseStatesOfProgram:E,initAttributes:v,enableAttribute:m,disableUnusedAttributes:w}}function F_(t,e,n){let i;function s(c){i=c}function r(c,h){t.drawArrays(i,c,h),n.update(h,i,1)}function o(c,h,u){if(u===0)return;t.drawArraysInstanced(i,c,h,u),n.update(h,i,u)}function a(c,h,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,h,0,u);let f=0;for(let g=0;g<u;g++)f+=h[g];n.update(f,i,1)}function l(c,h,u,d){if(u===0)return;let f=e.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<c.length;g++)o(c[g],h[g],d[g]);else{f.multiDrawArraysInstancedWEBGL(i,c,0,h,0,d,0,u);let g=0;for(let v=0;v<u;v++)g+=h[v]*d[v];n.update(g,i,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function k_(t,e,n,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let E=e.get("EXT_texture_filter_anisotropic");s=t.getParameter(E.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(E){if(E!==si&&i.convert(E)!==t.getParameter(t.IMPLEMENTATION_COLOR_READ_FORMAT))return!1;return!0}function a(E){let L=E===ao&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));if(E!==Gi&&i.convert(E)!==t.getParameter(t.IMPLEMENTATION_COLOR_READ_TYPE)&&E!==Vi&&!L)return!1;return!0}function l(E){if(E==="highp"){if(t.getShaderPrecisionFormat(t.VERTEX_SHADER,t.HIGH_FLOAT).precision>0&&t.getShaderPrecisionFormat(t.FRAGMENT_SHADER,t.HIGH_FLOAT).precision>0)return"highp";E="mediump"}if(E==="mediump"){if(t.getShaderPrecisionFormat(t.VERTEX_SHADER,t.MEDIUM_FLOAT).precision>0&&t.getShaderPrecisionFormat(t.FRAGMENT_SHADER,t.MEDIUM_FLOAT).precision>0)return"mediump"}return"lowp"}let c=n.precision!==void 0?n.precision:"highp",h=l(c);if(h!==c)console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h;let u=n.logarithmicDepthBuffer===!0,d=n.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),f=t.getParameter(t.MAX_TEXTURE_IMAGE_UNITS),g=t.getParameter(t.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=t.getParameter(t.MAX_TEXTURE_SIZE),m=t.getParameter(t.MAX_CUBE_MAP_TEXTURE_SIZE),p=t.getParameter(t.MAX_VERTEX_ATTRIBS),w=t.getParameter(t.MAX_VERTEX_UNIFORM_VECTORS),_=t.getParameter(t.MAX_VARYING_VECTORS),S=t.getParameter(t.MAX_FRAGMENT_UNIFORM_VECTORS),R=g>0,T=t.getParameter(t.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:f,maxVertexTextures:g,maxTextureSize:v,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:w,maxVaryings:_,maxFragmentUniforms:S,vertexTextures:R,maxSamples:T}}function O_(t){let e=this,n=null,i=0,s=!1,r=!1,o=new _i,a=new Gt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||i!==0||s;return s=d,i=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){n=h(u,d,0)},this.setState=function(u,d,f){let{clippingPlanes:g,clipIntersection:v,clipShadows:m}=u,p=t.get(u);if(!s||g===null||g.length===0||r&&!m)if(r)h(null);else c();else{let w=r?0:i,_=w*4,S=p.clippingState||null;l.value=S,S=h(g,d,_,f);for(let R=0;R!==_;++R)S[R]=n[R];p.clippingState=S,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=w}};function c(){if(l.value!==n)l.value=n,l.needsUpdate=i>0;e.numPlanes=i,e.numIntersection=0}function h(u,d,f,g){let v=u!==null?u.length:0,m=null;if(v!==0){if(m=l.value,g!==!0||m===null){let p=f+v*4,w=d.matrixWorldInverse;if(a.getNormalMatrix(w),m===null||m.length<p)m=new Float32Array(p);for(let _=0,S=f;_!==v;++_,S+=4)o.copy(u[_]).applyMatrix4(w,a),o.normal.toArray(m,S),m[S+3]=o.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,m}}function B_(t){let e=new WeakMap;function n(o,a){if(a===La)o.mapping=dr;else if(a===Da)o.mapping=vs;return o}function i(o){if(o&&o.isTexture){let a=o.mapping;if(a===La||a===Da)if(e.has(o)){let l=e.get(o).texture;return n(l,o.mapping)}else{let l=o.image;if(l&&l.height>0){let c=new sh(l.height);return c.fromEquirectangularTexture(t,o),e.set(o,c),o.addEventListener("dispose",s),n(c.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let l=e.get(a);if(l!==void 0)e.delete(a),l.dispose()}function r(){e=new WeakMap}return{get:i,dispose:r}}var br=4,Pf=[0.125,0.215,0.35,0.446,0.526,0.582],Rs=20,bh=new el,Lf=new Dt,Mh=null,Sh=0,wh=0,Th=!1,As=(1+Math.sqrt(5))/2,yr=1/As,Df=[new D(-As,yr,0),new D(As,yr,0),new D(-yr,0,As),new D(yr,0,As),new D(0,As,-yr),new D(0,As,yr),new D(-1,1,-1),new D(1,1,-1),new D(-1,1,1),new D(1,1,1)],z_=new D;class Ah{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=0.1,i=100,s={}){let{size:r=256,position:o=z_}=s;Mh=this._renderer.getRenderTarget(),Sh=this._renderer.getActiveCubeFace(),wh=this._renderer.getActiveMipmapLevel(),Th=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(r);let a=this._allocateTargets();if(a.depthBuffer=!0,this._sceneToCubeUV(t,n,i,a,o),e>0)this._blur(a,0,0,e);return this._applyPMREM(a),this._cleanup(a),a}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){if(this._cubemapMaterial===null)this._cubemapMaterial=Ff(),this._compileMaterial(this._cubemapMaterial)}compileEquirectangularShader(){if(this._equirectMaterial===null)this._equirectMaterial=Nf(),this._compileMaterial(this._equirectMaterial)}dispose(){if(this._dispose(),this._cubemapMaterial!==null)this._cubemapMaterial.dispose();if(this._equirectMaterial!==null)this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){if(this._blurMaterial!==null)this._blurMaterial.dispose();if(this._pingPongRenderTarget!==null)this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Mh,Sh,wh),this._renderer.xr.enabled=Th,t.scissorTest=!1,sl(t,0,0,t.width,t.height)}_fromTexture(t,e){if(t.mapping===dr||t.mapping===vs)this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width);else this._setSize(t.image.width/4);Mh=this._renderer.getRenderTarget(),Sh=this._renderer.getActiveCubeFace(),wh=this._renderer.getActiveMipmapLevel(),Th=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:bi,minFilter:bi,generateMipmaps:!1,type:ao,format:si,colorSpace:ho,depthBuffer:!1},i=Uf(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){if(this._pingPongRenderTarget!==null)this._dispose();this._pingPongRenderTarget=Uf(t,e,n);let{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=H_(s)),this._blurMaterial=G_(s,t,e)}return i}_compileMaterial(t){let e=new Se(this._lodPlanes[0],t);this._renderer.compile(e,bh)}_sceneToCubeUV(t,e,n,i,s){let a=new nn(90,1,e,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,{autoClear:u,toneMapping:d}=h;if(h.getClearColor(Lf),h.toneMapping=yi,h.autoClear=!1,h.state.buffers.depth.getReversed())h.setRenderTarget(i),h.clearDepth(),h.setRenderTarget(null);let g=new Pn({name:"PMREM.Background",side:dn,depthWrite:!1,depthTest:!1}),v=new Se(new Xi,g),m=!1,p=t.background;if(p){if(p.isColor)g.color.copy(p),t.background=null,m=!0}else g.color.copy(Lf),m=!0;for(let w=0;w<6;w++){let _=w%3;if(_===0)a.up.set(0,l[w],0),a.position.set(s.x,s.y,s.z),a.lookAt(s.x+c[w],s.y,s.z);else if(_===1)a.up.set(0,0,l[w]),a.position.set(s.x,s.y,s.z),a.lookAt(s.x,s.y+c[w],s.z);else a.up.set(0,l[w],0),a.position.set(s.x,s.y,s.z),a.lookAt(s.x,s.y,s.z+c[w]);let S=this._cubeSize;if(sl(i,_*S,w>2?S:0,S,S),h.setRenderTarget(i),m)h.render(v,a);h.render(t,a)}v.geometry.dispose(),v.material.dispose(),h.toneMapping=d,h.autoClear=u,t.background=p}_textureToCubeUV(t,e){let n=this._renderer,i=t.mapping===dr||t.mapping===vs;if(i){if(this._cubemapMaterial===null)this._cubemapMaterial=Ff();this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1}else if(this._equirectMaterial===null)this._equirectMaterial=Nf();let s=i?this._cubemapMaterial:this._equirectMaterial,r=new Se(this._lodPlanes[0],s),o=s.uniforms;o.envMap.value=t;let a=this._cubeSize;sl(e,0,0,3*a,2*a),n.setRenderTarget(e),n.render(r,bh)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let i=this._lodPlanes.length;for(let s=1;s<i;s++){let r=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),o=Df[(i-s-1)%Df.length];this._blur(t,s-1,s,r,o)}e.autoClear=n}_blur(t,e,n,i,s){let r=this._pingPongRenderTarget;this._halfBlur(t,r,e,n,i,"latitudinal",s),this._halfBlur(r,t,n,n,i,"longitudinal",s)}_halfBlur(t,e,n,i,s,r,o){let a=this._renderer,l=this._blurMaterial;if(r!=="latitudinal"&&r!=="longitudinal")console.error("blur direction must be either latitudinal or longitudinal!");let c=3,h=new Se(this._lodPlanes[i],l),u=l.uniforms,d=this._sizeLods[n]-1,f=isFinite(s)?Math.PI/(2*d):2*Math.PI/(2*Rs-1),g=s/f,v=isFinite(s)?1+Math.floor(c*g):Rs;if(v>Rs)console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${v} samples when the maximum is set to ${Rs}`);let m=[],p=0;for(let T=0;T<Rs;++T){let E=T/g,L=Math.exp(-E*E/2);if(m.push(L),T===0)p+=L;else if(T<v)p+=2*L}for(let T=0;T<m.length;T++)m[T]=m[T]/p;if(u.envMap.value=t.texture,u.samples.value=v,u.weights.value=m,u.latitudinal.value=r==="latitudinal",o)u.poleAxis.value=o;let{_lodMax:w}=this;u.dTheta.value=f,u.mipInt.value=w-n;let _=this._sizeLods[i],S=3*_*(i>w-br?i-w+br:0),R=4*(this._cubeSize-_);sl(e,S,R,3*_,2*_),a.setRenderTarget(e),a.render(h,bh)}}function H_(t){let e=[],n=[],i=[],s=t,r=t-br+1+Pf.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);n.push(a);let l=1/a;if(o>t-br)l=Pf[o-t+br-1];else if(o===0)l=0;i.push(l);let c=1/(a-2),h=-c,u=1+c,d=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,g=6,v=3,m=2,p=1,w=new Float32Array(v*g*f),_=new Float32Array(m*g*f),S=new Float32Array(p*g*f);for(let T=0;T<f;T++){let E=T%3*2/3-1,L=T>2?0:-1,b=[E,L,0,E+0.6666666666666666,L,0,E+0.6666666666666666,L+1,0,E,L,0,E+0.6666666666666666,L+1,0,E,L+1,0];w.set(b,v*g*T),_.set(d,m*g*T);let M=[T,T,T,T,T,T];S.set(M,p*g*T)}let R=new Fe;if(R.setAttribute("position",new ce(w,v)),R.setAttribute("uv",new ce(_,m)),R.setAttribute("faceIndex",new ce(S,p)),e.push(R),s>br)s--}return{lodPlanes:e,sizeLods:n,sigmas:i}}function Uf(t,e,n){let i=new Mi(t,e,n);return i.texture.mapping=so,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function sl(t,e,n,i,s){t.viewport.set(e,n,i,s),t.scissor.set(e,n,i,s)}function G_(t,e,n){let i=new Float32Array(Rs),s=new D(0,1,0);return new Hn({name:"SphericalGaussianBlur",defines:{n:Rs,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${t}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Ch(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Hi,depthTest:!1,depthWrite:!1})}function Nf(){return new Hn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Ch(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Hi,depthTest:!1,depthWrite:!1})}function Ff(){return new Hn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Ch(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Hi,depthTest:!1,depthWrite:!1})}function Ch(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function V_(t){let e=new WeakMap,n=null;function i(a){if(a&&a.isTexture){let l=a.mapping,c=l===La||l===Da,h=l===dr||l===vs;if(c||h){let u=e.get(a),d=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==d){if(n===null)n=new Ah(t);return u=c?n.fromEquirectangular(a,u):n.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,e.set(a,u),u.texture}else if(u!==void 0)return u.texture;else{let f=a.image;if(c&&f&&f.height>0||h&&f&&s(f)){if(n===null)n=new Ah(t);return u=c?n.fromEquirectangular(a):n.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,e.set(a,u),a.addEventListener("dispose",r),u.texture}else return null}}}return a}function s(a){let l=0,c=6;for(let h=0;h<c;h++)if(a[h]!==void 0)l++;return l===c}function r(a){let l=a.target;l.removeEventListener("dispose",r);let c=e.get(l);if(c!==void 0)e.delete(l),c.dispose()}function o(){if(e=new WeakMap,n!==null)n.dispose(),n=null}return{get:i,dispose:o}}function W_(t){let e={};function n(i){if(e[i]!==void 0)return e[i];let s;switch(i){case"WEBGL_depth_texture":s=t.getExtension("WEBGL_depth_texture")||t.getExtension("MOZ_WEBGL_depth_texture")||t.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=t.getExtension("EXT_texture_filter_anisotropic")||t.getExtension("MOZ_EXT_texture_filter_anisotropic")||t.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=t.getExtension("WEBGL_compressed_texture_s3tc")||t.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||t.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=t.getExtension("WEBGL_compressed_texture_pvrtc")||t.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=t.getExtension(i)}return e[i]=s,s}return{has:function(i){return n(i)!==null},init:function(){n("EXT_color_buffer_float"),n("WEBGL_clip_cull_distance"),n("OES_texture_float_linear"),n("EXT_color_buffer_half_float"),n("WEBGL_multisampled_render_to_texture"),n("WEBGL_render_shared_exponent")},get:function(i){let s=n(i);if(s===null)cr("THREE.WebGLRenderer: "+i+" extension not supported.");return s}}}function X_(t,e,n,i){let s={},r=new WeakMap;function o(u){let d=u.target;if(d.index!==null)e.remove(d.index);for(let g in d.attributes)e.remove(d.attributes[g]);d.removeEventListener("dispose",o),delete s[d.id];let f=r.get(d);if(f)e.remove(f),r.delete(d);if(i.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0)delete d._maxInstanceCount;n.memory.geometries--}function a(u,d){if(s[d.id]===!0)return d;return d.addEventListener("dispose",o),s[d.id]=!0,n.memory.geometries++,d}function l(u){let d=u.attributes;for(let f in d)e.update(d[f],t.ARRAY_BUFFER)}function c(u){let d=[],f=u.index,g=u.attributes.position,v=0;if(f!==null){let w=f.array;v=f.version;for(let _=0,S=w.length;_<S;_+=3){let R=w[_+0],T=w[_+1],E=w[_+2];d.push(R,T,T,E,E,R)}}else if(g!==void 0){let w=g.array;v=g.version;for(let _=0,S=w.length/3-1;_<S;_+=3){let R=_+0,T=_+1,E=_+2;d.push(R,T,T,E,E,R)}}else return;let m=new((Kc(d))?Xa:Wa)(d,1);m.version=v;let p=r.get(u);if(p)e.remove(p);r.set(u,m)}function h(u){let d=r.get(u);if(d){let f=u.index;if(f!==null){if(d.version<f.version)c(u)}}else c(u);return r.get(u)}return{get:a,update:l,getWireframeAttribute:h}}function q_(t,e,n){let i;function s(d){i=d}let r,o;function a(d){r=d.type,o=d.bytesPerElement}function l(d,f){t.drawElements(i,f,r,d*o),n.update(f,i,1)}function c(d,f,g){if(g===0)return;t.drawElementsInstanced(i,f,r,d*o,g),n.update(f,i,g)}function h(d,f,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,f,0,r,d,0,g);let m=0;for(let p=0;p<g;p++)m+=f[p];n.update(m,i,1)}function u(d,f,g,v){if(g===0)return;let m=e.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<d.length;p++)c(d[p]/o,f[p],v[p]);else{m.multiDrawElementsInstancedWEBGL(i,f,0,r,d,0,v,0,g);let p=0;for(let w=0;w<g;w++)p+=f[w]*v[w];n.update(p,i,1)}}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function Y_(t){let e={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(n.calls++,o){case t.TRIANGLES:n.triangles+=a*(r/3);break;case t.LINES:n.lines+=a*(r/2);break;case t.LINE_STRIP:n.lines+=a*(r-1);break;case t.LINE_LOOP:n.lines+=a*r;break;case t.POINTS:n.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:e,render:n,programs:null,autoReset:!0,reset:s,update:i}}function $_(t,e,n){let i=new WeakMap,s=new ne;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,d=i.get(a);if(d===void 0||d.count!==u){let b=function(){E.dispose(),i.delete(a),a.removeEventListener("dispose",b)};if(d!==void 0)d.texture.dispose();let f=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,v=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],p=a.morphAttributes.normal||[],w=a.morphAttributes.color||[],_=0;if(f===!0)_=1;if(g===!0)_=2;if(v===!0)_=3;let S=a.attributes.position.count*_,R=1;if(S>e.maxTextureSize)R=Math.ceil(S/e.maxTextureSize),S=e.maxTextureSize;let T=new Float32Array(S*R*4*u),E=new Ga(T,S,R,u);E.type=Vi,E.needsUpdate=!0;let L=_*4;for(let M=0;M<u;M++){let C=m[M],B=p[M],H=w[M],z=S*R*4*M;for(let Z=0;Z<C.count;Z++){let W=Z*L;if(f===!0)s.fromBufferAttribute(C,Z),T[z+W+0]=s.x,T[z+W+1]=s.y,T[z+W+2]=s.z,T[z+W+3]=0;if(g===!0)s.fromBufferAttribute(B,Z),T[z+W+4]=s.x,T[z+W+5]=s.y,T[z+W+6]=s.z,T[z+W+7]=0;if(v===!0)s.fromBufferAttribute(H,Z),T[z+W+8]=s.x,T[z+W+9]=s.y,T[z+W+10]=s.z,T[z+W+11]=H.itemSize===4?s.w:1}}d={count:u,texture:E,size:new Vt(S,R)},i.set(a,d),a.addEventListener("dispose",b)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(t,"morphTexture",o.morphTexture,n);else{let f=0;for(let v=0;v<c.length;v++)f+=c[v];let g=a.morphTargetsRelative?1:1-f;l.getUniforms().setValue(t,"morphTargetBaseInfluence",g),l.getUniforms().setValue(t,"morphTargetInfluences",c)}l.getUniforms().setValue(t,"morphTargetsTexture",d.texture,n),l.getUniforms().setValue(t,"morphTargetsTextureSize",d.size)}return{update:r}}function Z_(t,e,n,i){let s=new WeakMap;function r(l){let c=i.render.frame,h=l.geometry,u=e.get(l,h);if(s.get(u)!==c)e.update(u),s.set(u,c);if(l.isInstancedMesh){if(l.hasEventListener("dispose",a)===!1)l.addEventListener("dispose",a);if(s.get(l)!==c){if(n.update(l.instanceMatrix,t.ARRAY_BUFFER),l.instanceColor!==null)n.update(l.instanceColor,t.ARRAY_BUFFER);s.set(l,c)}}if(l.isSkinnedMesh){let d=l.skeleton;if(s.get(d)!==c)d.update(),s.set(d,c)}return u}function o(){s=new WeakMap}function a(l){let c=l.target;if(c.removeEventListener("dispose",a),n.remove(c.instanceMatrix),c.instanceColor!==null)n.remove(c.instanceColor)}return{update:r,dispose:o}}var ep=new Ke,kf=new Za(1,1),np=new Ga,ip=new th,sp=new Ya,Of=[],Bf=[],zf=new Float32Array(16),Hf=new Float32Array(9),Gf=new Float32Array(4);function Mr(t,e,n){let i=t[0];if(i<=0||i>0)return t;let s=e*n,r=Of[s];if(r===void 0)r=new Float32Array(s),Of[s]=r;if(e!==0){i.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=n,t[o].toArray(r,a)}return r}function ke(t,e){if(t.length!==e.length)return!1;for(let n=0,i=t.length;n<i;n++)if(t[n]!==e[n])return!1;return!0}function Oe(t,e){for(let n=0,i=e.length;n<i;n++)t[n]=e[n]}function ol(t,e){let n=Bf[e];if(n===void 0)n=new Int32Array(e),Bf[e]=n;for(let i=0;i!==e;++i)n[i]=t.allocateTextureUnit();return n}function J_(t,e){let n=this.cache;if(n[0]===e)return;t.uniform1f(this.addr,e),n[0]=e}function K_(t,e){let n=this.cache;if(e.x!==void 0){if(n[0]!==e.x||n[1]!==e.y)t.uniform2f(this.addr,e.x,e.y),n[0]=e.x,n[1]=e.y}else{if(ke(n,e))return;t.uniform2fv(this.addr,e),Oe(n,e)}}function j_(t,e){let n=this.cache;if(e.x!==void 0){if(n[0]!==e.x||n[1]!==e.y||n[2]!==e.z)t.uniform3f(this.addr,e.x,e.y,e.z),n[0]=e.x,n[1]=e.y,n[2]=e.z}else if(e.r!==void 0){if(n[0]!==e.r||n[1]!==e.g||n[2]!==e.b)t.uniform3f(this.addr,e.r,e.g,e.b),n[0]=e.r,n[1]=e.g,n[2]=e.b}else{if(ke(n,e))return;t.uniform3fv(this.addr,e),Oe(n,e)}}function Q_(t,e){let n=this.cache;if(e.x!==void 0){if(n[0]!==e.x||n[1]!==e.y||n[2]!==e.z||n[3]!==e.w)t.uniform4f(this.addr,e.x,e.y,e.z,e.w),n[0]=e.x,n[1]=e.y,n[2]=e.z,n[3]=e.w}else{if(ke(n,e))return;t.uniform4fv(this.addr,e),Oe(n,e)}}function tx(t,e){let n=this.cache,i=e.elements;if(i===void 0){if(ke(n,e))return;t.uniformMatrix2fv(this.addr,!1,e),Oe(n,e)}else{if(ke(n,i))return;Gf.set(i),t.uniformMatrix2fv(this.addr,!1,Gf),Oe(n,i)}}function ex(t,e){let n=this.cache,i=e.elements;if(i===void 0){if(ke(n,e))return;t.uniformMatrix3fv(this.addr,!1,e),Oe(n,e)}else{if(ke(n,i))return;Hf.set(i),t.uniformMatrix3fv(this.addr,!1,Hf),Oe(n,i)}}function nx(t,e){let n=this.cache,i=e.elements;if(i===void 0){if(ke(n,e))return;t.uniformMatrix4fv(this.addr,!1,e),Oe(n,e)}else{if(ke(n,i))return;zf.set(i),t.uniformMatrix4fv(this.addr,!1,zf),Oe(n,i)}}function ix(t,e){let n=this.cache;if(n[0]===e)return;t.uniform1i(this.addr,e),n[0]=e}function sx(t,e){let n=this.cache;if(e.x!==void 0){if(n[0]!==e.x||n[1]!==e.y)t.uniform2i(this.addr,e.x,e.y),n[0]=e.x,n[1]=e.y}else{if(ke(n,e))return;t.uniform2iv(this.addr,e),Oe(n,e)}}function rx(t,e){let n=this.cache;if(e.x!==void 0){if(n[0]!==e.x||n[1]!==e.y||n[2]!==e.z)t.uniform3i(this.addr,e.x,e.y,e.z),n[0]=e.x,n[1]=e.y,n[2]=e.z}else{if(ke(n,e))return;t.uniform3iv(this.addr,e),Oe(n,e)}}function ox(t,e){let n=this.cache;if(e.x!==void 0){if(n[0]!==e.x||n[1]!==e.y||n[2]!==e.z||n[3]!==e.w)t.uniform4i(this.addr,e.x,e.y,e.z,e.w),n[0]=e.x,n[1]=e.y,n[2]=e.z,n[3]=e.w}else{if(ke(n,e))return;t.uniform4iv(this.addr,e),Oe(n,e)}}function ax(t,e){let n=this.cache;if(n[0]===e)return;t.uniform1ui(this.addr,e),n[0]=e}function lx(t,e){let n=this.cache;if(e.x!==void 0){if(n[0]!==e.x||n[1]!==e.y)t.uniform2ui(this.addr,e.x,e.y),n[0]=e.x,n[1]=e.y}else{if(ke(n,e))return;t.uniform2uiv(this.addr,e),Oe(n,e)}}function cx(t,e){let n=this.cache;if(e.x!==void 0){if(n[0]!==e.x||n[1]!==e.y||n[2]!==e.z)t.uniform3ui(this.addr,e.x,e.y,e.z),n[0]=e.x,n[1]=e.y,n[2]=e.z}else{if(ke(n,e))return;t.uniform3uiv(this.addr,e),Oe(n,e)}}function hx(t,e){let n=this.cache;if(e.x!==void 0){if(n[0]!==e.x||n[1]!==e.y||n[2]!==e.z||n[3]!==e.w)t.uniform4ui(this.addr,e.x,e.y,e.z,e.w),n[0]=e.x,n[1]=e.y,n[2]=e.z,n[3]=e.w}else{if(ke(n,e))return;t.uniform4uiv(this.addr,e),Oe(n,e)}}function ux(t,e,n){let i=this.cache,s=n.allocateTextureUnit();if(i[0]!==s)t.uniform1i(this.addr,s),i[0]=s;let r;if(this.type===t.SAMPLER_2D_SHADOW)kf.compareFunction=qc,r=kf;else r=ep;n.setTexture2D(e||r,s)}function dx(t,e,n){let i=this.cache,s=n.allocateTextureUnit();if(i[0]!==s)t.uniform1i(this.addr,s),i[0]=s;n.setTexture3D(e||ip,s)}function fx(t,e,n){let i=this.cache,s=n.allocateTextureUnit();if(i[0]!==s)t.uniform1i(this.addr,s),i[0]=s;n.setTextureCube(e||sp,s)}function px(t,e,n){let i=this.cache,s=n.allocateTextureUnit();if(i[0]!==s)t.uniform1i(this.addr,s),i[0]=s;n.setTexture2DArray(e||np,s)}function mx(t){switch(t){case 5126:return J_;case 35664:return K_;case 35665:return j_;case 35666:return Q_;case 35674:return tx;case 35675:return ex;case 35676:return nx;case 5124:case 35670:return ix;case 35667:case 35671:return sx;case 35668:case 35672:return rx;case 35669:case 35673:return ox;case 5125:return ax;case 36294:return lx;case 36295:return cx;case 36296:return hx;case 35678:case 36198:case 36298:case 36306:case 35682:return ux;case 35679:case 36299:case 36307:return dx;case 35680:case 36300:case 36308:case 36293:return fx;case 36289:case 36303:case 36311:case 36292:return px}}function gx(t,e){t.uniform1fv(this.addr,e)}function vx(t,e){let n=Mr(e,this.size,2);t.uniform2fv(this.addr,n)}function _x(t,e){let n=Mr(e,this.size,3);t.uniform3fv(this.addr,n)}function xx(t,e){let n=Mr(e,this.size,4);t.uniform4fv(this.addr,n)}function yx(t,e){let n=Mr(e,this.size,4);t.uniformMatrix2fv(this.addr,!1,n)}function bx(t,e){let n=Mr(e,this.size,9);t.uniformMatrix3fv(this.addr,!1,n)}function Mx(t,e){let n=Mr(e,this.size,16);t.uniformMatrix4fv(this.addr,!1,n)}function Sx(t,e){t.uniform1iv(this.addr,e)}function wx(t,e){t.uniform2iv(this.addr,e)}function Tx(t,e){t.uniform3iv(this.addr,e)}function Ex(t,e){t.uniform4iv(this.addr,e)}function Ax(t,e){t.uniform1uiv(this.addr,e)}function Rx(t,e){t.uniform2uiv(this.addr,e)}function Cx(t,e){t.uniform3uiv(this.addr,e)}function Ix(t,e){t.uniform4uiv(this.addr,e)}function Px(t,e,n){let i=this.cache,s=e.length,r=ol(n,s);if(!ke(i,r))t.uniform1iv(this.addr,r),Oe(i,r);for(let o=0;o!==s;++o)n.setTexture2D(e[o]||ep,r[o])}function Lx(t,e,n){let i=this.cache,s=e.length,r=ol(n,s);if(!ke(i,r))t.uniform1iv(this.addr,r),Oe(i,r);for(let o=0;o!==s;++o)n.setTexture3D(e[o]||ip,r[o])}function Dx(t,e,n){let i=this.cache,s=e.length,r=ol(n,s);if(!ke(i,r))t.uniform1iv(this.addr,r),Oe(i,r);for(let o=0;o!==s;++o)n.setTextureCube(e[o]||sp,r[o])}function Ux(t,e,n){let i=this.cache,s=e.length,r=ol(n,s);if(!ke(i,r))t.uniform1iv(this.addr,r),Oe(i,r);for(let o=0;o!==s;++o)n.setTexture2DArray(e[o]||np,r[o])}function Nx(t){switch(t){case 5126:return gx;case 35664:return vx;case 35665:return _x;case 35666:return xx;case 35674:return yx;case 35675:return bx;case 35676:return Mx;case 5124:case 35670:return Sx;case 35667:case 35671:return wx;case 35668:case 35672:return Tx;case 35669:case 35673:return Ex;case 5125:return Ax;case 36294:return Rx;case 36295:return Cx;case 36296:return Ix;case 35678:case 36198:case 36298:case 36306:case 35682:return Px;case 35679:case 36299:case 36307:return Lx;case 35680:case 36300:case 36308:case 36293:return Dx;case 36289:case 36303:case 36311:case 36292:return Ux}}class rp{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=mx(e.type)}}class op{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Nx(e.type)}}class ap{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let i=this.seq;for(let s=0,r=i.length;s!==r;++s){let o=i[s];o.setValue(t,e[o.id],n)}}}var Eh=/(\w+)(\])?(\[|\.)?/g;function Vf(t,e){t.seq.push(e),t.map[e.id]=e}function Fx(t,e,n){let i=t.name,s=i.length;Eh.lastIndex=0;while(!0){let r=Eh.exec(i),o=Eh.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l)a=a|0;if(c===void 0||c==="["&&o+2===s){Vf(n,c===void 0?new rp(a,t,e):new op(a,t,e));break}else{let u=n.map[a];if(u===void 0)u=new ap(a),Vf(n,u);n=u}}}class To{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){let s=t.getActiveUniform(e,i),r=t.getUniformLocation(e,s.name);Fx(s,r,this)}}setValue(t,e,n,i){let s=this.map[e];if(s!==void 0)s.setValue(t,n,i)}setOptional(t,e,n){let i=e[n];if(i!==void 0)this.setValue(t,n,i)}static upload(t,e,n,i){for(let s=0,r=e.length;s!==r;++s){let o=e[s],a=n[o.id];if(a.needsUpdate!==!1)o.setValue(t,a.value,i)}}static seqWithValue(t,e){let n=[];for(let i=0,s=t.length;i!==s;++i){let r=t[i];if(r.id in e)n.push(r)}return n}}function Wf(t,e,n){let i=t.createShader(e);return t.shaderSource(i,n),t.compileShader(i),i}var kx=37297,Ox=0;function Bx(t,e){let n=t.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,n.length);for(let o=s;o<r;o++){let a=o+1;i.push(`${a===e?">":" "} ${a}: ${n[o]}`)}return i.join(`
`)}var Xf=new Gt;function zx(t){jt._getMatrix(Xf,jt.workingColorSpace,t);let e=`mat3( ${Xf.elements.map((n)=>n.toFixed(4))} )`;switch(jt.getTransfer(t)){case Xc:return[e,"LinearTransferOETF"];case me:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",t),[e,"LinearTransferOETF"]}}function qf(t,e,n){let i=t.getShaderParameter(e,t.COMPILE_STATUS),r=(t.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return n.toUpperCase()+`

`+r+`

`+Bx(t.getShaderSource(e),a)}else return r}function Hx(t,e){let n=zx(e);return[`vec4 ${t}( vec4 value ) {`,`	return ${n[1]}( vec4( value.rgb * ${n[0]}, value.a ) );`,"}"].join(`
`)}function Gx(t,e){let n;switch(e){case Zd:n="Linear";break;case Jd:n="Reinhard";break;case Kd:n="Cineon";break;case jd:n="ACESFilmic";break;case tf:n="AgX";break;case ef:n="Neutral";break;case Qd:n="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),n="Linear"}return"vec3 "+t+"( vec3 color ) { return "+n+"ToneMapping( color ); }"}var rl=new D;function Vx(){jt.getLuminanceCoefficients(rl);let t=rl.x.toFixed(4),e=rl.y.toFixed(4),n=rl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${t}, ${e}, ${n} );`,"\treturn dot( weights, rgb );","}"].join(`
`)}function Wx(t){return[t.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",t.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(wo).join(`
`)}function Xx(t){let e=[];for(let n in t){let i=t[n];if(i===!1)continue;e.push("#define "+n+" "+i)}return e.join(`
`)}function qx(t,e){let n={},i=t.getProgramParameter(e,t.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=t.getActiveAttrib(e,s),o=r.name,a=1;if(r.type===t.FLOAT_MAT2)a=2;if(r.type===t.FLOAT_MAT3)a=3;if(r.type===t.FLOAT_MAT4)a=4;n[o]={type:r.type,location:t.getAttribLocation(e,o),locationSize:a}}return n}function wo(t){return t!==""}function Yf(t,e){let n=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return t.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function $f(t,e){return t.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Yx=/^[ \t]*#include +<([\w\d./]+)>/gm;function Rh(t){return t.replace(Yx,Zx)}var $x=new Map;function Zx(t,e){let n=Wt[e];if(n===void 0){let i=$x.get(e);if(i!==void 0)n=Wt[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw Error("Can not resolve #include <"+e+">")}return Rh(n)}var Jx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Zf(t){return t.replace(Jx,Kx)}function Kx(t,e,n,i){let s="";for(let r=parseInt(e);r<parseInt(n);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Jf(t){let e=`precision ${t.precision} float;
	precision ${t.precision} int;
	precision ${t.precision} sampler2D;
	precision ${t.precision} samplerCube;
	precision ${t.precision} sampler3D;
	precision ${t.precision} sampler2DArray;
	precision ${t.precision} sampler2DShadow;
	precision ${t.precision} samplerCubeShadow;
	precision ${t.precision} sampler2DArrayShadow;
	precision ${t.precision} isampler2D;
	precision ${t.precision} isampler3D;
	precision ${t.precision} isamplerCube;
	precision ${t.precision} isampler2DArray;
	precision ${t.precision} usampler2D;
	precision ${t.precision} usampler3D;
	precision ${t.precision} usamplerCube;
	precision ${t.precision} usampler2DArray;
	`;if(t.precision==="highp")e+=`
#define HIGH_PRECISION`;else if(t.precision==="mediump")e+=`
#define MEDIUM_PRECISION`;else if(t.precision==="lowp")e+=`
#define LOW_PRECISION`;return e}function jx(t){let e="SHADOWMAP_TYPE_BASIC";if(t.shadowMapType===eo)e="SHADOWMAP_TYPE_PCF";else if(t.shadowMapType===wa)e="SHADOWMAP_TYPE_PCF_SOFT";else if(t.shadowMapType===ii)e="SHADOWMAP_TYPE_VSM";return e}function Qx(t){let e="ENVMAP_TYPE_CUBE";if(t.envMap)switch(t.envMapMode){case dr:case vs:e="ENVMAP_TYPE_CUBE";break;case so:e="ENVMAP_TYPE_CUBE_UV";break}return e}function ty(t){let e="ENVMAP_MODE_REFLECTION";if(t.envMap)switch(t.envMapMode){case vs:e="ENVMAP_MODE_REFRACTION";break}return e}function ey(t){let e="ENVMAP_BLENDING_NONE";if(t.envMap)switch(t.combine){case qd:e="ENVMAP_BLENDING_MULTIPLY";break;case Yd:e="ENVMAP_BLENDING_MIX";break;case $d:e="ENVMAP_BLENDING_ADD";break}return e}function ny(t){let e=t.envMapCubeUVHeight;if(e===null)return null;let n=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,n),112)),texelHeight:i,maxMip:n}}function iy(t,e,n,i){let s=t.getContext(),{defines:r,vertexShader:o,fragmentShader:a}=n,l=jx(n),c=Qx(n),h=ty(n),u=ey(n),d=ny(n),f=Wx(n),g=Xx(r),v=s.createProgram(),m,p,w=n.glslVersion?"#version "+n.glslVersion+`
`:"";if(n.isRawShaderMaterial){if(m=["#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,g].filter(wo).join(`
`),m.length>0)m+=`
`;if(p=["#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,g].filter(wo).join(`
`),p.length>0)p+=`
`}else m=[Jf(n),"#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,g,n.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",n.batching?"#define USE_BATCHING":"",n.batchingColor?"#define USE_BATCHING_COLOR":"",n.instancing?"#define USE_INSTANCING":"",n.instancingColor?"#define USE_INSTANCING_COLOR":"",n.instancingMorph?"#define USE_INSTANCING_MORPH":"",n.useFog&&n.fog?"#define USE_FOG":"",n.useFog&&n.fogExp2?"#define FOG_EXP2":"",n.map?"#define USE_MAP":"",n.envMap?"#define USE_ENVMAP":"",n.envMap?"#define "+h:"",n.lightMap?"#define USE_LIGHTMAP":"",n.aoMap?"#define USE_AOMAP":"",n.bumpMap?"#define USE_BUMPMAP":"",n.normalMap?"#define USE_NORMALMAP":"",n.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",n.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",n.displacementMap?"#define USE_DISPLACEMENTMAP":"",n.emissiveMap?"#define USE_EMISSIVEMAP":"",n.anisotropy?"#define USE_ANISOTROPY":"",n.anisotropyMap?"#define USE_ANISOTROPYMAP":"",n.clearcoatMap?"#define USE_CLEARCOATMAP":"",n.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",n.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",n.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",n.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",n.specularMap?"#define USE_SPECULARMAP":"",n.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",n.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",n.roughnessMap?"#define USE_ROUGHNESSMAP":"",n.metalnessMap?"#define USE_METALNESSMAP":"",n.alphaMap?"#define USE_ALPHAMAP":"",n.alphaHash?"#define USE_ALPHAHASH":"",n.transmission?"#define USE_TRANSMISSION":"",n.transmissionMap?"#define USE_TRANSMISSIONMAP":"",n.thicknessMap?"#define USE_THICKNESSMAP":"",n.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",n.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",n.mapUv?"#define MAP_UV "+n.mapUv:"",n.alphaMapUv?"#define ALPHAMAP_UV "+n.alphaMapUv:"",n.lightMapUv?"#define LIGHTMAP_UV "+n.lightMapUv:"",n.aoMapUv?"#define AOMAP_UV "+n.aoMapUv:"",n.emissiveMapUv?"#define EMISSIVEMAP_UV "+n.emissiveMapUv:"",n.bumpMapUv?"#define BUMPMAP_UV "+n.bumpMapUv:"",n.normalMapUv?"#define NORMALMAP_UV "+n.normalMapUv:"",n.displacementMapUv?"#define DISPLACEMENTMAP_UV "+n.displacementMapUv:"",n.metalnessMapUv?"#define METALNESSMAP_UV "+n.metalnessMapUv:"",n.roughnessMapUv?"#define ROUGHNESSMAP_UV "+n.roughnessMapUv:"",n.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+n.anisotropyMapUv:"",n.clearcoatMapUv?"#define CLEARCOATMAP_UV "+n.clearcoatMapUv:"",n.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+n.clearcoatNormalMapUv:"",n.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+n.clearcoatRoughnessMapUv:"",n.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+n.iridescenceMapUv:"",n.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+n.iridescenceThicknessMapUv:"",n.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+n.sheenColorMapUv:"",n.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+n.sheenRoughnessMapUv:"",n.specularMapUv?"#define SPECULARMAP_UV "+n.specularMapUv:"",n.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+n.specularColorMapUv:"",n.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+n.specularIntensityMapUv:"",n.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+n.transmissionMapUv:"",n.thicknessMapUv?"#define THICKNESSMAP_UV "+n.thicknessMapUv:"",n.vertexTangents&&n.flatShading===!1?"#define USE_TANGENT":"",n.vertexColors?"#define USE_COLOR":"",n.vertexAlphas?"#define USE_COLOR_ALPHA":"",n.vertexUv1s?"#define USE_UV1":"",n.vertexUv2s?"#define USE_UV2":"",n.vertexUv3s?"#define USE_UV3":"",n.pointsUvs?"#define USE_POINTS_UV":"",n.flatShading?"#define FLAT_SHADED":"",n.skinning?"#define USE_SKINNING":"",n.morphTargets?"#define USE_MORPHTARGETS":"",n.morphNormals&&n.flatShading===!1?"#define USE_MORPHNORMALS":"",n.morphColors?"#define USE_MORPHCOLORS":"",n.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+n.morphTextureStride:"",n.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+n.morphTargetsCount:"",n.doubleSided?"#define DOUBLE_SIDED":"",n.flipSided?"#define FLIP_SIDED":"",n.shadowMapEnabled?"#define USE_SHADOWMAP":"",n.shadowMapEnabled?"#define "+l:"",n.sizeAttenuation?"#define USE_SIZEATTENUATION":"",n.numLightProbes>0?"#define USE_LIGHT_PROBES":"",n.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",n.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","\tattribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","\tattribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","\tuniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","\tattribute vec2 uv1;","#endif","#ifdef USE_UV2","\tattribute vec2 uv2;","#endif","#ifdef USE_UV3","\tattribute vec2 uv3;","#endif","#ifdef USE_TANGENT","\tattribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","\tattribute vec4 color;","#elif defined( USE_COLOR )","\tattribute vec3 color;","#endif","#ifdef USE_SKINNING","\tattribute vec4 skinIndex;","\tattribute vec4 skinWeight;","#endif",`
`].filter(wo).join(`
`),p=[Jf(n),"#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,g,n.useFog&&n.fog?"#define USE_FOG":"",n.useFog&&n.fogExp2?"#define FOG_EXP2":"",n.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",n.map?"#define USE_MAP":"",n.matcap?"#define USE_MATCAP":"",n.envMap?"#define USE_ENVMAP":"",n.envMap?"#define "+c:"",n.envMap?"#define "+h:"",n.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",n.lightMap?"#define USE_LIGHTMAP":"",n.aoMap?"#define USE_AOMAP":"",n.bumpMap?"#define USE_BUMPMAP":"",n.normalMap?"#define USE_NORMALMAP":"",n.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",n.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",n.emissiveMap?"#define USE_EMISSIVEMAP":"",n.anisotropy?"#define USE_ANISOTROPY":"",n.anisotropyMap?"#define USE_ANISOTROPYMAP":"",n.clearcoat?"#define USE_CLEARCOAT":"",n.clearcoatMap?"#define USE_CLEARCOATMAP":"",n.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",n.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",n.dispersion?"#define USE_DISPERSION":"",n.iridescence?"#define USE_IRIDESCENCE":"",n.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",n.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",n.specularMap?"#define USE_SPECULARMAP":"",n.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",n.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",n.roughnessMap?"#define USE_ROUGHNESSMAP":"",n.metalnessMap?"#define USE_METALNESSMAP":"",n.alphaMap?"#define USE_ALPHAMAP":"",n.alphaTest?"#define USE_ALPHATEST":"",n.alphaHash?"#define USE_ALPHAHASH":"",n.sheen?"#define USE_SHEEN":"",n.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",n.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",n.transmission?"#define USE_TRANSMISSION":"",n.transmissionMap?"#define USE_TRANSMISSIONMAP":"",n.thicknessMap?"#define USE_THICKNESSMAP":"",n.vertexTangents&&n.flatShading===!1?"#define USE_TANGENT":"",n.vertexColors||n.instancingColor||n.batchingColor?"#define USE_COLOR":"",n.vertexAlphas?"#define USE_COLOR_ALPHA":"",n.vertexUv1s?"#define USE_UV1":"",n.vertexUv2s?"#define USE_UV2":"",n.vertexUv3s?"#define USE_UV3":"",n.pointsUvs?"#define USE_POINTS_UV":"",n.gradientMap?"#define USE_GRADIENTMAP":"",n.flatShading?"#define FLAT_SHADED":"",n.doubleSided?"#define DOUBLE_SIDED":"",n.flipSided?"#define FLIP_SIDED":"",n.shadowMapEnabled?"#define USE_SHADOWMAP":"",n.shadowMapEnabled?"#define "+l:"",n.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",n.numLightProbes>0?"#define USE_LIGHT_PROBES":"",n.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",n.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",n.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",n.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",n.toneMapping!==yi?"#define TONE_MAPPING":"",n.toneMapping!==yi?Wt.tonemapping_pars_fragment:"",n.toneMapping!==yi?Gx("toneMapping",n.toneMapping):"",n.dithering?"#define DITHERING":"",n.opaque?"#define OPAQUE":"",Wt.colorspace_pars_fragment,Hx("linearToOutputTexel",n.outputColorSpace),Vx(),n.useDepthPacking?"#define DEPTH_PACKING "+n.depthPacking:"",`
`].filter(wo).join(`
`);if(o=Rh(o),o=Yf(o,n),o=$f(o,n),a=Rh(a),a=Yf(a,n),a=$f(a,n),o=Zf(o),a=Zf(a),n.isRawShaderMaterial!==!0)w=`#version 300 es
`,m=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",n.glslVersion===$c?"":"layout(location = 0) out highp vec4 pc_fragColor;",n.glslVersion===$c?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p;let _=w+m+o,S=w+p+a,R=Wf(s,s.VERTEX_SHADER,_),T=Wf(s,s.FRAGMENT_SHADER,S);if(s.attachShader(v,R),s.attachShader(v,T),n.index0AttributeName!==void 0)s.bindAttribLocation(v,0,n.index0AttributeName);else if(n.morphTargets===!0)s.bindAttribLocation(v,0,"position");s.linkProgram(v);function E(C){if(t.debug.checkShaderErrors){let B=s.getProgramInfoLog(v)||"",H=s.getShaderInfoLog(R)||"",z=s.getShaderInfoLog(T)||"",Z=B.trim(),W=H.trim(),j=z.trim(),G=!0,at=!0;if(s.getProgramParameter(v,s.LINK_STATUS)===!1)if(G=!1,typeof t.debug.onShaderError==="function")t.debug.onShaderError(s,v,R,T);else{let dt=qf(s,R,"vertex"),Nt=qf(s,T,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(v,s.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+Z+`
`+dt+`
`+Nt)}else if(Z!=="")console.warn("THREE.WebGLProgram: Program Info Log:",Z);else if(W===""||j==="")at=!1;if(at)C.diagnostics={runnable:G,programLog:Z,vertexShader:{log:W,prefix:m},fragmentShader:{log:j,prefix:p}}}s.deleteShader(R),s.deleteShader(T),L=new To(s,v),b=qx(s,v)}let L;this.getUniforms=function(){if(L===void 0)E(this);return L};let b;this.getAttributes=function(){if(b===void 0)E(this);return b};let M=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){if(M===!1)M=s.getProgramParameter(v,kx);return M},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(v),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=Ox++,this.cacheKey=e,this.usedTimes=1,this.program=v,this.vertexShader=R,this.fragmentShader=T,this}var sy=0;class lp{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let{vertexShader:e,fragmentShader:n}=t,i=this._getShaderStage(e),s=this._getShaderStage(n),r=this._getShaderCacheForMaterial(t);if(r.has(i)===!1)r.add(i),i.usedTimes++;if(r.has(s)===!1)r.add(s),s.usedTimes++;return this}remove(t){let e=this.materialCache.get(t);for(let n of e)if(n.usedTimes--,n.usedTimes===0)this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);if(n===void 0)n=new Set,e.set(t,n);return n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);if(n===void 0)n=new cp(t),e.set(t,n);return n}}class cp{constructor(t){this.id=sy++,this.code=t,this.usedTimes=0}}function ry(t,e,n,i,s,r,o){let a=new Va,l=new lp,c=new Set,h=[],{logarithmicDepthBuffer:u,vertexTextures:d,precision:f}=s,g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(b){if(c.add(b),b===0)return"uv";return`uv${b}`}function m(b,M,C,B,H){let z=B.fog,Z=H.geometry,W=b.isMeshStandardMaterial?B.environment:null,j=(b.isMeshStandardMaterial?n:e).get(b.envMap||W),G=!!j&&j.mapping===so?j.image.height:null,at=g[b.type];if(b.precision!==null){if(f=s.getMaxPrecision(b.precision),f!==b.precision)console.warn("THREE.WebGLProgram.getParameters:",b.precision,"not supported, using",f,"instead.")}let dt=Z.morphAttributes.position||Z.morphAttributes.normal||Z.morphAttributes.color,Nt=dt!==void 0?dt.length:0,Kt=0;if(Z.morphAttributes.position!==void 0)Kt=1;if(Z.morphAttributes.normal!==void 0)Kt=2;if(Z.morphAttributes.color!==void 0)Kt=3;let Le,te,q,ot;if(at){let ae=ri[at];Le=ae.vertexShader,te=ae.fragmentShader}else Le=b.vertexShader,te=b.fragmentShader,l.update(b),q=l.getVertexShaderID(b),ot=l.getFragmentShaderID(b);let it=t.getRenderTarget(),Mt=t.state.buffers.depth.getReversed(),kt=H.isInstancedMesh===!0,Ot=H.isBatchedMesh===!0,He=!!b.map,I=!!b.matcap,ye=!!j,Ht=!!b.aoMap,Ft=!!b.lightMap,xt=!!b.bumpMap,be=!!b.normalMap,Et=!!b.displacementMap,Ct=!!b.emissiveMap,Ze=!!b.metalnessMap,Ge=!!b.roughnessMap,De=b.anisotropy>0,A=b.clearcoat>0,x=b.dispersion>0,F=b.iridescence>0,X=b.sheen>0,J=b.transmission>0,V=De&&!!b.anisotropyMap,pt=A&&!!b.clearcoatMap,nt=A&&!!b.clearcoatNormalMap,yt=A&&!!b.clearcoatRoughnessMap,Pt=F&&!!b.iridescenceMap,et=F&&!!b.iridescenceThicknessMap,ht=X&&!!b.sheenColorMap,St=X&&!!b.sheenRoughnessMap,wt=!!b.specularMap,ut=!!b.specularColorMap,Xt=!!b.specularIntensityMap,P=J&&!!b.transmissionMap,lt=J&&!!b.thicknessMap,st=!!b.gradientMap,mt=!!b.alphaMap,K=b.alphaTest>0,Y=!!b.alphaHash,_t=!!b.extensions,Bt=yi;if(b.toneMapped){if(it===null||it.isXRRenderTarget===!0)Bt=t.toneMapping}let ue={shaderID:at,shaderType:b.type,shaderName:b.name,vertexShader:Le,fragmentShader:te,defines:b.defines,customVertexShaderID:q,customFragmentShaderID:ot,isRawShaderMaterial:b.isRawShaderMaterial===!0,glslVersion:b.glslVersion,precision:f,batching:Ot,batchingColor:Ot&&H._colorsTexture!==null,instancing:kt,instancingColor:kt&&H.instanceColor!==null,instancingMorph:kt&&H.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:it===null?t.outputColorSpace:it.isXRRenderTarget===!0?it.texture.colorSpace:ho,alphaToCoverage:!!b.alphaToCoverage,map:He,matcap:I,envMap:ye,envMapMode:ye&&j.mapping,envMapCubeUVHeight:G,aoMap:Ht,lightMap:Ft,bumpMap:xt,normalMap:be,displacementMap:d&&Et,emissiveMap:Ct,normalMapObjectSpace:be&&b.normalMapType===mf,normalMapTangentSpace:be&&b.normalMapType===pf,metalnessMap:Ze,roughnessMap:Ge,anisotropy:De,anisotropyMap:V,clearcoat:A,clearcoatMap:pt,clearcoatNormalMap:nt,clearcoatRoughnessMap:yt,dispersion:x,iridescence:F,iridescenceMap:Pt,iridescenceThicknessMap:et,sheen:X,sheenColorMap:ht,sheenRoughnessMap:St,specularMap:wt,specularColorMap:ut,specularIntensityMap:Xt,transmission:J,transmissionMap:P,thicknessMap:lt,gradientMap:st,opaque:b.transparent===!1&&b.blending===no&&b.alphaToCoverage===!1,alphaMap:mt,alphaTest:K,alphaHash:Y,combine:b.combine,mapUv:He&&v(b.map.channel),aoMapUv:Ht&&v(b.aoMap.channel),lightMapUv:Ft&&v(b.lightMap.channel),bumpMapUv:xt&&v(b.bumpMap.channel),normalMapUv:be&&v(b.normalMap.channel),displacementMapUv:Et&&v(b.displacementMap.channel),emissiveMapUv:Ct&&v(b.emissiveMap.channel),metalnessMapUv:Ze&&v(b.metalnessMap.channel),roughnessMapUv:Ge&&v(b.roughnessMap.channel),anisotropyMapUv:V&&v(b.anisotropyMap.channel),clearcoatMapUv:pt&&v(b.clearcoatMap.channel),clearcoatNormalMapUv:nt&&v(b.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:yt&&v(b.clearcoatRoughnessMap.channel),iridescenceMapUv:Pt&&v(b.iridescenceMap.channel),iridescenceThicknessMapUv:et&&v(b.iridescenceThicknessMap.channel),sheenColorMapUv:ht&&v(b.sheenColorMap.channel),sheenRoughnessMapUv:St&&v(b.sheenRoughnessMap.channel),specularMapUv:wt&&v(b.specularMap.channel),specularColorMapUv:ut&&v(b.specularColorMap.channel),specularIntensityMapUv:Xt&&v(b.specularIntensityMap.channel),transmissionMapUv:P&&v(b.transmissionMap.channel),thicknessMapUv:lt&&v(b.thicknessMap.channel),alphaMapUv:mt&&v(b.alphaMap.channel),vertexTangents:!!Z.attributes.tangent&&(be||De),vertexColors:b.vertexColors,vertexAlphas:b.vertexColors===!0&&!!Z.attributes.color&&Z.attributes.color.itemSize===4,pointsUvs:H.isPoints===!0&&!!Z.attributes.uv&&(He||mt),fog:!!z,useFog:b.fog===!0,fogExp2:!!z&&z.isFogExp2,flatShading:b.flatShading===!0&&b.wireframe===!1,sizeAttenuation:b.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:Mt,skinning:H.isSkinnedMesh===!0,morphTargets:Z.morphAttributes.position!==void 0,morphNormals:Z.morphAttributes.normal!==void 0,morphColors:Z.morphAttributes.color!==void 0,morphTargetsCount:Nt,morphTextureStride:Kt,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:b.dithering,shadowMapEnabled:t.shadowMap.enabled&&C.length>0,shadowMapType:t.shadowMap.type,toneMapping:Bt,decodeVideoTexture:He&&b.map.isVideoTexture===!0&&jt.getTransfer(b.map.colorSpace)===me,decodeVideoTextureEmissive:Ct&&b.emissiveMap.isVideoTexture===!0&&jt.getTransfer(b.emissiveMap.colorSpace)===me,premultipliedAlpha:b.premultipliedAlpha,doubleSided:b.side===zn,flipSided:b.side===dn,useDepthPacking:b.depthPacking>=0,depthPacking:b.depthPacking||0,index0AttributeName:b.index0AttributeName,extensionClipCullDistance:_t&&b.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(_t&&b.extensions.multiDraw===!0||Ot)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:b.customProgramCacheKey()};return ue.vertexUv1s=c.has(1),ue.vertexUv2s=c.has(2),ue.vertexUv3s=c.has(3),c.clear(),ue}function p(b){let M=[];if(b.shaderID)M.push(b.shaderID);else M.push(b.customVertexShaderID),M.push(b.customFragmentShaderID);if(b.defines!==void 0)for(let C in b.defines)M.push(C),M.push(b.defines[C]);if(b.isRawShaderMaterial===!1)w(M,b),_(M,b),M.push(t.outputColorSpace);return M.push(b.customProgramCacheKey),M.join()}function w(b,M){b.push(M.precision),b.push(M.outputColorSpace),b.push(M.envMapMode),b.push(M.envMapCubeUVHeight),b.push(M.mapUv),b.push(M.alphaMapUv),b.push(M.lightMapUv),b.push(M.aoMapUv),b.push(M.bumpMapUv),b.push(M.normalMapUv),b.push(M.displacementMapUv),b.push(M.emissiveMapUv),b.push(M.metalnessMapUv),b.push(M.roughnessMapUv),b.push(M.anisotropyMapUv),b.push(M.clearcoatMapUv),b.push(M.clearcoatNormalMapUv),b.push(M.clearcoatRoughnessMapUv),b.push(M.iridescenceMapUv),b.push(M.iridescenceThicknessMapUv),b.push(M.sheenColorMapUv),b.push(M.sheenRoughnessMapUv),b.push(M.specularMapUv),b.push(M.specularColorMapUv),b.push(M.specularIntensityMapUv),b.push(M.transmissionMapUv),b.push(M.thicknessMapUv),b.push(M.combine),b.push(M.fogExp2),b.push(M.sizeAttenuation),b.push(M.morphTargetsCount),b.push(M.morphAttributeCount),b.push(M.numDirLights),b.push(M.numPointLights),b.push(M.numSpotLights),b.push(M.numSpotLightMaps),b.push(M.numHemiLights),b.push(M.numRectAreaLights),b.push(M.numDirLightShadows),b.push(M.numPointLightShadows),b.push(M.numSpotLightShadows),b.push(M.numSpotLightShadowsWithMaps),b.push(M.numLightProbes),b.push(M.shadowMapType),b.push(M.toneMapping),b.push(M.numClippingPlanes),b.push(M.numClipIntersection),b.push(M.depthPacking)}function _(b,M){if(a.disableAll(),M.supportsVertexTextures)a.enable(0);if(M.instancing)a.enable(1);if(M.instancingColor)a.enable(2);if(M.instancingMorph)a.enable(3);if(M.matcap)a.enable(4);if(M.envMap)a.enable(5);if(M.normalMapObjectSpace)a.enable(6);if(M.normalMapTangentSpace)a.enable(7);if(M.clearcoat)a.enable(8);if(M.iridescence)a.enable(9);if(M.alphaTest)a.enable(10);if(M.vertexColors)a.enable(11);if(M.vertexAlphas)a.enable(12);if(M.vertexUv1s)a.enable(13);if(M.vertexUv2s)a.enable(14);if(M.vertexUv3s)a.enable(15);if(M.vertexTangents)a.enable(16);if(M.anisotropy)a.enable(17);if(M.alphaHash)a.enable(18);if(M.batching)a.enable(19);if(M.dispersion)a.enable(20);if(M.batchingColor)a.enable(21);if(M.gradientMap)a.enable(22);if(b.push(a.mask),a.disableAll(),M.fog)a.enable(0);if(M.useFog)a.enable(1);if(M.flatShading)a.enable(2);if(M.logarithmicDepthBuffer)a.enable(3);if(M.reversedDepthBuffer)a.enable(4);if(M.skinning)a.enable(5);if(M.morphTargets)a.enable(6);if(M.morphNormals)a.enable(7);if(M.morphColors)a.enable(8);if(M.premultipliedAlpha)a.enable(9);if(M.shadowMapEnabled)a.enable(10);if(M.doubleSided)a.enable(11);if(M.flipSided)a.enable(12);if(M.useDepthPacking)a.enable(13);if(M.dithering)a.enable(14);if(M.transmission)a.enable(15);if(M.sheen)a.enable(16);if(M.opaque)a.enable(17);if(M.pointsUvs)a.enable(18);if(M.decodeVideoTexture)a.enable(19);if(M.decodeVideoTextureEmissive)a.enable(20);if(M.alphaToCoverage)a.enable(21);b.push(a.mask)}function S(b){let M=g[b.type],C;if(M){let B=ri[M];C=Ef.clone(B.uniforms)}else C=b.uniforms;return C}function R(b,M){let C;for(let B=0,H=h.length;B<H;B++){let z=h[B];if(z.cacheKey===M){C=z,++C.usedTimes;break}}if(C===void 0)C=new iy(t,M,b,r),h.push(C);return C}function T(b){if(--b.usedTimes===0){let M=h.indexOf(b);h[M]=h[h.length-1],h.pop(),b.destroy()}}function E(b){l.remove(b)}function L(){l.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:S,acquireProgram:R,releaseProgram:T,releaseShaderCache:E,programs:h,dispose:L}}function oy(){let t=new WeakMap;function e(o){return t.has(o)}function n(o){let a=t.get(o);if(a===void 0)a={},t.set(o,a);return a}function i(o){t.delete(o)}function s(o,a,l){t.get(o)[a]=l}function r(){t=new WeakMap}return{has:e,get:n,remove:i,update:s,dispose:r}}function ay(t,e){if(t.groupOrder!==e.groupOrder)return t.groupOrder-e.groupOrder;else if(t.renderOrder!==e.renderOrder)return t.renderOrder-e.renderOrder;else if(t.material.id!==e.material.id)return t.material.id-e.material.id;else if(t.z!==e.z)return t.z-e.z;else return t.id-e.id}function Kf(t,e){if(t.groupOrder!==e.groupOrder)return t.groupOrder-e.groupOrder;else if(t.renderOrder!==e.renderOrder)return t.renderOrder-e.renderOrder;else if(t.z!==e.z)return e.z-t.z;else return t.id-e.id}function jf(){let t=[],e=0,n=[],i=[],s=[];function r(){e=0,n.length=0,i.length=0,s.length=0}function o(u,d,f,g,v,m){let p=t[e];if(p===void 0)p={id:u.id,object:u,geometry:d,material:f,groupOrder:g,renderOrder:u.renderOrder,z:v,group:m},t[e]=p;else p.id=u.id,p.object=u,p.geometry=d,p.material=f,p.groupOrder=g,p.renderOrder=u.renderOrder,p.z=v,p.group=m;return e++,p}function a(u,d,f,g,v,m){let p=o(u,d,f,g,v,m);if(f.transmission>0)i.push(p);else if(f.transparent===!0)s.push(p);else n.push(p)}function l(u,d,f,g,v,m){let p=o(u,d,f,g,v,m);if(f.transmission>0)i.unshift(p);else if(f.transparent===!0)s.unshift(p);else n.unshift(p)}function c(u,d){if(n.length>1)n.sort(u||ay);if(i.length>1)i.sort(d||Kf);if(s.length>1)s.sort(d||Kf)}function h(){for(let u=e,d=t.length;u<d;u++){let f=t[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:n,transmissive:i,transparent:s,init:r,push:a,unshift:l,finish:h,sort:c}}function ly(){let t=new WeakMap;function e(i,s){let r=t.get(i),o;if(r===void 0)o=new jf,t.set(i,[o]);else if(s>=r.length)o=new jf,r.push(o);else o=r[s];return o}function n(){t=new WeakMap}return{get:e,dispose:n}}function cy(){let t={};return{get:function(e){if(t[e.id]!==void 0)return t[e.id];let n;switch(e.type){case"DirectionalLight":n={direction:new D,color:new Dt};break;case"SpotLight":n={position:new D,direction:new D,color:new Dt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":n={position:new D,color:new Dt,distance:0,decay:0};break;case"HemisphereLight":n={direction:new D,skyColor:new Dt,groundColor:new Dt};break;case"RectAreaLight":n={color:new Dt,position:new D,halfWidth:new D,halfHeight:new D};break}return t[e.id]=n,n}}}function hy(){let t={};return{get:function(e){if(t[e.id]!==void 0)return t[e.id];let n;switch(e.type){case"DirectionalLight":n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Vt};break;case"SpotLight":n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Vt};break;case"PointLight":n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Vt,shadowCameraNear:1,shadowCameraFar:1000};break}return t[e.id]=n,n}}}var uy=0;function dy(t,e){return(e.castShadow?2:0)-(t.castShadow?2:0)+(e.map?1:0)-(t.map?1:0)}function fy(t){let e=new cy,n=hy(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new D);let s=new D,r=new se,o=new se;function a(c){let h=0,u=0,d=0;for(let b=0;b<9;b++)i.probe[b].set(0,0,0);let f=0,g=0,v=0,m=0,p=0,w=0,_=0,S=0,R=0,T=0,E=0;c.sort(dy);for(let b=0,M=c.length;b<M;b++){let C=c[b],{color:B,intensity:H,distance:z}=C,Z=C.shadow&&C.shadow.map?C.shadow.map.texture:null;if(C.isAmbientLight)h+=B.r*H,u+=B.g*H,d+=B.b*H;else if(C.isLightProbe){for(let W=0;W<9;W++)i.probe[W].addScaledVector(C.sh.coefficients[W],H);E++}else if(C.isDirectionalLight){let W=e.get(C);if(W.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let j=C.shadow,G=n.get(C);G.shadowIntensity=j.intensity,G.shadowBias=j.bias,G.shadowNormalBias=j.normalBias,G.shadowRadius=j.radius,G.shadowMapSize=j.mapSize,i.directionalShadow[f]=G,i.directionalShadowMap[f]=Z,i.directionalShadowMatrix[f]=C.shadow.matrix,w++}i.directional[f]=W,f++}else if(C.isSpotLight){let W=e.get(C);W.position.setFromMatrixPosition(C.matrixWorld),W.color.copy(B).multiplyScalar(H),W.distance=z,W.coneCos=Math.cos(C.angle),W.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),W.decay=C.decay,i.spot[v]=W;let j=C.shadow;if(C.map){if(i.spotLightMap[R]=C.map,R++,j.updateMatrices(C),C.castShadow)T++}if(i.spotLightMatrix[v]=j.matrix,C.castShadow){let G=n.get(C);G.shadowIntensity=j.intensity,G.shadowBias=j.bias,G.shadowNormalBias=j.normalBias,G.shadowRadius=j.radius,G.shadowMapSize=j.mapSize,i.spotShadow[v]=G,i.spotShadowMap[v]=Z,S++}v++}else if(C.isRectAreaLight){let W=e.get(C);W.color.copy(B).multiplyScalar(H),W.halfWidth.set(C.width*0.5,0,0),W.halfHeight.set(0,C.height*0.5,0),i.rectArea[m]=W,m++}else if(C.isPointLight){let W=e.get(C);if(W.color.copy(C.color).multiplyScalar(C.intensity),W.distance=C.distance,W.decay=C.decay,C.castShadow){let j=C.shadow,G=n.get(C);G.shadowIntensity=j.intensity,G.shadowBias=j.bias,G.shadowNormalBias=j.normalBias,G.shadowRadius=j.radius,G.shadowMapSize=j.mapSize,G.shadowCameraNear=j.camera.near,G.shadowCameraFar=j.camera.far,i.pointShadow[g]=G,i.pointShadowMap[g]=Z,i.pointShadowMatrix[g]=C.shadow.matrix,_++}i.point[g]=W,g++}else if(C.isHemisphereLight){let W=e.get(C);W.skyColor.copy(C.color).multiplyScalar(H),W.groundColor.copy(C.groundColor).multiplyScalar(H),i.hemi[p]=W,p++}}if(m>0)if(t.has("OES_texture_float_linear")===!0)i.rectAreaLTC1=rt.LTC_FLOAT_1,i.rectAreaLTC2=rt.LTC_FLOAT_2;else i.rectAreaLTC1=rt.LTC_HALF_1,i.rectAreaLTC2=rt.LTC_HALF_2;i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=d;let L=i.hash;if(L.directionalLength!==f||L.pointLength!==g||L.spotLength!==v||L.rectAreaLength!==m||L.hemiLength!==p||L.numDirectionalShadows!==w||L.numPointShadows!==_||L.numSpotShadows!==S||L.numSpotMaps!==R||L.numLightProbes!==E)i.directional.length=f,i.spot.length=v,i.rectArea.length=m,i.point.length=g,i.hemi.length=p,i.directionalShadow.length=w,i.directionalShadowMap.length=w,i.pointShadow.length=_,i.pointShadowMap.length=_,i.spotShadow.length=S,i.spotShadowMap.length=S,i.directionalShadowMatrix.length=w,i.pointShadowMatrix.length=_,i.spotLightMatrix.length=S+R-T,i.spotLightMap.length=R,i.numSpotLightShadowsWithMaps=T,i.numLightProbes=E,L.directionalLength=f,L.pointLength=g,L.spotLength=v,L.rectAreaLength=m,L.hemiLength=p,L.numDirectionalShadows=w,L.numPointShadows=_,L.numSpotShadows=S,L.numSpotMaps=R,L.numLightProbes=E,i.version=uy++}function l(c,h){let u=0,d=0,f=0,g=0,v=0,m=h.matrixWorldInverse;for(let p=0,w=c.length;p<w;p++){let _=c[p];if(_.isDirectionalLight){let S=i.directional[u];S.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),S.direction.sub(s),S.direction.transformDirection(m),u++}else if(_.isSpotLight){let S=i.spot[f];S.position.setFromMatrixPosition(_.matrixWorld),S.position.applyMatrix4(m),S.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),S.direction.sub(s),S.direction.transformDirection(m),f++}else if(_.isRectAreaLight){let S=i.rectArea[g];S.position.setFromMatrixPosition(_.matrixWorld),S.position.applyMatrix4(m),o.identity(),r.copy(_.matrixWorld),r.premultiply(m),o.extractRotation(r),S.halfWidth.set(_.width*0.5,0,0),S.halfHeight.set(0,_.height*0.5,0),S.halfWidth.applyMatrix4(o),S.halfHeight.applyMatrix4(o),g++}else if(_.isPointLight){let S=i.point[d];S.position.setFromMatrixPosition(_.matrixWorld),S.position.applyMatrix4(m),d++}else if(_.isHemisphereLight){let S=i.hemi[v];S.direction.setFromMatrixPosition(_.matrixWorld),S.direction.transformDirection(m),v++}}}return{setup:a,setupView:l,state:i}}function Qf(t){let e=new fy(t),n=[],i=[];function s(h){c.camera=h,n.length=0,i.length=0}function r(h){n.push(h)}function o(h){i.push(h)}function a(){e.setup(n)}function l(h){e.setupView(n,h)}let c={lightsArray:n,shadowsArray:i,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:a,setupLightsView:l,pushLight:r,pushShadow:o}}function py(t){let e=new WeakMap;function n(s,r=0){let o=e.get(s),a;if(o===void 0)a=new Qf(t),e.set(s,[a]);else if(r>=o.length)a=new Qf(t),o.push(a);else a=o[r];return a}function i(){e=new WeakMap}return{get:n,dispose:i}}var my=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,gy=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function vy(t,e,n){let i=new po,s=new Vt,r=new Vt,o=new ne,a=new rh({depthPacking:ff}),l=new oh,c={},h=n.maxTextureSize,u={[hr]:dn,[dn]:hr,[zn]:zn},d=new Hn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Vt},radius:{value:4}},vertexShader:my,fragmentShader:gy}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let g=new Fe;g.setAttribute("position",new ce(new Float32Array([-1,-1,0.5,3,-1,0.5,-1,3,0.5]),3));let v=new Se(g,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=eo;let p=this.type;this.render=function(T,E,L){if(m.enabled===!1)return;if(m.autoUpdate===!1&&m.needsUpdate===!1)return;if(T.length===0)return;let b=t.getRenderTarget(),M=t.getActiveCubeFace(),C=t.getActiveMipmapLevel(),B=t.state;if(B.setBlending(Hi),B.buffers.depth.getReversed()===!0)B.buffers.color.setClear(0,0,0,0);else B.buffers.color.setClear(1,1,1,1);B.buffers.depth.setTest(!0),B.setScissorTest(!1);let H=p!==ii&&this.type===ii,z=p===ii&&this.type!==ii;for(let Z=0,W=T.length;Z<W;Z++){let j=T[Z],G=j.shadow;if(G===void 0){console.warn("THREE.WebGLShadowMap:",j,"has no shadow.");continue}if(G.autoUpdate===!1&&G.needsUpdate===!1)continue;s.copy(G.mapSize);let at=G.getFrameExtents();if(s.multiply(at),r.copy(G.mapSize),s.x>h||s.y>h){if(s.x>h)r.x=Math.floor(h/at.x),s.x=r.x*at.x,G.mapSize.x=r.x;if(s.y>h)r.y=Math.floor(h/at.y),s.y=r.y*at.y,G.mapSize.y=r.y}if(G.map===null||H===!0||z===!0){let Nt=this.type!==ii?{minFilter:fr,magFilter:fr}:{};if(G.map!==null)G.map.dispose();G.map=new Mi(s.x,s.y,Nt),G.map.texture.name=j.name+".shadowMap",G.camera.updateProjectionMatrix()}t.setRenderTarget(G.map),t.clear();let dt=G.getViewportCount();for(let Nt=0;Nt<dt;Nt++){let Kt=G.getViewport(Nt);o.set(r.x*Kt.x,r.y*Kt.y,r.x*Kt.z,r.y*Kt.w),B.viewport(o),G.updateMatrices(j,Nt),i=G.getFrustum(),S(E,L,G.camera,j,this.type)}if(G.isPointLightShadow!==!0&&this.type===ii)w(G,L);G.needsUpdate=!1}p=this.type,m.needsUpdate=!1,t.setRenderTarget(b,M,C)};function w(T,E){let L=e.update(v);if(d.defines.VSM_SAMPLES!==T.blurSamples)d.defines.VSM_SAMPLES=T.blurSamples,f.defines.VSM_SAMPLES=T.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0;if(T.mapPass===null)T.mapPass=new Mi(s.x,s.y);d.uniforms.shadow_pass.value=T.map.texture,d.uniforms.resolution.value=T.mapSize,d.uniforms.radius.value=T.radius,t.setRenderTarget(T.mapPass),t.clear(),t.renderBufferDirect(E,null,L,d,v,null),f.uniforms.shadow_pass.value=T.mapPass.texture,f.uniforms.resolution.value=T.mapSize,f.uniforms.radius.value=T.radius,t.setRenderTarget(T.map),t.clear(),t.renderBufferDirect(E,null,L,f,v,null)}function _(T,E,L,b){let M=null,C=L.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(C!==void 0)M=C;else if(M=L.isPointLight===!0?l:a,t.localClippingEnabled&&E.clipShadows===!0&&Array.isArray(E.clippingPlanes)&&E.clippingPlanes.length!==0||E.displacementMap&&E.displacementScale!==0||E.alphaMap&&E.alphaTest>0||E.map&&E.alphaTest>0||E.alphaToCoverage===!0){let B=M.uuid,H=E.uuid,z=c[B];if(z===void 0)z={},c[B]=z;let Z=z[H];if(Z===void 0)Z=M.clone(),z[H]=Z,E.addEventListener("dispose",R);M=Z}if(M.visible=E.visible,M.wireframe=E.wireframe,b===ii)M.side=E.shadowSide!==null?E.shadowSide:E.side;else M.side=E.shadowSide!==null?E.shadowSide:u[E.side];if(M.alphaMap=E.alphaMap,M.alphaTest=E.alphaToCoverage===!0?0.5:E.alphaTest,M.map=E.map,M.clipShadows=E.clipShadows,M.clippingPlanes=E.clippingPlanes,M.clipIntersection=E.clipIntersection,M.displacementMap=E.displacementMap,M.displacementScale=E.displacementScale,M.displacementBias=E.displacementBias,M.wireframeLinewidth=E.wireframeLinewidth,M.linewidth=E.linewidth,L.isPointLight===!0&&M.isMeshDistanceMaterial===!0){let B=t.properties.get(M);B.light=L}return M}function S(T,E,L,b,M){if(T.visible===!1)return;if(T.layers.test(E.layers)&&(T.isMesh||T.isLine||T.isPoints)){if((T.castShadow||T.receiveShadow&&M===ii)&&(!T.frustumCulled||i.intersectsObject(T))){T.modelViewMatrix.multiplyMatrices(L.matrixWorldInverse,T.matrixWorld);let H=e.update(T),z=T.material;if(Array.isArray(z)){let Z=H.groups;for(let W=0,j=Z.length;W<j;W++){let G=Z[W],at=z[G.materialIndex];if(at&&at.visible){let dt=_(T,at,b,M);T.onBeforeShadow(t,T,E,L,H,dt,G),t.renderBufferDirect(L,null,H,dt,T,G),T.onAfterShadow(t,T,E,L,H,dt,G)}}}else if(z.visible){let Z=_(T,z,b,M);T.onBeforeShadow(t,T,E,L,H,Z,null),t.renderBufferDirect(L,null,H,Z,T,null),T.onAfterShadow(t,T,E,L,H,Z,null)}}}let B=T.children;for(let H=0,z=B.length;H<z;H++)S(B[H],E,L,b,M)}function R(T){T.target.removeEventListener("dispose",R);for(let L in c){let b=c[L],M=T.target.uuid;if(M in b)b[M].dispose(),delete b[M]}}}var _y={[Ta]:Ea,[Aa]:Ia,[Ra]:Pa,[io]:Ca,[Ea]:Ta,[Ia]:Aa,[Pa]:Ra,[Ca]:io};function xy(t,e){function n(){let P=!1,lt=new ne,st=null,mt=new ne(0,0,0,0);return{setMask:function(K){if(st!==K&&!P)t.colorMask(K,K,K,K),st=K},setLocked:function(K){P=K},setClear:function(K,Y,_t,Bt,ue){if(ue===!0)K*=Bt,Y*=Bt,_t*=Bt;if(lt.set(K,Y,_t,Bt),mt.equals(lt)===!1)t.clearColor(K,Y,_t,Bt),mt.copy(lt)},reset:function(){P=!1,st=null,mt.set(-1,0,0,0)}}}function i(){let P=!1,lt=!1,st=null,mt=null,K=null;return{setReversed:function(Y){if(lt!==Y){let _t=e.get("EXT_clip_control");if(Y)_t.clipControlEXT(_t.LOWER_LEFT_EXT,_t.ZERO_TO_ONE_EXT);else _t.clipControlEXT(_t.LOWER_LEFT_EXT,_t.NEGATIVE_ONE_TO_ONE_EXT);lt=Y;let Bt=K;K=null,this.setClear(Bt)}},getReversed:function(){return lt},setTest:function(Y){if(Y)it(t.DEPTH_TEST);else Mt(t.DEPTH_TEST)},setMask:function(Y){if(st!==Y&&!P)t.depthMask(Y),st=Y},setFunc:function(Y){if(lt)Y=_y[Y];if(mt!==Y){switch(Y){case Ta:t.depthFunc(t.NEVER);break;case Ea:t.depthFunc(t.ALWAYS);break;case Aa:t.depthFunc(t.LESS);break;case io:t.depthFunc(t.LEQUAL);break;case Ra:t.depthFunc(t.EQUAL);break;case Ca:t.depthFunc(t.GEQUAL);break;case Ia:t.depthFunc(t.GREATER);break;case Pa:t.depthFunc(t.NOTEQUAL);break;default:t.depthFunc(t.LEQUAL)}mt=Y}},setLocked:function(Y){P=Y},setClear:function(Y){if(K!==Y){if(lt)Y=1-Y;t.clearDepth(Y),K=Y}},reset:function(){P=!1,st=null,mt=null,K=null,lt=!1}}}function s(){let P=!1,lt=null,st=null,mt=null,K=null,Y=null,_t=null,Bt=null,ue=null;return{setTest:function(ae){if(!P)if(ae)it(t.STENCIL_TEST);else Mt(t.STENCIL_TEST)},setMask:function(ae){if(lt!==ae&&!P)t.stencilMask(ae),lt=ae},setFunc:function(ae,ti,ei){if(st!==ae||mt!==ti||K!==ei)t.stencilFunc(ae,ti,ei),st=ae,mt=ti,K=ei},setOp:function(ae,ti,ei){if(Y!==ae||_t!==ti||Bt!==ei)t.stencilOp(ae,ti,ei),Y=ae,_t=ti,Bt=ei},setLocked:function(ae){P=ae},setClear:function(ae){if(ue!==ae)t.clearStencil(ae),ue=ae},reset:function(){P=!1,lt=null,st=null,mt=null,K=null,Y=null,_t=null,Bt=null,ue=null}}}let r=new n,o=new i,a=new s,l=new WeakMap,c=new WeakMap,h={},u={},d=new WeakMap,f=[],g=null,v=!1,m=null,p=null,w=null,_=null,S=null,R=null,T=null,E=new Dt(0,0,0),L=0,b=!1,M=null,C=null,B=null,H=null,z=null,Z=t.getParameter(t.MAX_COMBINED_TEXTURE_IMAGE_UNITS),W=!1,j=0,G=t.getParameter(t.VERSION);if(G.indexOf("WebGL")!==-1)j=parseFloat(/^WebGL (\d)/.exec(G)[1]),W=j>=1;else if(G.indexOf("OpenGL ES")!==-1)j=parseFloat(/^OpenGL ES (\d)/.exec(G)[1]),W=j>=2;let at=null,dt={},Nt=t.getParameter(t.SCISSOR_BOX),Kt=t.getParameter(t.VIEWPORT),Le=new ne().fromArray(Nt),te=new ne().fromArray(Kt);function q(P,lt,st,mt){let K=new Uint8Array(4),Y=t.createTexture();t.bindTexture(P,Y),t.texParameteri(P,t.TEXTURE_MIN_FILTER,t.NEAREST),t.texParameteri(P,t.TEXTURE_MAG_FILTER,t.NEAREST);for(let _t=0;_t<st;_t++)if(P===t.TEXTURE_3D||P===t.TEXTURE_2D_ARRAY)t.texImage3D(lt,0,t.RGBA,1,1,mt,0,t.RGBA,t.UNSIGNED_BYTE,K);else t.texImage2D(lt+_t,0,t.RGBA,1,1,0,t.RGBA,t.UNSIGNED_BYTE,K);return Y}let ot={};ot[t.TEXTURE_2D]=q(t.TEXTURE_2D,t.TEXTURE_2D,1),ot[t.TEXTURE_CUBE_MAP]=q(t.TEXTURE_CUBE_MAP,t.TEXTURE_CUBE_MAP_POSITIVE_X,6),ot[t.TEXTURE_2D_ARRAY]=q(t.TEXTURE_2D_ARRAY,t.TEXTURE_2D_ARRAY,1,1),ot[t.TEXTURE_3D]=q(t.TEXTURE_3D,t.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),it(t.DEPTH_TEST),o.setFunc(io),xt(!1),be(ac),it(t.CULL_FACE),Ht(Hi);function it(P){if(h[P]!==!0)t.enable(P),h[P]=!0}function Mt(P){if(h[P]!==!1)t.disable(P),h[P]=!1}function kt(P,lt){if(u[P]!==lt){if(t.bindFramebuffer(P,lt),u[P]=lt,P===t.DRAW_FRAMEBUFFER)u[t.FRAMEBUFFER]=lt;if(P===t.FRAMEBUFFER)u[t.DRAW_FRAMEBUFFER]=lt;return!0}return!1}function Ot(P,lt){let st=f,mt=!1;if(P){if(st=d.get(lt),st===void 0)st=[],d.set(lt,st);let K=P.textures;if(st.length!==K.length||st[0]!==t.COLOR_ATTACHMENT0){for(let Y=0,_t=K.length;Y<_t;Y++)st[Y]=t.COLOR_ATTACHMENT0+Y;st.length=K.length,mt=!0}}else if(st[0]!==t.BACK)st[0]=t.BACK,mt=!0;if(mt)t.drawBuffers(st)}function He(P){if(g!==P)return t.useProgram(P),g=P,!0;return!1}let I={[ur]:t.FUNC_ADD,[Ad]:t.FUNC_SUBTRACT,[Rd]:t.FUNC_REVERSE_SUBTRACT};I[Cd]=t.MIN,I[Id]=t.MAX;let ye={[Pd]:t.ZERO,[Ld]:t.ONE,[Dd]:t.SRC_COLOR,[Nd]:t.SRC_ALPHA,[Hd]:t.SRC_ALPHA_SATURATE,[Bd]:t.DST_COLOR,[kd]:t.DST_ALPHA,[Ud]:t.ONE_MINUS_SRC_COLOR,[Fd]:t.ONE_MINUS_SRC_ALPHA,[zd]:t.ONE_MINUS_DST_COLOR,[Od]:t.ONE_MINUS_DST_ALPHA,[Gd]:t.CONSTANT_COLOR,[Vd]:t.ONE_MINUS_CONSTANT_COLOR,[Wd]:t.CONSTANT_ALPHA,[Xd]:t.ONE_MINUS_CONSTANT_ALPHA};function Ht(P,lt,st,mt,K,Y,_t,Bt,ue,ae){if(P===Hi){if(v===!0)Mt(t.BLEND),v=!1;return}if(v===!1)it(t.BLEND),v=!0;if(P!==Ed){if(P!==m||ae!==b){if(p!==ur||S!==ur)t.blendEquation(t.FUNC_ADD),p=ur,S=ur;if(ae)switch(P){case no:t.blendFuncSeparate(t.ONE,t.ONE_MINUS_SRC_ALPHA,t.ONE,t.ONE_MINUS_SRC_ALPHA);break;case lc:t.blendFunc(t.ONE,t.ONE);break;case cc:t.blendFuncSeparate(t.ZERO,t.ONE_MINUS_SRC_COLOR,t.ZERO,t.ONE);break;case hc:t.blendFuncSeparate(t.DST_COLOR,t.ONE_MINUS_SRC_ALPHA,t.ZERO,t.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",P);break}else switch(P){case no:t.blendFuncSeparate(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA,t.ONE,t.ONE_MINUS_SRC_ALPHA);break;case lc:t.blendFuncSeparate(t.SRC_ALPHA,t.ONE,t.ONE,t.ONE);break;case cc:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case hc:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",P);break}w=null,_=null,R=null,T=null,E.set(0,0,0),L=0,m=P,b=ae}return}if(K=K||lt,Y=Y||st,_t=_t||mt,lt!==p||K!==S)t.blendEquationSeparate(I[lt],I[K]),p=lt,S=K;if(st!==w||mt!==_||Y!==R||_t!==T)t.blendFuncSeparate(ye[st],ye[mt],ye[Y],ye[_t]),w=st,_=mt,R=Y,T=_t;if(Bt.equals(E)===!1||ue!==L)t.blendColor(Bt.r,Bt.g,Bt.b,ue),E.copy(Bt),L=ue;m=P,b=!1}function Ft(P,lt){P.side===zn?Mt(t.CULL_FACE):it(t.CULL_FACE);let st=P.side===dn;if(lt)st=!st;xt(st),P.blending===no&&P.transparent===!1?Ht(Hi):Ht(P.blending,P.blendEquation,P.blendSrc,P.blendDst,P.blendEquationAlpha,P.blendSrcAlpha,P.blendDstAlpha,P.blendColor,P.blendAlpha,P.premultipliedAlpha),o.setFunc(P.depthFunc),o.setTest(P.depthTest),o.setMask(P.depthWrite),r.setMask(P.colorWrite);let mt=P.stencilWrite;if(a.setTest(mt),mt)a.setMask(P.stencilWriteMask),a.setFunc(P.stencilFunc,P.stencilRef,P.stencilFuncMask),a.setOp(P.stencilFail,P.stencilZFail,P.stencilZPass);Ct(P.polygonOffset,P.polygonOffsetFactor,P.polygonOffsetUnits),P.alphaToCoverage===!0?it(t.SAMPLE_ALPHA_TO_COVERAGE):Mt(t.SAMPLE_ALPHA_TO_COVERAGE)}function xt(P){if(M!==P){if(P)t.frontFace(t.CW);else t.frontFace(t.CCW);M=P}}function be(P){if(P!==wd){if(it(t.CULL_FACE),P!==C)if(P===ac)t.cullFace(t.BACK);else if(P===Td)t.cullFace(t.FRONT);else t.cullFace(t.FRONT_AND_BACK)}else Mt(t.CULL_FACE);C=P}function Et(P){if(P!==B){if(W)t.lineWidth(P);B=P}}function Ct(P,lt,st){if(P){if(it(t.POLYGON_OFFSET_FILL),H!==lt||z!==st)t.polygonOffset(lt,st),H=lt,z=st}else Mt(t.POLYGON_OFFSET_FILL)}function Ze(P){if(P)it(t.SCISSOR_TEST);else Mt(t.SCISSOR_TEST)}function Ge(P){if(P===void 0)P=t.TEXTURE0+Z-1;if(at!==P)t.activeTexture(P),at=P}function De(P,lt,st){if(st===void 0)if(at===null)st=t.TEXTURE0+Z-1;else st=at;let mt=dt[st];if(mt===void 0)mt={type:void 0,texture:void 0},dt[st]=mt;if(mt.type!==P||mt.texture!==lt){if(at!==st)t.activeTexture(st),at=st;t.bindTexture(P,lt||ot[P]),mt.type=P,mt.texture=lt}}function A(){let P=dt[at];if(P!==void 0&&P.type!==void 0)t.bindTexture(P.type,null),P.type=void 0,P.texture=void 0}function x(){try{t.compressedTexImage2D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function F(){try{t.compressedTexImage3D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function X(){try{t.texSubImage2D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function J(){try{t.texSubImage3D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function V(){try{t.compressedTexSubImage2D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function pt(){try{t.compressedTexSubImage3D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function nt(){try{t.texStorage2D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function yt(){try{t.texStorage3D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function Pt(){try{t.texImage2D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function et(){try{t.texImage3D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function ht(P){if(Le.equals(P)===!1)t.scissor(P.x,P.y,P.z,P.w),Le.copy(P)}function St(P){if(te.equals(P)===!1)t.viewport(P.x,P.y,P.z,P.w),te.copy(P)}function wt(P,lt){let st=c.get(lt);if(st===void 0)st=new WeakMap,c.set(lt,st);let mt=st.get(P);if(mt===void 0)mt=t.getUniformBlockIndex(lt,P.name),st.set(P,mt)}function ut(P,lt){let mt=c.get(lt).get(P);if(l.get(lt)!==mt)t.uniformBlockBinding(lt,mt,P.__bindingPointIndex),l.set(lt,mt)}function Xt(){t.disable(t.BLEND),t.disable(t.CULL_FACE),t.disable(t.DEPTH_TEST),t.disable(t.POLYGON_OFFSET_FILL),t.disable(t.SCISSOR_TEST),t.disable(t.STENCIL_TEST),t.disable(t.SAMPLE_ALPHA_TO_COVERAGE),t.blendEquation(t.FUNC_ADD),t.blendFunc(t.ONE,t.ZERO),t.blendFuncSeparate(t.ONE,t.ZERO,t.ONE,t.ZERO),t.blendColor(0,0,0,0),t.colorMask(!0,!0,!0,!0),t.clearColor(0,0,0,0),t.depthMask(!0),t.depthFunc(t.LESS),o.setReversed(!1),t.clearDepth(1),t.stencilMask(4294967295),t.stencilFunc(t.ALWAYS,0,4294967295),t.stencilOp(t.KEEP,t.KEEP,t.KEEP),t.clearStencil(0),t.cullFace(t.BACK),t.frontFace(t.CCW),t.polygonOffset(0,0),t.activeTexture(t.TEXTURE0),t.bindFramebuffer(t.FRAMEBUFFER,null),t.bindFramebuffer(t.DRAW_FRAMEBUFFER,null),t.bindFramebuffer(t.READ_FRAMEBUFFER,null),t.useProgram(null),t.lineWidth(1),t.scissor(0,0,t.canvas.width,t.canvas.height),t.viewport(0,0,t.canvas.width,t.canvas.height),h={},at=null,dt={},u={},d=new WeakMap,f=[],g=null,v=!1,m=null,p=null,w=null,_=null,S=null,R=null,T=null,E=new Dt(0,0,0),L=0,b=!1,M=null,C=null,B=null,H=null,z=null,Le.set(0,0,t.canvas.width,t.canvas.height),te.set(0,0,t.canvas.width,t.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:it,disable:Mt,bindFramebuffer:kt,drawBuffers:Ot,useProgram:He,setBlending:Ht,setMaterial:Ft,setFlipSided:xt,setCullFace:be,setLineWidth:Et,setPolygonOffset:Ct,setScissorTest:Ze,activeTexture:Ge,bindTexture:De,unbindTexture:A,compressedTexImage2D:x,compressedTexImage3D:F,texImage2D:Pt,texImage3D:et,updateUBOMapping:wt,uniformBlockBinding:ut,texStorage2D:nt,texStorage3D:yt,texSubImage2D:X,texSubImage3D:J,compressedTexSubImage2D:V,compressedTexSubImage3D:pt,scissor:ht,viewport:St,reset:Xt}}function yy(t,e,n,i,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Vt,h=new WeakMap,u,d=new WeakMap,f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch(A){}function g(A,x){return f?new OffscreenCanvas(A,x):lr("canvas")}function v(A,x,F){let X=1,J=De(A);if(J.width>F||J.height>F)X=F/Math.max(J.width,J.height);if(X<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){let V=Math.floor(X*J.width),pt=Math.floor(X*J.height);if(u===void 0)u=g(V,pt);let nt=x?g(V,pt):u;return nt.width=V,nt.height=pt,nt.getContext("2d").drawImage(A,0,0,V,pt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+J.width+"x"+J.height+") to ("+V+"x"+pt+")."),nt}else{if("data"in A)console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+J.width+"x"+J.height+").");return A}return A}function m(A){return A.generateMipmaps}function p(A){t.generateMipmap(A)}function w(A){if(A.isWebGLCubeRenderTarget)return t.TEXTURE_CUBE_MAP;if(A.isWebGL3DRenderTarget)return t.TEXTURE_3D;if(A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture)return t.TEXTURE_2D_ARRAY;return t.TEXTURE_2D}function _(A,x,F,X,J=!1){if(A!==null){if(t[A]!==void 0)return t[A];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let V=x;if(x===t.RED){if(F===t.FLOAT)V=t.R32F;if(F===t.HALF_FLOAT)V=t.R16F;if(F===t.UNSIGNED_BYTE)V=t.R8}if(x===t.RED_INTEGER){if(F===t.UNSIGNED_BYTE)V=t.R8UI;if(F===t.UNSIGNED_SHORT)V=t.R16UI;if(F===t.UNSIGNED_INT)V=t.R32UI;if(F===t.BYTE)V=t.R8I;if(F===t.SHORT)V=t.R16I;if(F===t.INT)V=t.R32I}if(x===t.RG){if(F===t.FLOAT)V=t.RG32F;if(F===t.HALF_FLOAT)V=t.RG16F;if(F===t.UNSIGNED_BYTE)V=t.RG8}if(x===t.RG_INTEGER){if(F===t.UNSIGNED_BYTE)V=t.RG8UI;if(F===t.UNSIGNED_SHORT)V=t.RG16UI;if(F===t.UNSIGNED_INT)V=t.RG32UI;if(F===t.BYTE)V=t.RG8I;if(F===t.SHORT)V=t.RG16I;if(F===t.INT)V=t.RG32I}if(x===t.RGB_INTEGER){if(F===t.UNSIGNED_BYTE)V=t.RGB8UI;if(F===t.UNSIGNED_SHORT)V=t.RGB16UI;if(F===t.UNSIGNED_INT)V=t.RGB32UI;if(F===t.BYTE)V=t.RGB8I;if(F===t.SHORT)V=t.RGB16I;if(F===t.INT)V=t.RGB32I}if(x===t.RGBA_INTEGER){if(F===t.UNSIGNED_BYTE)V=t.RGBA8UI;if(F===t.UNSIGNED_SHORT)V=t.RGBA16UI;if(F===t.UNSIGNED_INT)V=t.RGBA32UI;if(F===t.BYTE)V=t.RGBA8I;if(F===t.SHORT)V=t.RGBA16I;if(F===t.INT)V=t.RGBA32I}if(x===t.RGB){if(F===t.UNSIGNED_INT_5_9_9_9_REV)V=t.RGB9_E5;if(F===t.UNSIGNED_INT_10F_11F_11F_REV)V=t.R11F_G11F_B10F}if(x===t.RGBA){let pt=J?Xc:jt.getTransfer(X);if(F===t.FLOAT)V=t.RGBA32F;if(F===t.HALF_FLOAT)V=t.RGBA16F;if(F===t.UNSIGNED_BYTE)V=pt===me?t.SRGB8_ALPHA8:t.RGBA8;if(F===t.UNSIGNED_SHORT_4_4_4_4)V=t.RGBA4;if(F===t.UNSIGNED_SHORT_5_5_5_1)V=t.RGB5_A1}if(V===t.R16F||V===t.R32F||V===t.RG16F||V===t.RG32F||V===t.RGBA16F||V===t.RGBA32F)e.get("EXT_color_buffer_float");return V}function S(A,x){let F;if(A){if(x===null||x===mr||x===gr)F=t.DEPTH24_STENCIL8;else if(x===Vi)F=t.DEPTH32F_STENCIL8;else if(x===oo)F=t.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")}else if(x===null||x===mr||x===gr)F=t.DEPTH_COMPONENT24;else if(x===Vi)F=t.DEPTH_COMPONENT32F;else if(x===oo)F=t.DEPTH_COMPONENT16;return F}function R(A,x){if(m(A)===!0||A.isFramebufferTexture&&A.minFilter!==fr&&A.minFilter!==bi)return Math.log2(Math.max(x.width,x.height))+1;else if(A.mipmaps!==void 0&&A.mipmaps.length>0)return A.mipmaps.length;else if(A.isCompressedTexture&&Array.isArray(A.image))return x.mipmaps.length;else return 1}function T(A){let x=A.target;if(x.removeEventListener("dispose",T),L(x),x.isVideoTexture)h.delete(x)}function E(A){let x=A.target;x.removeEventListener("dispose",E),M(x)}function L(A){let x=i.get(A);if(x.__webglInit===void 0)return;let F=A.source,X=d.get(F);if(X){let J=X[x.__cacheKey];if(J.usedTimes--,J.usedTimes===0)b(A);if(Object.keys(X).length===0)d.delete(F)}i.remove(A)}function b(A){let x=i.get(A);t.deleteTexture(x.__webglTexture);let F=A.source,X=d.get(F);delete X[x.__cacheKey],o.memory.textures--}function M(A){let x=i.get(A);if(A.depthTexture)A.depthTexture.dispose(),i.remove(A.depthTexture);if(A.isWebGLCubeRenderTarget)for(let X=0;X<6;X++){if(Array.isArray(x.__webglFramebuffer[X]))for(let J=0;J<x.__webglFramebuffer[X].length;J++)t.deleteFramebuffer(x.__webglFramebuffer[X][J]);else t.deleteFramebuffer(x.__webglFramebuffer[X]);if(x.__webglDepthbuffer)t.deleteRenderbuffer(x.__webglDepthbuffer[X])}else{if(Array.isArray(x.__webglFramebuffer))for(let X=0;X<x.__webglFramebuffer.length;X++)t.deleteFramebuffer(x.__webglFramebuffer[X]);else t.deleteFramebuffer(x.__webglFramebuffer);if(x.__webglDepthbuffer)t.deleteRenderbuffer(x.__webglDepthbuffer);if(x.__webglMultisampledFramebuffer)t.deleteFramebuffer(x.__webglMultisampledFramebuffer);if(x.__webglColorRenderbuffer){for(let X=0;X<x.__webglColorRenderbuffer.length;X++)if(x.__webglColorRenderbuffer[X])t.deleteRenderbuffer(x.__webglColorRenderbuffer[X])}if(x.__webglDepthRenderbuffer)t.deleteRenderbuffer(x.__webglDepthRenderbuffer)}let F=A.textures;for(let X=0,J=F.length;X<J;X++){let V=i.get(F[X]);if(V.__webglTexture)t.deleteTexture(V.__webglTexture),o.memory.textures--;i.remove(F[X])}i.remove(A)}let C=0;function B(){C=0}function H(){let A=C;if(A>=s.maxTextures)console.warn("THREE.WebGLTextures: Trying to use "+A+" texture units while this GPU supports only "+s.maxTextures);return C+=1,A}function z(A){let x=[];return x.push(A.wrapS),x.push(A.wrapT),x.push(A.wrapR||0),x.push(A.magFilter),x.push(A.minFilter),x.push(A.anisotropy),x.push(A.internalFormat),x.push(A.format),x.push(A.type),x.push(A.generateMipmaps),x.push(A.premultiplyAlpha),x.push(A.flipY),x.push(A.unpackAlignment),x.push(A.colorSpace),x.join()}function Z(A,x){let F=i.get(A);if(A.isVideoTexture)Ze(A);if(A.isRenderTargetTexture===!1&&A.isExternalTexture!==!0&&A.version>0&&F.__version!==A.version){let X=A.image;if(X===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(X.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{ot(F,A,x);return}}else if(A.isExternalTexture)F.__webglTexture=A.sourceTexture?A.sourceTexture:null;n.bindTexture(t.TEXTURE_2D,F.__webglTexture,t.TEXTURE0+x)}function W(A,x){let F=i.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&F.__version!==A.version){ot(F,A,x);return}n.bindTexture(t.TEXTURE_2D_ARRAY,F.__webglTexture,t.TEXTURE0+x)}function j(A,x){let F=i.get(A);if(A.isRenderTargetTexture===!1&&A.version>0&&F.__version!==A.version){ot(F,A,x);return}n.bindTexture(t.TEXTURE_3D,F.__webglTexture,t.TEXTURE0+x)}function G(A,x){let F=i.get(A);if(A.version>0&&F.__version!==A.version){it(F,A,x);return}n.bindTexture(t.TEXTURE_CUBE_MAP,F.__webglTexture,t.TEXTURE0+x)}let at={[Ua]:t.REPEAT,[nf]:t.CLAMP_TO_EDGE,[sf]:t.MIRRORED_REPEAT},dt={[fr]:t.NEAREST,[rf]:t.NEAREST_MIPMAP_NEAREST,[ro]:t.NEAREST_MIPMAP_LINEAR,[bi]:t.LINEAR,[Na]:t.LINEAR_MIPMAP_NEAREST,[pr]:t.LINEAR_MIPMAP_LINEAR},Nt={[gf]:t.NEVER,[Mf]:t.ALWAYS,[vf]:t.LESS,[qc]:t.LEQUAL,[_f]:t.EQUAL,[bf]:t.GEQUAL,[xf]:t.GREATER,[yf]:t.NOTEQUAL};function Kt(A,x){if(x.type===Vi&&e.has("OES_texture_float_linear")===!1&&(x.magFilter===bi||x.magFilter===Na||x.magFilter===ro||x.magFilter===pr||x.minFilter===bi||x.minFilter===Na||x.minFilter===ro||x.minFilter===pr))console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.");if(t.texParameteri(A,t.TEXTURE_WRAP_S,at[x.wrapS]),t.texParameteri(A,t.TEXTURE_WRAP_T,at[x.wrapT]),A===t.TEXTURE_3D||A===t.TEXTURE_2D_ARRAY)t.texParameteri(A,t.TEXTURE_WRAP_R,at[x.wrapR]);if(t.texParameteri(A,t.TEXTURE_MAG_FILTER,dt[x.magFilter]),t.texParameteri(A,t.TEXTURE_MIN_FILTER,dt[x.minFilter]),x.compareFunction)t.texParameteri(A,t.TEXTURE_COMPARE_MODE,t.COMPARE_REF_TO_TEXTURE),t.texParameteri(A,t.TEXTURE_COMPARE_FUNC,Nt[x.compareFunction]);if(e.has("EXT_texture_filter_anisotropic")===!0){if(x.magFilter===fr)return;if(x.minFilter!==ro&&x.minFilter!==pr)return;if(x.type===Vi&&e.has("OES_texture_float_linear")===!1)return;if(x.anisotropy>1||i.get(x).__currentAnisotropy){let F=e.get("EXT_texture_filter_anisotropic");t.texParameterf(A,F.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(x.anisotropy,s.getMaxAnisotropy())),i.get(x).__currentAnisotropy=x.anisotropy}}}function Le(A,x){let F=!1;if(A.__webglInit===void 0)A.__webglInit=!0,x.addEventListener("dispose",T);let X=x.source,J=d.get(X);if(J===void 0)J={},d.set(X,J);let V=z(x);if(V!==A.__cacheKey){if(J[V]===void 0)J[V]={texture:t.createTexture(),usedTimes:0},o.memory.textures++,F=!0;J[V].usedTimes++;let pt=J[A.__cacheKey];if(pt!==void 0){if(J[A.__cacheKey].usedTimes--,pt.usedTimes===0)b(x)}A.__cacheKey=V,A.__webglTexture=J[V].texture}return F}function te(A,x,F){return Math.floor(Math.floor(A/F)/x)}function q(A,x,F,X){let V=A.updateRanges;if(V.length===0)n.texSubImage2D(t.TEXTURE_2D,0,0,0,x.width,x.height,F,X,x.data);else{V.sort((et,ht)=>et.start-ht.start);let pt=0;for(let et=1;et<V.length;et++){let ht=V[pt],St=V[et],wt=ht.start+ht.count,ut=te(St.start,x.width,4),Xt=te(ht.start,x.width,4);if(St.start<=wt+1&&ut===Xt&&te(St.start+St.count-1,x.width,4)===ut)ht.count=Math.max(ht.count,St.start+St.count-ht.start);else++pt,V[pt]=St}V.length=pt+1;let nt=t.getParameter(t.UNPACK_ROW_LENGTH),yt=t.getParameter(t.UNPACK_SKIP_PIXELS),Pt=t.getParameter(t.UNPACK_SKIP_ROWS);t.pixelStorei(t.UNPACK_ROW_LENGTH,x.width);for(let et=0,ht=V.length;et<ht;et++){let St=V[et],wt=Math.floor(St.start/4),ut=Math.ceil(St.count/4),Xt=wt%x.width,P=Math.floor(wt/x.width),lt=ut,st=1;t.pixelStorei(t.UNPACK_SKIP_PIXELS,Xt),t.pixelStorei(t.UNPACK_SKIP_ROWS,P),n.texSubImage2D(t.TEXTURE_2D,0,Xt,P,lt,1,F,X,x.data)}A.clearUpdateRanges(),t.pixelStorei(t.UNPACK_ROW_LENGTH,nt),t.pixelStorei(t.UNPACK_SKIP_PIXELS,yt),t.pixelStorei(t.UNPACK_SKIP_ROWS,Pt)}}function ot(A,x,F){let X=t.TEXTURE_2D;if(x.isDataArrayTexture||x.isCompressedArrayTexture)X=t.TEXTURE_2D_ARRAY;if(x.isData3DTexture)X=t.TEXTURE_3D;let J=Le(A,x),V=x.source;n.bindTexture(X,A.__webglTexture,t.TEXTURE0+F);let pt=i.get(V);if(V.version!==pt.__version||J===!0){n.activeTexture(t.TEXTURE0+F);let nt=jt.getPrimaries(jt.workingColorSpace),yt=x.colorSpace===_s?null:jt.getPrimaries(x.colorSpace),Pt=x.colorSpace===_s||nt===yt?t.NONE:t.BROWSER_DEFAULT_WEBGL;t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,x.flipY),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),t.pixelStorei(t.UNPACK_ALIGNMENT,x.unpackAlignment),t.pixelStorei(t.UNPACK_COLORSPACE_CONVERSION_WEBGL,Pt);let et=v(x.image,!1,s.maxTextureSize);et=Ge(x,et);let ht=r.convert(x.format,x.colorSpace),St=r.convert(x.type),wt=_(x.internalFormat,ht,St,x.colorSpace,x.isVideoTexture);Kt(X,x);let ut,Xt=x.mipmaps,P=x.isVideoTexture!==!0,lt=pt.__version===void 0||J===!0,st=V.dataReady,mt=R(x,et);if(x.isDepthTexture){if(wt=S(x.format===lo,x.type),lt)if(P)n.texStorage2D(t.TEXTURE_2D,1,wt,et.width,et.height);else n.texImage2D(t.TEXTURE_2D,0,wt,et.width,et.height,0,ht,St,null)}else if(x.isDataTexture)if(Xt.length>0){if(P&&lt)n.texStorage2D(t.TEXTURE_2D,mt,wt,Xt[0].width,Xt[0].height);for(let K=0,Y=Xt.length;K<Y;K++)if(ut=Xt[K],P){if(st)n.texSubImage2D(t.TEXTURE_2D,K,0,0,ut.width,ut.height,ht,St,ut.data)}else n.texImage2D(t.TEXTURE_2D,K,wt,ut.width,ut.height,0,ht,St,ut.data);x.generateMipmaps=!1}else if(P){if(lt)n.texStorage2D(t.TEXTURE_2D,mt,wt,et.width,et.height);if(st)q(x,et,ht,St)}else n.texImage2D(t.TEXTURE_2D,0,wt,et.width,et.height,0,ht,St,et.data);else if(x.isCompressedTexture)if(x.isCompressedArrayTexture){if(P&&lt)n.texStorage3D(t.TEXTURE_2D_ARRAY,mt,wt,Xt[0].width,Xt[0].height,et.depth);for(let K=0,Y=Xt.length;K<Y;K++)if(ut=Xt[K],x.format!==si)if(ht!==null)if(P){if(st)if(x.layerUpdates.size>0){let _t=yh(ut.width,ut.height,x.format,x.type);for(let Bt of x.layerUpdates){let ue=ut.data.subarray(Bt*_t/ut.data.BYTES_PER_ELEMENT,(Bt+1)*_t/ut.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(t.TEXTURE_2D_ARRAY,K,0,0,Bt,ut.width,ut.height,1,ht,ue)}x.clearLayerUpdates()}else n.compressedTexSubImage3D(t.TEXTURE_2D_ARRAY,K,0,0,0,ut.width,ut.height,et.depth,ht,ut.data)}else n.compressedTexImage3D(t.TEXTURE_2D_ARRAY,K,wt,ut.width,ut.height,et.depth,0,ut.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else if(P){if(st)n.texSubImage3D(t.TEXTURE_2D_ARRAY,K,0,0,0,ut.width,ut.height,et.depth,ht,St,ut.data)}else n.texImage3D(t.TEXTURE_2D_ARRAY,K,wt,ut.width,ut.height,et.depth,0,ht,St,ut.data)}else{if(P&&lt)n.texStorage2D(t.TEXTURE_2D,mt,wt,Xt[0].width,Xt[0].height);for(let K=0,Y=Xt.length;K<Y;K++)if(ut=Xt[K],x.format!==si)if(ht!==null)if(P){if(st)n.compressedTexSubImage2D(t.TEXTURE_2D,K,0,0,ut.width,ut.height,ht,ut.data)}else n.compressedTexImage2D(t.TEXTURE_2D,K,wt,ut.width,ut.height,0,ut.data);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else if(P){if(st)n.texSubImage2D(t.TEXTURE_2D,K,0,0,ut.width,ut.height,ht,St,ut.data)}else n.texImage2D(t.TEXTURE_2D,K,wt,ut.width,ut.height,0,ht,St,ut.data)}else if(x.isDataArrayTexture)if(P){if(lt)n.texStorage3D(t.TEXTURE_2D_ARRAY,mt,wt,et.width,et.height,et.depth);if(st)if(x.layerUpdates.size>0){let K=yh(et.width,et.height,x.format,x.type);for(let Y of x.layerUpdates){let _t=et.data.subarray(Y*K/et.data.BYTES_PER_ELEMENT,(Y+1)*K/et.data.BYTES_PER_ELEMENT);n.texSubImage3D(t.TEXTURE_2D_ARRAY,0,0,0,Y,et.width,et.height,1,ht,St,_t)}x.clearLayerUpdates()}else n.texSubImage3D(t.TEXTURE_2D_ARRAY,0,0,0,0,et.width,et.height,et.depth,ht,St,et.data)}else n.texImage3D(t.TEXTURE_2D_ARRAY,0,wt,et.width,et.height,et.depth,0,ht,St,et.data);else if(x.isData3DTexture)if(P){if(lt)n.texStorage3D(t.TEXTURE_3D,mt,wt,et.width,et.height,et.depth);if(st)n.texSubImage3D(t.TEXTURE_3D,0,0,0,0,et.width,et.height,et.depth,ht,St,et.data)}else n.texImage3D(t.TEXTURE_3D,0,wt,et.width,et.height,et.depth,0,ht,St,et.data);else if(x.isFramebufferTexture){if(lt)if(P)n.texStorage2D(t.TEXTURE_2D,mt,wt,et.width,et.height);else{let K=et.width,Y=et.height;for(let _t=0;_t<mt;_t++)n.texImage2D(t.TEXTURE_2D,_t,wt,K,Y,0,ht,St,null),K>>=1,Y>>=1}}else if(Xt.length>0){if(P&&lt){let K=De(Xt[0]);n.texStorage2D(t.TEXTURE_2D,mt,wt,K.width,K.height)}for(let K=0,Y=Xt.length;K<Y;K++)if(ut=Xt[K],P){if(st)n.texSubImage2D(t.TEXTURE_2D,K,0,0,ht,St,ut)}else n.texImage2D(t.TEXTURE_2D,K,wt,ht,St,ut);x.generateMipmaps=!1}else if(P){if(lt){let K=De(et);n.texStorage2D(t.TEXTURE_2D,mt,wt,K.width,K.height)}if(st)n.texSubImage2D(t.TEXTURE_2D,0,0,0,ht,St,et)}else n.texImage2D(t.TEXTURE_2D,0,wt,ht,St,et);if(m(x))p(X);if(pt.__version=V.version,x.onUpdate)x.onUpdate(x)}A.__version=x.version}function it(A,x,F){if(x.image.length!==6)return;let X=Le(A,x),J=x.source;n.bindTexture(t.TEXTURE_CUBE_MAP,A.__webglTexture,t.TEXTURE0+F);let V=i.get(J);if(J.version!==V.__version||X===!0){n.activeTexture(t.TEXTURE0+F);let pt=jt.getPrimaries(jt.workingColorSpace),nt=x.colorSpace===_s?null:jt.getPrimaries(x.colorSpace),yt=x.colorSpace===_s||pt===nt?t.NONE:t.BROWSER_DEFAULT_WEBGL;t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,x.flipY),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),t.pixelStorei(t.UNPACK_ALIGNMENT,x.unpackAlignment),t.pixelStorei(t.UNPACK_COLORSPACE_CONVERSION_WEBGL,yt);let Pt=x.isCompressedTexture||x.image[0].isCompressedTexture,et=x.image[0]&&x.image[0].isDataTexture,ht=[];for(let Y=0;Y<6;Y++){if(!Pt&&!et)ht[Y]=v(x.image[Y],!0,s.maxCubemapSize);else ht[Y]=et?x.image[Y].image:x.image[Y];ht[Y]=Ge(x,ht[Y])}let St=ht[0],wt=r.convert(x.format,x.colorSpace),ut=r.convert(x.type),Xt=_(x.internalFormat,wt,ut,x.colorSpace),P=x.isVideoTexture!==!0,lt=V.__version===void 0||X===!0,st=J.dataReady,mt=R(x,St);Kt(t.TEXTURE_CUBE_MAP,x);let K;if(Pt){if(P&&lt)n.texStorage2D(t.TEXTURE_CUBE_MAP,mt,Xt,St.width,St.height);for(let Y=0;Y<6;Y++){K=ht[Y].mipmaps;for(let _t=0;_t<K.length;_t++){let Bt=K[_t];if(x.format!==si)if(wt!==null)if(P){if(st)n.compressedTexSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+Y,_t,0,0,Bt.width,Bt.height,wt,Bt.data)}else n.compressedTexImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+Y,_t,Xt,Bt.width,Bt.height,0,Bt.data);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()");else if(P){if(st)n.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+Y,_t,0,0,Bt.width,Bt.height,wt,ut,Bt.data)}else n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+Y,_t,Xt,Bt.width,Bt.height,0,wt,ut,Bt.data)}}}else{if(K=x.mipmaps,P&&lt){if(K.length>0)mt++;let Y=De(ht[0]);n.texStorage2D(t.TEXTURE_CUBE_MAP,mt,Xt,Y.width,Y.height)}for(let Y=0;Y<6;Y++)if(et){if(P){if(st)n.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,0,0,ht[Y].width,ht[Y].height,wt,ut,ht[Y].data)}else n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,Xt,ht[Y].width,ht[Y].height,0,wt,ut,ht[Y].data);for(let _t=0;_t<K.length;_t++){let ue=K[_t].image[Y].image;if(P){if(st)n.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+Y,_t+1,0,0,ue.width,ue.height,wt,ut,ue.data)}else n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+Y,_t+1,Xt,ue.width,ue.height,0,wt,ut,ue.data)}}else{if(P){if(st)n.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,0,0,wt,ut,ht[Y])}else n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+Y,0,Xt,wt,ut,ht[Y]);for(let _t=0;_t<K.length;_t++){let Bt=K[_t];if(P){if(st)n.texSubImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+Y,_t+1,0,0,wt,ut,Bt.image[Y])}else n.texImage2D(t.TEXTURE_CUBE_MAP_POSITIVE_X+Y,_t+1,Xt,wt,ut,Bt.image[Y])}}}if(m(x))p(t.TEXTURE_CUBE_MAP);if(V.__version=J.version,x.onUpdate)x.onUpdate(x)}A.__version=x.version}function Mt(A,x,F,X,J,V){let pt=r.convert(F.format,F.colorSpace),nt=r.convert(F.type),yt=_(F.internalFormat,pt,nt,F.colorSpace),Pt=i.get(x),et=i.get(F);if(et.__renderTarget=x,!Pt.__hasExternalTextures){let ht=Math.max(1,x.width>>V),St=Math.max(1,x.height>>V);if(J===t.TEXTURE_3D||J===t.TEXTURE_2D_ARRAY)n.texImage3D(J,V,yt,ht,St,x.depth,0,pt,nt,null);else n.texImage2D(J,V,yt,ht,St,0,pt,nt,null)}if(n.bindFramebuffer(t.FRAMEBUFFER,A),Ct(x))a.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER,X,J,et.__webglTexture,0,Et(x));else if(J===t.TEXTURE_2D||J>=t.TEXTURE_CUBE_MAP_POSITIVE_X&&J<=t.TEXTURE_CUBE_MAP_NEGATIVE_Z)t.framebufferTexture2D(t.FRAMEBUFFER,X,J,et.__webglTexture,V);n.bindFramebuffer(t.FRAMEBUFFER,null)}function kt(A,x,F){if(t.bindRenderbuffer(t.RENDERBUFFER,A),x.depthBuffer){let X=x.depthTexture,J=X&&X.isDepthTexture?X.type:null,V=S(x.stencilBuffer,J),pt=x.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,nt=Et(x);if(Ct(x))a.renderbufferStorageMultisampleEXT(t.RENDERBUFFER,nt,V,x.width,x.height);else if(F)t.renderbufferStorageMultisample(t.RENDERBUFFER,nt,V,x.width,x.height);else t.renderbufferStorage(t.RENDERBUFFER,V,x.width,x.height);t.framebufferRenderbuffer(t.FRAMEBUFFER,pt,t.RENDERBUFFER,A)}else{let X=x.textures;for(let J=0;J<X.length;J++){let V=X[J],pt=r.convert(V.format,V.colorSpace),nt=r.convert(V.type),yt=_(V.internalFormat,pt,nt,V.colorSpace),Pt=Et(x);if(F&&Ct(x)===!1)t.renderbufferStorageMultisample(t.RENDERBUFFER,Pt,yt,x.width,x.height);else if(Ct(x))a.renderbufferStorageMultisampleEXT(t.RENDERBUFFER,Pt,yt,x.width,x.height);else t.renderbufferStorage(t.RENDERBUFFER,yt,x.width,x.height)}}t.bindRenderbuffer(t.RENDERBUFFER,null)}function Ot(A,x){if(x&&x.isWebGLCubeRenderTarget)throw Error("Depth Texture with cube render targets is not supported");if(n.bindFramebuffer(t.FRAMEBUFFER,A),!(x.depthTexture&&x.depthTexture.isDepthTexture))throw Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let X=i.get(x.depthTexture);if(X.__renderTarget=x,!X.__webglTexture||x.depthTexture.image.width!==x.width||x.depthTexture.image.height!==x.height)x.depthTexture.image.width=x.width,x.depthTexture.image.height=x.height,x.depthTexture.needsUpdate=!0;Z(x.depthTexture,0);let J=X.__webglTexture,V=Et(x);if(x.depthTexture.format===Fa)if(Ct(x))a.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.TEXTURE_2D,J,0,V);else t.framebufferTexture2D(t.FRAMEBUFFER,t.DEPTH_ATTACHMENT,t.TEXTURE_2D,J,0);else if(x.depthTexture.format===lo)if(Ct(x))a.framebufferTexture2DMultisampleEXT(t.FRAMEBUFFER,t.DEPTH_STENCIL_ATTACHMENT,t.TEXTURE_2D,J,0,V);else t.framebufferTexture2D(t.FRAMEBUFFER,t.DEPTH_STENCIL_ATTACHMENT,t.TEXTURE_2D,J,0);else throw Error("Unknown depthTexture format")}function He(A){let x=i.get(A),F=A.isWebGLCubeRenderTarget===!0;if(x.__boundDepthTexture!==A.depthTexture){let X=A.depthTexture;if(x.__depthDisposeCallback)x.__depthDisposeCallback();if(X){let J=()=>{delete x.__boundDepthTexture,delete x.__depthDisposeCallback,X.removeEventListener("dispose",J)};X.addEventListener("dispose",J),x.__depthDisposeCallback=J}x.__boundDepthTexture=X}if(A.depthTexture&&!x.__autoAllocateDepthBuffer){if(F)throw Error("target.depthTexture not supported in Cube render targets");let X=A.texture.mipmaps;if(X&&X.length>0)Ot(x.__webglFramebuffer[0],A);else Ot(x.__webglFramebuffer,A)}else if(F){x.__webglDepthbuffer=[];for(let X=0;X<6;X++)if(n.bindFramebuffer(t.FRAMEBUFFER,x.__webglFramebuffer[X]),x.__webglDepthbuffer[X]===void 0)x.__webglDepthbuffer[X]=t.createRenderbuffer(),kt(x.__webglDepthbuffer[X],A,!1);else{let J=A.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,V=x.__webglDepthbuffer[X];t.bindRenderbuffer(t.RENDERBUFFER,V),t.framebufferRenderbuffer(t.FRAMEBUFFER,J,t.RENDERBUFFER,V)}}else{let X=A.texture.mipmaps;if(X&&X.length>0)n.bindFramebuffer(t.FRAMEBUFFER,x.__webglFramebuffer[0]);else n.bindFramebuffer(t.FRAMEBUFFER,x.__webglFramebuffer);if(x.__webglDepthbuffer===void 0)x.__webglDepthbuffer=t.createRenderbuffer(),kt(x.__webglDepthbuffer,A,!1);else{let J=A.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,V=x.__webglDepthbuffer;t.bindRenderbuffer(t.RENDERBUFFER,V),t.framebufferRenderbuffer(t.FRAMEBUFFER,J,t.RENDERBUFFER,V)}}n.bindFramebuffer(t.FRAMEBUFFER,null)}function I(A,x,F){let X=i.get(A);if(x!==void 0)Mt(X.__webglFramebuffer,A,A.texture,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,0);if(F!==void 0)He(A)}function ye(A){let x=A.texture,F=i.get(A),X=i.get(x);A.addEventListener("dispose",E);let J=A.textures,V=A.isWebGLCubeRenderTarget===!0,pt=J.length>1;if(!pt){if(X.__webglTexture===void 0)X.__webglTexture=t.createTexture();X.__version=x.version,o.memory.textures++}if(V){F.__webglFramebuffer=[];for(let nt=0;nt<6;nt++)if(x.mipmaps&&x.mipmaps.length>0){F.__webglFramebuffer[nt]=[];for(let yt=0;yt<x.mipmaps.length;yt++)F.__webglFramebuffer[nt][yt]=t.createFramebuffer()}else F.__webglFramebuffer[nt]=t.createFramebuffer()}else{if(x.mipmaps&&x.mipmaps.length>0){F.__webglFramebuffer=[];for(let nt=0;nt<x.mipmaps.length;nt++)F.__webglFramebuffer[nt]=t.createFramebuffer()}else F.__webglFramebuffer=t.createFramebuffer();if(pt)for(let nt=0,yt=J.length;nt<yt;nt++){let Pt=i.get(J[nt]);if(Pt.__webglTexture===void 0)Pt.__webglTexture=t.createTexture(),o.memory.textures++}if(A.samples>0&&Ct(A)===!1){F.__webglMultisampledFramebuffer=t.createFramebuffer(),F.__webglColorRenderbuffer=[],n.bindFramebuffer(t.FRAMEBUFFER,F.__webglMultisampledFramebuffer);for(let nt=0;nt<J.length;nt++){let yt=J[nt];F.__webglColorRenderbuffer[nt]=t.createRenderbuffer(),t.bindRenderbuffer(t.RENDERBUFFER,F.__webglColorRenderbuffer[nt]);let Pt=r.convert(yt.format,yt.colorSpace),et=r.convert(yt.type),ht=_(yt.internalFormat,Pt,et,yt.colorSpace,A.isXRRenderTarget===!0),St=Et(A);t.renderbufferStorageMultisample(t.RENDERBUFFER,St,ht,A.width,A.height),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0+nt,t.RENDERBUFFER,F.__webglColorRenderbuffer[nt])}if(t.bindRenderbuffer(t.RENDERBUFFER,null),A.depthBuffer)F.__webglDepthRenderbuffer=t.createRenderbuffer(),kt(F.__webglDepthRenderbuffer,A,!0);n.bindFramebuffer(t.FRAMEBUFFER,null)}}if(V){n.bindTexture(t.TEXTURE_CUBE_MAP,X.__webglTexture),Kt(t.TEXTURE_CUBE_MAP,x);for(let nt=0;nt<6;nt++)if(x.mipmaps&&x.mipmaps.length>0)for(let yt=0;yt<x.mipmaps.length;yt++)Mt(F.__webglFramebuffer[nt][yt],A,x,t.COLOR_ATTACHMENT0,t.TEXTURE_CUBE_MAP_POSITIVE_X+nt,yt);else Mt(F.__webglFramebuffer[nt],A,x,t.COLOR_ATTACHMENT0,t.TEXTURE_CUBE_MAP_POSITIVE_X+nt,0);if(m(x))p(t.TEXTURE_CUBE_MAP);n.unbindTexture()}else if(pt){for(let nt=0,yt=J.length;nt<yt;nt++){let Pt=J[nt],et=i.get(Pt),ht=t.TEXTURE_2D;if(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)ht=A.isWebGL3DRenderTarget?t.TEXTURE_3D:t.TEXTURE_2D_ARRAY;if(n.bindTexture(ht,et.__webglTexture),Kt(ht,Pt),Mt(F.__webglFramebuffer,A,Pt,t.COLOR_ATTACHMENT0+nt,ht,0),m(Pt))p(ht)}n.unbindTexture()}else{let nt=t.TEXTURE_2D;if(A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)nt=A.isWebGL3DRenderTarget?t.TEXTURE_3D:t.TEXTURE_2D_ARRAY;if(n.bindTexture(nt,X.__webglTexture),Kt(nt,x),x.mipmaps&&x.mipmaps.length>0)for(let yt=0;yt<x.mipmaps.length;yt++)Mt(F.__webglFramebuffer[yt],A,x,t.COLOR_ATTACHMENT0,nt,yt);else Mt(F.__webglFramebuffer,A,x,t.COLOR_ATTACHMENT0,nt,0);if(m(x))p(nt);n.unbindTexture()}if(A.depthBuffer)He(A)}function Ht(A){let x=A.textures;for(let F=0,X=x.length;F<X;F++){let J=x[F];if(m(J)){let V=w(A),pt=i.get(J).__webglTexture;n.bindTexture(V,pt),p(V),n.unbindTexture()}}}let Ft=[],xt=[];function be(A){if(A.samples>0){if(Ct(A)===!1){let{textures:x,width:F,height:X}=A,J=t.COLOR_BUFFER_BIT,V=A.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT,pt=i.get(A),nt=x.length>1;if(nt)for(let Pt=0;Pt<x.length;Pt++)n.bindFramebuffer(t.FRAMEBUFFER,pt.__webglMultisampledFramebuffer),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0+Pt,t.RENDERBUFFER,null),n.bindFramebuffer(t.FRAMEBUFFER,pt.__webglFramebuffer),t.framebufferTexture2D(t.DRAW_FRAMEBUFFER,t.COLOR_ATTACHMENT0+Pt,t.TEXTURE_2D,null,0);n.bindFramebuffer(t.READ_FRAMEBUFFER,pt.__webglMultisampledFramebuffer);let yt=A.texture.mipmaps;if(yt&&yt.length>0)n.bindFramebuffer(t.DRAW_FRAMEBUFFER,pt.__webglFramebuffer[0]);else n.bindFramebuffer(t.DRAW_FRAMEBUFFER,pt.__webglFramebuffer);for(let Pt=0;Pt<x.length;Pt++){if(A.resolveDepthBuffer){if(A.depthBuffer)J|=t.DEPTH_BUFFER_BIT;if(A.stencilBuffer&&A.resolveStencilBuffer)J|=t.STENCIL_BUFFER_BIT}if(nt){t.framebufferRenderbuffer(t.READ_FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.RENDERBUFFER,pt.__webglColorRenderbuffer[Pt]);let et=i.get(x[Pt]).__webglTexture;t.framebufferTexture2D(t.DRAW_FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,et,0)}if(t.blitFramebuffer(0,0,F,X,0,0,F,X,J,t.NEAREST),l===!0){if(Ft.length=0,xt.length=0,Ft.push(t.COLOR_ATTACHMENT0+Pt),A.depthBuffer&&A.resolveDepthBuffer===!1)Ft.push(V),xt.push(V),t.invalidateFramebuffer(t.DRAW_FRAMEBUFFER,xt);t.invalidateFramebuffer(t.READ_FRAMEBUFFER,Ft)}}if(n.bindFramebuffer(t.READ_FRAMEBUFFER,null),n.bindFramebuffer(t.DRAW_FRAMEBUFFER,null),nt)for(let Pt=0;Pt<x.length;Pt++){n.bindFramebuffer(t.FRAMEBUFFER,pt.__webglMultisampledFramebuffer),t.framebufferRenderbuffer(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0+Pt,t.RENDERBUFFER,pt.__webglColorRenderbuffer[Pt]);let et=i.get(x[Pt]).__webglTexture;n.bindFramebuffer(t.FRAMEBUFFER,pt.__webglFramebuffer),t.framebufferTexture2D(t.DRAW_FRAMEBUFFER,t.COLOR_ATTACHMENT0+Pt,t.TEXTURE_2D,et,0)}n.bindFramebuffer(t.DRAW_FRAMEBUFFER,pt.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.resolveDepthBuffer===!1&&l){let x=A.stencilBuffer?t.DEPTH_STENCIL_ATTACHMENT:t.DEPTH_ATTACHMENT;t.invalidateFramebuffer(t.DRAW_FRAMEBUFFER,[x])}}}function Et(A){return Math.min(s.maxSamples,A.samples)}function Ct(A){let x=i.get(A);return A.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&x.__useRenderToTexture!==!1}function Ze(A){let x=o.render.frame;if(h.get(A)!==x)h.set(A,x),A.update()}function Ge(A,x){let{colorSpace:F,format:X,type:J}=A;if(A.isCompressedTexture===!0||A.isVideoTexture===!0)return x;if(F!==ho&&F!==_s)if(jt.getTransfer(F)===me){if(X!==si||J!==Gi)console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.")}else console.error("THREE.WebGLTextures: Unsupported texture color space:",F);return x}function De(A){if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement)c.width=A.naturalWidth||A.width,c.height=A.naturalHeight||A.height;else if(typeof VideoFrame<"u"&&A instanceof VideoFrame)c.width=A.displayWidth,c.height=A.displayHeight;else c.width=A.width,c.height=A.height;return c}this.allocateTextureUnit=H,this.resetTextureUnits=B,this.setTexture2D=Z,this.setTexture2DArray=W,this.setTexture3D=j,this.setTextureCube=G,this.rebindTextures=I,this.setupRenderTarget=ye,this.updateRenderTargetMipmap=Ht,this.updateMultisampleRenderTarget=be,this.setupDepthRenderbuffer=He,this.setupFrameBufferTexture=Mt,this.useMultisampledRTT=Ct}function by(t,e){function n(i,s=_s){let r,o=jt.getTransfer(s);if(i===Gi)return t.UNSIGNED_BYTE;if(i===dc)return t.UNSIGNED_SHORT_4_4_4_4;if(i===fc)return t.UNSIGNED_SHORT_5_5_5_1;if(i===lf)return t.UNSIGNED_INT_5_9_9_9_REV;if(i===cf)return t.UNSIGNED_INT_10F_11F_11F_REV;if(i===of)return t.BYTE;if(i===af)return t.SHORT;if(i===oo)return t.UNSIGNED_SHORT;if(i===uc)return t.INT;if(i===mr)return t.UNSIGNED_INT;if(i===Vi)return t.FLOAT;if(i===ao)return t.HALF_FLOAT;if(i===hf)return t.ALPHA;if(i===uf)return t.RGB;if(i===si)return t.RGBA;if(i===Fa)return t.DEPTH_COMPONENT;if(i===lo)return t.DEPTH_STENCIL;if(i===co)return t.RED;if(i===pc)return t.RED_INTEGER;if(i===df)return t.RG;if(i===mc)return t.RG_INTEGER;if(i===gc)return t.RGBA_INTEGER;if(i===ka||i===Oa||i===Ba||i===za)if(o===me)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===ka)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Oa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Ba)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===za)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===ka)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Oa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Ba)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===za)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===vc||i===_c||i===xc||i===yc)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===vc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===_c)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===xc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===yc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===bc||i===Mc||i===Sc)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===bc||i===Mc)return o===me?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Sc)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===wc||i===Tc||i===Ec||i===Ac||i===Rc||i===Cc||i===Ic||i===Pc||i===Lc||i===Dc||i===Uc||i===Nc||i===Fc||i===kc)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===wc)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Tc)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Ec)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Ac)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Rc)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Cc)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Ic)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Pc)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Lc)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Dc)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Uc)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Nc)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Fc)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===kc)return o===me?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Oc||i===Bc||i===zc)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===Oc)return o===me?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Bc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===zc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Hc||i===Gc||i===Vc||i===Wc)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===Hc)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Gc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Vc)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Wc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;if(i===gr)return t.UNSIGNED_INT_24_8;return t[i]!==void 0?t[i]:null}return{convert:n}}var My=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Sy=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class hp{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new Ja(t.texture);if(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)this.depthNear=t.depthNear,this.depthFar=t.depthFar;this.texture=n}}getMesh(t){if(this.texture!==null){if(this.mesh===null){let e=t.cameras[0].viewport,n=new Hn({vertexShader:My,fragmentShader:Sy,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Se(new _o(20,20),n)}}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class up extends Wi{constructor(t,e){super();let n=this,i=null,s=1,r=null,o="local-floor",a=1,l=null,c=null,h=null,u=null,d=null,f=null,g=typeof XRWebGLBinding<"u",v=new hp,m={},p=e.getContextAttributes(),w=null,_=null,S=[],R=[],T=new Vt,E=null,L=new nn;L.viewport=new ne;let b=new nn;b.viewport=new ne;let M=[L,b],C=new vh,B=null,H=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(q){let ot=S[q];if(ot===void 0)ot=new fo,S[q]=ot;return ot.getTargetRaySpace()},this.getControllerGrip=function(q){let ot=S[q];if(ot===void 0)ot=new fo,S[q]=ot;return ot.getGripSpace()},this.getHand=function(q){let ot=S[q];if(ot===void 0)ot=new fo,S[q]=ot;return ot.getHandSpace()};function z(q){let ot=R.indexOf(q.inputSource);if(ot===-1)return;let it=S[ot];if(it!==void 0)it.update(q.inputSource,q.frame,l||r),it.dispatchEvent({type:q.type,data:q.inputSource})}function Z(){i.removeEventListener("select",z),i.removeEventListener("selectstart",z),i.removeEventListener("selectend",z),i.removeEventListener("squeeze",z),i.removeEventListener("squeezestart",z),i.removeEventListener("squeezeend",z),i.removeEventListener("end",Z),i.removeEventListener("inputsourceschange",W);for(let q=0;q<S.length;q++){let ot=R[q];if(ot===null)continue;R[q]=null,S[q].disconnect(ot)}B=null,H=null,v.reset();for(let q in m)delete m[q];t.setRenderTarget(w),d=null,u=null,h=null,i=null,_=null,te.stop(),n.isPresenting=!1,t.setPixelRatio(E),t.setSize(T.width,T.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(q){if(s=q,n.isPresenting===!0)console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(q){if(o=q,n.isPresenting===!0)console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||r},this.setReferenceSpace=function(q){l=q},this.getBaseLayer=function(){return u!==null?u:d},this.getBinding=function(){if(h===null&&g)h=new XRWebGLBinding(i,e);return h},this.getFrame=function(){return f},this.getSession=function(){return i},this.setSession=async function(q){if(i=q,i!==null){if(w=t.getRenderTarget(),i.addEventListener("select",z),i.addEventListener("selectstart",z),i.addEventListener("selectend",z),i.addEventListener("squeeze",z),i.addEventListener("squeezestart",z),i.addEventListener("squeezeend",z),i.addEventListener("end",Z),i.addEventListener("inputsourceschange",W),p.xrCompatible!==!0)await e.makeXRCompatible();if(E=t.getPixelRatio(),t.getSize(T),!(g&&("createProjectionLayer"in XRWebGLBinding.prototype))){let it={antialias:p.antialias,alpha:!0,depth:p.depth,stencil:p.stencil,framebufferScaleFactor:s};d=new XRWebGLLayer(i,e,it),i.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),_=new Mi(d.framebufferWidth,d.framebufferHeight,{format:si,type:Gi,colorSpace:t.outputColorSpace,stencilBuffer:p.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{let it=null,Mt=null,kt=null;if(p.depth)kt=p.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,it=p.stencil?lo:Fa,Mt=p.stencil?gr:mr;let Ot={colorFormat:e.RGBA8,depthFormat:kt,scaleFactor:s};h=this.getBinding(),u=h.createProjectionLayer(Ot),i.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),_=new Mi(u.textureWidth,u.textureHeight,{format:si,type:Gi,depthTexture:new Za(u.textureWidth,u.textureHeight,Mt,void 0,void 0,void 0,void 0,void 0,void 0,it),stencilBuffer:p.stencil,colorSpace:t.outputColorSpace,samples:p.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(a),l=null,r=await i.requestReferenceSpace(o),te.setContext(i),te.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function W(q){for(let ot=0;ot<q.removed.length;ot++){let it=q.removed[ot],Mt=R.indexOf(it);if(Mt>=0)R[Mt]=null,S[Mt].disconnect(it)}for(let ot=0;ot<q.added.length;ot++){let it=q.added[ot],Mt=R.indexOf(it);if(Mt===-1){for(let Ot=0;Ot<S.length;Ot++)if(Ot>=R.length){R.push(it),Mt=Ot;break}else if(R[Ot]===null){R[Ot]=it,Mt=Ot;break}if(Mt===-1)break}let kt=S[Mt];if(kt)kt.connect(it)}}let j=new D,G=new D;function at(q,ot,it){j.setFromMatrixPosition(ot.matrixWorld),G.setFromMatrixPosition(it.matrixWorld);let Mt=j.distanceTo(G),kt=ot.projectionMatrix.elements,Ot=it.projectionMatrix.elements,He=kt[14]/(kt[10]-1),I=kt[14]/(kt[10]+1),ye=(kt[9]+1)/kt[5],Ht=(kt[9]-1)/kt[5],Ft=(kt[8]-1)/kt[0],xt=(Ot[8]+1)/Ot[0],be=He*Ft,Et=He*xt,Ct=Mt/(-Ft+xt),Ze=Ct*-Ft;if(ot.matrixWorld.decompose(q.position,q.quaternion,q.scale),q.translateX(Ze),q.translateZ(Ct),q.matrixWorld.compose(q.position,q.quaternion,q.scale),q.matrixWorldInverse.copy(q.matrixWorld).invert(),kt[10]===-1)q.projectionMatrix.copy(ot.projectionMatrix),q.projectionMatrixInverse.copy(ot.projectionMatrixInverse);else{let Ge=He+Ct,De=I+Ct,A=be-Ze,x=Et+(Mt-Ze),F=ye*I/De*Ge,X=Ht*I/De*Ge;q.projectionMatrix.makePerspective(A,x,F,X,Ge,De),q.projectionMatrixInverse.copy(q.projectionMatrix).invert()}}function dt(q,ot){if(ot===null)q.matrixWorld.copy(q.matrix);else q.matrixWorld.multiplyMatrices(ot.matrixWorld,q.matrix);q.matrixWorldInverse.copy(q.matrixWorld).invert()}this.updateCamera=function(q){if(i===null)return;let{near:ot,far:it}=q;if(v.texture!==null){if(v.depthNear>0)ot=v.depthNear;if(v.depthFar>0)it=v.depthFar}if(C.near=b.near=L.near=ot,C.far=b.far=L.far=it,B!==C.near||H!==C.far)i.updateRenderState({depthNear:C.near,depthFar:C.far}),B=C.near,H=C.far;C.layers.mask=q.layers.mask|6,L.layers.mask=C.layers.mask&3,b.layers.mask=C.layers.mask&5;let Mt=q.parent,kt=C.cameras;dt(C,Mt);for(let Ot=0;Ot<kt.length;Ot++)dt(kt[Ot],Mt);if(kt.length===2)at(C,L,b);else C.projectionMatrix.copy(L.projectionMatrix);Nt(q,C,Mt)};function Nt(q,ot,it){if(it===null)q.matrix.copy(ot.matrixWorld);else q.matrix.copy(it.matrixWorld),q.matrix.invert(),q.matrix.multiply(ot.matrixWorld);if(q.matrix.decompose(q.position,q.quaternion,q.scale),q.updateMatrixWorld(!0),q.projectionMatrix.copy(ot.projectionMatrix),q.projectionMatrixInverse.copy(ot.projectionMatrixInverse),q.isPerspectiveCamera)q.fov=ar*2*Math.atan(1/q.projectionMatrix.elements[5]),q.zoom=1}this.getCamera=function(){return C},this.getFoveation=function(){if(u===null&&d===null)return;return a},this.setFoveation=function(q){if(a=q,u!==null)u.fixedFoveation=q;if(d!==null&&d.fixedFoveation!==void 0)d.fixedFoveation=q},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(C)},this.getCameraTexture=function(q){return m[q]};let Kt=null;function Le(q,ot){if(c=ot.getViewerPose(l||r),f=ot,c!==null){let it=c.views;if(d!==null)t.setRenderTargetFramebuffer(_,d.framebuffer),t.setRenderTarget(_);let Mt=!1;if(it.length!==C.cameras.length)C.cameras.length=0,Mt=!0;for(let I=0;I<it.length;I++){let ye=it[I],Ht=null;if(d!==null)Ht=d.getViewport(ye);else{let xt=h.getViewSubImage(u,ye);if(Ht=xt.viewport,I===0)t.setRenderTargetTextures(_,xt.colorTexture,xt.depthStencilTexture),t.setRenderTarget(_)}let Ft=M[I];if(Ft===void 0)Ft=new nn,Ft.layers.enable(I),Ft.viewport=new ne,M[I]=Ft;if(Ft.matrix.fromArray(ye.transform.matrix),Ft.matrix.decompose(Ft.position,Ft.quaternion,Ft.scale),Ft.projectionMatrix.fromArray(ye.projectionMatrix),Ft.projectionMatrixInverse.copy(Ft.projectionMatrix).invert(),Ft.viewport.set(Ht.x,Ht.y,Ht.width,Ht.height),I===0)C.matrix.copy(Ft.matrix),C.matrix.decompose(C.position,C.quaternion,C.scale);if(Mt===!0)C.cameras.push(Ft)}let kt=i.enabledFeatures;if(kt&&kt.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&g){h=n.getBinding();let I=h.getDepthInformation(it[0]);if(I&&I.isValid&&I.texture)v.init(I,i.renderState)}if(kt&&kt.includes("camera-access")&&g){t.state.unbindTexture(),h=n.getBinding();for(let I=0;I<it.length;I++){let ye=it[I].camera;if(ye){let Ht=m[ye];if(!Ht)Ht=new Ja,m[ye]=Ht;let Ft=h.getCameraImage(ye);Ht.sourceTexture=Ft}}}}for(let it=0;it<S.length;it++){let Mt=R[it],kt=S[it];if(Mt!==null&&kt!==void 0)kt.update(Mt,ot,l||r)}if(Kt)Kt(q,ot);if(ot.detectedPlanes)n.dispatchEvent({type:"planesdetected",data:ot});f=null}let te=new tp;te.setAnimationLoop(Le),this.setAnimationLoop=function(q){Kt=q},this.dispose=function(){}}}var Es=new qn,wy=new se;function Ty(t,e){function n(m,p){if(m.matrixAutoUpdate===!0)m.updateMatrix();p.value.copy(m.matrix)}function i(m,p){if(p.color.getRGB(m.fogColor.value,nh(t)),p.isFog)m.fogNear.value=p.near,m.fogFar.value=p.far;else if(p.isFogExp2)m.fogDensity.value=p.density}function s(m,p,w,_,S){if(p.isMeshBasicMaterial)r(m,p);else if(p.isMeshLambertMaterial)r(m,p);else if(p.isMeshToonMaterial)r(m,p),u(m,p);else if(p.isMeshPhongMaterial)r(m,p),h(m,p);else if(p.isMeshStandardMaterial){if(r(m,p),d(m,p),p.isMeshPhysicalMaterial)f(m,p,S)}else if(p.isMeshMatcapMaterial)r(m,p),g(m,p);else if(p.isMeshDepthMaterial)r(m,p);else if(p.isMeshDistanceMaterial)r(m,p),v(m,p);else if(p.isMeshNormalMaterial)r(m,p);else if(p.isLineBasicMaterial){if(o(m,p),p.isLineDashedMaterial)a(m,p)}else if(p.isPointsMaterial)l(m,p,w,_);else if(p.isSpriteMaterial)c(m,p);else if(p.isShadowMaterial)m.color.value.copy(p.color),m.opacity.value=p.opacity;else if(p.isShaderMaterial)p.uniformsNeedUpdate=!1}function r(m,p){if(m.opacity.value=p.opacity,p.color)m.diffuse.value.copy(p.color);if(p.emissive)m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity);if(p.map)m.map.value=p.map,n(p.map,m.mapTransform);if(p.alphaMap)m.alphaMap.value=p.alphaMap,n(p.alphaMap,m.alphaMapTransform);if(p.bumpMap){if(m.bumpMap.value=p.bumpMap,n(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===dn)m.bumpScale.value*=-1}if(p.normalMap){if(m.normalMap.value=p.normalMap,n(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===dn)m.normalScale.value.negate()}if(p.displacementMap)m.displacementMap.value=p.displacementMap,n(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias;if(p.emissiveMap)m.emissiveMap.value=p.emissiveMap,n(p.emissiveMap,m.emissiveMapTransform);if(p.specularMap)m.specularMap.value=p.specularMap,n(p.specularMap,m.specularMapTransform);if(p.alphaTest>0)m.alphaTest.value=p.alphaTest;let w=e.get(p),{envMap:_,envMapRotation:S}=w;if(_){if(m.envMap.value=_,Es.copy(S),Es.x*=-1,Es.y*=-1,Es.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1)Es.y*=-1,Es.z*=-1;m.envMapRotation.value.setFromMatrix4(wy.makeRotationFromEuler(Es)),m.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio}if(p.lightMap)m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,n(p.lightMap,m.lightMapTransform);if(p.aoMap)m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,n(p.aoMap,m.aoMapTransform)}function o(m,p){if(m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map)m.map.value=p.map,n(p.map,m.mapTransform)}function a(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,w,_){if(m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*w,m.scale.value=_*0.5,p.map)m.map.value=p.map,n(p.map,m.uvTransform);if(p.alphaMap)m.alphaMap.value=p.alphaMap,n(p.alphaMap,m.alphaMapTransform);if(p.alphaTest>0)m.alphaTest.value=p.alphaTest}function c(m,p){if(m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map)m.map.value=p.map,n(p.map,m.mapTransform);if(p.alphaMap)m.alphaMap.value=p.alphaMap,n(p.alphaMap,m.alphaMapTransform);if(p.alphaTest>0)m.alphaTest.value=p.alphaTest}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,0.0001)}function u(m,p){if(p.gradientMap)m.gradientMap.value=p.gradientMap}function d(m,p){if(m.metalness.value=p.metalness,p.metalnessMap)m.metalnessMap.value=p.metalnessMap,n(p.metalnessMap,m.metalnessMapTransform);if(m.roughness.value=p.roughness,p.roughnessMap)m.roughnessMap.value=p.roughnessMap,n(p.roughnessMap,m.roughnessMapTransform);if(p.envMap)m.envMapIntensity.value=p.envMapIntensity}function f(m,p,w){if(m.ior.value=p.ior,p.sheen>0){if(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap)m.sheenColorMap.value=p.sheenColorMap,n(p.sheenColorMap,m.sheenColorMapTransform);if(p.sheenRoughnessMap)m.sheenRoughnessMap.value=p.sheenRoughnessMap,n(p.sheenRoughnessMap,m.sheenRoughnessMapTransform)}if(p.clearcoat>0){if(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap)m.clearcoatMap.value=p.clearcoatMap,n(p.clearcoatMap,m.clearcoatMapTransform);if(p.clearcoatRoughnessMap)m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,n(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform);if(p.clearcoatNormalMap){if(m.clearcoatNormalMap.value=p.clearcoatNormalMap,n(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===dn)m.clearcoatNormalScale.value.negate()}}if(p.dispersion>0)m.dispersion.value=p.dispersion;if(p.iridescence>0){if(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap)m.iridescenceMap.value=p.iridescenceMap,n(p.iridescenceMap,m.iridescenceMapTransform);if(p.iridescenceThicknessMap)m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,n(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform)}if(p.transmission>0){if(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=w.texture,m.transmissionSamplerSize.value.set(w.width,w.height),p.transmissionMap)m.transmissionMap.value=p.transmissionMap,n(p.transmissionMap,m.transmissionMapTransform);if(m.thickness.value=p.thickness,p.thicknessMap)m.thicknessMap.value=p.thicknessMap,n(p.thicknessMap,m.thicknessMapTransform);m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)}if(p.anisotropy>0){if(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap)m.anisotropyMap.value=p.anisotropyMap,n(p.anisotropyMap,m.anisotropyMapTransform)}if(m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap)m.specularColorMap.value=p.specularColorMap,n(p.specularColorMap,m.specularColorMapTransform);if(p.specularIntensityMap)m.specularIntensityMap.value=p.specularIntensityMap,n(p.specularIntensityMap,m.specularIntensityMapTransform)}function g(m,p){if(p.matcap)m.matcap.value=p.matcap}function v(m,p){let w=e.get(p).light;m.referencePosition.value.setFromMatrixPosition(w.matrixWorld),m.nearDistance.value=w.shadow.camera.near,m.farDistance.value=w.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function Ey(t,e,n,i){let s={},r={},o=[],a=t.getParameter(t.MAX_UNIFORM_BUFFER_BINDINGS);function l(w,_){let S=_.program;i.uniformBlockBinding(w,S)}function c(w,_){let S=s[w.id];if(S===void 0)g(w),S=h(w),s[w.id]=S,w.addEventListener("dispose",m);let R=_.program;i.updateUBOMapping(w,R);let T=e.render.frame;if(r[w.id]!==T)d(w),r[w.id]=T}function h(w){let _=u();w.__bindingPointIndex=_;let S=t.createBuffer(),{__size:R,usage:T}=w;return t.bindBuffer(t.UNIFORM_BUFFER,S),t.bufferData(t.UNIFORM_BUFFER,R,T),t.bindBuffer(t.UNIFORM_BUFFER,null),t.bindBufferBase(t.UNIFORM_BUFFER,_,S),S}function u(){for(let w=0;w<a;w++)if(o.indexOf(w)===-1)return o.push(w),w;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(w){let _=s[w.id],{uniforms:S,__cache:R}=w;t.bindBuffer(t.UNIFORM_BUFFER,_);for(let T=0,E=S.length;T<E;T++){let L=Array.isArray(S[T])?S[T]:[S[T]];for(let b=0,M=L.length;b<M;b++){let C=L[b];if(f(C,T,b,R)===!0){let B=C.__offset,H=Array.isArray(C.value)?C.value:[C.value],z=0;for(let Z=0;Z<H.length;Z++){let W=H[Z],j=v(W);if(typeof W==="number"||typeof W==="boolean")C.__data[0]=W,t.bufferSubData(t.UNIFORM_BUFFER,B+z,C.__data);else if(W.isMatrix3)C.__data[0]=W.elements[0],C.__data[1]=W.elements[1],C.__data[2]=W.elements[2],C.__data[3]=0,C.__data[4]=W.elements[3],C.__data[5]=W.elements[4],C.__data[6]=W.elements[5],C.__data[7]=0,C.__data[8]=W.elements[6],C.__data[9]=W.elements[7],C.__data[10]=W.elements[8],C.__data[11]=0;else W.toArray(C.__data,z),z+=j.storage/Float32Array.BYTES_PER_ELEMENT}t.bufferSubData(t.UNIFORM_BUFFER,B,C.__data)}}}t.bindBuffer(t.UNIFORM_BUFFER,null)}function f(w,_,S,R){let T=w.value,E=_+"_"+S;if(R[E]===void 0){if(typeof T==="number"||typeof T==="boolean")R[E]=T;else R[E]=T.clone();return!0}else{let L=R[E];if(typeof T==="number"||typeof T==="boolean"){if(L!==T)return R[E]=T,!0}else if(L.equals(T)===!1)return L.copy(T),!0}return!1}function g(w){let _=w.uniforms,S=0,R=16;for(let E=0,L=_.length;E<L;E++){let b=Array.isArray(_[E])?_[E]:[_[E]];for(let M=0,C=b.length;M<C;M++){let B=b[M],H=Array.isArray(B.value)?B.value:[B.value];for(let z=0,Z=H.length;z<Z;z++){let W=H[z],j=v(W),G=S%R,at=G%j.boundary,dt=G+at;if(S+=at,dt!==0&&R-dt<j.storage)S+=R-dt;B.__data=new Float32Array(j.storage/Float32Array.BYTES_PER_ELEMENT),B.__offset=S,S+=j.storage}}}let T=S%R;if(T>0)S+=R-T;return w.__size=S,w.__cache={},this}function v(w){let _={boundary:0,storage:0};if(typeof w==="number"||typeof w==="boolean")_.boundary=4,_.storage=4;else if(w.isVector2)_.boundary=8,_.storage=8;else if(w.isVector3||w.isColor)_.boundary=16,_.storage=12;else if(w.isVector4)_.boundary=16,_.storage=16;else if(w.isMatrix3)_.boundary=48,_.storage=48;else if(w.isMatrix4)_.boundary=64,_.storage=64;else if(w.isTexture)console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group.");else console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",w);return _}function m(w){let _=w.target;_.removeEventListener("dispose",m);let S=o.indexOf(_.__bindingPointIndex);o.splice(S,1),t.deleteBuffer(s[_.id]),delete s[_.id],delete r[_.id]}function p(){for(let w in s)t.deleteBuffer(s[w]);o=[],s={},r={}}return{bind:l,update:c,dispose:p}}class Ih{constructor(t={}){let{canvas:e=Sf(),context:n=null,depth:i=!0,stencil:s=!1,alpha:r=!1,antialias:o=!1,premultipliedAlpha:a=!0,preserveDrawingBuffer:l=!1,powerPreference:c="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:u=!1}=t;this.isWebGLRenderer=!0;let d;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=n.getContextAttributes().alpha}else d=r;let f=new Uint32Array(4),g=new Int32Array(4),v=null,m=null,p=[],w=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=yi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let _=this,S=!1;this._outputColorSpace=Ha;let R=0,T=0,E=null,L=-1,b=null,M=new ne,C=new ne,B=null,H=new Dt(0),z=0,{width:Z,height:W}=e,j=1,G=null,at=null,dt=new ne(0,0,Z,W),Nt=new ne(0,0,Z,W),Kt=!1,Le=new po,te=!1,q=!1,ot=new se,it=new D,Mt=new ne,kt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ot=!1;function He(){return E===null?j:1}let I=n;function ye(y,U){return e.getContext(y,U)}try{let y={alpha:!0,depth:i,stencil:s,antialias:o,premultipliedAlpha:a,preserveDrawingBuffer:l,powerPreference:c,failIfMajorPerformanceCaveat:h};if("setAttribute"in e)e.setAttribute("data-engine",`three.js r${Sd}`);if(e.addEventListener("webglcontextlost",lt,!1),e.addEventListener("webglcontextrestored",st,!1),e.addEventListener("webglcontextcreationerror",mt,!1),I===null){if(I=ye("webgl2",y),I===null)if(ye("webgl2"))throw Error("Error creating WebGL context with your selected attributes.");else throw Error("Error creating WebGL context.")}}catch(y){throw console.error("THREE.WebGLRenderer: "+y.message),y}let Ht,Ft,xt,be,Et,Ct,Ze,Ge,De,A,x,F,X,J,V,pt,nt,yt,Pt,et,ht,St,wt,ut;function Xt(){if(Ht=new W_(I),Ht.init(),St=new by(I,Ht),Ft=new k_(I,Ht,t,St),xt=new xy(I,Ht),Ft.reversedDepthBuffer&&u)xt.buffers.depth.setReversed(!0);be=new Y_(I),Et=new oy,Ct=new yy(I,Ht,xt,Et,Ft,St,be),Ze=new B_(_),Ge=new V_(_),De=new Qg(I),wt=new N_(I,De),A=new X_(I,De,be,wt),x=new Z_(I,A,De,be),Pt=new $_(I,Ft,Ct),pt=new O_(Et),F=new ry(_,Ze,Ge,Ht,Ft,wt,pt),X=new Ty(_,Et),J=new ly,V=new py(Ht),yt=new U_(_,Ze,Ge,xt,x,d,a),nt=new vy(_,x,Ft),ut=new Ey(I,be,Ft,xt),et=new F_(I,Ht,be),ht=new q_(I,Ht,be),be.programs=F.programs,_.capabilities=Ft,_.extensions=Ht,_.properties=Et,_.renderLists=J,_.shadowMap=nt,_.state=xt,_.info=be}Xt();let P=new up(_,I);this.xr=P,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){let y=Ht.get("WEBGL_lose_context");if(y)y.loseContext()},this.forceContextRestore=function(){let y=Ht.get("WEBGL_lose_context");if(y)y.restoreContext()},this.getPixelRatio=function(){return j},this.setPixelRatio=function(y){if(y===void 0)return;j=y,this.setSize(Z,W,!1)},this.getSize=function(y){return y.set(Z,W)},this.setSize=function(y,U,k=!0){if(P.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}if(Z=y,W=U,e.width=Math.floor(y*j),e.height=Math.floor(U*j),k===!0)e.style.width=y+"px",e.style.height=U+"px";this.setViewport(0,0,y,U)},this.getDrawingBufferSize=function(y){return y.set(Z*j,W*j).floor()},this.setDrawingBufferSize=function(y,U,k){Z=y,W=U,j=k,e.width=Math.floor(y*k),e.height=Math.floor(U*k),this.setViewport(0,0,y,U)},this.getCurrentViewport=function(y){return y.copy(M)},this.getViewport=function(y){return y.copy(dt)},this.setViewport=function(y,U,k,O){if(y.isVector4)dt.set(y.x,y.y,y.z,y.w);else dt.set(y,U,k,O);xt.viewport(M.copy(dt).multiplyScalar(j).round())},this.getScissor=function(y){return y.copy(Nt)},this.setScissor=function(y,U,k,O){if(y.isVector4)Nt.set(y.x,y.y,y.z,y.w);else Nt.set(y,U,k,O);xt.scissor(C.copy(Nt).multiplyScalar(j).round())},this.getScissorTest=function(){return Kt},this.setScissorTest=function(y){xt.setScissorTest(Kt=y)},this.setOpaqueSort=function(y){G=y},this.setTransparentSort=function(y){at=y},this.getClearColor=function(y){return y.copy(yt.getClearColor())},this.setClearColor=function(){yt.setClearColor(...arguments)},this.getClearAlpha=function(){return yt.getClearAlpha()},this.setClearAlpha=function(){yt.setClearAlpha(...arguments)},this.clear=function(y=!0,U=!0,k=!0){let O=0;if(y){let N=!1;if(E!==null){let Q=E.texture.format;N=Q===gc||Q===mc||Q===pc}if(N){let Q=E.texture.type,ct=Q===Gi||Q===mr||Q===oo||Q===gr||Q===dc||Q===fc,gt=yt.getClearColor(),ft=yt.getClearAlpha(),{r:It,g:Lt,b:At}=gt;if(ct)f[0]=It,f[1]=Lt,f[2]=At,f[3]=ft,I.clearBufferuiv(I.COLOR,0,f);else g[0]=It,g[1]=Lt,g[2]=At,g[3]=ft,I.clearBufferiv(I.COLOR,0,g)}else O|=I.COLOR_BUFFER_BIT}if(U)O|=I.DEPTH_BUFFER_BIT;if(k)O|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295);I.clear(O)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",lt,!1),e.removeEventListener("webglcontextrestored",st,!1),e.removeEventListener("webglcontextcreationerror",mt,!1),yt.dispose(),J.dispose(),V.dispose(),Et.dispose(),Ze.dispose(),Ge.dispose(),x.dispose(),wt.dispose(),ut.dispose(),F.dispose(),P.dispose(),P.removeEventListener("sessionstart",ti),P.removeEventListener("sessionend",ei),os.stop()};function lt(y){y.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),S=!0}function st(){console.log("THREE.WebGLRenderer: Context Restored."),S=!1;let y=be.autoReset,U=nt.enabled,k=nt.autoUpdate,O=nt.needsUpdate,N=nt.type;Xt(),be.autoReset=y,nt.enabled=U,nt.autoUpdate=k,nt.needsUpdate=O,nt.type=N}function mt(y){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",y.statusMessage)}function K(y){let U=y.target;U.removeEventListener("dispose",K),Y(U)}function Y(y){_t(y),Et.remove(y)}function _t(y){let U=Et.get(y).programs;if(U!==void 0){if(U.forEach(function(k){F.releaseProgram(k)}),y.isShaderMaterial)F.releaseShaderCache(y)}}this.renderBufferDirect=function(y,U,k,O,N,Q){if(U===null)U=kt;let ct=N.isMesh&&N.matrixWorld.determinant()<0,gt=Ym(y,U,k,O,N);xt.setMaterial(O,ct);let ft=k.index,It=1;if(O.wireframe===!0){if(ft=A.getWireframeAttribute(k),ft===void 0)return;It=2}let Lt=k.drawRange,At=k.attributes.position,$t=Lt.start*It,le=(Lt.start+Lt.count)*It;if(Q!==null)$t=Math.max($t,Q.start*It),le=Math.min(le,(Q.start+Q.count)*It);if(ft!==null)$t=Math.max($t,0),le=Math.min(le,ft.count);else if(At!==void 0&&At!==null)$t=Math.max($t,0),le=Math.min(le,At.count);let Ce=le-$t;if(Ce<0||Ce===1/0)return;wt.setup(N,O,gt,k,ft);let _e,de=et;if(ft!==null)_e=De.get(ft),de=ht,de.setIndex(_e);if(N.isMesh)if(O.wireframe===!0)xt.setLineWidth(O.wireframeLinewidth*He()),de.setMode(I.LINES);else de.setMode(I.TRIANGLES);else if(N.isLine){let Rt=O.linewidth;if(Rt===void 0)Rt=1;if(xt.setLineWidth(Rt*He()),N.isLineSegments)de.setMode(I.LINES);else if(N.isLineLoop)de.setMode(I.LINE_LOOP);else de.setMode(I.LINE_STRIP)}else if(N.isPoints)de.setMode(I.POINTS);else if(N.isSprite)de.setMode(I.TRIANGLES);if(N.isBatchedMesh)if(N._multiDrawInstances!==null)cr("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),de.renderMultiDrawInstances(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount,N._multiDrawInstances);else if(!Ht.get("WEBGL_multi_draw")){let{_multiDrawStarts:Rt,_multiDrawCounts:Ee,_multiDrawCount:ee}=N,En=ft?De.get(ft).bytesPerElement:1,Os=Et.get(O).currentProgram.getUniforms();for(let An=0;An<ee;An++)Os.setValue(I,"_gl_DrawID",An),de.render(Rt[An]/En,Ee[An])}else de.renderMultiDraw(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount);else if(N.isInstancedMesh)de.renderInstances($t,Ce,N.count);else if(k.isInstancedBufferGeometry){let Rt=k._maxInstanceCount!==void 0?k._maxInstanceCount:1/0,Ee=Math.min(k.instanceCount,Rt);de.renderInstances($t,Ce,Ee)}else de.render($t,Ce)};function Bt(y,U,k){if(y.transparent===!0&&y.side===zn&&y.forceSinglePass===!1)y.side=dn,y.needsUpdate=!0,Zo(y,U,k),y.side=hr,y.needsUpdate=!0,Zo(y,U,k),y.side=zn;else Zo(y,U,k)}this.compile=function(y,U,k=null){if(k===null)k=y;if(m=V.get(k),m.init(U),w.push(m),k.traverseVisible(function(N){if(N.isLight&&N.layers.test(U.layers)){if(m.pushLight(N),N.castShadow)m.pushShadow(N)}}),y!==k)y.traverseVisible(function(N){if(N.isLight&&N.layers.test(U.layers)){if(m.pushLight(N),N.castShadow)m.pushShadow(N)}});m.setupLights();let O=new Set;return y.traverse(function(N){if(!(N.isMesh||N.isPoints||N.isLine||N.isSprite))return;let Q=N.material;if(Q)if(Array.isArray(Q))for(let ct=0;ct<Q.length;ct++){let gt=Q[ct];Bt(gt,k,N),O.add(gt)}else Bt(Q,k,N),O.add(Q)}),m=w.pop(),O},this.compileAsync=function(y,U,k=null){let O=this.compile(y,U,k);return new Promise((N)=>{function Q(){if(O.forEach(function(ct){if(Et.get(ct).currentProgram.isReady())O.delete(ct)}),O.size===0){N(y);return}setTimeout(Q,10)}if(Ht.get("KHR_parallel_shader_compile")!==null)Q();else setTimeout(Q,10)})};let ue=null;function ae(y){if(ue)ue(y)}function ti(){os.stop()}function ei(){os.start()}let os=new tp;if(os.setAnimationLoop(ae),typeof self<"u")os.setContext(self);this.setAnimationLoop=function(y){ue=y,P.setAnimationLoop(y),y===null?os.stop():os.start()},P.addEventListener("sessionstart",ti),P.addEventListener("sessionend",ei),this.render=function(y,U){if(U!==void 0&&U.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(S===!0)return;if(y.matrixWorldAutoUpdate===!0)y.updateMatrixWorld();if(U.parent===null&&U.matrixWorldAutoUpdate===!0)U.updateMatrixWorld();if(P.enabled===!0&&P.isPresenting===!0){if(P.cameraAutoUpdate===!0)P.updateCamera(U);U=P.getCamera()}if(y.isScene===!0)y.onBeforeRender(_,y,U,E);if(m=V.get(y,w.length),m.init(U),w.push(m),ot.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),Le.setFromProjectionMatrix(ot,Zc,U.reversedDepth),q=this.localClippingEnabled,te=pt.init(this.clippingPlanes,q),v=J.get(y,p.length),v.init(),p.push(v),P.enabled===!0&&P.isPresenting===!0){let Q=_.xr.getDepthSensingMesh();if(Q!==null)Il(Q,U,-1/0,_.sortObjects)}if(Il(y,U,0,_.sortObjects),v.finish(),_.sortObjects===!0)v.sort(G,at);if(Ot=P.enabled===!1||P.isPresenting===!1||P.hasDepthSensing()===!1,Ot)yt.addToRenderList(v,y);if(this.info.render.frame++,te===!0)pt.beginShadows();let k=m.state.shadowsArray;if(nt.render(k,y,U),te===!0)pt.endShadows();if(this.info.autoReset===!0)this.info.reset();let O=v.opaque,N=v.transmissive;if(m.setupLights(),U.isArrayCamera){let Q=U.cameras;if(N.length>0)for(let ct=0,gt=Q.length;ct<gt;ct++){let ft=Q[ct];zu(O,N,y,ft)}if(Ot)yt.render(y);for(let ct=0,gt=Q.length;ct<gt;ct++){let ft=Q[ct];Bu(v,y,ft,ft.viewport)}}else{if(N.length>0)zu(O,N,y,U);if(Ot)yt.render(y);Bu(v,y,U)}if(E!==null&&T===0)Ct.updateMultisampleRenderTarget(E),Ct.updateRenderTargetMipmap(E);if(y.isScene===!0)y.onAfterRender(_,y,U);if(wt.resetDefaultState(),L=-1,b=null,w.pop(),w.length>0){if(m=w[w.length-1],te===!0)pt.setGlobalState(_.clippingPlanes,m.state.camera)}else m=null;if(p.pop(),p.length>0)v=p[p.length-1];else v=null};function Il(y,U,k,O){if(y.visible===!1)return;if(y.layers.test(U.layers)){if(y.isGroup)k=y.renderOrder;else if(y.isLOD){if(y.autoUpdate===!0)y.update(U)}else if(y.isLight){if(m.pushLight(y),y.castShadow)m.pushShadow(y)}else if(y.isSprite){if(!y.frustumCulled||Le.intersectsSprite(y)){if(O)Mt.setFromMatrixPosition(y.matrixWorld).applyMatrix4(ot);let ct=x.update(y),gt=y.material;if(gt.visible)v.push(y,ct,gt,k,Mt.z,null)}}else if(y.isMesh||y.isLine||y.isPoints){if(!y.frustumCulled||Le.intersectsObject(y)){let ct=x.update(y),gt=y.material;if(O){if(y.boundingSphere!==void 0){if(y.boundingSphere===null)y.computeBoundingSphere();Mt.copy(y.boundingSphere.center)}else{if(ct.boundingSphere===null)ct.computeBoundingSphere();Mt.copy(ct.boundingSphere.center)}Mt.applyMatrix4(y.matrixWorld).applyMatrix4(ot)}if(Array.isArray(gt)){let ft=ct.groups;for(let It=0,Lt=ft.length;It<Lt;It++){let At=ft[It],$t=gt[At.materialIndex];if($t&&$t.visible)v.push(y,ct,$t,k,Mt.z,At)}}else if(gt.visible)v.push(y,ct,gt,k,Mt.z,null)}}}let Q=y.children;for(let ct=0,gt=Q.length;ct<gt;ct++)Il(Q[ct],U,k,O)}function Bu(y,U,k,O){let{opaque:N,transmissive:Q,transparent:ct}=y;if(m.setupLightsView(k),te===!0)pt.setGlobalState(_.clippingPlanes,k);if(O)xt.viewport(M.copy(O));if(N.length>0)$o(N,U,k);if(Q.length>0)$o(Q,U,k);if(ct.length>0)$o(ct,U,k);xt.buffers.depth.setTest(!0),xt.buffers.depth.setMask(!0),xt.buffers.color.setMask(!0),xt.setPolygonOffset(!1)}function zu(y,U,k,O){if((k.isScene===!0?k.overrideMaterial:null)!==null)return;if(m.state.transmissionRenderTarget[O.id]===void 0)m.state.transmissionRenderTarget[O.id]=new Mi(1,1,{generateMipmaps:!0,type:Ht.has("EXT_color_buffer_half_float")||Ht.has("EXT_color_buffer_float")?ao:Gi,minFilter:pr,samples:4,stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:jt.workingColorSpace});let Q=m.state.transmissionRenderTarget[O.id],ct=O.viewport||M;Q.setSize(ct.z*_.transmissionResolutionScale,ct.w*_.transmissionResolutionScale);let gt=_.getRenderTarget(),ft=_.getActiveCubeFace(),It=_.getActiveMipmapLevel();if(_.setRenderTarget(Q),_.getClearColor(H),z=_.getClearAlpha(),z<1)_.setClearColor(16777215,0.5);if(_.clear(),Ot)yt.render(k);let Lt=_.toneMapping;_.toneMapping=yi;let At=O.viewport;if(O.viewport!==void 0)O.viewport=void 0;if(m.setupLightsView(O),te===!0)pt.setGlobalState(_.clippingPlanes,O);if($o(y,k,O),Ct.updateMultisampleRenderTarget(Q),Ct.updateRenderTargetMipmap(Q),Ht.has("WEBGL_multisampled_render_to_texture")===!1){let $t=!1;for(let le=0,Ce=U.length;le<Ce;le++){let _e=U[le],{object:de,geometry:Rt,material:Ee,group:ee}=_e;if(Ee.side===zn&&de.layers.test(O.layers)){let En=Ee.side;Ee.side=dn,Ee.needsUpdate=!0,Hu(de,k,O,Rt,Ee,ee),Ee.side=En,Ee.needsUpdate=!0,$t=!0}}if($t===!0)Ct.updateMultisampleRenderTarget(Q),Ct.updateRenderTargetMipmap(Q)}if(_.setRenderTarget(gt,ft,It),_.setClearColor(H,z),At!==void 0)O.viewport=At;_.toneMapping=Lt}function $o(y,U,k){let O=U.isScene===!0?U.overrideMaterial:null;for(let N=0,Q=y.length;N<Q;N++){let ct=y[N],{object:gt,geometry:ft,group:It,material:Lt}=ct;if(Lt.allowOverride===!0&&O!==null)Lt=O;if(gt.layers.test(k.layers))Hu(gt,U,k,ft,Lt,It)}}function Hu(y,U,k,O,N,Q){if(y.onBeforeRender(_,U,k,O,N,Q),y.modelViewMatrix.multiplyMatrices(k.matrixWorldInverse,y.matrixWorld),y.normalMatrix.getNormalMatrix(y.modelViewMatrix),N.onBeforeRender(_,U,k,O,y,Q),N.transparent===!0&&N.side===zn&&N.forceSinglePass===!1)N.side=dn,N.needsUpdate=!0,_.renderBufferDirect(k,U,O,N,y,Q),N.side=hr,N.needsUpdate=!0,_.renderBufferDirect(k,U,O,N,y,Q),N.side=zn;else _.renderBufferDirect(k,U,O,N,y,Q);y.onAfterRender(_,U,k,O,N,Q)}function Zo(y,U,k){if(U.isScene!==!0)U=kt;let O=Et.get(y),N=m.state.lights,Q=m.state.shadowsArray,ct=N.state.version,gt=F.getParameters(y,N.state,Q,U,k),ft=F.getProgramCacheKey(gt),It=O.programs;if(O.environment=y.isMeshStandardMaterial?U.environment:null,O.fog=U.fog,O.envMap=(y.isMeshStandardMaterial?Ge:Ze).get(y.envMap||O.environment),O.envMapRotation=O.environment!==null&&y.envMap===null?U.environmentRotation:y.envMapRotation,It===void 0)y.addEventListener("dispose",K),It=new Map,O.programs=It;let Lt=It.get(ft);if(Lt!==void 0){if(O.currentProgram===Lt&&O.lightsStateVersion===ct)return Vu(y,gt),Lt}else gt.uniforms=F.getUniforms(y),y.onBeforeCompile(gt,_),Lt=F.acquireProgram(gt,ft),It.set(ft,Lt),O.uniforms=gt.uniforms;let At=O.uniforms;if(!y.isShaderMaterial&&!y.isRawShaderMaterial||y.clipping===!0)At.clippingPlanes=pt.uniform;if(Vu(y,gt),O.needsLights=Zm(y),O.lightsStateVersion=ct,O.needsLights)At.ambientLightColor.value=N.state.ambient,At.lightProbe.value=N.state.probe,At.directionalLights.value=N.state.directional,At.directionalLightShadows.value=N.state.directionalShadow,At.spotLights.value=N.state.spot,At.spotLightShadows.value=N.state.spotShadow,At.rectAreaLights.value=N.state.rectArea,At.ltc_1.value=N.state.rectAreaLTC1,At.ltc_2.value=N.state.rectAreaLTC2,At.pointLights.value=N.state.point,At.pointLightShadows.value=N.state.pointShadow,At.hemisphereLights.value=N.state.hemi,At.directionalShadowMap.value=N.state.directionalShadowMap,At.directionalShadowMatrix.value=N.state.directionalShadowMatrix,At.spotShadowMap.value=N.state.spotShadowMap,At.spotLightMatrix.value=N.state.spotLightMatrix,At.spotLightMap.value=N.state.spotLightMap,At.pointShadowMap.value=N.state.pointShadowMap,At.pointShadowMatrix.value=N.state.pointShadowMatrix;return O.currentProgram=Lt,O.uniformsList=null,Lt}function Gu(y){if(y.uniformsList===null){let U=y.currentProgram.getUniforms();y.uniformsList=To.seqWithValue(U.seq,y.uniforms)}return y.uniformsList}function Vu(y,U){let k=Et.get(y);k.outputColorSpace=U.outputColorSpace,k.batching=U.batching,k.batchingColor=U.batchingColor,k.instancing=U.instancing,k.instancingColor=U.instancingColor,k.instancingMorph=U.instancingMorph,k.skinning=U.skinning,k.morphTargets=U.morphTargets,k.morphNormals=U.morphNormals,k.morphColors=U.morphColors,k.morphTargetsCount=U.morphTargetsCount,k.numClippingPlanes=U.numClippingPlanes,k.numIntersection=U.numClipIntersection,k.vertexAlphas=U.vertexAlphas,k.vertexTangents=U.vertexTangents,k.toneMapping=U.toneMapping}function Ym(y,U,k,O,N){if(U.isScene!==!0)U=kt;Ct.resetTextureUnits();let Q=U.fog,ct=O.isMeshStandardMaterial?U.environment:null,gt=E===null?_.outputColorSpace:E.isXRRenderTarget===!0?E.texture.colorSpace:ho,ft=(O.isMeshStandardMaterial?Ge:Ze).get(O.envMap||ct),It=O.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,Lt=!!k.attributes.tangent&&(!!O.normalMap||O.anisotropy>0),At=!!k.morphAttributes.position,$t=!!k.morphAttributes.normal,le=!!k.morphAttributes.color,Ce=yi;if(O.toneMapped){if(E===null||E.isXRRenderTarget===!0)Ce=_.toneMapping}let _e=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,de=_e!==void 0?_e.length:0,Rt=Et.get(O),Ee=m.state.lights;if(te===!0){if(q===!0||y!==b){let hn=y===b&&O.id===L;pt.setState(O,y,hn)}}let ee=!1;if(O.version===Rt.__version){if(Rt.needsLights&&Rt.lightsStateVersion!==Ee.state.version)ee=!0;else if(Rt.outputColorSpace!==gt)ee=!0;else if(N.isBatchedMesh&&Rt.batching===!1)ee=!0;else if(!N.isBatchedMesh&&Rt.batching===!0)ee=!0;else if(N.isBatchedMesh&&Rt.batchingColor===!0&&N.colorTexture===null)ee=!0;else if(N.isBatchedMesh&&Rt.batchingColor===!1&&N.colorTexture!==null)ee=!0;else if(N.isInstancedMesh&&Rt.instancing===!1)ee=!0;else if(!N.isInstancedMesh&&Rt.instancing===!0)ee=!0;else if(N.isSkinnedMesh&&Rt.skinning===!1)ee=!0;else if(!N.isSkinnedMesh&&Rt.skinning===!0)ee=!0;else if(N.isInstancedMesh&&Rt.instancingColor===!0&&N.instanceColor===null)ee=!0;else if(N.isInstancedMesh&&Rt.instancingColor===!1&&N.instanceColor!==null)ee=!0;else if(N.isInstancedMesh&&Rt.instancingMorph===!0&&N.morphTexture===null)ee=!0;else if(N.isInstancedMesh&&Rt.instancingMorph===!1&&N.morphTexture!==null)ee=!0;else if(Rt.envMap!==ft)ee=!0;else if(O.fog===!0&&Rt.fog!==Q)ee=!0;else if(Rt.numClippingPlanes!==void 0&&(Rt.numClippingPlanes!==pt.numPlanes||Rt.numIntersection!==pt.numIntersection))ee=!0;else if(Rt.vertexAlphas!==It)ee=!0;else if(Rt.vertexTangents!==Lt)ee=!0;else if(Rt.morphTargets!==At)ee=!0;else if(Rt.morphNormals!==$t)ee=!0;else if(Rt.morphColors!==le)ee=!0;else if(Rt.toneMapping!==Ce)ee=!0;else if(Rt.morphTargetsCount!==de)ee=!0}else ee=!0,Rt.__version=O.version;let En=Rt.currentProgram;if(ee===!0)En=Zo(O,U,N);let Os=!1,An=!1,zr=!1,Ae=En.getUniforms(),Fn=Rt.uniforms;if(xt.useProgram(En.program))Os=!0,An=!0,zr=!0;if(O.id!==L)L=O.id,An=!0;if(Os||b!==y){if(xt.buffers.depth.getReversed()&&y.reversedDepth!==!0)y._reversedDepth=!0,y.updateProjectionMatrix();Ae.setValue(I,"projectionMatrix",y.projectionMatrix),Ae.setValue(I,"viewMatrix",y.matrixWorldInverse);let _n=Ae.map.cameraPosition;if(_n!==void 0)_n.setValue(I,it.setFromMatrixPosition(y.matrixWorld));if(Ft.logarithmicDepthBuffer)Ae.setValue(I,"logDepthBufFC",2/(Math.log(y.far+1)/Math.LN2));if(O.isMeshPhongMaterial||O.isMeshToonMaterial||O.isMeshLambertMaterial||O.isMeshBasicMaterial||O.isMeshStandardMaterial||O.isShaderMaterial)Ae.setValue(I,"isOrthographic",y.isOrthographicCamera===!0);if(b!==y)b=y,An=!0,zr=!0}if(N.isSkinnedMesh){Ae.setOptional(I,N,"bindMatrix"),Ae.setOptional(I,N,"bindMatrixInverse");let hn=N.skeleton;if(hn){if(hn.boneTexture===null)hn.computeBoneTexture();Ae.setValue(I,"boneTexture",hn.boneTexture,Ct)}}if(N.isBatchedMesh){if(Ae.setOptional(I,N,"batchingTexture"),Ae.setValue(I,"batchingTexture",N._matricesTexture,Ct),Ae.setOptional(I,N,"batchingIdTexture"),Ae.setValue(I,"batchingIdTexture",N._indirectTexture,Ct),Ae.setOptional(I,N,"batchingColorTexture"),N._colorsTexture!==null)Ae.setValue(I,"batchingColorTexture",N._colorsTexture,Ct)}let kn=k.morphAttributes;if(kn.position!==void 0||kn.normal!==void 0||kn.color!==void 0)Pt.update(N,k,En);if(An||Rt.receiveShadow!==N.receiveShadow)Rt.receiveShadow=N.receiveShadow,Ae.setValue(I,"receiveShadow",N.receiveShadow);if(O.isMeshGouraudMaterial&&O.envMap!==null)Fn.envMap.value=ft,Fn.flipEnvMap.value=ft.isCubeTexture&&ft.isRenderTargetTexture===!1?-1:1;if(O.isMeshStandardMaterial&&O.envMap===null&&U.environment!==null)Fn.envMapIntensity.value=U.environmentIntensity;if(An){if(Ae.setValue(I,"toneMappingExposure",_.toneMappingExposure),Rt.needsLights)$m(Fn,zr);if(Q&&O.fog===!0)X.refreshFogUniforms(Fn,Q);X.refreshMaterialUniforms(Fn,O,j,W,m.state.transmissionRenderTarget[y.id]),To.upload(I,Gu(Rt),Fn,Ct)}if(O.isShaderMaterial&&O.uniformsNeedUpdate===!0)To.upload(I,Gu(Rt),Fn,Ct),O.uniformsNeedUpdate=!1;if(O.isSpriteMaterial)Ae.setValue(I,"center",N.center);if(Ae.setValue(I,"modelViewMatrix",N.modelViewMatrix),Ae.setValue(I,"normalMatrix",N.normalMatrix),Ae.setValue(I,"modelMatrix",N.matrixWorld),O.isShaderMaterial||O.isRawShaderMaterial){let hn=O.uniformsGroups;for(let _n=0,Pl=hn.length;_n<Pl;_n++){let as=hn[_n];ut.update(as,En),ut.bind(as,En)}}return En}function $m(y,U){y.ambientLightColor.needsUpdate=U,y.lightProbe.needsUpdate=U,y.directionalLights.needsUpdate=U,y.directionalLightShadows.needsUpdate=U,y.pointLights.needsUpdate=U,y.pointLightShadows.needsUpdate=U,y.spotLights.needsUpdate=U,y.spotLightShadows.needsUpdate=U,y.rectAreaLights.needsUpdate=U,y.hemisphereLights.needsUpdate=U}function Zm(y){return y.isMeshLambertMaterial||y.isMeshToonMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isShadowMaterial||y.isShaderMaterial&&y.lights===!0}this.getActiveCubeFace=function(){return R},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return E},this.setRenderTargetTextures=function(y,U,k){let O=Et.get(y);if(O.__autoAllocateDepthBuffer=y.resolveDepthBuffer===!1,O.__autoAllocateDepthBuffer===!1)O.__useRenderToTexture=!1;Et.get(y.texture).__webglTexture=U,Et.get(y.depthTexture).__webglTexture=O.__autoAllocateDepthBuffer?void 0:k,O.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(y,U){let k=Et.get(y);k.__webglFramebuffer=U,k.__useDefaultFramebuffer=U===void 0};let Jm=I.createFramebuffer();this.setRenderTarget=function(y,U=0,k=0){E=y,R=U,T=k;let O=!0,N=null,Q=!1,ct=!1;if(y){let ft=Et.get(y);if(ft.__useDefaultFramebuffer!==void 0)xt.bindFramebuffer(I.FRAMEBUFFER,null),O=!1;else if(ft.__webglFramebuffer===void 0)Ct.setupRenderTarget(y);else if(ft.__hasExternalTextures)Ct.rebindTextures(y,Et.get(y.texture).__webglTexture,Et.get(y.depthTexture).__webglTexture);else if(y.depthBuffer){let At=y.depthTexture;if(ft.__boundDepthTexture!==At){if(At!==null&&Et.has(At)&&(y.width!==At.image.width||y.height!==At.image.height))throw Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Ct.setupDepthRenderbuffer(y)}}let It=y.texture;if(It.isData3DTexture||It.isDataArrayTexture||It.isCompressedArrayTexture)ct=!0;let Lt=Et.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget){if(Array.isArray(Lt[U]))N=Lt[U][k];else N=Lt[U];Q=!0}else if(y.samples>0&&Ct.useMultisampledRTT(y)===!1)N=Et.get(y).__webglMultisampledFramebuffer;else if(Array.isArray(Lt))N=Lt[k];else N=Lt;M.copy(y.viewport),C.copy(y.scissor),B=y.scissorTest}else M.copy(dt).multiplyScalar(j).floor(),C.copy(Nt).multiplyScalar(j).floor(),B=Kt;if(k!==0)N=Jm;if(xt.bindFramebuffer(I.FRAMEBUFFER,N)&&O)xt.drawBuffers(y,N);if(xt.viewport(M),xt.scissor(C),xt.setScissorTest(B),Q){let ft=Et.get(y.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+U,ft.__webglTexture,k)}else if(ct){let ft=U;for(let It=0;It<y.textures.length;It++){let Lt=Et.get(y.textures[It]);I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0+It,Lt.__webglTexture,k,ft)}}else if(y!==null&&k!==0){let ft=Et.get(y.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,ft.__webglTexture,k)}L=-1},this.readRenderTargetPixels=function(y,U,k,O,N,Q,ct,gt=0){if(!(y&&y.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ft=Et.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&ct!==void 0)ft=ft[ct];if(ft){xt.bindFramebuffer(I.FRAMEBUFFER,ft);try{let It=y.textures[gt],{format:Lt,type:At}=It;if(!Ft.textureFormatReadable(Lt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Ft.textureTypeReadable(At)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}if(U>=0&&U<=y.width-O&&(k>=0&&k<=y.height-N)){if(y.textures.length>1)I.readBuffer(I.COLOR_ATTACHMENT0+gt);I.readPixels(U,k,O,N,St.convert(Lt),St.convert(At),Q)}}finally{let It=E!==null?Et.get(E).__webglFramebuffer:null;xt.bindFramebuffer(I.FRAMEBUFFER,It)}}},this.readRenderTargetPixelsAsync=async function(y,U,k,O,N,Q,ct,gt=0){if(!(y&&y.isWebGLRenderTarget))throw Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ft=Et.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&ct!==void 0)ft=ft[ct];if(ft)if(U>=0&&U<=y.width-O&&(k>=0&&k<=y.height-N)){xt.bindFramebuffer(I.FRAMEBUFFER,ft);let It=y.textures[gt],{format:Lt,type:At}=It;if(!Ft.textureFormatReadable(Lt))throw Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Ft.textureTypeReadable(At))throw Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let $t=I.createBuffer();if(I.bindBuffer(I.PIXEL_PACK_BUFFER,$t),I.bufferData(I.PIXEL_PACK_BUFFER,Q.byteLength,I.STREAM_READ),y.textures.length>1)I.readBuffer(I.COLOR_ATTACHMENT0+gt);I.readPixels(U,k,O,N,St.convert(Lt),St.convert(At),0);let le=E!==null?Et.get(E).__webglFramebuffer:null;xt.bindFramebuffer(I.FRAMEBUFFER,le);let Ce=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await wf(I,Ce,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,$t),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,Q),I.deleteBuffer($t),I.deleteSync(Ce),Q}else throw Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(y,U=null,k=0){let O=Math.pow(2,-k),N=Math.floor(y.image.width*O),Q=Math.floor(y.image.height*O),ct=U!==null?U.x:0,gt=U!==null?U.y:0;Ct.setTexture2D(y,0),I.copyTexSubImage2D(I.TEXTURE_2D,k,0,0,ct,gt,N,Q),xt.unbindTexture()};let Km=I.createFramebuffer(),jm=I.createFramebuffer();if(this.copyTextureToTexture=function(y,U,k=null,O=null,N=0,Q=null){if(Q===null)if(N!==0)cr("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),Q=N,N=0;else Q=0;let ct,gt,ft,It,Lt,At,$t,le,Ce,_e=y.isCompressedTexture?y.mipmaps[Q]:y.image;if(k!==null)ct=k.max.x-k.min.x,gt=k.max.y-k.min.y,ft=k.isBox3?k.max.z-k.min.z:1,It=k.min.x,Lt=k.min.y,At=k.isBox3?k.min.z:0;else{let kn=Math.pow(2,-N);if(ct=Math.floor(_e.width*kn),gt=Math.floor(_e.height*kn),y.isDataArrayTexture)ft=_e.depth;else if(y.isData3DTexture)ft=Math.floor(_e.depth*kn);else ft=1;It=0,Lt=0,At=0}if(O!==null)$t=O.x,le=O.y,Ce=O.z;else $t=0,le=0,Ce=0;let de=St.convert(U.format),Rt=St.convert(U.type),Ee;if(U.isData3DTexture)Ct.setTexture3D(U,0),Ee=I.TEXTURE_3D;else if(U.isDataArrayTexture||U.isCompressedArrayTexture)Ct.setTexture2DArray(U,0),Ee=I.TEXTURE_2D_ARRAY;else Ct.setTexture2D(U,0),Ee=I.TEXTURE_2D;I.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,U.flipY),I.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),I.pixelStorei(I.UNPACK_ALIGNMENT,U.unpackAlignment);let ee=I.getParameter(I.UNPACK_ROW_LENGTH),En=I.getParameter(I.UNPACK_IMAGE_HEIGHT),Os=I.getParameter(I.UNPACK_SKIP_PIXELS),An=I.getParameter(I.UNPACK_SKIP_ROWS),zr=I.getParameter(I.UNPACK_SKIP_IMAGES);I.pixelStorei(I.UNPACK_ROW_LENGTH,_e.width),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,_e.height),I.pixelStorei(I.UNPACK_SKIP_PIXELS,It),I.pixelStorei(I.UNPACK_SKIP_ROWS,Lt),I.pixelStorei(I.UNPACK_SKIP_IMAGES,At);let Ae=y.isDataArrayTexture||y.isData3DTexture,Fn=U.isDataArrayTexture||U.isData3DTexture;if(y.isDepthTexture){let kn=Et.get(y),hn=Et.get(U),_n=Et.get(kn.__renderTarget),Pl=Et.get(hn.__renderTarget);xt.bindFramebuffer(I.READ_FRAMEBUFFER,_n.__webglFramebuffer),xt.bindFramebuffer(I.DRAW_FRAMEBUFFER,Pl.__webglFramebuffer);for(let as=0;as<ft;as++){if(Ae)I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Et.get(y).__webglTexture,N,At+as),I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Et.get(U).__webglTexture,Q,Ce+as);I.blitFramebuffer(It,Lt,ct,gt,$t,le,ct,gt,I.DEPTH_BUFFER_BIT,I.NEAREST)}xt.bindFramebuffer(I.READ_FRAMEBUFFER,null),xt.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else if(N!==0||y.isRenderTargetTexture||Et.has(y)){let kn=Et.get(y),hn=Et.get(U);xt.bindFramebuffer(I.READ_FRAMEBUFFER,Km),xt.bindFramebuffer(I.DRAW_FRAMEBUFFER,jm);for(let _n=0;_n<ft;_n++){if(Ae)I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,kn.__webglTexture,N,At+_n);else I.framebufferTexture2D(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,kn.__webglTexture,N);if(Fn)I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,hn.__webglTexture,Q,Ce+_n);else I.framebufferTexture2D(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,hn.__webglTexture,Q);if(N!==0)I.blitFramebuffer(It,Lt,ct,gt,$t,le,ct,gt,I.COLOR_BUFFER_BIT,I.NEAREST);else if(Fn)I.copyTexSubImage3D(Ee,Q,$t,le,Ce+_n,It,Lt,ct,gt);else I.copyTexSubImage2D(Ee,Q,$t,le,It,Lt,ct,gt)}xt.bindFramebuffer(I.READ_FRAMEBUFFER,null),xt.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else if(Fn)if(y.isDataTexture||y.isData3DTexture)I.texSubImage3D(Ee,Q,$t,le,Ce,ct,gt,ft,de,Rt,_e.data);else if(U.isCompressedArrayTexture)I.compressedTexSubImage3D(Ee,Q,$t,le,Ce,ct,gt,ft,de,_e.data);else I.texSubImage3D(Ee,Q,$t,le,Ce,ct,gt,ft,de,Rt,_e);else if(y.isDataTexture)I.texSubImage2D(I.TEXTURE_2D,Q,$t,le,ct,gt,de,Rt,_e.data);else if(y.isCompressedTexture)I.compressedTexSubImage2D(I.TEXTURE_2D,Q,$t,le,_e.width,_e.height,de,_e.data);else I.texSubImage2D(I.TEXTURE_2D,Q,$t,le,ct,gt,de,Rt,_e);if(I.pixelStorei(I.UNPACK_ROW_LENGTH,ee),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,En),I.pixelStorei(I.UNPACK_SKIP_PIXELS,Os),I.pixelStorei(I.UNPACK_SKIP_ROWS,An),I.pixelStorei(I.UNPACK_SKIP_IMAGES,zr),Q===0&&U.generateMipmaps)I.generateMipmap(Ee);xt.unbindTexture()},this.initRenderTarget=function(y){if(Et.get(y).__webglFramebuffer===void 0)Ct.setupRenderTarget(y)},this.initTexture=function(y){if(y.isCubeTexture)Ct.setTextureCube(y,0);else if(y.isData3DTexture)Ct.setTexture3D(y,0);else if(y.isDataArrayTexture||y.isCompressedArrayTexture)Ct.setTexture2DArray(y,0);else Ct.setTexture2D(y,0);xt.unbindTexture()},this.resetState=function(){R=0,T=0,E=null,xt.reset(),wt.reset()},typeof __THREE_DEVTOOLS__<"u")__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Zc}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=jt._getDrawingBufferColorSpace(t),e.unpackColorSpace=jt._getUnpackColorSpace()}}var tt=(t=0,e=0,n=0)=>new D(t,e,n),ge=Math.PI,bt=qu,qe=vt*vt,Eo=qe*6,ve=[tt(0,0,1),tt(1),tt(0,-1),tt(-1),tt(0,1),tt(0,0,-1)],Cs=[tt(1),tt(0,-1),tt(-1),tt(0,1),tt(1),tt(1)],Sr=Cs.map((t,e)=>t.clone().cross(ve[e])),Tt=(t,e,n)=>Math.max(e,Math.min(n,t)),yn=(t,e)=>1-Math.exp(-t*e),an=(t,e)=>Math.acos(Tt(t.dot(e),-1,1))*bt,wr=(t,e)=>tt(t,-e,bt).normalize(),we=(t,e,n)=>t.clone().addScaledVector(e,n/bt).normalize(),Re=(t,e)=>t.clone().addScaledVector(e,-t.dot(e)).normalize(),he=(t)=>Re(Math.abs(t.x)>0.94?ve[2]:ve[1],t),Ay=wr(10.1,-4.8),Ry=wr(11.3,1.42),dp=wr(0,0),fw=wr(5.2,-2.4);function Tr(t,e){let n=Re(t,e);if(n.lengthSq()<0.001)n.copy(he(e));return new rn().setFromRotationMatrix(new se().makeBasis(n,e.clone().cross(n),e))}function al(t,e,n){let i=Math.acos(Tt(t.dot(e),-1,1));if(i<0.0000001)return t.clone();let s=Re(e,t);if(s.lengthSq()<0.5)s.copy(he(t));return t.clone().multiplyScalar(Math.cos(i*n)).addScaledVector(s,Math.sin(i*n)).normalize()}function Dh(t){let e=Math.abs(t.x),n=Math.abs(t.y),i=Math.abs(t.z);if(i>=e&&i>=n)return t.z>=0?0:5;if(e>=n)return t.x>0?1:3;return t.y<0?2:4}function $n(t,e,n){return ve[t].clone().addScaledVector(Cs[t],Math.tan((e-0.5)*ge/2)).addScaledVector(Sr[t],Math.tan((n-0.5)*ge/2)).normalize()}function wi(t){let e=Dh(t),n=t.dot(ve[e]),i=(s)=>Tt(Math.floor(vt*(0.5+Math.atan2(t.dot(s),n)*2/ge)),0,vt-1);return e*qe+i(Cs[e])+vt*i(Sr[e])}function Ao(t){return $n(Math.floor(t/qe),(t%vt+0.5)/vt,(Math.floor(t/vt)%vt+0.5)/vt)}function Er(t){return 12*Math.floor(t/qe)+4*Math.floor(Math.floor(t/vt)%vt*3/vt)+Math.floor(t%vt*4/vt)}function Ar(t){return $n(Math.floor(t/12),(t%4+0.5)/4,(Math.floor(t%12/4)+0.5)/3)}var Ph=7719;function Xe(){return Ph=Math.imul(1664525,Ph)+1013904223>>>0,Ph/4294967296}function fp(t){let e=new Map,n=bt/t,i=[],s=(r,o,a)=>r+o*128+a*16384;return{add(r,o){let{x:a,y:l,z:c}=r.n,h=a*n,u=l*n,d=c*n,f=o/t;for(let g=Math.floor(d-f);g<=d+f;g++)for(let v=Math.floor(u-f);v<=u+f;v++)for(let m=Math.floor(h-f);m<=h+f;m++){let p=s(m,v,g);if(!e.has(p))e.set(p,[]);e.get(p).push(r)}},get(r){return e.get(s(Math.floor(r.x*n),Math.floor(r.y*n),Math.floor(r.z*n)))||i}}}var pp=fp(22);function Uh(t,e,n){pp.add({n:t,inv:bt*bt/(e*e),depth:n},e*1.7)}Uh(wr(-22,17),12,2.6);Uh(wr(21,-34),17,3.6);for(let t=0;t<72;t++){let e=Ar(t),n=he(e),i=n.clone().cross(e);for(let s=0;s<3;s++){let r=we(we(e,n,Xe()*76-38),i,Xe()*80-40),o=s===0?16+Xe()*19:4+Xe()*10;if(r.z<0.975&&Math.abs(r.dot(ve[Math.floor(t/12)]))<0.99)Uh(r,o,(0.12+Xe()*0.14)*o)}}function Rr(t){let{x:e,y:n,z:i}=t,s=1-Math.max(Math.abs(e),Math.abs(n),Math.abs(i)),r=Tt((s-0.0009)*245,0,1),o=0.043*Math.sin(113*e-39*n)*Math.cos(109*n+21*i);if(r===0)return o;let a=4.5*Math.sin(11*e+2*n)*Math.cos(10*n+i)*Math.sin(7*i+4*e)+1.68*Math.cos(22*n+15*e)*Math.cos(17*i-4*n)+0.47*Math.sin(47*e+18*i)*Math.sin(44*n-13*i)+0.17*Math.sin(85*e-32*i)*Math.cos(64*n+29*i),l=pp.get(t);for(let c=0;c<l.length;c++){let h=l[c],u=t.distanceToSquared(h.n)*h.inv;if(u>2.56)continue;let d=Math.sqrt(u),f=Tt((1-d)*1.64,0,1);a+=h.depth*(0.49*Math.exp(-((d-1)**2)/0.055)-0.76*f*f*(3-2*f))}return o+a*r*r*(3-2*r)}function Ie(t,e=0){return t.clone().multiplyScalar(bt+Rr(t)+e)}function oi(t,e=0.32){let n=he(t),i=t.clone().cross(n),s=(r)=>Ie(we(t,r,e)).sub(Ie(we(t,r,-e)));return s(n).cross(s(i)).normalize()}var Nh=[],Is=[],Be=[],Fh=[],ai=[],Ti=[],mp=fp(12),Cr=(t)=>mp.get(t),ll=(t,e=0.47)=>Cr(t).every((n)=>t.distanceToSquared(n.n)>((n.radius+e)/bt)**2);function Lh(t,e,n){let i={n:t,radius:e,tall:n};Is.push(i),mp.add(i,e+7)}function Ln(t,e,n,i=0,s=0,r=1,o=0){let a=Re(n,e);if(a.lengthSq()<0.5)a=he(e);if(Nh.push({mesh:t,n:e,f:a,scale:r,z:o}),i)Lh(e,i,s);if(t==="gate"){let l=a.clone().cross(e);for(let c of[-1,1])Lh(we(e,l,c*r*6.1),1.14*r,5.5*r)}}function gp(t,e,n,i){return we(we(t,e,n),e.clone().cross(t).normalize(),i)}for(let t=0;t<6;t++){let e=ve[t],n=he(e),i=(o,a)=>gp(e,n,o,a),s=t?i(10.1,-4.8):Ay,r=t?i(11.3,1.42):Ry;ai.push(s),Ti.push(r),Ln("hub",s,e,3.13,9.5),Ln("pad",r,e,1.75,3);for(let o=0;o<5;o++){Ln("array",i(5+o*4.6,-12.5-o*0.65),i(-12,27),0.69,3,0.91);for(let a of[-1,1])Ln("light",i(2.6+o*1.51,-0.15*o+a*2.6),e,0.15,0.75,0.78)}Ln("gate",i(23.1,15.3),e,0,0,0.96),Ln("tower",i(-18,-9),e,1.86,8.47)}for(let t=0;t<72;t++){let e=Ar(t),n=he(e).applyAxisAngle(e,Xe()*ge*2),i=(r,o)=>gp(e,n,r,o),s=(t+Math.floor(t/12))%6;if(s===0||s===3){Ln("tower",i(9,0),e,1.9,8.7,s===0?1.13:0.84);for(let r=-1;r<=1;r++)Ln("array",i(17,4.45*r),e,0.73,3)}else if(s===1||s===4){Ln("gate",i(-12,0),n,0,0,s===1?1:0.8),Ln("gate",i(12,0),n,0,0,s===1?0.8:1);for(let r of[-1,1])Ln("light",i(0,r*3.85),n,0.17,0.93)}else{for(let r=0;r<5;r++)Ln("array",i(4.76*(r-2),9+0.25*r),i(0,-20),0.74,3.42);Ln("beacon",i(-7,-8),e,0.87,3)}Be.push(i(1+Xe()*4,Xe()*3-1.5))}for(let t=0;t<620;t++){let e=tt(Xe()-0.5,Xe()-0.5,Xe()-0.5).normalize();if(Math.max(Math.abs(e.x),Math.abs(e.y),Math.abs(e.z))>0.997||!ll(e,6.9)||Be.some((r)=>r.distanceToSquared(e)<(9/bt)**2))continue;let n=he(e),i=n.clone().cross(e),s=0.58+Xe()*1.35;for(let r=0;r<5;r++){let o=we(we(e,n,Xe()*4.8-2.4),i,Xe()*4.8-2.4),a=(0.28+Xe()*0.95)*s,l=a*(0.62+Xe()*1.53);Fh.push({n:o,size:a,tall:l,yaw:Xe()*6,color:Xe()}),Lh(o,a*0.8,l)}}var ie=32,Ut=vt/ie,li=6*Ut*Ut,Dr=ie*ie/8,Pr=2*vt/ge,Lr=Float64Array.from({length:vt},(t,e)=>Math.tan((e+0.5-vt/2)/Pr)),Ir=Array.from({length:li},(t,e)=>{let n=Math.floor(e/(Ut*Ut)),i=e%Ut*ie,s=Math.floor(e/Ut)%Ut*ie,r=$n(n,(i+ie/2)/vt,(s+ie/2)/vt);return{f:n,x:i,y:s,c:r}}),cl=1.05*ie/Pr,vp=Array.from({length:726},(t,e)=>{let n=Math.floor(e/121),i=e%11,s=Math.floor(e/11)%11;return{c:$n(n,(i+0.5)/11,(s+0.5)/11),t:n*Ut*Ut+(s*Ut+i)*5}}),hl=(t)=>Math.floor(t/(vt*ie))*Ut+Math.floor(t%vt/ie),kh=(t,e)=>e*Dr+(Math.floor(t/vt)%ie*ie+t%ie>>3);function Oh(t,e,n,i){let s=e/bt,r=Math.cos(s),o=Math.sin(s);for(let a=0;a<6;a++){let l=t.dot(ve[a]);if(l<0.577350269-2*s)continue;let c=t.dot(Cs[a]),h=t.dot(Sr[a]);if(Math.max(Math.abs(c),Math.abs(h))>l+1.42*s)continue;let u=vt/2+Math.atan2(c,l)*Pr,d=vt/2+Math.atan2(h,l)*Pr,f=Pr*Math.asin(Math.min(1,o/Math.sqrt(l*l+c*c))),g=Pr*Math.asin(Math.min(1,o/Math.sqrt(l*l+h*h))),v=Math.max(0,Math.floor(u-f)),m=Math.min(vt-1,Math.floor(u+f)),p=Math.max(0,Math.floor(d-g)),w=Math.min(vt-1,Math.floor(d+g));for(let _=p;_<=w;_++){let S=Lr[_],R=a*qe+_*vt,T=l+S*h,E=1+S*S;for(let L=v;L<=m;L++){if(!n[R+L])continue;let b=Lr[L],M=T+c*b;if(M*M<r*r*(E+b*b))continue;i(R+L,M/Math.sqrt(E+b*b))}}}}var Zn;function Cy(t){if(Zn){for(let i=0;i<Zn.length;i++)t[Zn[i]]=0;return}let e=[],n=(i)=>{e.push(i),t[i]=0};for(let i of Is)Oh(i.n,i.radius+0.45,t,n);Zn=Uint32Array.from(e)}class Bh{constructor(){this.mask=new Uint8Array(Eo),this.bits=new Uint8Array(li*Dr),this.ids=new Int32Array(256),this.values=new Float64Array(256),this.dirty=new Set,this.rects=[],this.revision=0,this.initial=0,this.reset()}reset(){if(this.mask.fill(255),Cy(this.mask),this.total=this.remaining=Eo-Zn.length,!this.initial){this.counts=new Uint32Array(6).fill(qe),this.capacity=new Uint16Array(li).fill(ie*ie),this.plots=new Uint32Array(72);for(let t=0;t<vt;t++)for(let e=0;e<6;e++)for(let n=0;n<4;n++)this.plots[12*e+4*Math.floor(t*3/vt)+n]+=vt/4;for(let t=0;t<Zn.length;t++){let e=Zn[t];this.counts[Math.floor(e/qe)]--,this.plots[Er(e)]--,this.capacity[hl(e)]--}}this.left=this.counts.slice(),this.plotLeft=this.plots.slice(),this.tileLeft=this.capacity.slice(),this.bits.fill(0),this.dirty.clear(),this.revision++,this.initial++,this.rects=ve.map(()=>({x:0,y:0,x1:vt,y1:vt}))}get cleaned(){return this.total-this.remaining}get percent(){return 100*this.cleaned/this.total}take(t){if(!this.mask[t])return!1;let e=t%vt,n=Math.floor(t/vt)%vt,i=Math.floor(t/qe),s=hl(t);this.mask[t]=0,this.bits[kh(t,s)]|=1<<(e&7),this.tileLeft[s]--,this.plotLeft[Er(t)]--,this.left[i]--,this.remaining--,this.dirty.add(s),this.revision++;let r=this.rects[i];if(!r)this.rects[i]={x:e,y:n,x1:e+1,y1:n+1};else{if(e<r.x)r.x=e;if(e>=r.x1)r.x1=e+1;if(n<r.y)r.y=n;if(n>=r.y1)r.y1=n+1}return this.onTake?.(t),!0}select(t,e,n){if(!this.remaining||n<=0)return 0;if(this.ids.length<n)this.ids=new Int32Array(n),this.values=new Float64Array(n);let i=this.ids,s=this.values,r=0,o=(l,c)=>{let h;if(r<n){h=r++;while(h>0){let u=h-1>>1;if(s[u]<=c)break;i[h]=i[u],s[h]=s[u],h=u}}else{if(c<=s[0])return;h=0;for(;;){let u=2*h+1;if(u>=r)break;if(u+1<r&&s[u+1]<s[u])u++;if(s[u]>=c)break;i[h]=i[u],s[h]=s[u],h=u}}i[h]=l,s[h]=c},a=0.47+0.23*Math.sqrt(n);if(e>a*1.5){if(Oh(t,a,this.mask,o),r===n)return r;r=0}return Oh(t,e,this.mask,o),r}brush(t,e,n){let i=this.select(t,e,n);for(let s=0;s<i;s++)this.take(this.ids[s]);return i}findPatch(t,e){let n=(e/bt+cl)**2,i=-1;for(let d=0;d<vp.length;d++){let f=vp[d];if(f.c.distanceToSquared(t)>(Math.sqrt(n)+cl*5)**2)continue;for(let g=0;g<5;g++)for(let v=f.t+g*Ut;v<f.t+g*Ut+5;v++){if(!this.tileLeft[v])continue;let m=Ir[v].c.distanceToSquared(t);if(m<n)n=m,i=v}}if(i<0)return null;let{x:s,y:r,f:o}=Ir[i],a=t.dot(ve[o]),l=t.dot(Cs[o]),c=t.dot(Sr[o]),h=Math.cos(e/bt),u=-1;for(let d=r;d<r+ie;d++){let f=Lr[d],g=o*qe+d*vt;for(let v=s;v<s+ie;v++){if(!this.mask[g+v])continue;let m=Lr[v],p=(a+l*m+c*f)/Math.sqrt(1+m*m+f*f);if(p>h)h=p,u=g+v}}return u===-1?null:Ao(u)}nearest(t,e=-1,n=-1){if(!this.remaining||e>=0&&!this.left[e]||n>=0&&!this.plotLeft[n])return null;if(e===-1&&n===-1&&this.select(t,2,1))return Ao(this.ids[0]);let i=e<0?0:e*Ut*Ut,s=e<0?li:i+Ut*Ut,r=-2,o=-1,a=n<0?0:n%4*vt/4,l=n<0?vt:a+vt/4,c=n<0?0:Math.ceil(Math.floor(n%12/4)*vt/3),h=n<0?vt:Math.ceil((Math.floor(n%12/4)+1)*vt/3),u=(v)=>{let{x:m,y:p,f:w}=Ir[v],_=t.dot(ve[w]),S=t.dot(Cs[w]),R=t.dot(Sr[w]);for(let T=Math.max(c,p);T<Math.min(h,p+ie);T++){let E=Lr[T],L=w*qe+T*vt;for(let b=Math.max(a,m);b<Math.min(l,m+ie);b++){let M=L+b;if(!this.mask[M])continue;let C=Lr[b],B=(_+S*C+R*E)/Math.sqrt(1+C*C+E*E);if(B>r)r=B,o=M}}},d=-1,f=-2;for(let v=i;v<s;v++)if(this.tileLeft[v]){let m=Ir[v];if(m.x>=l||m.y>=h||m.x+ie<=a||m.y+ie<=c)continue;let p=t.dot(m.c);if(p>f)d=v,f=p}if(d<0)return null;u(d);let g=(Math.sqrt(Math.max(0,2-2*r))+cl)**2;for(let v=i;v<s;v++){if(v===d||!this.tileLeft[v])continue;let m=Ir[v];if(t.distanceToSquared(m.c)>g||m.x>=l||m.y>=h||m.x+ie<=a||m.y+ie<=c)continue;let p=r;if(u(v),r>p)g=(Math.sqrt(Math.max(0,2-2*r))+cl)**2}return o<0?null:Ao(o)}validateBits(t){if(!(t instanceof Uint8Array)||t.length!==this.bits.length)return!1;for(let e=0;e<Zn.length;e++){let n=Zn[e];if(t[kh(n,hl(n))]&1<<(n&7))return!1}return!0}restore(t){if(!this.validateBits(t))return!1;this.reset(),this.bits.set(t);for(let e=0;e<li;e++){let{x:n,y:i,f:s}=Ir[e],r=0;for(let o=0;o<Dr;o++){let a=t[e*Dr+o];if(!a)continue;let l=s*qe+(i+(o>>2))*vt+n+((o&3)<<3);while(a){let c=31-Math.clz32(a&-a),h=l+c;this.mask[h]=0,this.plotLeft[Er(h)]--,r++,a&=a-1}}this.left[s]-=r,this.remaining-=r,this.tileLeft[e]-=r}return!0}finish(){let t=this.remaining;this.mask.fill(0),this.bits.fill(255);for(let e=0;e<Zn.length;e++){let n=Zn[e];this.bits[kh(n,hl(n))]&=~(1<<(n&7))}return this.tileLeft.fill(0),this.plotLeft.fill(0),this.left.fill(0),this.remaining=0,this.initial++,this.revision++,this.dirty.clear(),this.rects=ve.map(()=>({x:0,y:0,x1:vt,y1:vt})),t}}function Ro(t,e){return e>=0?t.depots[e]:t.lines[~e]?.n}function ul(t,e,n=!1){let i=0,s=-2;for(let o=0;o<t.depots.length;o++){let a=t.depots[o].dot(e);if(a>s)i=o,s=a}if(n)for(let o=0;o<t.lines.length;o++){let a=t.lines[o].n.dot(e);if(a>s)i=~o,s=a}let r=Ro(t,i);return{id:i,n:r,distance:an(e,r)}}var zh=(t)=>({belt:Jo(t.grade)-t.lines.length,relay:Ko(t.grade)-(t.depots.length-ai.length)});function Hh(t){let e=we(t.up,t.front,t.vehicle?4.4:2.95),n=ul(t,e,!0),i=Vs(t.grade,t.ranks),s=zh(t),r=t.flight||t.lift>0.7?"Land before building.":!ll(e,1.64)?"Aim at clear ground.":n.distance<10?"Leave 10 m between stations.":Ei(t,e,1)>0.001?"Leave space beside existing conveyors.":"",o=n.id<0?"Line "+-n.id:"Relay "+(n.id+1);return{spot:e,dest:n,target:o,max:i,count:s,belt:r||(!s.belt?"No belt kits available.":n.distance>i?"Move "+Math.ceil(n.distance-i)+" m closer to a station.":""),relay:r||(!s.relay?t.grade<3?"Reach grade 3 for a field relay.":"No relay kits available.":"")}}function xp(t,e){if(e!=="belt"&&e!=="relay")return!1;let n=Hh(t);if(n[e])return t.notice("error",n[e]),!1;if(e==="belt")t.lines.push({n:n.spot,to:n.dest.id,len:n.dest.distance}),t.notice("build","Line "+t.lines.length+" connected to "+n.target);else t.depots.push(n.spot),t.notice("build","Field relay "+t.depots.length+" online");return t.networkVersion++,!0}var yp=(t)=>t.packets.reduce((e,n)=>e+n.amount,0),bp=(t,e)=>t.packets.reduce((n,i)=>n+(i.at===e?i.amount:0),0);function Mp(t,e){let n=Ui(t.grade,t.ranks)-bp(t,e);if(n<=0||t.packets.length>=192)return t.notice("error","Hopper full. Try the next station."),!1;let i=Math.min(n,t.load);if(!i)return!1;return t.packets.push({at:e,amount:i,meters:0}),t.load-=i,t.notice("belt",i.toLocaleString("en-US")+" dust on line "+(e+1)+"  ·  Paid on arrival"),!0}function Sp(t,e){if(!t.packets.length)return;let n=Wr(t.grade,t.ranks)*e,i=Ui(t.grade,t.ranks);for(let s=t.packets.length-1;s>=0;s--){let r=t.packets[s],o=t.lines[r.at];if(r.meters+=n,r.meters<o.len)continue;if(o.to<0){let a=~o.to;if(bp(t,a)+r.amount>i){r.meters=o.len;continue}r.at=a,r.meters-=o.len}else t.packets.splice(s,1),t.payout(r.amount,"belt",o.to)}}function Gh(t,e){let n=Ro(t,e.to),i=e.n,s=n,r=e.len,o=e.to<0?1.1:e.to<6?3.6:1.4,a=r-o-1,l=Math.max(1,Math.round(a/4)),c=[];for(let h=0;h<=l;h++){let u=al(i,s,(0.65+h*a/l)/r),d=0.81;if(h>0&&h<l){for(let f of Cr(u))if(f.n.distanceToSquared(u)<((f.radius+1.7)/bt)**2&&f.n.distanceToSquared(s)>0.000001)d=Math.max(d,f.tall+1.16)}c.push({n:u,h:d})}for(let h=l-2;h>0;h--)c[h].h=Math.max(c[h].h,c[h+1].h-1.47);for(let h=2;h<l;h++)c[h].h=Math.max(c[h].h,c[h-1].h-1.47);return{knots:c,count:l,dir:Re(s,i),exit:Re(i,s).negate(),end:o}}function Vh(t,e,n,i=4.9){let s=Re(e,t);if(s.lengthSq()<0.5)s=he(t);for(let r=0;r<24;r++){let o=r===0?0:(r%2?1:-1)*Math.ceil(r/2)*Math.PI/12,a=we(t,s.clone().applyAxisAngle(t,o),i);if(ll(a,n?1.85:0.42))return a}return we(t,s,i)}var _p=new WeakMap;function dl(t){let e=t.host||t,n=_p.get(e);if(n&&n.revision===t.networkVersion)return n;let i=t.depots.slice(ai.length).map((r)=>({n:r,radius:0.87,tall:3.05})),s=t.lines.map((r)=>{let o=Ro(t,r.to),a=Gh(t,r);return i.push({n:r.n,radius:1.05,tall:1.49}),{from:r.n,inward:a.dir,back:a.exit.clone().negate(),axis:r.n.clone().cross(o).normalize(),span:r.len,path:a}});return n={revision:t.networkVersion,obstacles:i,sections:s},_p.set(e,n),n}var Iy=[];function wp(t,e){if(!t.lines.length&&t.depots.length===ai.length)return Iy;let n=dl(t);if(!t.localWorks||t.localWorks.map!==n||t.localWorks.n.distanceToSquared(e)>(5/bt)**2){let i=n.obstacles.filter((s)=>e.distanceToSquared(s.n)<((s.radius+24)/bt)**2);t.localWorks={map:n,n:e.clone(),obstacles:i}}return t.localWorks.obstacles}function Ei(t,e,n=t.vehicle){if(!t.lines.length)return 0;let i=n?1.39:0.69,s=n?1.53:0.8,r=0;for(let{from:o,inward:a,back:l,axis:c,span:h,path:u}of dl(t).sections){let d=Math.abs(e.dot(c))*bt;if(d>=i+s||e.dot(a)<0||e.dot(l)<0)continue;let f=bt*Math.atan2(e.dot(a),e.dot(o));if(f<0||f>h)continue;let g=Math.min(u.count,Math.max(0,(f-0.65)/(h-u.end-1)*u.count)),v=Math.min(u.count-1,Math.floor(g)),m=u.knots[v].h*(1-(g-v))+u.knots[v+1].h*(g-v);if(m>2.12)continue;let p=n?0.135:0.135*Math.max(0,Math.min(1,(d-0.23)/0.21)),w=Math.min(1,(i+s-d)/s);r=Math.max(r,(m+p)*w*w*(3-2*w))}return r}var Xh=(t)=>t===2||t===6,qh=[0.34,1.03,1.52,0.86,1.16,1.63,1.78],Py=[0,1.91,0,2.44,1.54,1.49,0],Wh=new rn;function Ur(t){let e=Ju(t.grade,t.tool,t.vehicle),n=t.vehicle?e*(t.velocity.dot(t.front)<-0.2?-0.64:1):Tt((1.73+t.lift)/Math.tan(Tt(-t.pitch,0.01,1.48)),0.37,e);t.target=we(t.up,t.front,n)}function Tp(t,e,n,i){let s=an(t.up,e);t.flight={a:t.up.clone(),to:e,look:n,label:i,progress:0,duration:1.1+s/(32+0.43*t.grade),start:t.lift,end:Math.min(46,7.6+s*0.102),front:t.front.clone()},t.velocity.setScalar(0),t.working=t.flying=!1,t.scanTime=0,t.buffer=0}function Ly(t,e){let n=t.flight;if(n.progress=Math.min(1,n.progress+e/n.duration),n.progress>=1){t.warp(n.to,n.look),t.notice("travel",n.label);return}let i=n.progress*n.progress*(3-2*n.progress);t.up=al(n.a,n.to,i),t.lift=n.start*(1-i)+Math.sin(Math.PI*n.progress)*n.end;let s=Re(n.to,t.up);if(s.lengthSq()<0.2)s.copy(he(t.up));let r=Re(t.front,t.up),o=Math.atan2(r.clone().cross(s).dot(t.up),r.dot(s));t.front.copy(r).applyAxisAngle(t.up,o*yn(5,e)),t.pitch+=(-0.52-t.pitch)*yn(5,e),t.climb=0,Ur(t)}function Ep(t,e,n,i){if(t.flight){Ly(t,n);return}let{up:s,front:r,velocity:o,vehicle:a}=t,l=Xh(a),c=a&&!l,h=t.lift<=(t.floor||0)+0.001&&t.climb<=0,u=e.x||0,d=e.y||0,f=na(t.grade,t.ranks),g=c?u*Py[a]*(1+0.48*(f-1))*n:0;r.applyAxisAngle(s,-i-g);let v=r.clone().multiplyScalar(d).addScaledVector(t.right,c?0:u).clampLength(0,1),m=c?6.75:l?7.8:h?20.5:8,p=a?8.9:h?23:3.7,w=Qo(t.grade,t.ranks,a)*(e.run?Ku(t.grade,t.ranks,a):1),_=yn((v.lengthSq()>0.00001?m:p)*f,n);if(o.lerp(v.multiplyScalar(w),_),o.lengthSq()<0.00001)o.setScalar(0);let S=we(s,o,n),R=wp(t,S);for(let T of R.length?Cr(S).concat(R):Cr(S)){if(t.lift>T.tall+0.15||a&&T.tall<1)continue;let E=(T.radius+qh[a])/bt;if(T.n.distanceToSquared(S)>=E*E)continue;let L=Re(S,T.n);if(L.lengthSq()<0.5)L=he(T.n);S.copy(T.n).multiplyScalar(Math.cos(E)).addScaledVector(L,Math.sin(E)).normalize(),o.addScaledVector(L,-Math.min(L.dot(o),0))}if(Wh.setFromUnitVectors(s,S),r.applyQuaternion(Wh).projectOnPlane(S).normalize(),o.applyQuaternion(Wh).projectOnPlane(S),t.travel+=o.length()*n,t.lean+=(u-t.lean)*yn(9*f,n),t.kick*=Math.exp(-13*n),h)t.grace=0.105,t.jet=Math.min(1,t.jet+n*ea(t.grade,t.ranks));else t.grace-=n;if(t.buffer>0&&t.grace>0)t.climb=a?5.66:4.68,t.grace=t.buffer=0,t.cooldown=0.18,t.notice("jump");if(t.buffer-=n,t.cooldown-=n,t.flying=!!(e.hold&&(l||!a&&t.grade>=2)&&t.jet>0&&t.cooldown<=0&&t.lift<65),t.flying)t.climb=Math.min(7.1,t.climb+9.4*n),t.jet=Math.max(0,t.jet-n/ta(t.grade,t.ranks,a));else t.climb-=n*(a?7.7:6.1);if(t.floor=Ei(t,S),h&&t.climb<=0)t.lift=t.floor;else if(!h)t.lift+=Tt(Rr(s)-Rr(S),-0.32,0.32);if(t.lift+=t.climb*n,t.lift<=t.floor){if(t.climb<-1.85)t.kick=Tt(-t.climb/5.2,0,1.4);t.lift=t.floor,t.climb=0}t.up=S,Ur(t)}var fl=Xu.flat(),qt=(t)=>t.toLocaleString("en-US"),Nr=(t)=>(t>=3600?Math.floor(t/3600)+"h ":"")+Math.floor(t/60)%60+"m "+String(Math.floor(t%60)).padStart(2,"0")+"s",Ap=(t,e)=>t+e,Rp=(t,e)=>t.map((n,i)=>[n,i+e]).sort((n,i)=>n[0]-i[0]),Dy=Rp(hs,0).concat(Rp(us,7).slice(1)).sort((t,e)=>t[0]-e[0]),Uy=[2.5,3.7,5.4,8.8,3,6.9,4.4,12.5],Ny=Ci.length+Ii.length-1,Cp=(t)=>Math.floor(t/12);class Co{constructor(t=()=>{},e=null){if(this.notice=t,this.id=0,this.host=e||this,e)this.surface=e.surface,this.resetPilot();else this.surface=new Bh,this.peers=new Map,this.restart(!0)}restart(t=!1){if(!t)this.surface.reset();this.elapsed=this.credits=this.trips=this.sent=this.fees=this.grade=this.claimed=this.locker=0,this.completedAt=this.work=this.airtime=this.rotation=0,this.done=this.autoFit=!1,this.found=Array(72).fill(0),this.ranks=Array(cs.length).fill(0),this.depots=ai.slice(),this.lines=[],this.packets=[],this.networkVersion=(this.networkVersion||0)+1,this.launch=0,this.launchId=0,this.peers.clear(),this.resetPilot(),this.syncLevel()}resetPilot(){this.load=this.tool=this.vehicle=this.view=this.travel=0,this.altView=!1,this.scanTime=this.scanAge=this.scanNext=0,this.scanned=this.scannedCore=this.bookmark=null,this.lastGain=0,this.input={},this.warp(dp,tt(1,-0.56,0))}syncLevel(){this.end=Ve(this.surface.total,this.grade+1),this.start=Ve(this.surface.total,this.grade),this.output=Fl(this.surface.total,this.grade)}warp(t,e){if(this.up=t.clone().normalize(),this.front=Re(e,this.up),this.front.lengthSq()<0.5)this.front=he(this.up);this.pitch=-0.16,this.velocity=tt(),this.climb=this.lean=this.buffer=this.cooldown=this.kick=0,this.lift=this.floor=Ei(this,this.up),this.grace=0.105,this.jet=1,this.working=this.flying=!1,this.flight=null,this.scanNext=0,this.helpers=[],this.id++,Ur(this)}get right(){return this.front.clone().cross(this.up)}get face(){return Dh(this.up)}get plot(){return Er(wi(this.up))}get slot(){return this.vehicle?this.vehicle+7:this.tool}get label(){return this.vehicle?Ii[this.vehicle]:Ci[this.tool]}get radius(){return Vr(this.grade,this.ranks,this.tool,this.vehicle)}get cap(){return Di(this.grade,this.ranks,this.vehicle)}get full(){return this.load>=this.cap}get hover(){return Xh(this.vehicle)}get ceiling(){return this.vehicle?this.hover?this.vehicle===2?9.5:15.2:2.95:Uy[this.tool]}get base(){return ul(this,this.up)}get outlet(){return ul(this,this.up,!0)}get near(){return!this.flight&&this.lift<5.5&&this.base.distance<=(this.vehicle?8.75:6.42)}get inlet(){if(this.flight||this.lift>=4.5)return-1;let t=this.outlet;return t.id<0&&t.distance<=(this.vehicle?6.8:4.6)?~t.id:-1}get remoteReady(){return $u(this.surface.total,this.surface.cleaned)}get remoteValue(){return this.load?Math.max(1,Math.floor(this.load*0.8)):0}get coreCount(){return this.found.reduce(Ap,0)}get core(){if(this.flight||this.lift>4.5)return-1;let t=Math.cos((this.vehicle?4.9:3.5)/bt);return Be.findIndex((e,n)=>!this.found[n]&&e.dot(this.up)>t)}get purchased(){return this.ranks.reduce(Ap,0)}get available(){return Gs(this.surface.total,this.surface.cleaned,this.grade)-this.purchased}get price(){return ni(this.surface.total,this.purchased)}get progress(){return this.done?1:(this.surface.cleaned-this.host.start)/(this.host.end-this.host.start)}get kits(){return zh(this)}get freight(){return yp(this)}get buildPlan(){return Hh(this)}get roster(){return Dy.filter(([t])=>t<=this.grade).map(([,t])=>t)}get assistants(){return Zu(this.grade)}get offered(){return cs.map(([t,e],n)=>({title:t,copy:e,id:n,level:this.ranks[n],max:this.ranks[n]>=Rn}))}buy(t=-1,e=Ue,n=!1){if(!Number.isInteger(t)||t<-1||t>=cs.length||!Number.isInteger(e)||e<=0)return 0;let i=Math.min(this.available,e),s=0,r=this.purchased;for(;s<i;s++){let o=t===-1?this.ranks.indexOf(Math.min(...this.ranks)):t,a=ni(this.surface.total,r);if(this.ranks[o]>=Rn||!a||a>this.credits)break;this.credits-=a,this.ranks[o]++,r++}if(!n)if(s)this.notice("buy","+"+s+"  ·  "+(t<0?"Balanced tuning":cs[t][0]));else this.notice("error",t!==-1&&this.ranks[t]===Rn?"Fully tuned":!this.available?this.purchased===Ue?"All tracks complete":"Sweep to earn more tuning ranks":"Deliver dust for "+qt(this.price-this.credits)+" more credits");return s}toggleFit(){if(this.autoFit=!this.autoFit,this.autoFit)this.buy(-1,Ue,!0);this.notice("buy",this.autoFit?"Automatic tuning on":"Choose your own tuning")}equip(t,e=this.tool){if(this.flight)return!1;if(!Number.isInteger(e)||e<0||e>=Ci.length||!Number.isInteger(t)||t<0||t>=Ii.length||hs[e]>this.grade||us[t]>this.grade)return this.notice("error","Earn this blueprint on the moon"),!1;if(this.load>Di(this.grade,this.ranks,t))return this.notice("error","Deliver cargo before switching to a smaller tank"),!1;return this.vehicle=t,this.tool=e,Ur(this),this.notice("equip",this.label),!0}choose(t){if(!Number.isInteger(t)||t<0||t>=Ny)return!1;return t<8?this.equip(0,t):this.equip(t-7)}cycle(t=1){let e=this.roster;if(e.length===1)return this.notice("info","Your next broom unlocks at grade 1");this.choose(e[(e.indexOf(this.slot)+t+e.length)%e.length])}changeView(){if(this.vehicle)this.altView=!this.altView;else this.view=(this.view+1)%3;this.pitch=-0.16,this.notice("info",this.vehicle?this.altView?"Raised view":"Chase view":["Chase view","Helmet view","Raised view"][this.view])}recall(){if(this.flight)return!1;if(this.near){if(this.load)return this.notice("info","Hand over your load at the relay"),!1;if(this.bookmark)return this.travelTo(-1);return this.notice("info","Already at the relay"),!1}let t=this.base;this.bookmark={n:this.up.clone(),f:this.front.clone()};let e=Vh(t.n,this.up,this.vehicle,this.vehicle?6.5:5.35);return Tp(this,e,t.n,this.load?"At the relay  ·  Hand over your load":"Back at the relay"),this.notice("info","Returning to relay "+(t.id+1)),!0}travelTo(t){if(!Number.isInteger(t)||t<-1||t>=72||this.flight)return!1;if(this.load>0)return this.notice("error","Deliver your cargo to a relay or conveyor before travel"),!1;if(t===-1){if(!this.bookmark)return!1;this.warp(this.bookmark.n,this.bookmark.f),this.bookmark=null,this.notice("travel","Back on your last strip")}else{let e=Ar(t),n=this.surface.nearest(e,Cp(t),t)||e,i=Vh(n,ve[Cp(t)],this.vehicle,this.vehicle?4.35:2.62);this.warp(i,n),this.bookmark=null,this.notice("travel",fl[t])}return this.scanTime=0,!0}build(t){return xp(this,t)}payout(t,e,n){let i=e==="remote"?Math.max(1,Math.floor(t*0.8)):t;if(this.credits+=i,this.sent+=t,this.fees+=t-i,this.trips++,this.launch=4.7,this.launchId=n,this.autoFit)this.buy(-1,Ue,!0);return this.notice("ship",(e==="remote"?"Remote shipment":e==="belt"?"Conveyor delivery":"Courier launched")+"  +"+qt(i)),i}ship(t=!1){if(this.flight)return 0;if(t&&!this.remoteReady)return this.notice("error","Remote shipping unlocks at 97% restored"),0;if(!t&&!this.near)return this.notice("error","Reach a relay or conveyor first"),0;let e=this.load+(!t?this.locker:0);if(!e)return this.notice("error","Cargo tank empty"),0;if(this.load=0,!t)this.locker=0;return this.payout(e,t?"remote":"relay",this.base.id)}interact(){if(this.flight)return!1;let t=this.core;if(t>=0)return this.found[t]=1,this.credits+=ds,this.scanNext=0,this.notice("core",fl[t]+"  ·  Core "+this.coreCount+"/72   +"+qt(ds)),!0;let e=this.inlet;if(this.load&&e>=0)return Mp(this,e);if(this.near)return this.ship()>0;return this.notice("info",e>=0?"Bring dust to this conveyor":"Move closer to an inlet, core or relay"),!1}scan(){this.scanTime=ia(this.grade,this.ranks),this.scanAge=0,this.refreshScan(),this.notice("scan",this.done?"Searching for sun cores":"Tracking dust and sun cores")}refreshScan(){this.scanned=this.surface.nearest(this.up),this.scannedCore=null;for(let t=0;t<Be.length;t++)if(!this.found[t]&&(!this.scannedCore||this.up.dot(Be[t])>this.up.dot(this.scannedCore)))this.scannedCore=Be[t];this.scanNext=0.35}aim(){Ur(this)}move(t,e,n){Ep(this,t,e,n)}collect(t){let e=this.surface,n=this.radius;if(t=Math.min(this.cap-this.load,t),t<=0)return 0;let i=e.brush(this.target,n,t);if(this.vehicle&&i<t)i+=e.brush(this.up,n*0.91,t-i);let s=i>0||this.velocity.lengthSq()>0.1225;for(let r=0;s&&r<this.assistants&&i<t;r++){let o=Ws(this.grade,this.ranks),a=r===0?1:r===1?-1:0,l=this.helpers[r],c=Math.ceil((t-i)/(this.assistants-r));if(l&&an(l,this.up)<o){let u=e.brush(l,1.67,c);if(u){i+=u;continue}}let h=we(this.up,r===2?this.front:this.right,(a||-1)*Math.min(o*0.46,this.radius+1.04));if(l=e.findPatch(h,o),!l||an(l,this.up)>o)l=e.findPatch(this.up,o);if(this.helpers[r]=l,l)i+=e.brush(l,1.67,c)}if(!i)return 0;return this.load+=i,this.lastGain=this.elapsed,this.notice("dust",i),i}reconcile(){if(this.surface.cleaned>=this.end&&!this.done)if(this.grade++,this.syncLevel(),this.grade>=Je){let t=this.surface.finish();this.sent+=t,this.credits+=t,this.done=!0,this.completedAt=this.elapsed,this.working=!1}else this.notice("grade","Grade "+this.grade+"  ·  "+xn[this.grade][0]);for(let t=0;t<6;t++)if(!this.surface.left[t]&&!(this.claimed&1<<t))this.credits+=Gr,this.claimed|=1<<t,this.notice("sector",Pi[t]+" restored   +"+qt(Gr));if(this.autoFit&&this.available>0&&this.credits>=this.price)this.buy(-1,Ue,!0);if(this.done)this.notice("win","Vesper restored")}sweep(t,e){let n=0,i=0;for(let l of t)if(l.working=!!(l.input.fire&&!this.done&&!l.full&&!l.flight&&l.lift<l.ceiling),l.working)n+=jo(this.grade,this.ranks,l.tool,l.vehicle),i++;if(!i){this.work=0;return}this.work+=e*this.output*Math.min(1,n);let s=Math.floor(this.work);if(!s)return;this.work-=s;let r=s=Math.min(this.end-this.surface.cleaned,s),o=this.rotation++%t.length,a=i>1?[]:null;for(let l=0;l<t.length&&s>0;l++){let c=t[(o+l)%t.length];if(!c.working)continue;let h=Math.ceil(s/i--),u=c.collect(h);if(s-=u,a&&u===h&&!c.full)a.push(c);if(c.full)c.working=!1,c.notice("full","Cargo full")}if(a&&s){let l=a.length;for(let c of a){if(!s)break;if(s-=c.collect(Math.ceil(s/l--)),c.full)c.working=!1,c.notice("full","Cargo full")}}if(s<r)this.reconcile()}simulate(t,e,n){if(!Number.isFinite(e)||e<=0)return;e=Math.min(0.15,e),this.input=t;let i=this.peers.size&&n?[this,...this.peers.values()]:[this];for(let o of i){if(o.input.jump)o.buffer=0.16;if(!o.flight)o.pitch=Tt(o.pitch+(o.input.pitch||0),-1.26,0.87)}let s=Math.ceil(e*60),r=e/s;for(let o=0;o<s;o++){if(this.elapsed+=r,this.launch=Math.max(0,this.launch-r),n)Sp(this,r);for(let a of i)a.move(a.input,r,(a.input.yaw||0)/s);if(n)this.sweep(i,r)}for(let o of i){if(o.scanAge+=e,o.scanTime>0){if(o.scanTime=Math.max(0,o.scanTime-e),o.scanNext-=e,o.scanNext<=0)o.refreshScan()}if(o!==this)o.input={...o.input,jump:!1,yaw:0,pitch:0}}}advance(t,e){this.simulate(t,e,!0)}predict(t,e){this.simulate(t,e,!1)}join(t,e){if(this.peers.has(t)||this.peers.size>=15)return null;let n=new Co(e,this);return this.peers.set(t,n),n}leave(t){let e=this.peers.get(t);if(!e)return;this.locker+=e.load,e.load=0,this.peers.delete(t)}get held(){let t=this.locker+this.load;for(let e of this.peers.values())t+=e.load;return t}}for(let t of["elapsed","credits","trips","sent","fees","grade","done","completedAt","locker","claimed","autoFit","found","ranks","depots","lines","packets","networkVersion","launch","launchId"]){let e="_"+t;Object.defineProperty(Co.prototype,t,{get(){return this.host[e]},set(n){this.host[e]=n}})}var Yh={enamel:[["e8e2d3","e6e5d9","f2f2ea"],["c8c6bb","c3cbc8","b9b09f"],["ed551d","f26527"],["20303c","1c272d"]],finishes:[{name:"Flight white",panels:["e8e2d3","c8c6bb","ed551d","20303c"],goal:"Standard",count:1,label:"Starting finish"},{name:"Prospector",panels:["f2b849","ce7e31","263c52","233449"],goal:"Cores",count:1,label:"Recover a sun core"},{name:"Morning tide",panels:["5dc5be","248790","ffe3a1","13394a"],goal:"Sector",sector:0,count:6,label:"Daybreak cores"},{name:"Iron oxide",panels:["c94332","922d26","ffe1b1","392933"],goal:"Sector",sector:1,count:6,label:"Ember Shelf cores"},{name:"Kelp forest",panels:["308974","246456","f4ce65","142e32"],goal:"Sector",sector:2,count:6,label:"Ribbon Sea cores"},{name:"Cobalt",panels:["416ea7","294770","c8ecff","182940"],goal:"Sector",sector:3,count:6,label:"Blue Hour cores"},{name:"Wild rose",panels:["e4a29d","a95764","fbefd4","532f40"],goal:"Sector",sector:4,count:6,label:"Petal Crater cores"},{name:"Dark orchid",panels:["8069ac","504476","96edd7","242343"],goal:"Sector",sector:5,count:6,label:"Night Garden cores"},{name:"Signal orange",panels:["f06d2b","b44725","eff2dc","302c32"],goal:"Belts",count:10,label:"Lay conveyor lines"},{name:"Titanium",panels:["93a1ac","596677","73f2de","192735"],goal:"Ranks",count:2304,label:"Fit all tuning ranks"},{name:"Total eclipse",panels:["292f40","161d2a","f5bf57","69442e"],goal:"Cores",count:72,label:"Find every sun core"},{name:"Sunrise",panels:["fff5db","e3b561","e48921","764111"],goal:"Restoration",count:72,label:"Earn grade 72"}]};var{finishes:ln}=Yh,Ip=new Map(Yh.enamel.flatMap((t,e)=>t.map((n)=>[parseInt(n,16),e+1])));function Io(t,e){let n=ln[e];if(!n)return 0;let i=t.host||t;switch(n.goal){case"Cores":return i.coreCount;case"Sector":{let s=n.sector*12,r=0;for(let o=s;o<s+12;o++)r+=i.found[o];return r}case"Belts":return i.lines.length;case"Ranks":return i.purchased;case"Restoration":return i.grade;case"Standard":return 1;default:return 0}}var Ps=(t,e)=>Number.isInteger(e)&&e>=0&&e<ln.length&&Io(t,e)>=ln[e].count,Ls=(t,e)=>e&&Ps(t,e)?e:0,$h=(t)=>ln.reduce((e,n,i)=>e+Number(Ps(t,i)),0);var $i="sunskim:web:2",Jn=6*Ut,Ds=Ut*Dr,Zi=4194304,ky=Uint8Array.from({length:256},(t,e)=>{let n=0;while(e)n+=e&1,e>>=1;return n});function Pp(t){let e=0;for(let n=0;n<t.length;n++)e+=ky[t[n]];return e}function Oy(t){let e=[],n=0;while(n<t.length){let i=t[n];if((i===0||i===255)&&t[n+1]===i){let s=n+2;while(s<t.length&&s-n<65&&t[s]===i)s++;e.push(128+(i?64:0)+s-n-2),n=s}else{let s=n++;while(n<t.length&&n-s<128&&(t[n]!==0&&t[n]!==255||t[n+1]!==t[n]))n++;e.push(n-s-1);for(let r=s;r<n;r++)e.push(t[r])}}return btoa(String.fromCharCode(...e))}function By(t,e){if(typeof t!=="string"||t.length>Ds*1.4)return!1;if(!t.length)return e.fill(0),!0;let n=atob(t),i=0,s=0;while(i<n.length){let r=n.charCodeAt(i++);if(r&128){let o=(r&63)+2;if(s+o>e.length)return!1;e.fill(r&64?255:0,s,s+o),s+=o}else{if(i+r>=n.length||s+r>=e.length)return!1;for(let o=0;o<=r;o++)e[s++]=n.charCodeAt(i++)}}return s===e.length}function Us(t){let e=2166136261;for(let n=0;n<t.length;n++)e=Math.imul(e^t.charCodeAt(n),16777619);return(e>>>0).toString(16)}function Zh(t,e){let n=e?.generation!==t.initial||e?.source!==t,i=n?Array(Jn).fill(""):e.pages.slice(),s=n?Array.from({length:Jn},(r,o)=>o):new Set(Array.from(t.dirty,(r)=>Math.floor(r/Ut)));for(let r of s){let o=t.bits.subarray(r*Ds,(r+1)*Ds);i[r]=o.some((a)=>a!==0)?Oy(o):""}return{generation:t.initial,source:t,pages:i,changed:s}}function Lp(t){if(!Array.isArray(t)||t.length!==Jn)return null;let e=new Uint8Array(Jn*Ds);for(let n=0;n<Jn;n++)if(!By(t[n],e.subarray(Ds*n,Ds*(n+1))))return null;return e}var Jh=(t,e)=>"p"+t+"-"+e;function Kh(t,e,n,i,s=Math.max(Date.now(),(n?.stamp||0)+1)){let r=n?.bank.slice()||Array(Jn).fill(0),o=[];for(let h of e.changed){if(n&&e.pages[h]===n.pages[h])continue;if(r[h]=e.pages[h]?r[h]===1?2:1:0,r[h])o.push([Jh(h,r[h]),e.pages[h]])}let a=e.pages.map((h,u)=>h===n?.pages[u]?n.sums[u]:Us(h)),l=JSON.stringify({data:t,bank:r,sums:a,stamp:s}),c=JSON.stringify({body:l,check:Us(l)});return o.push(["previous",i?"":n?.head||""],["active",c]),{...e,bank:r,sums:a,head:c,writes:o,stamp:s}}function Dp(t,e){let n=t.get(e);if(!n)return null;let{body:i,check:s}=JSON.parse(n);if(Us(i)!==s)return null;let{data:r,bank:o,sums:a,stamp:l=0}=JSON.parse(i);if(!Array.isArray(o)||o.length!==Jn||!Array.isArray(a)||a.length!==Jn)return null;let c=o.map((h,u)=>h?t.get(Jh(u,h)):"");if(c.some((h,u)=>typeof h!=="string"||a[u]!==Us(h)))return null;return{data:r,head:n,bank:o,sums:a,pages:c,stamp:Number.isSafeInteger(l)?l:0}}function jh(t){let e=new Map;for(let n of["active","previous"]){let i=t?.getItem($i+":"+n);if(!i)continue;e.set(n,i);try{let{bank:s}=JSON.parse(JSON.parse(i).body);if(!Array.isArray(s)||s.length!==Jn)continue;s.forEach((r,o)=>{if(r!==1&&r!==2)return;let a=Jh(o,r);if(!e.has(a))e.set(a,t.getItem($i+":"+a))})}catch{}}return e}function Up(t,e){if(!t)throw Error("No local storage");for(let[n,i]of e)t.setItem($i+":"+n,i)}function Np(){return new Promise((t,e)=>{let n=indexedDB.open($i,1);n.onupgradeneeded=()=>n.result.createObjectStore("campaign"),n.onsuccess=()=>t(n.result),n.onerror=()=>e(n.error||Error("Storage unavailable")),n.onblocked=()=>e(Error("Campaign storage is in use"))})}function Fp(t){return new Promise((e,n)=>{let i=t.transaction("campaign","readonly"),s=i.objectStore("campaign"),r=s.getAllKeys(),o=s.getAll();i.oncomplete=()=>e(new Map(r.result.map((a,l)=>[a,o.result[l]]))),i.onabort=()=>n(i.error)})}function kp(t,e,n=void 0){return new Promise((i,s)=>{let r=t.transaction("campaign","readwrite"),o=r.objectStore("campaign"),a=!1,l=()=>{try{for(let[c,h]of e)o.put(h,c)}catch{r.abort()}};if(n===void 0)l();else{let c=o.get("active");c.onsuccess=()=>{if((c.result||null)!==n)a=!0,r.abort();else l()}}r.oncomplete=()=>i(!0),r.onabort=()=>s(a?Error("Campaign changed in another tab"):r.error)})}var pn=(t,e)=>Number.isInteger(t)&&t>=0&&t<=e,bn=(t,e,n)=>Number.isFinite(t)&&t>=e&&t<=n,Ns=(t)=>Array.isArray(t)&&t.length===3&&t.every((e)=>bn(e,-1.001,1.001))&&Math.abs(tt().fromArray(t).length()-1)<0.00001,Kn=(t)=>tt().fromArray(t),Op=(t,e)=>Ns(t)&&Ns(e)&&Math.abs(Kn(t).dot(Kn(e)))<0.0001,Bp=(t,e)=>t+e,zp=["elapsed","completedAt","credits","sent","trips","load","fees","tool","vehicle","view","altView","pitch","autoFit","grade","claimed","lift","jet","travel"];function pl(t){let e=t.flight;return{total:t.surface.total,cleaned:t.surface.cleaned,...Object.fromEntries(zp.map((n)=>[n,t[n]])),locker:t.held-t.load,found:t.found.slice(),ranks:t.ranks.slice(),up:t.up.toArray(),front:t.front.toArray(),bookmark:t.bookmark?[t.bookmark.n.toArray(),t.bookmark.f.toArray()]:null,flight:e?{a:e.a.toArray(),to:e.to.toArray(),look:e.look.toArray(),start:e.start,end:e.end,progress:e.progress,duration:e.duration}:null,relays:t.depots.slice(ai.length).map((n)=>n.toArray()),lines:t.lines.map((n)=>[n.n.toArray(),n.to]),packets:t.packets.map((n)=>[n.at,n.amount,n.meters])}}function Po(t){let e=pl(t),n=Zh(t.surface).pages,i=Us(JSON.stringify([e,n]));return JSON.stringify({game:"sunskim",version:2,data:e,terrain:n,check:i})}function Qh(t,e){if(!e||e.total!==t.surface.total||!pn(e.cleaned,e.total)||!Op(e.up,e.front)||!bn(e.elapsed,0,1e9)||!bn(e.completedAt,0,e.elapsed)||!bn(e.travel,0,100000000000)||!pn(e.credits,2*e.total)||!pn(e.sent,e.total)||!pn(e.fees,e.sent)||!pn(e.trips,e.sent)||!pn(e.locker,e.total)||!pn(e.tool,7)||!pn(e.vehicle,6)||!pn(e.view,2)||typeof e.altView!=="boolean"||typeof e.autoFit!=="boolean"||!bn(e.pitch,-1.27,0.88)||!bn(e.lift,0,100)||!bn(e.jet,0,1)||!pn(e.claimed,63))return!1;let{total:n,cleaned:i,ranks:s,grade:r}=e;if(r!==Nl(n,i)||hs[e.tool]>r||us[e.vehicle]>r||r===Je!==(i===n)||e.completedAt>0!==(r===Je))return!1;let o=r===Je?0:(i-Ve(n,r))/(Ve(n,r+1)-Ve(n,r));if((e.completedAt||e.elapsed)+0.1<(r+o)*Ul)return!1;if(!Array.isArray(s)||s.length!==Hs||!s.every((g)=>pn(g,Rn))||!pn(e.load,Di(r,s,e.vehicle))||!Array.isArray(e.found)||e.found.length!==72||!e.found.every((g)=>pn(g,1)))return!1;let a=s.reduce(Bp,0);if(a>Gs(n,i,r))return!1;let l=e.sent-e.fees+e.found.reduce(Bp,0)*ds+e.claimed.toString(2).replaceAll("0","").length*Gr;for(let g=0;g<a;g++)l-=ni(n,g);if(l!==e.credits)return!1;if(e.bookmark!==null&&(!Array.isArray(e.bookmark)||e.bookmark.length!==2||!Op(...e.bookmark)))return!1;if(e.flight!==null){let g=e.flight;if(!g||!Ns(g.a)||!Ns(g.to)||!Ns(g.look)||!bn(g.start,0,100)||!bn(g.end,0,60)||!bn(g.progress,0,1)||!bn(g.duration,1,36))return!1}if(!Array.isArray(e.relays)||e.relays.length>Ko(r)||!e.relays.every(Ns)||!Array.isArray(e.lines)||e.lines.length>Jo(r)||!Array.isArray(e.packets)||e.packets.length>192)return!1;let c=ai.concat(e.relays.map(Kn)),h=[],u=[],d=[];for(let g of e.lines){if(!Array.isArray(g)||g.length!==2||!Ns(g[0])||!Number.isInteger(g[1])||g[1]<-h.length||g[1]>=c.length)return!1;let v=Kn(g[0]),m=g[1],p=m<0?h[~m].n:c[m],w=an(v,p);if(w<9.999||w>Vs(r,s)+0.001)return!1;h.push({n:v,to:m,len:w}),d.push(0)}let f=e.load+e.locker+e.sent;for(let g of e.packets){if(!Array.isArray(g)||g.length!==3)return!1;let[v,m,p]=g;if(!pn(v,h.length-1)||!pn(m,n)||!m||!bn(p,0,h[v].len+0.001))return!1;if(d[v]+=m,d[v]>Ui(r,s))return!1;f+=m,u.push({at:v,amount:m,meters:p})}return f===i?{stations:c,lines:h,packets:u}:!1}function Hp(t,e,n){let i=Qh(t,e);if(!i)return null;let s=Lp(n);if(!s||!t.surface.validateBits(s))return null;let r=0,o=0;for(let a=0;a<6;a++){let l=Pp(s.subarray(a*qe/8,(a+1)*qe/8));if(r+=l,l===t.surface.counts[a])o|=1<<a}if(r!==e.cleaned||o!==e.claimed)return null;return{d:e,bits:s,freight:i}}function ml(t,e){try{if(typeof e!=="string"||!e.length||e.length>Zi)return null;let{game:n,version:i,data:s,terrain:r,check:o}=JSON.parse(e);if(n!=="sunskim"||i!==2||o!==Us(JSON.stringify([s,r])))return null;return Hp(t,s,r)}catch{return null}}function zy(t,e,n){t.warp(Kn(e.up),Kn(e.front));for(let s of zp)t[s]=e[s];t.found=e.found.slice(),t.ranks=e.ranks.slice(),t.locker=e.locker,t.depots=n.stations,t.lines=n.lines,t.packets=n.packets,t.networkVersion++,t.floor=Ei(t,t.up),t.done=t.surface.remaining===0,t.bookmark=e.bookmark?{n:Kn(e.bookmark[0]),f:Kn(e.bookmark[1])}:null;let i=e.flight;if(i)t.flight={a:Kn(i.a),to:Kn(i.to),look:Kn(i.look),start:i.start,end:i.end,progress:i.progress,duration:i.duration,label:e.load?"At the relay  ·  Hand over your load":"Back at the relay"};t.launch=t.launchId=t.scanTime=t.work=t.scanAge=t.rotation=t.lastGain=0,t.scanned=t.scannedCore=null,t.syncLevel(),t.aim()}function gl(t,e){if(!e||t.peers.size||!t.surface.restore(e.bits))return!1;return zy(t,e.d,e.freight),!0}var tu=(t,e)=>gl(t,ml(t,e));class eu{constructor(t){try{this.disk=t??window.localStorage}catch{}this.saved=this.recovered=!1,this.available=!!this.disk,this.last=null,this.serial=0,this.pending=Promise.resolve()}async open(t){let e;try{if(globalThis.indexedDB){let i=await Np();e=await Fp(i),this.db=i,this.dbHead=e.get("active")||null,this.available=!0}}catch{}let n;try{n=jh(this.disk)}catch{if(!this.db)this.available=!1}return this.restore(t,e,n)}load(t,e=null){try{return this.restore(t,null,e??jh(this.disk))}catch{if(!this.db)this.available=!1;return!1}}restore(t,e,n){let i=[];for(let s of[e,n])if(s)for(let r of["active","previous"])try{let o=Dp(s,r);if(o)i.push({state:o,source:s,which:r})}catch{}i.sort((s,r)=>r.state.stamp-s.state.stamp),this.localHead=n?.get("active")||null,this.localLast=i.find((s)=>s.source===n)?.state;for(let{state:s,source:r,which:o}of i)try{if(!gl(t,Hp(t,s.data,s.pages)))continue;if(this.last={...s,source:t.surface,generation:t.surface.initial},this.saved=this.available=!0,this.recovered=o==="previous",r===n&&this.db)this.localLast=this.last,this.last=null,this.save(t);return!0}catch{}return!1}writeLocalCheckpoint(t){if(this.localHead!==void 0&&(this.disk?.getItem($i+":active")||null)!==this.localHead)throw Error("Campaign changed in another tab");Up(this.disk,t.writes),this.localHead=t.head,this.localLast=t}save(t,e=!1){if(this.conflict)return!1;try{let n=pl(t),i=Zh(t.surface,this.last),s=Math.max(Date.now(),(this.last?.stamp||0)+1,(this.localLast?.stamp||0)+1),r=Kh(n,i,this.last,e,s);if(this.db){let o=++this.serial,a=this.dbHead;this.dbHead=r.head,this.pending=kp(this.db,r.writes,a).catch((l)=>{if(l?.message==="Campaign changed in another tab"&&!this.failedWrite)this.conflict=!0;if(this.failedWrite=!0,o!==this.serial)return!1;if(this.db=null,this.last=null,!this.conflict)try{let c=Array.from({length:Jn},(u,d)=>d),h=Kh(n,{...i,changed:c},this.localLast,e,r.stamp);return this.writeLocalCheckpoint(h),this.last=h,this.available=this.saved=!0,!0}catch{}return this.available=!1,this.onError?.(),!1})}else this.writeLocalCheckpoint(r),this.pending=Promise.resolve(!0);return t.surface.dirty.clear(),this.last=r,this.available=this.saved=!0,!0}catch(n){if(n?.message==="Campaign changed in another tab")this.conflict=!0;return this.available=!1,!1}}preferences(){let t={};try{t=JSON.parse(this.disk?.getItem($i+":prefs"))||{}}catch{}return{paint:Number.isInteger(t.paint)?t.paint:0,circuits:Array.from({length:6},(e,n)=>{let i=Array.isArray(t.circuits)?t.circuits[n]:0;return Number.isInteger(i)&&i>0&&i<=2147483647?i:0}),sound:t.sound!==!1,music:t.music!==!1,mirror:t.mirror===!0,sensitivity:bn(t.sensitivity,0.4,2.2)?t.sensitivity:1,scale:["auto","low","high"].includes(t.scale)?t.scale:"auto",motion:t.motion===void 0?!globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches:!!t.motion,touch:["auto","on","off"].includes(t.touch)?t.touch:"auto",deadzone:bn(t.deadzone,0.06,0.34)?t.deadzone:0.16,rumble:t.rumble!==!1,curve:["linear","soft","fine"].includes(t.curve)?t.curve:"soft",fixed:t.fixed===!0,invert:t.invert===!0,sprint:t.sprint===!0,contrast:t.contrast===!0,frameCap:[0,30,60,90,120].includes(t.frameCap)?t.frameCap:0,fps:t.fps===!0}}savePreferences(t){try{this.disk?.setItem($i+":prefs",JSON.stringify(t))}catch{}}}async function Vp(){let t=new ja,[e,n,i]=await Promise.all([t.loadAsync("./assets/sky.webp"),t.loadAsync("./assets/grain.webp"),fetch("./assets/fleet.bin").then(async(o)=>{if(!o.ok)throw Error("Missing fleet data");let a=await o.arrayBuffer();if(new Uint8Array(a)[0]===83)return a;return new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()})]);e.wrapS=n.wrapS=n.wrapT=Ua,n.anisotropy=2;let{meshes:s,track:r}=Hy(i);return{meshes:s,track:r,sky:e,grain:n}}function Hy(t){let e=new DataView(t),n=new TextDecoder,i=0,s=(h)=>{let u=n.decode(new Uint8Array(t,i,h)).replace(/\x00+$/,"");return i+=h,u},r=()=>(i+=4,e.getUint32(i-4,!0));if(s(4)!=="SKW1")throw Error("Invalid model header");let o=r(),a=new Map,l=Array.from({length:256},(h,u)=>jt.colorSpaceToWorking(new Dt(u/255,0,0),Ha).r);for(let h=0;h<o;h++){let u=s(16),d=r(),f=r(),g=new Int16Array(t,i,3*d),v=Float32Array.from(g,(E)=>E/1600);i+=d*6;let m=new Int8Array(t,i,3*d);i+=d*3;let p=new Uint8Array(t,i,d*4),w=new Float32Array(d*3),_=new Uint8Array(d),S=new Uint8Array(d);for(let E=0;E<d;E++){for(let L=0;L<3;L++)w[E*3+L]=l[p[4*E+L]];_[E]=p[4*E+3],S[E]=Ip.get(p[4*E]<<16|p[4*E+1]<<8|p[4*E+2])||0}i+=d*4,i+=i%2;let R=new Uint16Array(t,i,f);i+=f*2;let T=new Fe;T.setAttribute("position",new ce(v,3)),T.setAttribute("normal",new ce(m,3,!0)),T.setAttribute("color",new ce(w,3)),T.setAttribute("finish",new ce(_,1)),T.setAttribute("enamelZone",new ce(S,1)),T.setIndex(new ce(R,1)),T.computeBoundingSphere(),a.set(u,T)}if(i+800!==t.byteLength)throw Error("Invalid courier timeline");let c=Array.from({length:100},(h,u)=>[e.getFloat32(i+u*8,!0)*0.01,e.getFloat32(i+u*8+4,!0)]);return{meshes:a,track:c}}function Gp(t,e=0){let n=new Yn({vertexColors:!0,shininess:44,specular:3554885});return n.onBeforeCompile=(i)=>{if(i.uniforms.firmament={value:t},e)i.uniforms.enamelSwatches={value:ln[e].panels.map((s)=>new Dt(parseInt(s,16)))},i.vertexShader=`attribute float enamelZone; uniform vec3 enamelSwatches[4];
`+i.vertexShader.replace("#include <color_vertex>",`#include <color_vertex>
 if(enamelZone>.5) vColor.rgb=enamelSwatches[int(enamelZone)-1];`);i.vertexShader=`attribute float finish; varying float vFinish;
`+i.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 vFinish=finish;`),i.fragmentShader=`varying float vFinish; uniform sampler2D firmament;
`+i.fragmentShader.replace("#include <lights_phong_fragment>",`
      #include <lights_phong_fragment>
      float rough = vFinish>200.0 ? .35 : vFinish/200.0;
      material.specularStrength = mix(1.6,.24,rough);
      material.specularShininess = 9.+86.*(1.-rough)*(1.-rough);
      totalEmissiveRadiance += diffuseColor.rgb*max(0.,(vFinish-200.)/12.);
      float edge = 1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
      totalEmissiveRadiance += vec3(.095,.17,.27)*pow(edge,3.)*(1.-rough);
      vec3 glance=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      vec3 reflectedSky=texture2D(firmament,vec2(.5+atan(-glance.y,glance.x)/6.2831853,.5+asin(clamp(glance.z,-1.,1.))/3.14159265)).rgb;
      float gloss=pow(1.-rough,3.);
      totalEmissiveRadiance += reflectedSky*reflectedSky*(.32+.52*edge)*gloss;
    `)},n.customProgramCacheKey=()=>e?"enamel-v2":"flight-white-v2",n}function Wp(t){let e=new Hn({uniforms:{pano:{value:t}},side:dn,depthWrite:!1,vertexShader:`varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,fragmentShader:`uniform sampler2D pano; varying vec3 ray;
      void main(){
        vec3 n=normalize(ray);
        vec2 uv=vec2(.5+atan(-n.y,n.x)/6.2831853,.5+asin(clamp(n.z,-1.,1.))/3.14159265);
        // Longitude wraps from 1 to 0. Use the shortest UV differences so
        // the seam samples the same mip level as the surrounding stars.
        vec2 dx=dFdx(uv),dy=dFdy(uv);
        dx.x-=floor(dx.x+.5);
        dy.x-=floor(dy.x+.5);
        gl_FragColor=vec4(textureGrad(pano,uv,dx,dy).rgb,1.);
      }`}),n=new Se(new xo(485,52,32),e);return n.frustumCulled=!1,n.renderOrder=-100,n}var Ji=16,Dn=26;function Gy(t,e,n){let i=[],s=[],r=[],o=[],a=[],l=(d,f)=>i[(f+1)*(Dn+3)+d+1];for(let d=-1;d<=Dn+1;d++)for(let f=-1;f<=Dn+1;f++)i.push(Ie($n(t,(e+f/Dn)/Ji,(n+d/Dn)/Ji)));let c=tt(),h=tt();for(let d=0;d<=Dn;d++)for(let f=0;f<=Dn;f++){let g=l(f,d);if(s.push(g.x,g.y,g.z),c.subVectors(l(f,d+1),l(f,d-1)),h.subVectors(l(f+1,d),l(f-1,d)),c.cross(h).normalize(),r.push(c.x,c.y,c.z),o.push((e+f/Dn)/Ji,(n+d/Dn)/Ji),f<Dn&&d<Dn){let v=d*(Dn+1)+f,m=v+Dn+1;a.push(v,m,v+1,v+1,m,m+1)}}let u=new Fe;return u.setAttribute("position",new pe(s,3)),u.setAttribute("normal",new pe(r,3)),u.setAttribute("uv",new pe(o,2)),u.setIndex(a),u.computeBoundingSphere(),u}function Vy(t,e,n,i){let s=new Yn({color:16777215,specular:8571355,shininess:96,bumpMap:e});return s.onBeforeCompile=(r)=>{r.uniforms.layer={value:t},r.uniforms.grain={value:e},r.uniforms.firmament={value:n},r.uniforms.shade=i,r.vertexShader=`varying vec2 chartUV; varying vec3 point;
`+r.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      chartUV=uv; point=position;`),r.fragmentShader=`varying vec2 chartUV; varying vec3 point; uniform sampler2D layer, grain, firmament; uniform vec4 shade;
`+r.fragmentShader.replace("#include <color_fragment>",`
      vec3 d=abs(normalize(point));
      vec3 w=pow(d,vec3(5.));
      w/=dot(w,vec3(1.));
      vec3 noise=texture2D(grain,point.yz*.114).rgb*w.x+texture2D(grain,point.zx*.114).rgb*w.y+texture2D(grain,point.xy*.114).rgb*w.z;
      float loess=texture2D(layer,chartUV).r;
      float dusty=smoothstep(.412,.588,loess+(noise.r-.5)*.73+(noise.g-.5)*.43);
      float viewDistance=length(vViewPosition);
      float nearField=1.-smoothstep(15.,48.,viewDistance);
      vec2 panes=chartUV*152.;
      vec2 coord=abs(fract(panes+.5)-.5);
      vec2 pixel=max(fwidth(panes)*.65,vec2(.00015));
      vec2 paths=1.-smoothstep(vec2(.016)-pixel,vec2(.016)+pixel,coord);
      vec2 ribs=1.-smoothstep(vec2(.007)-pixel,vec2(.007)+pixel,coord);
      vec2 subcoord=abs(fract(panes*4.+.5)-.5);
      vec2 thread=(1.-smoothstep(vec2(.006)-pixel*3.,vec2(.006)+pixel*3.,subcoord))*max(vec2(0.),1.-pixel*21.);
      float variation=fract(dot(floor(4.*panes),vec2(.751,.342)));
      vec3 glass=mix(vec3(.002,.035,.085),vec3(.013,.135,.195),variation*.64+noise.b*.29);
      vec2 wires=abs(fract(panes*vec2(12.,27.)+.5)-.5);
      vec2 fiber=(1.-smoothstep(vec2(.032)-pixel*16.,vec2(.032)+pixel*16.,wires))*max(vec2(0.),1.-pixel*28.);
      glass+=vec3(.011,.046,.046)*max(fiber.x*.58,fiber.y*.46);
      glass+=vec3(.048,.11,.14)*step(.472,subcoord.x)*step(.412,subcoord.y)*nearField;
      glass+=vec3(.035,.09,.12)*max(thread.x,thread.y);
      glass=mix(glass,vec3(.91,.77,.44),max(paths.x,paths.y)*.88);
      glass=mix(glass,vec3(.033,.14,.19),max(ribs.x,ribs.y));
      vec3 dir=normalize(point);
      float high=texture2D(grain,vec2(point.x-point.y*.47,point.z+point.y*.52)*.031).g;
      float pores=texture2D(grain,vec2(point.x-point.y*.34,point.z+point.y*.53)*1.17).b;
      vec3 ash=vec3(.21,.124,.212);
      vec3 powder=vec3(.916,.524,.48);
      vec3 tint=mix(vec3(.84,.72,.96),vec3(1.,.966,.995),smoothstep(-.8,.76,dir.z));
      tint=mix(tint,vec3(1.075,.82,.666),smoothstep(.45,.93,dir.x));
      tint=mix(tint,vec3(.64,.85,1.12),smoothstep(.4,.96,-dir.x));
      tint=mix(tint,vec3(.83,1.,.92),smoothstep(.48,.88,-dir.y));
      vec3 pink=mix(ash,powder,clamp(noise.r*1.14+high*.51-.315,.015,.99));
      pink*=tint*(.67+noise.b*.35+pores*.19);
      pink*=.93+.105*smoothstep(.13,.78,high+sin(7.*high+noise.r*2.)*.07);
      vec3 edge=vec3(.13,.88,.77)*smoothstep(.27,.49,loess)*(1.-smoothstep(.49,.56,loess));
      diffuseColor.rgb=mix(glass,pink,dusty)+edge*.22;
      totalEmissiveRadiance+=glass*(1.-dusty)*.21;
    `).replace("#include <specularmap_fragment>",`
      float specularStrength=mix(.42,.011,dusty);
    `).replace("#include <normal_fragment_maps>",`
      // The grain texture stores physical elevation separately from color.
      float grainHeight=.047*noise.g+.007*pores;
      vec2 gradient=vec2(dFdx(grainHeight),dFdy(grainHeight))/max(vec2(.006),vec2(length(dFdx(point)),length(dFdy(point))));
      normal=perturbNormalArb(-vViewPosition,normal,clamp(gradient,vec2(-.54),vec2(.54))*dusty*nearField,faceDirection);
    `).replace("#include <envmap_fragment>",`
      vec3 glance=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      vec3 stars=texture2D(firmament,vec2(.5+atan(-glance.y,glance.x)/6.2831853,.5+asin(clamp(glance.z,-1.,1.))/3.14159265)).rgb;
      float edgeFactor=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
      float facing=clamp(dot(glance,dir)*4.,0.,1.);
      outgoingLight+=((.07+.49*edgeFactor)*stars*stars+vec3(.018,.071,.115)*edgeFactor)*facing*(1.-dusty);
      float contact=clamp(1.-length(point-shade.xyz)/max(shade.w,.01),0.,1.);
      outgoingLight*=1.-.63*contact*contact;
      float haze=smoothstep(21.,140.,viewDistance);
      outgoingLight=mix(outgoingLight,vec3(.182,.122,.197),.39*haze);
    `)},s}class nu{constructor(t,e,n,i){this.scene=t,this.renderer=n,this.charts=[],this.ambient={value:new ne},this.patches=[],this.box=new nl,this.tick=0;for(let s=0;s<6;s++){let r=new _r(null,vt,vt,co);r.magFilter=r.minFilter=bi;let o=new _r(null,vt,vt,co),a=Vy(r,e,i,this.ambient);this.charts.push({mask:r,mat:a,source:o});for(let l=0;l<Ji;l++)for(let c=0;c<Ji;c++)this.patches.push({x:c,y:l,f:s,n:$n(s,(c+0.5)/Ji,(l+0.5)/Ji),mat:a})}}stream(t,e){let n=Math.min(254,Math.sqrt(2*bt*(12+e))+52);if(this.last&&Math.abs(n-this.span)<5&&this.last.distanceToSquared(t)<(6/bt)**2)return;this.last=t.clone(),this.span=n,this.tick++;for(let i of this.patches){let s=t.distanceToSquared(i.n)<(n/bt)**2;if(s&&!i.mesh)i.mesh=new Se(Gy(i.f,i.x,i.y),i.mat),i.mesh.receiveShadow=!0,this.scene.add(i.mesh);if(!i.mesh)continue;if(i.mesh.visible=s,s)i.seen=this.tick;else if(this.tick-i.seen>9)this.scene.remove(i.mesh),i.mesh.geometry.dispose(),i.mesh=null}}update(t,e,n,i){this.stream(e,n);let s=Ie(e,n);if(this.ambient.value.set(s.x,s.y,s.z,i),t.revision===this.revision&&t===this.surface)return;let r=t!==this.surface||this.initial!==t.initial;for(let o=0;o<this.charts.length;o++){let{mask:a,source:l}=this.charts[o],c=t.rects[o];if(r)l.image.data=a.image.data=t.mask.subarray(o*qe,(o+1)*qe),a.needsUpdate=!0;else if(c)this.box.min.set(c.x,c.y),this.box.max.set(c.x1,c.y1),this.renderer.copyTextureToTexture(l,a,this.box,this.box.min);t.rects[o]=null}this.revision=t.revision,this.initial=t.initial,this.surface=t}}function Xp(t){let e=Gp(t.sky),n=[e];function i(s,r,o=0,a=0,l=0){if(!t.meshes.has(s))throw Error("Missing geometry: "+s);let c=new Se(t.meshes.get(s),e);return c.position.set(o,-a,l),c.castShadow=c.receiveShadow=!0,c.name=s,r.add(c),c}return i.finish=(s)=>n[s]??=Gp(t.sky,s),i}var qp={version:2,format:"SKM1",units:"cm",axes:["+X forward","+Y right","+Z up"],origin:[0,0,0],notes:["Body key and moving part keys are bare file stems under MediaData/Fleet. Body and root have unit scale. Mount coordinates are final body-local coordinates. Apply each uniform scale to the moving mesh only.","Wheel local +Y points out. For Y<0 set sign=-1, otherwise +1 (including the trike's centre wheel). Yaw about Z by pi if left, plus steering input times steerRad for front wheels (X>0). Roll first in local Y by sign * travelCm / spinRadiusCm.","Each disc or rotor spins in local Z. Multiply phase by the matching entry of spinSign. Brush work speed 19 rad/s, lift fans 21 rad/s in motion or 3 at idle. Web mirrors Y, yaw and Z spin.","contactCm is the nominal centre of the cleaning footprint on the ground plane. Wheel and bristle contact is Z=0. Floating bodies include static ride height. probeXYCm are suggested half-spans for terrain alignment.","sizeCm is the rounded design envelope (length, width, height above ground). Camera vectors are local eye and aim points at 16:9 and 76 degrees horizontal FOV. boomCm gives suggested chase and raised boom lengths for orbit cameras."],parts:{wheel:{axis:"Y",radiusCm:34},brush:{axis:"Z",radiusCm:50.5},fan:{axis:"Z",radiusCm:66.5}},vehicles:[{id:1,name:"Bumble",key:"buggy",mode:"wheel",sizeCm:[330,210,130],contactCm:[140,0,0],probeXYCm:[74,77],steerRad:0.255,bankRad:0,wheels:{key:"wheel",scale:1,spinRadiusCm:34,mounts:[[-75,-76,34],[-75,76,34],[57,-76,34],[57,76,34]]},discs:{key:"brush",scale:1,spinRadiusCm:50.5,mounts:[[140,-52.5,10],[140,52.5,10]],spinSign:[1,-1]},rotors:null,camera:{hfov:76,chase:[[-520,0,420],[155,0,50]],clean:[[-220,0,735],[115,0,55]],boomCm:[625,838]}},{id:2,name:"Manta",key:"hover",mode:"hover",sizeCm:[440,500,150],contactCm:[155,0,0],probeXYCm:[154,191],steerRad:0,bankRad:0.1134464,wheels:null,discs:null,rotors:{key:"fan",scale:1,spinRadiusCm:66.5,mounts:[[-4,-146,82],[-4,146,82]],spinSign:[-1,1]},camera:{hfov:76,chase:[[-705,0,520],[195,0,45]],clean:[[-440,0,910],[135,0,50]],boomCm:[785,1041]}},{id:3,name:"Kestrel",key:"scout",mode:"wheel",sizeCm:[350,180,125],contactCm:[151,0,0],probeXYCm:[83,48],steerRad:0.28,bankRad:0,wheels:{key:"wheel",scale:1,spinRadiusCm:34,mounts:[[-103,0,34],[63,-70,34],[63,70,34]]},discs:{key:"brush",scale:1,spinRadiusCm:50.5,mounts:[[151,0,10]],spinSign:[1]},rotors:null,camera:{hfov:76,chase:[[-500,0,410],[145,0,48]],clean:[[-230,0,700],[95,0,50]],boomCm:[600,805]}},{id:4,name:"Mule",key:"hauler",mode:"wheel",sizeCm:[430,230,165],contactCm:[177,0,0],probeXYCm:[119,88],steerRad:0.235,bankRad:0,wheels:{key:"wheel",scale:1,spinRadiusCm:34,mounts:[[-145,-88,34],[-145,88,34],[-50,-88,34],[-50,88,34],[91,-88,34],[91,88,34]]},discs:{key:"brush",scale:1,spinRadiusCm:50.5,mounts:[[177,-52.5,10],[177,52.5,10]],spinSign:[1,-1]},rotors:null,camera:{hfov:76,chase:[[-650,0,530],[165,0,60]],clean:[[-315,0,900],[115,0,60]],boomCm:[760,1000]}},{id:5,name:"Strata",key:"combine",mode:"wheel",sizeCm:[480,360,185],contactCm:[206,0,0],probeXYCm:[113,110],steerRad:0.2,bankRad:0,wheels:{key:"wheel",scale:1.4,spinRadiusCm:47.6,mounts:[[-120,-110,47.6],[-120,110,47.6],[88,-110,47.6],[88,110,47.6]]},discs:{key:"brush",scale:1.1,spinRadiusCm:55.55,mounts:[[206,-114,11],[206,0,11],[206,114,11]],spinSign:[1,-1,1]},rotors:null,camera:{hfov:76,chase:[[-750,0,570],[195,0,65]],clean:[[-355,0,1030],[130,0,70]],boomCm:[855,1140]}},{id:6,name:"Aurora",key:"skimmer",mode:"hover",sizeCm:[500,680,160],contactCm:[165,0,0],probeXYCm:[160,245],steerRad:0,bankRad:0.1,wheels:null,discs:null,rotors:{key:"fan",scale:0.8,spinRadiusCm:53.2,mounts:[[54,-108,74],[54,108,74],[-68,-222,82],[-68,222,82]],spinSign:[-1,1,1,-1]},camera:{hfov:76,chase:[[-835,0,610],[215,0,60]],clean:[[-465,0,1090],[155,0,65]],boomCm:[930,1240]}}]};var iu={version:2,units:"cm",axes:{forward:"+X",right:"+Y",up:"+Z"},character:{description:"SKM1 coordinates are absolute in the character bind pose. All six joints rotate independently around their own pivots in character space.",floor:[0,0,0],standingHeight:190,eyeHeight:173,pivots:{body:[0,0,121],helmet:[2,0,171],legL:[0,-10,94],legR:[0,10,94],armL:[0,-22,143],armR:[0,22,143]},grip:[34,25,113],gripRelativeToArmRPivot:[34,3,-30],gripPitchYawRollDegrees:[-11,0,-1],workingShoulderMinPitchDegrees:-28,workingShoulderRollDegrees:-2,mount:"Mount the complete tool at grip in character space, then rotate the assembly around armR. A pivot-parented grip uses gripRelativeToArmRPivot instead. For first person, mount glove and both tool halves together, with no additional grip rotation."},firstPerson:{gloveOrigin:[0,0,0],inspectionGrip:[37,20.7,-19],inspectionPitchYawRollDegrees:[-7,-7.6,-5],inspectionWorkingGripDelta:[4,-3.5,0.88],inspectionWorkingPitchDeltaDegrees:-3.7,inspectionHorizontalFovDegrees:90},tools:[{index:0,name:"Whisk field broom",pivot:[72,0,7],axis:"+Y",tip:[81,0,7]},{index:1,name:"Spin mop",pivot:[62,0,7],axis:"+X",tip:[77,0,7]},{index:2,name:"Vortex suction",pivot:[29,0,7],axis:"+X",tip:[68,0,7]},{index:3,name:"Sun lance",pivot:[55,0,7],axis:"+X",tip:[80,0,7]},{index:4,name:"Split wide bristle broom",pivot:[80,0,7],axis:"+Y",tip:[88,0,7]},{index:5,name:"Twin axial extractor",pivot:[41,0,7],axis:"+X",tip:[74,0,7]},{index:6,name:"Magnetic rake",pivot:[67,0,7],axis:"+Y",tip:[83,0,7]},{index:7,name:"Solar plasma finishing array",pivot:[64,0,7],axis:"+X",tip:[85,0,7]}]};var Ki=[null,...qp.vehicles],Fs=ge/180;function mn(t,e=0,n=0,i=0){let s=new sn;return s.position.set(e,-n,i),t.add(s),s}function gn(t,e,n,i=0,s=e){t.position.copy(Ie(e,i)),t.quaternion.copy(Tr(n,s))}function vn(t,e,n,i=0,s=0,r=0){let o=new Se(e,n);return o.position.set(i,-s,r),o.castShadow=o.receiveShadow=!n.isMeshBasicMaterial,t.add(o),o}function ji(t,e=!0){return e?new Yn({color:t,shininess:30}):new Pn({color:t})}function Yp(t,e,n,i,s,r){let o=mn(t,i,s,r);return e(n,o,-i,-s,-r),o.rotation.order="ZYX",o}class $p{constructor(t,e,n){this.root=mn(t),this.chassis=mn(this.root),this.discs=[],this.wheels=[],this.id=n;let i=this.spec=Ki[n];e(i.key,this.chassis);let s=i.wheels;if(s)for(let[o,a,l]of s.mounts){let c=e(s.key,this.chassis,o/100,a/100,l/100);c.scale.setScalar(s.scale),c.rotation.order="ZYX",this.wheels.push({wheel:c,side:a<0?-1:1,front:o>0})}let r=i.discs||i.rotors;r.mounts.forEach(([o,a,l],c)=>{let h=e(r.key,this.chassis,o/100,a/100,l/100);h.scale.setScalar(r.scale),this.discs.push({o:h,sign:-r.spinSign[c]})}),this.normal=tt(),this.spin=0,this.rise=0}update(t,e,n){let i=this.spec.mode==="hover",{up:s,front:r}=t,o=t.right,a=this.spec.probeXYCm[0]/100,l=this.spec.probeXYCm[1]/100,c=[];for(let T of[1,-1])for(let E of[-1,1])c.push(Ie(we(we(s,r,T*a),o,E*l)));let[h,u,d,f]=c,g=h.clone().add(u).sub(d).sub(f),v=h.clone().add(d).sub(u).sub(f),m=g.cross(v).normalize().lerp(s,Tt((t.lift-t.floor)/1.2+(i?0.32:0),0,1)).normalize(),p=this.warp!==t.id||this.normal.dot(s)<0.87;this.warp=t.id,this.normal.lerp(m,p?1:yn(18,e)).normalize();let w=Ie(s),_=c.map((T)=>T.sub(w).dot(this.normal)),S=i?Math.max(0.12,Math.max(..._)+0.14):0.14*_.reduce((T,E)=>T+E)+0.44*Math.max(..._);S+=(i?0.14:0)*Tt(t.lift,0,1),this.rise+=(S-this.rise)*(p?1:yn(18,e)),gn(this.root,s,r,this.rise+t.lift,this.normal),this.chassis.rotation.x=t.lean*this.spec.bankRad,this.chassis.position.z=i?0.065+0.06*Math.sin(n*2.5):-t.kick*0.04,this.spin+=t.velocity.dot(r)*e/(this.spec.wheels?.spinRadiusCm/100||1);for(let{wheel:T,side:E,front:L}of this.wheels)T.rotation.z=(E<0?ge:0)-(L?t.lean*this.spec.steerRad:0),T.rotation.y=this.spin*E;let R=i?t.velocity.lengthSq()>0.01||t.working?21:3:t.working?19:1.4;for(let{o:T,sign:E}of this.discs)T.rotation.z+=E*e*R}}class vl{constructor(t,e,n){this.camera=e,this.palette=n.finish,this.parts=[],this.paint=0;let i=(...a)=>{let l=n(...a);return this.parts.push(l),l},s=this.pilot=mn(t),{pivots:r,gripRelativeToArmRPivot:o}=iu.character;for(let[a,l]of Object.entries(r))this[a==="body"?"chest":a]=Yp(s,i,a,...l.map((c)=>c/100));if(this.grip=mn(this.armR,...o.map((a)=>a/100)),this.grip.rotation.set(-Fs,11*Fs,0,"ZYX"),this.hand=mn(e||new sn),this.hand.quaternion.copy(Tr(tt(0,0,-1),tt(0,1,0))),this.mount=mn(this.hand),e)i("glove",this.mount);this.mount.traverse((a)=>{a.castShadow=a.receiveShadow=!1}),this.armament=iu.tools.map(({index:a,pivot:l,axis:c,tip:h})=>{let u=mn(this.grip);i("tool"+a,u);let d=Yp(u,i,"tool"+a+"spin",...l.map((f)=>f/100));return{tool:u,spin:d,tip:mn(u,...h.map((f)=>f/100)),axis:c==="+Y"?"y":"x"}}),this.fleet=Ki.map((a,l)=>l?new $p(t,i,l):null),this.activity=this.rotation=0,this.tip=tt()}update(t,e,n,i){let s=t.paint||0;if(s!==this.paint){let f=this.palette(s);for(let g of this.parts)g.material=f;this.paint=s}let r=!!this.camera&&!t.vehicle&&t.view===1&&!t.flight;this.activity+=((t.working?1:0)-this.activity)*yn(17,e),this.rotation+=e*(this.activity*28+1.6),this.pilot.visible=!r&&!t.vehicle,this.hand.visible=r;for(let f=1;f<this.fleet.length;f++){let g=this.fleet[f];if(g.root.visible=t.vehicle===f,g.root.visible)g.update(t,e,n),g.root.updateWorldMatrix(!0,!1),this.tip.set(g.spec.contactCm[0]/100,0,0.28).applyMatrix4(g.root.matrixWorld)}if(t.vehicle)return;let o=Math.min(1.18,t.velocity.length()/4.8),a=t.travel*3.29,l=Math.sin(a)*o,c=Tt((t.lift-t.floor)*5,0,1),h=Math.sin(n*2.2)*0.007*i,u=this.armament[t.tool];for(let f of this.armament)f.tool.visible=f===u;let d=r?this.mount:this.grip;if(u.tool.parent!==d)d.add(u.tool),u.tool.traverse((f)=>{f.castShadow=f.receiveShadow=!r});if(r){let f=Math.tan(this.camera.fov*Fs*0.5),g=Math.min(0.207,f*this.camera.aspect*0.465);this.hand.position.set(g-0.014*this.activity+i*0.006*l,-0.325*f+h+0.007*Math.cos(2*a)*i*o,-0.37-this.activity*0.017),this.hand.scale.setScalar(Tt(this.camera.aspect*0.95,0.48,1)),this.mount.rotation.set(-5*Fs,7*Fs+0.051*this.activity,7.6*Fs+0.012*this.activity*Math.sin(16*n),"ZYX")}else{let f=(Math.abs(l)*0.022+h)*i;gn(this.pilot,t.up,t.front,t.lift+f),this.chest.rotation.set(t.lean*0.035,0.019+0.043*o,l*0.039),this.helmet.rotation.set(t.lean*0.029,-t.pitch*0.53+h,0.014*Math.sin(n)),this.legL.rotation.set(0.08*c,-0.36*l-0.44*c,0),this.legR.rotation.set(-0.08*c,0.36*l+0.33*c,0);let g=Math.cos(a)*o*(1-c);this.legL.position.z=0.94-f+0.048*Math.max(0,g),this.legR.position.z=0.94-f+0.048*Math.max(0,-g),this.armL.rotation.set(0.21*c,0.3*l-0.36*c,-h*2),this.armR.rotation.set(0.0349,Math.min(28*Fs,0.047-t.pitch*0.25-0.035*l-0.043*this.activity*Math.sin(n*14)),this.activity*0.112*Math.sin(n*7))}u.spin.rotation[u.axis]=this.rotation*(u.axis==="y"?1:-1),u.tip.getWorldPosition(this.tip)}}function _l(t,e=!1){let n=t[0].index!==null,i=new Set(Object.keys(t[0].attributes)),s=new Set(Object.keys(t[0].morphAttributes)),r={},o={},a=t[0].morphTargetsRelative,l=new Fe,c=0;for(let h=0;h<t.length;++h){let u=t[h],d=0;if(n!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let f in u.attributes){if(!i.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+f+'" attribute exists among all geometries, or in none of them.'),null;if(r[f]===void 0)r[f]=[];r[f].push(u.attributes[f]),d++}if(d!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(a!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let f in u.morphAttributes){if(!s.has(f))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;if(o[f]===void 0)o[f]=[];o[f].push(u.morphAttributes[f])}if(e){let f;if(n)f=u.index.count;else if(u.attributes.position!==void 0)f=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,f,h),c+=f}}if(n){let h=0,u=[];for(let d=0;d<t.length;++d){let f=t[d].index;for(let g=0;g<f.count;++g)u.push(f.getX(g)+h);h+=t[d].attributes.position.count}l.setIndex(u)}for(let h in r){let u=Zp(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(let h in o){let u=o[h][0].length;if(u===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let d=0;d<u;++d){let f=[];for(let v=0;v<o[h].length;++v)f.push(o[h][v][d]);let g=Zp(f);if(!g)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(g)}}return l}function Zp(t){let e,n,i,s=-1,r=0;for(let c=0;c<t.length;++c){let h=t[c];if(e===void 0)e=h.array.constructor;if(e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(n===void 0)n=h.itemSize;if(n!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(i===void 0)i=h.normalized;if(i!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1)s=h.gpuType;if(s!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*n}let o=new e(r),a=new ce(o,n,i),l=0;for(let c=0;c<t.length;++c){let h=t[c];if(h.isInterleavedBufferAttribute){let u=l/n;for(let d=0,f=h.count;d<f;d++)for(let g=0;g<n;g++){let v=h.getComponent(d,g);a.setComponent(d+u,g,v)}}else o.set(h.array,l);l+=h.count*n}if(s!==void 0)a.gpuType=s;return a}var Kp=tt(0,0,1),Pe=12175818,oe=1648177,Un=16472356,ci=15986144,Lo=7077851,Do=new Yn({vertexColors:!0,shininess:65,specular:5396841});function Uo(t){let e=[];function n(l,c,h,u,d,f){let g=l.index?l.toNonIndexed():l;if(f)g.applyQuaternion(f);g.translate(h,u,d),g.deleteAttribute("uv");let v=new Float32Array(g.attributes.position.count*3),m=new Dt(c);for(let p=0;p<v.length;p+=3)m.toArray(v,p);g.setAttribute("color",new ce(v,3)),e.push(g)}t({add:n,disc:(l,c,h,u,d,f,g,v=20)=>n(new fn(f,d,g,v).rotateX(Math.PI/2),l,c,h,u),box:(l,c,h,u,d,f,g,v=0)=>n(new Xi(d,f,g).rotateZ(v),l,c,h,u),bar:(l,c,h,u)=>{let d=c.clone().lerp(h,0.5),f=h.clone().sub(c);n(new fn(u,u,f.length(),7),l,d.x,d.y,d.z,new rn().setFromUnitVectors(tt(0,1,0),f.normalize()))},hoop:(l,c,h,u,d,f,g=0)=>n(new yo(d,f,6,38).rotateX(g),l,c,h,u)});let a=_l(e);for(let l of e)l.dispose();return a}var qy=Uo(({disc:t,box:e,bar:n,hoop:i})=>{t(oe,0,0,0.01,0.159,0.204,0.16,8),t(ci,0,0,0.111,0.203,0.146,0.07,8),t(Un,0,0,0.151,0.11,0.106,0.021),e(Pe,0.113,0,-0.06,0.14,0.26,0.111),e(oe,0.193,0,-0.066,0.052,0.224,0.092);for(let s of[-1,1]){e(Lo,0.221,s*0.054,-0.066,0.005,0.061,0.038),n(oe,tt(0,s*0.132,0),tt(0,s*0.4,0.077),0.052),i(ci,0,s*0.366,0.065,0.169,0.034),i(oe,0,s*0.366,0.039,0.17,0.017),t(Pe,0,s*0.366,0.046,0.035,0.051,0.064);for(let r=0;r<5;r++){let o=2*Math.PI*r/5;e(oe,0.081*Math.cos(o),s*0.366+0.081*Math.sin(o),0.052,0.123,0.034,0.019,o)}e(Un,-0.153,s*0.116,0.023,0.149,0.055,0.063),e(Pe,-0.215,s*0.116,0.112,0.031,0.02,0.15)}t(oe,0,0,-0.125,0.122,0.092,0.081),i(Lo,0,0,-0.166,0.095,0.015)}),Yy=Uo(({disc:t,box:e,bar:n,hoop:i})=>{t(oe,0,0,-0.45,1.72,1.72,1.34,28),t(ci,0,0,0.265,1.76,1.7,0.18,28),t(Pe,0,0,0.51,1.49,1.39,0.34),t(oe,0,0,0.875,1.37,0.94,0.41),t(ci,0,0,1.54,0.88,0.81,0.94,14);for(let s=0;s<12;s++){let r=s*Math.PI/6,o=Math.cos(r),a=Math.sin(r);if(n(Pe,tt(1.43*o,1.43*a,0.47),tt(0.89*o,0.89*a,1.8),0.077),e(s%3?oe:Un,o*1.52,a*1.52,0.49,0.267,0.165,0.299,r),s%3===0)n(oe,tt(0.77*o,0.77*a,2.14),tt(0.315*o,0.315*a,5.8),0.086),n(Pe,tt(0.65*o,0.65*a,3.16),tt(0.35*a,-0.35*o,5.03),0.044);e(oe,o*0.864,a*0.864,1.54,0.11,0.245,0.52,r)}for(let[s,r,o,a]of[[2.03,0.974,0.19,oe],[2.21,0.997,0.13,Un],[2.39,0.912,0.18,ci],[2.64,0.71,0.38,Pe],[3.88,0.27,2.45,oe],[4.97,0.39,0.15,Un],[5.19,0.38,0.22,ci],[5.52,0.32,0.54,Pe],[5.93,0.58,0.32,oe],[6.13,0.56,0.11,Lo],[6.24,0.59,0.11,ci]])t(a,0,0,s,r,r,o);i(Pe,0,0,2.64,1.01,0.034),i(Pe,0,0,2.96,1.01,0.034);for(let s=0;s<8;s++){let r=s*Math.PI/4,o=Math.cos(r),a=Math.sin(r);n(Pe,tt(1.01*o,1.01*a,2.29),tt(1.01*o,1.01*a,2.99),0.025)}}),$y=Uo(({disc:t,box:e,bar:n,hoop:i})=>{t(oe,0,0,-0.67,0.34,0.31,0.96),t(Pe,0,0,-0.24,0.33,0.51,0.29),t(Lo,0,0,0,0.39,0.39,0.28,12);for(let s=0;s<3;s++){let r=0.46+s*0.75,o=1.12+0.34*s;i([Un,Pe,ci][s],0,0,0,o,0.055,r),i(oe,0,0,0.063,o,0.025,r);for(let a=0;a<6;a++){let l=a*Math.PI/3,c=tt(o*Math.cos(l),o*Math.sin(l)*Math.cos(r),o*Math.sin(l)*Math.sin(r));if(e(a%2?oe:Un,c.x,c.y,c.z,0.155,0.155,0.164,l),s===0)n(Pe,tt(0,0,0),c,0.021)}}});function jp(t,e,n){vn(t,Yy,n);let i=vn(t,$y,n,0,0,7.33);return i.rotation.x=0.14*Math.sin(e),i}var Zy=Uo(({disc:t,box:e,bar:n,hoop:i})=>{for(let[s,r,o,a]of[[-0.14,0.57,0.42,oe],[0.09,0.59,0.12,ci],[0.19,0.51,0.1,Un],[0.28,0.44,0.11,oe],[0.36,0.4,0.045,Pe],[0.41,0.34,0.05,Lo],[0.47,0.36,0.07,oe],[1.22,0.345,0.07,oe],[1.28,0.41,0.08,ci],[1.35,0.35,0.06,Un],[1.4,0.27,0.06,oe]])t(a,0,0,s,r,r,o,20);for(let s=0;s<12;s++){let r=s*Math.PI/6,o=Math.cos(r),a=Math.sin(r);if(e(s%3?Pe:Un,0.53*o,0.53*a,0.168,0.099,0.127,0.104,r),t(oe,0.55*o,0.55*a,0.234,0.022,0.022,0.033,6),s%3)continue;n(Pe,tt(0.5*o,0.5*a,0.22),tt(0.39*o,0.39*a,0.57),0.046),n(oe,tt(0.39*o,0.39*a,0.56),tt(0.39*o,0.39*a,1.19),0.049),e(Pe,0.427*o,0.427*a,0.85,0.041,0.048,0.48,r),e(Un,0.397*o,0.397*a,1.15,0.116,0.129,0.11,r),n(Pe,tt(0.39*o,0.39*a,1.17),tt(0.32*o,0.32*a,1.32),0.036)}i(oe,0,0,0.55,0.394,0.025),i(Pe,0,0,1.118,0.394,0.024)}),Jy=Uo(({disc:t,box:e,bar:n,hoop:i})=>{t(oe,0,0,0.036,0.308,0.275,0.068),t(oe,0,0,0.66,0.252,0.305,0.072);for(let s=0;s<6;s++){let r=s*Math.PI/3,o=Math.cos(r),a=Math.sin(r);n(Un,tt(0.29*o,0.29*a,0.035),tt(0.24*o,0.24*a,0.19),0.027),n(Un,tt(0.24*o,0.24*a,0.52),tt(0.29*o,0.29*a,0.673),0.027),e(oe,0.22*o,0.22*a,0.356,0.068,0.047,0.47,r),e(Pe,0.26*o,0.26*a,0.356,0.022,0.023,0.28,r),i(s===0||s===5?Pe:oe,0,0,0.13+s*0.089,0.246,0.012)}}),Jp=new Pn({color:16763721}),Ky=new fn(0.197,0.198,0.61,18).rotateX(Math.PI/2),jy=new fn(0.146,0.209,0.109,18).rotateX(Math.PI/2);function Qp(t){vn(t,Zy,Do);let e=vn(t,Jy,Do,0,0,0.504);return vn(e,Ky,Jp,0,0,0.35),vn(t,jy,Jp,0,0,1.48),e}var Qy=tt(),tb=tt();function tm(t,e){let n=e.clone().sub(t).normalize(),i=t.clone().add(e).projectOnPlane(n).normalize();return Tr(n,i)}function eb(t,e){let n=tm(t,e),i=t.clone().lerp(e,0.5).addScaledVector(Kp.clone().applyQuaternion(n),-0.8);return new se().compose(i,n,tt(t.distanceTo(e)/4,1,1))}function su(t,e,n){return t.distanceToSquared(e.up)<(n/bt)**2}class ru{constructor(t,e){this.scene=t,this.mesh=e,this.template=e("belt",new sn),this.payload=[],this.drones=[];for(let n=0;n<3;n++){let i=vn(t,qy,Do),s=vn(i,new fn(0.027,0.027,0.014,10).rotateZ(Math.PI/2),ji(8978415,!1),0.222,0,-0.064);this.drones.push({base:i,lens:s})}this.lines=[],this.depots=[],this.temp=new Me}deck(t){let e=new qi(this.template.geometry,this.template.material,t);return e.castShadow=e.receiveShadow=!0,e}add(t,e){let{knots:n,count:i,dir:s}=Gh(t,e),r=n.map((h)=>Ie(h.n,h.h)),o=this.deck(i),a=[];for(let h=0;h<i;h++)o.setMatrixAt(h,eb(r[h],r[h+1])),a.push(tm(r[h],r[h+1]));this.scene.add(o);let l=this.mesh("hopper",this.scene);gn(l,e.n,s.clone().negate(),0,oi(e.n,0.83));let c=n[Math.floor(i/2)].n;return{deck:o,inlet:l,points:r,joins:a,n:e.n,c,r:e.len*0.55+86}}rebuild(t){for(let e of this.lines)this.scene.remove(e.inlet,e.deck),e.deck.dispose();for(let e of this.depots)this.scene.remove(e.root);this.lines=t.lines.map((e)=>this.add(t,e)),this.depots=t.depots.slice(6).map((e)=>{let n=this.mesh("beacon",this.scene);return gn(n,e,he(e),0,oi(e,0.72)),{root:n,n:e}}),this.version=t.networkVersion,this.source=t}update(t,e,n){if(this.version!==t.networkVersion||this.source!==t)this.rebuild(t);for(let s of this.depots)s.root.visible=su(s.n,t,104);for(let s of this.lines)s.deck.visible=su(s.c,t,s.r),s.inlet.visible=su(s.n,t,86);let i=0;for(let s of t.packets){let r=this.lines[s.at];if(!r||!r.deck.visible)continue;let o=t.lines[s.at],a=r.joins.length,l=Math.min(7,1+Math.floor(Math.log10(s.amount)));for(let c=0;c<l&&i<90;c++){let h=(s.meters-0.83*c)/o.len*a;if(h<0)continue;let u=Tt(Math.floor(h),0,a-1),d=this.payload[i]??=this.mesh("ore",this.scene);i++,d.visible=!0,d.quaternion.copy(r.joins[u]),d.position.copy(r.points[u]).lerp(r.points[u+1],h-u),d.position.addScaledVector(tb.copy(Kp).applyQuaternion(d.quaternion),0.007)}}for(let s=i;s<this.payload.length;s++)this.payload[s].visible=!1;this.drones.forEach(({base:s},r)=>{if(!(r<t.assistants&&!t.done&&!t.flight)){s.visible=!1;return}let a=r===2?0:r?1:-1,l=we(we(t.up,t.right,a*(t.vehicle?3.15:1.79)),t.front,r===2?-2.6:1.06),c=t.helpers[r],h=t.working&&c&&c.dot(t.up)>=Math.cos(Ws(t.grade,t.ranks)/bt)?c:l,u=Ie(h,(t.vehicle?1.84:1.32)+t.lift*0.35+0.105*Math.sin(e*3.05+r*2.7)),d=!s.visible||this.id!==t.id||u.distanceToSquared(s.position)>9025;s.visible=!0,s.position.lerp(u,d?1:yn(8.25,n));let f=Qy.copy(s.position).normalize(),g=Re(t.front,f);s.quaternion.copy(Tr(g,f)),s.rotateY(t.working?0.21:0.08)}),this.id=t.id}}class ou{constructor(t){this.feet={value:new D},this.head={value:new D},this.radius={value:0},this.reach={value:0},this.paint=this.material(t)}material(t){let{feet:e,head:n,radius:i,reach:s}=this,r=t.clone();return r.transparent=!0,r.customProgramCacheKey=()=>t.customProgramCacheKey()+"-cover",r.onBeforeCompile=(o)=>{t.onBeforeCompile(o),Object.assign(o.uniforms,{pilotFoot:e,pilotHead:n,pilotWidth:i,pilotReach:s}),o.fragmentShader=`uniform vec3 pilotFoot, pilotHead; uniform float pilotWidth, pilotReach;
`+o.fragmentShader.replace("#include <clipping_planes_fragment>",`
        #include <clipping_planes_fragment>
        float cut=smoothstep(.29,.56,vViewPosition.z);
        if(pilotWidth>0. && vViewPosition.z<max(pilotHead.z,pilotFoot.z)+pilotReach+.25) {
          // Find the closest point on the projected pilot. Interpolating
          // reciprocal depth keeps obstacles beyond the suit visible.
          vec2 foot=pilotFoot.xy/pilotFoot.z;
          vec2 span=pilotHead.xy/pilotHead.z-foot;
          vec2 p=vViewPosition.xy/vViewPosition.z-foot;
          float t=clamp(dot(p,span)/max(.00001,dot(span,span)),0.,1.);
          float depth=1./mix(1./pilotFoot.z,1./pilotHead.z,t);
          float separation=length(p-span*t)*vViewPosition.z;
          float edge=smoothstep(pilotWidth,pilotWidth+.52,separation);
          edge*=smoothstep(.13,.43,vViewPosition.z/depth);
          float behind=smoothstep(.025,.25,vViewPosition.z-depth-pilotReach);
          cut=min(cut,max(edge,behind));
        }
        diffuseColor.a*=cut;
        if(diffuseColor.a<.005) discard;
        `)},r}update(t,e){let n=Ki[t.vehicle]?.sizeCm,i=this.feet.value.copy(Ie(t.up,t.lift+0.2)),s=this.head.value.copy(i).addScaledVector(t.up,n?n[2]/100-0.3:1.6);if(n)i.addScaledVector(t.front,n[0]*0.004),s.addScaledVector(t.front,-n[0]*0.004);for(let o of[i,s])o.applyMatrix4(e.matrixWorldInverse).negate();this.reach.value=n?n[0]*0.00135:0;let r=!t.vehicle&&t.view===1&&!t.flight;this.radius.value=r||Math.min(i.z,s.z)<0.1?0:n?n[1]/200+0.16:0.57}}function nb(t,e=!1){let n=new go(1,e?2:6),i=n.attributes.position,s=new Float32Array(i.count*3),r=[];for(let a=0;a<13;a++){let l=a*2.4+t*4.81,c=Math.sin(81.15*(a+t))*0.84,h=tt(Math.cos(l),Math.sin(l),c).normalize();r.push([h,0.68+0.29*Math.abs(Math.sin(a*24.378+t))])}let o=tt();for(let a=0;a<i.count;a++){o.fromBufferAttribute(i,a).normalize();let l=1;for(let[R,T]of r){let E=o.dot(R);if(E>0)l=Math.min(l,T/E)}let{x:c,y:h,z:u}=o.multiplyScalar(l),d=0.22*c+(0.16+t*0.09)*h+u+0.035*Math.sin(9*c-2*h),f=(R,T)=>Math.max(0,1-Math.abs(Math.cos(R))*T)**2,g=f(10*d+0.42*Math.sin(3*h+c),3.4),v=f(7*c-2*h-3*u+0.4*Math.sin(5*h)+t,4.7),m=0.033*Math.sin(28*c-3*h+49*u)*Math.cos(55*h+t)+0.023*Math.sin(12*c-5*u),p=1+m-0.072*g-0.12*v,w=0.74-0.19*h+0.085*c+m*0.56;u=Math.min(u*p,w),i.setXYZ(a,c*p+0.11*u,h*p,u*1.08);let _=0.59+0.29*Tt(u+0.28,0,1)+m*2.3-0.22*g-0.37*v,S=0.09*Math.sin(17*d+t);s[a*3]=_+S,s[a*3+1]=_+0.56*S,s[a*3+2]=_+0.23*S}return n.setAttribute("color",new ce(s,3)),n.computeVertexNormals(),n}function ib(t){let e=new Yn({vertexColors:!0,shininess:11,specular:3025203,bumpMap:t});return e.onBeforeCompile=(n)=>{n.vertexShader=`varying vec3 stonePoint;
`+n.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      stonePoint=position;
    `),n.fragmentShader=`varying vec3 stonePoint;
`+n.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      vec3 p=stonePoint;
      vec2 strata=vec2(p.x-.73*p.y,p.z+.21*p.x+.27*p.y);
      vec3 a=texture2D(bumpMap,strata*vec2(.52,1.21)).rgb;
      vec3 b=texture2D(bumpMap,vec2(p.y+.42*p.z,p.x-.34*p.z)*3.84).rgb;
      float vein=abs(sin(19.*strata.y+3.62*a.r+.54*b.r+1.21*sin(strata.x*6.4)));
      float split=1.-smoothstep(.02,.19,vein);
      float veinEdge=smoothstep(.14,.19,vein)*(1.-smoothstep(.19,.26,vein));
      float closeView=1.-smoothstep(10.,33.,length(vViewPosition));
      float fleck=smoothstep(.59,.77,b.b);
      diffuseColor.rgb*=.49+a.r*.74+b.g*.36;
      diffuseColor.rgb*=1.-.52*split*closeView;
      diffuseColor.rgb+=vec3(.19,.147,.104)*closeView*(.83*fleck+veinEdge*.42);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.41,.269,.274),.36*smoothstep(.41,.88,p.z));
    `).replace("#include <normal_fragment_maps>",`
      float relief=.067*a.g+.008*b.b-.019*split;
      vec2 dh=vec2(dFdx(relief),dFdy(relief))/max(vec2(.003),vec2(length(dFdx(stonePoint)),length(dFdy(stonePoint))));
      normal=perturbNormalArb(-vViewPosition,normal,clamp(dh,vec2(-.56),vec2(.56))*closeView,faceDirection);
    `)},e}class au{constructor(t,e,n){let i=n.material(ib(e)),s=new Me;this.batches=Array.from({length:4},(r,o)=>{let a=new qi(nb(o+1,o===3),i,o===3?840:256);return a.frustumCulled=!1,a.receiveShadow=a.castShadow=!0,t.add(a),a}),this.stones=Fh.map(({n:r,size:o,tall:a,yaw:l,color:c},h)=>{gn(s,r,he(r),a*0.17),s.rotateZ(l),s.rotateY(0.115*Math.sin(h*33)),s.scale.set(o,o*0.89,a*0.96),s.updateMatrix();let u=s.matrix.clone(),d=new Dt(5065048).lerp(new Dt(11831408),c*0.78);return{n:r,matrix:u,hue:d,size:o,yaw:l,variant:h%3}}),this.temp=s}update(t){if(this.local&&this.local.distanceToSquared(t.up)<(4/bt)**2)return;this.local=t.up.clone();let e=this.batches;for(let i of e)i.count=0;let n=(i,s,r)=>{if(i.count>=i.instanceMatrix.count)return;i.setMatrixAt(i.count,s),i.setColorAt(i.count++,r)};for(let i of this.stones){let{n:s,variant:r,matrix:o,hue:a,yaw:l,size:c}=i,h=s.distanceToSquared(t.up);if(h>(132/bt)**2)continue;if(n(e[h<(49/bt)**2?r:3],o,a),h>(36/bt)**2)continue;let u=this.temp;for(let d=0;d<4;d++){let f=l+2.4*d,g=c*(0.92+0.31*Math.abs(Math.cos(79*f))),v=he(s).applyAxisAngle(s,f),m=s.clone().addScaledVector(v,g/bt).normalize();gn(u,m,v,0.016);let p=0.065+0.21*Math.abs(Math.sin(15*f));u.scale.set(p,p*0.68,p*0.43),u.rotateZ(l+2*f),u.updateMatrix(),n(e[3],u.matrix,a)}}for(let i of e)if(i.visible=!!i.count,i.instanceMatrix.needsUpdate=!0,i.instanceColor)i.instanceColor.needsUpdate=!0}}function em(t,e,n,i=24){return new fn(t,e,n,i).rotateX(ge/2)}var sb=ji(6946779,!1),rb=[0,0.23,1.18,0.35,0.185,0.135];function ob(t){return ve.findIndex((e)=>t.dot(e)>0.995)}function ab(t,e){let n=0;for(let s=e*12;s<e*12+12;s++)n+=t.found[s];let i=1-t.surface.left[e]/t.surface.counts[e];return rb[e]*(0.29+0.038*n+i)}var lb=[0,9.82,11.36,10.8,11.22,10.66];class lu{constructor(t,e,n,i){this.track=n,this.cover=new ou(e.finish(0));let s=this.cover.paint,r=(...a)=>{let l=e(...a);return l.material=s,l},o=this.cover.material(Do);this.hubPaint=this.cover.material(e.finish(0)),this.sites=Nh.map(({mesh:a,n:l,f:c,scale:h,z:u},d)=>{let f=mn(t);gn(f,l,c,u,oi(l,0.72)),f.scale.setScalar(h);let g=null,v=a==="tower"?ob(l):-1;if(v>0){let m=8.4/lb[v];r("Garden"+v+"Base",f).scale.set(1.1,1.1,m),g=r("Garden"+v+"Head",f),g.scale.setScalar(m)}else if(a==="tower")g=jp(f,d,o);else if(a==="hub")e(a,f).material=this.hubPaint;else r(a,f);return{root:f,n:l,scope:g,sector:v,hub:a==="hub",angle:0}}),this.yard=new ru(t,r),this.geology=new au(t,i,this.cover),this.cores=Be.map((a)=>{let l=mn(t);gn(l,a,he(a),0,oi(a,0.43));let c=Qp(l);return{root:l,drum:c,n:a}}),this.plinth=mn(t),gn(this.plinth,Ti[0],ve[0],0.21,oi(Ti[0],0.72)),this.courier=r("Courier",this.plinth),this.flame=mn(this.courier),vn(this.flame,em(0.32,0.026,2.7,16),sb,0,0,-1.15),vn(this.flame,em(0.39,0.1,1.5,16),ji(16775630,!1),0,0,-0.54),this.launchLight=new tl(7733212,0,7),t.add(this.launchLight)}update(t,e,n,i){if(i)this.cover.update(t,i);this.hubPaint.opacity=1,this.yard.update(t,e,n),this.geology.update(t);for(let v of this.sites){let{root:m,n:p,scope:w,sector:_}=v;if(m.visible=p.dot(t.up)>0.94,i&&v.hub&&m.visible&&this.cover.radius.value){let S=i.position.clone().sub(m.position),R=S.dot(p),T=Math.max(S.addScaledVector(p,-R).length()-3.2,R-9.5);this.hubPaint.opacity=Math.min(this.hubPaint.opacity,xs.smoothstep(T,0.05,1.4))}if(_>0)v.angle=(v.angle+n*ab(t,_))%(2*ge),w.rotation.z=_===4?-0.805*Math.sin(v.angle):-v.angle;else if(w)w.rotation.z=e*0.46}this.cores.forEach(({root:v,drum:m,n:p},w)=>{if(v.visible=!t.found[w]&&p.dot(t.up)>0.955,v.visible)m.rotation.z=e*1.07+w*2.4});let s=0;for(let v=1;v<Ti.length;v++)if(t.up.dot(Ti[v])>t.up.dot(Ti[s]))s=v;let r=t.depots[t.launchId],o=t.launch>0&&r&&t.up.dot(r)>0.917,a=o?Ti[t.launchId]||r:Ti[s];this.plinth.visible=t.up.dot(a)>0.91,gn(this.plinth,a,he(a),o&&t.launchId>=6?3.44:0.21,oi(a,0.72));let l=o?4.7-t.launch:4.7,c=l<3.6,h=Tt(l*60,0,99),u=Math.min(98,Math.floor(h)),d=(v)=>xs.lerp(this.track[u][v],this.track[u+1][v],h-u),f=Math.max(0,l-0.77);this.courier.position.z=c?d(0)+f*f*10.1:o?Math.min(1,t.launch)**2*5.48:0,this.courier.rotation.z=c?-d(1)-f*f*0.29:0,this.flame.visible=c&&l>0.075,this.flame.scale.z=Math.min(1,l*3)*(0.93+0.11*Math.sin(e*69));let g=this.plinth.visible&&this.flame.visible;if(this.launchLight.intensity=g?22:0,g)this.courier.localToWorld(this.launchLight.position.set(0,0,-0.57))}}function nm(t){let e=[];function n(r,o,a){let l=o.clone().sub(r),c=new fn(a,a,l.length(),7,1,!1);c.applyQuaternion(new rn().setFromUnitVectors(tt(0,1,0),l.normalize()));let h=r.clone().lerp(o,0.5);c.translate(h.x,h.y,h.z),e.push(c)}let i=(r)=>tt(0,6.4*Math.cos(r),1+6.4*Math.sin(r));for(let r=0;r<36;r++){let o=t?0.007:0.003;if(!t&&r%6===0)continue;n(i(ge*r/36+o),i(ge*(r+1)/36-o),t?0.124:0.078)}for(let r of[-1,1]){let o=tt(0,r*6.4,1);if(n(o,tt(0,o.y,-2.6),t?0.155:0.105),t)continue;for(let a=0;a<3;a++){let l=1.5+a*0.54,c=tt(0,r*5.12,l);for(let h of[-1,1])n(c,tt(0,r*5.57,l+h*0.26),0.055)}}if(!t)for(let r=0;r<24;r++){let o=r*ge/12,a=(l)=>tt(6.4*Math.sin(l),6.4*Math.cos(l),0.29);n(a(o-0.053),a(o+0.053),0.041)}let s=_l(e);for(let r of e)r.dispose();return s}class cu{constructor(t){let e=nm(!0),n=nm(!1);this.entries=[0,1].map((i)=>{let s=new sn,r=new Pn({transparent:!0,opacity:i?0.32:1,depthWrite:!1}),o=new Pn({color:471367,transparent:!0,opacity:i?0.18:0.48,depthWrite:!1}),a=new Se(e,o),l=new Se(n,r);return a.renderOrder=3,l.renderOrder=4,s.add(a,l),s.visible=!1,t.add(s),{group:s,material:r}})}update(t,e){let n=t.circuit;this.entries.forEach(({group:i,material:s},r)=>{let o=n?.route?.points[(n.next+r)%12];if(i.visible=!!o&&!t.flight&&(!r||n.next<12)&&t.up.dot(o)>0.85,!i.visible)return;if(i.point!==o||i.next!==n.next){i.next=n.next,i.point=o;let a=n.route.points[(n.next+r+1)%12],l=n.route.points[(n.next+r+11)%12],c=Re(a,o);if(n.next+r===0)c.copy(Re(ve[n.route.sector],o)).negate();else if(n.next+r===12)c.copy(Re(l,o)).negate();else c.sub(Re(l,o)).normalize();gn(i,o,c,0,oi(o,3.6))}if(s.color.setHex((n.next+r)%12?7077855:16765304),!r)s.opacity=0.93+0.07*Math.cos(e*2)})}}function im(t,e,n,i){let s=new ce(new Float32Array((e+1)*2*3),3).setUsage(Yc),r=new Fe;r.setAttribute("position",s);let o=[];for(let c=0;c<e;c++){let h=c*2;o.push(h,h+1,h+2,h+1,h+3,h+2)}r.setIndex(o);let a=new Pn({color:n,transparent:!0,opacity:i,depthWrite:!1,side:zn}),l=vn(t,r,a);return l.frustumCulled=!1,(c,h,u,d,f=i)=>{if(l.visible=f>0,!l.visible)return;a.opacity=f;let g=h.clone().projectOnPlane(c).normalize(),v=c.clone().cross(g);for(let m=0;m<=e;m++){let p=2*ge*m/e,w=g.clone().multiplyScalar(Math.cos(p)).addScaledVector(v,Math.sin(p));for(let _ of[0,1]){let S=(u+d*(_-0.5))/bt,R=Ie(c.clone().multiplyScalar(Math.cos(S)).addScaledVector(w,Math.sin(S)),0.042);s.setXYZ(m*2+_,R.x,R.y,R.z)}}s.needsUpdate=!0}}class hu{constructor(t){this.ring=im(t,64,7733214,0.85),this.scan=im(t,112,5439441,0.76);let e=new fn(1,1,1,10),n=ji(9830370,!1);n.transparent=!0,n.depthWrite=!1,this.ray=vn(t,e,n);let i=new vo(1),s=this.sparkle=new qi(i,ji(16777215,!1),96);s.frustumCulled=!1;for(let r=0;r<96;r++)s.setColorAt(r,new Dt([15007728,6553562,16767102,16774054][r%4]));t.add(s),this.last=0,this.hot=0,this.temp=new Me}update(t,e,n,i){let s=t.target,r=t.surface.remaining;this.hot=this.last>r?1:Math.max(0,this.hot-n*4.2),this.last=r,this.ring(s,t.front,t.radius,t.working?0.036:0.021,t.done||t.full||t.flight?0:t.working?0.93:0.68);let o=t.scanTime>0?t.scanAge:3;this.scan(t.up,t.front,o*32,0.16,Tt(1-o/1.7,0,0.78)),this.ray.visible=t.working&&!t.vehicle&&[2,3,5,7].includes(t.tool);let a=Ie(s,0.095);if(this.ray.visible){let f=a.clone().sub(e),g=t.tool===3||t.tool===7?0.041:0.013;this.ray.position.copy(e).lerp(a,0.5),this.ray.scale.set(g,f.length(),g),this.ray.quaternion.setFromUnitVectors(tt(0,1),f.normalize()),this.ray.material.opacity=t.tool===3?0.85:0.31,this.ray.material.color.set(t.tool===3?16763724:7536611)}let l=this.sparkle;if(l.visible=t.working,!t.working)return;let c=t.vehicle?a.clone().addScaledVector(s,0.8):e,h=t.right,u=Math.floor((10+this.hot*35)*(t.vehicle?1.86:1));l.count=u;let d=this.temp;for(let f=0;f<u;f++){let g=f*2.399963+i*1.67,v=(i*(1.78+f%9*0.105)+f*0.38197)%1,m=t.radius*(0.42+0.58*(f*0.729%1));d.position.copy(a).addScaledVector(h,Math.cos(g)*m).addScaledVector(t.front,Math.sin(g)*m),d.position.lerp(c,v*v).addScaledVector(s,Math.sin(ge*v)*(0.32+0.35*(f%4)/3));let p=(0.018+0.011*(f%3))*Math.sin(ge*v)*(0.6+0.5*this.hot);d.scale.set(p,p,p*1.96),d.rotation.set(g,3*v,g*1.9),d.updateMatrix(),l.setMatrixAt(f,d.matrix)}l.instanceMatrix.needsUpdate=!0}}class uu{constructor(t,e,n){this.canvas=t,this.prefs=n;let i=matchMedia("(pointer:coarse)").matches;this.mobile=i,this.auto=i?1:1.15;let s=t.getContext("webgl2",{alpha:!1,antialias:!i,powerPreference:"high-performance"});if(!s)throw Error("WebGL 2 is unavailable");let r=this.renderer=new Ih({canvas:t,context:s,antialias:!i,alpha:!1});r.shadowMap.enabled=!0,r.shadowMap.type=i?eo:wa;let o=this.scene=new $a,a=this.camera=new nn(58,1,0.035,630);o.add(a),this.sky=Wp(e.sky),this.sky.rotation.y=0.188,o.add(this.sky);let l=this.key=new So(16770245,3.21);l.castShadow=!0,l.shadow.mapSize.setScalar(i?768:1536),Object.assign(l.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:0.5,far:67}),l.shadow.camera.updateProjectionMatrix(),l.shadow.normalBias=0.028,l.shadow.bias=-0.00024;let c=this.ambient=new Qa(13098495,11441861,1.21),h=this.fill=new So(9616895,0.46);o.add(l,l.target,c,h,h.target),this.mesh=Xp(e);let u=this.mesh;this.crew=new Map,this.ground=new nu(o,e.grain,r,e.sky),this.base=new lu(o,u,e.track,e.grain),this.rig=new vl(o,a,u),this.effects=new hu(o),this.arches=new cu(o),this.time=this.frames=this.sample=0,this.rise=0,this.resize()}async prepareShaders(t){this.ground.stream(t.up,t.lift);let e=this.base.yard.deck(1),n=new Se(this.rig.parts[0].geometry,this.mesh.finish(1)),i=new sn().add(e,n);try{await Promise.all([this.renderer.compileAsync(this.scene,this.camera),this.renderer.compileAsync(i,this.camera,this.scene)])}finally{e.dispose()}}resize(){let t=Math.max(1,this.canvas.clientWidth),e=Math.max(1,this.canvas.clientHeight),n=this.prefs.scale==="high"?2800000:this.prefs.scale==="low"?550000:1800000,i=Math.min(Math.sqrt(n/(t*e)),this.prefs.scale==="high"?2:this.prefs.scale==="low"?0.76:this.auto,devicePixelRatio);this.renderer.setSize(Math.max(1,Math.round(t*i)),Math.max(1,Math.round(e*i)),!1),this.renderer.shadowMap.enabled=this.prefs.scale!=="low",this.camera.aspect=t/e,this.camera.updateProjectionMatrix(),this.size={w:t,h:e,ratio:i}}benchmark(t){if(this.cap!==this.prefs.frameCap||this.scale!==this.prefs.scale)this.frames=this.sample=0,this.cap=this.prefs.frameCap,this.scale=this.prefs.scale;if(this.scale!=="auto"||t<=0)return;if(this.frames++,this.sample+=t,this.sample<2.2)return;let e=this.frames/this.sample,n=Math.min(devicePixelRatio,this.mobile?1.3:1.55),i=Wu(this.auto,n,e,this.cap);if(Math.abs(i-this.auto)>0.01)this.auto=i,this.resize();this.frames=this.sample=0}view(t,e){let n=this.camera,i=t.vehicle,s=!i&&t.view===1&&!t.flight,r=i?t.altView:t.view===2,{up:o,front:a}=t,l=Tt((1.25-n.aspect)*1.33,0,1),c=this.lastWarp!==t.id,h=i+":"+s+":"+r,u=c||this.mode!==h;this.lastWarp=t.id,this.mode=h;let d=this.prefs.motion?1:0,f=t.kick*d,g=d*Tt((t.velocity.length()-6)/14,0,1),v=(s?60:i?52:55)+(s?14:17)*l+4*g;if(Math.abs(n.fov-v)>0.01)n.fov=u?v:xs.lerp(n.fov,v,yn(7,e)),n.updateProjectionMatrix();let m,p;if(s){let R=d*0.024*Math.sin(t.travel*6.58)*Math.min(1,t.velocity.length()/4.8);m=Ie(o,1.73+t.lift+R-f*0.08),p=a.clone().multiplyScalar(Math.cos(t.pitch)).addScaledVector(o,Math.sin(t.pitch))}else{let R=(i?Ki[i].camera.boomCm[r?1:0]/100:r?6.9:4.57)*(1+l*(i?0.51:0.19)),T=Ie(o,t.lift+(i?Ki[i].sizeCm[2]*0.0068:1.24)-0.075*f),E=Tt((r?1.035:i?0.48:0.326)-(t.pitch+0.16)*0.87,-0.16,1.35),L=!i&&!r?0.392*(1-0.54*l):0,b=a.clone().multiplyScalar(-Math.cos(E)).addScaledVector(o,Math.sin(E)).addScaledVector(t.right,L),M=0,C=tt(),B=tt();for(let z=1;z<=18;z++){let Z=z/18;C.copy(T).addScaledVector(b,R*Z),B.copy(C).normalize(),M=Math.max(M,(bt+Rr(B)+0.32-C.length())/Z)}this.rise=u?M:Math.max(M,xs.lerp(this.rise,M,yn(8,e))),m=T.addScaledVector(b,R).addScaledVector(o,this.rise);let H=Math.atan2(Math.sin(E)+this.rise/R,Math.cos(E))-0.048;p=a.clone().multiplyScalar(Math.cos(H)).addScaledVector(o,-Math.sin(H)).addScaledVector(t.right,-L*0.58)}n.position.copy(m),n.up.copy(o),n.lookAt(m.clone().add(p)),n.updateMatrixWorld(),this.sky.position.copy(m);let w=Ie(o).addScaledVector(a,4.2);this.ambient.position.copy(o);let _=tt(-0.34,0.84,0.27).normalize(),S=_.clone().projectOnPlane(o).multiplyScalar(0.88).addScaledVector(o,0.78).normalize();this.key.position.copy(w).addScaledVector(S,31),this.key.target.position.copy(w),this.key.color.set(12766463).lerp(new Dt(16773077),Tt(0.62+o.dot(_),0.1,1)),this.fill.position.copy(w).addScaledVector(a,-8).addScaledVector(o,4).addScaledVector(t.right,6),this.fill.target.position.copy(w)}draw(t,e=0){this.time+=e,this.view(t,e),this.ground.update(t.surface,t.up,t.lift,t.vehicle?Ki[t.vehicle].sizeCm[0]*0.0074:1.03),this.rig.update(t,e,this.time,this.prefs.motion?1:0),this.base.update(t,this.time,e,this.camera),this.effects.update(t,this.rig.tip,e,this.time),this.arches.update(t,this.prefs.motion?this.time:0);for(let[n,i]of t.peers){let s=this.crew.get(n),r=i.up.dot(t.up)>0.958;if(!s&&r)s=new sn,s.rig=new vl(s,null,this.mesh),this.scene.add(s),this.crew.set(n,s);if(!s)continue;if(s.visible=r,r)s.rig.update(i,e,this.time,1)}for(let[n,i]of this.crew)if(!t.peers.has(n))this.scene.remove(i),this.crew.delete(n);this.renderer.render(this.scene,this.camera)}project(t,e=1){let n=Ie(t,e),{w:i,h:s}=this.size,r=n.clone().project(this.camera);return{x:(r.x+1)*0.5*i,y:(1-r.y)*0.5*s,visible:r.z<=1&&r.z>0&&Math.abs(r.x)<0.96&&Math.abs(r.y)<0.9}}}var xl={Escape:"pause",KeyP:"pause",KeyQ:"shop",KeyR:"garage",KeyH:"home",KeyV:"remote",KeyF:"scan",KeyE:"interact",KeyM:"map",Tab:"map",KeyC:"view",KeyT:"toggle",Digit1:"tool:0",Digit2:"tool:1",Digit3:"tool:2",Digit4:"tool:3",Digit5:"tool:4",Digit6:"tool:5",Digit7:"tool:6",Digit8:"tool:7",KeyG:"build",Space:"jump",KeyL:"lock",KeyB:"boost",BracketLeft:"prev",BracketRight:"next"},sm={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right",KeyW:"up",KeyS:"down",KeyA:"left",KeyD:"right"},cb=["jump","home","interact","shop","prev","next","toggle",null,"map","pause","boost","remote","scan","garage","build","view"],hb=["confirm","back",null,"circuit",null,null,null,null,"back","pause"];function du(t,e,n,i=1){let s=Math.hypot(t,e);if(!Number.isFinite(s)||s<=n)return[0,0];let r=Tt((s-n)/(1-n),0,1)**i/s;return[t*r,e*r]}class rm{constructor(t={}){this.prefs=t,this.buttons=[],this.x=this.y=this.yaw=this.pitch=0,this.index=-1,this.blockHeld()}blockHeld(){this.blocked=this.buttons.slice(),this.centerStick=Math.hypot(this.x,this.y)>0.48,this.dir="",this.wait=0}held(t){return!!this.buttons[t]&&!this.blocked[t]}update(t,e,n,i,s){if(!t){if(this.index!==-1)this.index=-1,this.x=this.y=this.yaw=this.pitch=0,this.buttons=[],this.blockHeld();return}this.index=t.index;let r=this.buttons,o=Array.from({length:16},(p,w)=>{let _=t.buttons[w];if(!_)return!1;return(w===6||w===7)&&_.value!==void 0?_.value>(r[w]?0.16:0.29):!!_.pressed});this.buttons=o;for(let p=0;p<this.blocked.length;p++)if(!o[p])this.blocked[p]=!1;let a=this.prefs.deadzone??0.16,l={linear:1,soft:1.42,fine:1.84}[this.prefs.curve]||1.42,[c,h]=du(t.axes[0],-t.axes[1],a,1.09),[u,d]=du(t.axes[2],-t.axes[3],a,l),f=(p)=>o[p]&&!r[p],g=o.some((p,w)=>f(w));if(g||Math.hypot(c,h)>0.12||Math.hypot(u,d)>0.11)s(g);if(this.x=c,this.y=h,this.yaw=u,this.pitch=d,this.centerStick&&Math.hypot(c,h)<0.35)this.centerStick=!1;let v=e?cb:hb,m=f(9)?"pause":!e&&(f(1)||f(8))?"back":v.find((p,w)=>p&&f(w));if(m){i(m);return}if(!e){let p=this.held(12)?"up":this.held(13)?"down":this.held(14)?"left":this.held(15)?"right":this.centerStick?"":h>0.55?"up":h<-0.55?"down":c<-0.57?"left":c>0.57?"right":"";if(this.wait-=n,p&&(this.dir!==p||this.wait<=0))i(p),this.wait=p===this.dir?0.125:0.37;this.dir=p}else this.dir=""}}class fu{constructor(t,e,n){this.canvas=t,this.prefs=e,this.api=n,this.pad=new rm(e),this.keys=new Set,this.device=matchMedia("(pointer:coarse)").matches?"touch":"keys",this.stick=document.querySelector("#stick"),this.thumb=document.querySelector("#thumb"),this.clear(!0),this.bind(),this.modality(this.device,!0)}modality(t,e=!1){if(!e&&this.device===t)return;this.device=t;let n=this.prefs.touch==="on"||t==="touch"&&this.prefs.touch!=="off";document.body.dataset.device=t,document.body.classList.toggle("touch",n),document.body.classList.toggle("mirror",this.prefs.mirror),this.api.device(t)}clear(t=!1){if(this.keys.clear(),this.jump=this.mouse=this.drag=this.dragRight=!1,this.dx=this.dy=this.tx=this.ty=0,this.walkId=this.lookId=this.jumpId=null,this.thumb.style.transform="",this.stick.style.left=this.stick.style.top="",t)this.auto=this.run=!1;this.pad.blockHeld();for(let e of document.querySelectorAll(".pressed"))e.classList.remove("pressed")}lock(){if(this.device!=="keys"||document.pointerLockElement||!this.canvas.requestPointerLock)return;try{this.canvas.requestPointerLock()?.catch(()=>{})}catch{}}command(t){if(this.api.live()){if(t==="jump"){this.jump=!0;return}if(t==="toggle")this.auto=!this.auto;if(t==="boost")this.run=!this.run;if(t==="lock"){if(document.pointerLockElement)document.exitPointerLock();else this.lock();return}}this.api.action(t)}bind(){let t=this.canvas;document.addEventListener("pointerdown",(i)=>{if(i.pointerType!=="mouse")this.modality("touch");else this.modality("keys");this.api.audio()},{capture:!0}),document.addEventListener("keydown",(i)=>{if(i.metaKey||i.altKey||i.ctrlKey||i.isComposing)return;if(i.target.closest?.("textarea,input,[contenteditable]")&&i.code!=="Escape")return;let s=i.code;if(this.modality("keys"),this.api.audio(),!this.api.live()){let r=sm[s];if(r)i.preventDefault(),this.command(r);else if(s==="KeyT"&&!i.repeat)this.command("circuit");else if(s==="Escape"||s==="KeyP"){if(i.preventDefault(),!i.repeat)this.command("back")}else if(s==="Enter"||s==="Space"){if(i.repeat)i.preventDefault();else if(!i.target.closest("button,a,summary,input"))i.preventDefault(),this.command("confirm")}else if(["KeyQ","KeyR","KeyM","KeyG"].includes(s)&&!i.repeat)this.command(xl[s]);return}if(!(xl[s]||sm[s]||["ShiftLeft","ShiftRight","KeyZ"].includes(s)))return;if(i.preventDefault(),this.prefs.sprint&&s.startsWith("Shift")){if(!i.repeat)this.command("boost");return}if(this.keys.add(s),xl[s]&&!i.repeat)this.command(xl[s])}),document.addEventListener("keyup",(i)=>this.keys.delete(i.code)),t.addEventListener("contextmenu",(i)=>i.preventDefault()),t.addEventListener("wheel",(i)=>{if(!this.api.live()||i.ctrlKey||Math.abs(i.deltaY)<2)return;if(i.preventDefault(),performance.now()<(this.wheelAt||0))return;this.wheelAt=performance.now()+145,this.modality("keys"),this.command(i.deltaY<0?"prev":"next")},{passive:!1}),document.addEventListener("pointerlockchange",()=>{let i=this.locked;if(this.locked=document.pointerLockElement===t,document.body.classList.toggle("captured",this.locked),i&&!this.locked&&this.api.live())this.command("pause");if(this.locked&&!this.api.live())document.exitPointerLock()}),t.addEventListener("mousedown",(i)=>{if(!this.api.live()||i.sourceCapabilities?.firesTouchEvents)return;if(i.button===0)this.mouse=this.drag=!0,this.lock();else if(i.button===2)this.command("toggle");i.preventDefault()}),document.addEventListener("mouseup",(i)=>{if(i.button===0)this.mouse=this.drag=!1}),document.addEventListener("mousemove",(i)=>{if(!this.api.live()||!this.locked&&!this.drag)return;if(Math.abs(i.movementX)+Math.abs(i.movementY)>0)this.modality("keys");this.dx+=Tt(i.movementX,-280,280)*0.00225,this.dy-=Tt(i.movementY,-280,280)*0.0021}),t.addEventListener("pointerdown",(i)=>{if(i.pointerType==="mouse"||!this.api.live())return;if(i.preventDefault(),(this.prefs.mirror?i.clientX>innerWidth*0.56:i.clientX<innerWidth*0.44)&&this.walkId===null)if(this.walkId=i.pointerId,this.prefs.fixed){let r=this.stick.getBoundingClientRect();this.ox=r.left+r.width/2,this.oy=r.top+r.height/2,this.touchMove(i)}else this.ox=i.clientX,this.oy=i.clientY,this.stick.style.left=this.ox+"px",this.stick.style.top=this.oy+"px";else if(this.lookId===null)this.lookId=i.pointerId,this.lx=i.clientX,this.ly=i.clientY;else return;t.setPointerCapture(i.pointerId)}),t.addEventListener("pointermove",(i)=>{if(i.pointerId===this.walkId)this.touchMove(i);else if(i.pointerId===this.lookId){let s=2.28/Tt(Math.min(innerWidth,innerHeight),320,700);this.dx+=(i.clientX-this.lx)*s,this.dy-=(i.clientY-this.ly)*s*0.84,this.lx=i.clientX,this.ly=i.clientY}});let e=(i)=>{if(i.pointerId===this.walkId)this.tx=this.ty=0,this.walkId=null,this.thumb.style.transform=this.stick.style.left=this.stick.style.top="";if(i.pointerId===this.lookId)this.lookId=null;if(i.pointerId===this.jumpId)this.jumpId=null;i.target.closest?.("[data-press]")?.classList.remove("pressed")};for(let i of["pointerup","pointercancel","lostpointercapture"])document.addEventListener(i,e);for(let i of document.querySelectorAll("[data-press]"))i.addEventListener("pointerdown",(s)=>{if(!this.api.live()||s.button!==0)return;if(s.preventDefault(),i.classList.add("pressed"),i.setPointerCapture(s.pointerId),i.dataset.press==="jump")this.jumpId=s.pointerId;this.command(i.dataset.press)}),i.addEventListener("click",(s)=>{if(!s.detail&&this.api.live())this.command(i.dataset.press)}),i.addEventListener("contextmenu",(s)=>s.preventDefault());let n=()=>{if(this.clear(!0),this.api.live())this.command("pause");this.api.sleep()};window.addEventListener("blur",n),document.addEventListener("visibilitychange",()=>{if(document.hidden)n()}),window.addEventListener("gamepaddisconnected",(i)=>{if(i.gamepad.index===this.pad.index&&this.device==="pad")this.pad.update(null),n(),this.modality("keys")})}touchMove(t){let e=Math.max(32,this.stick.offsetWidth*0.36),n=(t.clientX-this.ox)/e,i=(this.oy-t.clientY)/e,s=Math.max(1,Math.hypot(n,i));[this.tx,this.ty]=du(n,i,0.08,0.96),this.thumb.style.transform="translate("+e*n/s+"px,"+-e*i/s+"px)"}vibrate(t=105,e=0.34){if(!this.prefs.rumble||this.device!=="pad")return;try{this.currentPad?.vibrationActuator?.playEffect?.("dual-rumble",{duration:t,strongMagnitude:e*0.62,weakMagnitude:e,startDelay:0})?.catch(()=>{})}catch{}}poll(t){let e=null;try{let n=navigator.getGamepads?.();if(n)e=n[this.pad.index]||Array.from(n).find((i)=>i?.connected&&i.mapping==="standard")}catch{}this.currentPad=e,this.pad.update(e,this.api.live(),t,(n)=>this.command(n),(n)=>{if(n||this.device!=="pad")this.api.audio();this.modality("pad")})}sample(t){let e=(u)=>Number(this.keys.has(u)),n=this.pad,i=Tt(e("KeyD")-e("KeyA")+this.tx+n.x,-1,1),s=Tt(e("KeyW")-e("KeyS")+this.ty+n.y,-1,1),r=(this.dx+t*(n.yaw*3.46+(e("ArrowRight")-e("ArrowLeft"))*2.55))*this.prefs.sensitivity,o=(this.dy+t*(n.pitch*2.57+(e("ArrowUp")-e("ArrowDown"))*1.8))*this.prefs.sensitivity*(this.prefs.invert?-1:1),a=!!(e("Space")||this.jumpId!==null||n.held(0)),l=!!(this.run||e("ShiftLeft")||e("ShiftRight")),c=!!(this.auto||this.mouse||e("KeyZ")||n.held(7)),h=this.jump;return this.dx=this.dy=0,this.jump=!1,{x:i,y:s,yaw:r,pitch:o,hold:a,run:l,fire:c,jump:h}}}var om=["starwake","driftglass","railglow","umbra"],ub=(t,e)=>72+(t*23+e*7)%77;class pu{constructor(t){this.prefs=t,this.buffers=new Map,this.loops=new Map,this.dustTime=this.step=0,this.asleep=!1,this.nextMusic=this.nextCue=0}unlock(){if(!window.AudioContext||!this.prefs.music&&!this.prefs.sound)return;try{if(!this.context){let t=this.context=new AudioContext,e=t.createDynamicsCompressor();e.threshold.value=-11,e.knee.value=8,e.ratio.value=5,this.master=t.createGain(),this.master.gain.value=0.74,this.master.connect(e).connect(t.destination);for(let n of["brush","motor","dust","step","launch","scan","prize","ok","tap","error","jump"])fetch("./assets/"+n+".mp3").then((i)=>i.arrayBuffer()).then((i)=>t.decodeAudioData(i)).then((i)=>{if(this.buffers.set(n,i),["brush","motor"].includes(n))this.loop(n)}).catch(()=>{})}if(this.asleep=!1,this.context.state==="suspended")this.context.resume().catch(()=>{})}catch{}}sleep(){this.asleep=!0,this.context?.suspend().catch(()=>{})}channel(t,e,n){let i=this.context;if(!i||!this.buffers.has(t))return;let s=i.createBufferSource(),r=i.createGain();return s.buffer=this.buffers.get(t),s.loop=n,r.gain.value=e,s.connect(r).connect(this.master),s.start(),{voice:s,gain:r}}loop(t){this.loops.set(t,this.channel(t,0,!0))}play(t,e=0.62){if(this.prefs.sound&&!this.asleep)this.channel(t,e,!1)}async cue(){if(this.loading||this.song)return;this.loading=!0;let t=this.context,e=om[this.nextCue++%om.length];try{let n=await fetch("./assets/"+e+".mp3");if(!n.ok)throw Error("Cue unavailable");let i=await t.decodeAudioData(await n.arrayBuffer());if(!this.prefs.music)return;this.buffers.set(e,i);let s=this.song=this.channel(e,0,!1);this.buffers.delete(e),s.key=e,s.voice.onended=()=>{if(s.voice.disconnect(),s.gain.disconnect(),this.song===s)this.song=null,this.nextMusic=t.currentTime+(this.breakTime||90)}}catch{this.nextMusic=t.currentTime+20}finally{this.loading=!1}}event(t){if(t==="dust"){let n=performance.now();if(n>this.dustTime)this.play("dust",0.16),this.dustTime=n+125;return}let e={full:"tap",core:"prize",sector:"prize",win:"prize",travel:"scan",error:"error",buy:"ok",grade:"prize",build:"ok",belt:"ok",ship:"launch",equip:"tap",scan:"scan",jump:"jump"}[t];if(e)this.play(e)}update(t,e){let n=this.context;if(!n||this.asleep)return;let i=this.prefs.sound&&e,s=(o,a,l=1)=>{let c=this.loops.get(o);if(!c)return;if(c.volume!==a)c.gain.gain.setTargetAtTime(a,n.currentTime,0.075);if(Math.abs((c.speed||1)-l)>0.025)c.voice.playbackRate.setTargetAtTime(l,n.currentTime,0.09),c.speed=l;c.volume=a};if(this.breakTime=ub(t.grade,t.trips),this.prefs.music&&!this.song&&n.currentTime>=this.nextMusic)this.cue();if(this.song){let o=this.song,a=this.prefs.music?e?t.launch>3?0.14:t.working?0.245:0.29:0.15:0;if(o.volume!==a)o.volume=a,o.gain.gain.setTargetAtTime(a,n.currentTime,a?0.39:0.045)}s("brush",i&&t.working?0.32:0,0.93+t.slot%4*0.093),s("motor",i&&(t.vehicle||t.flying)?0.35:0,0.78+t.velocity.length()*0.034);let r=Math.floor(t.travel/0.91);if(r!==this.step&&i&&!t.vehicle&&t.lift-t.floor<0.04)this.play("step",0.27);this.step=r}}var mu=[{name:"First Light",gates:[[-30,0],[-65,36],[-91,76],[-52,116],[0,103],[57,109],[100,92],[105,46],[97,-21],[41,-55],[-17,-47],[-59,-27]]},{name:"Ember Bend",gates:[[-24,-38],[103,-22],[152,-104],[133,-173],[73,-229],[-10,-216],[-19,-120],[-82,-82],[-155,-72],[-120,-11],[-64,16],[-34,24]]},{name:"Slipstream",gates:[[32,24],[48,87],[3,154],[-72,229],[-169,173],[-110,59],[-53,15],[-89,-97],[-20,-191],[86,-163],[148,-69],[93,12]]},{name:"Dusk Chicane",gates:[[2,-30],[92,-4],[119,110],[238,75],[228,-34],[167,-79],[92,-60],[64,-125],[-24,-179],[-109,-140],[-70,-63],[-3,-63]]},{name:"Petal Drift",gates:[[-30,2],[50,141],[149,172],[203,127],[143,14],[208,-108],[123,-190],[14,-138],[-61,-220],[-204,-132],[-119,-7],[-43,89]]},{name:"Nightfall",gates:[[32,24],[161,14],[244,-215],[83,-236],[-64,-174],[-152,-212],[-239,-38],[-149,46],[-171,138],[-65,211],[116,188],[156,74]]}];var am=8,fb=6.4;function lm(t){return Is.every((e)=>e.n.distanceToSquared(t)>((e.radius+am)/bt)**2)&&Be.every((e)=>e.distanceToSquared(t)>(am/bt)**2)}function pb(t,e,n,[i,s]){let r=t.clone().multiplyScalar(bt).addScaledVector(e,i).addScaledVector(n,s).normalize();if(lm(r))return r;let o=Re(e,r),a=o.clone().cross(r);for(let l=2;l<=32;l+=2)for(let c=0;c<16;c++){let h=r.clone().multiplyScalar(bt).addScaledVector(o,l*Math.cos(c*ge/8)).addScaledVector(a,l*Math.sin(c*ge/8)).normalize();if(lm(h))return h}throw Error("No clear survey gate")}var gu=[];function No(t){if(!Number.isInteger(t)||!mu[t])return null;if(!gu[t]){let e=ve[t],n=he(e),i=n.clone().cross(e),{name:s,gates:r}=mu[t],o=r.map((l)=>pb(e,n,i,l)),a=o.reduce((l,c,h)=>l+an(c,o[(h+1)%o.length]),0);gu[t]={sector:t,name:s,points:o,length:Math.round(a)}}return gu[t]}function Fo(t,e=!1){let n=Math.floor(t/1000);return Math.floor(n/60)+":"+String(n%60).padStart(2,"0")+"."+String(Math.floor(t%1000)).padStart(3,"0").slice(0,e?3:1)}var yl=tt(),vu=tt();function mb(t,e,n){yl.subVectors(e,t),vu.subVectors(n,t);let i=Tt(vu.dot(yl)/Math.max(0.0000000000000001,yl.lengthSq()),0,1);return vu.addScaledVector(yl,-i).lengthSq()<=(fb/bt)**2}class _u{constructor(t){this.records=t,this.previous=tt(),this.clear()}clear(){this.route=null,this.next=this.seconds=0}get target(){return this.route?.points[this.next%12]}get following(){return this.route?.points[(this.next+1)%12]}get label(){return this.next?(this.next===12?"Finish":"Gate "+(this.next+1)+" / 12")+"  ·  "+Fo(this.seconds*1000):this.route.name+"  ·  Start gate"}mark(t,e){let n=No(e);if(!n)return!1;let i=this.route===n;if(this.clear(),i)return!1;return this.route=n,this.warp=t.id,this.previous.copy(t.up),!0}advance(t,e){if(!this.route)return;let n=this.previous,i=t.flight||this.warp!==t.id||t.up.distanceToSquared(n)>(24/bt)**2;this.warp=t.id;let s=!i&&mb(n,t.up,this.target);if(n.copy(t.up),i){let c=this.next>0;if(this.next=this.seconds=0,c)return{reset:!0};return}if(this.next)this.seconds+=e;if(!s)return;if(++this.next<=12)return{gate:this.next};let r=Math.min(2147483647,Math.max(1,Math.round(this.seconds*1000))),{sector:o,name:a}=this.route,l=!this.records[o]||r<this.records[o];if(l)this.records[o]=r;return this.clear(),{name:a,ms:r,record:l}}}function xu(t,e){let{paid:n,canFit:i,cost:s}=ju({ranks:t.ranks,grade:t.grade,credits:t.credits,total:t.surface.total,cleaned:t.surface.cleaned});return{paid:n,canFit:i,cost:s,order:n*(Ue+1)+i,levels:kl(t.ranks,i,e)}}function cm(t,e,n){if(!Number.isInteger(e)||e<0||e>=di.length||!Number.isSafeInteger(n)||n<=0)return!1;let i=Math.floor(n/(Ue+1)),s=n%(Ue+1);if(!s||i!==t.purchased||s>t.available||s>xu(t,e).canFit)return!1;let r=kl(t.ranks,s,e);for(let o=0;o<r.length;o++){let a=r[o]-t.ranks[o];if(a)t.buy(o,a,!0)}return t.notice("buy",di[e][0]+"  ·  +"+s+(s===1?" rank":" ranks")),!0}function Nn(t){if(t>=100)return"100%";if(t<=0)return"0%";if(t<0.01)return"<0.01%";return(Math.min(9999,Math.floor(t*100+0.000000001))/100).toFixed(2)+"%"}function ko(t){let{total:e,cleaned:n}=t.surface;if(t.done)return{name:"Restored",remaining:0,ratio:1};let i=Ve(e,t.grade),s=Ve(e,t.grade+1);if(t.grade!==Je-1)return{name:"",remaining:s-n,ratio:(n-i)/(s-i)};let r=Math.ceil(97*e/100);if(n<r)return{name:"Remote shipping",remaining:r-n,ratio:(n-i)/(r-i)};return{name:"Orbital array",remaining:s-n,ratio:(n-r)/(s-r)}}function hm(t){return Math.max(0,Math.ceil(Ve(t.surface.total,1)/zs)-t.surface.cleaned)}var Mn=(t)=>'<img alt="" src="./assets/'+t+'.png">',Oo=(t)=>'<img alt="" class="cutout" src="../assets/'+t+'.webp">',fm=["tool0","tool1","tool2","tool3","tool4","tool5","tool6","tool7","rover","glider","scout","hauler","combine","skimmer"],gb=["brush","upgrade","pack","ride","jump","next","switch","radar","relay","run","home","eye"];var cn=(t,e,n="")=>`<button data-act="${t}" class="${n}">${e}</button>`,Qt=(t,e,n,i="")=>cn(t,Mn(e)+n,i),um=(t)=>Mn("coin")+qt(t),hi=(t,e)=>`<div class="metric"><b>${e}</b><span>${t}</span></div>`,Ai=(t)=>`<p class="footnote">${t}</p>`,yu=(t)=>`<span class="bar"><i style="width:${100*t}%"></i></span>`,Qi=(t)=>t?"On":"Off";function bl(t){let[,,e,n]=xn[t];if(e==="tool"||e==="rig")return Oo(fm[e==="rig"?n+7:n]);if(e==="relay"||e==="belts"||e==="hopper"||e==="length"||e==="rollers")return Oo(e==="relay"?"beacon":e==="hopper"?"hopper":"belt");return Mn({jet:"jump",width:"brush",cargo:"pack",scan:"radar",drones:"hover",steer:"switch",boost:"run",droneRange:"eye",regen:"upgrade",reach:"brush"}[e]||"core")}function dm(t,e,n=t.ranks){let{vehicle:i,tool:s,grade:r}=t;switch(e){case 0:return(2*Vr(r,n,s,i)).toFixed(3)+" m";case 1:return(jo(r,n,s,i)*100).toFixed(3)+"%";case 2:return qt(Di(r,n,i));case 3:return Qo(r,n,i).toFixed(3)+" m/s";case 4:return ta(r,n,i).toFixed(3)+" s";case 5:return(ea(r,n)*100).toFixed(2)+"%/s";case 6:return(na(r,n)*100).toFixed(2)+"%";case 7:return ia(r,n).toFixed(1)+" s";case 8:return Vs(r,n).toFixed(2)+" m";case 9:return Wr(r,n).toFixed(3)+" m/s";case 10:return qt(Ui(r,n));case 11:return Ws(r,n).toFixed(3)+" m"}}function vb(t,e,n){let{available:i,purchased:s}=t,r=Math.min(n,i,e<0?Ue-s:Rn-t.ranks[e]),o=0,a=0;while(a<r){let l=ni(t.surface.total,s+a);if(o+l>t.credits)break;o+=l,a++}return{price:o,q:a}}function pm(t,e,n=0){let i=Math.min(t.grade+1,Je),[s,r]=xn[i],o=xu(t,n),a=ko(t),l=o.levels.map((g,v)=>g>t.ranks[v]?cs[v][0]+" +"+(g-t.ranks[v]):"").filter(Boolean),c=di.map(([g],v)=>'<button data-act="priority:'+v+'" class="'+(n===v?"chosen":"")+'" aria-pressed="'+(n===v)+'">'+g+"</button>").join(""),h="Fit "+o.canFit+(o.canFit===1?" rank":" ranks")+"  ·  "+qt(o.cost)+" cr",u=t.purchased===Ue?"All ranks fitted.":t.autoFit?"Auto-fit spends credits evenly. Switch it off to save up for a plan.":t.available?"Deliver "+qt(t.price-t.credits)+" more dust for a rank.":"Sweep to earn ranks. Deliver cargo to pay for them.",d=[1,8,Ue].map((g)=>cn("amount:"+g,g===Ue?"Max":"×"+g,g===e?"chosen":"")).join(""),f=t.offered.map(({id:g,title:v,level:m,max:p,copy:w})=>{let{price:_,q:S}=vb(t,g,e),R=[...t.ranks];return R[g]+=S,cn("buy:"+g,`<span class="symbol">${Mn(gb[g])}</span>
      <span class="entry"><strong>${v} <em>${m} / ${Rn}</em></strong>
      <small>${w}</small>${yu(m/Rn)}
      <span class="tune-value">${dm(t,g)}${S?" → "+dm(t,g,R):""}</span></span>
      <span class="buy-value">${p?Mn("check"):S?"+"+S:"—"}<b class="price ${!S?"short":""}">${p?"Max":um(_||t.price)}</b></span>`,"offer tune")}).join("");return["Workshop",um(t.credits)+" credits",`
    <div class="next-plan">
      <div class="picture">${bl(i)}</div>
      <div class="entry"><em>${t.done?"Final grade":"Grade "+i+"  /  "+Nn(100*t.progress)}</em><strong>${s}</strong>
        <small>${r}</small>${yu(t.progress)}
        ${t.done?"":'<small class="until">'+qt(a.remaining)+" dust to "+(a.name||s)+"</small>"}</div>
      ${Qt("blueprints","book","Blueprints")}
    </div>
    <div class="workbar">
      <div><strong>${qt(t.available)} ready</strong><small>${qt(t.purchased)} / 2,304 fitted</small></div>
      <div class="switches">${d}</div>
      ${cn("auto","Auto-fit  "+Qi(t.autoFit),t.autoFit?"chosen":"")}
    </div>
    <div class="fit-plan">
      <div class="priorities" role="group" aria-label="One-time tuning priority">${c}</div>
      <div class="fit-quote"><div><strong>${di[n][1]}</strong>
        <small aria-live="polite">${l.join("  ·  ")||u}</small></div>
        ${o.canFit?cn("fit:"+o.order,h,"gold"):""}
      </div>
    </div>
    <div class="offers tuning">${f}</div>
    ${Ai("Sweeping earns ranks. Deliveries pay for fitting them. Choose a track or preview a one-time plan. Auto-fit always balances your lowest levels. Flight and drone tuning apply once the gear unlocks.")}`]}function mm(t,e=""){let n=e===""?Math.min(5,Math.floor(t.grade/12)):Number(e),i=Array.from({length:6},(r,o)=>cn("chapter:"+o,o*12+1+"–"+(o+1)*12,o===n?"chosen":"")).join(""),s=xn.slice(n*12+1,n*12+13).map(([r,o,a,l],c)=>{let h=n*12+1+c,u=t.grade>=h,d=h===t.grade+1,f=`<span class="picture">${bl(h)}</span><span class="entry">
      <em>${String(h).padStart(2,"0")}  /  ${u?"Unlocked":d?"Next · "+Nn(t.progress*100):"Blueprint"}</em>
      <strong>${r}</strong><small>${o}</small></span>`,g="offer package"+(d?" equipped":"")+(u?" acquired":"");if(u&&(a==="tool"||a==="rig"))return cn("gear:"+(a==="tool"?l:7+l),f+Mn("next"),g);return`<div class="${g}">${f}${u?Mn("check"):""}</div>`}).join("");return["Blueprints","Grade "+t.grade+" / 72",`<div class="switches pages">${i}</div><div class="offers plans">${s}</div>
    ${Ai("New equipment unlocks automatically as you uncover glass. Choose a tool or vehicle in the garage. Remote shipping becomes available at 97% restoration.")}`]}var gm=(t)=>`<span aria-hidden="true" class="visor" style="background-position:${t%4*100/3}% ${Math.floor(t/4)*50}%"></span>`;function vm(t,e){let n=Ls(t,e.paint),i=ln.map((s,r)=>{let o=Ps(t,r),a=Io(t,r),l=s.count>1?qt(Math.min(s.count,a))+" / "+qt(s.count):"",c=r===n?"Equipped":o?"Apply":l||"Locked";return cn("finish:"+r,`${gm(r)}
      <span class="entry"><strong>${s.name}</strong><small>${s.label}</small>
        <b>${c}</b></span>`,"paint-card "+(r===n?"equipped":o?"unlocked":"locked"))}).join("");return["Paint shop",$h(t)+" / "+ln.length+" unlocked",`
    <div class="paint-grid">${i}</div>
    ${Ai("One finish covers your suit, hand tools and vehicles. Swapping finishes is free. Your crew shares the unlocks and each pilot chooses their own colors.")}`]}function _m(t,e){let n=Ls(t,e.paint),s=fm.map((r,o)=>{let a=o<8?0:o-7,l=o<8?o:0,c=a?us[a]:hs[l];return{v:a,t:l,g:c,name:a?Ii[a]:Ci[l],i:o,img:r}}).sort((r,o)=>r.g-o.g).map(({v:r,t:o,g:a,name:l,i:c,img:h})=>{let u=c===t.slot,d=t.grade>=a,f=Vr(t.grade,t.ranks,o,r),g=c===0?"A light brush for precise first passes.":xn[a][1];return cn(d?"gear:"+c:"locked:"+a,`
      <span class="picture">${Oo(h)}</span>
      <span class="entry"><em>${u?"Equipped":d?"Ready":"Grade "+a}</em><strong>${l}</strong>
        <small>${g}</small><b>${(f*2).toFixed(1)} m span${r?"  ·  "+qt(Di(t.grade,t.ranks,r))+" cargo":""}</b></span>
      ${Mn(u?"check":d?"next":"book")}`,"offer kit "+(u?"equipped":d?"":"locked"))}).join("");return["Garage",t.roster.length+" / 14 ready",`
      <button data-act="paint" class="paint-link">${gm(n)}<span>Paint shop<small>${ln[n].name}  ·  ${$h(t)} / ${ln.length} unlocked</small></span>${Mn("next")}</button>
      <div class="offers inventory">${s}</div>
    ${Ai("Choose a hand tool to leave a vehicle. Wheels steer into turns. Manta and Aurora can strafe and lift off. Unload before changing to a smaller tank.")}`]}function xm(t){let{dest:e,max:n,count:i,belt:s,relay:r,target:o}=t.buildPlan,a=(l,c,h,u,d)=>cn("place:"+l,`<span class="picture">${Oo(c)}</span>
    <span class="entry"><em>${i[l]} ready</em><strong>${h}</strong><small>${u}</small>
      <b>${d||"Build here"}</b></span>${Mn(d?"next":"check")}`,"offer kit "+(d?"locked":"equipped"));return["Build","Field engineering",`
    <div class="metrics">
      ${hi("Nearest connection",o)}${hi("Distance",e.distance.toFixed(1)+" m")}
      ${hi("Max link",Math.floor(n)+" m")}${hi("In transit",qt(t.freight))}
    </div>
    <div class="offers inventory">${a("belt","belt","Conveyor","Send dust to the closest station or chain it through an existing line.",s)}
      ${a("relay","beacon","Field relay","Install a permanent launch point for deliveries and shuttles.",r)}
    </div>
    <div class="logistics">
      <span class="picture">${Oo("hopper")}</span>
      <p>Aim at clear ground, at least 10 m from a station. Stand by the hopper and use the handoff control. Each line holds ${qt(Ui(t.grade,t.ranks))} dust and moves loads at ${Wr(t.grade,t.ranks).toFixed(1)} m/s. The relay pays on arrival.</p>
    </div>
    ${Ai(t.lines.length+" conveyor lines  ·  "+t.depots.length+" relays  ·  You earn more kits through blueprints.")}`]}function ym(t,e,n,i=""){let s=e===""?t.face:Number(e),r=Pi.map((d,f)=>cn("region:"+f,`<span>${d}</span><b>${Nn(100*(1-t.surface.left[f]/t.surface.counts[f]))}</b>`,f===s?"chosen":"")).join(""),o=Array.from({length:12},(d,f)=>{let g=s*12+f,v=100*(1-t.surface.plotLeft[g]/t.surface.plots[g]);return cn("travel:"+g,`<span class="stop">${String(g+1).padStart(2,"0")}</span>
      <span class="entry"><strong>${fl[g]}</strong><small>${g===t.plot?"Here  ·  ":""}${Nn(v)} clean</small>${yu(v*0.01)}</span>
      <span class="marker ${t.found[g]?"claimed":""}">${Mn(t.found[g]?"check":"core")}</span>`,g===t.plot?"equipped":"")}).join(""),a=t.load?Qt("home","home","Return with cargo","gold"):t.bookmark?Qt("travel:-1","home","Last strip","gold"):"",l=No(s),c=t.circuit?.route===l,h=n?.circuits?.[s],u=cn("circuit:"+s,`<span class="entry"><strong>${c?"End":"Mark"} ${l.name}</strong>
    <small>${l.length} m  ·  ${h?"Best "+Fo(h,!0):"12 gates"}</small></span>`+(i||Mn("run")),"survey"+(c?" equipped":""));return["Travel map",Nn(t.surface.percent)+" restored",`
    <div class="zones">${r}</div>
    <div class="chart"><figure><canvas id="globe" width="368" height="368" aria-label="Clean glass in blue, dust in rose and cores in gold"></canvas>
      <figcaption>${qt(t.surface.left[s])} dust left</figcaption>${u}${a}</figure>
      <div class="sites">${o}</div></div>
    ${Ai(t.load?"Empty the tank at a relay or conveyor before travelling.":"Choose a worksite to land beside fresh dust. Each gold core earns "+qt(ds)+" credits.")}`]}function bm(t){let e=(n,i,s)=>cn("pref:"+n,"<span>"+i+"</span><b>"+s+"</b>");return["Settings","Flight deck",`<div class="list prefs">
    ${e("music","Music",Qi(t.music))}${e("sound","Sound effects",Qi(t.sound))}
    ${e("sensitivity","Look sensitivity",Math.round(t.sensitivity*100)+"%")}${e("invert","Invert vertical look",Qi(t.invert))}
    ${e("sprint","Keyboard sprint",t.sprint?"Toggle":"Hold")}${e("motion","Camera motion",Qi(t.motion))}
    ${e("scale","Render quality",{low:"Low",auto:"Auto",high:"High"}[t.scale])}${e("frameCap","Frame limit",t.frameCap||"Display")}
    ${e("fps","Frame meter",Qi(t.fps))}${e("contrast","High contrast HUD",Qi(t.contrast))}
    ${e("deadzone","Stick dead zone",Math.round(t.deadzone*100)+"%")}${e("curve","Look response",t.curve)}
    ${e("rumble","Controller vibration",Qi(t.rumble))}${e("touch","Touch buttons",t.touch==="on"?"Always":"Auto")}
    ${e("mirror","Move pad",t.mirror?"Right":"Left")}${e("fixed","Pad position",t.fixed?"Fixed":"Floating")}
    ${document.fullscreenEnabled?Qt("fullscreen","eye",document.fullscreenElement?"Exit full screen":"Full screen"):""}
  </div>${Ai("Select a setting to change it. Auto quality adapts the resolution to frame time.")}`]}function Mm(t,e){return["Campaign saves","On this device",`
    <div class="metrics">${hi("Restored",Nn(t.surface.percent))}${hi("Time",Nr(t.elapsed))}${hi("Grade",t.grade+" / 72")}</div>
    <div class="list">${Qt("export","save","Export campaign","gold")}${Qt("import","pack","Import campaign")}</div>
    ${Ai("Your .sunskim file includes the moon, equipment, cargo and conveyor network. Use it in the browser or any portable edition. The Unreal edition has its own save format.")}
    ${Ai(e?"Progress saves automatically here. Keep an exported copy before removing the app or clearing site data.":"Storage unavailable. Export your campaign before leaving.")}`]}function Sm(t){return["Import campaign?","Replace current progress",`<p>This will replace your local campaign with the imported save. Export your current run first if you want to keep it.</p>
    <div class="metrics">${hi("Restored",Nn(100*t.cleaned/t.total))}${hi("Time",Nr(t.elapsed))}${hi("Grade",t.grade+" / 72")}</div>
    <div class="list">${Qt("back","back","Keep current progress","gold")}${Qt("accept","pack","Replace and play","warn")}</div>`]}var bu=Array.from({length:li},(t,e)=>$n(Math.floor(e/(Ut*Ut)),(e%Ut+0.5)/Ut,(Math.floor(e/Ut)%Ut+0.5)/Ut)),Mu=new Int32Array(li*8);for(let t=0;t<li;t++){let e=t*8,n=Math.floor(t/(Ut*Ut)),i=t%Ut,s=Math.floor(t/Ut)%Ut;for(let r=s-1;r<=s+1;r++)for(let o=i-1;o<=i+1;o++){if(o===i&&r===s)continue;if(o>=0&&r>=0&&o<Ut&&r<Ut)Mu[e++]=n*Ut*Ut+r*Ut+o;else{let a=wi($n(n,(o+0.5)/Ut,(r+0.5)/Ut));Mu[e++]=Math.floor(a/(vt*ie))*Ut+Math.floor(a%vt/ie)}}}var wm=21;function _b(t){let e=[],{up:n,front:i,right:s,vehicle:r}=t,o=qh[r]+0.5;function a(l){if(r&&l.tall<1)return;let c=l.radius+o;if(n.distanceToSquared(l.n)>((wm+c)/bt)**2)return;e.push({x:l.n.dot(s)*bt,y:l.n.dot(i)*bt,width:c})}for(let l of Is)a(l);for(let l of dl(t).obstacles)a(l);return{barriers:e,right:s}}function xb(t,e,n,i){let s=e.dot(t.right),r=e.dot(n),o=Math.hypot(s,r);if(o<0.00001)return 1;let a=s/o,l=r/o,c=1;for(let h of t.barriers){let u=a*h.x+l*h.y;if(u<=0||u>Math.min(wm,i+h.width))continue;let d=Math.abs(h.x*l-h.y*a)-h.width;if(d<0.65)c=Math.max(c,1+Math.min(7,(0.65-d)*4)*(1-0.024*u))}return c}function Tm(t,e){if(e&&e.id===t.id&&e.vehicle===t.vehicle&&e.network===t.networkVersion&&t.surface.tileLeft[e.i]){let i=t.elapsed-e.at;if(i>=0&&i<=1&&(i<0.25||an(t.up,e.n)>(t.vehicle?5.7:3.8)))return e}let n=yb(t,!1,_b(t));return n&&{...n,at:t.elapsed,id:t.id,vehicle:t.vehicle,network:t.networkVersion}}function yb(t,e=!1,n=null){let{tileLeft:i,capacity:s}=t.surface,{up:r,front:o}=t,a=wi(r),l=t.face,c=Math.floor(a%vt/ie),h=Math.floor(Math.floor(a/vt)%vt/ie),u=1/0,d=-1,f=(g)=>{let v=i[g];if(!v)return;let m=bu[g],p=Math.sqrt(r.distanceToSquared(m))*bt,_=1+(1-Tt(m.dot(o)*bt/Math.max(0.001,p),-1,1))*0.59,S=v/s[g];if(t.grade>=35){let E=0;for(let b=g*8;b<g*8+8;b++)E+=i[Mu[b]];let L=E/(ie*ie*8);S=Math.sqrt(S*(0.08*S+0.92*L))}let R=(Math.abs(p-16)+13)*_/Math.pow(0.009+S,t.grade>=35?0.89:0.65);if(R>=u)return;let T=n?R*xb(n,m,o,p):R;if(T<u)u=T,d=g};if(!e){for(let v=Math.max(0,h-5);v<=Math.min(Ut-1,h+5);v++)for(let m=Math.max(0,c-5);m<=Math.min(Ut-1,c+5);m++)f(l*Ut*Ut+v*Ut+m);if(d>=0&&u<(t.grade>=35?115:155))return{n:bu[d],i:d}}for(let g=0;g<li;g++)f(g);return d<0?null:{n:bu[d],i:d}}class Su{constructor(t){this.canvas=t,this.g=t.getContext("2d"),this.texture=document.createElement("canvas"),this.texture.width=this.texture.height=80,this.source=this.texture.getContext("2d"),this.image=this.source.createImageData(80,80),this.next=0}draw(t,e){let n=t.scanTime>0&&!t.flight;if(this.canvas.hidden=!n,!n){this.next=0;return}if(this.next-=e,this.next>0&&e>0)return;this.next=0.087;let{right:i,front:s}=t,r=t.vehicle?51:32,o=tt(),a=this.g,l=this.image.data;for(let d=0;d<80;d++)for(let f=0;f<80;f++){o.copy(t.up).addScaledVector(i,(f-39.5)*r/40/bt).addScaledVector(s,(39.5-d)*r/40/bt).normalize();let g=wi(o),v=4*(d*80+f),m=t.surface.mask[g]>0;l[v]=m?132:10,l[v+1]=m?87:55,l[v+2]=m?112:70,l[v+3]=255}this.source.putImageData(this.image,0,0),a.clearRect(0,0,256,256);let c=(d,f,g)=>{a.strokeStyle=f,a.lineWidth=g,a.beginPath(),a.arc(128,128,d,0,Math.PI*2),a.stroke()};a.save(),c(121,"#091427",12),a.clip(),a.drawImage(this.texture,7,7,242,242),c(62,"#fff8e64c",1);let h=(d,f=!1)=>{let g=d.dot(i),v=d.dot(s),m=bt*121/r,p=f?Math.min(m,106/(Math.hypot(g,v)||1)):m;return[128+g*p,128-v*p]},u=(d,f,g)=>{if(d.dot(t.up)<0.94)return;let[v,m]=h(d);a.beginPath(),a.arc(v,m,f,0,Math.PI*2),a.fillStyle=g,a.fill(),a.strokeStyle="#071228",a.lineWidth=3,a.stroke()};for(let d of t.depots)u(d,9,"#fff8e4");for(let d of t.lines){let f=Ro(t,d.to);if(d.n.dot(t.up)<0.42||f.dot(t.up)<0.42)continue;a.strokeStyle="#ff975e",a.lineWidth=4,a.beginPath(),a.moveTo(...h(d.n)),a.lineTo(...h(f)),a.stroke(),u(d.n,7,"#ff975e")}for(let d=0;d<Be.length;d++)if(!t.found[d])u(Be[d],7,"#ffd54a");for(let d of t.peers.values())u(d.up,6,"#6fe4ff");if(!t.done){if(this.route=Tm(t,this.route),this.route){let[d,f]=h(this.route.n,!0);a.beginPath(),a.arc(d,f,10,0,Math.PI*2),a.strokeStyle="#74ffdc",a.lineWidth=4,a.stroke()}}a.beginPath(),a.moveTo(128,110),a.lineTo(140,142),a.lineTo(128,136),a.lineTo(116,142),a.closePath(),a.fillStyle="#fff8e6",a.fill(),a.lineWidth=3,a.strokeStyle="#091528",a.stroke(),a.restore(),c(121,"#7debdb",3)}}var Yt=(t)=>document.querySelector(t),Bo=(t)=>Array.from(document.querySelectorAll(t)),Ml=(t)=>qt(t)+(t===1?" rank":" ranks");function ts(t){let e=typeof t==="string"&&"ABXY".includes(t)&&t.length===1;if(t=String(t||""),t.startsWith("D-pad ")&&t.length>6)return'<kbd class="cross"><span>✚</span>'+({up:"↑",down:"↓",left:"←",right:"→"}[t.slice(6)]||t.slice(6))+"</kbd>";let n={Menu:"xboxmenu",View:"xboxview"}[t];return`<kbd class="${e?"face "+t:n?"pad-icon":t.includes("stick")?"stick-key":""}">${n?Mn(n):t}</kbd>`}function wu(t,e=!1){if(t==="touch"){if(!e)return"";return'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 10a6 6 0 1 1 11-1M9 16V7a1.7 1.7 0 0 1 3.4 0v5l3.2-1 4.4 3v4l-2 4h-8l-5-6q-1-2 1-2Z"/></svg>Tap to select <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v18M6 9l6-6 6 6M6 15l6 6 6-6"/></svg>Swipe to scroll'}let n=t==="pad";return ts(n?"A":"Enter")+" Select "+ts(n?"D-pad":"↑ ↓")+" Navigate "+(e?ts(n?"B":"Esc")+" Back":"")}var bb=["Move","Look","Sweep","Auto sweep","Sprint or boost","Jump or fly","Return to relay","Ship or collect","Build line or relay","Remote shipment","Workshop","Garage","Change gear","Camera","Travel map","Scan","Pause"],Em={keys:["WASD","Mouse or arrow keys","Hold left click or Z","Right click or T","Hold Shift","Space","H","E","G","V","Q","R","Wheel, [ ] or 1–8","C","M or Tab","F","Esc or P"],pad:["Left stick","Right stick","RT","LT","Left stick click","A","B","X","D-pad left","Right stick click","Y","D-pad down","LB / RB","D-pad right","View","D-pad up","Menu"],touch:["Drag the pad","Swipe open space","Tap the brush","Tap again to stop","Runner","Chevrons","House","Arrow","Antenna","Rocket","Store","Vehicle","Two arrows","Eye","Globe","Radar","Pause"]};function Rm(t,e,n,i,s,r,o={}){let{amount:a=1,crew:l,prepared:c}=o;if(t==="settings")return bm(n);if(t==="shop")return pm(e,a,o.priority);if(t==="blueprints")return mm(e,r);if(t==="map")return ym(e,r,n,i==="touch"?"":ts(i==="pad"?"Y":"T"));if(t==="garage")return _m(e,n);if(t==="paint")return vm(e,n);if(t==="build")return xm(e);if(t==="files")return Mm(e,s);if(t==="accept")return Sm(c.d);if(t==="crew")return l.panel();if(t==="help"){let h=r||i,u=Object.entries({keys:"Keyboard",pad:"Xbox",touch:"Touch"}).map(([g,v])=>cn("scheme:"+g,v,h===g?"chosen":"")).join(""),d=bb.map((g,v)=>`<div><dt>${g}</dt><dd>${h==="pad"?ts(Em[h][v]):Em[h][v]}</dd></div>`).join(""),f={keys:"Click the moon to capture the mouse. Press Esc to release it. You can also drag to look or turn with the arrow keys.",touch:"Move on one side and swipe to look on the other. Try holding jump while you steer. Switch sides in Settings.",pad:"Press a button to connect a standard gamepad. Use the D-pad to move through menus, A to select and B to go back."}[h];return["How to play","Pilot handbook",`
      <p>Sweep the rose dust to uncover solar glass. Use the shuttle and hand over your first load at a relay, then return to your strip. New blueprints unlock as you clean. Spend delivery credits to tune the equipment.</p>
      <div class="switches">${u}</div>
      <dl class="guide">${d}</dl>
      <p>${f}</p>
      <p>In the workshop, choose a plan to preview which ranks your credits can buy. Fit the plan once or pick individual tracks. Turn on Auto-fit for ongoing balanced upgrades.</p>
      <p>Scan for fresh dust and sun cores. Each core pays 12,500 credits. Find six cores in a sector to earn its paint in Garage → Paint shop. The map has 72 worksites. Unload before travelling.</p>
      <p>Mark a survey route under the globe. Cross 12 arches and return to the first one, on foot or in any vehicle. You can keep sweeping. Travel resets the lap. Personal bests stay on this device.</p>
      <p>Build a conveyor to the nearest station. Drop dust at the intake and follow the moving load. Credits arrive when it reaches a relay. Remote shipping opens at 97% and pays 80%. The orbital array clears the final 1%.</p>`]}if(t==="pause")return[l?.connected?"Crew active":"Shift paused","Vesper  /  "+Nr(e.elapsed),`
      <div class="list">
        ${Qt("resume","play","Resume shift","gold")}
        ${Qt("help","book","How to play")}
        ${Qt("settings","options","Settings")}
        ${Qt("blueprints","upgrade","Blueprints")}
        ${!l?.guest?Qt("save","save","Save shift")+(!l?.connected?Qt("files","pack","Campaign saves"):""):""}
        ${l?.supported?Qt("crew","globe","Play co-op"):""}
        ${l?.connected?Qt("disconnect","home",l.guest?"Leave crew":"Close crew"):Qt("title","home","Return to title")+Qt("reset","restart","Restart moon","warn")}
      </div><p class="footnote">${l?.connected?"The crew keeps playing while menus are open. The host owns the save.":s?"Progress saves here automatically.":"Storage unavailable. Export a backup before leaving."}</p>`];if(t==="reset")return["Restart moon?","New shift",`
    <p>Restarting replaces the save on this device. All restored panels, credits and equipment will be lost.</p>
    <div class="list">${Qt("back","back","Keep this shift","gold")}${Qt("restart","restart","Restart moon","warn")}</div>`];if(t==="win")return["Vesper restored","100% clean",`
    <img class="prize" src="../assets/emblem.png" alt="">
    <p>All six sectors are shining. The orbital array swept up the last specks of dust.</p>
    <div class="stats"><span>${Nr(e.completedAt)}<small>Playing time</small></span>
      <span>${e.trips}<small>Shipments</small></span><span>${e.coreCount}/72<small>Sun cores</small></span></div>
    <div class="list">${Qt("resume","play","Keep exploring","gold")}
      ${Qt("blueprints","upgrade",Ml(e.purchased)+" fitted")}
      ${l?.connected?Qt("disconnect","home","Close session"):Qt("title","home","Return to title")}</div>`];throw Error("Unknown menu")}var Am=new WeakMap;function Mb(t,e,n){let i=t.canvas.width,s=Am.get(e);if(s?.face===n&&s.revision===e.revision&&s.image.width===i)return s;let r=i/2,o=r-20,a=t.createImageData(i,i),l=a.data,c=ve[n].clone().addScaledVector(he(ve[n]),-0.12).normalize(),h=he(ve[n]).projectOnPlane(c).normalize(),u=h.clone().cross(c),d=tt();for(let g=0;g<i;g++)for(let v=0;v<i;v++){let m=(v-r)/o,p=(r-g)/o,w=1-m*m-p*p;if(w<0)continue;let _=Math.sqrt(w);d.copy(c).multiplyScalar(_).addScaledVector(u,m).addScaledVector(h,p);let S=wi(d),R=(v+i*g)*4,T=Math.min(1.12,0.32+_*0.61+p*0.29-m*0.12+0.09*Math.sin(S*3.4)),E=e.mask[S],L=(1-_)**3;l[R]=(E?230:20)*T+L*85,l[R+1]=(E?181:138)*T+L*135,l[R+2]=(E?205:175)*T+L*172,l[R+3]=255}let f={face:n,revision:e.revision,image:a,n:c,up:h,right:u,C:r,R:o};return Am.set(e,f),f}function Sl(t,e,n=-1,i=!1){let s=Yt("#globe");if(!s)return;let r=s.getContext("2d"),{image:o,n:a,up:l,right:c,C:h,R:u}=Mb(r,t.surface,e);r.putImageData(o,0,0);function d(f,g,v){if(f.dot(a)<0)return;r.beginPath(),r.arc(h+f.dot(c)*u,h-f.dot(l)*u,g,0,ge*2),r.fillStyle=v,r.fill(),r.lineWidth=4,r.strokeStyle="#06172d",r.stroke()}if(i||t.circuit?.route?.sector===e){let f=No(e);r.beginPath();for(let g of f.points)r.lineTo(h+g.dot(c)*u,h-g.dot(l)*u);r.closePath(),r.lineJoin="round",r.lineWidth=7,r.strokeStyle="#0a2846",r.stroke(),r.lineWidth=3,r.strokeStyle="#65ffdc",r.stroke();for(let g of f.points)d(g,2.2,"#6affd8");d(t.circuit?.route===f?t.circuit.target:f.points[0],6,"#fff")}for(let f of t.depots)d(f,5.4,"#fff");for(let{n:f}of t.lines)d(f,3.6,"#ff957d");if(Be.forEach((f,g)=>{if(!t.found[g]&&Math.floor(g/12)===e)d(f,5.1,"#ffc34b")}),n>=0)d(Ar(n),10,"#fff2c1");d(t.up,8,"#6affd8")}function Fr(){let t=Yt("#shade").hidden?Yt("#title"):Yt("#panel"),e=Array.from(t.querySelectorAll("button:not(:disabled),a[href],textarea")).filter((n)=>n.getClientRects().length);return e.filter((n)=>n.closest("#contents,#start-menu")).concat(e.filter((n)=>!n.closest("#contents,#start-menu")))}function es(t){t?.focus({preventScroll:!0}),t?.scrollIntoView({block:"nearest",inline:"nearest"})}function Cm(t){let e=Fr(),n=document.activeElement;if(!e.length)return;if(t==="confirm")return(e.includes(n)?n:e[0]).click();if(!e.includes(n))return es(e[0]);let i=n.getBoundingClientRect(),s=null,r=1/0,o=t==="down"||t==="up";for(let l of e){if(l===n)continue;let c=l.getBoundingClientRect(),h=(c.left+c.right-i.left-i.right)*0.5,u=(c.top+c.bottom-i.top-i.bottom)*0.5,d=o?u:h,f=o?h:u;if((t==="down"||t==="right"?d:-d)<5)continue;let g=Math.abs(d)+Math.abs(f)*2.5;if(g<r)r=g,s=l}let a=["down","right"].includes(t)?1:-1;es(s||e[(e.indexOf(n)+e.length+a)%e.length])}var Ye=(t,e)=>{if(t.textContent!==e)t.textContent=e},Tu=(t,e)=>{if(t._html!==e)t.innerHTML=e,t._html=e},zo=(t,e)=>{t.style.width=Tt(e*100,0,100).toFixed(2)+"%"},Sb={keys:{build:"G",home:"H",remote:"V",interact:"E",view:"C",scan:"F",map:"M",garage:"R",shop:"Q",pause:"Esc",sweep:"Left click",move:"WASD"},pad:{build:"D-pad ←",home:"B",remote:"R stick",interact:"X",view:"D-pad →",scan:"D-pad ↑",map:"View",garage:"D-pad ↓",shop:"Y",pause:"Menu",sweep:"RT",move:"L stick"},touch:{build:"Antenna",home:"House",remote:"Rocket",interact:"Arrow",view:"Eye",scan:"Radar",map:"Globe",garage:"Car",shop:"Store",pause:"Pause",sweep:"Brush",move:"Pad"}};class Eu{constructor(){this.nodes={};for(let t of Bo("#hud [id]"))this.nodes[t.id]=t;if(this.actions=Object.fromEntries(Bo("#action-row button").map((t)=>[t.dataset.act,t])),this.buttons=Object.fromEntries(Bo("[data-press]").map((t)=>[t.dataset.press,t])),this.radar=new Su(this.nodes.radar),this.zone="",this.cargoState={},this.unlockTime=0,this.meter=new Dl,this.occlusion=[],typeof ResizeObserver<"u"){this.resizeObserver=new ResizeObserver(()=>{this.boundsDirty=!0});for(let t of["hud","track","cargo","resources","quick","instruction","milestone","radar"])this.resizeObserver.observe(t==="hud"?Yt("#hud"):this.nodes[t])}this.money=this.ore=this.gear=-1,this.spark=this.gain=0}device(t){this.deviceName=t,this.boundsDirty=!0,this.keys=Sb[t];for(let e of Bo("#quick button")){let n=this.keys[e.dataset.act];Tu(e.querySelector("i"),ts(n)),e.setAttribute("aria-label",e.title+" ("+n+")")}this.action("home","Recall"),this.action("view","Camera")}action(t,e){Tu(this.actions[t],ts(this.keys[t])+e)}dust(t){this.gain+=t,this.spark=0.44}goal(t,e){let n=this.keys;if(t.flight)return"Shuttle to relay  ·  "+Math.ceil((1-t.flight.progress)*t.flight.duration)+" s";if(t.circuit?.route)return t.circuit.label;if(t.core!==-1)return n.interact+"  ·  Recover sun core  +12,500";if(t.inlet>=0&&t.load)return n.interact+"  ·  Send "+qt(t.load)+" dust along line "+(t.inlet+1);if(t.near&&t.locker>0)return n.interact+"  ·  Collect held crew cargo  +"+qt(t.load+t.locker);if(t.near&&t.load>0&&(!t.working||t.full))return n.interact+"  ·  Hand over "+qt(t.load)+" dust";if(t.full)return t.remoteReady?n.remote+"  ·  Send for 80% or visit a relay":n.home+"  ·  Tank full. Ride back to the relay";if(t.done)return t.coreCount<72?n.scan+"  ·  Track the remaining sun cores":"Vesper restored";if(t.lift>t.ceiling)return"Fly lower to collect dust";if(!t.trips&&!t.load){if(t.freight)return"First load on the belt  ·  Paid on arrival";if(this.deviceName==="touch")return e.auto?"Drag the pad to sweep rose dust":"Tap the brush, then drag the pad to move";if(this.deviceName==="pad")return"Move with the left stick and hold RT to sweep";return"Move with WASD and hold left click to sweep"}if(!t.purchased){if(t.available>0&&t.credits>=t.price)return n.shop+"  ·  Choose your first upgrade";if(t.grade===0&&!t.available&&t.load&&(!t.working||t.elapsed-t.lastGain<1.85))return qt(hm(t))+" dust to your first rank"}if(t.grade===71&&!t.done){let i=ko(t);if(i.remaining<=1e4)return qt(i.remaining)+" dust to "+i.name.toLowerCase();if(t.remoteReady&&t.load&&!t.near&&!t.working)return n.remote+"  ·  Send for "+qt(t.remoteValue)+" credits (80%)"}if(t.near&&!t.load&&t.bookmark)return n.home+"  ·  Return to the last strip";if(t.scanTime>0||t.working&&t.elapsed-t.lastGain<1.85)return"";if(t.working&&t.elapsed-t.lastGain>1.85)return n.scan+"  ·  Find a fresh strip";if(t.load&&!t.trips)return n.home+"  ·  Take your dust back to the relay";if(t.trips&&t.grade<4&&!t.lines.length&&t.base.distance<56&&t.base.distance>13)return n.build+"  ·  Build your first conveyor";if(t.surface.percent>94)return n.scan+"  ·  Track the last patches";return""}cargo(t){let e=this.cargoState,n=this.nodes,{load:i,cap:s,freight:r,available:o,purchased:a,autoFit:l,remoteReady:c,done:h}=t;if(e.load===i&&e.cap===s&&e.freight===r&&e.available===o&&e.purchased===a&&e.autoFit===l&&e.remoteReady===c&&e.done===h&&e.device===this.deviceName)return;e.load=i,e.cap=s,e.freight=r,e.available=o,e.purchased=a,e.autoFit=l,e.remoteReady=c,e.done=h,e.device=this.deviceName,Ye(n.load,qt(i)+" / "+qt(s)),zo(n.fill,i/s),n.cargo.classList.toggle("full",t.full),this.action("remote","Remote +"+qt(t.remoteValue)),Ye(n["tank-hint"],h?"100% restored":t.full?"Cargo full":r?qt(r)+" dust in transit":l?"Auto-fit  ·  "+Ml(a):o?Ml(o)+" ready  ·  "+qt(t.price)+" cr":c?"Remote shipping pays 80%":"Sweep to earn tuning ranks")}unlock(t){if(t>=72)return;this.unlockTime=5.5;let e=this.nodes.milestone;Tu(this.nodes["reward-art"],bl(t)),Ye(e.querySelector("b"),"Grade "+t+"  /  Unlocked"),Ye(e.querySelector("strong"),xn[t][0]),Ye(e.querySelector("span"),xn[t][1])}clearPoint(t,e,n,i,s=33){if(this.boundsDirty||this.w!==n||this.h!==i)this.w=n,this.h=i,this.boundsDirty=!1,this.occlusion=["track","cargo","resources","quick","instruction","milestone","radar"].map((a)=>this.nodes[a].getBoundingClientRect()).filter((a)=>a.width&&a.height);let r=Tt(t,34,n-34),o=Tt(e,s,i-s);for(let a of this.occlusion){if(r<a.left-33||r>a.right+33||o<=a.top-s||o>=a.bottom+s)continue;o=a.top>i*0.54?a.top-s:a.bottom+s}return[r,Tt(o,s,i-s)]}pin(t,e,n,i,s=1){if(t.hidden=!e,!e)return;let{w:r,h:o}=i.size,a=Math.round(an(n.up,e)),l=i.project(e,s),c=l.visible&&a<(t.id==="arch"?90:20)&&l.y>o*0.16&&l.y<o*0.72,h=e.dot(n.right),u=Math.atan2(h,e.dot(n.front));if(t.id==="arch")t.querySelector("i").style.transform="rotate("+u+"rad)";let d=Tt(u/(Math.PI*0.5),-1,1),f=c?l.x:r*0.5+(r*0.5-42)*d,g=c?l.y:t.id==="core"?o*0.39:o*0.3,[v,m]=this.clearPoint(f,g,r,o);t.style.transform="translate3d("+v.toFixed(1)+"px,"+m.toFixed(1)+"px,0) translate(-50%,-50%)",Ye(t.querySelector("b"),(c?"":u<-0.12?"‹ ":"")+a+" m"+(!c&&u>0.12?" ›":""))}draw(t,e,n,i,s=i){let r=this.nodes,o=this.buttons;if(this.ore!==t.surface.remaining)this.ore=t.surface.remaining,Ye(r.percent,Nn(t.surface.percent)),zo(r.progress,t.surface.percent*0.01);Ye(r.sector,Pi[t.face]);let a=Math.min(72,t.grade+1);if(t.grade===71&&!t.done){let u=ko(t);Ye(r.grade,t.remoteReady?"99%":"97%"),Ye(r["unlock-title"],u.name),zo(r["unlock-progress"],u.ratio)}else Ye(r.grade,t.done?"Grade 72":"Next "+a),Ye(r["unlock-title"],t.done?"Restored":xn[a][0]),zo(r["unlock-progress"],t.progress);if(this.unlockTime-=i,r.milestone.hidden=this.unlockTime<=0,r.fps.hidden=!e.prefs.fps,!s)this.meter.reset();if(e.prefs.fps){let u=s>0?this.meter.advance(s):0;Ye(r.fps,(u===0?"…":u<10?u.toFixed(1):Math.round(u))+" fps")}if(t.credits!==this.money)this.money=t.credits,Ye(r.credits,qt(t.credits));if(Ye(r.cores,t.coreCount+"/72"),t.slot!==this.gear)this.gear=t.slot,Ye(r.tool,t.label),r["active-icon"].src="./assets/"+(t.vehicle?t.hover?"hover":"ride":"brush")+".png";if(this.cargo(t),r.toggle.hidden=!n.auto,r.jet.hidden=t.jet>0.992&&!t.flying,!r.jet.hidden)zo(r.jet.querySelector("i"),t.jet);let l=t.core!==-1||t.near&&(t.load||t.locker)||t.inlet>=0&&t.load;this.actions.remote.hidden=!t.remoteReady||!t.load||t.near||!!t.flight,this.actions.interact.hidden=!l||!!t.flight,this.actions.home.hidden=!!t.flight||t.near&&(!t.bookmark||!!t.load),this.action("home",t.near?"Last strip":"Shuttle"),this.action("interact",t.core!==-1?"Collect core":t.inlet>=0?"Load line":"Ship +"+qt(t.load+t.locker)),o.toggle.classList.toggle("on",n.auto),o.boost.classList.toggle("on",n.run),o.interact.classList.toggle("ready",!this.actions.interact.hidden),o.home.classList.toggle("ready",t.full&&!t.near),o.remote.hidden=!t.remoteReady,o.remote.classList.toggle("dim",!t.load),this.radar.draw(t,i);let c=this.goal(t,n);if(r.instruction.hidden=!c||this.unlockTime>0,c)Ye(r.instruction,c);let h=!t.flight&&t.circuit?.target;if(this.pin(r.arch,h,t,e,6.6),this.pin(r.relay,!h&&t.load&&!t.near&&!t.flight&&t.inlet===-1&&t.scanTime<=0?t.outlet.n:null,t,e,3.4),this.pin(r.core,h&&t.scanTime<=0?null:t.scanTime>0?t.scannedCore:t.core>=0?Be[t.core]:null,t,e,1.7),this.pin(r["dust-pin"],t.scanTime>0&&t.scanned&&an(t.up,t.scanned)>3?t.scanned:null,t,e,0.5),this.spark-=i,r.earn.hidden=this.spark<=0,this.spark>0){let u=e.project(t.target,0.71),{w:d,h:f}=e.size;Ye(r.earn,"+"+qt(this.gain));let[g,v]=this.clearPoint(Tt(u.x,36,d-76),Tt(u.y-18,85,f-80),d,f,24);r.earn.style.transform="translate3d("+g.toFixed(0)+"px,"+v.toFixed(0)+"px,0)",r.earn.style.opacity=Tt(this.spark*5,0,1)}else this.gain=0}}function Au(t,e,n=0,i=1){if(!Number.isInteger(n)||!Number.isInteger(i)||t.flight)return!1;switch(e){case"buy":return n>=0&&n<12&&[1,8,2304].includes(i)&&!!t.buy(n,i);case"fit":return cm(t,n,i);case"balance":return!!t.buy();case"auto":return t.toggleFit(),!0;case"gear":return t.choose(n);case"tool":return t.equip(0,n);case"place":return(n===0||n===1)&&t.build(n?"relay":"belt");case"travel":return t.travelTo(n);case"next":return t.cycle(),!0;case"prev":return t.cycle(-1),!0;case"home":return t.recall();case"remote":return!!t.ship(!0);case"interact":return t.interact();default:return!1}}var Ru=12000,Cu=(t)=>t?.readyState==="open",Sn=(t,e,n)=>Number.isFinite(t)&&t>=e&&t<=n,Fm=(t,e=1)=>Array.isArray(t)&&t.length===3&&t.every((n)=>Sn(n,-e,e)),wl=(t)=>Fm(t,1.001)&&Math.abs(Math.hypot(...t)-1)<0.0001,wb=(t)=>(t.type==="offer"?"SUN2H-":"SUN2G-")+btoa(t.sdp);function Im(t,e){let n=t.replace(/\s/g,"");if(n.length>18000||!n.startsWith(e==="offer"?"SUN2H-":"SUN2G-"))throw Error("Wrong session code");let i=atob(n.slice(6));if(!i.startsWith("v=0")||!i.includes("m=application ")||/m=(audio|video) /.test(i))throw Error("Expected a SUNSKIM session");return{type:e,sdp:i}}async function Pm(t){if(t.iceGatheringState!=="complete")await new Promise((e)=>{let n=()=>{clearTimeout(s),t.removeEventListener("icegatheringstatechange",i),e()},i=()=>{if(t.iceGatheringState==="complete")n()},s=setTimeout(n,3200);t.addEventListener("icegatheringstatechange",i)});if(!t.localDescription)throw Error("Invite no longer available");return wb(t.localDescription)}function Lm(t,e){return{id:t,n:e.up.toArray(),f:e.front.toArray(),v:e.velocity.toArray(),lift:e.lift,pitch:e.pitch,paint:e.paint||0,tool:e.tool,vehicle:e.vehicle,load:e.load,work:e.working,jet:e.jet,lean:e.lean,travel:e.travel,warp:e.id,flight:e.flight?[e.flight.duration,e.flight.progress]:null,bookmark:e.bookmark?[e.bookmark.n.toArray(),e.bookmark.f.toArray()]:null}}function Dm(t,e){let n=[Lm(0,t),...Array.from(t.peers,([i,s])=>Lm(i,s))];return{type:"frame",data:pl(t),delta:e,people:n,locker:t.locker,launch:t.launch,launchId:t.launchId}}function Tb(t){return t&&Number.isInteger(t.id)&&Sn(t.id,0,1e7)&&wl(t.n)&&wl(t.f)&&Fm(t.v,80)&&Math.abs(tt().fromArray(t.n).dot(tt().fromArray(t.f)))<0.001&&Sn(t.lift,0,100)&&Sn(t.pitch,-1.3,0.91)&&Number.isInteger(t.paint)&&Sn(t.paint,0,ln.length-1)&&Number.isInteger(t.vehicle)&&Sn(t.vehicle,0,6)&&Number.isInteger(t.tool)&&Sn(t.tool,0,7)&&Number.isInteger(t.load)&&Sn(t.load,0,1e6)&&typeof t.work==="boolean"&&Sn(t.jet,0,1)&&Sn(t.lean,-1.1,1.1)&&Sn(t.travel,0,100000000000)&&Number.isSafeInteger(t.warp)&&(!t.flight||Array.isArray(t.flight)&&Sn(t.flight[0],0.1,40)&&Sn(t.flight[1],0,1))&&(!t.bookmark||Array.isArray(t.bookmark)&&wl(t.bookmark[0])&&wl(t.bookmark[1]))}function Eb(t,e,n){let i=tt().fromArray(e.n),s=tt().fromArray(e.f),r=t.remoteWarp!==e.warp||t.up.distanceToSquared(i)>0.012,o=t.load;if(r)t.warp(i,s),t.remoteWarp=e.warp;let a=r||e.flight?1:n?0.26:0.82;if(t.up.lerp(i,a).normalize(),!n||r||e.flight)t.front.copy(s),t.pitch=e.pitch;if(t.front.projectOnPlane(t.up).normalize(),t.velocity.fromArray(e.v),t.lift+=(e.lift-t.lift)*a,!n)t.paint=e.paint;if(t.tool=e.tool,t.vehicle=e.vehicle,t.floor=Ei(t,t.up),t.load=e.load,t.working=e.work,t.jet=e.jet,t.lean=e.lean,!n||r)t.travel=e.travel;if(e.flight)t.scanTime=0;if(t.flight=e.flight?{duration:e.flight[0],progress:e.flight[1]}:null,t.bookmark=e.bookmark?{n:tt().fromArray(e.bookmark[0]),f:tt().fromArray(e.bookmark[1])}:null,t.aim(),n&&t.load>o)t.lastGain=t.elapsed,t.notice("dust",t.load-o)}function Um(t){let e=(n,i)=>Number.isFinite(n)?Tt(n,-i,i):0;return{x:e(t.x,1),y:e(t.y,1),yaw:e(t.yaw,3.5),pitch:e(t.pitch,2.4),jump:t.jump===!0,fire:t.fire===!0,run:t.run===!0,hold:t.hold===!0}}var Nm=(t,e)=>({...e,jump:t.jump||e.jump,yaw:Tt((t.yaw||0)+(e.yaw||0),-4,4),pitch:Tt((t.pitch||0)+(e.pitch||0),-3,3)});class Iu{constructor(t,e){this.s=t,this.ui=e,this.supported=typeof RTCPeerConnection<"u"&&(location.hostname==="nearbycoder.github.io"||["localhost","127.0.0.1"].includes(location.hostname)||!1),this.links=new Map,this.ids=this.timer=0,this.guest=this.connected=!1,this.deltas=[],this.input={},this.page="pick",this.code=this.error=""}panel(){let t=1+this.s.peers.size,e='<textarea class="session-text" id="pair-input" rows="3" placeholder="Paste a private crew code" aria-label="Private crew code" autocomplete="off" spellcheck="false" maxlength="18000"></textarea>',n=`<textarea class="session-text" id="pair-output" rows="3" readonly aria-label="Your crew code" spellcheck="false">${this.code}</textarea>`,i="";if(this.page==="pick"){let r=this.connected?"Invite another pilot":"Host this campaign";i=`<p>Play together in browsers on a trusted local network. The host keeps the moon and the save. Each pilot carries a separate load. Everyone shares equipment, credits and the filter.</p>
        <div class="list">${!this.guest&&t<16?Qt("net:host","globe",r,"gold"):""}
        ${!this.connected?Qt("net:join","next","Join a crew"):Qt("disconnect","home",this.guest?"Leave crew":"Close crew","warn")}</div>
        <p class="footnote">Use two private codes to connect directly. Codes can contain network addresses. Share them only with someone you trust. Keep the host tab open and visible.</p>`}else if(this.page==="waiting")i="<p>Preparing a direct connection…</p>";else if(this.page==="offer")i=`<p>Send your invitation to one pilot. Ask them to choose Join a crew and return their reply code.</p>
      ${n}<div class="session-buttons">${Qt("net:copy","pack","Copy invitation")}</div>
      <textarea class="session-text" id="pair-input" rows="3" placeholder="Paste a private crew code" aria-label="Private crew code" autocomplete="off" spellcheck="false" maxlength="18000"></textarea><div class="session-buttons">${Qt("net:finish","check","Connect with reply","gold")}</div>`;else if(this.page==="join")i=`<p>Paste the host’s invitation here. Your solo campaign will stay on this device.</p>
      ${'<textarea class="session-text" id="pair-input" rows="3" placeholder="Paste a private crew code" aria-label="Private crew code" autocomplete="off" spellcheck="false" maxlength="18000"></textarea>'}<div class="session-buttons">${Qt("net:answer","globe","Create reply","gold")}</div>`;else if(this.page==="answer")i=`<p>Send this reply to the host. Stay here while they connect.</p>${n}
      <div class="session-buttons">${Qt("net:copy","pack","Copy reply","gold")}</div>`;else i="<p>Connecting to the crew and loading the shared moon…</p>";return["Local crew",this.connected?t+" / 16 pilots":"Browser co-op",i+'<span class="session-info" role="status">'+this.error+"</span>"]}report(t){this.error=t;let e=document.querySelector(".session-info");if(e)e.textContent=t}async action(t){if(!this.supported)return;if(t==="copy"){let n=document.querySelector("#pair-output");try{await navigator.clipboard.writeText(this.code),this.report("Code copied.")}catch{n?.focus(),n?.select(),this.report("Select Copy to share this code.")}return}let e=document.querySelector("#pair-input")?.value||"";this.error="";try{if(t==="join"&&!this.connected)this.cancel(),this.page="join";else if(t==="host"&&!this.guest&&this.links.size<15){this.cancel(),this.page="waiting",this.ui.refresh();let n=this.start(!0),{pc:i}=n;this.bind(n,i.createDataChannel("sunskim2",{ordered:!0})),await i.setLocalDescription(await i.createOffer());let s=await Pm(i);if(this.pending!==n)return;this.code=s,this.page="offer"}else if(t==="answer"&&!this.connected){let n=Im(e,"offer");this.cancel(),this.page="waiting",this.ui.refresh();let i=this.start(!1),{pc:s}=i;s.ondatachannel=(o)=>{if(o.channel.label!=="sunskim2"||i.channel){o.channel.close();return}this.bind(i,o.channel)},await s.setRemoteDescription(n),await s.setLocalDescription(await s.createAnswer());let r=await Pm(s);if(this.pending!==i)return;this.code=r,this.page="answer"}else if(t==="finish"&&this.pending?.host){let n=Im(e,"answer"),i=this.pending;if(await i.pc.setRemoteDescription(n),this.pending===i)this.page="sync"}this.ui.refresh()}catch{if(this.page==="waiting")this.cancel(),this.ui.refresh();this.report("Could not use that code. Check the full code or create a fresh invitation.")}}start(t){let e={host:t,id:++this.ids,pc:new RTCPeerConnection({iceServers:[],bundlePolicy:"max-bundle"}),queue:[],parts:[],results:[],commands:0,received:0};return this.pending=e,e.pc.onconnectionstatechange=()=>{if(["failed","closed"].includes(e.pc.connectionState))this.drop(e)},e}bind(t,e){t.channel=e,e.bufferedAmountLowThreshold=98304,e.onbufferedamountlow=()=>this.drain(t),e.onclose=()=>this.drop(t),e.onerror=()=>this.drop(t),e.onmessage=(i)=>{try{if(typeof i.data!=="string"||i.data.length>(t.host?640:62000))throw Error();let s=JSON.parse(i.data);if(t.host)this.fromGuest(t,s);else this.fromHost(t,s)}catch{this.drop(t)}};let n=()=>{if(this.pending!==t||t.closed)return;if(t.host){let i=this.s.join(t.id,(r,o)=>{if(!["dust","jump"].includes(r))this.send(t,{type:"event",event:r,message:o})});if(!i){this.drop(t);return}t.player=i,t.lastInput=performance.now(),this.links.set(t.id,t),this.connected=!0,this.s.surface.onTake=(r)=>this.deltas.push(r);let s=Po(this.s);this.send(t,{type:"start",id:t.id,size:s.length});for(let r=0;r<s.length;r+=Ru)this.send(t,{type:"chunk",value:s.slice(r,r+Ru)});if(this.send(t,{type:"end",initial:Dm(this.s,[])}),t.closed)return;this.pending=null,this.page="pick",this.code="",this.ui.play("Pilot "+t.id+" joined")}else this.page="sync",this.ui.refresh()};if(e.onopen=n,Cu(e))n()}send(t,e){if(!Cu(t.channel))return;let n=JSON.stringify(e);if(n.length>62000||t.queue.length>580){this.drop(t);return}t.queue.push(n),this.drain(t)}drain(t){try{while(Cu(t.channel)&&t.queue.length&&t.channel.bufferedAmount<262144)t.channel.send(t.queue.shift())}catch{this.drop(t)}}fromGuest(t,e){let n=t.player;if(!n||t.closed)return;let i=performance.now();if(!t.window||i-t.window>1000)t.window=i,t.commands=t.received=0;if(++t.received>150)throw Error("Input rate exceeded");if(e.type==="input")n.paint=Ls(this.s,e.paint),n.input=Nm(n.input,Um(e.value)),t.lastInput=i;else if(e.type==="do"&&++t.commands<=20){let s=Au(n,e.action,e.n,e.amount);if(this.send(t,{type:"result",ok:s,action:e.action}),s)this.ui.changed()}}fromHost(t,e){if(e.type==="start"&&this.pending===t&&Number.isInteger(e.size)&&e.size>0&&e.size<=Zi&&Number.isInteger(e.id))t.size=e.size,t.id=e.id,t.index=0,t.parts=[];else if(e.type==="chunk"&&t.size&&typeof e.value==="string"&&e.value.length<=Ru&&e.value.length>0){if(t.index+=e.value.length,t.index>t.size)throw Error();t.parts.push(e.value)}else if(e.type==="end"&&t.size&&t.index===t.size&&this.pending===t){let n=t.parts.join("");t.parts=[],t.size=0;let{view:i,altView:s}=this.s;if(this.backup=Po(this.s),!tu(this.s,n))throw this.backup=null,Error("Invalid campaign");this.guest=this.connected=!0,this.server=t,this.pending=null,this.s.view=i,this.s.altView=s,this.timer=0,this.input={},this.receiveFrame(t,e.initial),this.page="pick",this.code="",this.ui.play("Crew connected")}else if(this.server===t){if(e.type==="event"&&typeof e.message==="string"){let n=["ship","equip","travel","build","buy","full","core","error","belt","info"];this.s.notice(n.includes(e.event)?e.event:"info",e.message.slice(0,124))}else if(e.type==="result"){if(t.results.length>=40||typeof e.action!=="string"||e.action.length>40)throw Error();t.results.push(e)}else if(e.type==="frame")this.receiveFrame(t,e)}}receiveFrame(t,e){let{data:n,delta:i,people:s}=e,r=this.s,o=Qh(r,n);if(!o||!Array.isArray(s)||s.length>16||!s.every(Tb)||!Array.isArray(i)||i.length>4600||!i.every((h)=>Number.isInteger(h)&&h>=0&&h<Eo)||!Number.isInteger(e.locker)||e.locker<0||e.locker>n.locker)throw Error();for(let h of i)r.surface.take(h);let a=n.grade===72&&!r.done,l=r.grade;if(a)r.surface.finish();if(n.cleaned!==r.surface.cleaned)throw Error("Out of sync");for(let h of["elapsed","credits","sent","trips","fees","grade","completedAt","claimed","autoFit","found","ranks"])r[h]=n[h];if(r.locker=e.locker,r.done=n.grade===72,r.syncLevel(),r.lines.length!==o.lines.length||r.depots.length!==o.stations.length)r.depots=o.stations,r.lines=o.lines,r.networkVersion++;r.packets=o.packets,r.launch=Sn(e.launch,0,4.7)?e.launch:0,r.launchId=Number.isInteger(e.launchId)&&r.depots[e.launchId]?e.launchId:0;let c=new Set(s.map((h)=>h.id));if(!c.has(t.id)||c.size!==s.length)throw Error("Invalid crew");for(let[h]of r.peers)if(!c.has(h))r.peers.delete(h);for(let h of s){let u=h.id===t.id,d=u?r:r.peers.get(h.id)||r.join(h.id,()=>{});if(!d)throw Error("Crew full");Eb(d,h,u)}if(a)r.notice("win","Vesper restored");else if(l!==r.grade)r.notice("grade","New blueprint");for(let h of t.results.splice(0))this.ui.result(h.action,h.ok===!0)}request(t,e,n){if(this.guest)return this.send(this.server,{type:"do",action:t,n:e,amount:n}),!1;return Au(this.s,t,e,n)}advance(t,e){let n=this.s;if(this.timer+=e,this.guest){if(this.input=Nm(this.input,Um(t)),!n.flight)n.predict(t,e);if(this.timer>=0.022222222222222223)this.timer=0,this.send(this.server,{type:"input",value:this.input,paint:n.paint||0}),this.input={};return}if(this.connected){for(let s of this.links.values())if(performance.now()-s.lastInput>450)s.player.input={}}if(n.advance(t,e),!this.connected||this.timer<0.0625)return;this.timer=0;let i=Dm(n,this.deltas);this.deltas=[];for(let s of this.links.values())this.send(s,i)}drop(t,e=!1){if(!t||t.closed)return;if(t.closed=!0,this.pending===t){if(this.pending=null,this.page="pick",this.code="",!e)this.error="Connection closed. Create a new invitation to try again.",this.ui.refresh()}if(t===this.server){if(this.s.peers.clear(),this.server=null,this.guest=this.connected=!1,this.backup)tu(this.s,this.backup);if(this.s.remoteWarp=void 0,this.timer=0,this.input={},this.backup=null,!e)this.ui.left("Crew closed. Your solo save is ready.")}else if(this.links.delete(t.id)){if(this.s.leave(t.id),this.connected=this.links.size>0,!this.connected)this.s.surface.onTake=null,this.deltas=[];if(this.ui.changed(),!e)this.s.notice("info","Pilot left. Collect held cargo at a relay.")}t.channel?.close(),t.pc.close()}cancel(){this.drop(this.pending,!0),this.error=this.code="",this.page="pick"}close(){if(this.cancel(),this.server)this.drop(this.server,!0);for(let t of this.links.values())this.drop(t,!0)}}var Vo=Yt("#world"),is=new Eu,ze=new eu,xe=ze.preferences(),Qn=new pu(xe),zt=new Co(Cb),Yo=zt.circuit=new _u(xe.circuits),Ab=Yt("#title"),kr=Yt("#shade"),Pu=Yt("#contents"),ns=Yt("#toast"),Tl=Yt("#import-save"),Tn,Jt="title",zm=0,Wo=[],Ri="",Br="keys",Lu=8,Xo=null,qo=0,Ho=-1,km=0,Om,El=!1,je,Rl=!1,ss=!1,Al=!1,Du=!1,$e=()=>Jt==="game",Nu=()=>$e()||Wo.includes("game"),Rb=()=>ze.saved?"Continue shift":"Start shift",fe=new Iu(zt,{refresh:()=>{if(Jt==="crew")jn()},changed:()=>{ss=!0},play:(t)=>{if(fe.guest)Go(),je.clear(!0);wn("game"),Te(t)},left:(t)=>{Go(),wn("title"),Te(t)},result:Vm}),Hm=location.protocol==="sunskim:"||["appassets.androidplatform.net","sunskim.invalid"].includes(location.hostname);document.body.classList.toggle("portable",Hm);var Gm=()=>document.body.classList.toggle("contrast",!!xe.contrast);Gm();function Te(t,e="info"){if(!t)return;clearTimeout(Om),ns.hidden=!1,ns.dataset.kind=e,ns.textContent=t,Om=setTimeout(()=>ns.hidden=!0,e==="error"?3150:2100)}ze.onError=()=>Te(ze.conflict?"This campaign changed in another tab. Export your copy before reloading.":"Saving unavailable. Export your campaign before leaving.","error");function rs(t=!1){if(fe.guest||!Tn)return!1;zm=zt.elapsed,ss=!1;let e=ze.save(zt,t);if(!e)ze.onError();return e}function Cb(t,e){if(Qn.event(t),t==="dust"){is.dust(e);return}if(t==="win"){El=!0,ss=!0;return}if(t==="grade"){Al=!0,ss=!0,je?.vibrate(215,0.63);return}if(["ship","core","sector","buy","travel","equip","full","build","belt"].includes(t))ss=!0;if(["ship","core","full","build","belt"].includes(t))je?.vibrate();if(t==="full")je.auto=!1;if(e)Te(e,t)}function Ib(t){if(Br=t,is.device(t),Yt("#start-hints").innerHTML=wu(t),Yt("#menu-hints").innerHTML=wu(t,!0),t==="pad"&&!$e()&&document.activeElement===document.body)es(Fr()[0])}function Cl(){Yt("#begin-label").textContent=Tn?Rb():"Loading moon…",Yt("#saved").textContent=!ze.available?"Storage unavailable  ·  Backup options":ze.saved?(ze.recovered?"Recovered save":"Campaign saves")+"  ·  "+Nn(zt.surface.percent)+" restored":"Campaign saves  ·  Autosave on";let t=xe.music||xe.sound,e=Yt(".sound");e.classList.toggle("off",!t),e.title=t?"Mute audio":"Enable audio",e.setAttribute("aria-label",e.title),Yt(".fullscreen").hidden=!document.fullscreenEnabled,Yt("#crew-start").hidden=!fe.supported,Yt("#crew-start").disabled=!Tn,Yt(".profile-link").disabled=!Tn}function jn(t){let e=t?Pu.scrollTop:0,[n,i,s]=Rm(Jt,zt,xe,Br,ze.available,Ri,{amount:Lu,crew:fe,prepared:Xo,priority:qo});if(Yt("#panel-title").textContent=n,Yt("#section-label").innerHTML=i,Pu.innerHTML=s,Yt("#panel").dataset.page=Jt,Pu.scrollTop=e,Jt==="map")Sl(zt,Ri===""?zt.face:Number(Ri));let r=Fr(),a=r.find((l)=>l.dataset.act===t)||Jt==="help"&&Yt(".chosen")||Jt==="map"&&Yt(".zones .chosen")||(Jt==="garage"||Jt==="paint")&&Yt(".equipped")||r[0];if(Br!=="touch"||t)es(a)}function wn(t,e){let n=Jt;if(n==="crew"&&t!=="crew")fe.cancel();if(n==="accept"&&t!=="accept")Xo=null;if(Jt=t,$e())document.body.classList.add("played");if(document.body.dataset.screen=t,n==="game"&&!$e()){if(document.pointerLockElement===Vo)document.exitPointerLock();rs()}if(je.clear(["title","reset","win"].includes(t)),Ab.hidden=t!=="title",kr.hidden=$e()||t==="title",Yt("#hud").hidden=!$e(),ns.hidden=!0,t==="title"){if(Wo=[],Yo.clear(),document.body.classList.remove("played"),Cl(),Br!=="touch")es(Fr()[0])}else if($e())Wo=[],Or=performance.now(),qm.reset(Or,xe.frameCap),Vo.focus({preventScroll:!0}),Tn.resize(),ku(0);else Ri="",jn(e)}function ui(t){if(Jt===t)return Uu();Wo.push(Jt),wn(t)}function Uu(){if(Jt==="title")return;let t=Jt;if(Jt==="crew"&&fe.page!=="pick"){fe.cancel(),jn();return}wn(Wo.pop()||"title",t)}function Pb(){try{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())?.catch(()=>Te("Full screen is unavailable here.","error"))}catch{Te("Full screen is unavailable here.","error")}}function Lb(t){if(!Object.hasOwn(xe,t))return;let e={touch:["auto","on"],scale:["auto","high","low"],sensitivity:[0.5,0.75,1,1.25,1.5,1.75,2],frameCap:[0,30,60,90,120],deadzone:[0.08,0.12,0.16,0.2,0.24,0.3],curve:["soft","fine","linear"]};if(e[t])xe[t]=e[t][(e[t].indexOf(xe[t])+1)%e[t].length];else xe[t]=!xe[t];if(ze.savePreferences(xe),Gm(),je.modality(Br,!0),Qn.unlock(),t==="scale")Tn?.resize();if(t==="rumble")je.vibrate();jn("pref:"+t)}function Db(){try{let t=Po(zt);if(t.length>Zi||!ml(zt,t))throw Error();if(window.sunskimAndroid?.exportCampaign){if(window.sunskimAndroid.exportCampaign(t)===!1)throw Error();return}let e=new Blob([t],{type:"application/json"});if(e.size>Zi)throw Error();let n=document.createElement("a");n.href=URL.createObjectURL(e),n.download="Vesper-"+String(zt.grade).padStart(2,"0")+".sunskim",document.body.append(n),n.click(),n.remove(),setTimeout(()=>URL.revokeObjectURL(n.href),60000)}catch{Te("Export unavailable. Save on this device and try again.","error")}}Tl.addEventListener("change",async()=>{let t=Tl.files?.[0];if(Tl.value="",!t||fe.connected||Jt!=="files")return;try{if(t.size>Zi||!t.size)throw Error();let e=ml(zt,await t.text());if(!e)throw Error();if(Jt!=="files"||fe.connected)return;Xo=e,ui("accept")}catch{Te("Choose a valid SUNSKIM 2 campaign file, up to 4 MiB.","error")}});function Vm(t,e){if(t==="fit"&&Jt==="shop"){if(jn("priority:"+qo),!e)Te("The workshop changed. Check the updated plan.","error");return}if(!e)return;if(["gear","travel","place"].includes(t)||t==="home"&&!$e()){if(wn("game"),t==="travel")zt.scan();else if(t==="gear")Te(zt.label+" equipped");else if(t==="place")Te("Station built  ·  Bring cargo here to deliver")}else if(["buy","balance","auto"].includes(t)&&Jt==="shop")jn(document.activeElement?.dataset.act)}function ks(t,e=0,n=1){let i=fe.request(t,e,n);if(!fe.guest)Vm(t,i)}async function Bm(t){Du=!0,kr.inert=!0,kr.setAttribute("aria-busy","true"),Yt("#panel-title").textContent=t?"Starting shift…":"Importing campaign…",Te("Saving on this device…");let e=!1;try{e=rs(t)&&await ze.pending}finally{Du=!1,kr.inert=!1,kr.removeAttribute("aria-busy")}if(Rl)return;if(wn("game"),document.hidden)ui("pause");if(e)Te(t?"New shift started":"Campaign imported");else ze.onError()}function Fu(t){if(!t||Du)return;let[e,n]=t.split(":");if(e==="audio"){xe.music=xe.sound=!(xe.sound||xe.music),Qn.unlock(),ze.savePreferences(xe),Cl();return}if(e==="fullscreen"){Pb();return}if(!$e()){if(["left","right","up","down","confirm"].includes(e)){Cm(e);return}if(e==="pause"||e==="back")return Uu();if(e==="begin"){if(Tn&&!Rl)wn("game");return}if(e==="help"||e==="settings"||e==="crew"&&fe.supported)return ui(e);if(e==="net"&&Jt==="crew")return void fe.action(n);if(e==="disconnect"){let i=fe.guest;if(fe.close(),!i)rs();else Go();wn(i?"title":"game"),Te(i?"Your solo campaign is ready.":"Crew closed.");return}if(e==="pref")return Lb(n);if(["scheme","region","chapter"].includes(e)){Ri=n,jn(t);return}if(e==="resume"){wn("game");return}if(e==="save"){if(rs())ze.pending.then((i)=>{if(i&&Jt==="pause")Te("Campaign saved")});return}if(e==="files"&&!fe.connected)return ui("files");if(e==="export"&&!fe.guest)return Db();if(e==="import"&&!fe.connected){Tl.click();return}if(e==="accept"&&Jt==="accept"&&!fe.connected&&Xo){if(gl(zt,Xo))Go(),Bm(!1);else Te("Unable to restore this save.","error");return}if(e==="reset"&&!fe.connected)return ui("reset");if(e==="restart"&&Jt==="reset"&&!fe.connected){zt.restart(),Go(),je.clear(!0),Bm(!0);return}if(e==="title"){rs(),wn("title");return}if(!Nu())return;if(e==="circuit"&&Jt==="map"){let i=Yo.mark(zt,n===void 0?Ri===""?zt.face:Number(Ri):Number(n));wn("game"),Te(i?"Pass the first arch to start. No time limit.":"Survey route cleared");return}if(e==="blueprints")return ui(e);if(e==="paint"&&Jt==="garage")return ui("paint");if(e==="finish"&&Jt==="paint"){let i=Number(n),s=ln[i];if(!s)return;if(!Ps(zt,i)){Te(s.label+"  ·  "+Io(zt,i)+" / "+s.count);return}xe.paint=i,ze.savePreferences(xe),zt.paint=i,Qn.play("ok"),wn("game"),Te(s.name+" finish applied");return}if(e==="priority"&&Jt==="shop"){let i=Number(n);if(Number.isInteger(i)&&di[i])qo=i,jn(t);return}if(e==="fit"&&Jt==="shop")return ks("fit",qo,Number(n));if(e==="amount"){Lu=Number(n),jn(t);return}if(e==="locked"){ui("blueprints"),Ri=String(Math.floor((Number(n)-1)/12)),jn("chapter:"+Ri);return}if(e==="buy")return ks(e,Number(n),Lu);if(e==="gear"||e==="travel")return ks(e,Number(n));if(e==="place")return ks(e,n==="belt"?0:1);if(["auto","balance","home"].includes(e))return ks(e);if(["map","shop","garage","build"].includes(e)){if(Jt===e)Uu();else if(["map","shop","garage","build"].includes(Jt))wn(e)}return}switch(e){case"pause":case"shop":case"garage":case"map":case"build":ui(e);break;case"scan":zt.scan();break;case"view":zt.changeView();break;case"tool":ks(e,Number(n));break;case"toggle":Te(je.auto?"Continuous sweep on":"Continuous sweep off");break;case"boost":Te(je.run?"Sprint on":"Sprint off");break;case"next":case"prev":case"home":case"remote":case"interact":ks(e);break}}function Go(){Yo.clear(),qo=0,Ho=-1,is.gain=is.spark=is.unlockTime=0,El=Al=ss=!1}function Ub(t){let e=Yo.advance(zt,t);if(!e)return;if(e.reset){Te("Travel resets the lap. Return to the first arch.");return}if(e.gate){Qn.play(e.gate===1?"ok":"tap"),je.vibrate(45,0.18);return}if(e.record)ze.savePreferences(xe);je.vibrate(160,0.55),Qn.play("prize"),Te(e.name+"  ·  "+Fo(e.ms,!0)+(e.record?"  ·  Personal best!":"  ·  Lap complete"),"core")}function Wm(){let t=zt.coreCount+(Yu+1)*(Math.min(10,zt.lines.length)+11*((zt.done?1:0)+(zt.purchased===Ue?2:0)));if(Ho!==-1&&km===t)return;let e=Ho;km=t,Ho=0;let n;if(ln.forEach((i,s)=>{if(!Ps(zt,s))return;if(Ho|=1<<s,!(e&1<<s))n=i}),zt.paint=Ls(zt,xe.paint),n&&$e()&&!zt.done){let i=!ns.hidden&&ns.dataset.kind==="core"?ns.textContent+"  ·  ":"";Te(i+n.name+" paint unlocked in Garage","paint")}}function ku(t,e=t){Wm(),Tn.draw(zt,t),is.draw(zt,Tn,je,t,e)}function Xm(t){if(Rl=!0,console.error("SUNSKIM could not start",t),$e()||Nu())rs();if(Jt!=="title")wn("title");Yt("#start-menu").hidden=!0,Yt("#compat").hidden=!1,Yt("#saved").textContent="",Yt("#compat-text").textContent=String(t).includes("WebGL")?"This game needs WebGL 2. Enable hardware acceleration or try another current browser.":"The campaign could not load. Check your connection and try again in a current browser."}je=new fu(Vo,xe,{live:$e,action:Fu,device:Ib,audio:()=>Qn.unlock(),sleep:()=>Qn.sleep()});document.addEventListener("click",(t)=>{let e=t.target.closest("button[data-act]");if(!e||e.disabled)return;Qn.play("tap",0.35),Fu(e.dataset.act)});document.addEventListener("focusin",(t)=>{if(Jt==="map"&&t.target.dataset?.act?.startsWith("circuit:"))Sl(zt,Number(t.target.dataset.act.slice(8)),-1,!0);if(Jt==="map"&&t.target.dataset?.act?.startsWith("travel:")){let e=Number(t.target.dataset.act.slice(7));if(e>=0)Sl(zt,Math.floor(e/12),e)}});document.addEventListener("keydown",(t)=>{if(t.code!=="Tab"||kr.hidden)return;let e=Fr(),n=e.indexOf(document.activeElement);t.preventDefault(),es(e[(n+(t.shiftKey?-1:1)+e.length)%e.length])});document.addEventListener("fullscreenchange",()=>{if(Jt==="settings")jn("fullscreen")});window.addEventListener("resize",()=>{if(Tn){if(Tn.resize(),$e())ku(0)}});window.addEventListener("pagehide",()=>{let t=fe.guest;if(fe.close(),Nu()&&!t)rs();Qn.sleep()});Vo.addEventListener("webglcontextlost",(t)=>{t.preventDefault(),Xm("WebGL context lost")});var Or=performance.now(),qm=new Ll;function Ou(t){let e=Math.min((t-Or)*0.001,0.15);if(e>0&&!document.hidden&&!Rl){if(je.poll(e),t>Or&&($e()||fe.connected)){if(fe.advance($e()?je.sample(e):{},e),$e()){if(Yo.route)Ub(e);let n=qm.advance(t);if(n>0){let i=Math.min(0.15,n);Tn.benchmark(i),ku(i,n)}if(Al)is.unlock(zt.grade),Al=!1;if(El)El=!1,ui("win")}if(zt.elapsed-zm>=12)ss=!0}if(ss&&!fe.guest)rs();Qn.update(zt,$e())}Or=Math.max(Or,t),requestAnimationFrame(Ou)}Cl();requestAnimationFrame(Ou);async function Nb(){if(!window.WebGL2RenderingContext)throw Error("WebGL 2 unavailable");let[t]=await Promise.all([Vp(),ze.open(zt)]);Wm();let e=new uu(Vo,t,xe);if(await e.prepareShaders(zt),e.draw(zt,0.001),Tn=e,Yt(".start").disabled=!1,Cl(),Br==="pad"&&Jt==="title")es(Yt(".start"));if(!Hm&&isSecureContext&&/^https?:$/.test(location.protocol)&&"serviceWorker"in navigator)navigator.serviceWorker.register("./sw.js",{scope:"./",updateViaCache:"none"}).then(()=>navigator.serviceWorker.ready).then(()=>{Yt("#offline").hidden=!1}).catch(()=>{});return{game:zt,stage:Tn,input:je,live:$e,action:Fu,frame:Ou,profile:ze,hud:is,crew:fe,prefs:xe}}var YE=Nb().catch(Xm);})();
