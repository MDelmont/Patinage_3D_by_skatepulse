// A cell contains ordered base IDs. Restrict direct takeoffs to matching
// landing profiles. All other connections keep their standard skating path.
function takeoff(a,b){
 const source=info.clips[a],next=info.clips[b];
 if(!source?.landing||!next?.catch)return null;
 // Un saut retouché peut posséder sa propre réception ou son propre appel.
 const key='@'+(source.arrival||source.landing)+'-'+(next.departure||next.family);
 return library.transfers[key]?key:null;
}
function codes(group){
 const sequence=group.some((k,i)=>i&&info.clips[takeoff(group[i-1],k)]?.kind==='sequence');
 return group.map(k=>info.clips[k].code||items[k][0]).join(' + ')+(sequence?' + SEQ':'');
}
function expand(blocks){
 ensureGlides(blocks.map(cellMoves).flat());
 prepareSpins(blocks.map(cellMoves));
 const ids=[],connections=[],slots=[];let prior;
 blocks.forEach((value,index)=>{
  const cell=cellMoves(value),group=Array.isArray(cell)?cell:[cell];
  group.forEach((id,pos)=>{
   const from=pos>0&&takeoff(prior,id),to=takeoff(id,group[pos+1]);
   const key=id+(from?'@in':'')+(to?'@out':'');
   if(prior)connections.push(from||bridgeId(prior,id));
   if(!info.clips[key]){
    const f=info.clips[id],begin=from?f.catch.t:0,finish=to?f.release.t:(f.n-1)/100;
    const cut=Math.round(100*begin);
    const adjust=t=>Math.round((t-begin)*100)/100;
    const view={...f,n:1+Math.round(100*(finish-begin)),offset:f.offset+cut*stride,sample:f.sample+cut,
      start:from?f.catch.anchor:f.start,end:to?f.release.anchor:f.end,
      flight:f.flight.map(pair=>pair.map(adjust)),hits:(f.hits||[]).map(([t,s])=>[adjust(t),s])};
    info.clips[key]=view;
    items[key]=[f.label,f.type,f.phases.map(([t,label])=>[adjust(t),label])];
   }
   ids.push(key);slots.push({index,pos});prior=id;
  });
 });
 return {ids,connections,slots};
}
let draft=[],editing=-1;
function openCombo(index=-1,preset=null){
 play(false);editing=index;
 const source=preset??ids[index];
 $('isStSq').checked=isStSq(source);
 $('isChSq').checked=isChSq(source);
 draft=source==null?[]:[cellMoves(source)].flat();
 const alone=draft.length===1&&asCombination(draft[0]);
 $('moreFigures').open=!alone&&!(draft.length&&draft.every(k=>edgeData(k)));
 for(const el of $('options').querySelectorAll('[data-family]')){
  const family=el.dataset.family,k=selected[family];
  el.dataset.add=k;el.title='Ajouter '+items[k][0];el.setAttribute('aria-label',el.title);
  el.textContent='+ '+library.families[family].name+' · '+info.clips[k].code;
 }
 $('split').hidden=!Array.isArray(cellMoves(ids[index]));
 $('applyCombo').textContent=index<0?'Ajouter la case':'Enregistrer';
 refreshDraft();$('composer').showModal();$('draft').scrollTop=0;
 if(alone)$('draft').querySelector('select')?.focus({preventScroll:true});
}
function editSpin(row,index,opts){
 row.classList.add('spinRow');
 const fields=document.createElement('fieldset');
 fields.setAttribute('aria-label',items[opts.base][0]+' · position '+(index+1));
 const summary=document.createElement('output');
 const initial=spinOptions(opts.base),controls={};
 function update(){
   draft[index]=spinKey(opts);
   const air=opts.entry==='fly';
   const {steps,n}=air?flyTiming(opts):spinTiming(opts);
   const direction=opts.foot==='G'?'gauche':'droite';
   const title=air?flyNames['F'+info.clips[opts.base].code]:items[opts.base][0];
   row.querySelector('strong').textContent=(index+1)+' · '+title;
   controls.foot.parentElement.firstChild.textContent=air?'Réception':'Pied d’appui';
   controls.foot.value=opts.foot;
   summary.textContent=(air?describeFlight(opts):'Vers la '+direction)+' · Tenue '+sec(steps/100)+' · Total '+sec((n-1)/100);
   reset.disabled=draft[index]===opts.base;
   refreshMergeControls();
 }
 function pick(k,label,values){
   const wrap=document.createElement('label'),select=document.createElement('select');
   wrap.textContent=label;select.dataset.spin=k;controls[k]=select;
   for(const [value,name] of values)select.add(new Option(name,value));
   select.value=String(opts[k]);select.onchange=()=>{
     if(k==='entry')changeEntry(opts,select.value);
     else opts[k]=typeof initial[k]==='number'?Number(select.value):select.value;
     update();
   };
   wrap.append(select);fields.append(wrap);
 }
 pick('foot','Pied d’appui',[['G','Gauche'],['D','Droit']]);
 pick('turns','Tours tenus',Array.from({length:spinConfig.maxTurns},(_,i)=>[i+1,(i+1)+(i?' tours':' tour')]));
 pick('speed','Vitesse',spinConfig.speeds.map(v=>[v,v+' %']));
 pick('entry','Entrée',entryOptions(opts.base));
 row.append(fields);
 const footer=document.createElement('footer');footer.append(summary);row.append(footer);
 const reset=button(footer,'','Restaurer la pirouette d’origine','Réinitialiser',()=>{
   Object.assign(opts,initial);
   for(const [k,input] of Object.entries(controls))input.value=String(opts[k]);
   update();
 });
 update();
 addPositionControls(row,index);
}
function refreshDraft(){
 ensureGlides(draft);
 const box=$('draft');box.replaceChildren();
 const alone=draft.length===1&&asCombination(draft[0]);
 const compound=alone&&(alone.choreo||alone.positions.length>1);
 const steps=draft.length&&draft.every(k=>edgeData(k));
 const glides=steps&&draft.some(k=>glideOptions(k));
 $('comboTitle').textContent=alone?.choreo?'Pirouette chorégraphique':compound?(sequenceCode(alone)==='LSp'?'Cambrée et Biellmann':'Pirouette combinée'):alone?'Régler la pirouette':editing<0?'Créer un combo':'Modifier la case '+(editing+1);
 $('comboHelp').textContent=alone?.choreo?'Choisissez les bras par position. Le temps fort se place au milieu du tour choisi et se mesure depuis le début de la pirouette.':compound?'G pour gauche, D pour droit. La rotation garde son sens pendant la prise de lame et les changements de pied. Seuls les tours tenus sont comptés.':alone?'La vitesse de rotation s’applique aux tours tenus. La vitesse de lecture du programme reste la même.':'Ajoutez les figures dans l’ordre et ajustez leurs réglages.';
 if(steps){
   $('comboTitle').textContent=draft.length>1?'Suite de pas':'Régler le pas';
   $('comboHelp').textContent=draft.length===1?'Choisissez l’appui, le sens et la carre d’entrée. La sortie dépend du pas choisi.':'Chaque pas reprend la sortie du précédent quand elle est compatible. Une liaison permet de reprendre une carre extérieure pour les croisés et les cross rolls.';
 }
 if(glides){
   $('comboTitle').textContent=draft.length===1?'Régler la glisse':'Enchaînement en glisse';
   $('comboHelp').textContent='Réglez la durée de chaque tenue. L’entrée et la sortie durent deux secondes chacune. La même carre permet un enchaînement direct.';
 }
 if(steps&&draft.some(k=>aerialData(k))){
   $('comboTitle').textContent=draft.length===1?'Régler le saut chorégraphique':'Enchaînement chorégraphique';
   $('comboHelp').textContent='Choisissez le sens de rotation de chaque saut. Le studio conserve les réceptions et ajoute les pas nécessaires entre les figures.';
 }
 $('seqTools').hidden=!isStepGroup(draft);
 if(!$('seqTools').hidden&&$('isStSq').checked){
   $('comboTitle').textContent='Séquence de pas · StSq';
   $('comboHelp').textContent='Le plan mesure le trajet de cette case sur la piste du programme. Vérifiez le tracé après chaque changement de pas.';
 }
 $('composer').classList.toggle('editingSpin',!!alone||!!steps);
 $('applyCombo').textContent=editing<0?(compound?'Ajouter la pirouette':'Ajouter la case'):'Enregistrer';
 if(!draft.length)box.textContent=editing<0?'Ajoutez au moins deux éléments.':'Ajoutez un élément.';
 draft.forEach((k,i)=>{
  if(i){
   const link=takeoff(draft[i-1],k),line=document.createElement('small');
   line.className=link?'direct':'glide';
   line.dataset.after=i;
   const kind=info.clips[link]?.kind;
   line.textContent=!link?'↳ Liaison en glisse':kind==='sequence'?'↳ Séquence · pas vers l’Axel (SEQ)':
      kind==='three'?'↳ Virage trois sur le pied gauche':
      '↳ Reprise directe sur le pied '+(info.clips[k].directEntry==='RBO'?'droit':'gauche');
   const previous=edgeData(draft[i-1]),here=edgeData(k);
   if(previous&&here){
     if(previous.exit===here.entry){
       line.className='direct';line.textContent='↳ Même carre · '+previous.exit+' · '+edgeTitle(previous.exit);
     }else{
       line.textContent='↳ Liaison · '+previous.exit+' → '+here.entry;
       const match=compatibleKey(here,previous.exit);
       if(!stepKeys.has(match)&&!glideOptions(match)&&!aerialData(match))line.textContent+=here.aerial?' · '+edgeName(here.entry)+' requis':here.base==='hydro'?' · Arrière intérieur requis':here.gliding?' · Entrée en avant requise':' · Entrée extérieure requise';
       else button(line,'matchEdge','Rétablir la continuité sur la carre '+previous.exit,'Reprendre '+previous.exit,()=>{
         draft=setStepEntry(draft,i,previous.exit);refreshDraft();
         $('draft').children[i*2].scrollIntoView({block:'nearest'});
       });
     }
   }
   box.append(line);
  }
  const row=document.createElement('div');box.append(row);
  const spin=spinOptions(k),positions=positionOptions(k),base=spin?.base||positions?.positions[0].base||k;
  const family=library.families[info.clips[base].family];
  const title=document.createElement('strong');title.textContent=positions?(alone?'Positions':(i+1)+(positions.choreo?' · Pirouette chorégraphique':' · Pirouette combinée')):(i+1)+' · '+(family?.name||items[base][0]);row.append(title);
  if(family?.ids.length>1){
   const picker=document.createElement('select');
   picker.setAttribute('aria-label','Rotations du '+family.name+' en position '+(i+1));
   for(const id of family.ids)picker.add(new Option(info.clips[id].code+' · '+turnsText(id),id));
   picker.value=k;
   picker.onchange=()=>{draft[i]=picker.value;refreshDraft();box.children[i*2].querySelector('select').focus()};
   row.append(picker);
  }else if(family){
   const tag=document.createElement('span');tag.textContent='1 tour';row.append(tag);
  }
  for(const [delta,label] of [[-1,'Monter'],[1,'Descendre']]){
   if(positions&&alone)continue;
   const j=i+delta;
   button(row,'',label+' '+items[base][0],delta===1?'↓':'↑',()=>{[draft[i],draft[j]]=[draft[j],draft[i]];refreshDraft();if($('isChSq').checked)chFocus(j)}).disabled=j<0||j>=draft.length;
  }
  if(!(positions&&alone))button(row,'','Retirer '+(positions?'la pirouette combinée':items[base][0]),icon('close'),()=>{draft.splice(i,1);refreshDraft()});
  if(aerialData(k))editAerial(row,i,aerialData(k));
  if(stepData(k))editStep(row,i,stepData(k));
  if(glideOptions(k))editGlide(row,i,glideInfo(k));
  if(spin)editSpin(row,i,spin);
  if(positions)editPositions(row,i,positions);
 });
 refreshMergeControls();
 $('applyCombo').disabled=draft.length<(editing<0&&!compound&&!steps?2:1);
 refreshChSequence();
}
function initCombos(){
 initChSequence();
 $('newCombo').onclick=()=>openCombo();
 $('isStSq').onchange=refreshDraft;
 $('previewRoute').onclick=()=>showCourse(editing<0?ids.length:editing,true);
 $('closeCourse').onclick=()=>$('course').close();
 for(const k of [...Object.values(selected),...otherFigures]){
  const b=button($('options'),'','Ajouter '+items[k][0],'+ '+items[k][0],()=>{
   if(roomForDraft()<1){message('Programme complet');return}
   draft.push(appendStep(draft,b.dataset.add));refreshDraft();$('draft').scrollTop=$('draft').scrollHeight;
  });b.dataset.add=k;
  if(info.clips[k].family&&info.clips[k].family!=='Eu')b.dataset.family=info.clips[k].family;
 }
 const choreo=button($('options'),'','Ajouter une pirouette chorégraphique','+ Pirouette chorégraphique',()=>{
   if(roomForDraft()<countMoves([choreoPreset])){message('Programme complet');return}
   draft.push(choreoPreset);refreshDraft();$('draft').lastElementChild.scrollIntoView({block:'start'});
 });
 choreo.dataset.add=choreoPreset;
 $('cancelCombo').onclick=()=>$('composer').close();
 $('split').onclick=()=>{const v=ids.slice(),order=ids.map((_,i)=>i),moves=cellMoves(ids[editing]);
   v.splice(editing,1,...moves);order.splice(editing,1,editing,...moves.slice(1).map(()=>-1));
   edit(v,editing,true,carryPlacement(v,order));$('composer').close()};
 $('applyCombo').onclick=()=>{
  const v=ids.slice(),at=editing<0?v.length:editing;
  v[at]=$('isChSq').checked?makeChSq(draft):draft.length===1?draft[0]:$('isStSq').checked&&isStepGroup(draft)?makeStSq(draft):draft.slice();edit(v,at);$('composer').close();
 };
}
