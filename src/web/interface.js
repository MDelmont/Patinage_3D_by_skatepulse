const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function fade(a,b,t){const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)}
const icon=(key,extra='')=>'<svg class="'+extra+'" aria-hidden="true"><use href="#i-'+key+'"/></svg>';
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const lengthOf=k=>(info.clips[k].n-1)/100;
const sec=n=>n.toFixed(1).replace('.',',')+' s';
const namesOf={onedge:'Même carre',direct:'Reprise directe',sequence:'Pas vers l’Axel',three:'Trois vers l’Axel',turnstep:'Transfert et demi-tour',step:'Changement de pied',turn:'Demi-tour',glide:'Glisse',edge:'Changement de carre'};
const demo=library.demo;
const cacheKey='patinage.programme.studio.1',storeLimit=80;
let ids=demo.slice(),stack=[],redo=[],runningDrag=null,noticeTimer,lastPart=-1;
let run,time=0,mode=0,rate=1,playing=false,offset=0,rise=0,zoom=1,dirty=true,tracks=true,follow=true;
const single=k=>typeof k==='string'&&(Object.hasOwn(library.moves,k)||stepKeys.has(k)||!!aerialData(k)||!!glideOptions(k)||!!spinOptions(k)||!!positionOptions(k));
const valid=v=>Array.isArray(v)&&countMoves(v)<=storeLimit&&v.every(k=>isChSq(k)?validChSq(k.moves):isStSq(k)?isStepGroup(k.steps):single(k)||(Array.isArray(k)&&k.length>=2&&k.every(single)));
const migrate=v=>v.map(k=>k==='combo'?['triple','toe']:k);
let placement=null;
try{
 const saved=JSON.parse(localStorage.getItem(cacheKey));
 const rows=migrate(Array.isArray(saved)?saved:saved.figures);
 if(valid(rows)){
   ids=rows;
   if(validPlacement(saved.placement,ids.length))placement=saved.placement;
 }
}catch{}
function message(str){
 const t=$('toast');t.hidden=false;t.textContent=str;clearTimeout(noticeTimer);
 noticeTimer=setTimeout(()=>{t.hidden=true},2300);
}
let airReplayEnd=null,sequenceEnd=null;
function play(go){
 sequenceEnd=null;
 if(airReplayEnd!=null){airReplayEnd=null;Array.from($('rate').options).find(o=>+o.value===rate).selected=true}
 playing=go&&ids.length>0;
 if(playing&&!follow){follow=true;lastPart=-1}
 if(playing&&time>=run.duration-.0001)time=0;
 $('play').innerHTML=icon(playing?'pause':time>=run.duration?'replay':'play');
 $('play').setAttribute('aria-label',playing?'Pause':'Lire le programme');
 dirty=true;
}
function jump(t,go=false){if(!ids.length)return;follow=true;time=clamp(t,0,run.duration);play(go)}
function skip(n){
 if(!ids.length)return;
 const seg=run.frames[Math.min(run.frames.length-1,Math.floor(time*100))].seg;
 let i=seg.step+n;
 if(n<0&&(seg.c.kind||time-seg.start>.55))i=seg.step;
 jump(run.cells[clamp(i,0,ids.length-1)].start,playing)
}
let shownHolds=null;
function positionNav(seg,t){
 const stops=seg?.c.review,holds=seg?.c.holds,bar=$('holds'),short=$('shortHold');
 const styled=holds?.some(h=>styleOf(h.base));
 if(shownHolds!==seg){
   shownHolds=seg;bar.hidden=short.hidden=!holds;
   bar.replaceChildren();short.replaceChildren();
   if(holds){
     const transfers=seg.c.changes.some(ch=>ch.transfer);
     bar.classList.toggle('hasTransfer',transfers);
     bar.classList.toggle('hasFlight',!!stops);
     bar.classList.toggle('hasGrip',!!styled);
     const review=id=>{
       const stop=stops?.find(([key])=>key===id);
       if(id==='music')reviewSpin(seg,holds.find(h=>h.cue),seg.c.beat,true);
       else if(stop)jump(seg.start+stop[2],false);
       else if(/^[gt]/.test(id)){
         const h=holds[Number(id.slice(1))];
         reviewSpin(seg,h,id[0]==='g'?h.catchAt:h.twoAt);
       }else if(id.startsWith('x')){
         const x=seg.c.changes[Number(id.slice(1))].transfer;
         jump(seg.start+(x.begin+x.end)*.5,false);
       }else if(id!==''){
         const h=holds[Number(id)];
         if(seg.c.choreo&&!styleOf(h.base)){
           const peak=h.cue?seg.c.beat:Math.round((h.start+h.end)*50)/100;
           reviewSpin(seg,h,peak,true);
         }else jump(seg.start+profileTime(seg,h),stops||styled?false:playing);
       }
     };
     if(stops||styled||seg.c.choreo){
       const title=new Option('Revoir','');title.disabled=true;short.add(title);
     }
     if(stops)for(const [id,label,at] of stops){
       const marker=button(bar,'flyMark','Pause · '+label+' à '+at.toFixed(2).replace('.',',')+' s',label,()=>review(id));
       marker.dataset.review=id;
       short.add(new Option(label,id));
     }
     holds.forEach((h,i)=>{
       const transfer=seg.c.changes[i-1]?.transfer;
       if(transfer){
         const id='x'+(i-1),label=transfer.from+' → '+transfer.to;
         const marker=button(bar,'handoff','Pause au changement de pied · '+label,'↔',()=>review(id));
         marker.dataset.review=id;
         short.add(new Option(label,id));
       }
       for(const [id,title,label,at] of [['g'+i,h.cuff?'Prise du patin':'Prise de lame','Prise',h.catchAt],['t'+i,h.cuff?'Deux mains sur le patin':'Deux mains sur la lame','2 mains',h.twoAt]]){
         if(!at)continue;
         const marker=button(bar,'catchMark','Pause · '+title,label,()=>review(id));
         marker.dataset.review=id;short.add(new Option(label,id));
       }
       const name=stops&&holds.length===1?'Tenue':positionName(h.base)+(transfers?' '+h.foot:'');
       const b=button(bar,'','Revoir la position '+(i+1)+' · '+name,name,()=>review(String(i)));
       b.dataset.review=i;b.dataset.side=h.foot;
       short.add(new Option(transfers||stops||styled?name:(i+1)+' · '+name,i));
       if(h.cue){
         const label='♪ '+(seg.start+seg.c.beat).toFixed(2).replace('.',',')+' s';
         const marker=button(bar,'beatMark','Pause au repère musical · '+label,label,()=>review('music'));
         marker.dataset.review='music';short.add(new Option(label,'music'));
       }
     });
     short.onchange=()=>review(short.value);
   }
 }
 if(!holds)return;
 let pos=holds.findIndex(h=>h.end>t+.0001);
 if(pos===-1)pos=holds.length-1;
 const change=seg.c.changes.find(ch=>ch.start<=t+.0001&&t+.0001<ch.end);
 const progress=stops&&t<holds[0].start-.0001;
 const grip=holds[pos],firstGrip=grip.catchAt??grip.twoAt;
 const catching=firstGrip&&t>=firstGrip-.0001&&t<grip.start-.0001;
 const onBeat=Math.abs(t-seg.c.beat)<.125;
 const selected=onBeat?'music':catching?(t>=grip.twoAt-.0001?'t':'g')+pos:styled&&t<holds[0].start-.0001&&!progress?'':progress?(t<stops[0][2]-.14?'':t<=stops[0][2]+.0001?'prep':t<stops[2][2]-.0001?'air':'land'):change?.transfer?'x'+seg.c.changes.indexOf(change):String(pos);
 for(let i=0;i<bar.children.length;i++){
   const current=bar.children[i],active=current.dataset.review===selected;
   if(current.getAttribute('aria-pressed')!==String(active)){
     current.setAttribute('aria-pressed',active);
     if(active)bar.scrollLeft=current.offsetLeft-.5*(bar.clientWidth-current.clientWidth);
   }
 }
 const mobile=(stops||styled||seg.c.choreo)&&playing?'':selected;
 if(short.value!==mobile)short.value=mobile;
 if(seg.c.choreo&&!progress){
   if(t<holds[0].start-.0001||t>=holds.at(-1).end-.0001){
     $('counter').textContent='ChSp · '+(t<holds[0].start?'Entrée':'Sortie');
     $('move').textContent=seg.c.label;
     return;
   }
   $('counter').textContent=onBeat?'♪ Temps fort · '+(seg.start+seg.c.beat).toFixed(2).replace('.',',')+' s':'ChSp · '+(pos+1)+' / '+holds.length;
   $('move').textContent=change?positionName(change.from)+' → '+positionName(change.to):
     positionName(grip.base)+' · '+armLabel(grip);
   return;
 }
 if(stops&&(progress||holds.length===1)){
   $('counter').textContent=seg.c.code+' · '+seg.c.takeoff+' → '+seg.c.arrival;
   $('move').textContent=seg.c.label;
   return;
 }
 if(styled&&holds.length===1)return;
 $('counter').textContent=(styled?seg.c.code:'Pirouette combinée')+' · '+(pos+1)+' / '+holds.length;
 $('move').textContent=change?positionName(change.from)+' → '+positionName(change.to):items[holds[pos].base][0];
 if(change?.transfer&&!catching){
   $('counter').textContent='Pirouette combinée · Transfert';
   $('move').textContent=change.transfer.from==='G'?'Pied gauche → droit':'Pied droit → gauche';
 }
}
function tickUI(){
 const seg=displayed,t=time-seg.start,link=seg.c.kind;
 $('gripFocus').hidden=!ids.length||!seg.c.glide?.grip;
 $('gripFocus').setAttribute('aria-pressed',mode===0&&gripFocus);
 if(gripFocus&&mode===0)document.querySelector('[data-view="0"]').setAttribute('aria-pressed',$('gripFocus').hidden);
 const step=seg.step,k=seg.key;
 const show=!!ids.length;
 $('counter').textContent=!show?'Programme libre':link?'Liaison  '+(step+1)+' → '+(step+2):'Case '+String(step+1).padStart(2,'0')+' / '+String(ids.length).padStart(2,'0');
 if(show&&Array.isArray(ids[step])&&seg.index%2===0)$('counter').textContent='Combo '+(step+1)+' · '+(seg.inner+1)+' / '+ids[step].length;
 if(show&&isChSq(ids[step])&&seg.index%2===0)$('counter').textContent='ChSq · Liaison '+(seg.inner+1)+' → '+(seg.inner+2);
 if(show&&isStSq(ids[step])&&seg.index%2===0)$('counter').textContent='StSq · Liaison '+(seg.inner+1)+' → '+(seg.inner+2);
 $('move').textContent=!show?'À vous de jouer':link?namesOf[link]:(info.clips[k].short||items[k][0]);
 positionNav(show&&seg.c.holds?seg:null,t);
 const carry=link==='onedge'?run.parts[run.parts.indexOf(seg)-1]:null;
 if(carry)$('move').textContent=carry.c.label;
 displayStep(show?(carry||(!link&&seg)):null,carry?(carry.c.n-1)/100:t);
 $('support').hidden=!show;
 $('support').dataset.foot=frame.support;
 $('legend').hidden=!tracks||!show;
 const transfer=frame.support===2;
 $('foot').textContent=contactLabel(frame.surfaces)??(transfer?'Deux pieds':frame.support===1?'Pied gauche':frame.support===-1?'Pied droit':'En vol');
 if(link){
   const f=seg.c.pivot!=null&&t>=seg.c.pivot;
   const turning=seg.c.pivot!=null&&Math.abs(t-seg.c.pivot)<.24;
   const state=f||seg.c.switch&&t>=seg.c.switch&&!seg.c.pivot?seg.c.end.state:seg.c.start.state;
   $('phase').textContent=carry?'Même carre · '+edgeData(carry.key).exit:transfer?'Transfert':turning?'Demi-tour':(state[1]===1?'En avant':'En arrière');
 }else{
   $('phase').textContent=items[k][2].filter(v=>v[0]<=t+.0001).at(-1)?.[1]||'';
 }
 $('elapsed').textContent=show?clock(time):'0:00';
 $('seek').value=show?time:0;
 $('seek').style.setProperty('--progress',show?(100*time/run.duration)+'%':'0%');
 if(lastPart!==seg.index&&show){
  lastPart=seg.index;
  for(const node of strip.querySelectorAll('[data-seg]')){
    let on=Number(node.dataset.seg)===seg.index;
    node.classList.toggle('selected',on);
    if(on){
     node.setAttribute('aria-current','step');
     if(!runningDrag&&follow){
      const a=strip.getBoundingClientRect(),b=node.getBoundingClientRect();
      if(b.left<a.left||b.right>a.right)strip.scrollLeft+=b.left-a.left-a.width*.25;
     }
    }else node.removeAttribute('aria-current');
  }
 }
}
// Conserver la correspondance des raccords lors d'une insertion, d'un
// déplacement ou d'une dissociation. Les nouvelles liaisons partent à zéro.
function carryPlacement(next,order){
 if(!placement||!next.length)return null;
 if(!order){
   order=next.map((_,i)=>i);
   if(next.length!==ids.length){
     let a=0;
     while(a<Math.min(next.length,ids.length)&&next[a]===ids[a])a++;
     const diff=next.length-ids.length;
     order=next.map((_,i)=>i<a?i:i<a+diff?-1:i-diff);
   }
 }
 const anchor=order.indexOf(placement.anchor);
 if(anchor<0)return null;
 const bends=order.slice(1).map((j,i)=>j>0&&order[i]===j-1?placement.bends[j-1]:0);
 return {...placement,anchor,bends};
}
function edit(next,focus=-1,record=true,requested=carryPlacement(next)){
 if(!valid(next)){message('Un programme peut contenir jusqu’à '+storeLimit+' figures.');return}
 if(record&&JSON.stringify([next,requested])!==JSON.stringify([ids,placement])){
   stack.push({ids,placement});if(stack.length>60)stack.shift();redo=[];
 }
 ids=next;
 run=poserGabarit(construct(ids.length?ids:[demo[0]],requested));
 placement=run.route.placement;
 if(requested&&!placement)message('Trajet trop proche des bandes. Placement automatique rétabli.');
 $('rinkOpen').disabled=!ids.length;
 $('rinkOpen').classList.toggle('positioned',!!placement);
 try{localStorage.setItem(cacheKey,JSON.stringify(placement?{figures:ids,placement}:ids))}catch{}
 time=0;lastPart=-1;follow=focus<0;play(false);
 $('seek').max=run.duration;
 const total=ids.map(cellMoves).flat().length;
 $('stats').textContent=(ids.some(isChSq)?ids.length+' case'+(ids.length>1?'s':''):total+' figure'+(total>1?'s':''))+(ids.length?'  ·  '+clock(run.duration):'');
 $('total').textContent=ids.length?clock(run.duration):'0:00';
 for(const key of ['prev','play','next','seek','save','empty'])$(key).disabled=!ids.length;
 $('undo').disabled=!stack.length;$('redo').disabled=!redo.length;
 $('segments').innerHTML=ids.length?run.parts.map(s=>'<i class="'+(s.c.kind?'link':'')+'" style="flex:'+(s.end-s.start)+'"></i>').join(''):'';
 const accents=$('beatMarks');accents.replaceChildren();
 if(ids.length)for(const s of run.parts)if(s.c.choreo){
   const dot=document.createElement('i');
   dot.style.left=100*(s.start+s.c.beat)/run.duration+'%';accents.append(dot);
 }
 makePath();buildStrip();
 if(!ids.length){time=0;trace.visible=false}
 if(focus>=0){
  const node=strip.querySelector('[data-index="'+focus+'"]');
  if(node){const box=node.getBoundingClientRect(),a=strip.getBoundingClientRect();if(box.right>a.right||box.left<a.left)strip.scrollLeft+=box.left-a.left-a.width*.4}
 }
 dirty=true;
}
function addItem(k,at=ids.length){
 const seq=ids.slice(),order=ids.map((_,i)=>i);
 seq.splice(at,0,k);order.splice(at,0,-1);edit(seq,at,true,carryPlacement(seq,order));
 if(ids.length===seq.length)message(items[k][0]+' · figure '+(at+1));
}
function moveItem(from,to){
 if(from===to||to<0||to>=ids.length)return;
 const seq=ids.slice(),order=ids.map((_,i)=>i);
 seq.splice(to,0,seq.splice(from,1)[0]);order.splice(to,0,order.splice(from,1)[0]);
 edit(seq,to,true,carryPlacement(seq,order));
}
function drag(e,payload){
 runningDrag=payload;e.dataTransfer.setData('text/plain',JSON.stringify(payload));
 e.dataTransfer.effectAllowed=payload.key?'copy':'move';
}
function clean(){strip.classList.remove('over');strip.querySelectorAll('.before,.after').forEach(n=>n.classList.remove('before','after'))}
function target(e){
 const block=e.target.closest('.block');
 let at=ids.length;
 if(block){
   const rect=block.getBoundingClientRect(),before=e.clientX<rect.left+rect.width/2;at=Number(block.dataset.index)+(before?0:1);
   block.classList.add(before?'before':'after');
 }else if(e.target.closest('.bridge'))at=(Number(e.target.closest('.bridge').dataset.seg)+1)/2;
 else strip.classList.add('over');
 return at;
}
strip.ondragover=e=>{
 if(!runningDrag)return;
 e.preventDefault();clean();target(e);
 const b=strip.getBoundingClientRect();
 if(e.clientX>b.right-36)strip.scrollLeft+=16;
 if(e.clientX<b.left+36)strip.scrollLeft-=16;
};
strip.ondragleave=e=>{if(!strip.contains(e.relatedTarget))clean()};
strip.ondrop=e=>{
 e.preventDefault();const p=runningDrag;if(!p)return;
 const at=target(e);clean();runningDrag=null;
 if(p.key)addItem(p.key,at);
 else moveItem(p.idx,at>p.idx?at-1:at);
};
document.addEventListener('dragend',()=>{runningDrag=null;clean()});
function button(parent,cls,title,html,action){
 const el=document.createElement('button');el.className=cls;el.title=title;el.setAttribute('aria-label',title);
 el.innerHTML=html;el.onclick=action;parent.append(el);return el;
}
function buildStrip(){
 strip.replaceChildren();
 ids.forEach((key,i)=>{
   let block=document.createElement('div');block.className='block';block.draggable=true;block.dataset.index=i;block.dataset.seg=i*2;
   block.ondragstart=e=>drag(e,{idx:i});strip.append(block);
   block.innerHTML=icon('grip','grip');
   const marked=isStSq(key)||isChSq(key),grouped=marked||Array.isArray(key);
   const label=isChSq(key)?'ChSq · '+chCaption(key.moves):marked?'StSq · '+key.steps.length+' pas':grouped?codes(key):items[key][0];
   if(grouped)block.classList.add('grouped');
   const act=button(block,'jump','Lire la figure '+(i+1)+' · '+label,'<span class="meta"><b>'+String(i+1).padStart(2,'0')+'</b>'+sec((run.joins[i]?.start??run.duration)-run.cells[i].start)+'</span>'+label,()=>jump(run.cells[i].start,true));
   act.onkeydown=e=>{
     if(e.altKey&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();let to=clamp(i+(e.key==='ArrowLeft'?-1:1),0,ids.length-1);
      moveItem(i,to);strip.querySelectorAll('.jump')[to].focus();
     }
   };
   const controls=document.createElement('div');controls.className='blockTools';block.append(controls);
   if(marked){
     const route=button(block,'courseButton','Examiner le tracé de la séquence','Plan de piste',()=>showCourse(i,false));
     route.draggable=false;
     if(isChSq(key)){
       act.title=key.moves.map(id=>items[id][0]).join(' → ');
       block.classList.add('chBlock');
       button(block,'chReplay','Revoir cette séquence seule','Revoir',()=>{
         jump(run.cells[i].start,true);
         sequenceEnd=run.joins[i]?Math.round(100*run.joins[i].start-1)/100:run.duration;
       });
     }
   }
   const sequence=!grouped&&positionOptions(key);
   const spin=!grouped&&(sequence||spinOptions(key));
   if(spin){
     const hint=document.createElement('small');hint.className='spinNote';
     hint.textContent=(spin.foot==='G'?'Gauche':'Droite')+' · '+(sequence?
        sequence.positions.map(p=>p.turns).join(' + ')+' tours':
        spin.turns+(spin.turns===1?' tour':' tours')+' · '+spin.speed+' %');
     if(sequence){
       act.title=sequence.positions.map(p=>positionName(p.base)+' '+bearing(sequence.foot,p)+' × '+p.turns).join(' → ');
       if(hasTransfer(sequence)){
         const feet=sequence.positions.map(p=>bearing(sequence.foot,p)).filter((v,i,a)=>v!==a[i-1]);
         hint.textContent=feet.join(' → ')+' · '+sequence.positions.reduce((n,p)=>n+p.turns,0)+' tours';
       }
     }
     if(spin.entry==='fly'){
       const c=info.clips[key];
       hint.textContent=c.code+' · '+c.takeoff+' → '+c.arrival+' · '+c.holds.reduce((n,h)=>n+h.turns,0)+' tour'+(c.holds.length===1&&c.holds[0].turns===1?'':'s');
     }
     if(sequence?.choreo){
       const part=run.cells[i];
       const tours=part.c.holds.reduce((n,h)=>n+h.turns,0);
       hint.textContent='ChSp · '+tours+(tours===1?' tour · ♪ ':' tours · ♪ ')+(part.start+part.c.beat).toFixed(2).replace('.',',')+' s';
     }
     act.append(hint);
   }
   const step=!grouped&&edgeData(key);
   if(step){
     const hint=document.createElement('small');hint.className='spinNote';hint.textContent=step.gliding?edgeTitle(step.entry)+' · '+sec(step.seconds):edgePair(step);act.append(hint);
     act.title=edgeTitle(step.entry)+' → '+edgeTitle(step.exit);
   }
   const multi=!grouped&&library.families[info.clips[key].family]?.ids.length>1;
   button(controls,'pencil',isChSq(key)?'Modifier la séquence chorégraphique':grouped?'Modifier le combo':step?.aerial?'Modifier le sens du saut':step?.gliding?'Régler la glisse':step?'Modifier la carre de départ ou créer une suite':spin?'Régler la pirouette ou créer un combo':multi?'Modifier le saut ou créer un combo':'Créer un combo à partir de cette figure',grouped||spin||step||multi?'Modifier':'+ Combo',()=>openCombo(i));
   button(controls,'del','Retirer '+label,icon('close'),()=>{
     const seq=ids.filter((_,idx)=>idx!==i);
     edit(seq,Math.max(0,i-1),true,carryPlacement(seq,ids.map((_,j)=>j).filter(j=>j!==i)));
   });
   const arrows=document.createElement('div');controls.append(arrows);
   button(arrows,'left','Déplacer '+label+' vers la gauche',icon('chevron','flip'),()=>moveItem(i,i-1)).disabled=!i;
   button(arrows,'right','Déplacer '+label+' vers la droite',icon('chevron'),()=>moveItem(i,i+1)).disabled=i===ids.length-1;
   if(i<ids.length-1){
    const part=run.joins[i];
    const b=button(strip,'bridge','Revoir la liaison · '+namesOf[part.c.kind]+' · '+sec(part.end-part.start),icon('track'),()=>jump(part.start,true));
    b.dataset.seg=part.index;
   }
 });
 button(strip,'pad','Choisir une figure à ajouter',icon('plus')+(ids.length?'':'Ajouter une première figure'),()=>{
  document.querySelector('.choice:not([hidden]):not(.jumpChoice[hidden] .choice)').focus();
  message('Choisissez une figure dans la liste.');
 });
}
function historyStep(undo){
 const from=undo?stack:redo,to=undo?redo:stack;
 if(from.length){to.push({ids,placement});const old=from.pop();edit(old.ids,-1,false,old.placement)}
}
$('undo').onclick=()=>historyStep(true);$('redo').onclick=()=>historyStep(false);
$('empty').onclick=()=>edit([]);$('example').onclick=()=>edit(demo.slice(),-1,true,null);
$('play').onclick=()=>play(!playing);$('prev').onclick=()=>skip(-1);$('next').onclick=()=>skip(1);
$('seek').oninput=e=>jump(+e.target.value);
$('rate').onchange=e=>{airReplayEnd=null;rate=+e.target.value};
$('tracks').onclick=()=>{$('tracks').setAttribute('aria-pressed',tracks=!tracks);dirty=true};
$('save').onclick=()=>{
 const link=document.createElement('a');
 const sequences=ids.flat().map(positionOptions).filter(Boolean);
 const version=placement?17:ids.some(isChSq)?16:ids.flat().some(k=>aerialData(k))?15:ids.flat().some(k=>info.clips[k]?.glide?.spiral)?14:ids.flat().some(k=>info.clips[k]?.glide?.low)?13:ids.flat().some(k=>glideOptions(k))?12:ids.some(isStSq)||ids.flat().some(k=>['threeEdge','twEdge'].includes(stepData(k)?.base))?11:
   ids.flat().some(k=>stepData(k)?.changes)?10:
   ids.flat().some(k=>stepKeys.has(k))?9:
   ids.flat().some(k=>info.clips[k].choreo||info.clips[k].holds?.some(h=>isExtension(h.base)))?8:
   ids.flat().some(k=>info.clips[k].holds?.some(h=>styleOf(h.base)))?7:ids.flat().some(k=>info.clips[k].review)?6:sequences.some(hasTransfer)?5:sequences.length?4:ids.flat().some(k=>!Object.hasOwn(library.moves,k))?3:2;
 const url=URL.createObjectURL(new Blob([JSON.stringify({version,figures:ids,placement:placement||undefined,...(personnageVierge(perso,piecesTete)?{}:{personnage:{...perso,modele:chosen}})},null,2)],{type:'application/json'}));
 link.href=url;link.download='Programme de patinage.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),4000);
};
$('open').onclick=()=>$('importer').click();
$('importer').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 try{
  if(file.size>4e6)throw Error();
  const obj=JSON.parse(await file.text());
  obj.figures=migrate(obj.figures);if(![1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17].includes(obj.version)||obj.version<16&&obj.figures.some(isChSq)||!valid(obj.figures)||!obj.figures.length)throw Error();
  if(obj.version===17?!validPlacement(obj.placement,obj.figures.length):'placement' in obj)throw Error();
  edit(obj.figures,-1,true,obj.placement||null);
  const venu=obj.personnage&&lirePersonnage(obj.personnage,piecesTete);
  if(venu){
   const {modele,...reste}=venu;perso=reste;garderPersonnage();
   if(modele!==chosen&&idsOfModels.includes(modele)){$('skins').value=modele;await $('skins').onchange()}
   else{await habiller(perso);refreshPosters();draw()}
  }
  if(!obj.placement||placement)message(venu?'Programme et personnage ouverts.':'Programme ouvert.');
 }catch{message('Choisissez un fichier JSON enregistré avec Programme libre.')}
};
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('theatre').requestFullscreen()}catch{message('Plein écran indisponible dans ce navigateur.')}};
if(!document.fullscreenEnabled)$('full').hidden=true;
function reset(){offset=rise=0;zoom=1;dirty=true}
$('center').onclick=reset;
let gripFocus=false;
$('gripFocus').onclick=()=>{
 const focus=!gripFocus;
 document.querySelector('[data-view="0"]').click();
 gripFocus=focus;
 if(focus&&Math.min(time-displayed.start,displayed.end-time)<displayed.c.glide.grip.catchAt)jump((displayed.start+displayed.end)/2,false);
 dirty=true;
};
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{
 gripFocus=false;
 const old=mode;mode=Number(b.dataset.view);reset();
 if(old===3||mode===3)makePath();
 document.querySelectorAll('[data-view]').forEach(x=>x.setAttribute('aria-pressed',x===b));
});
const pointers=new Map();
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY])};
canvas.onpointermove=e=>{
 const p=pointers.get(e.pointerId);if(!p)return;
 if(pointers.size===2){
  const a=[...pointers.values()].find(x=>x!==p);
  zoom=clamp(zoom*Math.hypot(p[0]-a[0],p[1]-a[1])/Math.max(1,Math.hypot(e.clientX-a[0],e.clientY-a[1])),.38,1.9)
 }else{offset-=(e.clientX-p[0])*.008;rise=clamp(rise+(e.clientY-p[1])*.006,-1.55,1.54)}
 pointers.set(e.pointerId,[e.clientX,e.clientY]);dirty=true;
};
canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>pointers.delete(e.pointerId);
canvas.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(.001*e.deltaY),.38,1.9);dirty=true};canvas.ondblclick=reset;
window.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]'))return;
 if(e.target.matches('select,input')||e.altKey||e.defaultPrevented)return;
 if(e.ctrlKey||e.metaKey){
  if(e.code==='KeyZ'||e.code==='KeyY'){e.preventDefault();historyStep(e.code==='KeyZ'&&!e.shiftKey)}return;
 }
 if(e.code==='Space'){e.preventDefault();play(!playing)}
 if(e.code==='ArrowRight'||e.code==='ArrowLeft'){e.preventDefault();jump(time+(e.code==='ArrowRight'?1:-1)*(e.shiftKey?.5:.04))}
});
initLibrary();
initCombos();const habille=initModels();initPersonnage();initRink();edit(ids,-1,false,placement);await habille;
// Tous les effets graphiques sont préparés en même temps, avant la première image.
allegerCorps();await renderer.compileAsync(scene,camera);
refreshPosters();draw();tickUI();$('load').remove();
requestAnimationFrame(animate);
completerCorps().catch(e=>console.error(e));
}
start().catch(e=>{console.error(e);document.getElementById('load').textContent='La scène 3D ne peut pas démarrer. Ouvrez ce fichier dans Chrome ou Edge avec WebGL activé.'});
