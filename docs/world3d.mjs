// Original, dependency-free WebGL diorama. No assets or code from the reference.
import {rooms,seatFor,stations,hqStorage,homeBed,HOME,FAIRGROUNDS,BUYERS_PER_ROOM} from './showroom.mjs';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const unit=a=>{const d=Math.hypot(...a)||1;return a.map(x=>x/d)};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export function cameraFrame(yaw,elevation,d,aspect){
 const aim=[0,.18,0],eye=[Math.sin(yaw)*Math.cos(elevation)*d,Math.sin(elevation)*d+.18,Math.cos(yaw)*Math.cos(elevation)*d];
 const f=unit(sub(aim,eye)),r=unit(cross(f,[0,1,0])),u=cross(r,f),t=Math.tan(.43/2);
 const view=[r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-dot(r,eye),-dot(u,eye),dot(f,eye),1];
 const n=.1, far=130;
 const proj=[1/(t*aspect),0,0,0,0,1/t,0,0,0,0,(far+n)/(n-far),-1,0,0,2*far*n/(n-far),0];
 const matrix=new Float32Array(16);
 for(let j=0;j<4;j++)for(let i=0;i<4;i++)for(let k=0;k<4;k++)matrix[j*4+i]+=proj[k*4+i]*view[j*4+k];
 return {matrix,eye,ray(x,y){return unit(f.map((v,i)=>v+x*t*aspect*r[i]+y*t*u[i]));},right:r,forward:f};
}
const rgb=h=>[1,3,5].map(i=>{const q=parseInt(h.slice(i,i+2),16)/255;return q<=.04045?q/12.92:((q+.055)/1.055)**2.4;});
const shade=['#ad7869','#9c81b4','#578b80','#d9ab74','#7196b4','#927d9c','#d48f83','#809572'];
const skin=['#b67759','#e2aa84','#875341','#f2caab','#986346','#cc8c6b'];
const hair=['#4a352d','#322630','#71442d','#905a38'];
const themes=[
 {floor:'#e0bd96',trim:'#837cad',rug:'#aca3ce',wall:'#f0e1c4',accent:'#a8a0ce',plant:'#8e82b6'},
 {floor:'#e7c7a8',trim:'#b47e85',rug:'#c68686',wall:'#f3e1ce',accent:'#ba7983',plant:'#949775'},
 {floor:'#c3b4d4',trim:'#75638f',rug:'#8375ad',wall:'#e8dce9',accent:'#9597ca',plant:'#8c7ea5'},
 {floor:'#b1a5cc',trim:'#a190b5',rug:'#d7cabc',wall:'#eee2c4',accent:'#a290b3',plant:'#8173ae'},
 {floor:'#c4bb97',trim:'#9a735d',rug:'#d8bc93',wall:'#f2deaf',accent:'#bd6e63',plant:'#86a187'},
 {floor:'#e8cbb6',trim:'#a98da9',rug:'#cab9d8',wall:'#f7e2d8',accent:'#9b89b8',plant:'#9a83a7'}
];
const sphere=(lat=10,lon=16)=>{
 const v=[];
 const point=(i,j)=>{const a=Math.PI*i/lat,b=2*Math.PI*j/lon;return [Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)]};
 for(let i=0;i<lat;i++)for(let j=0;j<lon;j++){
  for(const p of [point(i,j),point(i+1,j),point(i+1,j+1),point(i,j),point(i+1,j+1),point(i,j+1)])v.push(...p,...p);
 }
 return v;
};
const cube=()=>{
 const v=[];
 for(const [axis,sign] of [[0,-1],[0,1],[1,-1],[1,1],[2,-1],[2,1]]){
  const a=(axis+1)%3,b=(axis+2)%3;const n=[0,0,0];n[axis]=sign;
  for(const [u,w] of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,-.5],[.5,.5],[-.5,.5]]){const p=[0,0,0];p[axis]=sign*.5;p[a]=u;p[b]=w;v.push(...p,...n);}
 }return v;
};
const vert=`
attribute vec3 a;attribute vec3 normal;
uniform mat4 vp;uniform vec3 shift;uniform vec3 dims;
varying vec3 n;varying vec3 position;
void main(){position=a*dims+shift;n=normalize(normal/max(dims,vec3(.0001)));gl_Position=vp*vec4(position,1.);}
`;
const frag=`
precision mediump float;
uniform vec3 base;uniform float alpha;uniform float shadow;
varying vec3 n;varying vec3 position;
void main(){float key=max(0.,dot(normalize(n),normalize(vec3(-.45,.88,.58))));float fill=max(0.,dot(normalize(n),normalize(vec3(.72,.36,-.65))));
 vec3 c=base*(.56+.48*key+.14*fill)+vec3(.023,.013,.031);
 if(shadow>.5)c=vec3(.21,.15,.26);
 gl_FragColor=vec4(pow(max(vec3(0.),c),vec3(.4545)),alpha);}
`;
export function mount3D(canvas,control){
 if(typeof window==='undefined')return null;
 let gl;try{gl=canvas.getContext('webgl',{alpha:false,antialias:true,powerPreference:'low-power'});}catch{return null;}
 if(!gl)return null;
 const shader=(kind,text)=>{const s=gl.createShader(kind);gl.shaderSource(s,text);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
 let program;
 try{program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vert));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,frag));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;}catch{return null;}
 const attr=Object.fromEntries(['a','normal'].map(k=>[k,gl.getAttribLocation(program,k)]));
 const uniforms=Object.fromEntries(['vp','shift','dims','base','alpha','shadow'].map(k=>[k,gl.getUniformLocation(program,k)]));
 const geometry=data=>{const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);return {buffer,count:data.length/6};};
 const shapes={box:geometry(cube()),ball:geometry(sphere())};
 let place=0,who=0,archiveOpen='',pendingStation='',seatedAtDesk=false,roster=[],offer='',visible=false,avatar={name:'You',color:'#e4ac54'},yaw=.79,height=.65,dist=34,cam,target=null,frame=0,last=0,started=false,drag=null;
 let person={x:0,z:4.6}, fairTime=0, stops=[], arrivalStart=0;
 const held=new Set(),objects=[],shadows=[],goals=[];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const keys={ArrowUp:[0,1],ArrowDown:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,1],s:[0,-1],a:[-1,0],d:[1,0]};
 const renderables=(shape,x,y,z,sx,sy,sz,color)=>objects.push({shape,p:[x,y,z],s:[sx,sy,sz],c:rgb(color)});
 const box=(...a)=>renderables('box',...a),ball=(...a)=>renderables('ball',...a);
 function foot(x,z,w,d,y=.025){shadows.push({shape:'ball',p:[x,y,z],s:[w,.006,d],c:[.1,.1,.1]});}
 function plank(x,z,w,d,cl,y=.015){box(x,y,z,w,.025,d,cl);}
 function plant(x,z,size=1,color=themes[place].plant){
  foot(x+.4,z-.25,.85*size,.58*size,.04);
  box(x,.27*size,z,.42*size,.54*size,.43*size,'#ac805f');
  box(x,.75*size,z,.12*size,.85*size,.13*size,'#9a7050');
  for(const [dx,h,dz,r] of [[0,1.5,0,.57],[.42,1.18,.03,.43],[-.41,1.11,.02,.45],[0,1.07,.39,.42]]){
   ball(x+dx*size,h*size,z+dz*size,r*size,r*1.11*size,r*size,color);
  }
 }
 function seat(x,z,yaw,cl){
  const edge=(a,b)=>[x+a*Math.cos(yaw)-b*Math.sin(yaw),z+a*Math.sin(yaw)+b*Math.cos(yaw)];
  const [bx,bz]=edge(0,-.33);
  box(x,.29,z,.64,.13,.58,cl);box(bx,.51,bz,.65,.45,.14,cl);
  box(x,.12,z,.27,.25,.27,'#92755f');
 }
 function sofa(x,z,cl){
  foot(x,z-.2,1.55,.55);box(x,.31,z,2.6,.54,.95,cl);
  box(x,.71,z-.42,2.45,.59,.22,cl);
  for(const side of [-1,1]){
   box(x+side*1.22,.6,z,.24,.39,.99,cl);
   box(x+side*.53,.61,z+.06,.98,.12,.73,cl);
   box(x+side*.57,.82,z-.29,.66,.39,.15,side<0?'#e6bc9b':'#e4dfd1');
  }
 }
 function shelves(x,z,c){
  box(x,.93,z,1.9,1.86,.27,c);
  for(const y of [.38,.80,1.23,1.66]){
   box(x,y,z+.2,1.87,.07,.4,'#c8a384');
   for(let j=0;j<5;j++)box(x-.66+j*.26,y+.14,z+.23,.12+(j%2)*.027,.19+(j%3)*.05,.15,['#a38399','#c7af91','#82917b','#ad7b75','#e2cfb2'][(j+place)%5]);
  }
 }
 function roomGeometry(){
  const t=themes[place], indoors=place<3||place===HOME;
  foot(.55,-.31,7.9,6.1,-.52);
  box(0,-.34,0,14.35,.31,12.35,'#d7c1a7');
  box(0,-.16,0,14.46,.22,12.47,t.trim);
  box(0,-.035,0,14.2,.12,12.22,t.floor);
  if(indoors){
   for(let i=0;i<25;i++)for(let j=0;j<6;j++){
    const x=-6.92+i*.55,z=-5.0+j*2+(i%2)*.21;
    plank(x,z,.535,1.94,[t.floor,'#ecd0ac','#d8b38d'][place===2?0:(i*7+j)%3],.033);
   }
   box(0,1.49,-5.77,13.95,2.87,.23,t.wall);
   box(-6.84,1.49,-1.59,.22,2.87,8.31,t.wall);
   box(0,.13,-5.51,13.6,.23,.14,'#ffedcf');
   box(0,2.95,-5.77,14,.10,.31,'#f8efdc');
   box(-6.84,2.95,-1.59,.31,.1,8.34,'#f8efdc');
   for(const x of [-5,-1.55,2.2,5.12]){
    box(x,1.99,-5.63,1.7,1.07,.10,'#cab399');
    box(x,1.99,-5.55,1.52,.91,.08,place===2?'#bcb2d9':'#b9c2d2');
    box(x,1.99,-5.48,.07,.95,.055,'#f7ead2');box(x,1.99,-5.48,1.52,.065,.055,'#f7ead2');
    box(x,1.48,-5.49,1.78,.11,.29,'#ddbd97');
   }
  }else{
   if(place===3){
    for(let j=-5;j<=5;j++)plank(.17,j,1.8,.965,(j%3===0?'#e9dfc5':'#f1e8ce'),.035);
    for(let x=-5;x<=4;x++)plank(x,.26,.964,1.36,(x%3===0?'#e6dcbe':'#f3e9d0'),.039);
   }else{
    for(let j=-5;j<=5;j++)plank(0,j,2.2,.95,'#ecdbbf',.035);
    for(let x=-6;x<=6;x++)plank(x,0,.95,1.65,'#ecd7ac',.039);
   }
  }
  if(place===HOME){
   const {x,z}=homeBed;
   plank(x,z+.65,4.1,3.8,'#d2b5d6',.043);
   box(x,.27,z,1.83,.4,2.83,'#b88a73');box(x,.55,z,1.68,.22,2.65,'#f6e9df');
   box(x,.69,z+.38,1.70,.10,1.90,'#a490c0');box(x,.72,z-.72,1.34,.13,.57,'#fcf0df');
   box(x,.79,z-1.30,1.91,1.32,.15,'#bc979d');
   box(x+1.47,.39,z-.72,.62,.76,.6,'#b98e74');ball(x+1.47,1.04,z-.72,.24,.24,.24,'#efc690');
   sofa(4,-2.35,'#c196ab');shelves(4.65,-5.28,'#bd9a87');plant(5.9,3.52,1.23);
   goals.push({x,z,kind:'bed',r:.94,y:.55});return;
  }
  const desks=[[-3.8,-1.55],[0,-1.55],[3.8,-1.55],[-2.1,2.2]];
  for(const [x,z] of (place===3?[]:desks)){
   plank(x,z,2.86,2.6,t.rug,.042);foot(x,z,.66,.54,.06);
   box(x,.28,z,.23,.52,.23,'#ad8465');
   ball(x,.57,z,.62,.10,.59,'#d8b88e');
   box(x-.15,.681,z,.29,.035,.23,'#f9eecf');ball(x+.24,.67,z+.15,.085,.08,.085,'#d2a28a');
   if(!visible){seat(x-.87,z,1.5,t.accent);seat(x+.87,z,1.5,t.accent);}
  }
  for(const [k,st] of Object.entries(stations)){
   const {x,z}=st,c=k==='booth'?'#c49576':t.accent;
   if(place===3)continue;
   if(k==='booth'&&place!==0&&place!==FAIRGROUNDS)continue;
   if(k==='booth'&&place===FAIRGROUNDS){
    for(const xx of [x-1.65,x+1.65])for(const zz of [z-.7,z+.75])box(xx,1.29,zz,.11,2.58,.11,'#b48068');
    for(let i=0;i<11;i++)box(x-1.57+i*.314,2.64,z,.315,.17,1.85,i%2?'#f5e1b2':'#c97164');
    for(let i=0;i<11;i++)box(x-1.57+i*.314,2.49,z+.91,.316,.21,.11,i%2?'#f5e1b2':'#c97164');
    for(const x1 of [-4.9,4.9]){
     box(x1,.5,-4.60,1.55,.95,.65,'#b58b68');
     for(const sx of [-.7,.7])box(x1+sx,1.24,-4.67,.08,2.4,.08,'#947860');
     for(let j=0;j<5;j++)box(x1-.69+j*.345,2.40,-4.63,.35,.14,1.17,j%2?'#f3e6be':'#8b93b4');
    }
    for(let j=0;j<13;j++){const xx=-6+j;ball(xx,2.25+Math.abs(xx)*.055,-5.2,.084,.096,.084,j%2?'#f3db9f':'#f0c791');}
   }
   foot(x,z,1.07,.5,.06);
   box(x,.46,z,2.15,.86,.82,c);box(x,.91,z,2.27,.115,.96,'#f1d8ab');
   box(x,1.26,z-.18,1.67,.62,.14,'#f9e8ca');
   box(x,1.23,z-.085,1.37,.42,.07,k==='booth'?t.rug:'#ded6ee');
   for(let j=0;j<3;j++)box(x-.4+j*.4,1.23,z-.04,.31,.043,.031,'#f9ead7');
   goals.push({x,z,kind:k,r:1.15});
  }
  if(place===0){
   // Side annex: office is behind the public reception and outside the panel tables.
   box(7.42,-.25,-2.65,3.20,.31,6.6,'#ac8db1');box(7.42,-.04,-2.65,3.20,.14,6.55,'#e3bfaa');
   for(let i=0;i<6;i++)for(let j=0;j<3;j++)plank(5.99+i*.53,-4.72+j*2,.50,1.98,['#e7c2a5','#dec0ad','#ead0b1'][(i+j)%3],.045);
   box(7.45,1.46,-5.77,3.22,2.84,.22,'#ecdace');box(8.96,1.46,-2.62,.22,2.84,6.35,'#ead7cb');
   box(7.94,.6,-.75,1.78,1.22,.16,'#b998bd');box(7.98,1.28,-.75,1.81,.11,.22,'#dbbfd3');
   plank(6.45,-3.35,3.7,3.42,'#c6a9c9',.049);shelves(7.84,-5.36,'#ad849d');
   // Front entrance and reception on the opposite side of the work area.
   plank(-.35,4.63,2.57,1.71,'#d3a8b2',.045);box(-1.73,.32,5.5,.12,.59,.15,'#b79278');box(1.02,.32,5.5,.12,.59,.15,'#b79278');
   const reception=hqStorage.researchGuide;plank(reception.x,reception.z,2.94,2.46,'#bdadd3',.053);
   box(reception.x,.41,reception.z+.35,2.52,.8,.85,'#a481b6');box(reception.x,.86,reception.z+.36,2.68,.13,.94,'#e0c0d8');
   box(reception.x,.49,reception.z+.79,1.84,.3,.055,'#b997c6');box(reception.x+.67,1.11,reception.z+.39,.42,.29,.14,'#634e82');
   for(let j=0;j<3;j++)box(reception.x-.66+j*.1,.97,reception.z+.32,.07,.065,.24,['#f0dec3','#d5b3d2','#c2afa2'][j]);
   seat(reception.x,reception.z-.38,0,'#a185bb');
   const cab=hqStorage.cabinet, lib=hqStorage.books;
   foot(cab.x,cab.z,.7,.5,.07);box(cab.x,.74,cab.z,1.14,1.39,.68,'#a89ab2');
   box(cab.x,1.46,cab.z,1.25,.105,.76,'#d8c5d6');
   for(let i=0;i<3;i++){const y=.38+i*.37,z=cab.z+.35+(archiveOpen==='cabinet'&&i===2?.36:0);
    box(cab.x,y,z,1.03,.31,.14,'#c5acbf');box(cab.x,y,z+.085,.29,.04,.062,'#e0bb7c');
   }
   if(archiveOpen==='cabinet'){box(cab.x,1.01,cab.z+.61,.98,.06,.42,'#d4b5c8');box(cab.x,1.08,cab.z+.54,.6,.09,.32,'#edd6aa');}
   goals.push({x:cab.x,z:cab.z,kind:'cabinet',r:.82,y:.93});
   shelves(lib.x,lib.z,'#bc9371');if(archiveOpen==='books')box(lib.x,1.29,lib.z+.53,.38,.49,.116,'#bd819a');
   goals.push({x:lib.x,z:lib.z,kind:'books',r:.8,y:1.12});
   const d=hqStorage.desk;
   foot(d.x,d.z,1.24,.58,.07);
   box(d.x,.81,d.z,2.2,.13,.96,'#bc8c67');
   for(const x of [d.x-.92,d.x+.92])for(const z of [d.z-.34,d.z+.34])box(x,.4,z,.11,.79,.12,'#aa7f65');
   box(d.x,1.03,d.z-.28,.12,.39,.14,'#93839e');
   box(d.x,1.38,d.z-.28,1.05,.67,.13,'#655470');
   box(d.x,1.385,d.z-.195,.9,.52,.041,seatedAtDesk?'#dbd0ec':'#8f85af');
   for(let j=0;j<3;j++)box(d.x-.19,1.52-j*.115,d.z-.163,.39+j*.1,.028,.031,'#f1e9f4');
   box(d.x,.92,d.z+.16,.58,.037,.23,'#dbccc9');
   seat(d.x,d.z+.91,Math.PI,'#a29ac2');
   goals.push({x:d.x,z:d.z,kind:'desk',r:.86,y:1.28});
   sofa(5.04,-2.35,'#aaa0c6');plant(6.18,-4.86,1.18);plant(-6.18,4.93,1.2);}
  if(place===1){shelves(-4.3,-5.37,'#bd8a76');shelves(4.83,-5.37,'#b29374');sofa(-4.46,2.85,'#b58d9c');plant(6.35,2.8,1.25);plant(-6.17,-3.82,1.08);}
  if(place===2){
   for(const x of [-5.3,-4.37,3.4,4.33,5.25]){box(x,.86,-4.63,.74,1.69,.69,'#8d77a5');box(x,1.17,-4.23,.55,.46,.11,'#50506f');box(x,1.17,-4.16,.39,.28,.04,'#afc6be');box(x,.81,-4.17,.73,.12,.31,'#ce99ae');ball(x+.08,.91,-4.08,.054,.068,.054,'#eed4a9');}
   sofa(4.55,3.78,'#a483a6');plant(-6.02,3.33,1.04);
  }
  if(place===3){
   for(const [x,z,scale] of [[-5.12,-4.08,1.91],[4.92,-3.72,1.63],[-5.22,1.72,1.39],[4.28,3.82,1.58]])plant(x,z,scale,t.plant);
   for(const xx of [-6.65,6.65]){
    for(let j=0;j<26;j++){const z=-5.45+j*.44;if(xx<0&&Math.abs(z-.22)<.86)continue;
     box(xx,.263,z,.087,.52,.09,'#eadcbe');ball(xx,.523,z,.067,.070,.067,'#ece3c9');}
    for(const y of [.18,.40])for(const zz of [-3.14,2.98])box(xx,y,zz,.073,.067,4.74,'#eee1c6');
   }
   for(const z of [-5.52,5.56]){
    for(let j=0;j<29;j++){const x=-6.5+j*.46;if(z>0&&Math.abs(x-.1)<1.1)continue;box(x,.26,z,.085,.52,.084,'#eadcbe');ball(x,.52,z,.06,.067,.064,'#f0e6cd');}
    for(const y of [.17,.38])for(const x of [-3.8,3.86])box(x,y,z,5.4,.066,.072,'#f0e3c9');
   }
   for(let n=0;n<19;n++){const t0=n/19*Math.PI*2;const x=-2.78+Math.sin(t0)*1.35,z=-2.63+Math.cos(t0)*.98;ball(x,.10,z,.21+(n%3)*.017,.09,.16,'#eee7d2');}
   for(let z of [-1.38,1.58]){const x=z<0?-3.52:2.4;box(x,.36,z,1.49,.11,.42,'#caad81');box(x,.61,z-.21,1.49,.32,.09,'#cfb48a');for(const s0 of [-.57,.57])box(x+s0,.16,z,.115,.31,.28,'#817686');}
   for(const x of [1.4,2.78])for(const z of [-3.76,-2.48])box(x,.86,z,.1,1.68,.1,'#baa07c');
   for(let j=0;j<7;j++)box(1.29+j*.264,1.73,-3.12,.126,.08,1.55,'#d3b894');
   plank(3.17,1.65,1.72,1.27,'#dfbca4',.08);plank(3.17,1.65,1.55,1.12,'#efcdb7',.1);
   ball(3.1,.156,1.61,.29,.027,.22,'#f4eddb');box(3.52,.195,1.88,.33,.19,.23,'#cfb079');
   for(let i=0;i<31;i++){const v=(i*37%97)/97,w=(i*61%89)/89,x=(v-.5)*12.8,z=(w-.5)*10.1;if(Math.abs(x)<1.1||Math.abs(z-.15)<.74)continue;const c=i%2?'#f8e8c7':'#eee9ec';for(let f=0;f<3;f++)ball(x+.13*f,.10,z+.12*((f+i)%3),.07,.037,.068,c);}
  }
 }
 function actor(x,z,id,player=false){
  const c=player?avatar.color:id===102?'#7154a0':shade[(id*13)%shade.length],s=player?'#cb916f':skin[(id*9+Math.floor(id/6))%skin.length],h=hair[id%hair.length];
  if((player&&seatedAtDesk)||id===102){
   box(x-.11,.40,z-.13,.17,.16,.31,'#756383');box(x+.11,.40,z-.13,.17,.16,.31,'#756383');
   ball(x,.64,z,.203,.198,.145,c);ball(x,.98,z-.03,.228,.225,.203,h);ball(x,.94,z-.11,.174,.155,.105,s);
   ball(x-.20,.63,z-.15,.07,.12,.12,c);ball(x+.20,.63,z-.15,.07,.12,.12,c);
   ball(x-.20,.67,z-.27,.06,.055,.072,s);ball(x+.20,.67,z-.27,.06,.055,.072,s);
   return;
  }
  if(player||who===id)plank(x,z,.73,.68,player?'#f5dcab':'#d9c3ee',.068);
  foot(x,z,.42,.31,.091);
  ball(x-.10,.11,z+.026,.107,.079,.132,'#514556');ball(x+.10,.11,z+.026,.107,.079,.132,'#514556');
  box(x-.091,.24,z,.151,.24,.159,'#756383');box(x+.091,.24,z,.151,.24,.159,'#756383');
  ball(x,.49,z,.199,.207,.134,c);
  ball(x-.202,.48,z,.063,.16,.068,c);ball(x+.202,.48,z,.063,.16,.068,c);
  ball(x-.204,.331,z,.059,.069,.063,s);ball(x+.204,.331,z,.059,.069,.063,s);
  ball(x,.872,z-.025,.239,.234,.207,h);
  ball(x,.819,z+.055,.194,.184,.16,s);
  ball(x-.064,.831,z+.204,.021,.025,.016,'#3f2d31');ball(x+.064,.831,z+.204,.021,.025,.016,'#3f2d31');
  ball(x,.791,z+.211,.023,.016,.015,'#c47873');
  ball(x-.12,.956,z+.045,.13,.124,.168,h);
  if(!player&&id<=100)goals.push({x,z,id,r:.49});
 }
 function screenPoint(x,y,z){
  const m=cam.matrix,d=m[3]*x+m[7]*y+m[11]*z+m[15];
  if(d<=0)return null;
  return {x:50+50*(m[0]*x+m[4]*y+m[8]*z+m[12])/d,y:50-50*(m[1]*x+m[5]*y+m[9]*z+m[13])/d};
 }
 function visitor(id){
  const q=seatFor(id);
  const phase=(fairTime/9000+id*.28)%(Math.PI*2),moving={...q,x:Math.sin(phase)*4.5,z:Math.cos(phase)*1.22-2.1};
  if(q.room===FAIRGROUNDS&&stops.includes(id)){
   const i=stops.indexOf(id),x=((i%7)-3)*.58,z=-3.17+Math.floor(i/7)*.65;
   const startPhase=(arrivalStart/9000+id*.28)%(Math.PI*2),fromX=id%3===0?Math.sin(startPhase)*4.5:q.x,fromZ=id%3===0?Math.cos(startPhase)*1.22-2.1:q.z;
   const mix=reduced?1:clamp((fairTime-arrivalStart)/2100,0,1);
   return {...q,x:fromX+(x-fromX)*mix,z:fromZ+(z-fromZ)*mix};
  }
  if(q.room!==FAIRGROUNDS||id===who||id%3!==0||reduced)return q;
  return moving;
 }
 function paint(){
  canvas.setAttribute("data-avatar-stance",seatedAtDesk?"seated":"standing");
  const r=canvas.getBoundingClientRect(),scale=Math.min(window.devicePixelRatio||1,1.7);
  const w=Math.max(2,Math.floor(r.width*scale)),h=Math.max(2,Math.floor(r.height*scale));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  cam=cameraFrame(yaw,height,dist,w/h);
  objects.length=0;shadows.length=0;goals.length=0;
  roomGeometry();
  if(place===0){const s=hqStorage.researchGuide;actor(s.x,s.z-.38,102);goals.push({x:s.x,z:s.z+.28,kind:"researchGuide",r:1.18,y:.88});}
  if(visible&&place!==HOME)for(let i=1;i<=BUYERS_PER_ROOM;i++){const id=place*BUYERS_PER_ROOM+i;if(place===3&&i>7&&id!==who)continue;const s=visitor(id);actor(s.x,s.z,id);}
  actor(person.x,person.z,101,true);
  const selectedSeat=who?visitor(who):null;
  control.onAnchors?.({player:screenPoint(person.x,seatedAtDesk?1.34:1.26,person.z),buyer:selectedSeat?.room===place&&visible?screenPoint(selectedSeat.x,1.23,selectedSeat.z):null,booth:place===FAIRGROUNDS?screenPoint(0,2.75,-4.3):null});
  gl.viewport(0,0,w,h);gl.clearColor(.922,.906,.95,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.useProgram(program);gl.uniformMatrix4fv(uniforms.vp,false,cam.matrix);
  let prev='';
  const draw=(o,isShadow=false)=>{
   if(prev!==o.shape){prev=o.shape;gl.bindBuffer(gl.ARRAY_BUFFER,shapes[o.shape].buffer);gl.enableVertexAttribArray(attr.a);gl.enableVertexAttribArray(attr.normal);gl.vertexAttribPointer(attr.a,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(attr.normal,3,gl.FLOAT,false,24,12);}
   gl.uniform3fv(uniforms.shift,o.p);gl.uniform3fv(uniforms.dims,o.s);gl.uniform3fv(uniforms.base,o.c);
   gl.uniform1f(uniforms.alpha,isShadow?.16:1);gl.uniform1f(uniforms.shadow,isShadow?1:0);gl.drawArrays(gl.TRIANGLES,0,shapes[o.shape].count);
  };
  objects.sort((a,b)=>a.shape.localeCompare(b.shape)).forEach(o=>draw(o));
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  for(const o of shadows)draw(o,true);
  gl.depthMask(true);gl.disable(gl.BLEND);
 }
 function moveScreen(x,z,step){
  const r=cam?.right??[1,0,0],f=unit([cam?.forward?.[0]??0,0,cam?.forward?.[2]??-1]);
  person.x=clamp(person.x+(x*r[0]+z*f[0])*step,-6.15,place===0?8.55:6.15);
  person.z=clamp(person.z+(x*r[2]+z*f[2])*step,-5.03,5.43);
 }
 function loop(t){
  const dt=last?Math.min((t-last)/1000,.05):.016;last=t;
  if(held.size){let x=0,z=0;for(const key of held){x+=keys[key][0];z+=keys[key][1];}const n=Math.hypot(x,z)||1;moveScreen(x/n,z/n,dt*4.0);}
  else if(target){
   const x=target.x-person.x,z=target.z-person.z,d=Math.hypot(x,z);
   if(d<.035||reduced){person={...target};target=null;if(pendingStation){const station=pendingStation;pendingStation='';seatedAtDesk=station==='desk';control.onStation(station);}}
   else{const f=Math.min(1,dt*5.3/d);person.x+=x*f;person.z+=z*f;}
  }
  if(canvas.isConnected)paint();
  frame=held.size||target?requestAnimationFrame(loop):0;if(!frame)last=0;
 }
 function draw(){if(!frame){frame=requestAnimationFrame(loop);}}
 function enter(r){if(!Number.isInteger(r)||r<0||r>=rooms.length)return;if(place!==r){place=r;person={x:0,z:4.6};target=null;pendingStation='';seatedAtDesk=false;}control.onRoom(r);draw();}
 function select(id,walk=true){if(!Number.isInteger(id)||id<1||id>100)return;const s=visitor(id);enter(s.room);who=id;if(walk){seatedAtDesk=false;pendingStation='';}if(walk)target={x:s.x,z:s.z+.38};draw();}
 function visit(kind){const st=(place===HOME&&kind==='bed'?homeBed:null)??stations[kind]??(place===0?hqStorage[kind]:null);if(!st)return;seatedAtDesk=false;pendingStation=['desk','bed','researchGuide'].includes(kind)?kind:'';
 target={x:st.x,z:clamp(st.z+(kind==='desk'?.91:kind==='booth'||hqStorage[kind]?1:-.7),-5.03,5.43)};if(!pendingStation)control.onStation(kind);draw();}
 function groundPick(e){
  if(!cam)return;const r=canvas.getBoundingClientRect(),ray=cam.ray(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height);
  if(ray[1]>=-.03)return;
  const hit=goals.map(g=>{const center=[g.x,g.y??(g.id?.62:.78),g.z],delta=sub(center,cam.eye),d=dot(delta,ray);return {...g,d,gap:Math.hypot(...delta.map((v,i)=>v-ray[i]*d))};}).filter(o=>o.d>0&&o.gap<o.r).sort((a,b)=>a.d-b.d)[0];
  if(hit?.id){const p=visitor(hit.id);select(hit.id);if(place===FAIRGROUNDS){target={x:p.x,z:p.z+.38};}control.onBuyer(hit.id);return;}
  if(hit?.kind){visit(hit.kind);return;}
  const d=-cam.eye[1]/ray[1],x=cam.eye[0]+ray[0]*d,z=cam.eye[2]+ray[2]*d;if(x>-6.65&&x<(place===0?8.72:6.65)&&z>=-5.45&&z<=5.79){pendingStation='';seatedAtDesk=false;target={x:clamp(x,-6.15,place===0?8.55:6.15),z:clamp(z,-5.03,5.43)};draw();}
 }
 canvas.setAttribute('data-renderer','webgl');
 canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={x:e.clientX,y:e.clientY,yaw,height,m:false};canvas.setPointerCapture?.(e.pointerId);});
 canvas.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>5||drag.m){drag.m=true;yaw=drag.yaw-dx*.008;height=clamp(drag.height+dy*.006,.32,1.2);draw();}});
 canvas.addEventListener('pointerup',e=>{if(!drag)return;const moved=drag.m;drag=null;if(!moved)groundPick(e);});
 canvas.addEventListener('pointercancel',()=>{drag=null;});
 canvas.addEventListener('keydown',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;if(keys[k]){e.preventDefault();held.add(k);target=null;pendingStation='';seatedAtDesk=false;draw();}});
 canvas.addEventListener('keyup',e=>held.delete(e.key.length===1?e.key.toLowerCase():e.key));
 canvas.addEventListener('blur',()=>held.clear());
 canvas.addEventListener('wheel',e=>{e.preventDefault();dist=clamp(dist+e.deltaY*.025,17,54);draw();},{passive:false});
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(draw).observe(canvas);
 setInterval(()=>{if(canvas.isConnected&&place===FAIRGROUNDS&&visible&&!reduced&&!document.hidden){fairTime+=145;draw();}},145);draw();
 return {enter,select,visit,setWalkby(ids){const list=Array.isArray(ids)?ids:[];if(list.join()!==stops.join())arrivalStart=fairTime;stops=list;draw();},setArchive(kind){archiveOpen=kind;draw();},rotate(d){yaw+=d;draw();},scale(d){dist=clamp(dist-d*28,17,54);draw();},reset(){yaw=.79;height=.65;dist=34;draw();},nudge(k){const m={up:[0,1],down:[0,-1],left:[-1,0],right:[1,0]}[k];if(m){target=null;pendingStation='';seatedAtDesk=false;moveScreen(...m,.5);draw();}},update(panel,title,isSeated){roster=panel;offer=title;visible=isSeated;draw();},setAvatar(name,color){avatar={name,color};draw();}};
}
