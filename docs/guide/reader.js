/*! SUNSKIM field guide | Reader includes Three.js, copyright 2010-2025 Three.js authors. See ../play/THREE-LICENSE.txt */
(()=>{var xn=["Whisk broom","Spin mop","Vortex","Sun lance","Split broom","Twin extractor","Magnetic rake","Plasma array"],vn=["On foot","Bumble","Manta","Kestrel","Mule","Strata","Aurora"],Na=[["Brush span","Widen every broom and vehicle intake."],["Filter mesh","Process more dust per second on every pass."],["Cargo tank","Pack more dust before each delivery."],["Drive train","Move faster on foot and in every vehicle."],["Jet cells","Extend sustained flight and hover time."],["Heat sinks","Recharge flight cells faster on the ground."],["Servos","Accelerate, turn and brake more sharply."],["Survey lens","Keep dust and core markers active longer."],["Belt frame","Reach more distant relays and hoppers."],["Rollers","Move every shipment along the belts faster."],["Hopper bins","Queue larger shipments on each line."],["Drone optics","Expand the search radius of wing drones."]],xt=(t,e)=>[xn[t],e,"tool",t],St=(t,e)=>[vn[t],e,"rig",t],Le=[["First light","Sweep, deliver to the relay and tune your kit."],xt(4,"Rake a wider path with a split bristle head."),["Jet boots","Hold jump on foot to fly. Land to recharge.","jet",1.55],["Relay station","Build a permanent shipping point in the field.","relay",1],xt(1,"Twin spinning discs pull in dust at a distance."),["Cinch pack","Carry 4,000 more dust in every load.","cargo",4000],["Transfer spur","Lay three extra conveyors from any inlet.","belts",3],St(1,"Drive a four-wheel sweeper with a twin brush."),["Field winding","Extend conveyor reach by 24 metres.","length",24],xt(6,"Lift a broad strip with a magnetic comb."),["Horizon scan","Track cores and dust for 8 extra seconds.","scan",8],["Firefly","A scout drone collects missed dust as you work.","drones",1],["Twin beacons","Build two more field relays.","relay",2],xt(2,"Use suction to reach dust beyond obstacles."),["Capillary liners","Carry 6,000 more dust in each load.","cargo",6000],St(3,"Ride a fast trike with tight steering."),["Coil drive","Roll conveyor cargo 3 metres faster per second.","rollers",3],["Low-gravity fins","Extend every boosted flight by 0.9 seconds.","jet",0.9],["Switchyard","Build five more conveyor branches.","belts",5],["Diffuser vanes","Add 9% of base span to every intake.","width",0.09],["Ridge stations","Build two more field relays.","relay",2],["Feeder stacks","Add 60,000 storage to every hopper.","hopper",60000],["Flight leader","A second drone joins the sweep.","drones",1],xt(5,"Draw from a distance with a pair of axial fans."),["Solar fabric","Carry 10,000 more dust in every load.","cargo",1e4],["Servo clutch","Add 14% to steering and brake response.","steer",0.14],St(2,"Glide laterally over outcrops on twin lift fans."),["Interchange","Build six more conveyor branches.","belts",6],["Flare packs","Gain 12% more flight charge per second.","regen",0.12],["Sunward link","Extend conveyor reach by 30 metres.","length",30],["Transit domes","Build three more field relays.","relay",3],["Prism wings","Expand drone search by 3 metres.","droneRange",3],xt(3,"Aim a focused beam across a long stretch of glass."),["Flywheel","Add 12% of base speed while boosting.","boost",0.12],["Silo banks","Add 90,000 storage to every hopper.","hopper",90000],["Long haul","Roll conveyor cargo 4 metres faster per second.","rollers",4],St(4,"Move heavy loads with a six-wheel hauler."),["Surface link","Build seven more conveyor branches.","belts",7],["Rim mirrors","Add 10% of base span to every intake.","width",0.1],["Moth wing","A third drone recovers missed dust.","drones",1],["Crater stations","Build three more field relays.","relay",3],["Vacuum liners","Carry 14,000 more dust in every load.","cargo",14000],["Rangefinder","Extend handheld reach by 1.5 metres.","reach",1.5],["Lift vanes","Add 1.2 seconds to sustained flight.","jet",1.2],["Span bridge","Extend conveyor reach by 36 metres.","length",36],["Night shift","Track cores and dust for 14 extra seconds.","scan",14],St(5,"Strip wide rows with three independent brushes."),["Arterial loop","Build eight more conveyor branches.","belts",8],["Vector drive","Add 15% to steering and brake response.","steer",0.15],["Shelf stations","Build three more field relays.","relay",3],["Flux gate","Roll conveyor cargo 5 metres faster per second.","rollers",5],xt(7,"Project a broad solar field from high above the dust."),["Crown bins","Add 120,000 storage to every hopper.","hopper",120000],["Halo optics","Expand drone search by 4 metres.","droneRange",4],["Vacuum lattice","Carry 18,000 more dust in every load.","cargo",18000],["Sunburst","Add 14% of base speed while boosting.","boost",0.14],["Meridian loop","Build nine more conveyor branches.","belts",9],["Cooled cells","Gain 15% more flight charge per second.","regen",0.15],["Polar stations","Build four more field relays.","relay",4],["Light catcher","Add 14% of base span to every intake.","width",0.14],St(6,"Fly on four rotors with the widest intake."),["Causeway","Extend conveyor reach by 45 metres.","length",45],["Overdrive","Roll conveyor cargo 6 metres faster per second.","rollers",6],["Crescent loop","Build eleven more conveyor branches.","belts",11],["High orbit","Add 1.5 seconds to sustained flight.","jet",1.5],["Glass prism","Add 2 m of tool reach and 14 m of drone range.","reach",2,"droneRange",14],["Eclipse stations","Build the last six field relays.","relay",6],["Moon vault","Carry 24,000 more dust in every load.","cargo",24000],["Far side loop","Build the final fourteen conveyor branches.","belts",14],["Star tracker","Expand drone search by 22 metres.","droneRange",22],["Corona vanes","Add 18% of base span to every intake.","width",0.18],["Sweep beacon","Scan 45 s longer and extend drones by 30 m.","scan",45,"droneRange",30],["Vesper restored","The orbital array gathers the last scattered grains."]],le=xn.map((t,e)=>e?Le.findIndex((n)=>n[2]==="tool"&&n[3]===e):0),ce=vn.map((t,e)=>e?Le.findIndex((n)=>n[2]==="rig"&&n[3]===e):0),Ht={cargo:0,width:0,steer:0,belts:1,relay:0,jet:0,regen:0,scan:0,drones:0,droneRange:0,rollers:0,hopper:0,length:0,boost:0,reach:0},X=Le.map(([,,t,e,n,i])=>{if(t in Ht)Ht[t]+=e;if(n in Ht)Ht[n]+=i;return{...Ht}}),pi=["Daybreak","Ember Shelf","Ribbon Sea","Blue Hour","Petal Crater","Night Garden"],Fa=[["Relay Plain","Dawn Quay","Beryl Rim","First Steps","Delta Field","Dew Catch","Star Rails","East Pier","Sundial","Kiln Lake","Pale Canyon","Driftglass"],["Red Steps","Furnace","Saffron Bend","Copper Arch","Sparks","Fire Well","Heat Haze","Lava Shelf","South Bend","Brass Gate","Ash Pit","Kindling"],["Ripples","Opal Bank","Salt Flats","The Divide","Foam Pool","Sail Reef","Dry Dock","Moonwake","Rain Chain","Swell","The Sound","Tidal Lock"],["Lapis Mesa","Quiet Pool","Blue Vault","Waterline","Indigo Row","Dusk Point","Cold Steps","Sapphire","The Drop","Wind Chill","Halo Lake","Sky Needle"],["Bud Field","Orchid Bay","Rose Bowl","Pollen Drift","Sunflower","Lotus Lake","Jade Ring","Stem Gate","Sweet Pea","Magnolia","Thistle","Wild Iris"],["Long Shadow","Northstar","Briar Gate","Nightfall","Eclipse","Star Moss","Noon Shade","Quiet Rest","The Lantern","Lullaby","Last Light","The Nursery"]];var x=1760,yn=54*Math.sqrt(30),q=72,Gt=12,Vt=192,De=Gt*Vt,he=De/q,ue=12500,de=35000,Ue=420,Mn=72,Sn=64;function J(t,e){let n=Math.max(0,Math.min(q,e));return Math.round(t*99*n*(24*q+76*n)/(1e4*q*q))}function Wt(t,e){let n=0,i=q;while(n<i){let s=n+i+1>>1;if(J(t,s)<=e)n=s;else i=s-1}return n}var za=(t,e)=>(J(t,e+1)-J(t,e))/Ue,ka=(t,e)=>e*100>=t*97;function fe(t,e,n=Wt(t,e)){if(n===q)return De;let i=J(t,n);return n*he+Math.floor((e-i)*he/(J(t,n+1)-i))}function pe(t,e){if(e>=De)return 0;let n=Math.floor(e/he);return Math.max(1,Math.floor((J(t,n+1)-J(t,n))*78/(100*he)))}var dt={ToolSpan:[1.36,1.95,2.42,3.24,1.72,2.91,2.31,3.92],RigSpan:[0,2.21,3.48,1.95,3.06,4.11,4.48],ToolReach:[2.22,3.35,5.7,8.65,2.65,6.92,3.84,10.35],RigReach:[0,1.4,1.55,1.51,1.77,2.06,1.65],RigSpeed:[5.25,10.1,14.3,16.2,9.35,10.45,18.05],RigTank:[0,8200,17000,5600,52000,39000,32000],ToolFlow:[0.925,0.953,0.969,0.98,0.94,0.974,0.963,0.99],RigFlow:[0,0.96,0.979,0.967,0.972,0.985,0.993]};function Xt(t){return X[t].belts}function qt(t){return X[t].relay}function me(t,e,n){return 6200+295*t+310*e[2]+X[t].cargo+dt.RigTank[n]}function Yt(t,e){return 64000+3100*e[10]+X[t].hopper}function Ha(t,e,n,i){return(i?dt.RigSpan[i]:dt.ToolSpan[n])*(1+0.00325*e[0]+X[t].width)}function Ga(t,e,n){return n?dt.RigReach[n]:dt.ToolReach[e]+X[t].reach}function Va(t,e,n,i){return(i?dt.RigFlow[i]:dt.ToolFlow[n])*(0.935+0.065*e[1]/192)}function Wa(t,e,n){return dt.RigSpeed[n]*(1+0.0021*e[3])}function Xa(t,e,n){return(n?1.65:0)+X[t].jet+0.015*e[4]}function qa(t,e){return 0.48+X[t].regen+0.00275*e[5]}function Ya(t,e){return 1+X[t].steer+0.0023*e[6]}function Za(t,e){return 14+X[t].scan+0.18*e[7]}function Ne(t,e){return 56+X[t].length+0.52*e[8]}function mi(t,e){return 5.25+X[t].rollers+0.065*e[9]}function Ja(t,e){return 6.6+X[t].droneRange+0.052*e[11]}var _e=x/4,gi=_e*_e,Zt=6*gi,ge=Uint8Array.from({length:16},(t,e)=>(e&1)+(e>>1&1)+(e>>2&1)+(e>>3&1));function Qa(t){let e=t?16:1,n=(i)=>{let s=(r)=>Math.ceil(r*x/e/i)*e;return Array.from({length:i},(r,a)=>s(a+1)-s(a))};return{cols:n(4),rows:n(3)}}function Fe(t){if(t.length!==6*x*x)throw Error("Unexpected surface");let e=new Uint8Array(Zt);for(let n=0;n<6*x;n++){let i=(n>>2)*_e;for(let s=n*x,r=s+x;s<r;s+=4)e[i++]+=(t[s]+t[s+1]+t[s+2]+t[s+3])/255}return e}function bn(t,e){if(t.length!==6*x*x/8||t.length!==e.length)throw Error("Unexpected terrain length");let n=new Uint8Array(Zt),i=new Uint8Array(Zt);for(let s=0;s<6*x;s++){let r=(s>>2)*_e;for(let a=s*x/8,l=a+x/8;a<l;a++){let o=t[a],c=e[a];if(c&~o)throw Error("Path crosses fixed terrain");let h=o^c;n[r]+=ge[o&15],i[r++]+=ge[h&15],n[r]+=ge[o>>4],i[r++]+=ge[h>>4]}}return Oe(n,i)}function Oe(t,e){if(t.length!==Zt||e.length!==Zt)throw Error("Unexpected map size");for(let n=0;n<e.length;n++){if(e[n]>t[n]||t[n]>16)throw Error("Incorrect coverage");e[n]=t[n]?1+Math.round(e[n]*16/t[n]):0}return e}var Ye=0,Ze=1,Je=2,$e=3,Ke=4,Qe=5,je=6,tn=7;class Se{addEventListener(t,e){if(this._listeners===void 0)this._listeners={};let n=this._listeners;if(n[t]===void 0)n[t]=[];if(n[t].indexOf(e)===-1)n[t].push(e)}hasEventListener(t,e){let n=this._listeners;if(n===void 0)return!1;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let i=n[t];if(i!==void 0){let s=i.indexOf(e);if(s!==-1)i.splice(s,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let i=n.slice(0);for(let s=0,r=i.length;s<r;s++)i[s].call(this,t);t.target=null}}}var k=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var to=Math.PI/180,_i=180/Math.PI;function en(){let t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(k[t&255]+k[t>>8&255]+k[t>>16&255]+k[t>>24&255]+"-"+k[e&255]+k[e>>8&255]+"-"+k[e>>16&15|64]+k[e>>24&255]+"-"+k[n&63|128]+k[n>>8&255]+"-"+k[n>>16&255]+k[n>>24&255]+k[i&255]+k[i>>8&255]+k[i>>16&255]+k[i>>24&255]).toLowerCase()}function C(t,e,n){return Math.max(e,Math.min(n,t))}function xi(t,e){return(t%e+e)%e}function Be(t,e,n){return(1-n)*t+n*e}class rt{constructor(t=0,e=0){rt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=C(this.x,t.x,e.x),this.y=C(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=C(this.x,t,e),this.y=C(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(C(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(C(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),i=Math.sin(e),s=this.x-t.x,r=this.y-t.y;return this.x=s*n-r*i+t.x,this.y=s*i+r*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class gt{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,s,r,a){let l=n[i+0],o=n[i+1],c=n[i+2],h=n[i+3],d=s[r+0],u=s[r+1],f=s[r+2],p=s[r+3];if(a===0){t[e+0]=l,t[e+1]=o,t[e+2]=c,t[e+3]=h;return}if(a===1){t[e+0]=d,t[e+1]=u,t[e+2]=f,t[e+3]=p;return}if(h!==p||l!==d||o!==u||c!==f){let g=1-a,m=l*d+o*u+c*f+h*p,v=m>=0?1:-1,E=1-m*m;if(E>Number.EPSILON){let y=Math.sqrt(E),A=Math.atan2(y,m*v);g=Math.sin(g*A)/y,a=Math.sin(a*A)/y}let T=a*v;if(l=l*g+d*T,o=o*g+u*T,c=c*g+f*T,h=h*g+p*T,g===1-a){let y=1/Math.sqrt(l*l+o*o+c*c+h*h);l*=y,o*=y,c*=y,h*=y}}t[e]=l,t[e+1]=o,t[e+2]=c,t[e+3]=h}static multiplyQuaternionsFlat(t,e,n,i,s,r){let a=n[i],l=n[i+1],o=n[i+2],c=n[i+3],h=s[r],d=s[r+1],u=s[r+2],f=s[r+3];return t[e]=a*f+c*h+l*u-o*d,t[e+1]=l*f+c*d+o*h-a*u,t[e+2]=o*f+c*u+a*d-l*h,t[e+3]=c*f-a*h-l*d-o*u,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let{_x:n,_y:i,_z:s,_order:r}=t,{cos:a,sin:l}=Math,o=a(n/2),c=a(i/2),h=a(s/2),d=l(n/2),u=l(i/2),f=l(s/2);switch(r){case"XYZ":this._x=d*c*h+o*u*f,this._y=o*u*h-d*c*f,this._z=o*c*f+d*u*h,this._w=o*c*h-d*u*f;break;case"YXZ":this._x=d*c*h+o*u*f,this._y=o*u*h-d*c*f,this._z=o*c*f-d*u*h,this._w=o*c*h+d*u*f;break;case"ZXY":this._x=d*c*h-o*u*f,this._y=o*u*h+d*c*f,this._z=o*c*f+d*u*h,this._w=o*c*h-d*u*f;break;case"ZYX":this._x=d*c*h-o*u*f,this._y=o*u*h+d*c*f,this._z=o*c*f-d*u*h,this._w=o*c*h+d*u*f;break;case"YZX":this._x=d*c*h+o*u*f,this._y=o*u*h+d*c*f,this._z=o*c*f-d*u*h,this._w=o*c*h-d*u*f;break;case"XZY":this._x=d*c*h-o*u*f,this._y=o*u*h-d*c*f,this._z=o*c*f+d*u*h,this._w=o*c*h+d*u*f;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+r)}if(e===!0)this._onChangeCallback();return this}setFromAxisAngle(t,e){let n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],i=e[4],s=e[8],r=e[1],a=e[5],l=e[9],o=e[2],c=e[6],h=e[10],d=n+a+h;if(d>0){let u=0.5/Math.sqrt(d+1);this._w=0.25/u,this._x=(c-l)*u,this._y=(s-o)*u,this._z=(r-i)*u}else if(n>a&&n>h){let u=2*Math.sqrt(1+n-a-h);this._w=(c-l)/u,this._x=0.25*u,this._y=(i+r)/u,this._z=(s+o)/u}else if(a>h){let u=2*Math.sqrt(1+a-n-h);this._w=(s-o)/u,this._x=(i+r)/u,this._y=0.25*u,this._z=(l+c)/u}else{let u=2*Math.sqrt(1+h-n-a);this._w=(r-i)/u,this._x=(s+o)/u,this._y=(l+c)/u,this._z=0.25*u}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;if(n<0.00000001)if(n=0,Math.abs(t.x)>Math.abs(t.z))this._x=-t.y,this._y=t.x,this._z=0,this._w=n;else this._x=0,this._y=-t.z,this._z=t.y,this._w=n;else this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n;return this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(C(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();if(t===0)this._x=0,this._y=0,this._z=0,this._w=1;else t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t;return this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let{_x:n,_y:i,_z:s,_w:r}=t,{_x:a,_y:l,_z:o,_w:c}=e;return this._x=n*c+r*a+i*o-s*l,this._y=i*c+r*l+s*a-n*o,this._z=s*c+r*o+n*l-i*a,this._w=r*c-n*a-i*l-s*o,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,i=this._y,s=this._z,r=this._w,a=r*t._w+n*t._x+i*t._y+s*t._z;if(a<0)this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a;else this.copy(t);if(a>=1)return this._w=r,this._x=n,this._y=i,this._z=s,this;let l=1-a*a;if(l<=Number.EPSILON){let u=1-e;return this._w=u*r+e*this._w,this._x=u*n+e*this._x,this._y=u*i+e*this._y,this._z=u*s+e*this._z,this.normalize(),this}let o=Math.sqrt(l),c=Math.atan2(o,a),h=Math.sin((1-e)*c)/o,d=Math.sin(e*c)/o;return this._w=r*h+this._w*d,this._x=n*h+this._x*d,this._y=i*h+this._y*d,this._z=s*h+this._z*d,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),s=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),s*Math.sin(e),s*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class w{constructor(t=0,e=0,n=0){w.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){if(n===void 0)n=this.z;return this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(En.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(En.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,i=this.z,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6]*i,this.y=s[1]*e+s[4]*n+s[7]*i,this.z=s[2]*e+s[5]*n+s[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,s=t.elements,r=1/(s[3]*e+s[7]*n+s[11]*i+s[15]);return this.x=(s[0]*e+s[4]*n+s[8]*i+s[12])*r,this.y=(s[1]*e+s[5]*n+s[9]*i+s[13])*r,this.z=(s[2]*e+s[6]*n+s[10]*i+s[14])*r,this}applyQuaternion(t){let e=this.x,n=this.y,i=this.z,{x:s,y:r,z:a,w:l}=t,o=2*(r*i-a*n),c=2*(a*e-s*i),h=2*(s*n-r*e);return this.x=e+l*o+r*h-a*c,this.y=n+l*c+a*o-s*h,this.z=i+l*h+s*c-r*o,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,i=this.z,s=t.elements;return this.x=s[0]*e+s[4]*n+s[8]*i,this.y=s[1]*e+s[5]*n+s[9]*i,this.z=s[2]*e+s[6]*n+s[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=C(this.x,t.x,e.x),this.y=C(this.y,t.y,e.y),this.z=C(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=C(this.x,t,e),this.y=C(this.y,t,e),this.z=C(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(C(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let{x:n,y:i,z:s}=t,{x:r,y:a,z:l}=e;return this.x=i*l-s*a,this.y=s*r-n*l,this.z=n*a-i*r,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return ze.copy(this).projectOnVector(t),this.sub(ze)}reflect(t){return this.sub(ze.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(C(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}var ze=new w,En=new gt;class S{constructor(t,e,n,i,s,r,a,l,o){if(S.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0)this.set(t,e,n,i,s,r,a,l,o)}set(t,e,n,i,s,r,a,l,o){let c=this.elements;return c[0]=t,c[1]=i,c[2]=a,c[3]=e,c[4]=s,c[5]=l,c[6]=n,c[7]=r,c[8]=o,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,s=this.elements,r=n[0],a=n[3],l=n[6],o=n[1],c=n[4],h=n[7],d=n[2],u=n[5],f=n[8],p=i[0],g=i[3],m=i[6],v=i[1],E=i[4],T=i[7],y=i[2],A=i[5],M=i[8];return s[0]=r*p+a*v+l*y,s[3]=r*g+a*E+l*A,s[6]=r*m+a*T+l*M,s[1]=o*p+c*v+h*y,s[4]=o*g+c*E+h*A,s[7]=o*m+c*T+h*M,s[2]=d*p+u*v+f*y,s[5]=d*g+u*E+f*A,s[8]=d*m+u*T+f*M,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],r=t[4],a=t[5],l=t[6],o=t[7],c=t[8];return e*r*c-e*a*o-n*s*c+n*a*l+i*s*o-i*r*l}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],r=t[4],a=t[5],l=t[6],o=t[7],c=t[8],h=c*r-a*o,d=a*l-c*s,u=o*s-r*l,f=e*h+n*d+i*u;if(f===0)return this.set(0,0,0,0,0,0,0,0,0);let p=1/f;return t[0]=h*p,t[1]=(i*o-c*n)*p,t[2]=(a*n-i*r)*p,t[3]=d*p,t[4]=(c*e-i*l)*p,t[5]=(i*s-a*e)*p,t[6]=u*p,t[7]=(n*l-o*e)*p,t[8]=(r*e-n*s)*p,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,s,r,a){let l=Math.cos(s),o=Math.sin(s);return this.set(n*l,n*o,-n*(l*r+o*a)+r+t,-i*o,i*l,-i*(-o*r+l*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(ke.makeScale(t,e)),this}rotate(t){return this.premultiply(ke.makeRotation(-t)),this}translate(t,e){return this.premultiply(ke.makeTranslation(t,e)),this}makeTranslation(t,e){if(t.isVector2)this.set(1,0,t.x,0,1,t.y,0,0,1);else this.set(1,0,t,0,1,e,0,0,1);return this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}var ke=new S;function Xe(t){return document.createElementNS("http://www.w3.org/1999/xhtml",t)}var Tn={};function qe(t){if(t in Tn)return;Tn[t]=!0,console.warn(t)}var wn=new S().set(0.4123908,0.3575843,0.1804808,0.212639,0.7151687,0.0721923,0.0193308,0.1191948,0.9505322),An=new S().set(3.2409699,-1.5373832,-0.4986108,-0.9692436,1.8759675,0.0415551,0.0556301,-0.203977,1.0569715);function vi(){let t={enabled:!0,workingColorSpace:"srgb-linear",spaces:{},convert:function(s,r,a){if(this.enabled===!1||r===a||!r||!a)return s;if(this.spaces[r].transfer==="srgb")s.r=ut(s.r),s.g=ut(s.g),s.b=ut(s.b);if(this.spaces[r].primaries!==this.spaces[a].primaries)s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ);if(this.spaces[a].transfer==="srgb")s.r=At(s.r),s.g=At(s.g),s.b=At(s.b);return s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){if(s==="")return"linear";return this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return qe("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),t.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return qe("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),t.colorSpaceToWorking(s,r)}},e=[0.64,0.33,0.3,0.6,0.15,0.06],n=[0.2126,0.7152,0.0722],i=[0.3127,0.329];return t.define({["srgb-linear"]:{primaries:e,whitePoint:i,transfer:"linear",toXYZ:wn,fromXYZ:An,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:"srgb"},outputColorSpaceConfig:{drawingBufferColorSpace:"srgb"}},["srgb"]:{primaries:e,whitePoint:i,transfer:"srgb",toXYZ:wn,fromXYZ:An,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:"srgb"}}}),t}var tt=vi();function ut(t){return t<0.04045?t*0.0773993808:Math.pow(t*0.9478672986+0.0521327014,2.4)}function At(t){return t<0.0031308?t*12.92:1.055*Math.pow(t,0.41666)-0.055}var bt;class Nn{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src))return t.src;if(typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{if(bt===void 0)bt=Xe("canvas");bt.width=t.width,bt.height=t.height;let i=bt.getContext("2d");if(t instanceof ImageData)i.putImageData(t,0,0);else i.drawImage(t,0,0,t.width,t.height);n=bt}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Xe("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let i=n.getImageData(0,0,t.width,t.height),s=i.data;for(let r=0;r<s.length;r++)s[r]=ut(s[r]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)if(e instanceof Uint8Array||e instanceof Uint8ClampedArray)e[n]=Math.floor(ut(e[n]/255)*255);else e[n]=ut(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}var yi=0;class Fn{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:yi++}),this.uuid=en(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;if(typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement)t.set(e.videoWidth,e.videoHeight,0);else if(e instanceof VideoFrame)t.set(e.displayHeight,e.displayWidth,0);else if(e!==null)t.set(e.width,e.height,e.depth||0);else t.set(0,0,0);return t}set needsUpdate(t){if(t===!0)this.version++}toJSON(t){let e=t===void 0||typeof t==="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let s;if(Array.isArray(i)){s=[];for(let r=0,a=i.length;r<a;r++)if(i[r].isDataTexture)s.push(He(i[r].image));else s.push(He(i[r]))}else s=He(i);n.url=s}if(!e)t.images[this.uuid]=n;return n}}function He(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap)return Nn.getDataURL(t);else if(t.data)return{data:Array.from(t.data),width:t.width,height:t.height,type:t.data.constructor.name};else return console.warn("THREE.Texture: Unable to serialize Texture."),{}}var Mi=0,Ge=new w;class mt extends Se{constructor(t=mt.DEFAULT_IMAGE,e=mt.DEFAULT_MAPPING,n=1001,i=1001,s=1006,r=1008,a=1023,l=1009,o=mt.DEFAULT_ANISOTROPY,c=""){super();this.isTexture=!0,Object.defineProperty(this,"id",{value:Mi++}),this.uuid=en(),this.name="",this.source=new Fn(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=s,this.minFilter=r,this.anisotropy=o,this.format=a,this.internalFormat=null,this.type=l,this.offset=new rt(0,0),this.repeat=new rt(1,1),this.center=new rt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new S,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=c,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=t&&t.depth&&t.depth>1?!0:!1,this.pmremVersion=0}get width(){return this.source.getSize(Ge).x}get height(){return this.source.getSize(Ge).y}get depth(){return this.source.getSize(Ge).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`);continue}if(i&&n&&(i.isVector2&&n.isVector2))i.copy(n);else if(i&&n&&(i.isVector3&&n.isVector3))i.copy(n);else if(i&&n&&(i.isMatrix3&&n.isMatrix3))i.copy(n);else this[e]=n}}toJSON(t){let e=t===void 0||typeof t==="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};if(Object.keys(this.userData).length>0)n.userData=this.userData;if(!e)t.textures[this.uuid]=n;return n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==300)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case 1000:t.x=t.x-Math.floor(t.x);break;case 1001:t.x=t.x<0?0:1;break;case 1002:if(Math.abs(Math.floor(t.x)%2)===1)t.x=Math.ceil(t.x)-t.x;else t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case 1000:t.y=t.y-Math.floor(t.y);break;case 1001:t.y=t.y<0?0:1;break;case 1002:if(Math.abs(Math.floor(t.y)%2)===1)t.y=Math.ceil(t.y)-t.y;else t.y=t.y-Math.floor(t.y);break}if(this.flipY)t.y=1-t.y;return t}set needsUpdate(t){if(t===!0)this.version++,this.source.needsUpdate=!0}set needsPMREMUpdate(t){if(t===!0)this.pmremVersion++}}mt.DEFAULT_IMAGE=null;mt.DEFAULT_MAPPING=300;mt.DEFAULT_ANISOTROPY=1;class at{constructor(t,e,n,i,s,r,a,l,o,c,h,d,u,f,p,g){if(at.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0)this.set(t,e,n,i,s,r,a,l,o,c,h,d,u,f,p,g)}set(t,e,n,i,s,r,a,l,o,c,h,d,u,f,p,g){let m=this.elements;return m[0]=t,m[4]=e,m[8]=n,m[12]=i,m[1]=s,m[5]=r,m[9]=a,m[13]=l,m[2]=o,m[6]=c,m[10]=h,m[14]=d,m[3]=u,m[7]=f,m[11]=p,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new at().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,i=1/Et.setFromMatrixColumn(t,0).length(),s=1/Et.setFromMatrixColumn(t,1).length(),r=1/Et.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*s,e[5]=n[5]*s,e[6]=n[6]*s,e[7]=0,e[8]=n[8]*r,e[9]=n[9]*r,e[10]=n[10]*r,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,{x:n,y:i,z:s}=t,r=Math.cos(n),a=Math.sin(n),l=Math.cos(i),o=Math.sin(i),c=Math.cos(s),h=Math.sin(s);if(t.order==="XYZ"){let d=r*c,u=r*h,f=a*c,p=a*h;e[0]=l*c,e[4]=-l*h,e[8]=o,e[1]=u+f*o,e[5]=d-p*o,e[9]=-a*l,e[2]=p-d*o,e[6]=f+u*o,e[10]=r*l}else if(t.order==="YXZ"){let d=l*c,u=l*h,f=o*c,p=o*h;e[0]=d+p*a,e[4]=f*a-u,e[8]=r*o,e[1]=r*h,e[5]=r*c,e[9]=-a,e[2]=u*a-f,e[6]=p+d*a,e[10]=r*l}else if(t.order==="ZXY"){let d=l*c,u=l*h,f=o*c,p=o*h;e[0]=d-p*a,e[4]=-r*h,e[8]=f+u*a,e[1]=u+f*a,e[5]=r*c,e[9]=p-d*a,e[2]=-r*o,e[6]=a,e[10]=r*l}else if(t.order==="ZYX"){let d=r*c,u=r*h,f=a*c,p=a*h;e[0]=l*c,e[4]=f*o-u,e[8]=d*o+p,e[1]=l*h,e[5]=p*o+d,e[9]=u*o-f,e[2]=-o,e[6]=a*l,e[10]=r*l}else if(t.order==="YZX"){let d=r*l,u=r*o,f=a*l,p=a*o;e[0]=l*c,e[4]=p-d*h,e[8]=f*h+u,e[1]=h,e[5]=r*c,e[9]=-a*c,e[2]=-o*c,e[6]=u*h+f,e[10]=d-p*h}else if(t.order==="XZY"){let d=r*l,u=r*o,f=a*l,p=a*o;e[0]=l*c,e[4]=-h,e[8]=o*c,e[1]=d*h+p,e[5]=r*c,e[9]=u*h-f,e[2]=f*h-u,e[6]=a*c,e[10]=p*h+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Si,t,bi)}lookAt(t,e,n){let i=this.elements;if(K.subVectors(t,e),K.lengthSq()===0)K.z=1;if(K.normalize(),ft.crossVectors(n,K),ft.lengthSq()===0){if(Math.abs(n.z)===1)K.x+=0.0001;else K.z+=0.0001;K.normalize(),ft.crossVectors(n,K)}return ft.normalize(),xe.crossVectors(K,ft),i[0]=ft.x,i[4]=xe.x,i[8]=K.x,i[1]=ft.y,i[5]=xe.y,i[9]=K.y,i[2]=ft.z,i[6]=xe.z,i[10]=K.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,s=this.elements,r=n[0],a=n[4],l=n[8],o=n[12],c=n[1],h=n[5],d=n[9],u=n[13],f=n[2],p=n[6],g=n[10],m=n[14],v=n[3],E=n[7],T=n[11],y=n[15],A=i[0],M=i[4],z=i[8],U=i[12],I=i[1],G=i[5],it=i[9],ct=i[13],kt=i[2],D=i[6],Z=i[10],ie=i[14],se=i[3],re=i[7],ae=i[11],oe=i[15];return s[0]=r*A+a*I+l*kt+o*se,s[4]=r*M+a*G+l*D+o*re,s[8]=r*z+a*it+l*Z+o*ae,s[12]=r*U+a*ct+l*ie+o*oe,s[1]=c*A+h*I+d*kt+u*se,s[5]=c*M+h*G+d*D+u*re,s[9]=c*z+h*it+d*Z+u*ae,s[13]=c*U+h*ct+d*ie+u*oe,s[2]=f*A+p*I+g*kt+m*se,s[6]=f*M+p*G+g*D+m*re,s[10]=f*z+p*it+g*Z+m*ae,s[14]=f*U+p*ct+g*ie+m*oe,s[3]=v*A+E*I+T*kt+y*se,s[7]=v*M+E*G+T*D+y*re,s[11]=v*z+E*it+T*Z+y*ae,s[15]=v*U+E*ct+T*ie+y*oe,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],i=t[8],s=t[12],r=t[1],a=t[5],l=t[9],o=t[13],c=t[2],h=t[6],d=t[10],u=t[14],f=t[3],p=t[7],g=t[11],m=t[15];return f*(+s*l*h-i*o*h-s*a*d+n*o*d+i*a*u-n*l*u)+p*(+e*l*u-e*o*d+s*r*d-i*r*u+i*o*c-s*l*c)+g*(+e*o*h-e*a*u-s*r*h+n*r*u+s*a*c-n*o*c)+m*(-i*a*c-e*l*h+e*a*d+i*r*h-n*r*d+n*l*c)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let i=this.elements;if(t.isVector3)i[12]=t.x,i[13]=t.y,i[14]=t.z;else i[12]=t,i[13]=e,i[14]=n;return this}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],s=t[3],r=t[4],a=t[5],l=t[6],o=t[7],c=t[8],h=t[9],d=t[10],u=t[11],f=t[12],p=t[13],g=t[14],m=t[15],v=h*g*o-p*d*o+p*l*u-a*g*u-h*l*m+a*d*m,E=f*d*o-c*g*o-f*l*u+r*g*u+c*l*m-r*d*m,T=c*p*o-f*h*o+f*a*u-r*p*u-c*a*m+r*h*m,y=f*h*l-c*p*l-f*a*d+r*p*d+c*a*g-r*h*g,A=e*v+n*E+i*T+s*y;if(A===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let M=1/A;return t[0]=v*M,t[1]=(p*d*s-h*g*s-p*i*u+n*g*u+h*i*m-n*d*m)*M,t[2]=(a*g*s-p*l*s+p*i*o-n*g*o-a*i*m+n*l*m)*M,t[3]=(h*l*s-a*d*s-h*i*o+n*d*o+a*i*u-n*l*u)*M,t[4]=E*M,t[5]=(c*g*s-f*d*s+f*i*u-e*g*u-c*i*m+e*d*m)*M,t[6]=(f*l*s-r*g*s-f*i*o+e*g*o+r*i*m-e*l*m)*M,t[7]=(r*d*s-c*l*s+c*i*o-e*d*o-r*i*u+e*l*u)*M,t[8]=T*M,t[9]=(f*h*s-c*p*s-f*n*u+e*p*u+c*n*m-e*h*m)*M,t[10]=(r*p*s-f*a*s+f*n*o-e*p*o-r*n*m+e*a*m)*M,t[11]=(c*a*s-r*h*s-c*n*o+e*h*o+r*n*u-e*a*u)*M,t[12]=y*M,t[13]=(c*p*i-f*h*i+f*n*d-e*p*d-c*n*g+e*h*g)*M,t[14]=(f*a*i-r*p*i-f*n*l+e*p*l+r*n*g-e*a*g)*M,t[15]=(r*h*i-c*a*i+c*n*l-e*h*l-r*n*d+e*a*d)*M,this}scale(t){let e=this.elements,{x:n,y:i,z:s}=t;return e[0]*=n,e[4]*=i,e[8]*=s,e[1]*=n,e[5]*=i,e[9]*=s,e[2]*=n,e[6]*=i,e[10]*=s,e[3]*=n,e[7]*=i,e[11]*=s,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){if(t.isVector3)this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1);else this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1);return this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),i=Math.sin(e),s=1-n,{x:r,y:a,z:l}=t,o=s*r,c=s*a;return this.set(o*r+n,o*a-i*l,o*l+i*a,0,o*a+i*l,c*a+n,c*l-i*r,0,o*l-i*a,c*l+i*r,s*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,s,r){return this.set(1,n,s,0,t,1,r,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){let i=this.elements,{_x:s,_y:r,_z:a,_w:l}=e,o=s+s,c=r+r,h=a+a,d=s*o,u=s*c,f=s*h,p=r*c,g=r*h,m=a*h,v=l*o,E=l*c,T=l*h,{x:y,y:A,z:M}=n;return i[0]=(1-(p+m))*y,i[1]=(u+T)*y,i[2]=(f-E)*y,i[3]=0,i[4]=(u-T)*A,i[5]=(1-(d+m))*A,i[6]=(g+v)*A,i[7]=0,i[8]=(f+E)*M,i[9]=(g-v)*M,i[10]=(1-(d+p))*M,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){let i=this.elements,s=Et.set(i[0],i[1],i[2]).length(),r=Et.set(i[4],i[5],i[6]).length(),a=Et.set(i[8],i[9],i[10]).length();if(this.determinant()<0)s=-s;t.x=i[12],t.y=i[13],t.z=i[14],st.copy(this);let o=1/s,c=1/r,h=1/a;return st.elements[0]*=o,st.elements[1]*=o,st.elements[2]*=o,st.elements[4]*=c,st.elements[5]*=c,st.elements[6]*=c,st.elements[8]*=h,st.elements[9]*=h,st.elements[10]*=h,e.setFromRotationMatrix(st),n.x=s,n.y=r,n.z=a,this}makePerspective(t,e,n,i,s,r,a=2000,l=!1){let o=this.elements,c=2*s/(e-t),h=2*s/(n-i),d=(e+t)/(e-t),u=(n+i)/(n-i),f,p;if(l)f=s/(r-s),p=r*s/(r-s);else if(a===2000)f=-(r+s)/(r-s),p=-2*r*s/(r-s);else if(a===2001)f=-r/(r-s),p=-r*s/(r-s);else throw Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return o[0]=c,o[4]=0,o[8]=d,o[12]=0,o[1]=0,o[5]=h,o[9]=u,o[13]=0,o[2]=0,o[6]=0,o[10]=f,o[14]=p,o[3]=0,o[7]=0,o[11]=-1,o[15]=0,this}makeOrthographic(t,e,n,i,s,r,a=2000,l=!1){let o=this.elements,c=2/(e-t),h=2/(n-i),d=-(e+t)/(e-t),u=-(n+i)/(n-i),f,p;if(l)f=1/(r-s),p=r/(r-s);else if(a===2000)f=-2/(r-s),p=-(r+s)/(r-s);else if(a===2001)f=-1/(r-s),p=-s/(r-s);else throw Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return o[0]=c,o[4]=0,o[8]=0,o[12]=d,o[1]=0,o[5]=h,o[9]=0,o[13]=u,o[2]=0,o[6]=0,o[10]=f,o[14]=p,o[3]=0,o[7]=0,o[11]=0,o[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}var Et=new w,st=new at,Si=new w(0,0,0),bi=new w(1,1,1),ft=new w,xe=new w,K=new w,Rn=new at,Cn=new gt;class $t{constructor(t=0,e=0,n=0,i=$t.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let i=t.elements,s=i[0],r=i[4],a=i[8],l=i[1],o=i[5],c=i[9],h=i[2],d=i[6],u=i[10];switch(e){case"XYZ":if(this._y=Math.asin(C(a,-1,1)),Math.abs(a)<0.9999999)this._x=Math.atan2(-c,u),this._z=Math.atan2(-r,s);else this._x=Math.atan2(d,o),this._z=0;break;case"YXZ":if(this._x=Math.asin(-C(c,-1,1)),Math.abs(c)<0.9999999)this._y=Math.atan2(a,u),this._z=Math.atan2(l,o);else this._y=Math.atan2(-h,s),this._z=0;break;case"ZXY":if(this._x=Math.asin(C(d,-1,1)),Math.abs(d)<0.9999999)this._y=Math.atan2(-h,u),this._z=Math.atan2(-r,o);else this._y=0,this._z=Math.atan2(l,s);break;case"ZYX":if(this._y=Math.asin(-C(h,-1,1)),Math.abs(h)<0.9999999)this._x=Math.atan2(d,u),this._z=Math.atan2(l,s);else this._x=0,this._z=Math.atan2(-r,o);break;case"YZX":if(this._z=Math.asin(C(l,-1,1)),Math.abs(l)<0.9999999)this._x=Math.atan2(-c,o),this._y=Math.atan2(-h,s);else this._x=0,this._y=Math.atan2(a,u);break;case"XZY":if(this._z=Math.asin(-C(r,-1,1)),Math.abs(r)<0.9999999)this._x=Math.atan2(d,o),this._y=Math.atan2(a,s);else this._x=Math.atan2(-c,u),this._y=0;break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}if(this._order=e,n===!0)this._onChangeCallback();return this}setFromQuaternion(t,e,n){return Rn.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Rn,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Cn.setFromEuler(this),this.setFromQuaternion(Cn,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){if(this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0)this._order=t[3];return this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}$t.DEFAULT_ORDER="XYZ";class nn{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}var Ei=0,In=new w,Tt=new gt,ht=new at,ve=new w,Jt=new w,Ti=new w,wi=new gt,Pn=new w(1,0,0),Ln=new w(0,1,0),Dn=new w(0,0,1),Un={type:"added"},Ai={type:"removed"},wt={type:"childadded",child:null},Ve={type:"childremoved",child:null};class vt extends Se{constructor(){super();this.isObject3D=!0,Object.defineProperty(this,"id",{value:Ei++}),this.uuid=en(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=vt.DEFAULT_UP.clone();let t=new w,e=new $t,n=new gt,i=new w(1,1,1);function s(){n.setFromEuler(e,!1)}function r(){e.setFromQuaternion(n,void 0,!1)}e._onChange(s),n._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new at},normalMatrix:{value:new S}}),this.matrix=new at,this.matrixWorld=new at,this.matrixAutoUpdate=vt.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=vt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new nn,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){if(this.matrixAutoUpdate)this.updateMatrix();this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Tt.setFromAxisAngle(t,e),this.quaternion.multiply(Tt),this}rotateOnWorldAxis(t,e){return Tt.setFromAxisAngle(t,e),this.quaternion.premultiply(Tt),this}rotateX(t){return this.rotateOnAxis(Pn,t)}rotateY(t){return this.rotateOnAxis(Ln,t)}rotateZ(t){return this.rotateOnAxis(Dn,t)}translateOnAxis(t,e){return In.copy(t).applyQuaternion(this.quaternion),this.position.add(In.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Pn,t)}translateY(t){return this.translateOnAxis(Ln,t)}translateZ(t){return this.translateOnAxis(Dn,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(ht.copy(this.matrixWorld).invert())}lookAt(t,e,n){if(t.isVector3)ve.copy(t);else ve.set(t,e,n);let i=this.parent;if(this.updateWorldMatrix(!0,!1),Jt.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight)ht.lookAt(Jt,ve,this.up);else ht.lookAt(ve,Jt,this.up);if(this.quaternion.setFromRotationMatrix(ht),i)ht.extractRotation(i.matrixWorld),Tt.setFromRotationMatrix(ht),this.quaternion.premultiply(Tt.invert())}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}if(t===this)return console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this;if(t&&t.isObject3D)t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Un),wt.child=t,this.dispatchEvent(wt),wt.child=null;else console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t);return this}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);if(e!==-1)t.parent=null,this.children.splice(e,1),t.dispatchEvent(Ai),Ve.child=t,this.dispatchEvent(Ve),Ve.child=null;return this}removeFromParent(){let t=this.parent;if(t!==null)t.remove(this);return this}clear(){return this.remove(...this.children)}attach(t){if(this.updateWorldMatrix(!0,!1),ht.copy(this.matrixWorld).invert(),t.parent!==null)t.parent.updateWorldMatrix(!0,!1),ht.multiply(t.parent.matrixWorld);return t.applyMatrix4(ht),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Un),wt.child=t,this.dispatchEvent(wt),wt.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){let r=this.children[n].getObjectByProperty(t,e);if(r!==void 0)return r}return}getObjectsByProperty(t,e,n=[]){if(this[t]===e)n.push(this);let i=this.children;for(let s=0,r=i.length;s<r;s++)i[s].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Jt,t,Ti),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Jt,wi,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;if(e!==null)t(e),e.traverseAncestors(t)}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){if(this.matrixAutoUpdate)this.updateMatrix();if(this.matrixWorldNeedsUpdate||t){if(this.matrixWorldAutoUpdate===!0)if(this.parent===null)this.matrixWorld.copy(this.matrix);else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix);this.matrixWorldNeedsUpdate=!1,t=!0}let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null)n.updateWorldMatrix(!0,!1);if(this.matrixAutoUpdate)this.updateMatrix();if(this.matrixWorldAutoUpdate===!0)if(this.parent===null)this.matrixWorld.copy(this.matrix);else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix);if(e===!0){let i=this.children;for(let s=0,r=i.length;s<r;s++)i[s].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t==="string",n={};if(e)t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"};let i={};if(i.uuid=this.uuid,i.type=this.type,this.name!=="")i.name=this.name;if(this.castShadow===!0)i.castShadow=!0;if(this.receiveShadow===!0)i.receiveShadow=!0;if(this.visible===!1)i.visible=!1;if(this.frustumCulled===!1)i.frustumCulled=!1;if(this.renderOrder!==0)i.renderOrder=this.renderOrder;if(Object.keys(this.userData).length>0)i.userData=this.userData;if(i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1)i.matrixAutoUpdate=!1;if(this.isInstancedMesh){if(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null)i.instanceColor=this.instanceColor.toJSON()}if(this.isBatchedMesh){if(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map((a)=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map((a)=>({...a})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null)i.colorsTexture=this._colorsTexture.toJSON(t);if(this.boundingSphere!==null)i.boundingSphere=this.boundingSphere.toJSON();if(this.boundingBox!==null)i.boundingBox=this.boundingBox.toJSON()}function s(a,l){if(a[l.uuid]===void 0)a[l.uuid]=l.toJSON(t);return l.uuid}if(this.isScene){if(this.background){if(this.background.isColor)i.background=this.background.toJSON();else if(this.background.isTexture)i.background=this.background.toJSON(t).uuid}if(this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0)i.environment=this.environment.toJSON(t).uuid}else if(this.isMesh||this.isLine||this.isPoints){i.geometry=s(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let o=0,c=l.length;o<c;o++){let h=l[o];s(t.shapes,h)}else s(t.shapes,l)}}if(this.isSkinnedMesh){if(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0)s(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid}if(this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,o=this.material.length;l<o;l++)a.push(s(t.materials,this.material[l]));i.material=a}else i.material=s(t.materials,this.material);if(this.children.length>0){i.children=[];for(let a=0;a<this.children.length;a++)i.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];i.animations.push(s(t.animations,l))}}if(e){let a=r(t.geometries),l=r(t.materials),o=r(t.textures),c=r(t.images),h=r(t.shapes),d=r(t.skeletons),u=r(t.animations),f=r(t.nodes);if(a.length>0)n.geometries=a;if(l.length>0)n.materials=l;if(o.length>0)n.textures=o;if(c.length>0)n.images=c;if(h.length>0)n.shapes=h;if(d.length>0)n.skeletons=d;if(u.length>0)n.animations=u;if(f.length>0)n.nodes=f}return n.object=i,n;function r(a){let l=[];for(let o in a){let c=a[o];delete c.metadata,l.push(c)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let i=t.children[n];this.add(i.clone())}return this}}vt.DEFAULT_UP=new w(0,1,0);vt.DEFAULT_MATRIX_AUTO_UPDATE=!0;vt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var On={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},pt={h:0,s:0,l:0},ye={h:0,s:0,l:0};function We(t,e,n){if(n<0)n+=1;if(n>1)n-=1;if(n<0.16666666666666666)return t+(e-t)*6*n;if(n<0.5)return e;if(n<0.6666666666666666)return t+(e-t)*6*(0.6666666666666666-n);return t}class O{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let i=t;if(i&&i.isColor)this.copy(i);else if(typeof i==="number")this.setHex(i);else if(typeof i==="string")this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e="srgb"){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,tt.colorSpaceToWorking(this,e),this}setRGB(t,e,n,i=tt.workingColorSpace){return this.r=t,this.g=e,this.b=n,tt.colorSpaceToWorking(this,i),this}setHSL(t,e,n,i=tt.workingColorSpace){if(t=xi(t,1),e=C(e,0,1),n=C(n,0,1),e===0)this.r=this.g=this.b=n;else{let s=n<=0.5?n*(1+e):n+e-n*e,r=2*n-s;this.r=We(r,s,t+0.3333333333333333),this.g=We(r,s,t),this.b=We(r,s,t-0.3333333333333333)}return tt.colorSpaceToWorking(this,i),this}setStyle(t,e="srgb"){function n(s){if(s===void 0)return;if(parseFloat(s)<1)console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let s,r=i[1],a=i[2];switch(r){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,e);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){let s=i[1],r=s.length;if(r===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);else if(r===6)return this.setHex(parseInt(s,16),e);else console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e="srgb"){let n=On[t.toLowerCase()];if(n!==void 0)this.setHex(n,e);else console.warn("THREE.Color: Unknown color "+t);return this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=ut(t.r),this.g=ut(t.g),this.b=ut(t.b),this}copyLinearToSRGB(t){return this.r=At(t.r),this.g=At(t.g),this.b=At(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t="srgb"){return tt.workingToColorSpace(H.copy(this),t),Math.round(C(H.r*255,0,255))*65536+Math.round(C(H.g*255,0,255))*256+Math.round(C(H.b*255,0,255))}getHexString(t="srgb"){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=tt.workingColorSpace){tt.workingToColorSpace(H.copy(this),e);let{r:n,g:i,b:s}=H,r=Math.max(n,i,s),a=Math.min(n,i,s),l,o,c=(a+r)/2;if(a===r)l=0,o=0;else{let h=r-a;switch(o=c<=0.5?h/(r+a):h/(2-r-a),r){case n:l=(i-s)/h+(i<s?6:0);break;case i:l=(s-n)/h+2;break;case s:l=(n-i)/h+4;break}l/=6}return t.h=l,t.s=o,t.l=c,t}getRGB(t,e=tt.workingColorSpace){return tt.workingToColorSpace(H.copy(this),e),t.r=H.r,t.g=H.g,t.b=H.b,t}getStyle(t="srgb"){tt.workingToColorSpace(H.copy(this),t);let{r:e,g:n,b:i}=H;if(t!=="srgb")return`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`;return`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(pt),this.setHSL(pt.h+t,pt.s+e,pt.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(pt),t.getHSL(ye);let n=Be(pt.h,ye.h,e),i=Be(pt.s,ye.s,e),s=Be(pt.l,ye.l,e);return this.setHSL(n,i,s),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,i=this.b,s=t.elements;return this.r=s[0]*e+s[3]*n+s[6]*i,this.g=s[1]*e+s[4]*n+s[7]*i,this.b=s[2]*e+s[5]*n+s[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}var H=new O;O.NAMES=On;function Bn(t){let e={};for(let n in t){e[n]={};for(let i in t[n]){let s=t[n][i];if(s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion))if(s.isRenderTargetTexture)console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[n][i]=null;else e[n][i]=s.clone();else if(Array.isArray(s))e[n][i]=s.slice();else e[n][i]=s}}return e}function V(t){let e={};for(let n=0;n<t.length;n++){let i=Bn(t[n]);for(let s in i)e[s]=i[s]}return e}function Me(t,e){if(!t||t.constructor===e)return t;if(typeof e.BYTES_PER_ELEMENT==="number")return new e(t);return Array.prototype.slice.call(t)}function Ri(t){return ArrayBuffer.isView(t)&&!(t instanceof DataView)}class Kt{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,i=e[n],s=e[n-1];n:{t:{let r;e:{i:if(!(t<i)){for(let a=n+2;;){if(i===void 0){if(t<s)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(s=i,i=e[++n],t<i)break t}r=e.length;break e}if(!(t>=s)){let a=e[1];if(t<a)n=2,s=a;for(let l=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=s,s=e[--n-1],t>=s)break t}r=n,n=0;break e}break n}while(n<r){let a=n+r>>>1;if(t<e[a])r=a;else n=a+1}if(i=e[n],s=e[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,i)}return this.interpolate_(n,s,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,s=t*i;for(let r=0;r!==i;++r)e[r]=n[s+r];return e}interpolate_(){throw Error("call to abstract method")}intervalChanged_(){}}class zn extends Kt{constructor(t,e,n,i){super(t,e,n,i);this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:2400,endingEnd:2400}}intervalChanged_(t,e,n){let i=this.parameterPositions,s=t-2,r=t+1,a=i[s],l=i[r];if(a===void 0)switch(this.getSettings_().endingStart){case 2401:s=t,a=2*e-n;break;case 2402:s=i.length-2,a=e+i[s]-i[s+1];break;default:s=t,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case 2401:r=t,l=2*n-e;break;case 2402:r=1,l=n+i[1]-i[0];break;default:r=t-1,l=e}let o=(n-e)*0.5,c=this.valueSize;this._weightPrev=o/(e-a),this._weightNext=o/(l-n),this._offsetPrev=s*c,this._offsetNext=r*c}interpolate_(t,e,n,i){let s=this.resultBuffer,r=this.sampleValues,a=this.valueSize,l=t*a,o=l-a,c=this._offsetPrev,h=this._offsetNext,d=this._weightPrev,u=this._weightNext,f=(n-e)/(i-e),p=f*f,g=p*f,m=-d*g+2*d*p-d*f,v=(1+d)*g+(-1.5-2*d)*p+(-0.5+d)*f+1,E=(-1-u)*g+(1.5+u)*p+0.5*f,T=u*g-u*p;for(let y=0;y!==a;++y)s[y]=m*r[c+y]+v*r[o+y]+E*r[l+y]+T*r[h+y];return s}}class kn extends Kt{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let s=this.resultBuffer,r=this.sampleValues,a=this.valueSize,l=t*a,o=l-a,c=(n-e)/(i-e),h=1-c;for(let d=0;d!==a;++d)s[d]=r[o+d]*h+r[l+d]*c;return s}}class Hn extends Kt{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}}class ot{constructor(t,e,n,i){if(t===void 0)throw Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Me(e,this.TimeBufferType),this.values=Me(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Me(t.times,Array),values:Me(t.values,Array)};let i=t.getInterpolation();if(i!==t.DefaultInterpolation)n.interpolation=i}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Hn(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new kn(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new zn(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case 2300:e=this.InterpolantFactoryMethodDiscrete;break;case 2301:e=this.InterpolantFactoryMethodLinear;break;case 2302:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return 2300;case this.InterpolantFactoryMethodLinear:return 2301;case this.InterpolantFactoryMethodSmooth:return 2302}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t}return this}trim(t,e){let n=this.times,i=n.length,s=0,r=i-1;while(s!==i&&n[s]<t)++s;while(r!==-1&&n[r]>e)--r;if(++r,s!==0||r!==i){if(s>=r)r=Math.max(r,1),s=r-1;let a=this.getValueSize();this.times=n.slice(s,r),this.values=this.values.slice(s*a,r*a)}return this}validate(){let t=!0,e=this.getValueSize();if(e-Math.floor(e)!==0)console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1;let n=this.times,i=this.values,s=n.length;if(s===0)console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1;let r=null;for(let a=0;a!==s;a++){let l=n[a];if(typeof l==="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,l),t=!1;break}if(r!==null&&r>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,l,r),t=!1;break}r=l}if(i!==void 0){if(Ri(i))for(let a=0,l=i.length;a!==l;++a){let o=i[a];if(isNaN(o)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,o),t=!1;break}}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===2302,s=t.length-1,r=1;for(let a=1;a<s;++a){let l=!1,o=t[a],c=t[a+1];if(o!==c&&(a!==1||o!==t[0]))if(!i){let h=a*n,d=h-n,u=h+n;for(let f=0;f!==n;++f){let p=e[h+f];if(p!==e[d+f]||p!==e[u+f]){l=!0;break}}}else l=!0;if(l){if(a!==r){t[r]=t[a];let h=a*n,d=r*n;for(let u=0;u!==n;++u)e[d+u]=e[h+u]}++r}}if(s>0){t[r]=t[s];for(let a=s*n,l=r*n,o=0;o!==n;++o)e[l+o]=e[a+o];++r}if(r!==t.length)this.times=t.slice(0,r),this.values=e.slice(0,r*n);else this.times=t,this.values=e;return this}clone(){let t=this.times.slice(),e=this.values.slice(),i=new this.constructor(this.name,t,e);return i.createInterpolant=this.createInterpolant,i}}ot.prototype.ValueTypeName="";ot.prototype.TimeBufferType=Float32Array;ot.prototype.ValueBufferType=Float32Array;ot.prototype.DefaultInterpolation=2301;class Rt extends ot{constructor(t,e,n){super(t,e,n)}}Rt.prototype.ValueTypeName="bool";Rt.prototype.ValueBufferType=Array;Rt.prototype.DefaultInterpolation=2300;Rt.prototype.InterpolantFactoryMethodLinear=void 0;Rt.prototype.InterpolantFactoryMethodSmooth=void 0;class Gn extends ot{constructor(t,e,n,i){super(t,e,n,i)}}Gn.prototype.ValueTypeName="color";class Vn extends ot{constructor(t,e,n,i){super(t,e,n,i)}}Vn.prototype.ValueTypeName="number";class Wn extends Kt{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let s=this.resultBuffer,r=this.sampleValues,a=this.valueSize,l=(n-e)/(i-e),o=t*a;for(let c=o+a;o!==c;o+=4)gt.slerpFlat(s,0,r,o-a,r,o,l);return s}}class sn extends ot{constructor(t,e,n,i){super(t,e,n,i)}InterpolantFactoryMethodLinear(t){return new Wn(this.times,this.values,this.getValueSize(),t)}}sn.prototype.ValueTypeName="quaternion";sn.prototype.InterpolantFactoryMethodSmooth=void 0;class Ct extends ot{constructor(t,e,n){super(t,e,n)}}Ct.prototype.ValueTypeName="string";Ct.prototype.ValueBufferType=Array;Ct.prototype.DefaultInterpolation=2300;Ct.prototype.InterpolantFactoryMethodLinear=void 0;Ct.prototype.InterpolantFactoryMethodSmooth=void 0;class Xn extends ot{constructor(t,e,n,i){super(t,e,n,i)}}Xn.prototype.ValueTypeName="vector";class qn{constructor(t,e,n){let i=this,s=!1,r=0,a=0,l=void 0,o=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.abortController=new AbortController,this.itemStart=function(c){if(a++,s===!1){if(i.onStart!==void 0)i.onStart(c,r,a)}s=!0},this.itemEnd=function(c){if(r++,i.onProgress!==void 0)i.onProgress(c,r,a);if(r===a){if(s=!1,i.onLoad!==void 0)i.onLoad()}},this.itemError=function(c){if(i.onError!==void 0)i.onError(c)},this.resolveURL=function(c){if(l)return l(c);return c},this.setURLModifier=function(c){return l=c,this},this.addHandler=function(c,h){return o.push(c,h),this},this.removeHandler=function(c){let h=o.indexOf(c);if(h!==-1)o.splice(h,2);return this},this.getHandler=function(c){for(let h=0,d=o.length;h<d;h+=2){let u=o[h],f=o[h+1];if(u.global)u.lastIndex=0;if(u.test(c))return f}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}}var Ci=new qn;class Yn{constructor(t){this.manager=t!==void 0?t:Ci,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(i,s){n.load(t,i,e,s)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}}Yn.DEFAULT_MATERIAL_NAME="__DEFAULT";var rn="\\[\\]\\.:\\/",Ii=new RegExp("["+rn+"]","g"),an="[^"+rn+"]",Pi="[^"+rn.replace("\\.","")+"]",Li=/((?:WC+[\/:])*)/.source.replace("WC",an),Di=/(WCOD+)?/.source.replace("WCOD",Pi),Ui=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",an),Ni=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",an),Fi=new RegExp("^"+Li+Di+Ui+Ni+"$"),Oi=["material","materials","bones","map"];class Zn{constructor(t,e,n){let i=n||R.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];if(i!==void 0)i.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,s=n.length;i!==s;++i)n[i].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}}class R{constructor(t,e,n){this.path=e,this.parsedPath=n||R.parseTrackName(e),this.node=R.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){if(!(t&&t.isAnimationObjectGroup))return new R(t,e,n);else return new R.Composite(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Ii,"")}static parseTrackName(t){let e=Fi.exec(t);if(e===null)throw Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let s=n.nodeName.substring(i+1);if(Oi.indexOf(s)!==-1)n.nodeName=n.nodeName.substring(0,i),n.objectName=s}if(n.propertyName===null||n.propertyName.length===0)throw Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(s){for(let r=0;r<s.length;r++){let a=s[r];if(a.name===e||a.uuid===e)return a;let l=n(a.children);if(l)return l}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,s=n.length;i!==s;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,{objectName:n,propertyName:i,propertyIndex:s}=e;if(!t)t=R.findNode(this.rootNode,e.nodeName),this.node=t;if(this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let o=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let c=0;c<t.length;c++)if(t[c].name===o){o=c;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(o!==void 0){if(t[o]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[o]}}let r=t[i];if(r===void 0){let o=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+o+"."+i+" but it wasn't found.",t);return}let a=this.Versioning.None;if(this.targetObject=t,t.isMaterial===!0)a=this.Versioning.NeedsUpdate;else if(t.isObject3D===!0)a=this.Versioning.MatrixWorldNeedsUpdate;let l=this.BindingType.Direct;if(s!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}if(t.morphTargetDictionary[s]!==void 0)s=t.morphTargetDictionary[s]}l=this.BindingType.ArrayElement,this.resolvedProperty=r,this.propertyIndex=s}else if(r.fromArray!==void 0&&r.toArray!==void 0)l=this.BindingType.HasFromToArray,this.resolvedProperty=r;else if(Array.isArray(r))l=this.BindingType.EntireArray,this.resolvedProperty=r;else this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}}R.Composite=Zn;R.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};R.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};R.prototype.GetterByBindingType=[R.prototype._getValue_direct,R.prototype._getValue_array,R.prototype._getValue_arrayElement,R.prototype._getValue_toArray];R.prototype.SetterByBindingTypeAndVersioning=[[R.prototype._setValue_direct,R.prototype._setValue_direct_setNeedsUpdate,R.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[R.prototype._setValue_array,R.prototype._setValue_array_setNeedsUpdate,R.prototype._setValue_array_setMatrixWorldNeedsUpdate],[R.prototype._setValue_arrayElement,R.prototype._setValue_arrayElement_setNeedsUpdate,R.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[R.prototype._setValue_fromArray,R.prototype._setValue_fromArray_setNeedsUpdate,R.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var eo=new Float32Array(1);if(typeof __THREE_DEVTOOLS__<"u")__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));if(typeof window<"u")if(window.__THREE__)console.warn("WARNING: Multiple instances of Three.js being imported.");else window.__THREE__="180";var Bi=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,zi=`#ifdef USE_ALPHAHASH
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
#endif`,ki=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Hi=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Gi=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Vi=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Wi=`#ifdef USE_AOMAP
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
#endif`,Xi=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,qi=`#ifdef USE_BATCHING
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
#endif`,Yi=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Zi=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Ji=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,$i=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Ki=`#ifdef USE_IRIDESCENCE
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
#endif`,Qi=`#ifdef USE_BUMPMAP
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
#endif`,ji=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,ts=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,es=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,ns=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,is=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,ss=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,rs=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,as=`#if defined( USE_COLOR_ALPHA )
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
#endif`,os=`#define PI 3.141592653589793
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
} // validated`,ls=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,cs=`vec3 transformedNormal = objectNormal;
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
#endif`,hs=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,us=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,ds=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,fs=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,ps="gl_FragColor = linearToOutputTexel( gl_FragColor );",ms=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,gs=`#ifdef USE_ENVMAP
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
#endif`,_s=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,xs=`#ifdef USE_ENVMAP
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
#endif`,vs=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,ys=`#ifdef USE_ENVMAP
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
#endif`,Ms=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Ss=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,bs=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Es=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Ts=`#ifdef USE_GRADIENTMAP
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
}`,ws=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,As=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Rs=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Cs=`uniform bool receiveShadow;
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
#endif`,Is=`#ifdef USE_ENVMAP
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
#endif`,Ps=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Ls=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Ds=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Us=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Ns=`PhysicalMaterial material;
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
#endif`,Fs=`struct PhysicalMaterial {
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
}`,Os=`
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
#endif`,Bs=`#if defined( RE_IndirectDiffuse )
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
#endif`,zs=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,ks=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Hs=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Gs=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Vs=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Ws=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Xs=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,qs=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Ys=`#if defined( USE_POINTS_UV )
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
#endif`,Zs=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Js=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,$s=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Ks=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Qs=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,js=`#ifdef USE_MORPHTARGETS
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
#endif`,tr=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,er=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,nr=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,ir=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,sr=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,rr=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,ar=`#ifdef USE_NORMALMAP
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
#endif`,or=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,lr=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,cr=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,hr=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,ur=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,dr=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,fr=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,pr=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,mr=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,gr=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,_r=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,xr=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,vr=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,yr=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Mr=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Sr=`float getShadowMask() {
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
}`,br=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Er=`#ifdef USE_SKINNING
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
#endif`,Tr=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,wr=`#ifdef USE_SKINNING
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
#endif`,Ar=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Rr=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Cr=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Ir=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Pr=`#ifdef USE_TRANSMISSION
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
#endif`,Lr=`#ifdef USE_TRANSMISSION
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
#endif`,Dr=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Ur=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Nr=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Fr=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Or=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Br=`uniform sampler2D t2D;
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
}`,zr=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,kr=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Hr=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Gr=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Vr=`#include <common>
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
}`,Wr=`#if DEPTH_PACKING == 3200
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
}`,Xr=`#define DISTANCE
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
}`,qr=`#define DISTANCE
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
}`,Yr=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Zr=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Jr=`uniform float scale;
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
}`,$r=`uniform vec3 diffuse;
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
}`,Kr=`#include <common>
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
}`,Qr=`uniform vec3 diffuse;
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
}`,jr=`#define LAMBERT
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
}`,ta=`#define LAMBERT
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
}`,ea=`#define MATCAP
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
}`,na=`#define MATCAP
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
}`,ia=`#define NORMAL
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
}`,sa=`#define NORMAL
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
}`,ra=`#define PHONG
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
}`,aa=`#define PHONG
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
}`;var oa=`#define STANDARD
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
}`,la=`#define STANDARD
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
}`,ca=`#define TOON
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
}`,ha=`#define TOON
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
}`,ua=`uniform float size;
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
}`,da=`uniform vec3 diffuse;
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
}`,fa=`#include <common>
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
}`,pa=`uniform vec3 color;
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
}`,ma=`uniform float rotation;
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
}`,ga=`uniform vec3 diffuse;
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
}`,b={alphahash_fragment:Bi,alphahash_pars_fragment:zi,alphamap_fragment:ki,alphamap_pars_fragment:Hi,alphatest_fragment:Gi,alphatest_pars_fragment:Vi,aomap_fragment:Wi,aomap_pars_fragment:Xi,batching_pars_vertex:qi,batching_vertex:Yi,begin_vertex:Zi,beginnormal_vertex:Ji,bsdfs:$i,iridescence_fragment:Ki,bumpmap_pars_fragment:Qi,clipping_planes_fragment:ji,clipping_planes_pars_fragment:ts,clipping_planes_pars_vertex:es,clipping_planes_vertex:ns,color_fragment:is,color_pars_fragment:ss,color_pars_vertex:rs,color_vertex:as,common:os,cube_uv_reflection_fragment:ls,defaultnormal_vertex:cs,displacementmap_pars_vertex:hs,displacementmap_vertex:us,emissivemap_fragment:ds,emissivemap_pars_fragment:fs,colorspace_fragment:ps,colorspace_pars_fragment:ms,envmap_fragment:gs,envmap_common_pars_fragment:_s,envmap_pars_fragment:xs,envmap_pars_vertex:vs,envmap_physical_pars_fragment:Is,envmap_vertex:ys,fog_vertex:Ms,fog_pars_vertex:Ss,fog_fragment:bs,fog_pars_fragment:Es,gradientmap_pars_fragment:Ts,lightmap_pars_fragment:ws,lights_lambert_fragment:As,lights_lambert_pars_fragment:Rs,lights_pars_begin:Cs,lights_toon_fragment:Ps,lights_toon_pars_fragment:Ls,lights_phong_fragment:Ds,lights_phong_pars_fragment:Us,lights_physical_fragment:Ns,lights_physical_pars_fragment:Fs,lights_fragment_begin:Os,lights_fragment_maps:Bs,lights_fragment_end:zs,logdepthbuf_fragment:ks,logdepthbuf_pars_fragment:Hs,logdepthbuf_pars_vertex:Gs,logdepthbuf_vertex:Vs,map_fragment:Ws,map_pars_fragment:Xs,map_particle_fragment:qs,map_particle_pars_fragment:Ys,metalnessmap_fragment:Zs,metalnessmap_pars_fragment:Js,morphinstance_vertex:$s,morphcolor_vertex:Ks,morphnormal_vertex:Qs,morphtarget_pars_vertex:js,morphtarget_vertex:tr,normal_fragment_begin:er,normal_fragment_maps:nr,normal_pars_fragment:ir,normal_pars_vertex:sr,normal_vertex:rr,normalmap_pars_fragment:ar,clearcoat_normal_fragment_begin:or,clearcoat_normal_fragment_maps:lr,clearcoat_pars_fragment:cr,iridescence_pars_fragment:hr,opaque_fragment:ur,packing:dr,premultiplied_alpha_fragment:fr,project_vertex:pr,dithering_fragment:mr,dithering_pars_fragment:gr,roughnessmap_fragment:_r,roughnessmap_pars_fragment:xr,shadowmap_pars_fragment:vr,shadowmap_pars_vertex:yr,shadowmap_vertex:Mr,shadowmask_pars_fragment:Sr,skinbase_vertex:br,skinning_pars_vertex:Er,skinning_vertex:Tr,skinnormal_vertex:wr,specularmap_fragment:Ar,specularmap_pars_fragment:Rr,tonemapping_fragment:Cr,tonemapping_pars_fragment:Ir,transmission_fragment:Pr,transmission_pars_fragment:Lr,uv_pars_fragment:Dr,uv_pars_vertex:Ur,uv_vertex:Nr,worldpos_vertex:Fr,background_vert:Or,background_frag:Br,backgroundCube_vert:zr,backgroundCube_frag:kr,cube_vert:Hr,cube_frag:Gr,depth_vert:Vr,depth_frag:Wr,distanceRGBA_vert:Xr,distanceRGBA_frag:qr,equirect_vert:Yr,equirect_frag:Zr,linedashed_vert:Jr,linedashed_frag:$r,meshbasic_vert:Kr,meshbasic_frag:Qr,meshlambert_vert:jr,meshlambert_frag:ta,meshmatcap_vert:ea,meshmatcap_frag:na,meshnormal_vert:ia,meshnormal_frag:sa,meshphong_vert:ra,meshphong_frag:aa,meshphysical_vert:oa,meshphysical_frag:la,meshtoon_vert:ca,meshtoon_frag:ha,points_vert:ua,points_frag:da,shadow_vert:fa,shadow_frag:pa,sprite_vert:ma,sprite_frag:ga},_={common:{diffuse:{value:new O(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new S},alphaMap:{value:null},alphaMapTransform:{value:new S},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new S}},envmap:{envMap:{value:null},envMapRotation:{value:new S},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:0.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new S}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new S}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new S},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new S},normalScale:{value:new rt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new S},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new S}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new S}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new S}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:0.00025},fogNear:{value:1},fogFar:{value:2000},fogColor:{value:new O(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new O(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new S},alphaTest:{value:0},uvTransform:{value:new S}},sprite:{diffuse:{value:new O(16777215)},opacity:{value:1},center:{value:new rt(0.5,0.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new S},alphaMap:{value:null},alphaMapTransform:{value:new S},alphaTest:{value:0}}},Jn={basic:{uniforms:V([_.common,_.specularmap,_.envmap,_.aomap,_.lightmap,_.fog]),vertexShader:b.meshbasic_vert,fragmentShader:b.meshbasic_frag},lambert:{uniforms:V([_.common,_.specularmap,_.envmap,_.aomap,_.lightmap,_.emissivemap,_.bumpmap,_.normalmap,_.displacementmap,_.fog,_.lights,{emissive:{value:new O(0)}}]),vertexShader:b.meshlambert_vert,fragmentShader:b.meshlambert_frag},phong:{uniforms:V([_.common,_.specularmap,_.envmap,_.aomap,_.lightmap,_.emissivemap,_.bumpmap,_.normalmap,_.displacementmap,_.fog,_.lights,{emissive:{value:new O(0)},specular:{value:new O(1118481)},shininess:{value:30}}]),vertexShader:b.meshphong_vert,fragmentShader:b.meshphong_frag},standard:{uniforms:V([_.common,_.envmap,_.aomap,_.lightmap,_.emissivemap,_.bumpmap,_.normalmap,_.displacementmap,_.roughnessmap,_.metalnessmap,_.fog,_.lights,{emissive:{value:new O(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:b.meshphysical_vert,fragmentShader:b.meshphysical_frag},toon:{uniforms:V([_.common,_.aomap,_.lightmap,_.emissivemap,_.bumpmap,_.normalmap,_.displacementmap,_.gradientmap,_.fog,_.lights,{emissive:{value:new O(0)}}]),vertexShader:b.meshtoon_vert,fragmentShader:b.meshtoon_frag},matcap:{uniforms:V([_.common,_.bumpmap,_.normalmap,_.displacementmap,_.fog,{matcap:{value:null}}]),vertexShader:b.meshmatcap_vert,fragmentShader:b.meshmatcap_frag},points:{uniforms:V([_.points,_.fog]),vertexShader:b.points_vert,fragmentShader:b.points_frag},dashed:{uniforms:V([_.common,_.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:b.linedashed_vert,fragmentShader:b.linedashed_frag},depth:{uniforms:V([_.common,_.displacementmap]),vertexShader:b.depth_vert,fragmentShader:b.depth_frag},normal:{uniforms:V([_.common,_.bumpmap,_.normalmap,_.displacementmap,{opacity:{value:1}}]),vertexShader:b.meshnormal_vert,fragmentShader:b.meshnormal_frag},sprite:{uniforms:V([_.sprite,_.fog]),vertexShader:b.sprite_vert,fragmentShader:b.sprite_frag},background:{uniforms:{uvTransform:{value:new S},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:b.background_vert,fragmentShader:b.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new S}},vertexShader:b.backgroundCube_vert,fragmentShader:b.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:b.cube_vert,fragmentShader:b.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:b.equirect_vert,fragmentShader:b.equirect_frag},distanceRGBA:{uniforms:V([_.common,_.displacementmap,{referencePosition:{value:new w},nearDistance:{value:1},farDistance:{value:1000}}]),vertexShader:b.distanceRGBA_vert,fragmentShader:b.distanceRGBA_frag},shadow:{uniforms:V([_.lights,_.fog,{color:{value:new O(0)},opacity:{value:1}}]),vertexShader:b.shadow_vert,fragmentShader:b.shadow_frag}};Jn.physical={uniforms:V([Jn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new S},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new S},clearcoatNormalScale:{value:new rt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new S},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new S},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new S},sheen:{value:0},sheenColor:{value:new O(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new S},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new S},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new S},transmissionSamplerSize:{value:new rt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new S},attenuationDistance:{value:0},attenuationColor:{value:new O(0)},specularColor:{value:new O(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new S},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new S},anisotropyVector:{value:new rt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new S}}]),vertexShader:b.meshphysical_vert,fragmentShader:b.meshphysical_frag};var yt=(1+Math.sqrt(5))/2,It=1/yt,lh=[new w(-yt,It,0),new w(yt,It,0),new w(-It,0,yt),new w(It,0,yt),new w(0,yt,-It),new w(0,yt,It),new w(-1,1,-1),new w(1,1,-1),new w(-1,1,1),new w(1,1,1)];var ch=new Float32Array(16),hh=new Float32Array(9),uh=new Float32Array(4);var dh={[Ye]:Ze,[Je]:je,[Ke]:tn,[$e]:Qe,[Ze]:Ye,[je]:Je,[tn]:Ke,[Qe]:$e};var B=(t=0,e=0,n=0)=>new w(t,e,n),Qt=Math.PI,j=yn,Y=x*x,cn=Y*6,et=[B(0,0,1),B(1),B(0,-1),B(-1),B(0,1),B(0,0,-1)],Pt=[B(1),B(0,-1),B(-1),B(0,1),B(1),B(1)],jt=Pt.map((t,e)=>t.clone().cross(et[e])),$n=(t,e,n)=>Math.max(e,Math.min(n,t));var hn=(t,e)=>Math.acos($n(t.dot(e),-1,1))*j,Lt=(t,e)=>B(t,-e,j).normalize(),_t=(t,e,n)=>t.clone().addScaledVector(e,n/j).normalize(),un=(t,e)=>t.clone().addScaledVector(e,-t.dot(e)).normalize(),Dt=(t)=>un(Math.abs(t.x)>0.94?et[2]:et[1],t),_a=Lt(10.1,-4.8),xa=Lt(11.3,1.42),gh=Lt(0,0),_h=Lt(5.2,-2.4);function te(t,e,n){return et[t].clone().addScaledVector(Pt[t],Math.tan((e-0.5)*Qt/2)).addScaledVector(jt[t],Math.tan((n-0.5)*Qt/2)).normalize()}function be(t){return te(Math.floor(t/Y),(t%x+0.5)/x,(Math.floor(t/x)%x+0.5)/x)}function Ee(t){return 12*Math.floor(t/Y)+4*Math.floor(Math.floor(t/x)%x*3/x)+Math.floor(t%x*4/x)}function Kn(t){return te(Math.floor(t/12),(t%4+0.5)/4,(Math.floor(t%12/4)+0.5)/3)}var on=7719;function N(){return on=Math.imul(1664525,on)+1013904223>>>0,on/4294967296}function Qn(t){let e=new Map,n=j/t,i=[],s=(r,a,l)=>r+a*128+l*16384;return{add(r,a){let{x:l,y:o,z:c}=r.n,h=l*n,d=o*n,u=c*n,f=a/t;for(let p=Math.floor(u-f);p<=u+f;p++)for(let g=Math.floor(d-f);g<=d+f;g++)for(let m=Math.floor(h-f);m<=h+f;m++){let v=s(m,g,p);if(!e.has(v))e.set(v,[]);e.get(v).push(r)}},get(r){return e.get(s(Math.floor(r.x*n),Math.floor(r.y*n),Math.floor(r.z*n)))||i}}}var va=Qn(22);function dn(t,e,n){va.add({n:t,inv:j*j/(e*e),depth:n},e*1.7)}dn(Lt(-22,17),12,2.6);dn(Lt(21,-34),17,3.6);for(let t=0;t<72;t++){let e=Kn(t),n=Dt(e),i=n.clone().cross(e);for(let s=0;s<3;s++){let r=_t(_t(e,n,N()*76-38),i,N()*80-40),a=s===0?16+N()*19:4+N()*10;if(r.z<0.975&&Math.abs(r.dot(et[Math.floor(t/12)]))<0.99)dn(r,a,(0.12+N()*0.14)*a)}}var ya=[],fn=[],jn=[],Ma=[],Te=[],Sa=[],ti=Qn(12),ei=(t)=>ti.get(t),ni=(t,e=0.47)=>ei(t).every((n)=>t.distanceToSquared(n.n)>((n.radius+e)/j)**2);function ln(t,e,n){let i={n:t,radius:e,tall:n};fn.push(i),ti.add(i,e+7)}function Q(t,e,n,i=0,s=0,r=1,a=0){let l=un(n,e);if(l.lengthSq()<0.5)l=Dt(e);if(ya.push({mesh:t,n:e,f:l,scale:r,z:a}),i)ln(e,i,s);if(t==="gate"){let o=l.clone().cross(e);for(let c of[-1,1])ln(_t(e,o,c*r*6.1),1.14*r,5.5*r)}}function ii(t,e,n,i){return _t(_t(t,e,n),e.clone().cross(t).normalize(),i)}for(let t=0;t<6;t++){let e=et[t],n=Dt(e),i=(a,l)=>ii(e,n,a,l),s=t?i(10.1,-4.8):_a,r=t?i(11.3,1.42):xa;Te.push(s),Sa.push(r),Q("hub",s,e,3.13,9.5),Q("pad",r,e,1.75,3);for(let a=0;a<5;a++){Q("array",i(5+a*4.6,-12.5-a*0.65),i(-12,27),0.69,3,0.91);for(let l of[-1,1])Q("light",i(2.6+a*1.51,-0.15*a+l*2.6),e,0.15,0.75,0.78)}Q("gate",i(23.1,15.3),e,0,0,0.96),Q("tower",i(-18,-9),e,1.86,8.47)}for(let t=0;t<72;t++){let e=Kn(t),n=Dt(e).applyAxisAngle(e,N()*Qt*2),i=(r,a)=>ii(e,n,r,a),s=(t+Math.floor(t/12))%6;if(s===0||s===3){Q("tower",i(9,0),e,1.9,8.7,s===0?1.13:0.84);for(let r=-1;r<=1;r++)Q("array",i(17,4.45*r),e,0.73,3)}else if(s===1||s===4){Q("gate",i(-12,0),n,0,0,s===1?1:0.8),Q("gate",i(12,0),n,0,0,s===1?0.8:1);for(let r of[-1,1])Q("light",i(0,r*3.85),n,0.17,0.93)}else{for(let r=0;r<5;r++)Q("array",i(4.76*(r-2),9+0.25*r),i(0,-20),0.74,3.42);Q("beacon",i(-7,-8),e,0.87,3)}jn.push(i(1+N()*4,N()*3-1.5))}for(let t=0;t<620;t++){let e=B(N()-0.5,N()-0.5,N()-0.5).normalize();if(Math.max(Math.abs(e.x),Math.abs(e.y),Math.abs(e.z))>0.997||!ni(e,6.9)||jn.some((r)=>r.distanceToSquared(e)<(9/j)**2))continue;let n=Dt(e),i=n.clone().cross(e),s=0.58+N()*1.35;for(let r=0;r<5;r++){let a=_t(_t(e,n,N()*4.8-2.4),i,N()*4.8-2.4),l=(0.28+N()*0.95)*s,o=l*(0.62+N()*1.53);Ma.push({n:a,size:l,tall:o,yaw:N()*6,color:N()}),ln(a,l*0.8,o)}}var P=32,L=x/P,ee=6*L*L,Ot=P*P/8,Nt=2*x/Qt,Ft=Float64Array.from({length:x},(t,e)=>Math.tan((e+0.5-x/2)/Nt)),Ut=Array.from({length:ee},(t,e)=>{let n=Math.floor(e/(L*L)),i=e%L*P,s=Math.floor(e/L)%L*P,r=te(n,(i+P/2)/x,(s+P/2)/x);return{f:n,x:i,y:s,c:r}}),we=1.05*P/Nt,si=Array.from({length:726},(t,e)=>{let n=Math.floor(e/121),i=e%11,s=Math.floor(e/11)%11;return{c:te(n,(i+0.5)/11,(s+0.5)/11),t:n*L*L+(s*L+i)*5}}),Ae=(t)=>Math.floor(t/(x*P))*L+Math.floor(t%x/P),pn=(t,e)=>e*Ot+(Math.floor(t/x)%P*P+t%P>>3);function mn(t,e,n,i){let s=e/j,r=Math.cos(s),a=Math.sin(s);for(let l=0;l<6;l++){let o=t.dot(et[l]);if(o<0.577350269-2*s)continue;let c=t.dot(Pt[l]),h=t.dot(jt[l]);if(Math.max(Math.abs(c),Math.abs(h))>o+1.42*s)continue;let d=x/2+Math.atan2(c,o)*Nt,u=x/2+Math.atan2(h,o)*Nt,f=Nt*Math.asin(Math.min(1,a/Math.sqrt(o*o+c*c))),p=Nt*Math.asin(Math.min(1,a/Math.sqrt(o*o+h*h))),g=Math.max(0,Math.floor(d-f)),m=Math.min(x-1,Math.floor(d+f)),v=Math.max(0,Math.floor(u-p)),E=Math.min(x-1,Math.floor(u+p));for(let T=v;T<=E;T++){let y=Ft[T],A=l*Y+T*x,M=o+y*h,z=1+y*y;for(let U=g;U<=m;U++){if(!n[A+U])continue;let I=Ft[U],G=M+c*I;if(G*G<r*r*(z+I*I))continue;i(A+U,G/Math.sqrt(z+I*I))}}}}var lt;function ba(t){if(lt){for(let i=0;i<lt.length;i++)t[lt[i]]=0;return}let e=[],n=(i)=>{e.push(i),t[i]=0};for(let i of fn)mn(i.n,i.radius+0.45,t,n);lt=Uint32Array.from(e)}class gn{constructor(){this.mask=new Uint8Array(cn),this.bits=new Uint8Array(ee*Ot),this.ids=new Int32Array(256),this.values=new Float64Array(256),this.dirty=new Set,this.rects=[],this.revision=0,this.initial=0,this.reset()}reset(){if(this.mask.fill(255),ba(this.mask),this.total=this.remaining=cn-lt.length,!this.initial){this.counts=new Uint32Array(6).fill(Y),this.capacity=new Uint16Array(ee).fill(P*P),this.plots=new Uint32Array(72);for(let t=0;t<x;t++)for(let e=0;e<6;e++)for(let n=0;n<4;n++)this.plots[12*e+4*Math.floor(t*3/x)+n]+=x/4;for(let t=0;t<lt.length;t++){let e=lt[t];this.counts[Math.floor(e/Y)]--,this.plots[Ee(e)]--,this.capacity[Ae(e)]--}}this.left=this.counts.slice(),this.plotLeft=this.plots.slice(),this.tileLeft=this.capacity.slice(),this.bits.fill(0),this.dirty.clear(),this.revision++,this.initial++,this.rects=et.map(()=>({x:0,y:0,x1:x,y1:x}))}get cleaned(){return this.total-this.remaining}get percent(){return 100*this.cleaned/this.total}take(t){if(!this.mask[t])return!1;let e=t%x,n=Math.floor(t/x)%x,i=Math.floor(t/Y),s=Ae(t);this.mask[t]=0,this.bits[pn(t,s)]|=1<<(e&7),this.tileLeft[s]--,this.plotLeft[Ee(t)]--,this.left[i]--,this.remaining--,this.dirty.add(s),this.revision++;let r=this.rects[i];if(!r)this.rects[i]={x:e,y:n,x1:e+1,y1:n+1};else{if(e<r.x)r.x=e;if(e>=r.x1)r.x1=e+1;if(n<r.y)r.y=n;if(n>=r.y1)r.y1=n+1}return this.onTake?.(t),!0}select(t,e,n){if(!this.remaining||n<=0)return 0;if(this.ids.length<n)this.ids=new Int32Array(n),this.values=new Float64Array(n);let i=this.ids,s=this.values,r=0,a=(o,c)=>{let h;if(r<n){h=r++;while(h>0){let d=h-1>>1;if(s[d]<=c)break;i[h]=i[d],s[h]=s[d],h=d}}else{if(c<=s[0])return;h=0;for(;;){let d=2*h+1;if(d>=r)break;if(d+1<r&&s[d+1]<s[d])d++;if(s[d]>=c)break;i[h]=i[d],s[h]=s[d],h=d}}i[h]=o,s[h]=c},l=0.47+0.23*Math.sqrt(n);if(e>l*1.5){if(mn(t,l,this.mask,a),r===n)return r;r=0}return mn(t,e,this.mask,a),r}brush(t,e,n){let i=this.select(t,e,n);for(let s=0;s<i;s++)this.take(this.ids[s]);return i}findPatch(t,e){let n=(e/j+we)**2,i=-1;for(let u=0;u<si.length;u++){let f=si[u];if(f.c.distanceToSquared(t)>(Math.sqrt(n)+we*5)**2)continue;for(let p=0;p<5;p++)for(let g=f.t+p*L;g<f.t+p*L+5;g++){if(!this.tileLeft[g])continue;let m=Ut[g].c.distanceToSquared(t);if(m<n)n=m,i=g}}if(i<0)return null;let{x:s,y:r,f:a}=Ut[i],l=t.dot(et[a]),o=t.dot(Pt[a]),c=t.dot(jt[a]),h=Math.cos(e/j),d=-1;for(let u=r;u<r+P;u++){let f=Ft[u],p=a*Y+u*x;for(let g=s;g<s+P;g++){if(!this.mask[p+g])continue;let m=Ft[g],v=(l+o*m+c*f)/Math.sqrt(1+m*m+f*f);if(v>h)h=v,d=p+g}}return d===-1?null:be(d)}nearest(t,e=-1,n=-1){if(!this.remaining||e>=0&&!this.left[e]||n>=0&&!this.plotLeft[n])return null;if(e===-1&&n===-1&&this.select(t,2,1))return be(this.ids[0]);let i=e<0?0:e*L*L,s=e<0?ee:i+L*L,r=-2,a=-1,l=n<0?0:n%4*x/4,o=n<0?x:l+x/4,c=n<0?0:Math.ceil(Math.floor(n%12/4)*x/3),h=n<0?x:Math.ceil((Math.floor(n%12/4)+1)*x/3),d=(g)=>{let{x:m,y:v,f:E}=Ut[g],T=t.dot(et[E]),y=t.dot(Pt[E]),A=t.dot(jt[E]);for(let M=Math.max(c,v);M<Math.min(h,v+P);M++){let z=Ft[M],U=E*Y+M*x;for(let I=Math.max(l,m);I<Math.min(o,m+P);I++){let G=U+I;if(!this.mask[G])continue;let it=Ft[I],ct=(T+y*it+A*z)/Math.sqrt(1+it*it+z*z);if(ct>r)r=ct,a=G}}},u=-1,f=-2;for(let g=i;g<s;g++)if(this.tileLeft[g]){let m=Ut[g];if(m.x>=o||m.y>=h||m.x+P<=l||m.y+P<=c)continue;let v=t.dot(m.c);if(v>f)u=g,f=v}if(u<0)return null;d(u);let p=(Math.sqrt(Math.max(0,2-2*r))+we)**2;for(let g=i;g<s;g++){if(g===u||!this.tileLeft[g])continue;let m=Ut[g];if(t.distanceToSquared(m.c)>p||m.x>=o||m.y>=h||m.x+P<=l||m.y+P<=c)continue;let v=r;if(d(g),r>v)p=(Math.sqrt(Math.max(0,2-2*r))+we)**2}return a<0?null:be(a)}validateBits(t){if(!(t instanceof Uint8Array)||t.length!==this.bits.length)return!1;for(let e=0;e<lt.length;e++){let n=lt[e];if(t[pn(n,Ae(n))]&1<<(n&7))return!1}return!0}restore(t){if(!this.validateBits(t))return!1;this.reset(),this.bits.set(t);for(let e=0;e<ee;e++){let{x:n,y:i,f:s}=Ut[e],r=0;for(let a=0;a<Ot;a++){let l=t[e*Ot+a];if(!l)continue;let o=s*Y+(i+(a>>2))*x+n+((a&3)<<3);while(l){let c=31-Math.clz32(l&-l),h=o+c;this.mask[h]=0,this.plotLeft[Ee(h)]--,r++,l&=l-1}}this.left[s]-=r,this.remaining-=r,this.tileLeft[e]-=r}return!0}finish(){let t=this.remaining;this.mask.fill(0),this.bits.fill(255);for(let e=0;e<lt.length;e++){let n=lt[e];this.bits[pn(n,Ae(n))]&=~(1<<(n&7))}return this.tileLeft.fill(0),this.plotLeft.fill(0),this.left.fill(0),this.remaining=0,this.initial++,this.revision++,this.dirty.clear(),this.rects=et.map(()=>({x:0,y:0,x1:x,y1:x})),t}}var Re=6*L,ne=L*Ot,Ce=4194304,Ea=Uint8Array.from({length:256},(t,e)=>{let n=0;while(e)n+=e&1,e>>=1;return n});function ri(t){let e=0;for(let n=0;n<t.length;n++)e+=Ea[t[n]];return e}function Ta(t,e){if(typeof t!=="string"||t.length>ne*1.4)return!1;if(!t.length)return e.fill(0),!0;let n=atob(t),i=0,s=0;while(i<n.length){let r=n.charCodeAt(i++);if(r&128){let a=(r&63)+2;if(s+a>e.length)return!1;e.fill(r&64?255:0,s,s+a),s+=a}else{if(i+r>=n.length||s+r>=e.length)return!1;for(let a=0;a<=r;a++)e[s++]=n.charCodeAt(i++)}}return s===e.length}function ai(t){let e=2166136261;for(let n=0;n<t.length;n++)e=Math.imul(e^t.charCodeAt(n),16777619);return(e>>>0).toString(16)}function oi(t){if(!Array.isArray(t)||t.length!==Re)return null;let e=new Uint8Array(Re*ne);for(let n=0;n<Re;n++)if(!Ta(t[n],e.subarray(ne*n,ne*(n+1))))return null;return e}var W=(t,e)=>Number.isInteger(t)&&t>=0&&t<=e,nt=(t,e,n)=>Number.isFinite(t)&&t>=e&&t<=n,Mt=(t)=>Array.isArray(t)&&t.length===3&&t.every((e)=>nt(e,-1.001,1.001))&&Math.abs(B().fromArray(t).length()-1)<0.00001,Ie=(t)=>B().fromArray(t),li=(t,e)=>Mt(t)&&Mt(e)&&Math.abs(Ie(t).dot(Ie(e)))<0.0001,ci=(t,e)=>t+e;function wa(t,e){if(!e||e.total!==t.surface.total||!W(e.cleaned,e.total)||!li(e.up,e.front)||!nt(e.elapsed,0,1e9)||!nt(e.completedAt,0,e.elapsed)||!nt(e.travel,0,100000000000)||!W(e.credits,2*e.total)||!W(e.sent,e.total)||!W(e.fees,e.sent)||!W(e.trips,e.sent)||!W(e.locker,e.total)||!W(e.tool,7)||!W(e.vehicle,6)||!W(e.view,2)||typeof e.altView!=="boolean"||typeof e.autoFit!=="boolean"||!nt(e.pitch,-1.27,0.88)||!nt(e.lift,0,100)||!nt(e.jet,0,1)||!W(e.claimed,63))return!1;let{total:n,cleaned:i,ranks:s,grade:r}=e;if(r!==Wt(n,i)||le[e.tool]>r||ce[e.vehicle]>r||r===q!==(i===n)||e.completedAt>0!==(r===q))return!1;let a=r===q?0:(i-J(n,r))/(J(n,r+1)-J(n,r));if((e.completedAt||e.elapsed)+0.1<(r+a)*Ue)return!1;if(!Array.isArray(s)||s.length!==Gt||!s.every((p)=>W(p,Vt))||!W(e.load,me(r,s,e.vehicle))||!Array.isArray(e.found)||e.found.length!==72||!e.found.every((p)=>W(p,1)))return!1;let l=s.reduce(ci,0);if(l>fe(n,i,r))return!1;let o=e.sent-e.fees+e.found.reduce(ci,0)*ue+e.claimed.toString(2).replaceAll("0","").length*de;for(let p=0;p<l;p++)o-=pe(n,p);if(o!==e.credits)return!1;if(e.bookmark!==null&&(!Array.isArray(e.bookmark)||e.bookmark.length!==2||!li(...e.bookmark)))return!1;if(e.flight!==null){let p=e.flight;if(!p||!Mt(p.a)||!Mt(p.to)||!Mt(p.look)||!nt(p.start,0,100)||!nt(p.end,0,60)||!nt(p.progress,0,1)||!nt(p.duration,1,36))return!1}if(!Array.isArray(e.relays)||e.relays.length>qt(r)||!e.relays.every(Mt)||!Array.isArray(e.lines)||e.lines.length>Xt(r)||!Array.isArray(e.packets)||e.packets.length>192)return!1;let c=Te.concat(e.relays.map(Ie)),h=[],d=[],u=[];for(let p of e.lines){if(!Array.isArray(p)||p.length!==2||!Mt(p[0])||!Number.isInteger(p[1])||p[1]<-h.length||p[1]>=c.length)return!1;let g=Ie(p[0]),m=p[1],v=m<0?h[~m].n:c[m],E=hn(g,v);if(E<9.999||E>Ne(r,s)+0.001)return!1;h.push({n:g,to:m,len:E}),u.push(0)}let f=e.load+e.locker+e.sent;for(let p of e.packets){if(!Array.isArray(p)||p.length!==3)return!1;let[g,m,v]=p;if(!W(g,h.length-1)||!W(m,n)||!m||!nt(v,0,h[g].len+0.001))return!1;if(u[g]+=m,u[g]>Yt(r,s))return!1;f+=m,d.push({at:g,amount:m,meters:v})}return f===i?{stations:c,lines:h,packets:d}:!1}function Aa(t,e,n){let i=wa(t,e);if(!i)return null;let s=oi(n);if(!s||!t.surface.validateBits(s))return null;let r=0,a=0;for(let l=0;l<6;l++){let o=ri(s.subarray(l*Y/8,(l+1)*Y/8));if(r+=o,o===t.surface.counts[l])a|=1<<l}if(r!==e.cleaned||a!==e.claimed)return null;return{d:e,bits:s,freight:i}}function hi(t,e){try{if(typeof e!=="string"||!e.length||e.length>Ce)return null;let{game:n,version:i,data:s,terrain:r,check:a}=JSON.parse(e);if(n!=="sunskim"||i!==2||a!==ai(JSON.stringify([s,r])))return null;return Aa(t,s,r)}catch{return null}}var Pe=[262751,251656,262344,251570,261001,249254,260149,252953,253858,246617,254101,246245,264064,251815,259899,253216,259649,252168,259372,249389,255202,246695,253122,245163,263345,252744,259404,252019,261735,254313,261609,251948,251981,245050,252789,241767,262785,252310,261996,252518,259664,253302,259300,252834,252063,244649,252131,244634,264162,252386,262166,252660,261897,252602,261491,251885,253730,245486,255639,244788,258817,253815,262791,253850,261347,252665,261087,251308,255466,243320,256896,243268];var Ca=844319574,ui=316,Bt=6*x*x/8,zt=(t)=>t.reduce((e,n)=>e+n,0),F=(t)=>{if(!t)throw Error("Invalid campaign")},di=Uint8Array.from({length:256},(t,e)=>e.toString(2).replaceAll("0","").length),Ia=Uint32Array.from({length:256},(t,e)=>{for(let n=0;n<8;n++)e=e>>>1^(e&1?3988292384:0);return e});function Pa(t){let e=4294967295;for(let n of t)e=Ia[(e^n)&255]^e>>>8;return~e>>>0}async function _n(t){if(F(t.byteLength>=2&&t.byteLength<=Bt+1),t[0]===0)return F(t.byteLength===Bt+1),t.subarray(1);if(F(t[0]===1),typeof DecompressionStream>"u")throw Error("Unsupported compression");let n=new Blob([t.subarray(1)]).stream().pipeThrough(new DecompressionStream("deflate")).getReader(),i=new Uint8Array(Bt),s=0;try{for(;;){let{done:r,value:a}=await n.read();if(r)break;F(s+a.length<=Bt),i.set(a,s),s+=a.length}return F(s===Bt),i}finally{await n.cancel().catch(()=>{})}}function La(t){let e=Pe.slice(),i=x/16,s=Array.from({length:5},(r,a)=>Math.ceil(a*i/4)*16/8);for(let r=0;r<6;r++)for(let a=0;a<x;a++){let l=(r*x+a)*x/8,o=12*r+4*Math.floor(Math.floor(a/16)*3/i);for(let c=0;c<4;c++){let h=0;for(let d=l+s[c];d<l+s[c+1];d++)h+=di[t[d]];e[o+c]-=h}}return F(e.every((r)=>r>=0)),e}async function Da(t,e,n){let i=t.length;F(i>=ui+6&&i<=Bt+32768);let s=(D)=>e.getUint32(D,!0),r=(D)=>e.getFloat64(D,!0);F(s(i-4)===Pa(t.subarray(0,i-4)));let a=s(4),l=s(8),o=s(12),c=r(16),h=r(24),d=s(84),u=s(88),f=s(92),p=s(220),g=s(224),m=s(228),v=s(232),E=s(236),T=s(304),y=s(308),A=s(312);F(a===zt(Pe)&&l<=a&&p===Wt(a,l)&&p===q===(l===a)&&o<=a-J(a,q)&&(!o||l===a)&&c>=0&&c<1e9&&h>=0&&h<=c+1&&le[u]<=p&&ce[f]<=p&&m<=a&&E<64&&T<=qt(p)&&y<=Xt(p)&&A<=4*Sn&&s(240)<=1&&s(300)<=255);let M=Array.from({length:Gt},(D,Z)=>s(244+4*Z)),z=Array.from({length:Mn},(D,Z)=>s(292+4*(Z>>5))>>>(Z&31)&1);F(M.every((D)=>D<=Vt)&&zt(M)<=fe(a,l,p)&&d<=me(p,M,f));let U=v+ue*zt(z)+de*di[E];for(let D=0;D<zt(M);D++)U-=pe(a,D);F(g<=U&&g>=U-v);let I=ui+24*T+56*y,G=0;F(I+16*A+6<=i);for(let D=0;D<A;D++,I+=16){let Z=s(I+4);F(s(I)<y&&Z>0&&Z<=Yt(p,M)&&Number.isFinite(r(I+8))&&r(I+8)>=0),G+=Z}F(v+G+d+o===l);let it=await _n(t.subarray(I,i-4)),ct=La(it);return F(zt(ct)===a-l),{chart:n?.native?bn(await n.native(),it):null,edition:"Windows Unreal",total:a,cleaned:l,grade:p,credits:g,trips:m,elapsed:c,tool:u,vehicle:f,load:d,locker:0,autoFit:!!s(240),ranks:M,found:z,lines:y,relays:T,transit:G,initial:Pe.slice(),left:ct}}async function fi(t,e){F(t.size>=4&&t.size<=Ce);let n=await t.arrayBuffer(),i=new Uint8Array(n),s=new DataView(n);if(s.getUint32(0,!0)===Ca)return Da(i,s,e);let r=new gn,a=hi({surface:r},new TextDecoder("utf-8",{fatal:!0}).decode(i));F(a);let l=e?.map?Fe(r.mask):null;F(r.restore(a.bits));let o=l?Oe(l,Fe(r.mask)):null,{total:c,cleaned:h,grade:d,credits:u,trips:f,elapsed:p,tool:g,vehicle:m,load:v,locker:E,autoFit:T,ranks:y,found:A,lines:M,relays:z,packets:U}=a.d;return{chart:o,edition:"Browser / portable",total:c,cleaned:h,grade:d,credits:u,trips:f,elapsed:p,tool:g,vehicle:m,load:v,locker:E,autoFit:T,ranks:y,found:A,lines:M.length,relays:z.length,transit:zt(U.map((I)=>I[1])),initial:[...r.plots],left:[...r.plotLeft]}}var Ua=typeof DecompressionStream>"u"?void 0:()=>_n(Uint8Array.from(atob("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"),(t)=>t.charCodeAt(0)));self.onmessage=async(t)=>{try{let e=await fi(t.data,{map:!0,native:Ua});self.postMessage({save:e},e.chart?[e.chart.buffer]:[])}catch(e){self.postMessage({error:e.message==="Unsupported compression"?"Use a browser that supports DecompressionStream to read this Windows save.":"This file could not be read. Choose a complete SUNSKIM 2.x save no larger than 4 MiB."})}};})();
