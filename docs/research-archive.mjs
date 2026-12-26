const kindName={offers:'Offer comparison',market_research:'Market discovery',product_review:'Product review'};
export function archiveIndex(saved){
 const places=new Map((saved?.spaces??[]).filter(p=>p?.id).map(p=>[p.id,p]));
 const notes=[],reports=[];
 if(typeof saved?.lobbyNotes==='string'&&saved.lobbyNotes.trim())notes.push({name:'General field notes',study:'Headquarters',text:saved.lobbyNotes});
 for(const [key,run] of Object.entries(saved?.history??{})){
  if(!run||typeof run!=='object')continue;
  let parts;try{parts=JSON.parse(key);}catch{continue;}
  if(!Array.isArray(parts))continue;
  const special=Object.hasOwn(kindName,parts[0])&&parts[0]!=='offers';
  const kind=special?parts[0]:'offers',space=places.get(parts[special?1:0]);
  const title=special?(kind==='product_review'?parts[3]?.[0]:parts[2]):parts[2];
  const label=typeof title==='string'&&title.trim()?title:space?.name??'Saved study';
  const safe={name:label,study:space?.name??'Archived ecosystem',kind:kindName[kind],run:run.id??''};
  if(typeof run.fieldNotes==='string'&&run.fieldNotes.trim())notes.push({...safe,text:run.fieldNotes});
  const batches=Object.values(run.batches??{}).flat().filter(x=>x&&Number.isInteger(x.id));
  const chats=(Array.isArray(run.chats)?run.chats:[]).map(t=>({question:t.question,...(t.walkby?{kind:'unprompted_walkby',display:t.display}:t.targetId?{kind:'individual_conversation',buyer:t.targetId}:{kind:'panel_conversation'}),replies:Object.values(t.replies??{}).flat()})).filter(t=>t.replies.length);
  const individual=Object.entries(run.buyerFollow??{}).flatMap(([id,x])=>x?.reply?[{id:Number(id),question:x.question,reply:x.reply}]:[]);
  if(batches.length||chats.length||individual.length)reports.push({...safe,count:batches.length,chats:chats.length,body:{provenance:'Fictional simulation; not real buyers or observed demand.',...safe,panelSelection:run.townPanel?{population:run.townPanel.population,criteria:run.townPanel.criteria,qualified:run.townPanel.qualified,residents:run.townPanel.panel.map(({id,residentId,name,match})=>({id,residentId,name,match}))}:undefined,responses:batches,panelChats:chats,individualFollowups:individual}});
 }
 return {notes,reports,studies:[...places.values()].map(x=>({id:x.id,name:x.name,focus:x.focus??'offers'}))};
}
