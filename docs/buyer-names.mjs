// Fictional roster labels. Stable numeric buyer IDs, profiles and prior replies do not change.
const retainedFirst={
 0:'Avery',5:'Morgan',10:'Jules',18:'Riley',20:'Sam',25:'Alex',30:'Dana',35:'Jamie',40:'Drew',45:'Kai',
 50:'Marley',55:'Jordan',60:'Taylor',65:'Quinn',70:'Casey',75:'Lee',80:'Rowan',85:'Devin',90:'Skyler',95:'Reese'
};
const retainedLast={0:'Vale',1:'Stone',2:'Brooks',4:'Lane',18:'Reed'};
const newFirst=('Monica Elena Felix Tessa Caleb Nia Cedric Indira Oscar Amber Mateo Priya Dante Yara \n'+
'Grant Cleo Nina Hugo Lucia Devon Esme Bruno Anya Miles Imani Theo Amara Keira Owen \n'+
'Maris Leon Sofia Ezra Amina Seth Ivy Maya Basil Clea Eden Noor Blake Milo Remy \n'+
'Leila Talia Colin Iris Harvey Nadia Etta Luca Mira Gideon Wren Asher Suri Niko \n'+
'Bea Simon Celeste Juno Akira Elise Rami Vera Noel Daria Bianca Tobias Yuki Paige Naomi \n'+
'Serena Kellan Alina Farah Holden Zora Gia').trim().split(/\s+/);
const newLast=('Abbott Ames Archer Arden Ashford Banks Bell Bennett Birch Blake Bowen Brand Calder Calloway Carr \n'+
'Castle Chen Clarke Cole Crane Cruz Dalton Dane Delaney Ellis Estell Finch Flores Ford Fraser Frost \n'+
'Garcia Glenn Gray Green Hale Hall Hart Hayes Henson Hill Hollis Holt Huerta James Kim Knox \n'+
'Laurent Lawson Leung Lin Long Lowe Marin Mercer Monroe Nash Navarro Neill North Olsen Ortiz Page \n'+
'Park Patel Perry Pierce Quinn Ramos Ray Rios Rivera Santos Shaw Shea Silva Sloan Snow \n'+
'Solomon Song Stanton Sutton Tan Vance Vega Wade Walsh Ward Watts Wells West Wilde Wong Wood Young').trim().split(/\s+/);
function rosterColumn(kept,added){
 const out=Array.from({length:100},(_,i)=>kept[i]??null);let j=0;
 for(let i=0;i<out.length;i++)if(!out[i])out[i]=added[j++];
 if(j!==added.length||out.some(x=>!x)||new Set(out).size!==100)throw Error('Buyer names must be complete and unique.');
 return out;
}
const given=rosterColumn(retainedFirst,newFirst), family=rosterColumn(retainedLast,newLast);
export const buyerNames=Object.freeze(given.map((first,i)=>Object.freeze({
 name:first+' '+family[i],firstName:first,lastName:family[i],username:(first+'.'+family[i]).toLowerCase()
})));
