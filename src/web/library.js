// The catalogue keeps one button per family. Programme cells store stable IDs.
const selected=Object.fromEntries(Object.entries(library.families).map(([id,f])=>[id,f.default]));
const otherFigures=Object.keys(library.moves).filter(k=>!info.clips[k].family);
function turnsText(id){
 const turns=info.clips[id].turns;
 return String(turns).replace('.',',')+(turns<2?' tour':' tours');
}
function initLibrary(){
 const list=$('library');
 const flying=initFlyingCards();
 otherFigures.unshift(...flying);
 $('newSpin').onclick=newSequence;
 $('newChange').onclick=newTransfer;
 $('newArch').onclick=newArch;
 $('newChoreo').onclick=newChoreo;
 $('newAerials').onclick=()=>newStepChain(aerialPreset);
 $('compareSplits').onclick=()=>newStepChain(aerialPreset.slice(0,2));
 $('newSpirals').onclick=()=>newStepChain(spiralPreset);
 $('newLow').onclick=()=>newStepChain(lowPreset);
 $('newGlides').onclick=()=>newStepChain(glidePreset);
 $('compareBauer').onclick=()=>newStepChain(['bauer','bauer:LFO:3:arch']);
 $('newSteps').onclick=()=>newStepChain();
 $('newRoute').onclick=()=>{
   if(countMoves(ids)+routePreset.length>storeLimit){message('Programme complet');return}
   openCombo(-1,makeStSq(routePreset));
 };
 $('newCross').onclick=()=>newStepChain(crossChain);
 $('compareSteps').onclick=compareSteps;
 function card(parent,key,label,detail){
  const b=button(parent,'choice','Ajouter '+items[key][0],
   '<img alt="" draggable="false"><div><strong>'+label+'</strong><span>'+detail+'</span></div>'+icon('plus'),
   ()=>addItem(b.dataset.key));
  b.dataset.key=key;b.draggable=true;
  b.ondragstart=e=>drag(e,{key:b.dataset.key});
  return b;
 }
 for(const [id,family] of Object.entries(library.families)){
  const row=document.createElement('div');row.className='jumpChoice';
  row.dataset.family=id;list.append(row);
  const k=selected[id],many=family.ids.length>1;
  const b=card(row,k,family.name,many?turnsText(k):'1 tour · liaison');
  if(!many)continue;
  row.classList.add('multi');
  const group=document.createElement('div');group.className='rotations';
  group.setAttribute('role','group');group.setAttribute('aria-label','Rotations · '+family.name);
  row.append(group);
  for(const key of family.ids){
   const pick=button(group,'',items[key][0]+' · '+turnsText(key),info.clips[key].code,()=>{
    if(key===selected[id])return;
    b.dataset.key=selected[id]=key;
    b.title='Ajouter '+items[key][0];b.setAttribute('aria-label',b.title);
    b.querySelector('span').textContent=turnsText(key);
    for(const node of group.children)node.setAttribute('aria-pressed',node===pick);
    refreshPosters([b]);
   });
   pick.dataset.variant=key;pick.setAttribute('aria-pressed',k===key);
  }
 }
 for(const k of otherFigures){
  const [label,cat]=items[k],f=info.clips[k];
  const hold=f.holds?.[0]||baseHold(k);
  const detail=f.aerial?f.aerial.detail:f.glide?.spiral?'Avant ou arrière · 1 à 5 s':k==='slide'?'Un ou deux genoux':k==='hydro'?'Arrière intérieur':f.glide?(k==='bauer'?'Redressée ou cambrée':'Tenue de 1 à 5 s'):stepData(k)?edgePair(f.step)+' · '+(f.step.turns?'1 à 4 tours':sec(lengthOf(k))):[f.code||cat,hold&&hold.turns+' tours',sec(lengthOf(k))].filter(Boolean).join(' · ');
  const b=card(list,k,k==='slide'?'Glissade':label,detail);b.hidden=true;
  if(f.aerial)b.classList.add('airCard');
  if(f.glide?.spiral)b.style.order='-1';
  if(flying.includes(k))b.dataset.preview='^'+hold.base;
 }
 for(const filter of document.querySelectorAll('[data-library]')){
  filter.onclick=()=>{
   $('spinTools').hidden=filter.dataset.library!=='others';
   for(const node of document.querySelectorAll('[data-library]'))node.setAttribute('aria-pressed',node===filter);
   const group=filter.dataset.library;
   $('stepTools').hidden=group!=='steps';
   $('aerialTools').hidden=group!=='aerials';
   $('glideTools').hidden=group!=='glides';
   for(const row of list.children){
     const key=row.dataset.key;
     const glide=!!glideOptions(key);
     row.hidden=group==='aerials'?!aerialData(key):!!aerialData(key)|| (group==='glides'?!glide:glide||(
       group==='steps'?!studyInfo(key):group==='jumps'?!row.dataset.family:!!row.dataset.family||!!stepData(key)));
   }
   list.scrollTop=0;
  };
 }
}
