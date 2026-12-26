import {panel} from './core.mjs';
export const seats=panel.map(p=>{
 const idx=p.id-1,t=Math.floor(idx/5),spot=idx%5;
 const x=5+(t%5)*5.4,z=8+Math.floor(t/5)*5.0;
 const angle=(spot*2*Math.PI/5)-0.39;
 return {...p,x:x+1.65*Math.cos(angle),z:z+1.65*Math.sin(angle),t};
});
const styles=['#4bb392','#bd7969','#8b77c4','#d0a654','#68a6d0','#ae78a0','#e69966','#7f9c63'];
const skin=['#c48664','#e5b08d','#8e553f','#f4ccac','#ad694d','#d69c73'];
const hair=['#332829','#241d23','#754936','#312b25','#895132','#403735'];
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
export function mountWorld(canvas,onSelect){
 const ctx=canvas.getContext('2d');
 if(!ctx)return {select(){}};
 const W=1150,H=650,origin=[543,152],sx=17.2,sz=8.0;
 const P=(x,z,y=0)=>[origin[0]+(x-z)*sx,origin[1]+(x+z)*sz-y];
 const ground=(px,py)=>{const a=(px-origin[0])/sx,b=(py-origin[1])/sz;return [(a+b)/2,(b-a)/2];};
 const pos={x:15.5,z:28};
 let target=null,selected=1,stamp=0,painted=false,hotspots=[];
 let focusOnly=false;const keys=new Set();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const poly=(xy,fill,stroke)=>{ctx.beginPath();xy.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.stroke();}};
 const quad=(x0,z0,x1,z1,c,y=0,stroke)=>poly([P(x0,z0,y),P(x1,z0,y),P(x1,z1,y),P(x0,z1,y)],c,stroke);
 const box=(x,z,w,d,h,colors)=>{const a=P(x,z,h),b=P(x+w,z,h),c=P(x+w,z+d,h),e=P(x,z+d,h);
  poly([e,c,P(x+w,z+d),P(x,z+d)],colors[1]);
  poly([b,c,P(x+w,z+d),P(x+w,z)],colors[2]??colors[1]);poly([a,b,c,e],colors[0]);
 };
 function oval(x,y,rx,ry,color){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}
 function sign(x,z,str){const [a,b]=P(x,z,51);ctx.font='700 12px system-ui';const w=ctx.measureText(str).width+20;ctx.fillStyle='#172f2e';ctx.fillRect(a-w/2,b-14,w,23);ctx.fillStyle='#f1e7c6';ctx.textAlign='center';ctx.fillText(str,a,b+2);}
 function person(x,z,id,player=false){
  const [a,b]=P(x,z);const i=id*13+Math.floor(id/4);const hot=!player&&id===selected;
  if(hot||player){oval(a,b,14,6,hot?'#edcc76':'#a2f0d7');oval(a,b,10,4,'#355750');}else oval(a,b,10,4,'#0003');
  const outfit=player?'#ffc064':styles[i%styles.length], tone=player?'#d79a7d':skin[i%skin.length];
  ctx.fillStyle='#263431';ctx.fillRect(a-5,b-8,4,8);ctx.fillRect(a+1,b-8,4,8);
  oval(a,b-12,7,7,outfit);ctx.fillStyle=outfit;ctx.fillRect(a-7,b-16,14,5);
  oval(a,b-23,5.6,6.2,tone);oval(a-1,b-27,5.5,(i%3===0?5:3),hair[i%hair.length]);
  ctx.fillStyle='#372a2a';ctx.fillRect(a+2,b-24,1.2,1.2);
  if(!player)hotspots.push({a,b:b-14,id});
  if(hot||player){ctx.font='700 10px system-ui';ctx.textAlign='center';ctx.fillStyle='#fdf2cf';ctx.fillText(player?'YOU':panel[id-1].name.split(' ')[0],a,b-35);}
 }
 function draw(){
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#133337');g.addColorStop(1,'#264747');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);hotspots=[];
  poly([P(-.9,-.8),P(33.5,-.8),P(33.5,29.8),P(-.9,29.8)],'#172925');
  quad(0,0,33,29,'#aa8e68');
  for(let x=0;x<33;x+=1)for(let z=0;z<29;z+=2)quad(x,z,Math.min(x+.94,33),Math.min(z+1.91,29),['#b19066','#b9996d','#ac8c64','#bf9e71'][(x*17+z*7)%4]);
  for(let i=0;i<6;i++)box(i*5.5,-.5,5.5,.55,74,['#577071','#365451','#234645']);
  for(let i=0;i<5;i++)box(-.52,i*5.8,.57,5.8,74,['#426066','#2c4a4d','#324f51']);
  for(let i=0;i<5;i++){const x=2+i*6;poly([P(x,.1,62),P(x+4.1,.1,62),P(x+4.1,.1,35),P(x,.1,35)],'#96b6a9');poly([P(x+.3,.11,59),P(x+3.8,.11,59),P(x+3.8,.11,38),P(x+.3,.11,38)],i%2?'#d5c592':'#aec7a9');}
  quad(9.4,.9,23.6,5.7,'#536f68');box(10,1.05,13,3.9,9,['#42635e','#254844','#30504b']);box(16.1,2.9,1.4,1.05,26,['#bd9264','#755f4a','#876545']);sign(16.65,2.77,'PITCH STAGE');
  box(.6,1.2,5,1.8,19,['#c6a477','#7e6149','#9a7d56']);box(26.5,1.15,5,1.8,19,['#c6a477','#7e6149','#9a7d56']);
  quad(13.9,25.8,19,29,'#5d7770');sign(16.5,28.9,'ENTRY');
  const objects=[];
  for(let t=0;t<20;t++){const x=5+(t%5)*5.4,z=8+Math.floor(t/5)*5, tone=['#577a72','#68788a','#86687c','#927b59','#5c7a60'][t%5];
   quad(x-2.12,z-1.9,x+2.12,z+1.9,tone);
   objects.push({d:x+z,draw:()=>{const [a,b]=P(x,z,4);oval(a,b+4,18,7,'#243832');oval(a,b,17,8,'#cba475');oval(a-3,b-1,4,2,'#e8ddbe');}});
  }
  for(const q of seats)objects.push({d:q.x+q.z,draw:()=>person(q.x,q.z,q.id)});
  objects.push({d:pos.x+pos.z,draw:()=>person(pos.x,pos.z,101,true)});
  objects.sort((a,b)=>a.d-b.d).forEach(x=>x.draw());
  if(target&&!reduced){const [a,b]=P(...target);oval(a,b,4,2,'#f3d188');}
 }
 function select(id,walk=false){
  const p=seats[id-1];if(!p)return;
  selected=id;painted=false;
  if(walk)target=[clamp(p.x+.6,1,32),clamp(p.z+.9,1,28)];
 }
 const arrows={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',a:'left',d:'right',w:'up',s:'down'};
 canvas.addEventListener('keydown',e=>{const k=arrows[e.key];if(k){e.preventDefault();keys.add(k);target=null;}});
 canvas.addEventListener('keyup',e=>{const k=arrows[e.key];if(k)keys.delete(k);});
 canvas.addEventListener('blur',()=>keys.clear());
 canvas.addEventListener('click',ev=>{
  const r=canvas.getBoundingClientRect(),x=(ev.clientX-r.left)*W/r.width,y=(ev.clientY-r.top)*H/r.height;
  const nearest=[...hotspots].reverse().find(hit=>Math.hypot(hit.a-x,hit.b-y)<14);
  if(nearest){select(nearest.id,true);onSelect(nearest.id);return;}
  const where=ground(x,y);
  if(where[0]>=0&&where[0]<=33&&where[1]>=0&&where[1]<=29){target=where;painted=false;}
 });
 function nudge(dir){
  const dirs={up:[-.9,-.9],down:[.9,.9],left:[-.9,.9],right:[.9,-.9]};
  const d=dirs[dir];if(d){target=[clamp(pos.x+d[0],.5,32.5),clamp(pos.z+d[1],.5,28.7)];painted=false;}
 }
 function frame(t){
  const dt=Math.min((t-stamp)/1000,.05);stamp=t;let dx=0,dz=0;
  if(keys.size){const x=Number(keys.has('right'))-Number(keys.has('left')),z=Number(keys.has('down'))-Number(keys.has('up'));dx=x+z;dz=z-x;}
  else if(target){dx=target[0]-pos.x;dz=target[1]-pos.z;}
  const n=Math.hypot(dx,dz);if(n>.01){const step=target&&reduced?n:Math.min(n,7*dt);pos.x=clamp(pos.x+dx*step/n,.5,32.5);pos.z=clamp(pos.z+dz*step/n,.5,28.7);painted=false;}else if(target){target=null;painted=false;}
  if(!painted){draw();painted=true;}
  requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);return {select,nudge};
}
