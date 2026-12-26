import test from 'node:test';
import assert from 'node:assert/strict';
import {POPULATION,town,recruit} from './docs/town.mjs';
import {markets,promptFor} from './docs/core.mjs';
import {planChat} from './docs/panel-chat.mjs';
import {archiveIndex} from './docs/research-archive.mjs';

test('town contains 20,191 named, stable residents and diverse household situations',()=>{
 const t=town();
 assert.equal(t.length,20191);
 for(const key of ['residentId','username','name'])assert.equal(new Set(t.map(x=>x[key])).size,POPULATION,key);
 assert.equal(t[0].name,'Avery Vale');assert.equal(t[18].name,'Riley Reed');
 assert.ok(new Set(t.map(x=>x.household)).size>=6);
 assert.ok(new Set(t.map(x=>x.identity.background)).size>=12);
 assert.ok(new Set(t.map(x=>x.identity.age)).size>=6);
});
test('Sample Tank Game and commercial cleaning recruit different offers from the same town',()=>{
 const a={audience:'Adults who play local multiplayer with friends; compare mostly-solo retro arcade players',material:'Sample Tank Game',seed:'tanks'};
 const tank=recruit(a);
 assert.deepEqual(recruit(a),tank);
 assert.deepEqual(tank.criteria,['Local multiplayer players','Solo and retro arcade players']);
 assert.equal(tank.panel.filter(p=>p.match.startsWith('Local')).length,50);
 assert.equal(tank.panel.filter(p=>p.match.startsWith('Solo')).length,50);
 assert.equal(new Set(tank.panel.map(p=>p.residentId)).size,100);
 assert.ok(tank.panel.every(p=>p.interests.includes('local')||p.interests.includes('arcade')));
 const cleaners=recruit({audience:'Commercial cleaning contractors',seed:'cleaning'});
 assert.ok(cleaners.panel.every(p=>p.interests.includes('cleaning')));
 assert.notDeepEqual(tank.panel.map(p=>p.residentId),cleaners.panel.map(p=>p.residentId));
 assert.deepEqual(tank.panel.map(p=>p.id),Array.from({length:100},(_,i)=>i+1));
});
test('unrecognized or undersized audiences are not mislabelled or padded',()=>{
 const unclear=recruit({audience:'Unobtainium testers'});
 assert.equal(unclear.qualified,null);assert.equal(unclear.panel.length,0);
 const rare=recruit({audience:'Commercial cleaning',scope:{gender:'Nonbinary',age:'65+',background:'Pacific Islander',income:'High income'}});
 assert.ok(rare.qualified<100);assert.equal(rare.panel.length,0);
 const broad=recruit({audience:'Unobtainium testers',override:'any',scope:{gender:'Woman'}});
 assert.equal(broad.panel.length,100);assert.ok(broad.panel.every(p=>p.identity.gender==='Woman'));
});
test('private Guide handoff and archived results use recruited seats and preserve resident attribution',()=>{
 const t=recruit({audience:'Local multiplayer players',seed:'tanks'});
 const prompt=promptFor('Local multiplayer players','An offline tank game','','test123',0,markets.custom,'',t.panel);
 assert.ok(prompt.includes(t.panel[0].name));
 assert.ok(!prompt.includes(t.panel[0].identity.background));
 const prompts=planChat({run:'test123',question:'What would make it worth a try?',context:'Tank game',people:t.panel,prior:{},turns:[]});
 assert.equal(prompts.length,5);assert.deepEqual(prompts.flatMap(x=>x.ids),t.panel.map(x=>x.id));
 const key=JSON.stringify(['market_research','space','Local multiplayer players']);
 const report=archiveIndex({spaces:[{id:'space',name:'Sample Tank Game'}],history:{[key]:{id:'test123',townPanel:t,batches:{0:[{id:1}]}}}}).reports[0];
 assert.equal(report.body.panelSelection.residents[0].residentId,t.panel[0].residentId);
});
