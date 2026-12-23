// Le pied enregistré est celui de la première position tenue. En allongée
// sautée la patineuse quitte la glace sur l'autre pied et tourne en arrière
// sur la lame qui reçoit le saut. Ce ciseau n'est pas un transfert entre tenues.
const canFly=base=>Object.hasOwn(library.flights,'^'+base);
const fliesAcross=(base,entry)=>entry==='fly'&&base==='camel';
function launchFoot(opts){
 const first=opts.base||opts.positions[0].base;
 return fliesAcross(first,opts.entry)?opposite(opts.foot):opts.foot;
}
function sequenceCode({entry,positions,choreo}){
 if(choreo)return 'ChSp';
 const variants=positions.some(p=>styleOf(p.base));
 if(variants&&positions.every(p=>parentPosition(p.base)==='upright')){
   const arch=positions.some(p=>p.base==='layback')&&positions.every(p=>p.base==='layback'||p.base==='biellmann');
   return (positions.some(p=>p.back)?'C':'')+(arch?'LSp':'USp');
 }
 const base=positions.length===1?info.clips[positions[0].base].code:
      positions.some(p=>p.back)?technicalCode(positions):'CoSp';
 return (entry==='fly'?'F':'')+base;
}
const flyNames={FSSp:'Assise sautée',FCSp:'Allongée sautée'};
function entryOptions(base){
 const list=[['front','En avant'],['back','En arrière']];
 if(canFly(base))list.push(['fly','Sautée']);
 return list;
}
function describeFlight(opts){
 const start=launchFoot(opts),end=opts.foot;
 return 'Appel '+(start==='G'?'gauche':'droit')+' → réception '+(end==='G'?'gauche':'droite');
}
function changeEntry(opts,entry){
 // En changeant de variante, conserver le sens choisi et inverser si
 // nécessaire tous les appuis de la combinaison, y compris les transferts.
 const turn=launchFoot(opts);
 opts.entry=entry;
 if(launchFoot(opts)!==turn)opts.foot=opposite(opts.foot);
}
// Raccorder la vitesse de la première tenue sur les 24 derniers centièmes.
// Seule la fin de la stabilisation est ajustée. Le vol reste identique.
function flyFrames(source,c,anchor,mirror,data,contacts){
 const right=c.hold.foot==='D',a=skateAngle(c,anchor,right);
 const speed=principal(skateAngle(c,anchor+1,right)-a)*(mirror?-1:1);
 const delta=speed-source.rate*rad/100;
 for(let j=0;j<source.n-1;j++){
   const d=j+1-source.n;
   projectSpin(source,j,d>-24?delta*d*(1+d/24)**2:0,mirror,data,contacts,j);
 }
 return -a;
}
function flightDetails(opts,source){
 const foot=launchFoot(opts),[off,land]=source.flight[0];
 return {flight:source.flight,hits:[[off,foot],[land,opts.foot]],
         start:foot==='D'?reflectAnchor(source.start):source.start,
         takeoff:foot,arrival:opts.foot,review:[
           ['prep','Appel',off],['air','Vol',Math.round((off+land)*50)/100],['land','Réception',land]
         ]};
}
// Une seule tenue après le saut. Choisir, dans le premier tour, l'image où
// la jambe libre se détache du corps dans la vue de suivi. Tenir compte du
// tracé de la case et de l'angle choisi à la souris.
function profileTime(seg,h){
 if(mode!==0||(!styleOf(h.base)&&(!seg.c.review||seg.c.holds.length>1)))return h.start;
 const lo=Math.round(h.start*100),hi=lo+Math.floor((h.end-h.start)*100/h.turns);
 const first=Math.round(seg.start*100),data=seg.c.poseData||clip;
 let best=-Infinity,at=lo;
 for(let i=lo;i<hi;i++){
   const f=run.frames[first+i],az=f.cam[4]-2.37-.32*f.wide+offset-f.tr[2];
   const hip=seg.c.offset+i*stride+10*boneIndex('Cuisse.'+opposite(h.foot));
   const skate=seg.c.offset+i*stride+10*(h.foot==='G'?rightSkate:leftSkate);
   const dx=data[skate]-data[hip],dy=data[skate+1]-data[hip+1];
   const projection=Math.abs(dx*Math.sin(az)-dy*Math.cos(az));
   const facing=(dx*Math.cos(az)+dy*Math.sin(az))*(h.base==='sit'?1:-1);
   let score=projection+.27*facing;
   if(h.cuff){
     const n=seg.c.offset+i*stride+10*(h.foot==='G'?leftSkate:rightSkate)+3;
     const angle=Math.atan2(2*(data[n+3]*data[n+2]+data[n]*data[n+1]),1-2*(data[n+1]**2+data[n+2]**2));
     score=Math.cos(angle-pi/2+(h.foot==='G'?1:-1)*(h.base==='yspin'?.32:-.56)-az);
   }
   if(score>best){best=score;at=i}
 }
 return at/100;
}
function flyTiming(opts){
 const plan=positionPlan({...opts,positions:[opts]});
 return {steps:plan.parts[0].steps,n:plan.n};
}
// Deux raccourcis du catalogue vers des réglages modifiables. Les images
// des cartes proviennent des deux entrées, sans stocker de figure complète.
function initFlyingCards(){
 const keys=['sit','camel'].map(base=>spinKey({base,foot:base==='sit'?'G':'D',
     turns:spinConfig.flyTurns,speed:100,entry:'fly'}));
 prepareSpins(keys);
 for(const key of keys)activeSpins.delete(key);
 return keys;
}
