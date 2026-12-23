// Une seule tenue de référence par geste et par carre. Pendant la tenue,
// une rotation autour du centre commun transporte les os et les contacts.
const glidePreset=['eagle','bauer:LFO:3:arch','besti'];
const spiralPreset=['charlotte','yspiral','bspiral'];
const lowPreset=['hydro','threeEdge:LBI','lunge','slide','slide:LFO:3:double'];
const glideStart=base=>base==='hydro'?'LBI':'LFO';
function glideKey({base,entry,seconds,arch,double}){
 const suffix=arch?':arch':double?':double':'';
 return entry===glideStart(base)&&seconds===3&&!suffix?base:base+':'+entry+':'+seconds+suffix;
}
function glideOptions(id){
 if(typeof id!=='string')return null;
 const [base,entry=glideStart(base),count='3',style]=id.split(':');
 if(!Object.hasOwn(library.moves,base)||!info.clips[base].glide)return null;
 const g={base,entry,seconds:Number(count),arch:style==='arch',double:style==='double'};
 const allowed=info.clips[base].glide.spiral?/^[LR][FB][OI]$/:base==='hydro'?/^[LR]BI$/:/^[LR]F[OI]$/;
 if(!allowed.test(entry)||g.seconds<1||g.seconds>5||!Number.isInteger(2*g.seconds)||
    (g.double&&base!=='slide')||(g.arch&&base!=='bauer')||glideKey(g)!==id)return null;
 return g;
}
function glideInfo(id){
 const g=glideOptions(id);
 if(!g)return null;
 const {base,seconds,entry,arch}=g;
 const spec=info.clips[base].glide;
 const mid=2+seconds/2;
 const study=base==='charlotte'?[[1.17,'Bascule'],[mid,'Écart'],[seconds+2.78,'Retour']]:
   spec.grip?[[spec.grip.catchAt,spec.grip.twoAt?'1 main':'Prise'],...(spec.grip.twoAt?[[spec.grip.twoAt,'2 mains']]:[]),
     [mid,'Tenue'],[seconds+4-spec.grip.catchAt+.04,'Lâcher']]:null;
 const shown=base==='slide'?(g.double?'2 genoux':'1 genou'):base==='lunge'?'Fente':base==='hydro'?'Inclinaison':arch?'Cambrure':base==='besti'?'Flexion':'Tenue';
 const name=seconds.toFixed(1).replace('.0','').replace('.',',');
 return {...g,exit:entry,gliding:true,turn:name+' s · '+edgeName(entry),
   detail:g.double?'Deux genoux':info.clips[base].glide.detail,
   cues:study?[[.33,'Entrée'],...study,[3.76+seconds,'Sortie']]:[[.39,'Entrée'],[1.42,base==='hydro'?'Flexion':base==='slide'?'Descente':base==='lunge'?'Ouverture':'Appuis'],[2+seconds/2,shown],[3.67+seconds,'Sortie']]};
}
const edgeData=id=>stepData(id)||aerialData(id)||glideInfo(id);
function compatibleKey(data,code){
 if(data.aerial)return code.slice(1)===data.entry.slice(1)?aerialKey(data.base,code[0]):null;
 if(!data.gliding)return stepKey(data.base,code,data.turns);
 const id=glideKey({...data,entry:code});
 return glideOptions(id)?id:null;
}
function ensureGlides(keys){
 for(const id of new Set(keys)){
   if(Object.hasOwn(info.clips,id))continue;
   const opts=glideOptions(id);
   if(!opts)continue;
   const {base,entry,seconds,arch}=opts,inner=entry[2]==='I',mirror=entry[0]==='R';
   const native='L'+entry.slice(1);
   const suffix=arch?'-arch':opts.double?'-double':'';
   const source=native===glideStart(base)&&!suffix?base:'#glisse-'+base+'-'+native+suffix;
   const c=info.clips[source],spec=c.glide;
   const start=spec.begin*100,stop=spec.finish*100;
   const shift=seconds*100-(stop-start),n=c.n+shift;
   const data=new Float32Array(stride*n),contacts=new Float32Array(6*n);
   const rotation=spec.rate*rad*(inner?-1:1)*(entry[1]==='B'?-1:1)/100;
   for(let i=0;i<n;i++){
     const sourceIndex=i<=start?i:i<stop+shift?start:i-shift;
     projectSpin(c,sourceIndex,(i-sourceIndex)*rotation,mirror,data,contacts,i);
   }
   const end={...c.end,origin:rotate(...c.end.origin,shift*rotation),angle:c.end.angle+shift*rotation/rad};
   const phases=c.phases.map(([t,title])=>[t>spec.finish?t+shift/100:t,title]);
   info.clips[id]={...c,n,offset:0,sample:0,poseData:data,bladeData:contacts,phases,
     start:mirror?reflectAnchor(c.start):c.start,end:mirror?reflectAnchor(end):end};
   items[id]=[c.label,c.type,phases];
   library.profiles[id]=['pas'+entry,'pas'+entry];
 }
}

function editGlide(row,index,g){
 row.classList.add('stepRow','glideRow');
 const fields=document.createElement('fieldset');
 const controls={},spiral=info.clips[g.base].glide.spiral;
 function field(key,label,values,selected){
   const el=document.createElement('label'),select=document.createElement('select');
   el.textContent=label;el.append(select);fields.append(el);
   controls[key]=select;select.dataset.glide=key;
   select.setAttribute('aria-label',label+' · glisse '+(index+1));
   for(const [value,title] of values)select.add(new Option(title,value));
   select.value=String(selected);
   select.onchange=()=>{
     const code=controls.foot.value+(controls.direction?.value||g.entry[1])+(controls.edge?.value||g.entry[2]);
     draft=setStepEntry(draft,index,code);
     draft[index]=glideKey({...g,entry:code,seconds:Number(controls.time.value),arch:controls.arch?.value==='yes',double:controls.knees?.value==='2'});
     refreshDraft();
     $('draft').children[2*index].querySelector('[data-glide="'+key+'"]').focus();
   };
 }
 field('foot',spiral||g.base==='hydro'?'Appui':g.base==='slide'?'Pied d’entrée':'Pied avant',[['L','Gauche'],['R','Droit']],g.entry[0]);
 if(spiral){
   fields.classList.add('bauerFields');
   field('direction','Sens',[['F','Avant'],['B','Arrière']],g.entry[1]);
 }
 if(g.base!=='hydro')field('edge','Carre',[['O','Extérieure'],['I','Intérieure']],g.entry[2]);
 field('time','Tenue',Array.from({length:9},(_,i)=>[1+i/2,String(1+i/2).replace('.',',')+' s']),g.seconds);
 if(g.base==='slide'){
   fields.classList.add('bauerFields');
   field('knees','Genoux',[['1','Un'],['2','Deux']],g.double?2:1);
 }
 if(g.base==='bauer'){
   fields.classList.add('bauerFields');
   field('arch','Buste',[['no','Redressé'],['yes','Cambré']],g.arch?'yes':'no');
 }
 row.append(fields);
 const summary=document.createElement('footer');
 summary.textContent=edgePair(g)+' · '+g.detail+' · Total '+sec(g.seconds+4);
 row.append(summary);
}
