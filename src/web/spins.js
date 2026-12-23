// Les identifiants simples conservent leurs données originales, y compris sit.
// Une variante est calculée à la demande et ne crée aucune nouvelle figure.
const spinConfig=library.spins;
const baseHold=id=>info.clips[id]?.hold||spinConfig.holds[id];
function spinOptions(id){
 if(typeof id!=='string')return null;
 const [base,foot,count,speed,entry,...rest]=id.split(':');
 if(!Object.hasOwn(library.moves,base))return null;
 const native=baseHold(base);
 if(!native)return null;
 if(base===id)return {base,foot:native.foot,turns:native.turns,speed:100,entry:'front'};
 const turns=Number(count);
 if(rest.length||!['G','D'].includes(foot)||!(['front','back'].includes(entry)||entry==='fly'&&canFly(base))||
    !Number.isInteger(turns)||turns<1||turns>spinConfig.maxTurns||String(turns)!==count||
    !spinConfig.speeds.includes(+speed)||String(+speed)!==speed)return null;
 return {base,foot,turns,speed:+speed,entry};
}
function spinKey({base,foot,turns,speed,entry}){
 const original=baseHold(base);
 return foot===original.foot&&turns===original.turns&&speed===100&&entry==='front'?
    base:[base,foot,turns,speed,entry].join(':');
}
function spinTiming({base,turns,speed,entry,foot}){
 const h=baseHold(base),a=Math.round(100*h.start),b=Math.round(100*h.end);
 const steps=Math.round((b-a)*turns*100/(speed*h.turns));
 const lead=entry==='back'?info.clips['~'+foot]:null;
 const prefix=lead?lead.n-1:0;
 const diff=steps-(b-a),n=info.clips[base].n+prefix+diff;
 return {a,b,steps,lead,prefix,diff,n};
}
function reflectAnchor(a){
 return {...a,origin:[-a.origin[0],a.origin[1]],angle:-a.angle,curve:-a.curve,
   state:[-a.state[0],a.state[1],a.state[2]]};
}
const oppositeBone=info.names.map(name=>boneIndex(name.replace(/\.[GD]$/,s=>s==='.G'?'.D':'.G')));
// Lire l'angle réel du bassin et le dérouler en continu. Les tours ne sont
// jamais déduits d'un libellé et la phase de sortie reste celle du mouvement.
const spinAngles=new Map();
function readAngles(c){
 if(spinAngles.has(c))return spinAngles.get(c);
 const angles=[];
 for(let i=0;i<c.n;i++){
   const j=c.offset+i*stride+3,x=clip[j],y=clip[j+1],z=clip[j+2],w=clip[j+3];
   const angle=Math.atan2(2*(w*z+x*y),1-2*(y*y+z*z));
   angles.push(i?angles[i-1]+principal(angle-angles[i-1]):angle);
 }
 spinAngles.set(c,angles);
 return angles;
}
// Recaler les deux poses voisines dans le même repère avant interpolation
// pour conserver la longueur des segments, même loin du centre du pivot.
function sampleSpin(c,source,angle,mirror,data,contacts,out){
 const lo=Math.floor(source),f=source-lo,angles=readAngles(c);
 for(let pass=0;pass<=(f>0?1:0);pass++){
   const t=lo+pass;
   projectSpin(c,t,angle-angles[t],mirror,data,contacts,out,pass?f:0);
 }
}
// Replacer une pose et les deux traces autour du même axe vertical.
function projectSpin(c,t,r,mirror,data,contacts,out,f=0){
 const poses=c.poseData||clip,blades=c.bladeData||marks;
 const co=Math.cos(r),sn=Math.sin(r),pass=f!==0;
 const v=Math.cos(r*.5),u=Math.sin(r*.5),m=mirror?-1:1;
 const mix=(buf,j,value)=>{buf[j]=pass?buf[j]+(value-buf[j])*f:value};
 for(let b=0;b<info.names.length;b++){
   const i=c.offset+t*stride+10*(mirror?oppositeBone[b]:b),j=out*stride+10*b;
   mix(data,j,m*(co*poses[i]-sn*poses[i+1]));
   mix(data,j+1,sn*poses[i]+co*poses[i+1]);
   mix(data,j+2,poses[i+2]);
   const x=v*poses[i+3]-u*poses[i+4],y=m*(v*poses[i+4]+u*poses[i+3]);
   const z=m*(v*poses[i+5]+u*poses[i+6]),w=v*poses[i+6]-u*poses[i+5];
   const sign=pass&&x*data[j+3]+y*data[j+4]+z*data[j+5]+w*data[j+6]<0?-1:1;
   mix(data,j+3,sign*x);mix(data,j+4,sign*y);mix(data,j+5,sign*z);mix(data,j+6,sign*w);
   if(pass){
     const length=Math.hypot(data[j+3],data[j+4],data[j+5],data[j+6]);
     for(let s=3;s<7;s++)data[j+s]/=length;
   }
   for(let s=7;s<10;s++)mix(data,j+s,poses[i+s]);
 }
 for(const foot of [0,3]){
   const i=(c.sample+t)*6+(mirror?3-foot:foot),j=out*6+foot;
   mix(contacts,j,m*(co*blades[i]-sn*blades[i+1]));
   mix(contacts,j+1,sn*blades[i]+co*blades[i+1]);
   mix(contacts,j+2,blades[i+2]);
 }
}
function makeSpin(opts){
 const {base,foot,turns,speed}=opts,c=info.clips[base],native=baseHold(base);
 const {a,b,steps,lead,prefix,diff,n}=spinTiming(opts);
 const data=new Float32Array(n*stride),contacts=new Float32Array(n*6);
 const mirror=foot==='D',angles=readAngles(c),rate=2*pi*turns/steps;
 const adjust=turns!==native.turns||speed!==100;
 if(lead){
   data.set(clip.subarray(lead.offset,lead.offset+prefix*stride));
   contacts.set(marks.subarray(lead.sample*6,(lead.sample+prefix)*6));
 }
 // Adoucir le changement de vitesse sur 18 centièmes aux deux extrémités.
 // L'angle de sortie réintègre les éventuels arrondis de la tenue d'origine.
 const enterRate=angles[a]-angles[a-1],exitRate=angles[b+1]-angles[b];
 const residue=principal(angles[a]-angles[b]);
 for(let i=0;i<n-prefix;i++){
   let t=i<a?i:i>=a+steps?i-diff:a+(b-a)*((i-a)/steps);
   if(!adjust)t=i;
   let yaw=angles[t];
   if(adjust){
     if(i<a){
       const d=i-a;
       if(d>-18)yaw+=(rate-enterRate)*d*(1+d/18)**2;
     }else if(i<=a+steps)yaw=angles[a]+(i-a)*rate;
     else{
       const d=i-a-steps;
       if(d<18)yaw+=(rate-exitRate)*d*(1-d/18)**2+residue*(1-fade(0,18,d));
     }
   }
   sampleSpin(c,t,yaw,mirror,data,contacts,prefix+i);
 }
 const hold={...native,start:(prefix+a)/100,end:(prefix+a+steps)/100,turns,foot};
 const shifted=t=>(t*100+prefix+(t>=native.end?diff:0))/100;
 const phases=[...(lead?.phases||[]),...c.phases.filter(([t])=>t<native.start).map(([t,s])=>[shifted(t),s])];
 for(let k=0;k<turns;k++)phases.push([(prefix+a+Math.round(k*steps/turns))/100,'Tour '+(k+1)+' sur '+turns]);
 phases.push(...c.phases.filter(([t])=>t>=native.end).map(([t,s])=>[shifted(t),s]));
 if(c.low)phases.splice(phases.findIndex(([t])=>t>hold.end),0,[hold.end,'Position basse']);
 const out={...c,n,offset:0,sample:0,poseData:data,bladeData:contacts,hold,phases,
   start:lead?lead.start:mirror?reflectAnchor(c.start):c.start,end:mirror?reflectAnchor(c.end):c.end};
 for(const k of ['low','wide','center'])if(c[k])out[k]=c[k].map(shifted);
 return out;
}
// Les brouillons et l'historique ne conservent que les réglages, jamais les poses.
const activeSpins=new Set();
function prepareSpins(blocks){
 const keys=new Set(blocks.flat());
 for(const key of activeSpins)if(!keys.has(key)){
   delete info.clips[key];delete items[key];delete library.profiles[key];
   paths.delete(key+':0');activeSpins.delete(key);
 }
 for(const key of keys){
   if(Object.hasOwn(info.clips,key))continue;
   const opts=spinOptions(key)||positionOptions(key);
   if(!opts)throw Error('Réglages de pirouette invalides');
   const c=opts.positions||opts.entry==='fly'?makeCombination(asCombination(key)):makeSpin(opts);
   const profile=launchFoot(opts)==='G'?spinConfig.base:spinConfig.mirror;
   library.profiles[key]=[opts.entry==='back'?spinConfig.entryProfiles[opts.foot]:profile,profile];
   markGrips(c);info.clips[key]=c;items[key]=[c.label,c.type,c.phases];activeSpins.add(key);
 }
}
