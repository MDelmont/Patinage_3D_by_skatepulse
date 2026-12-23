// Mesures sur les données du lecteur après combinaison, miroir et réglage
// de la vitesse. Les temps de contact englobent la montée et la descente.
function checkExtensions(check){
 let maxError=0,minY=Infinity,minI=Infinity,count=0,gestures=0;
 function validate(key){
   const opts=asCombination(key);
   assert.strictEqual(positionKey(opts),key);
   const seq=expand([['triple','toe',key],'arab']);
   check(layout(seq.ids,seq.connections));
   const c=info.clips[key],d=c.poseData||clip,blades=c.bladeData||marks;
   const idx=(i,k)=>c.offset+i*stride+boneIndex(k)*10;
   assert(c.phases.every(([t],i)=>i===0?t===0:t>c.phases[i-1][0]&&100*t<c.n),key);
   assert.strictEqual(c.code,sequenceCode(opts));
   const xyz=(i,bone,x=0,y=0,z=0)=>{
     const n=idx(i,bone),a=d[n+3],b=d[n+4],h=d[n+5],w=d[n+6];
     const u=2*(b*z-h*y),v=2*(h*x-a*z),r=2*(a*y-b*x);
     return [d[n]+x+w*u+b*r-h*v,d[n+1]+y+w*v+h*u-a*r,d[n+2]+z+w*r+a*v-b*u];
   };
   const dist=(a,b)=>Math.hypot(...a.map((v,j)=>v-b[j]));
   function handContact(h,hand,start,end){
     const free=opposite(h.foot);
     for(let i=Math.round(100*start);i<=Math.round(100*end);i++){
       const palm=xyz(i,'Main.'+hand,0,-.017,-.080);
       const boot=xyz(i,'Jambe.'+free,hand==='G'?.045:-.045,0,-.424+(hand===free?.048:.024));
       const error=dist(boot,palm);
       maxError=Math.max(error,maxError);
       assert(error<.00015,key+' prise '+i+' '+hand+' écart '+error);
     }
   }
   for(const [j,h] of c.holds.entries()){
     const side=h.foot,free=opposite(side),from=Math.round(100*h.start),to=Math.round(100*h.end);
     assert.strictEqual(side,bearing(opts.foot,opts.positions[j]));
     if(h.cuff){
       if(h.catchAt)handContact(h,free,h.catchAt,h.releaseAt);
       else assert(j&&c.holds[j-1].cuff&&c.holds[j-1].foot===side);
       if(h.base==='ispin')handContact(h,side,h.twoAt,h.end+h.start-h.twoAt);
       if(j&&isExtension(c.holds[j-1].base)&&c.holds[j-1].foot===side){
         assert(!h.catchAt);
         assert.strictEqual(from-Math.round(100*c.holds[j-1].end),112);
       }
     }
     let angle=0;
     const yaw=i=>{
       const a=xyz(i,'Patin.'+side),b=xyz(i,'Patin.'+side,1);
       return Math.atan2(b[1]-a[1],b[0]-a[0]);
     };
     for(let i=from;i<=to;i++){
       const n=(c.sample+i)*6+(side==='G'?0:3);
       assert(blades[n+2]<.0007&&Math.abs(Math.hypot(blades[n],blades[n+1])-.041)<.001);
       assert(blades[(c.sample+i)*6+(free==='G'?2:5)]>.025);
       if(i>from)angle+=principal(yaw(i)-yaw(i-1));
       if(h.cuff){
         const hip=xyz(i,'Cuisse.'+free),boot=xyz(i,'Patin.'+free),length=dist(boot,hip);
         const elevation=Math.asin((boot[2]-hip[2])/length)/rad;
         assert(length>.861&&length<.863,key+' jambe pliée');
         if(h.base==='ispin'){minI=Math.min(minI,elevation);assert(elevation>78)}
         else{minY=Math.min(minY,elevation);assert(elevation>42&&elevation<56)}
       }
     }
     assert(Math.abs(Math.abs(angle)/(2*pi)-h.turns)<.0002);
   }
   for(let i=1;i<c.n;i++){
     for(let j=c.offset+i*stride;j<c.offset+(i+1)*stride;j+=10){
       const l=j-stride,delta=Math.hypot(d[j]-d[l],d[j+1]-d[l+1],d[j+2]-d[l+2]);
       const dot=d[j+3]*d[l+3]+d[j+4]*d[l+4]+d[j+5]*d[l+5]+d[j+6]*d[l+6];
       assert(delta<.162&&Math.abs(dot)>Math.cos(8*rad),key+' rupture '+i+' '+(j-c.offset)%stride+' '+delta);
     }
   }
   if(c.choreo){
     const h=c.holds.find(h=>h.cue);
     assert.strictEqual(c.holds.filter(h=>h.cue).length,1);
     assert(Math.abs(c.beat-(h.start+(h.end-h.start)*(h.cue-.5)/h.turns))<.00501);
     const original=makeCombination({...opts,choreo:false});
     assert.strictEqual(original.n,c.n);
     assert(original.bladeData.every((x,j)=>x===c.bladeData[j]));
     for(const h of c.holds){
       const a=Math.round(100*h.start),b=Math.round(100*h.end);
       let diff=0;
       for(let i=a;i<=b;i++){
         for(const side of ['G','D']){
           const base=idx(i,'Main.'+side);
           const moved=dist(xyz(i,'Main.'+side),original.poseData.slice(base,base+3));
           if(h.arms==='base'||h.base==='yspin'&&side!==h.foot||i===a||i===b)assert.strictEqual(moved,0);
           diff=Math.max(diff,moved);
           for(const [k,l] of [['Bras.','Avant-bras.'],['Avant-bras.','Main.']]){
             const u=idx(i,k+side),v=idx(i,l+side);
             const before=dist(original.poseData.slice(u,u+3),original.poseData.slice(v,v+3));
             const after=dist(xyz(i,k+side),xyz(i,l+side));
             assert(Math.abs(before-after)<.000002,key+' longueur de bras');
           }
         }
       }
       if(h.arms!=='base'){gestures++;assert(diff>.055,key+' bras figé')}
     }
   }
   count++;
 }
 for(const foot of ['G','D'])for(const base of ['yspin','ispin']){
   for(const entry of ['front','back'])for(const [turns,speed] of [[1,80],[3,100],[8,120]]){
     validate(spinKey({base,foot,entry,turns,speed}));
   }
   for(const next of ['yspin','ispin','upright','camel','sit'])for(const back of [false,true]){
     if(!back&&base===next)continue;
     const positions=[{base,turns:2,speed:80},{base:next,turns:2,speed:120,back}];
     validate(positionKey({foot,entry:'front',positions}));
   }
 }
 for(const foot of ['G','D'])for(const base of Object.keys(positionTypes)){
   for(const arms of armChoices(base)){
     const positions=[{base,turns:3,speed:120,arms,cue:1}];
     validate(positionKey({foot,positions,choreo:true,entry:'front'}));
   }
 }
 validate(choreoPreset);
 validate('ChSp:D:back:camel-3-100-wave-0/sit-3-100-reach-0,upright-3-80-open-2');
 validate('ChSp:D:fly:camel-3-100-wave-0,ispin-3-100-base-0,yspin-2-120-open-2');
 validate('ChSp:G:front:yspin-3-100-wave-0,ispin-3-100-base-0,yspin-3-100-open-1/ispin-2-80-base-0');
 for(const bad of ['ispin-2-80-open-1','yspin-3-100-unknown-1','sit-2-100-wave-0','sit-1-80-wave-2',
       'upright-4-120-wave-1,yspin-2-100-open-1','camel-2-120','sit-2-80-wave-NaN']){
   assert.strictEqual(positionOptions('ChSp:G:front:'+bad),null);
 }
 prepareSpins(['sit']);
 console.log('OK',count,'essais Y, I et ChSp,',gestures,'gestes. Élévations min.',minY.toFixed(2),minI.toFixed(2),'degrés. Écart max. main / bottine en mm',maxError*1000);
}
