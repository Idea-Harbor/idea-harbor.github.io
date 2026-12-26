export const destinations = [
 {name:'Idea Harbor HQ',label:'Call the panel and present a study.',kind:'briefing room'},
 {name:'Market Row Mall',label:'Meet shoppers near the storefronts and food court.',kind:'shopping mall'},
 {name:'Maker Arcade',label:'Find players and discuss games or interactive products.',kind:'arcade'},
 {name:'Town Square Park',label:'Follow the garden paths, find a quiet bench, and interview a neighbor.',kind:'OUTDOOR · GARDEN PATHS'},
 {name:'Fairgrounds',label:'Pitch at an outdoor vendor booth and meet passing visitors.',kind:'vendor fair'},
 {name:'Home',label:'A quiet place to log off and start your next day away from HQ.',kind:'off duty'}
];
export const rooms=destinations.map(x=>x.name);
export const FAIRGROUNDS=4;
export const HOME=5;
export const BUYERS_PER_ROOM=100/HOME;
export const homeBed={x:-3.4,z:-3.75,label:'Bed'};
export const hqStorage = {cabinet:{x:-5.58,z:-4.68,label:'Filing cabinet'},books:{x:-3.48,z:-5.23,label:'Research bookshelf'},desk:{x:6.35,z:-4.48,label:'Your office computer'},researchGuide:{x:3.75,z:3.65,label:'Guide’s reception desk'}};
export const stations = {
 booth:{x:0,z:-4.3,label:'Offer booth'},
 notes:{x:-5.4,z:4.2,label:'Field notes'},
 results:{x:5.4,z:4.2,label:'Results board'}
};
export const seatFor=id=>{
 const n=id-1, i=n%BUYERS_PER_ROOM, t=Math.floor(i/5), a=(i%5)*Math.PI*2/5+.23;
 const x=[-3.8,0,3.8,-2.1,2.1][t], z=[-1.55,-1.55,-1.55,2.2,2.2][t];
 const room=Math.floor(n/BUYERS_PER_ROOM);
 if(room===3){const positions=[[-.55,3.27],[.65,2.32],[1.22,1.25],[-1.42,.2],[2.41,.26],[.2,-2.23],[-2.7,-.86],[3.33,2.33],[2.8,-2.52],[-3.33,2.2],[-4.15,1.33],[3.8,-1.9],[.97,3.8],[-2.48,-2.28],[4.45,.71],[-1.1,1.41],[2.1,3.51],[-3.48,-.01],[3.94,3.37],[1.1,-3.66]];
 return {id,room,x:positions[i][0],z:positions[i][1]};}
 return {id,room,x:x+Math.cos(a)*.99,z:z+Math.sin(a)*.99};
};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
export function projector(yaw,zoom){
 const sin=Math.sin(yaw),cos=Math.cos(yaw);
 return (x,y,z)=>{
  const rx=x*cos-z*sin,rz=x*sin+z*cos;
  const d=22+rz*.77-y*.65,k=22/d;
  return [575+rx*72*zoom*k,320+(rz*.57-y*.88)*72*zoom*k,d];
 };
}
export function mountShowroom(canvas,{onBuyer,onStation,onRoom}){
 const ctx=canvas.getContext('2d');if(!ctx)return null;
 let room=0,yaw=-.42,zoom=1,selected=0,roster=[],headline='',seated=false,playerName='You',playerColor='#e4ac54',hot=[],target=null,raf=0,last=0,held=new Set(),drag=null;
 const pos={x:0,z:5};
 const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const clothing=['#46736e','#986e9b','#ba6a57','#c28d50','#567a9d','#c18b8a','#768565','#73545b'];
 const complexions=['#a96448','#e9b293','#7d4b39','#f1c8a8','#a97150','#d69f78'];
 const themes=[['#ede5d6','#b7a285','#587a76'],['#edd6b8','#bf9a8e','#946061'],['#d0c3c7','#86849e','#704b90'],['#ced1a8','#a9ba85','#6b8563'],['#e3ceaa','#af9376','#ba876a'],['#e6c7b6','#b7899e','#ad9bc6']];
 const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'};
 function paint(){
  const P=projector(yaw,zoom), surfaces=[], labels=[];hot=[];
  const area=(xy,c)=>{ctx.beginPath();xy.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();};
  const flat=(x,z,w,d,c,y=0)=>area([P(x,y,z),P(x+w,y,z),P(x+w,y,z+d),P(x,y,z+d)],c);
  const surface=(vertices,c)=>{const p=vertices.map(v=>P(...v));surfaces.push({p,c,d:p.reduce((a,v)=>a+v[2],0)/p.length});};
  function box(x,y,z,w,h,d,col){
   const p=[[x,y,z],[x+w,y,z],[x+w,y,z+d],[x,y,z+d]], q=p.map(([x,y,z])=>[x,y+h,z]);
   const px=P(x+w/2,y,z+d/2);
   for(let i=0;i<4;i++){const j=(i+1)%4, e=P((p[i][0]+p[j][0])/2,y,(p[i][2]+p[j][2])/2);if(e[2]<px[2]+.001)surface([p[i],p[j],q[j],q[i]],col[i%2+1]);}
   surface(q,col[0]);
  }
  function worldProps(){
   if(room===0){
    box(-4.9,0,-4.72,2.5,1.3,.72,['#d6b181','#927257','#ad896c']);
    for(let i=0;i<5;i++)box(-4.8+i*.43,1.31,-4.49,.2,.29,.28,['#a4b6a4','#527268','#728f79']);
    box(2.45,0,-4.72,2.5,.96,.64,['#93ae9f','#526f62','#3d635b']);
    labels.push({p:P(-3.6,2.01,-4.33),text:'Briefing desk',c:'#233d36',bg:'#f7edce'});
    const office=hqStorage.desk,reception=hqStorage.researchGuide;
    box(office.x-.8,0,office.z-.32,1.56,.83,.74,['#d6b181','#927257','#ad896c']);box(office.x-.45,.83,office.z-.33,.9,.55,.14,['#806b9f','#655176','#745e8d']);
    hot.push({p:P(office.x,1.04,office.z),kind:'desk',r:56});labels.push({p:P(office.x,1.63,office.z),text:'Your office',c:'#382952',bg:'#f9eddc'});
    box(reception.x-.95,0,reception.z-.35,1.9,.85,.82,['#bc99cd','#866993','#9c78a6']);
   }else if(room===HOME){
    const {x,z}=homeBed;box(x-.85,0,z-.9,1.7,.36,2.2,['#bb8a6f','#905b53','#ab7663']);box(x-.8,.38,z-.85,1.6,.21,2.1,['#bba9cd','#9079a5','#a38ab8']);box(x-.57,.6,z-.8,1.1,.11,.43,['#fff0db','#ccbaa9','#ddccb8']);hot.push({p:P(x,.5,z),kind:'bed',r:68});labels.push({p:P(x,1.1,z),text:'Rest until morning',c:'#3b293b',bg:'#fff1e5'});
   }else if(room===1){
    for(const [x,t,colors] of [[-4.9,'RECORDS',['#eaa970','#9f614e','#bd7757']],[2.2,'BOOKSHOP',['#adb583','#647759','#7f9061']]]){
     box(x,0,-5.34,2.6,1.78,.56,colors);
     box(x+.20,.55,-4.76,2.2,.67,.09,['#e3dbc0','#526a63','#6b8477']);
     box(x-.12,1.71,-4.9,2.84,.15,.7,['#efc092','#744b4a','#9d6659']);
     labels.push({p:P(x+1.28,2.12,-4.55),text:t,c:'#3e2d26',bg:'#f8dda5'});
    }
    for(let i=0;i<3;i++){
      box(-5.9,0,-1.7+i*1.2,.56,.36,.89,['#dfb18a','#9c6a62','#a97d72']);
      box(5.46,0,-1.7+i*1.2,.56,.36,.89,['#dfb18a','#9c6a62','#a97d72']);
    }
   }else if(room===2){
    for(const x of [-5.1,-4.28,3.52,4.34]){
     box(x,0,-4.99,.65,1.48,.58,['#947bab','#563766','#755385']);
     box(x+.06,.88,-4.38,.53,.38,.08,['#eacb85','#4a747a','#619a91']);
     box(x-.025,.68,-4.35,.7,.13,.24,['#bc827b','#6b4b66','#785c71']);
    }
    labels.push({p:P(-4.3,1.98,-4.16),text:'GAME DEMOS',c:'#efe8fb',bg:'#4c3756'});
    labels.push({p:P(4.36,1.98,-4.16),text:'PLAYER LOUNGE',c:'#efe8fb',bg:'#4c3756'});
   }else{
    const wood=['#c99a6b','#87634e','#ac7e5e'];
    for(const [x,z] of [[-4.55,-4.6],[3.75,-4.6],[-6.25,2.1],[5.9,2.1]]){
     box(x,0,z,.28,.82,.26,wood);
     box(x-.51,.77,z-.52,1.3,.85,1.26,['#9ab477','#557960','#729365']);
     box(x-.31,1.57,z-.32,.88,.3,.88,['#abc88a','#729665','#87ac70']);
    }
    box(3.36,0,-4.12,1.72,.48,.49,wood);
    box(-4.85,0,-4.12,1.72,.48,.49,wood);
    labels.push({p:P(3.9,1.95,-4),text:'PARK PATH',c:'#153829',bg:'#f1e6c5'});
   }
  }
  function bubble(point,label,c,bg){const [x,y]=point;ctx.font='700 15px system-ui';const w=ctx.measureText(label).width+22;ctx.beginPath();ctx.roundRect(x-w/2,y-19,w,27,7);ctx.fillStyle=bg;ctx.fill();ctx.textAlign='center';ctx.fillStyle=c;ctx.fillText(label,x,y);}
  const [base,middle,accent]=themes[room];
  const grd=ctx.createLinearGradient(0,0,0,650);grd.addColorStop(0,'#152f32');grd.addColorStop(1,'#36524c');ctx.fillStyle=grd;ctx.fillRect(0,0,1150,650);
  flat(-7,-5.75,14,12,'#213631',-.19);flat(-6.85,-5.6,13.7,11.55,middle,-.04);
  for(let x=-6.7;x<6.65;x+=.55)flat(x,-5.45,.529,11.22,Math.round(x*100)%3===0?middle:base);
  flat(-2.3,3.7,4.6,1.97,accent,.018);
  if(room===1){for(let j=-5;j<6;j++)for(let i=-6;i<7;i++)flat(i+.02,j+.02,.955,.955,(i+j)%2===0?'#ebd8bd':'#e0b9a3',.008);}
  if(room===2){for(let j=-4;j<5;j+=2)flat(-6.38,j,12.7,.035,'#bba5bf',.012);}
  if(room===3){flat(-1.02,-5.3,2.04,10.95,'#efe1b7',.01);flat(-6.6,-.58,13.2,1.1,'#efe1b7',.011);}
  worldProps();

  for(const z of [-4.26,-.1,4.48])for(const x of [-6.5,6.1]){
   box(x,0,z,.39,.43,.39,['#d0a686','#a57b65','#b98b6d']);
   box(x-.095,.44,z-.095,.58,.52,.58,['#91ad79','#42695e','#5d8767']);
  }
  for(const [x,z] of [[-3.8,-1.55],[0,-1.55],[3.8,-1.55],[-2.1,2.2],[2.1,2.2]]){
   flat(x-1.34,z-1.2,2.68,2.4,accent,.022);
   box(x-.12,0,z-.12,.24,.54,.24,['#815d43','#5d4135','#71523b']);
   box(x-.55,.53,z-.55,1.1,.12,1.1,['#e2bd8e','#b08162','#c69570']);
   box(x-.12,.655,z-.1,.21,.06,.16,['#f6e8d1','#b8ad98','#d4c8ae']);
  }
  for(const [kind,{x,z,label}] of Object.entries(stations)){
   const col=kind==='booth'?['#e2ba86','#ab7456','#c6936d']:['#97b1a1','#506d65','#6d9185'];
   box(x-1,0,z-.43,2,.75,.86,col);box(x-.84,.75,z-.23,1.68,.62,.13,['#f7e9cb','#4f655e','#294943']);
   const p=P(x,1.62,z);labels.push({p,text:kind==='booth'&&headline?(room===0?headline:'Pitch here'):label,c:'#123333',bg:'#fff0cb'});
   hot.push({p,kind,r:39});
  }
  function person(x,z,id,isPlayer=false){
   const n=id*57+Math.floor(id/4), shirt=isPlayer?playerColor:clothing[n%clothing.length], skin=complexions[n%complexions.length];
   const active=isPlayer||selected===id;
   flat(x-.25,z-.23,.5,.46,active?'#fff0b5':'#8f7e68',.024);
   const body=[shirt,shirt+'e5',shirt];
   box(x-.13,.02,z-.09,.105,.28,.18,['#32403b','#243531','#2f4238']);
   box(x+.025,.02,z-.09,.105,.28,.18,['#32403b','#243531','#2f4238']);
   box(x-.19,.29,z-.12,.38,.32,.24,body);
   box(x-.115,.61,z-.103,.23,.23,.206,[skin,skin+'f3',skin]);
   box(x-.125,.81,z-.112,.25,.085,.224,['#4b362c','#342923','#433128']);
   const p=P(x,.55,z);if(!isPlayer)hot.push({p,id,r:18,depth:p[2]});
   if(active)labels.push({p:P(x,1.12,z),text:isPlayer?playerName:(roster[id-1]?.name??'Buyer '+id),c:'#fff5da',bg:'#173a36'});
  }
  if(room===0){const {x,z}=hqStorage.researchGuide;labels.push({p:P(x,1.6,z),text:'Guide · research assistant',c:'#382952',bg:'#f9eddc'});hot.push({p:P(x,.9,z),kind:'researchGuide',r:50});}
  for(let i=1;seated&&room!==HOME&&i<=BUYERS_PER_ROOM;i++){const id=room*BUYERS_PER_ROOM+i, p=seatFor(id);person(p.x,p.z,id);}
  person(pos.x,pos.z,101,true);
  surfaces.sort((a,b)=>b.d-a.d).forEach(o=>area(o.p,o.c));
  labels.forEach(o=>bubble(o.p,o.text,o.c,o.bg));
 }
 function frame(t){
  const dt=last?Math.min(.05,(t-last)/1000):.016;last=t;
  if(held.size){
   const dx=Number(held.has('right'))-Number(held.has('left')),dz=Number(held.has('down'))-Number(held.has('up'));
   if(dx||dz)moveScreen(dx,dz,dt*4.1);
  }else if(target){
   const dist=Math.hypot(target.x-pos.x,target.z-pos.z);
   if(dist<.045||reduced){pos.x=target.x;pos.z=target.z;target=null;}
   else {const ratio=Math.min(1,dt*6/dist);pos.x=lerp(pos.x,target.x,ratio);pos.z=lerp(pos.z,target.z,ratio);}
  }
  paint();raf=(target||held.size)?requestAnimationFrame(frame):0;if(!raf)last=0;
 }
 function draw(){if(!raf)raf=requestAnimationFrame(frame);}
 function moveScreen(dx,dz,step){
  const co=Math.cos(yaw),si=Math.sin(yaw),n=Math.hypot(dx,dz)||1;
  pos.x=clamp(pos.x+(dx*co+dz*si)*step/n,-6.1,6.1);pos.z=clamp(pos.z+(-dx*si+dz*co)*step/n,-5,5.5);
 }
 function enter(next){next=Number(next);if(!Number.isInteger(next)||next<0||next>=rooms.length)return;if(next!==room){room=next;pos.x=0;pos.z=5;target=null;}onRoom(room);draw();}
 function select(id,walk=true){if(!Number.isInteger(id)||id<1||id>100)return;const p=seatFor(id);enter(p.room);selected=id;if(walk)target={x:p.x,z:clamp(p.z+.49,-5,5.5)};draw();}
 function visit(kind){const p=(room===HOME&&kind==='bed'?homeBed:null)??(room===0?hqStorage[kind]:null)??stations[kind];if(!p)return;target={x:p.x,z:p.z+(kind==='booth'?1:-.8)};onStation(kind);draw();}
 function rotate(d){yaw+=d;draw();}
 function scale(d){zoom=clamp(zoom+d,.65,1.55);draw();}
 function reset(){yaw=-.42;zoom=1;draw();}
 canvas.addEventListener('keydown',e=>{const k=keys[e.key];if(k){e.preventDefault();target=null;held.add(k);draw();}});
 canvas.addEventListener('keyup',e=>{if(keys[e.key])held.delete(keys[e.key]);});
 canvas.addEventListener('blur',()=>held.clear());
 canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={x:e.clientX,y:e.clientY,yaw,moved:false};canvas.setPointerCapture?.(e.pointerId);});
 canvas.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x;if(Math.abs(dx)>7||drag.moved){drag.moved=true;yaw=drag.yaw+dx*.008;draw();}});
 canvas.addEventListener('pointercancel',()=>{drag=null;});
 canvas.addEventListener('pointerup',e=>{
  if(!drag)return;const moved=drag.moved;drag=null;if(moved)return;
  const r=canvas.getBoundingClientRect(), px=(e.clientX-r.left)*1150/r.width,py=(e.clientY-r.top)*650/r.height;
  const hits=hot.map(h=>({...h,dist:Math.hypot(h.p[0]-px,h.p[1]-py)})).filter(h=>h.dist<h.r).sort((a,b)=>a.dist-b.dist);
  if(hits[0]?.id){select(hits[0].id);onBuyer(hits[0].id);return;}
  if(hits[0]?.kind){visit(hits[0].kind);return;}
  // Invert the ground-plane projection, keeping clicks on the walkable floor.
  const X=(px-575)/(72*zoom),Y=(py-320)/(72*zoom);
  const rz=(22*Y)/(.57*22-.77*Y),rx=X*(22+.77*rz)/22;
  const x=rx*Math.cos(yaw)+rz*Math.sin(yaw),z=-rx*Math.sin(yaw)+rz*Math.cos(yaw);
  if(Math.abs(x)<6.45&&z>-5.25&&z<5.68){target={x:clamp(x,-6.1,6.1),z:clamp(z,-5,5.5)};draw();}
 });
 canvas.addEventListener('wheel',e=>{if(document.activeElement===canvas){e.preventDefault();scale(e.deltaY>0?-.07:.07);}},{passive:false});
 draw();return {select,visit,enter,rotate,scale,reset,setAvatar(name,color){playerName=name;playerColor=color;draw();},nudge(dir){const dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};if(dirs[dir]){target=null;moveScreen(...dirs[dir],.58);draw();}},update(people,label,isSeated=true){roster=people;seated=isSeated;headline=[...label].length>30?[...label].slice(0,29).join('')+'…':label;draw();}};
}
