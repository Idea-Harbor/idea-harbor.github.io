import test from 'node:test';
import assert from 'node:assert/strict';
import {rooms,seatFor,projector,mountShowroom} from './docs/showroom.mjs';
test('five distinct locations fit the exact original 100 buyer IDs',()=>{
 const seats=Array.from({length:100},(_,i)=>seatFor(i+1));
 assert.deepEqual(seats.map(x=>x.id),Array.from({length:100},(_,i)=>i+1));
 assert.equal(rooms.length,6);assert.equal(rooms[5],'Home');
 for(let i=0;i<5;i++){const r=seats.filter(s=>s.room===i);assert.equal(r.length,20);assert.equal(new Set(r.map(s=>s.x+':'+s.z)).size,20);}
});
test('perspective camera changes points with rotation, height and zoom',()=>{
 const p=projector(0,1);
 assert.deepEqual(p(0,0,0),[575,320,22]);
 assert.ok(p(0,1,0)[1]<320);
 assert.notDeepEqual(p(2,0,2),projector(.5,1)(2,0,2));
 assert.notEqual(p(2,0,2)[0],projector(0,1.2)(2,0,2)[0]);
});
test('room jumps, stations, camera and rendered pointer targets work together',()=>{
 const calls=[],callbacks=[],listeners={};
 const ctx=new Proxy({createLinearGradient(){return {addColorStop(){}}},measureText(s){return {width:s.length*7}},fillText(s,x,y){calls.push({s,x,y})}},{get(o,k){return o[k]??(()=>{});}});
 const canvas={getContext:()=>ctx,addEventListener:(k,fn)=>listeners[k]=fn,getBoundingClientRect:()=>({left:0,top:0,width:1150,height:650})};
 const old=globalThis.requestAnimationFrame;globalThis.requestAnimationFrame=fn=>(callbacks.push(fn),callbacks.length);
 try{
  const events=[];const w=mountShowroom(canvas,{onRoom:i=>events.push(['room',i]),onBuyer:i=>events.push(['buyer',i]),onStation:k=>events.push(['station',k])});
  const draw=()=>{for(let t=0;callbacks.length&&t<80;t++)callbacks.shift()(16*t);};
  w.update(Array.from({length:100},(_,i)=>({name:'Buyer '+(i+1)})),'Example');
  w.select(77,false);draw();assert.ok(calls.some(x=>x.s==='Buyer 77'));assert.deepEqual(events.at(-1),['room',3]);
  const p=seatFor(77),[x,y]=projector(-.42,1)(p.x,.55,p.z);
  listeners.pointerdown({button:0,clientX:x,clientY:y});listeners.pointerup({clientX:x,clientY:y});draw();
  assert.deepEqual(events.at(-1),['buyer',77]);
  w.visit('notes');draw();assert.deepEqual(events.at(-1),['station','notes']);
  w.enter(6);assert.deepEqual(events.at(-1),['station','notes']);
  w.rotate(.3);w.scale(.1);w.reset();w.nudge('left');draw();assert.ok(calls.some(x=>x.s==='Pitch here'));
  w.enter(5);draw();assert.ok(calls.some(x=>x.s==='Rest until morning'));w.visit('bed');assert.deepEqual(events.at(-1),['station','bed']);w.enter(0);w.visit('researchGuide');assert.deepEqual(events.at(-1),['station','researchGuide']);
 }finally{globalThis.requestAnimationFrame=old;}
});
const {parseBrief}=await import('./docs/brief.mjs');
test('AI briefs validate independently of the room UI and reject missing evidence',()=>{
 const b=parseBrief(JSON.stringify({version:1,focus:'offers',name:'A study',market:'Testers',offerA:'A fictional offer',extra:'not imported'}));
 assert.deepEqual(b,{name:'A study',market:'Testers',focus:'offers',offerA:'A fictional offer',offerB:'',siteContext:''});
 assert.throws(()=>parseBrief(JSON.stringify({version:1,focus:'product',name:'Bad sample',market:'Testers',productTitle:'Test only'})),/evidence/);
 assert.throws(()=>parseBrief(JSON.stringify({version:1,focus:'offers',name:'Bad offer',market:'Testers',offerA:'x'.repeat(1201)})),/1200/);
});
const {cameraFrame}=await import('./docs/world3d.mjs');
test('WebGL camera projection and picking agree at the scene center',()=>{
 for(const yaw of [.79,-1.6,2.3]){
  const {eye,matrix,ray}=cameraFrame(yaw,.65,34,1.6);
  const f=ray(0,0);const travel=(.18-eye[1])/f[1];
  assert.ok(Math.abs(eye[0]+f[0]*travel)<1e-8);
  assert.ok(Math.abs(eye[2]+f[2]*travel)<1e-8);
  assert.ok(matrix.every(Number.isFinite));
 }
});
const {archiveIndex}=await import('./docs/research-archive.mjs');
test('HQ archive finds browser-local notes and completed research without showing queued inputs',()=>{
 const saved={lobbyNotes:'Lobby note',spaces:[{id:'s1',name:'Sample Tank Game',focus:'offers'}],history:{
  '["s1",null,"Offline co-op audience"]':{id:'123-test',fieldNotes:'Ask about setup friction',batches:{0:[{id:1,A:{decision:'consider'}}]},chats:[{question:'Why?',prompts:[{prompt:'not exposed'}],replies:{0:[{id:1,reply:'One fictional answer'}]}}]},
  '["product_review","s1","Players",["Tank game","Full text","Q"]]':{id:'456-test',fieldNotes:'Product note',batches:{}}
 }};
 const a=archiveIndex(saved);
 assert.equal(a.notes.length,3);assert.equal(a.reports.length,1);assert.equal(a.studies[0].name,'Sample Tank Game');
 assert.equal(a.notes[2].name,'Tank game');assert.equal(a.reports[0].count,1);assert.equal(a.reports[0].chats,1);
 assert.ok(!JSON.stringify(a).includes('not exposed'));assert.ok(!JSON.stringify(a).includes('Full text'));
});
const {buyerNames}=await import('./docs/buyer-names.mjs');
const {makePanel}=await import('./docs/core.mjs');
test('all 100 buyers have stable unique first names, last names, and handles',()=>{
 assert.deepEqual([buyerNames[0].name,buyerNames[1].name,buyerNames[18].name],['Avery Vale','Monica Stone','Riley Reed']);
 for(const key of ['firstName','lastName','username'])assert.equal(new Set(buyerNames.map(x=>x[key])).size,100);
 assert.deepEqual(makePanel().map(p=>p.id),Array.from({length:100},(_,i)=>i+1));
});
const {hqBriefing,restoreSession,nextMorning}=await import('./docs/hq-briefing.mjs');
test('HQ uses actual saved objections and Home resumes the next in-game morning',()=>{
 assert.match(hqBriefing().next.text,/rough idea/);
 const briefing=hqBriefing({study:{assembled:true},rows:[{A:{decision:'pass',concern:'No trial offered'}}]});
 assert.equal(briefing.next.action,'results');
 assert.match(briefing.concern,/No trial offered/);
 assert.deepEqual(restoreSession({room:5,minutes:nextMorning(600),paused:true},5),{room:5,minutes:1980,paused:true});
 assert.equal(restoreSession({room:100},5).room,0);
});
