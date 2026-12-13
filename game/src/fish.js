// Species table: spot, time of day, and cast depth decide what bites.
export const SPOTS = [
  {id:"dock",name:"Lantern Dock",desc:"Calm shallows, quick bites"},
  {id:"reeds",name:"Reed Bend",desc:"Bass and pike lurk here"},
  {id:"deep",name:"The Deep Bell",desc:"Rare, heavy, stubborn"},
];
export const FISH = [
  {id:"minnow",name:"Lantern Minnow",spot:"dock",time:"any",kg:[0.1,0.4],price:4,strength:0.25,color:"#ffd166",shape:"small"},
  {id:"perch",name:"Ember Perch",spot:"dock",time:"day",kg:[0.4,1.2],price:9,strength:0.4,color:"#e07a3f",shape:"perch"},
  {id:"carp",name:"Moon Carp",spot:"dock",time:"night",kg:[1,3.2],price:16,strength:0.55,color:"#cdbfe0",shape:"carp"},
  {id:"trout",name:"Glass Trout",spot:"dock",time:"dawn",kg:[0.6,1.8],price:18,strength:0.6,color:"#8fd9d2",shape:"trout"},
  {id:"bass",name:"Reed Bass",spot:"reeds",time:"day",kg:[1.2,3.6],price:22,strength:0.75,color:"#7fb069",shape:"bass"},
  {id:"pike",name:"Dagger Pike",spot:"reeds",time:"dawn",kg:[2,5.5],price:34,strength:0.9,color:"#5a9367",shape:"pike"},
  {id:"catfish",name:"Mud Whisker",spot:"reeds",time:"night",kg:[2.5,7],price:38,strength:0.85,color:"#6b705c",shape:"catfish"},
  {id:"koi",name:"Paper Koi",spot:"reeds",time:"any",kg:[0.8,2],price:45,strength:0.5,color:"#f4f1de",shape:"koi"},
  {id:"sturgeon",name:"Bell Sturgeon",spot:"deep",time:"any",kg:[6,16],price:80,strength:1.25,color:"#7f8c9b",shape:"sturgeon"},
  {id:"eel",name:"Lantern Eel",spot:"deep",time:"night",kg:[1.5,4.5],price:55,strength:1.0,color:"#ffe66d",shape:"eel"},
  {id:"salmon",name:"Cinder Salmon",spot:"deep",time:"dawn",kg:[3,8],price:62,strength:1.1,color:"#e76f51",shape:"salmon"},
  {id:"levi",name:"The Drowned Leviathan",spot:"deep",time:"night",kg:[18,30],price:300,strength:1.7,color:"#4361ee",shape:"leviathan"},
];
export const GEAR = [
  {id:"rod2",name:"Bamboo Pro Rod",price:60,desc:"+30% reel power, line holds more tension"},
  {id:"bait",name:"Glow Bait (×5)",price:25,desc:"Bites come twice as fast, rarer fish"},
  {id:"lure",name:"Bell Lure",price:90,desc:"Deep fish bite in any spot at night"},
  {id:"net",name:"Wide Net",price:45,desc:"Catch progress starts at 25%"},
];
export function timeName(hour){ return hour<6||hour>=19?"night":hour<9?"dawn":hour<17?"day":"dusk"; }
export function pickFish(spot,hour,depth,rng,gear){
  const t=timeName(hour);
  let pool=FISH.filter(f=>(f.spot===spot||(gear.includes("lure")&&t==="night"))&&(f.time==="any"||f.time===t||t==="dusk"));
  if(!pool.length) pool=FISH.filter(f=>f.spot===spot);
  const weighted=pool.map(f=>({f,w:(depth>0.72?f.strength:1.4-f.strength)*(gear.includes("bait")&&f.price>30?2.2:1)}));
  let total=weighted.reduce((s,x)=>s+x.w,0), roll=rng()*total;
  for(const x of weighted){ roll-=x.w; if(roll<=0) return x.f; }
  return pool[0];
}
