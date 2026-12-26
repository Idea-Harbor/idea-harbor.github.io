export const demographicOptions=Object.freeze({
 gender:['Woman','Man','Nonbinary'],
 age:['18–24','25–34','35–44','45–54','55–64','65+'],
 background:['Black / African diaspora','East Asian','Hispanic / Latino','Indigenous','Middle Eastern / North African','Multiracial','Pacific Islander','South Asian','Southeast Asian','White / European diaspora'],
 income:['Low income','Lower-middle income','Middle income','Upper-middle income','High income'],
});
export const scopeKeys=Object.keys(demographicOptions);
export const scopeLabel={gender:'Gender',age:'Adult age range',background:'Race / ethnicity',income:'Income range'};
export const validScope=(config={})=>Object.fromEntries(scopeKeys.map(k=>[k,demographicOptions[k].includes(config?.[k])?config[k]:'']));
export function identityFor(index,config){
 const {gender,age,background,income}=validScope(config),a=demographicOptions;
 const group=Math.floor(index/10),seat=index%10;
 const genderSeat=(index*37+13)%100;
 return {gender:gender||a.gender[genderSeat<44?0:genderSeat<88?1:2],
 age:age||a.age[(index*11+group)%a.age.length],
 background:background||a.background[(seat+group*3)%10],
 income:income||a.income[(seat*2+group)%5]};
}
export function scopeSummary(config){
 const selected=Object.entries(validScope(config)).filter(([,v])=>v);
 return selected.length?selected.map(([k,v])=>scopeLabel[k]+': '+v).join(' · '):'Mixed across all four settings';
}
