// Mesures sur les données du lecteur, après réflexion et mise en piste.
function checkCourse(check){
 const isTurn=k=>['twEdge','threeEdge'].includes(stepData(k).base);
 const keys=[...stepKeys].filter(isTurn);
 assert.strictEqual(keys.length,40);
 const presets=[...new Set([...stepKeys].map(k=>{
   const step=stepData(k);return stepKey(step.base,'LFO',step.turns);
 }))];
 assert.strictEqual(presets.length,16);
 let minClearance=Infinity,worst=0,total=0;
 for(const key of keys){
   const c=info.clips[key],q=c.step,n=c.n;
   const [s,f,e]=c.start.state;
   const data=c.poseData||clip,blades=c.bladeData||marks;
   const k=i=>c.offset+i*stride,blade=i=>k(i)+10*(s>0?leftSkate:rightSkate);
   const pin=i=>(c.sample+i)*6+(s>0?0:3);
   const yaw=i=>{
     const [a,b,z,w]=data.subarray(blade(i)+3,blade(i)+7);
     return Math.atan2(2*(w*z+a*b),1-2*(b*b+z*z));
   };
   const end=n-101;
   const sign=s*f*e;
   let angle=0,progress=0;
   assert.strictEqual(String(c.end.state),String(q.turns?[s,f,e]:[s,-f,-e]));
   for(let i=0;i<n;i++){
     assert(Math.abs(blades[pin(i)+2])<.0007,'appui '+key);
     minClearance=Math.min(minClearance,blades[pin(i)+3*s+2]);
     assert(blades[pin(i)+3*s+2]>.035,'jambe libre '+key);
     if(!i)continue;
     if(i>100&&i<=end){
       const delta=sign*principal(yaw(i)-yaw(i-1));
       angle+=delta;
       if(q.turns){
         assert(delta>0&&delta<.11,'rotation continue '+key+' '+i);
         const advance=(data[k(i)+1]-data[k(i-1)+1])*(-f);
         progress+=advance;assert(advance>.005,'déplacement continu '+key+' '+i);
       }
     }
     for(const side of ['.G','.D']){
       for(const [a,b,len] of [['Cuisse','Jambe',.438],['Jambe','Patin',.424],['Bras','Avant-bras',.288],['Avant-bras','Main',.25]]){
         const u=k(i)+10*boneIndex(a+side),v=k(i)+10*boneIndex(b+side);
         const error=Math.abs(Math.hypot(data[u]-data[v],data[u+1]-data[v+1],data[u+2]-data[v+2])-len);
         assert(error<.0001,'longueur '+key+' '+a);
       }
     }
     for(let j=k(i);j<k(i+1);j+=10){
       const r=j-stride;
       const diff=Math.hypot(data[j]-data[r],data[j+1]-data[r+1],data[j+2]-data[r+2]);
       const dot=Math.abs(data[j+3]*data[r+3]+data[j+4]*data[r+4]+data[j+5]*data[r+5]+data[j+6]*data[r+6]);
       assert(diff<.08&&dot>Math.cos(6*rad),'articulation '+key+' '+i);
     }
   }
   if(q.turns){
     assert(progress>q.turns*1.65);
     worst=Math.max(worst,Math.abs(angle/(2*pi)-q.turns));
     assert.strictEqual(q.cues.length,q.turns+2);
     assert.strictEqual(n,221+60*q.turns);
     assert.strictEqual(stepKey('twEdge',q.entry,q.turns),key);
   }else{
     assert(Math.abs(angle-pi-54*rad)<.001,'sens du trois');
     const roll=i=>{const [a,b,z,w]=data.subarray(blade(i)+3,blade(i)+7);return 2*(w*b-a*z)};
     assert(roll(130)*e*s>.11&&roll(270)*e*s<-.11);
   }
   const ex=expand([['lutz',key,'tw']]);check(layout(ex.ids,ex.connections));
 }
 assert(worst<.0001);
 for(const prev of stepKeys)for(const opt of presets){
   if(!isTurn(prev)&&!isTurn(opt))continue;
   const next=appendStep([prev],opt),pair=expand([[prev,next]]);
   assert.strictEqual(stepData(next).turns,stepData(opt).turns);
   check(layout(pair.ids,pair.connections));total++;
 }
 const seq=makeStSq(routePreset);
 assert(isStepGroup(seq.steps)&&!isStepGroup(['twEdge','lutz']));
 assert.strictEqual(countMoves([seq,'tw']),routePreset.length+1);
 assert.strictEqual(String(setStepEntry(['threeEdge','twEdge:LBI:4'],0,'RBI')),'threeEdge:RBI,twEdge:RFO:4');
 const only=construct([seq]),full=construct([['triple','toe'],seq,'sit']);
 check(only);check(full);
 const entry=courseMetrics(only,0),inside=courseMetrics(full,1);
 assert(entry.steps.length===9&&entry.parts.length===17&&entry.start===0);
 assert(entry.length>42&&entry.width>18&&entry.meters>95&&entry.iceLength===54);
 assert(inside.start===Math.round(full.cells[1].start*100)&&inside.stop===Math.round(full.joins[1].start*100));
 assert(inside.steps.length===9&&Math.abs(inside.meters-entry.meters)<.01);
 assert(only.frames.every(v=>v.support!==0&&v.cam.every(Number.isFinite)));
 console.log('OK',keys.length,'variantes du trois et du twizzle,',total,'paires, garde min.',minClearance.toFixed(4),'m, erreur max.',worst.toFixed(7),'tour. StSq',only.duration,'s');
}
