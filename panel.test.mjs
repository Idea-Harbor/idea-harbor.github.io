import assert from 'node:assert/strict';
import {panel,promptFor,importBatch,tally} from './docs/core.mjs';
assert.equal(panel.length,100);assert.equal(new Set(panel.map(x=>x.id)).size,100);assert.equal(panel.filter(x=>x.shownFirst==='A').length,50);
for(const group of new Set(panel.map(x=>x.segment)))assert.equal(panel.filter(x=>x.segment===group).length,20);
assert.equal(new Set(panel.map(x=>x.name)).size,100);
const {seats}=await import('./docs/lounge.mjs');
assert.equal(seats.length,100);assert.equal(new Set(seats.map(x=>x.x+':'+x.z)).size,100);
assert.ok(seats.every(x=>x.x>=0&&x.x<=33&&x.z>=0&&x.z<=29));
const good={decision:'buy',extra:'yes',topic:'saved_time',appeal:'Less time',concern:'Price'};
const uncertain={...good,decision:'consider',extra:'unsure'};
const rows=panel.map(x=>({id:x.id,A:good,B:x.id%2?uncertain:good}));
const json=(r,run='test')=>JSON.stringify({run,responses:r});
const result=[];
for(let b=0;b<5;b++){assert.match(promptFor('market','offer a','offer b','test',b),/fictional/);result.push(...importBatch(json(rows.slice(b*20,b*20+20)),b,'test'));}
assert.equal(tally(result).A.buy,100);assert.equal(tally(result).B.buy,50);assert.equal(tally(result).onlyA,50);assert.equal(tally(result).B.extra,undefined);assert.equal(tally(result).B.unsure,50);
assert.throws(()=>importBatch(json(rows.slice(0,20),'other'),0,'test'),/different/);
assert.throws(()=>importBatch(json(rows.slice(20,40)),0,'test'),/buyer IDs/);
assert.throws(()=>importBatch(json([...rows.slice(0,19),rows[0]]),0,'test'),/repeated/);
assert.throws(()=>importBatch(json(rows.slice(0,19)),0,'test'),/exactly 20/);
assert.throws(()=>importBatch(json([{...rows[0],A:{...good,decision:'other'}},...rows.slice(1,20)]),0,'test'),/valid decision/);
console.log('PASS: exact 100 buyer IDs, balanced order, all five batch imports, totals, mismatched run and duplicate controls.');
const {markets,makePanel}=await import('./docs/core.mjs');
const clean=makePanel(markets.bidbuilder);
assert.equal(clean.length,100);
assert.ok(clean.every(x=>!panel.some(p=>p.segment===x.segment)));
assert.match(promptFor('cleaning',markets.bidbuilder.offerA,'Second offer','test',0,markets.bidbuilder),/Would they continue/);
assert.doesNotMatch(promptFor('cleaning',markets.bidbuilder.offerA,'Second offer','test',0,markets.bidbuilder),/used five hours/);
assert.equal(makePanel({...markets.custom,groups:['Sample segment'],problems:['Sample problem']})[0].segment,'Sample segment');
for(const roster of [panel,clean]){
 const frequencies=key=>Object.values(roster.reduce((m,x)=>(m[x.identity[key]]=(m[x.identity[key]]??0)+1,m),{})).sort((a,b)=>a-b);
 assert.deepEqual(frequencies('gender'),[12,44,44]);
 assert.deepEqual(frequencies('background'),Array(10).fill(10));
 assert.deepEqual(frequencies('income'),Array(5).fill(20));
}
assert.doesNotMatch(promptFor('market','offer','','run',0),/Black \/ African diaspora|Pacific Islander|Lower-middle income/);
console.log('PASS: diverse fictional profiles for each market; demographic labels stay out of interview data.');
