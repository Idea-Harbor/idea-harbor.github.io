import {buyerNames} from './buyer-names.mjs';
import {demographicOptions,validScope} from './audience.mjs';

export const POPULATION=20191;
export const districtsOfInterest=[
 ['local','Local multiplayer players',/\b(?:local multiplayer|local battles?|wi[ -]?fi battles?|play with friends|friends who play|with friends|phone hotspot|couch co[- ]?op|multiplayer fans)\b/i,'Wants a quick match with friends'],
 ['arcade','Solo and retro arcade players',/\b(?:solo arcade|retro|arcade|mostly (?:play )?solo|single.player|campaign mode|classic games)\b/i,'Wants a satisfying game to play alone'],
 ['games','Video game players',/\b(?:gamers?|gaming|video games?|tank games?|sample tank game|gameplay|free.to.play|in.game|itch\.io)\b/i,'Looks for a game worth coming back to'],
 ['cleaning','Commercial cleaning and facilities',/\b(?:cleaning|janitorial|facilities|cleaning contractors?)\b/i,'Needs reliable job estimates and a consistent workflow'],
 ['web','Website owners and operators',/\b(?:websites?|wordpress|web design|broken links?|online booking|site owners?|website repair)\b/i,'Needs visitors to find and use the site without friction'],
 ['wellness','Meditation, wellness and reflection',/\b(?:meditat\w*|mindful\w*|wellness|reflections?|mindful|guided practice|stress|journaling)\b/i,'Needs a manageable routine that is easy to keep'],
 ['founders','Founders and independent businesses',/\b(?:founders?|entrepreneurs?|start.?ups?|small business|freelanc\w*|side hustle|commercial bids?|business owners?)\b/i,'Needs to make practical progress within a limited budget'],
 ['creative','Design, branding and media buyers',/\b(?:brand\w*|graphic design|logo|visual identity|creative services|custom designs?|sonic signature|artists?|designers?|production|audio)\b/i,'Needs to see a relevant sample before committing'],
 ['readers','Readers and book buyers',/\b(?:readers?|books?|novels?|fiction|coloring|reading|publish\w*|authors?)\b/i,'Needs to know quickly whether the book suits their interests'],
 ['families','Parents and caregivers',/\b(?:parents?|caregiv\w*|families|children|kids|school supplies)\b/i,'Needs options that work for the household'],
 ['learners','Learners and skills builders',/\b(?:students?|learners?|training|courses?|tutoring|career change|education|learning)\b/i,'Needs something practical that fits an existing schedule'],
 ['software','Software and productivity buyers',/\b(?:software|productiv\w*|automation|workflow|scheduler|project management|saas|apps?)\b/i,'Wants useful tools without unnecessary setup or recurring costs'],
 ['home','Home, furniture and DIY shoppers',/\b(?:homeowners?|home decor|furniture|home improv\w*|gardening|diy|home organizing)\b/i,'Needs a practical solution that fits the space and budget'],
 ['food','Food and cooking enthusiasts',/\b(?:cooking|food|recipes?|meals?|restaurants?|kitchen|bakery|baking)\b/i,'Wants an option that fits their time and budget'],
 ['fitness','Fitness and outdoor enthusiasts',/\b(?:fitness|running|outdoors?|workouts?|cycling|hiking|exercise|sports?)\b/i,'Wants something suitable for current activity level and routine'],
 ['travel','Travel and local-event shoppers',/\b(?:travel|tourism|vacation|tickets?|festival|local events?)\b/i,'Wants clear costs and a straightforward way to make plans'],
 ['finance','Household budgeting shoppers',/\b(?:budgeting|personal finance|frugal|household savings|coupons?)\b/i,'Needs an option with clear trade-offs and no surprises'],
 ['pets','Pet owners and pet-care shoppers',/\b(?:pets?|dogs?|cats?|animal care|pet supplies)\b/i,'Needs a reliable option that fits their pet and household'],
 ['eco','Reuse and sustainability shoppers',/\b(?:sustainab\w*|secondhand|upcycl\w*|recycl\w*|eco.friendly|zero.waste)\b/i,'Wants to know what the product actually saves or replaces'],
 ['craft','Craft and hobby enthusiasts',/\b(?:craft\w*|knitt\w*|sewing|miniatures|hobbies|makers?|handmade)\b/i,'Wants a useful or enjoyable project without hidden costs'],
];
const byId=new Map(districtsOfInterest.map(d=>[d[0],d]));
const pick=(xs,n)=>xs[n%xs.length];
const hash=(value)=>{let h=2166136261;for(const c of String(value))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const partsNames=buyerNames.map(p=>p.firstName).concat('Adrian Amelia Benjamin Camila Denzel Evelyn Fiona Gabriel Helen Ibrahim Jacob Kiana Lara Miguel Nora Olivia Pablo Rafael Sara Victor Ximena Zoe'.split(' '));
const extraFamily='Adler Ballard Cabrera Das Eaton Farley Gomez Hara Ingram Jang Kaur Lagos Malik Nakano Ocampo Peralta Rand Sato Tejada Ulrich Valdez Wallace Xu Yamada Zuniga'.split(' ');
const family=buyerNames.map(p=>p.lastName).concat(extraFamily);
const backgrounds=[...demographicOptions.background,'Chinese diaspora','Japanese diaspora'];
const ages=demographicOptions.age, incomes=demographicOptions.income;
const householdLabels={single:'Single, no children',partner:'Partnered, no children',married:'Married, no children',marriedKids:'Married, with children',singleKids:'Single parent',partnerKids:'Partnered, with children'};
let residents;
export function town(){
 if(residents)return residents;
 const usedNames=new Set(buyerNames.map(p=>p.name));
 residents=Object.freeze(Array.from({length:POPULATION},(_,n)=>{
  const roll=k=>hash('Idea-Harbor/town-v1/'+k+'/'+n);
  const base=buyerNames[n];
  const firstName=base?.firstName??partsNames[n%partsNames.length];
  let lastName=base?.lastName??family[Math.floor(n/partsNames.length)%family.length]+['','-Cove','-Birch'][Math.floor(n/(partsNames.length*family.length))];
  if(!base&&usedNames.has(firstName+' '+lastName))lastName+='-Lake';
  const name=firstName+' '+lastName;usedNames.add(name);
  const identity={age:pick(ages,roll('age')),background:pick(backgrounds,roll('origin')),gender:pick(['Woman','Man','Woman','Man','Nonbinary','Woman','Man'],roll('gender')),income:pick(incomes,roll('income'))};
  const household=pick(Object.keys(householdLabels),roll('household'));
  const interests=districtsOfInterest.map(d=>d[0]).filter(t=>roll('interest/'+t)%100<(t==='cleaning'?11:18));
  if(interests.includes('local')||interests.includes('arcade'))if(!interests.includes('games'))interests.push('games');
  if(household.endsWith('Kids')&&!interests.includes('families'))interests.push('families');
  return Object.freeze({residentId:n+1,name,firstName,lastName,username:name.toLowerCase().replaceAll(' ','.')+'.'+(n+1),identity:Object.freeze(identity),household,interests:Object.freeze(interests),
   urgency:pick(['Today if possible','This week','Can wait two weeks','No hard deadline'],roll('urgency')),
   initialBudgetUSD:pick([0,5,12,25,50,90,125,175,250,350],roll('budget')),
   extraBudgetUSD:pick([0,5,10,20,35,50,100],roll('extras')),diyTimeHours:pick([0,1,3,6,10],roll('time'))});
 }));
 return residents;
}
export function inferInterests(audience='',material=''){
 const hits=text=>districtsOfInterest.filter(d=>d[2].test(text)).map(d=>d[0]);
 const audienceHits=hits(audience),materialHits=hits(material);
 let result=audienceHits.length?audienceHits:materialHits;
 if(result.includes('local')||result.includes('arcade'))result=result.filter(x=>x!=='games');
 if(result.includes('cleaning'))result=result.filter(x=>x!=='founders'&&x!=='software');
 return result;
}
export function recruit({audience='',material='',scope={},override='',seed=''}={}){
 const interests=byId.has(override)?[override]:override==='any'?[]:inferInterests(audience,material);
 const scoped=Object.entries(validScope(scope)).filter(([,x])=>x);
 const eligible=new Map(interests.map(t=>[t,[]]));if(!interests.length)eligible.set('any',[]);
 const candidates=[];
 for(const p of town()){
  if(scoped.some(([field,value])=>p.identity[field]!==value&&!(field==='background'&&value==='East Asian'&&['Chinese diaspora','Japanese diaspora'].includes(p.identity[field]))))continue;
  const matched=interests.filter(t=>p.interests.includes(t));
  if(interests.length&&!matched.length)continue;
  const score=hash('rank/'+seed+'/'+p.residentId);candidates.push(p.residentId);
  for(const t of matched.length?matched:['any'])eligible.get(t).push({p,score});
 }
 const criteria=interests.map(t=>byId.get(t)[1]).concat(scoped.map(([,v])=>v));
 const unclear=!interests.length&&override!=='any';if(!interests.length)criteria.unshift(unclear?'No recognized buyer interest yet':'All interests (broad panel)');
 const panel=[];const used=new Set(),ranks=new Map();
 for(const list of eligible.values())list.sort((a,b)=>a.score-b.score);
 if(!unclear&&candidates.length>=100){
  while(panel.length<100){
   for(const [t,list] of eligible){
    let i=ranks.get(t)??0;while(i<list.length&&used.has(list[i].p.residentId))i++;
    ranks.set(t,i+1);if(i===list.length)continue;
    const p=list[i].p;used.add(p.residentId);
    const segment=t==='any'?'General town resident':byId.get(t)[1];
    panel.push({...p,id:panel.length+1,segment,issue:t==='any'?'Decides based on whether the concept solves a real need':byId.get(t)[3],
     householdLabel:householdLabels[p.household],match:t==='any'?'Broad study'+(scoped.length?' · meets audience scope':''):segment+(scoped.length?' · meets audience scope':''),
     shownFirst:panel.length%2?'B':'A'});
    if(panel.length===100)break;
   }
  }
 }
 return {version:1,population:POPULATION,qualified:unclear?null:candidates.length,criteria,panel};
}
