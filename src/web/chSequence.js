// Une ChSq référence les mouvements d’origine. Un pas peut les relier,
// mais ne compte pas comme un second mouvement chorégraphique.
const chPreset=['yspiral:LFO:2.5','threeEdge','split','bauer:RFO:2.5:arch'];
const makeChSq=moves=>({type:'ChSq',moves:moves.slice()});
const chBase=k=>k==='arab'?k:glideOptions(k)?.base||aerialData(k)?.base;
const chCount=list=>list.filter(chBase).length;
function chCaption(list){
 const n=chCount(list),steps=list.length-n;
 return n+' mouvements'+(steps?' + '+steps+' pas':'');
}
const chEligible=list=>list.every(k=>typeof k==='string'&&(chBase(k)||stepKeys.has(k)));
function chWarning(list){
 if(new Set(list.map(chBase).filter(Boolean)).size<2)return 'Choisissez au moins deux mouvements différents.';
 if(!chBase(list[0])||!chBase(list.at(-1)))return 'Placez les pas entre deux mouvements.';
 return '';
}
const validChSq=list=>Array.isArray(list)&&chEligible(list)&&!chWarning(list);
const arabStudy={base:'arab',entry:'RFO',exit:'RFO',changes:[],turn:'Avant extérieur droit',
 detail:'Jambe libre tendue',cues:[[.33,'Entrée'],[1.4,'Montée'],[2.8,'Tenue'],[4.4,'Descente'],[5.2,'Sortie']]};
const chInfo=id=>id==='arab'?arabStudy:edgeData(id);
function studyMotion(seg){
 return isChSq(ids[seg.step])?chInfo(seg.key):studyInfo(seg.key);
}
function motionPeak(seg){
 return seg.start+(isChSq(ids[seg.step])&&seg.c.aerial?seg.c.aerial.cues[2][0]:(seg.c.n-1)/200);
}
// Même formule de raccord que dans expand(), avec une seule image commune.
const bridgeId=(a,b)=>library.profiles[a][1]+'_'+library.profiles[b][0];
function chTiming(list){
 let frames=0,links=0;
 const parts=[];
 function add(id,row,link){
   const c=info.clips[id],length=c.n-1;
   parts.push({row,link,id,length,start:frames});
   frames+=length;
   if(link||stepKeys.has(id))links+=length;
 }
 list.forEach((id,i)=>{
   if(i)add(bridgeId(list[i-1],id),i,true);
   add(id,i,false);
 });
 return {parts,frames,links};
}
function chFocus(i){
 const row=$('draft').children[2*i];
 row.scrollIntoView({block:'nearest'});
 row.querySelector('select, strong[tabindex]')?.focus({preventScroll:true});
}
function insertCh(id,i){
 if(roomForDraft()<1)return;
 draft.splice(i,0,id);
 refreshDraft();chFocus(i);
}
function initChSequence(){
 $('newChSq').onclick=()=>{
   if(countMoves(ids)+chPreset.length>storeLimit){message('Programme complet');return}
   openCombo(-1,makeChSq(chPreset));
 };
 $('chMap').onclick=()=>showCourse(editing<0?ids.length:editing,true);
 $('isChSq').onchange=refreshDraft;
 const picker=$('chChoice');
 for(const [name,keys] of [
   ['Extensions',['arab','charlotte','yspiral','bspiral']],
   ['Glisses',['eagle','bauer','besti','hydro','lunge','slide']],
   ['Sauts chorégraphiques',aerialPreset]
 ]){
   const group=document.createElement('optgroup');group.label=name;
   for(const k of keys)group.append(new Option(items[k][0],k));
   picker.append(group);
 }
 $('chAppend').onclick=()=>insertCh(appendStep(draft,picker.value),draft.length);
}
function chConnector(line,i){
 const a=draft[i-1],b=draft[i],c=info.clips[bridgeId(a,b)];
 const from=chInfo(a).exit,to=chInfo(b).entry;
 const match=line.querySelector('button');
 line.className='chJoin'+(c.kind==='onedge'?' direct':'');
 line.textContent=namesOf[c.kind]+' · '+(from===to?from:from+' → '+to)+' · '+sec((c.n-1)/100);
 if(match)line.append(match);
 const picker=document.createElement('select');
 picker.setAttribute('aria-label','Insérer un pas après la ligne '+i);
 picker.add(new Option('+ Pas',''));
 // Proposer en premier les pas qui assurent les deux carres demandées.
 const options=[...stepKeys].filter(k=>stepData(k).entry===from&&(!stepData(k).turns||stepData(k).turns===3));
 options.sort((x,y)=>Number(stepData(y).exit===to)-Number(stepData(x).exit===to));
 for(const k of options){
   const s=stepData(k);
   picker.add(new Option(items[k][0].replace(' réglable','')+' → '+s.exit+(s.exit===to?' ✓':''),k));
 }
 picker.disabled=roomForDraft()<1;
 picker.onchange=()=>{if(picker.value)insertCh(picker.value,i)};
 line.append(picker);
}
function refreshChSequence(){
 const active=$('isChSq').checked;
 $('chTools').hidden=!active&&(!draft.some(chBase)||!chEligible(draft));
 $('chPanel').hidden=$('chMap').hidden=!active;
 $('moreFigures').hidden=active;
 $('composer').classList.toggle('editingCh',active);
 if(!active)return;
 $('seqTools').hidden=true;
 $('comboTitle').textContent='Séquence chorégraphique';
 $('comboHelp').textContent='Réglez les tenues et déplacez les mouvements avec les flèches. Entre deux lignes, + Pas propose des raccords. Le signe ✓ indique une arrivée sur la carre suivante.';
 const warning=chWarning(draft),timing=chTiming(draft),status=$('chStatus');
 $('applyCombo').disabled=!!warning;
 $('applyCombo').textContent=editing<0?'Ajouter la séquence':'Enregistrer';
 $('chMap').disabled=!!warning;
 $('chAppend').disabled=$('chChoice').disabled=roomForDraft()<1;
 status.classList.toggle('invalid',!!warning);
 status.textContent=warning||chCaption(draft)+' · '+sec(timing.frames/100)+' dont '+sec(timing.links/100)+' de liaisons';
 const track=$('chTimeline');track.replaceChildren();
 for(const part of timing.parts){
   if(!part.length)continue;
   const {row,link,id,length,start}=part,c=info.clips[id];
   const title=(link?namesOf[c.kind]:items[id][0])+' · '+sec(start/100)+' → '+sec((start+length)/100);
   const b=button(track,link?'join':c.aerial?'air':c.step?'step':'hold',title,!link&&length*16>timing.frames?String(row+1):'',()=>chFocus(row));
   b.style.flexGrow=length;
 }
 for(let i=0;i<draft.length;i++){
   const row=$('draft').children[2*i];
   if(i)chConnector(row.previousElementSibling,i);
   if(stepKeys.has(draft[i]))row.querySelector('strong').textContent+=' · Liaison';
   if(draft[i]==='arab'){
     row.classList.add('stepRow');
     row.querySelector('strong').tabIndex=-1;
     const foot=document.createElement('footer');
     foot.textContent='RFO → RFO · Tenue fixe de 2 s · Total 5,6 s';
     row.append(foot);
   }
 }
}
