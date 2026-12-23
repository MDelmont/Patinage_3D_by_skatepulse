// Mesures des deux variantes à partir des os et des lames décodés.
function checkAerials(check){
 const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
 let maxError=0,total=0;
 for(const [key,s] of aerials){
   const fly=s.base==='butterfly',mirror=s.entry[0]==='R';
   const loaded=mirror?1:0,c=info.clips[key],data=c.poseData||clip,blades=c.bladeData||marks;
   const {a,b,arc,rise,length}=flightProfile(c);
   const p=(i,n)=>{
     const j=c.offset+i*stride+boneIndex(n)*10;
     return Array.from(data.subarray(j,j+3));
   };
   const front=mirror?'.D':'.G',other=mirror?'.G':'.D';
   const foot=(i,which)=>blades[6*(i+c.sample)+which*3+2];
   assert.strictEqual(a,184);assert.strictEqual(b,fly?230:238);
   assert.strictEqual(library.profiles[key].join(','),'pas'+s.entry+',pas'+s.exit);
   assert(!stepKeys.has(key)&&!takeoff(key,'toe')&&!takeoff('triple',key));
   assert(Math.abs(length-(b-a)/100*(fly?2.85:3.45))<.0001);
   assert(Math.abs(rise-(fly?.24:.357))<.002);
   const peak=(a+b)/2;
   let high=0;
   for(let i=0;i<c.n;i++){
     total++;
     const l=foot(i,loaded),r=foot(i,1-loaded);
     assert(Math.min(l,r)>-.0007,'sous la glace '+key+' '+i);
     assert.strictEqual(l<.0007,fly?i<=a:i<178||(i>=b&&i<=250),'appui initial '+key+' '+i);
     assert.strictEqual(r<.0007,fly?i>=b:(i>=167&&i<=a)||i>=248,'second appui '+key+' '+i);
     for(const side of ['.G','.D'])for(const [x,y,len] of [['Cuisse','Genou',.438],['Genou','Patin',.424],['Bras','Avant-bras',.288],['Avant-bras','Main',.25]]){
       assert(Math.abs(dist(p(i,x+side),p(i,y+side))-len)<.0001,key+' segment '+i);
     }
     if(i>=a&&i<=b){
       const t=(i-a)/100,duration=(b-a)/100;
       maxError=Math.max(maxError,Math.abs(arc[i-a]-arc.at(-1)*t/duration-4.905*t*(duration-t)));
       if(fly){
         assert(Math.abs(p(i,'Bassin')[2]-p(i,'Tête')[2])<.08,key+' buste '+i);
         high=Math.max(high,p(i,'Patin'+other)[2]-p(i,'Tête')[2]);
       }
     }
     if(!fly&&i>=168&&i<=184){
       const j=6*(c.sample+i)+3*(1-loaded),origin=j-6*(i-168);
       assert(Math.hypot(blades[j]-blades[origin],blades[j+1]-blades[origin+1])<.003);
     }
     if(!fly&&i>=238&&i<=250){
       const j=6*(c.sample+i)+3*loaded,origin=j-6*(i-238);
       assert(Math.hypot(blades[j]-blades[origin],blades[j+1]-blades[origin+1])<.003);
     }
     if(i)for(let j=c.offset+i*stride;j<c.offset+(i+1)*stride;j+=10){
       const k=j-stride;
       const dot=Math.abs(data[j+3]*data[k+3]+data[j+4]*data[k+4]+data[j+5]*data[k+5]+data[j+6]*data[k+6]);
       assert(Math.hypot(data[j]-data[k],data[j+1]-data[k+1],data[j+2]-data[k+2])<.14&&dot>Math.cos(6.5*rad),'continuité '+key+' '+i);
     }
   }
   if(fly){
     const gap=i=>p(i,'Patin'+front)[2]-p(i,'Patin'+other)[2];
     assert(high>.5&&gap(196)<-.95&&gap(218)>.95&&gap(230)>1);
   }else{
     for(const leg of [front,other])assert(dist(p(peak,'Cuisse'+leg),p(peak,'Patin'+leg))>.861);
     const axis=s.base==='split'?1:0;
     assert(Math.abs(p(peak,'Patin.G')[axis]-p(peak,'Patin.D')[axis])>1.68);
   }
   const run=construct([['triple','toe',key,'charlotte:RBO:3'],'sit']);
   check(run);
   assert(run.frames.every(f=>f.cam.every(Number.isFinite)));
   for(const next of aerials.keys())check(construct([[key,next]]));
 }
 assert.strictEqual(aerials.size,6);
 assert(!aerialData('butterfly:RBI')&&!aerialData('split:RFO')&&!aerialData('russian:LBI'));
 assert.strictEqual(appendStep(['hydro:RBI:3'],'split'),'split:RBI');
 assert.strictEqual(String(setStepEntry(['butterfly','threeEdge:RBO'],0,'RFO')),'butterfly:RFO,threeEdge:LBO');
 const run=construct([aerialPreset]);check(run);
 assert.strictEqual(run.duration,16.85);
 assert(maxError<.000002);
 console.log('OK',total,'poses de sauts chorégraphiques, 36 paires, erreur max. de trajectoire (mm)',(maxError*1000).toFixed(5));
}
