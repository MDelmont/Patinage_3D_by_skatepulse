// Mesurer le contact dans les poses effectivement utilisées par le lecteur.
function checkStyles(check){
 let maxError=0,count=0;
 function validate(key){
   const opts=asCombination(key),launch=launchFoot(opts),s=launch==='G'?1:-1;
   assert.strictEqual(positionKey(opts),key);
   const seq=expand([['lutz',key,'tw']]);check(layout(seq.ids,seq.connections));
   const c=info.clips[key],d=c.poseData||clip,blades=c.bladeData||marks;
   assert.strictEqual(c.code,sequenceCode(opts));
   assert.strictEqual(c.holds.length,opts.positions.length);
   assert(c.phases.every(([t],i)=>i===0?t===0:t>c.phases[i-1][0]&&100*t<c.n),key);
   const idx=(i,k)=>c.offset+i*stride+boneIndex(k)*10;
   function world(i,bone,x,y,z){
     const n=idx(i,bone),a=d[n+3],b=d[n+4],h=d[n+5],w=d[n+6];
     const u=2*(b*z-h*y),v=2*(h*x-a*z),r=2*(a*y-b*x);
     return [d[n]+x+w*u+b*r-h*v,d[n+1]+y+w*v+h*u-a*r,d[n+2]+z+w*r+a*v-b*u];
   }
   function grip(i,side,hand){
     const palm=world(i,'Main.'+hand,0,-.017,-.080);
     const steel=world(i,'Patin.'+opposite(side),hand==='G'?.002:-.002,side===hand?.026:-.031,-.135);
     const error=Math.hypot(...palm.map((x,j)=>x-steel[j]));
     maxError=Math.max(error,maxError);
     assert(error<.00015,key+' prise '+i+' '+hand+' écart '+error);
   }
   const yaw=(i,k)=>{
     const j=idx(i,k)+3;
     return Math.atan2(2*(d[j+3]*d[j+2]+d[j]*d[j+1]),1-2*(d[j+1]**2+d[j+2]**2));
   };
   const end=Math.round(c.holds.at(-1).end*100);
   for(let i=1;i<c.n;i++){
     if(i>(opts.entry==='back'?480:300)&&i<=end){
       const speed=s*principal(yaw(i,'Bassin')-yaw(i-1,'Bassin'))/rad;
       assert(speed>2.9&&speed<9.5,key+' rotation '+i+' '+speed);
     }
     for(let k=0;k<stride;k+=10){
       const j=c.offset+i*stride+k,l=j-stride;
       const delta=Math.hypot(d[j]-d[l],d[j+1]-d[l+1],d[j+2]-d[l+2]);
       const dot=d[j+3]*d[l+3]+d[j+4]*d[l+4]+d[j+5]*d[l+5]+d[j+6]*d[l+6];
       assert(delta<.162&&Math.abs(dot)>Math.cos(8*rad),key+' rupture '+i+' '+k+' '+delta);
     }
   }
   for(const [j,h] of c.holds.entries()){
     const a=Math.round(100*h.start),z=Math.round(100*h.end),side=h.foot;
     assert.strictEqual(side,bearing(opts.foot,opts.positions[j]));
     const free=opposite(side);
     if(h.base==='biellmann'){
       for(let i=Math.round(h.catchAt*100);i<=z;i++){
         grip(i,side,free);
         if(i>=Math.round(h.twoAt*100))grip(i,side,side);
       }
     }
     let angle=0;
     for(let i=a;i<=z;i++){
       const l=6*(c.sample+i)+(side==='G'?0:3);
       assert(blades[l+2]<.0007&&Math.abs(Math.hypot(blades[l],blades[l+1])-.041)<.001);
       assert(blades[6*(c.sample+i)+(free==='G'?2:5)]>.025);
       const head=d[idx(i,'Tête')+2],hips=d[idx(i,'Bassin')+2];
       if(h.base==='layback')assert(head-hips<.42&&head-hips>.34);
       if(h.base==='biellmann')assert(d[idx(i,'Patin.'+free)+2]>head+.21);
       if(i>a)angle+=s*principal(yaw(i,'Patin.'+side)-yaw(i-1,'Patin.'+side));
     }
     assert(Math.abs(angle/(2*pi)-h.turns)<.0002);
   }
   count++;
 }
 const preset='LSp:G:front:layback-8-100,biellmann-3-100';
 validate(preset);
 const r=construct([preset]);assert.strictEqual(r.duration,19.62);
 const h=r.parts[0].c.holds[1];assert.strictEqual(h.catchAt,10.73);assert.strictEqual(h.twoAt,11.27);
 for(const foot of ['G','D'])for(const base of ['layback','biellmann']){
   for(const entry of ['front','back'])for(const [turns,speed] of [[1,80],[3,100],[8,120]]){
     validate(spinKey({base,foot,entry,turns,speed}));
   }
   for(const next of Object.keys(positionTypes))for(const back of [false,true]){
     if(base===next&&!back)continue;
     for(const reverse of [false,true]){
       const ids=reverse?[next,base]:[base,next];
       const positions=ids.map((k,i)=>({base:k,turns:2,speed:i?80:120,back:i>0&&back}));
       validate(positionKey({foot,entry:reverse?'back':'front',positions}));
     }
   }
   validate(positionKey({foot,entry:'fly',positions:[
    {base:'camel',turns:3,speed:120},{base,turns:3,speed:80},{base:'sit',turns:2,speed:100,back:true}]}));
 }
 validate('FCCoSp:D:fly:camel-3-100/sit-3-100,layback-4-100,biellmann-3-100');
 prepareSpins(['sit']);
 console.log('OK',count,'variations debout. Écart maximal paume / lame en mm',1000*maxError);
}
