// Une seule figure dans la case, avec une liste ordonnée de tenues.
// Les anciennes listes de figures restent des enchaînements en glisse.
const positionName=k=>positionTypes[k].name;
function positionOptions(id){
 if(typeof id!=='string'||!/^(?:F?C(?:Co|S|C|U|o)|C?L|U|Ch)Sp:/.test(id))return null;
 const fields=id.split(':');
 if(fields.length!==4)return null;
 const [code,foot,entry,body]=fields,positions=[],choreo=code==='ChSp';
 for(const [side,series] of body.split('/').entries()){
   const back=side%2===1;
   for(const text of series.split(',')){
     const [base,count,speed,...extra]=text.split('-');
     if(!Object.hasOwn(positionTypes,base)||extra.length!==(choreo?2:0))return null;
     const prev=positions.at(-1);
     if(prev?.base===base&&!!prev.back===back)return null;
     const opts=spinOptions([base,foot,count,speed,prev?'front':entry].join(':'));
     if(!opts)return null;
     const row={base,turns:opts.turns,speed:opts.speed,back};
     if(choreo){
       const [arms,cue]=extra;
       if(!armChoices(base).includes(arms)||!/^\d$/.test(cue)||+cue>opts.turns)return null;
       Object.assign(row,{arms,cue:+cue});
     }
     positions.push(row);
   }
 }
 const opts={foot,entry,positions};
 if(choreo)return positions.filter(p=>p.cue).length===1?{...opts,choreo}:null;
 return positions.length>1&&code===sequenceCode(opts)?opts:null;
}
function positionKey({foot,entry,positions,choreo=false}){
 if(positions[0].back){
   foot=opposite(foot);
   positions=positions.map(p=>({...p,back:!p.back}));
 }
 if(!choreo&&positions.length===1)return spinKey({...positions[0],foot,entry});
 const code=sequenceCode({entry,positions,choreo});
 const marked=Math.max(0,positions.findIndex(p=>p.cue));
 const body=positions.map((p,i)=>{
   const sep=i?(!!p.back===!!positions[i-1].back?',':'/'):'';
   const fields=[p.base,p.turns,p.speed];
   if(choreo)fields.push(p.arms||'base',i===marked?Math.min(p.turns,p.cue||Math.ceil(p.turns/2)):0);
   return sep+fields.join('-');
 }).join('');
 return [code,foot,entry,body].join(':');
}
function asCombination(k){
 const single=spinOptions(k);
 if(!single)return positionOptions(k);
 const {foot,entry,base,turns,speed}=single;
 return {foot,entry,positions:[{base,turns,speed}]};
}
const countMoves=blocks=>blocks.map(cellMoves).flat().reduce((n,k)=>n+(positionOptions(k)?.positions.length||1),0);
function positionPlan(opts){
 let cursor=0,total=0;
 const flight=opts.entry==='fly'?info.clips['^'+opts.positions[0].base]:null;
 const reverse=launchFoot(opts)!==opts.foot;
 const rows=reverse?opts.positions.map(p=>({...p,back:!p.back})):opts.positions;
 const parts=rows.map((p,i)=>{
   const {base,turns,speed,back=false}=p;
   const settings={base,turns,speed,entry:i||flight?'front':opts.entry,foot:bearing(opts.foot,opts.positions[i])};
   const {a,prefix,steps,n}=spinTiming(settings);
   const from=rows[i-1];
   const link=!from?null:!!from.back!==back?transferLink(from,p):
     back?info.clips['!change-'+from.base+'-'+base]:info.clips['%'+from.base+'_'+base];
   const start=i?cursor+link.n-1:flight?flight.n-1:prefix+a,end=start+steps;
   const offset=back?start:start-(prefix+a);
   cursor=end;
   total=offset+(back?backTiming(base,steps,i===opts.positions.length-1).n:n);
   return {base,settings,link,start,end,offset,steps,back};
 });
 return {n:total,parts,flight};
}
function skateAngle(c,i,mirror){
 const k=i*stride+10*(mirror?rightSkate:leftSkate)+3,d=c.poseData;
 return Math.atan2(2*(d[k+3]*d[k+2]+d[k]*d[k+1]),1-2*(d[k+1]**2+d[k+2]**2));
}
function makeCombination(opts){
 const {n,parts,flight}=positionPlan(opts),mirror=launchFoot(opts)==='D';
 const data=new Float32Array(n*stride),contacts=new Float32Array(n*6);
 const phases=[],holds=[],changes=[],windows=[];
 let previous,first,offset=0;
 for(const [idx,part] of parts.entries()){
   const {base,settings,link,start,end}=part;
   const last=idx===parts.length-1,delta=part.offset;
   const c=part.back?backSpin(part,mirror,last):makeSpin(settings);
   const anchor=start-delta;
   if(!idx){
     first=c;
     if(flight)offset=flyFrames(flight,c,anchor,mirror,data,contacts);
   }else{
     // Les mouvements locaux sont exprimés sans le lacet du patin.
     // Intégrer la vitesse des lames au lieu d'interpoler leurs orientations
     // absolues, qui pourraient faire revenir le personnage en sens inverse.
     const i=parts[idx-1].end,old=i-parts[idx-1].offset;
     const priorRight=previous.hold.foot==='D',nextRight=c.hold.foot==='D';
     const yaw=skateAngle(previous,old,priorRight);
     const next=skateAngle(c,anchor,nextRight);
     const v0=principal(yaw-skateAngle(previous,old-1,priorRight));
     const v1=principal(skateAngle(c,anchor+1,nextRight)-next);
     const angle=yaw+offset,steps=link.n-1;
     const change={start:i/100,end:start/100,from:parts[idx-1].base,to:base};
     if(link.gate){
       offset=principal(transferFrames(link,angle,v0,v1,mirror,data,contacts,i)-next);
       const gateStart=i+link.take.n-1;
       change.transfer={from:previous.hold.foot,to:c.hold.foot,
         begin:(gateStart+link.gate.begin)/100,end:(gateStart+link.gate.finish)/100};
       phases.push([i/100,'Préparation du transfert'],[(gateStart+link.gate.begin)/100,'Changement de pied'],
         [(gateStart+link.gate.finish+1)/100,'Reprise sur un pied']);
     }else{
       offset=principal(runArc(link,angle,v0,v1,mirror,data,contacts,i)-next);
       phases.push([i/100,'Changement de position']);
     }
     changes.push(change);
   }
   const lo=idx||flight?anchor:0,hi=last?c.n-1:end-delta;
   for(let j=lo;j<=hi;j++)projectSpin(c,j,offset,false,data,contacts,j+delta);
   if(!idx&&flight)phases.push(...flight.phases);
   else if(!idx)phases.push(...c.phases.filter(([t])=>t<c.hold.start));
   for(let k=0;k<settings.turns;k++){
     phases.push([(start+Math.round(k*(end-start)/settings.turns))/100,'Tour '+(k+1)+' sur '+settings.turns]);
   }
   if(last)for(const [t,name] of c.phases)if(t>=c.hold.end)phases.push([(Math.round(100*t)+delta)/100,name]);
   holds.push({...c.hold,base,start:start/100,end:end/100,speed:settings.speed});
   const view=c.low||c.wide;
   if(view){
     const rise=link?.gate?start-link.place.n+1:parts[idx-1]?.end;
     const leave=parts[idx+1]?.link;
     const lower=leave?.gate?end+leave.take.n-1:parts[idx+1]?.start;
     const ramp=idx?[rise/100,start/100]:flight?
        [base==='sit'?flight.flight[0][1]-.06:1.28,start/100]:view.slice(0,2);
     const fall=last?view.slice(2).map(t=>t+delta/100):[end/100,lower/100];
     windows.push({low:!!c.low,horizontal:!!c.hold.horizontal,range:[...ramp,...fall]});
   }
   previous=c;
 }
 const end={...previous.end,origin:rotate(...previous.end.origin,offset),angle:previous.end.angle+offset/rad};
 const enter=flight?[flight.flight[0][1],parts[0].start/100]:first.center.slice(0,2);
 const center=[...enter,...previous.center.slice(2).map(t=>t+parts.at(-1).offset/100)];
 const code=sequenceCode(opts);
 const pair=holds.map(h=>h.base).join(',');
 const label=opts.choreo?'Pirouette chorégraphique':flight?flyNames[code]||'Combinée sautée':code==='LSp'?'Cambrée et Biellmann':
     pair==='yspin,ispin'?'Du Y au I':pair==='ispin,yspin'?'Du I au Y':
     code==='USp'?'Variations debout':code==='CLSp'?'Cambrée avec transfert':transferNames[code]||'Pirouette combinée';
 const result={label,code,type:'Rotation sur place',phases,n,start:first.start,end,
         ...(flight?flightDetails(opts,flight):{}),
         offset:0,sample:0,poseData:data,bladeData:contacts,holds,changes,windows,center};
 if(opts.choreo)applyChoreo(result,opts);
 return result;
}
