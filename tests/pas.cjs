// Mesures sur les données effectivement lues, après réflexion. Les codes
// des carres sont contrôlés par la direction et l'inclinaison des lames.
function checkSteps(check){
 const entryStates=['LFO','LFI','LBO','LBI','RFO','RFI','RBO','RBI'];
 const families=['bracket','rocker','counter','loop','choctaw','mohawk','changeedge','chasse'];
 const state=code=>Array.from(code,c=>'LFO'.includes(c)?1:-1);
 let pairs=0,clearance=Infinity,worst=0,longest=0;
 function crossing(xy){
   const orient=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);
   const cuts=[];
   for(let i=1;i<xy.length;i++)for(let j=i+2;j<xy.length;j++){
     const a=xy[i-1],b=xy[i],c=xy[j-1],d=xy[j];
     if(orient(a,b,c)*orient(a,b,d)<0&&orient(c,d,a)*orient(c,d,b)<0)cuts.push([i,j]);
   }
   return cuts;
 }
 assert.strictEqual(stepKeys.size,120);
 for(const base of families)for(const edge of entryStates){
   const key=stepKey(base,edge),c=info.clips[key],q=c.step;
   const d=c.poseData||clip,blades=c.bladeData||marks;
   const n=c.n,m=(n-1)/2;
   const [s,f,e]=state(edge);
   const exchange=['choctaw','mohawk','chasse'].includes(base);
   const target=[exchange?-s:s,['loop','changeedge','chasse'].includes(base)?f:-f,
     ['bracket','choctaw','changeedge','chasse'].includes(base)?-e:e];
   const leg=s=>s===1?leftSkate:rightSkate;
   const j=(i,s)=>c.offset+i*stride+10*leg(s);
   const pin=(i,s)=>6*(c.sample+i)+(s===1?0:3);
   const yaw=(i,s)=>{
     const k=j(i,s)+3;
     return Math.atan2(2*(d[k+3]*d[k+2]+d[k]*d[k+1]),1-2*(d[k+1]**2+d[k+2]**2));
   };
   const pos=(i,s)=>[blades[pin(i,s)],blades[pin(i,s)+1]];
   function edgeAt(i,sign,travel,side){
     const u=j(i,sign),k=u+3;
     const incl=2*(d[k+3]*d[k+1]-d[k]*d[k+2]);
     assert(incl*side*sign>.12,key+' inclinaison '+i);
     const a=yaw(i,sign);
     const p=pos(i-1,sign),q=pos(i+1,sign);
     const forward=(q[0]-p[0])*Math.sin(a)-(q[1]-p[1])*Math.cos(a);
     assert(forward*travel>.019,key+' sens '+i);
   }
   assert.strictEqual(q.entry,edge);
   assert.strictEqual(String(state(q.exit)),String(target));
   assert.strictEqual(String(c.start.state),String(state(edge)));
   assert.strictEqual(String(c.end.state),String(target));
   assert.strictEqual(q.cues[1][0],m/100);
   for(const [a,b,v] of [[15,75,[s,f,e]],[n-76,n-16,target]]){
     assert(principal(yaw(b,v[0])-yaw(a,v[0]))*v[0]*v[1]*v[2]>.245,key+' lobe');
     edgeAt(a,...v);edgeAt(b,...v);
   }
   let spin=0;
   for(let i=0;i<n;i++){
     const both=exchange&&Math.abs(i-m)<=2;
     const support=i<m?s:target[0];
     assert(Math.abs(blades[pin(i,support)+2])<.0007,key+' contact '+i);
     const rise=blades[pin(i,-support)+2];
     assert.strictEqual(rise<.0007,both,key+' transfert '+i);
     if(!exchange){
       clearance=Math.min(clearance,rise);assert(rise>.035,key+' pied libre');
     }
     if(i===0)continue;
     spin+=principal(yaw(i,s)-yaw(i-1,s));
     for(let k=c.offset+i*stride;k<c.offset+(i+1)*stride;k+=10){
       const l=k-stride;
       const diff=Math.hypot(d[k]-d[l],d[k+1]-d[l+1],d[k+2]-d[l+2]);
       worst=Math.max(worst,diff);
       const dot=Math.abs(d[k+3]*d[l+3]+d[k+4]*d[l+4]+d[k+5]*d[l+5]+d[k+6]*d[l+6]);
       assert(diff<.12&&dot>Math.cos(6*rad),key+' rupture '+i);
     }
     for(const side of ['.G','.D']){
       for(const [a,b,len] of [['Cuisse','Jambe',.438],['Jambe','Patin',.424],['Bras','Avant-bras',.288],['Avant-bras','Main',.25]]){
         const u=c.offset+i*stride+10*boneIndex(a+side),v=c.offset+i*stride+10*boneIndex(b+side);
         const error=Math.abs(Math.hypot(d[u]-d[v],d[u+1]-d[v+1],d[u+2]-d[v+2])-len);
         longest=Math.max(longest,error);assert(error<.0001,key+' longueur '+i+' '+a+side+' '+error);
       }
     }
   }
   if(base==='loop'){
     const xy=Array.from({length:n},(_,i)=>pos(i,s));
     const cuts=crossing(xy);
     assert(cuts.length===1&&cuts[0][0]<m&&cuts[0][1]>m,key+' croisement');
     assert(Math.abs(cuts[0][1]-318)<=2);
     assert(spin*s*f*e>2*pi);
     for(let i=1;i<n-1;i+=3)edgeAt(i,s,f,e);
   }else if(base==='changeedge'){
     const k=j(m,s)+3;
     assert(Math.abs(d[k+3]*d[k+1]-d[k]*d[k+2])<.0001);
     assert(Math.abs(spin)<.001);
   }else if(exchange){
     const bladesAngle=Math.abs(principal(yaw(m,s)-yaw(m,-s)));
     if(base==='chasse'){
       assert(bladesAngle<.001);
       for(let i=m+24;i<=m+37;i++){
         const k=j(i,s)+3;
         assert(blades[pin(i,s)+2]>.105&&Math.hypot(d[k],d[k+1])<.001);
       }
     }else assert(bladesAngle>3.1);
     edgeAt(m-2,s,f,e);edgeAt(m+2,...target);
   }else{
     let pivot=0;
     for(let i=m-14;i<=m+15;i++)pivot+=principal(yaw(i,s)-yaw(i-1,s));
     assert(pivot*s*f*e*(base==='rocker'?1:-1)>2.94,key+' rotation');
   }
   const test=expand([['lutz',key,'tw']]);check(layout(test.ids,test.connections));
   for(const next of families){
     const list=[key,appendStep([key],next)],seq=expand([list]);
     assert.strictEqual(stepData(list[1]).entry,q.exit);
     const turn=info.clips[seq.connections[0]];
     assert(turn.kind==='onedge'&&turn.n===19);
     const plan=layout(seq.ids,seq.connections);
     check(plan);pairs++;
     assert.strictEqual(plan.parts[1].curve.turn,principal((turn.end.angle-turn.start.angle)*rad));
   }
 }
 const chain=construct([stepChain]);
 check(chain);
 assert.strictEqual(chain.duration,12.18);
 assert(chain.frames.every(f=>f.support===1&&f.cam.every(Number.isFinite)));
 const right=setStepEntry(stepChain,0,'RFI');
 assert.strictEqual(String(right),'rocker:RFI,counter:RBI,loop:RFI');
 assert(construct([right]).frames.every(f=>f.support===-1));
 assert.strictEqual(String(setStepEntry(['rocker','counter','loop'],0,'RFO')),'rocker:RFO,counter,loop');
 console.log('OK',families.length*entryStates.length,'pas et retournements,',pairs,'enchaînements sur la même carre. Garde libre min. (cm)',(clearance*100).toFixed(2),
   'déplacement max. / 10 ms (cm)',(worst*100).toFixed(2),'écart de longueur max. (mm)',(longest*1000).toFixed(4));
}
