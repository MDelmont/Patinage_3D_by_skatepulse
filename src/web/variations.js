// Chemins communs pour les variantes de la position debout. Les liens ne
// contiennent que des références aux séquences, sans dupliquer les images.
const positionTypes={...spinConfig.positions,...spinConfig.variations};
const styleOf=id=>spinConfig.variations[id];
const parentPosition=id=>styleOf(id)?.parent||id;
function styleLinks(){
 const clips=info.clips;
 const chain=parts=>({parts,n:1+parts.reduce((s,p)=>s+p.clip.n-1,0)});
 const source=(k,reverse=false)=>({clip:clips[k],reverse});
 for(const back of [false,true]){
   const prefix=back?'back-':'front-';
   const path=k=>(styleOf(k)?.path||[]).map(t=>'&'+prefix+t);
   const rev=items=>items.slice().reverse().map(k=>source(k,true));
   for(const base of Object.keys(spinConfig.variations)){
     const steps=path(base),anchor=parentPosition(base);
     const last=clips[steps.at(-1)];
     if(back)clips['!hold-'+base]={n:1,offset:last.offset+(last.n-1)*stride,sample:last.sample+last.n-1};
     clips['!out-'+prefix+base]=chain([...rev(steps),source('!out-'+prefix+anchor)]);
     clips['!in-'+prefix+base]=chain([source('!in-'+prefix+anchor),...steps.map(k=>source(k))]);
   }
   const id=(a,b)=>back?'!change-'+a+'-'+b:'%'+a+'_'+b;
   for(const a of Object.keys(positionTypes))for(const b of Object.keys(positionTypes)){
     if(a===b||(!styleOf(a)&&!styleOf(b)))continue;
     const leave=path(a),enter=path(b),pa=parentPosition(a),pb=parentPosition(b);
     while(leave.length&&leave[0]===enter[0]){leave.shift();enter.shift()}
     const middle=pa===pb?[]:[source(id(pa,pb))];
     clips[id(a,b)]=chain([...rev(leave),...middle,...enter.map(k=>source(k))]);
   }
 }
}
const isExtension=id=>id==='yspin'||id==='ispin';
function markGrips(c){
 if(c.hold&&styleOf(c.base)){
   c.holds=[{...c.hold,base:c.base}];c.changes=[];
 }
 if(!c.holds)return c;
 const lift=info.clips['&front-lift'],side=info.clips['&front-side'],vertical=info.clips['&front-vertical'];
 // Le chemin Y ↔ I garde la première main sur la bottine du début
 // à la fin de la série. Un changement de pied rompt la prise.
 let anchor=null;
 for(const [j,h] of c.holds.entries()){
   if(isExtension(h.base)){
     const up=h.base==='ispin',length=up?vertical.n-1:0;
     const duration=length+side.n-1-side.gripFrame;
     h.cuff=true;
     if(!anchor||anchor.foot!==h.foot){
       anchor=h;
       h.catchAt=(Math.round(100*h.start)-duration)/100;
       if(j)c.phases.push([h.catchAt,'Prise du patin']);
     }
     anchor.releaseAt=(Math.round(100*h.end)+duration)/100;
     if(up){
       h.twoAt=(Math.round(100*h.start)-length+vertical.gripFrame)/100;
       if(j)c.phases.push([h.twoAt,'Deux mains']);
     }
     continue;
   }
   anchor=null;
   if(h.base!=='biellmann')continue;
   const start=Math.round(h.start*100)-lift.n+1;
   h.catchAt=(start+lift.catchFrame)/100;
   h.twoAt=(start+lift.bothFrame)/100;
   if(j)c.phases.push([h.catchAt,'Prise de lame'],[h.twoAt,'Deux mains']);
 }
 c.phases.sort((a,b)=>a[0]-b[0]);
 return c;
}
// Orienter les arrêts manuels en vue Suivi, sans déplacer la caméra
// pendant la lecture. Les autres vues conservent le cadrage de l'utilisateur.
function reviewSpin(seg,h,time,beat=false){
 const at=seg.start+time;
 if(mode===0){
   const f=run.frames[Math.round(at*100)],d=seg.c.poseData||clip;
   const j=f.k+10*(h.foot==='G'?leftSkate:rightSkate)+3;
   const yaw=Math.atan2(2*(d[j+3]*d[j+2]+d[j]*d[j+1]),1-2*(d[j+1]**2+d[j+2]**2));
   const sign=h.foot==='G'?1:-1;
   let view=h.foot==='G'?-pi+.18:-.18;
   if(h.cuff)view=-pi/2+(time===h.twoAt?.25:-.8)*sign;
   if(beat&&['yspin','ispin','upright'].includes(h.base))view=-pi/2+(h.base==='ispin'?-.56:.32)*sign;
   offset=principal(f.tr[2]+yaw+view-f.cam[4]+2.37+.32*f.wide);
 }
 jump(at,false);
}
styleLinks();
for(const id of Object.keys(spinConfig.variations)){
 const c=info.clips[id];
 c.base=id;markGrips(c);
}
