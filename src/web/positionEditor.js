// Le programme garde un élément unique pour la pirouette. Les flèches
// internes déplacent les réglages avec la position correspondante.
const positionIDs=Object.keys(spinConfig.positions);
function sequenceValid(rows){
 return rows.every((p,i)=>!i||rows[i-1].base!==p.base||!!rows[i-1].back!==!!p.back);
}
function roomForDraft(){
 const replaced=editing<0?0:countMoves([ids[editing]]);
 return storeLimit-countMoves(ids)+replaced-countMoves(draft);
}
function commitPositions(i,opts){
 draft[i]=positionKey(opts);
 refreshDraft();
 const box=$('draft'),row=box.children[i*2];
 if(row.offsetHeight>box.clientHeight)box.scrollTop=row.offsetTop-box.offsetTop;
 else row.scrollIntoView({block:'nearest'});
}
function newSequence(){
 if(storeLimit-countMoves(ids)<positionIDs.length){message('Programme complet');return}
 const positions=positionIDs.map(base=>({base,turns:3,speed:100}));
 openCombo(-1,positionKey({foot:'G',entry:'front',positions}));
}
function newChoreo(){
 if(storeLimit-countMoves(ids)<countMoves([choreoPreset])){message('Programme complet');return}
 openCombo(-1,choreoPreset);
}
function newArch(){
 if(storeLimit-countMoves(ids)<2){message('Programme complet');return}
 openCombo(-1,positionKey({foot:'G',entry:'front',positions:['layback','biellmann'].map(base=>({base,turns:baseHold(base).turns,speed:100}))}));
}
function newTransfer(){
 if(storeLimit-countMoves(ids)<4){message('Programme complet');return}
 const positions=['camel','sit','sit','upright'].map((base,i)=>({base,turns:3,speed:100,back:i>=2}));
 openCombo(-1,positionKey({foot:'G',entry:'front',positions}));
}
function addPositionControls(row,i){
 const bar=document.createElement('section');
 bar.className='positionAdds';
 const previous=asCombination(draft[i]).positions.at(-1).base;
 const label=document.createElement('b');label.textContent='Même pirouette';bar.append(label);
 for(const base of Object.keys(positionTypes))if(base!==previous){
   const b=button(bar,'','Ajouter la position '+positionName(base).toLowerCase()+' sur le même pied',
     '+ '+positionName(base),()=>{
       const opts=asCombination(draft[i]);
       opts.positions.push({base,turns:styleOf(base)?baseHold(base).turns:3,speed:100,back:opts.positions.at(-1).back});
       commitPositions(i,opts);
       $('draft').children[i*2].querySelector('.positionAdds')?.scrollIntoView({block:'nearest'});
     });
   b.dataset.position=base;b.disabled=roomForDraft()<1;
 }
 const swap=button(bar,'swapFoot','Reprendre la dernière position sur l’autre pied','+ Changer de pied',()=>{
   const opts=asCombination(draft[i]),last=opts.positions.at(-1);
   opts.positions.push({...last,cue:0,back:!last.back});
   commitPositions(i,opts);
   $('draft').children[i*2].querySelector('.positionAdds')?.scrollIntoView({block:'nearest'});
 });
 swap.disabled=roomForDraft()<1;
 const choreo=asCombination(draft[i]).choreo;
 const convert=button(bar,'convert',choreo?'Revenir aux positions classiques et retirer les gestes et le repère':'Choisir les mouvements de bras et placer un repère musical',
    choreo?'Retirer la chorégraphie':'♪ Chorégraphier',()=>{
      commitPositions(i,{...asCombination(draft[i]),choreo:!choreo});
    });
 convert.setAttribute('aria-pressed',String(!!choreo));
 row.append(bar);
}
function mergeControl(line,i){
 const a=asCombination(draft[i-1]),b=asCombination(draft[i]);
 if(!a||!b||a.choreo&&b.choreo)return;
 const transfer=bearing(a.foot,a.positions.at(-1))!==b.foot;
 if(!transfer&&a.positions.at(-1).base===b.positions[0].base)return;
 const merge=button(line,'joinSpin','Réunir les positions en conservant la première entrée et le sens de rotation',transfer?'Changer de pied':'Même pirouette',()=>{
   draft.splice(i,1);
   const next=b.positions.map(p=>({...p,back:bearing(b.foot,p)!==a.foot}));
   commitPositions(i-1,{...a,choreo:a.choreo||b.choreo,positions:a.positions.concat(next)});
 });
 merge.dataset.merge=i;
}
function editPositions(row,index,opts){
 row.classList.add('spinRow','compound');
 const list=document.createElement('section');list.className='positionList';row.append(list);
 const header=document.createElement('section');header.className='poseControls';list.append(header);
 const total=document.createElement('output');
 const positions=opts.positions;
 const air=opts.entry==='fly';
 const marker=document.createElement('select');
 function updateCue(plan){
   marker.replaceChildren();
   for(const [j,p] of positions.entries()){
     p.cue=Math.min(p.cue,p.turns);
     const {start,end}=plan.parts[j];
     for(let k=1;k<=p.turns;k++){
       const seconds=(cueFrame(start,end,p.turns,k)/100).toFixed(2).replace('.',',');
       const label=(j+1)+' · '+positionName(p.base)+' · tour '+k+' · '+seconds+' s';
       marker.add(new Option(label,j+'-'+k,false,p.cue===k));
     }
   }
 }
 function update(){
   const plan=positionPlan(opts);
   if(opts.choreo)updateCue(plan);
   draft[index]=positionKey(opts);
   const turns=positions.reduce((n,p)=>n+p.turns,0);
   total.textContent=(air||opts.choreo?sequenceCode(opts)+' · ':'')+turns+(turns===1?' tour tenu · ':' tours tenus · ')+sec((plan.n-1)/100);
   if(opts.choreo&&turns<3)total.textContent+=' · Viser 3 tours consécutifs';
   refreshMergeControls();
 }
 function pick(parent,obj,key,title,options,pos=''){
   const label=document.createElement('label'),select=document.createElement('select');
   label.textContent=title;select.dataset.spin=key;
   select.setAttribute('aria-label',title+(pos?' · position '+pos:''));
   for(const [id,value] of options)select.add(new Option(value,id));
   select.value=String(obj[key]);
   select.onchange=()=>{
     if(key==='entry')changeEntry(opts,select.value);
     else obj[key]=typeof obj[key]==='number'?Number(select.value):select.value;
     if(key==='foot'||key==='entry')commitPositions(index,opts);
     else update();
   };
   label.append(select);parent.append(label);
 }
 pick(header,opts,'foot',air?'Réception':'Pied de départ',[['G','Gauche'],['D','Droit']]);
 pick(header,opts,'entry','Entrée',entryOptions(positions[0].base));
 if(opts.choreo){
   const tag=document.createElement('label');tag.className='musicCue';
   tag.textContent='♪ Temps fort';marker.dataset.spin='cue';
   marker.setAttribute('aria-label','Temps fort au milieu du tour, depuis le début de la pirouette');
   marker.onchange=()=>{
     const [j,k]=marker.value.split('-').map(Number);
     positions.forEach((p,i)=>p.cue=i===j?k:0);update();
   };
   tag.append(marker);list.append(tag);
 }
 if(air){
   const note=document.createElement('section');
   note.className='handoffTag';note.textContent=describeFlight(opts);list.append(note);
 }
 const subtitle=document.createElement('section');subtitle.className='poseHead';
 subtitle.innerHTML='<b>Position</b><b>Appui</b><b>Tours</b><b>Vitesse</b>';list.append(subtitle);
 positions.forEach((p,i)=>{
   const side=bearing(opts.foot,p);
   if(i&&side!==bearing(opts.foot,positions[i-1])){
     const tag=document.createElement('section');tag.className='handoffTag';
     tag.textContent='Changement de pied · '+(side==='D'?'G → D':'D → G');list.append(tag);
   }
   const line=document.createElement('section');line.className='poseLine';list.append(line);
   const title=document.createElement('b');title.textContent=positionName(p.base);line.append(title);
   const sidePicker=document.createElement('select');sidePicker.dataset.side=side;
   sidePicker.setAttribute('aria-label','Appui · position '+(i+1));
   for(const [letter,label] of [['G','Gauche'],['D','Droit']]){
     const option=new Option(letter,letter);option.title=label;
     sidePicker.add(option);
   }
   sidePicker.value=side;
   const alternate=positions.map((q,j)=>i===j?{...q,back:!q.back}:q);
   const locked=!sequenceValid(alternate);
   sidePicker.disabled=locked;
   sidePicker.title=locked?'Retirez une des deux positions identiques pour supprimer ce changement de pied.':'Changer le pied de cette position';
   sidePicker.onchange=()=>commitPositions(index,{...opts,positions:alternate});
   line.append(sidePicker);
   pick(line,p,'turns','Tours',Array.from({length:spinConfig.maxTurns},(_,k)=>[k+1,k+1]),i+1);
   pick(line,p,'speed','Vitesse',spinConfig.speeds.map(v=>[v,v+' %']),i+1);
   const controls=document.createElement('section');controls.className='poseActions';line.append(controls);
   for(const [step,label] of [[-1,'Monter'],[1,'Descendre'],[0,'Retirer']]){
     const j=i+step,v=positions.slice(),valid=j>=0&&j<v.length;
     if(!step)v.splice(i,1);
     else if(valid)[v[i],v[j]]=[v[j],v[i]];
     const b=button(controls,'',label+' la position '+(i+1)+' · '+positionName(p.base),
       step===0?icon('close'):step>0?'↓':'↑',()=>commitPositions(index,{...opts,positions:v}));
     const invalidEntry=air&&v.length&&!canFly(v[0].base);
     b.disabled=!valid||!v.length||!sequenceValid(v)||!!invalidEntry;
     if(!v.length){b.title='Conservez une position ou retirez la pirouette du programme.';continue}
     if(valid&&b.disabled)b.title=invalidEntry?'Choisissez une entrée en glisse pour commencer debout.':'Ces deux positions sont identiques sur le même pied.';
   }
   if(opts.choreo){
     const gesture=document.createElement('section');gesture.className='armLine';list.append(gesture);
     const choices=armChoices(p.base);
     if(choices.length>1)pick(gesture,p,'arms',p.base==='yspin'?'Bras libre':'Bras',choices.map(k=>[k,armNames[k]]),i+1);
     else gesture.textContent='Deux mains sur '+(p.base==='ispin'?'le patin':'la lame');
   }
 });
 const foot=document.createElement('footer');foot.append(total);
 if(positions.length>1)button(foot,'','Séparer les positions en figures reliées par une glisse','Séparer en figures',()=>{
   draft.splice(index,1,...positions.map((p,j)=>positionKey({positions:[{...p,back:false}],foot:bearing(opts.foot,p),entry:j?'front':opts.entry,choreo:opts.choreo})));
   refreshDraft();
 });
 list.append(foot);
 addPositionControls(row,index);update();
}
function refreshMergeControls(){
 const box=$('draft');
 for(const line of box.querySelectorAll('small.glide')){
   line.querySelector('.joinSpin')?.remove();
   mergeControl(line,Number(line.dataset.after));
 }
}
