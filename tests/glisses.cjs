// Les mesures s'appuient sur les poses et les contacts réellement décodés.
function checkGlides(check){
 let variations=0,poses=0,drift=0,deepest=0;
 const edges=['LFO','LFI','RFO','RFI'];
 const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
 for(const base of ['eagle','bauer','besti'])for(const entry of edges)
 for(const arch of (base==='bauer'?[false,true]:[false]))for(let n=2;n<=10;n++){
   const seconds=n/2,key=glideKey({base,entry,seconds,arch});
   assert.strictEqual(glideKey(glideOptions(key)),key);
   const ex=expand([['lutz',key,'tw']]);
   check(layout(ex.ids,ex.connections));
   const c=info.clips[key],data=c.poseData||clip,blades=c.bladeData||marks;
   const joint=(i,name)=>c.offset+i*stride+10*boneIndex(name);
   const pt=(i,name)=>Array.from(data.subarray(joint(i,name),joint(i,name)+3));
   const front=entry[0]==='L'?'.G':'.D',back=front==='.G'?'.D':'.G';
   const s=front==='.G'?1:-1,e=entry[2]==='O'?1:-1;
   const pin=(i,leg)=>6*(c.sample+i)+(leg==='.G'?0:3);
   const yaw=(i,leg)=>{
     const j=joint(i,'Patin'+leg)+3,[a,b,z,w]=data.subarray(j,j+4);
     return Math.atan2(2*(w*z+a*b),1-2*(b*b+z*z));
   };
   assert.strictEqual(c.n,401+seconds*100);
   assert.strictEqual(String(c.start.state),String([s,1,e]));
   assert.strictEqual(String(c.end.state),String(c.start.state));
   assert.strictEqual(library.profiles[key].join(','),'pas'+entry+',pas'+entry);
   for(let i=0;i<c.n;i++){
     const a=pin(i,front),b=pin(i,back);
     assert(Math.abs(blades[a+2])<.0007&&blades[b+2]>-.0007,'contact '+key+' '+i);
     assert.strictEqual(blades[b+2]<.0007,i>=137&&i<=c.n-138,key+' appuis '+i);
     if(i>=200&&i<=c.n-201){
       poses++;
       const r1=Math.hypot(blades[a],blades[a+1]),r2=Math.hypot(blades[b],blades[b+1]);
       drift=Math.max(drift,Math.abs((r1-r2)-(base==='bauer'?e*.485:0)));
       assert(Math.cos(yaw(i,front)-yaw(i,back))<-.98,'orientation '+key);
       for(const leg of [front,back]){
         const j=pin(i,leg);
         const vx=blades[j]-blades[j-6],vy=blades[j+1]-blades[j-5];
         assert((vx*Math.sin(yaw(i,leg))-vy*Math.cos(yaw(i,leg)))*(leg===front?1:-1)>.024,'sens '+key);
         const hip=pt(i,'Cuisse'+leg),knee=pt(i,'Jambe'+leg),ankle=pt(i,'Patin'+leg);
         const reach=dist(hip,ankle);
         if(base==='besti'){
           deepest=Math.max(deepest,Math.abs(hip[2]-knee[2]));
           assert(hip[2]<=knee[2]&&knee[2]-hip[2]<.011,'cuisses '+key);
         }else if(base==='eagle'||leg===back)assert(reach>.85,'extension '+key);
         else assert(reach<.69,'jambe avant '+key);
       }
       if(base==='bauer'){
         const h=pt(i,'Tête')[2]-pt(i,'Bassin')[2];
         assert(arch?h<.415:h>.52,'cambrure '+key);
       }
     }
     if(i===0)continue;
     for(const side of ['.G','.D']){
       for(const [a,b,len] of [['Cuisse','Jambe',.438],['Jambe','Patin',.424],['Bras','Avant-bras',.288],['Avant-bras','Main',.25]]){
         assert(Math.abs(dist(pt(i,a+side),pt(i,b+side))-len)<.0001,'longueur '+key+' '+i);
       }
     }
     for(let j=c.offset+i*stride;j<c.offset+(i+1)*stride;j+=10){
       const k=j-stride;
       const dot=Math.abs(data[j+3]*data[k+3]+data[j+4]*data[k+4]+data[j+5]*data[k+5]+data[j+6]*data[k+6]);
       assert(Math.hypot(data[j]-data[k],data[j+1]-data[k+1],data[j+2]-data[k+2])<.065&&dot>Math.cos(3*rad),'continuité '+key+' '+i);
     }
   }
   variations++;
 }
 assert(drift<.0001);
 for(const id of ['eagle:LFO:3','bauer:RFO:0','besti:LFI:2:arch','bauer:LBO:3','eagle:RFI:2.4','bauer:LFO:3:arch:','bauer:LFO:5.5'])assert(!glideOptions(id));
 assert.strictEqual(appendStep(['threeEdge'],'bauer'),'bauer:LFI:3');
 assert.strictEqual(appendStep(['eagle:RFI:2'],'twEdge'),'twEdge:RFI');
 assert.strictEqual(String(setStepEntry(glidePreset,0,'RFI')),'eagle:RFI:3,bauer:RFI:3:arch,besti:RFI:3');
 const plan=construct([glidePreset]);check(plan);
 assert.strictEqual(plan.duration,21.36);
 assert(plan.frames.every(f=>f.support!==0&&f.cam.every(Number.isFinite)));
 check(construct([['triple','toe'],['eagle:RFO:2','threeEdge:RFO','bauer:LFI:2.5:arch'],'lutz','besti:RFI:2']));
 console.log('OK',variations,'glisses sur deux pieds,',poses,'poses tenues, écart des courbes (mm)',(drift*1000).toFixed(4),'écart vertical max. cuisses (mm)',(deepest*1000).toFixed(2));
}
