// Vue locale du pas, indépendante du placement général sur la piste.
// Les segments viennent des points d’appui, relevés à 100 Hz.
let shownStep=null,stepPlot=null,detailView=false;
function buildDiagram(seg,infoStep,zoomed){
 const n=seg.c.n,start=Math.round(100*seg.start),mid=Math.floor(n/2);
 const frames=run.frames.slice(start,start+n);
 const support=i=>frames[i].contacts.find(Boolean);
 const a=support(0),b=support(n-1);
 const angle=-Math.atan2(b[1]-a[1],b[0]-a[0]);
 const xy=p=>rotate(p[0]-a[0],p[1]-a[1],angle);
 const half=infoStep.gliding?45:infoStep.turns?Math.round((infoStep.turns*.30+.17)*100):({loop:122,tw:72,cross:86,toesteps:74,roll:36})[infoStep.base]||28;
 const low=zoomed?mid-half:0,high=zoomed?mid+half:n-1;
 const visible=frames.slice(low,high+1).flatMap(f=>f.contacts.filter(Boolean).map(xy));
 const X=visible.map(v=>v[0]),Y=visible.map(v=>v[1]);
 const x=(Math.min(...X)+Math.max(...X))/2,y=(Math.min(...Y)+Math.max(...Y))/2;
 const scale=Math.min(180/(Math.max(...X)-Math.min(...X)),67/(Math.max(...Y)-Math.min(...Y)));
 const locate=p=>{
   const [u,v]=xy(p);return [+(102+(u-x)*scale).toFixed(2),+(46-(v-y)*scale).toFixed(2)];
 };
 const svg=$('edgeDiagram');
 svg.replaceChildren();
 function node(name,attrs){
   const el=document.createElementNS('http://www.w3.org/2000/svg',name);
   for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
   svg.append(el);return el;
 }
 const pens=['#00766d','#b75c20'],traces=[];
 for(const side of [0,1]){
   const coords=[];
   let path='',prior=false;
   for(let i=low;i<=high;i++){
     const p=frames[i].contacts[side];
     const kind=frames[i].surfaces?.[side]||'blade';
     if(p)path+=(prior===kind?' L':' M')+locate(p).join(' ');
     prior=p&&kind;coords.push(path.length);
   }
   if(!path)continue;
   node('path',{d:path,stroke:pens[side],'stroke-opacity':.36,'stroke-width':2.2,'stroke-dasharray':'3 4'});
   const trace=node('path',{stroke:pens[side],'stroke-width':2.65});
   traces.push({trace,path,coords});
 }
 for(const i of [low,high]){
   const [cx,cy]=locate(support(i));
   node('circle',{cx,cy,r:3.1,fill:'white',stroke:'#324f67','stroke-width':1.2});
 }
 // Une pointe immobile ne produit aucun segment. Matérialiser chaque
 // appui à partir des coordonnées de la lame mesurées pendant la tenue.
 const pins=(infoStep.plants||[]).map((at,i)=>{
   const hand=leadingFoot(infoStep,at);
   const [cx,cy]=locate(frames[Math.round(at*100)].contacts[hand]);
   const mark=node('circle',{cx,cy,r:zoomed?4.7:2.9,stroke:pens[hand],'stroke-width':1.6});
   if(zoomed){
     const label=node('text',{x:cx,y:cy+(cy>46?17:-10),'text-anchor':'middle','font-size':12,'font-weight':700,stroke:'none',fill:pens[hand]});
     label.textContent=i+1;
   }
   return {mark,hand,when:infoStep.changes[i]};
 });
 const pointer=()=>node('path',{d:'M11 0 L-5 -5 L-2 0 L-5 5 Z',stroke:'#fff','stroke-width':1.5});
 const arrow=pointer(),second=infoStep.gliding?pointer():null;
 return t=>{
   const j=clamp(Math.round(t*100),0,n-1),k=clamp(j,low,high);
   for(const {trace,path,coords} of traces)trace.setAttribute('d',path.slice(0,coords[k-low]));
   for(const {mark,hand,when} of pins)mark.setAttribute('fill',t>=when?pens[hand]:'white');
   const f=frames[j];
   const loaded=infoStep.changes?leadingFoot(infoStep,t):t<seg.c.switch?0:1;
   function show(el,hand){
     el.style.display=k===j&&f.contacts[hand]?'':'none';
     if(k!==j||!f.contacts[hand])return;
     const [cx,cy]=locate(f.contacts[hand]);
     if(f.surfaces){
       const kind=f.surfaces[hand];
       el.setAttribute('d',kind==='knee'?'M-5 0a5 5 0 1 0 10 0a5 5 0 1 0 -10 0':kind==='boot'?'M-6 -3H6V3H-6Z':'M11 0 L-5 -5 L-2 0 L-5 5 Z');
     }
     // L'image de fin est partagée avec la liaison et utilise son tampon.
     const d=f.seg.c.poseData||clip,idx=f.k+10*(hand?rightSkate:leftSkate)+3;
     const yaw=Math.atan2(2*(d[idx+3]*d[idx+2]+d[idx]*d[idx+1]),1-2*(d[idx+1]**2+d[idx+2]**2));
     el.setAttribute('fill',pens[hand]);
     el.setAttribute('transform','translate('+cx+' '+cy+') rotate('+(-(yaw+f.tr[2]+angle-pi/2)/rad)+')');
   }
   if(second){show(arrow,0);show(second,1)}
   else show(arrow,f.contacts[loaded]?loaded:1-loaded);
 };
}
function renderDiagram(){
 const step=studyMotion(shownStep);
 $('stepMap').setAttribute('aria-pressed',String(detailView));
 $('mapMode').textContent=detailView?'Vue entière':'Agrandir';
 stepPlot=step.aerial?airDiagram(shownStep,detailView):buildDiagram(shownStep,step,detailView);
}
function displayStep(seg,t){
 const step=seg&&studyMotion(seg);
 const current=step?seg:null;
 const nav=$('stepNav'),mobile=$('stepSelect');
 if(current!==shownStep){
   shownStep=current;
   nav.hidden=mobile.hidden=!current;
   nav.replaceChildren();mobile.replaceChildren();
   stepPlot=null;
   if(current){
     $('edgePair').textContent=edgePair(step);$('edgeNote').textContent=step.detail;
     $('stepMap').setAttribute('aria-label',step.aerial?'Agrandir ou réduire la trajectoire du centre de masse':'Agrandir ou réduire le tracé du pas');
     $('stepMap').title=step.aerial?'Centre de masse estimé en vol. Montée depuis l’appel et distance horizontale de l’appel à la réception.':seg.c.glide?.spiral?'La flèche suit la lame d’appui. Cliquer pour changer le zoom.':seg.c.glide?.low?'Flèche pour une lame, cercle pour un genou, rectangle pour le côté de la bottine. Cliquer pour changer le zoom.':step.gliding?'Les deux flèches indiquent les pointes des patins. Cliquer pour changer le zoom.':edgeTitle(step.entry)+' → '+edgeTitle(step.exit)+'. La flèche indique la pointe du patin. Cliquer pour changer le zoom.';
     const title=new Option('Revoir','');title.disabled=true;mobile.add(title);
     const replay=()=>{
       const [take,land]=seg.c.flight[0];
       jump(seg.start+take-.38,true);
       airReplayEnd=seg.start+land+.33;
       $('rate').value='.25';
     };
     const cues=step.cues.slice();
     const neighbour=(delta,caption)=>{
       const target=run.parts[run.parts.indexOf(seg)+delta*2];
       if(!target||target.step!==seg.step||!studyMotion(target))return;
       const label='Revoir '+target.c.label,at=motionPeak(target);
       button(nav,'stepLink',label,caption,()=>jump(at,false));
       mobile.add(new Option(caption+' '+target.c.label,'@'+at));
     };
     neighbour(-1,'←');
     if(step.base==='loop')cues.splice(2,0,[3.18,'Croisement']);
     cues.forEach(([at,label],i)=>{
       const caption=label;
       const pin=step.plants?.includes(at);
       const name=step.aerial?label:pin?'Pointe '+label+' · pied '+(leadingFoot(step,at)?'droit':'gauche'):i===0?'Entrée · '+edgeTitle(step.entry):i===cues.length-1?'Sortie · '+edgeTitle(step.exit):label;
       const b=button(nav,'','Revoir '+name,caption,()=>jump(seg.start+at,false));
       b.dataset.study=i;b.dataset.at=at;mobile.add(new Option(name,at));
     });
     if(step.aerial){
       button(nav,'airReplay','Revoir le saut au quart de la vitesse','↻ ¼×',replay);
       mobile.add(new Option('Revoir à ¼×','replay'));
     }
     neighbour(1,'→');
     mobile.value='';
     mobile.onchange=()=>mobile.value==='replay'?replay():jump(mobile.value.startsWith('@')?Number(mobile.value.slice(1)):seg.start+Number(mobile.value),false);
     renderDiagram();
   }
 }
 $('stepMap').hidden=!current||!tracks;
 if(!current)return;
 if(tracks)stepPlot(t);
 const phase=step.aerial?edgePair(step)+' · '+(step.entry[0]==='L'?'Rotation à gauche':'Rotation à droite'):step.entry[0]===step.exit[0]?step.turn:sideName(step.entry)+' → '+sideName(step.exit).toLowerCase();
 const group=cellMoves(ids[seg.step]);
 const order=Array.isArray(group)?(seg.inner+1)+' / '+group.length+' · ':'';
 $('counter').textContent=(isChSq(ids[seg.step])?'ChSq · ':isStSq(ids[seg.step])?'StSq · ':'')+order+phase;
 let value='';
 for(const b of nav.children){
   if(!b.dataset.at)continue;
   const active=Math.abs(t-Number(b.dataset.at))<(step.aerial?.054:.095);
   b.setAttribute('aria-pressed',String(active));
   if(active)value=b.dataset.at;
 }
 if(mobile.value!==value)mobile.value=value;
}
$('stepMap').onclick=()=>{
 detailView=!detailView;renderDiagram();
 if(detailView)jump(shownStep.start+(shownStep.c.n-1)/200,false);
 dirty=true;
};
function newStepChain(preset=stepChain){
 if(storeLimit-countMoves(ids)<preset.length){message('Programme complet');return}
 openCombo(-1,preset);
}
function compareSteps(){
 if(storeLimit-countMoves(ids)<2){message('Programme complet');return}
 const i=ids.length;
 edit([...ids,'three','bracket'],i);jump(run.cells[i].start+2,false);
}
function editStep(row,index,step){
 row.classList.add('stepRow');
 const fields=document.createElement('fieldset');
 fields.setAttribute('aria-label','Carre de départ · '+(index+1));
 const cfg=step.entry.split('');
 const choose=(slot,label,choices)=>{
   const el=document.createElement('label'),pick=document.createElement('select');
   el.textContent=label;el.append(pick);fields.append(el);
   pick.setAttribute('aria-label',label+' · pas '+(index+1));pick.dataset.edge=slot;
   for(const [id,title] of choices)pick.add(new Option(title,id));
   pick.value=cfg[slot];
   pick.onchange=()=>{
     cfg[slot]=pick.value;
     draft=setStepEntry(draft,index,cfg.join(''));refreshDraft();
     $('draft').children[index*2].querySelector('[data-edge="'+slot+'"]').focus();
   };
 };
 choose(0,'Pied',[['L','Gauche'],['R','Droit']]);
 choose(1,'Sens',[['F','Avant'],['B','Arrière']]);
 choose(2,'Carre',step.outer?[['O','Extérieure']]:[['O','Extérieure'],['I','Intérieure']]);
 if(step.outer){
   const edge=fields.querySelector('[data-edge="2"]');
   edge.disabled=true;edge.title='Ce pas commence sur une carre extérieure.';
 }
 if(step.turns){
   const label=document.createElement('label'),pick=document.createElement('select');
   label.textContent='Tours';label.append(pick);fields.append(label);fields.classList.add('twTurns');
   pick.dataset.twist=index;pick.setAttribute('aria-label','Tours du twizzle · pas '+(index+1));
   for(const count of [1,2,3,4])pick.add(new Option(String(count),count));
   pick.value=String(step.turns);
   pick.onchange=()=>{
     draft[index]=stepKey(step.base,step.entry,Number(pick.value));refreshDraft();
     $('draft').querySelector('[data-twist="'+index+'"]').focus();
   };
 }
 row.append(fields);
 const summary=document.createElement('footer');
 const status=document.createElement('output');
 status.textContent=edgePair(step)+' · Sortie · '+edgeTitle(step.exit);
 if(step.turns===1)status.textContent+=' · 1 tour pour s’exercer. En StSq, prévoir au moins 2 tours.';
 summary.append(status);row.append(summary);
}
