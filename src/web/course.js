// Toutes les mesures utilisent le placement du programme complet. L'arc ou
// la liaison entre deux cases reste en dehors de la séquence étudiée.
function courseMetrics(plan,index){
 const parts=plan.parts.filter(p=>p.index===2*index);
 const start=Math.round(parts[0].start*100),stop=Math.round(parts.at(-1).end*100);
 const frames=plan.frames.slice(start,stop+1);
 let left=Infinity,right=-Infinity,low=Infinity,high=-Infinity,meters=0;
 for(const [i,p] of frames.entries()){
   left=Math.min(left,p.x);right=Math.max(right,p.x);
   low=Math.min(low,p.y);high=Math.max(high,p.y);
   if(i)meters+=Math.hypot(p.x-frames[i-1].x,p.y-frames[i-1].y);
 }
 return {steps:parts.filter(seg=>!seg.c.kind),parts,start,stop,meters,
   length:high-low,width:right-left,iceLength:54*plan.scale,iceWidth:30*plan.scale};
}

function showCourse(index,preview){
 play(false);
 const blocks=ids.slice();
 if(preview)blocks[index]=$('isChSq').checked?makeChSq(draft):$('isStSq').checked?makeStSq(draft):draft.slice();
 let plan=run;
 if(preview){
   // La prévisualisation peut remplacer une case contenant une pirouette
   // personnalisée. Restituer les animations du programme même si on annule.
   try{plan=construct(blocks,placement)}finally{prepareSpins(ids.map(cellMoves))}
 }
 const m=courseMetrics(plan,index),group=cellMoves(blocks[index]);
 const dec=value=>value.toFixed(1).replace('.',',');
 const ch=isChSq(blocks[index]);
 const label=ch?'ChSq':isStSq(blocks[index])?'StSq':'Passage libre';
 $('routeList').setAttribute('aria-label',ch?'Accéder à un mouvement':'Accéder à un pas');
 $('routeTitle').textContent=label+' · '+(ch?chCaption(group):m.steps.length+' pas')+' · '+sec((m.stop-m.start)/100)+' · Piste de '+dec(m.iceLength)+' × '+dec(m.iceWidth)+' m';
 const stats=$('distances');stats.replaceChildren();
 function metric(caption,v,base){
   const el=document.createElement('div'),num=document.createElement('b');
   el.textContent=caption;
   num.textContent=dec(v)+' m'+(base?' · '+Math.round(100*v/base)+' %':'');
   el.append(num);stats.append(el);
 }
 metric('En longueur',m.length,m.iceLength);
 metric('En largeur',m.width,m.iceWidth);
 metric('Trajet du bassin',m.meters);
 const svg=$('routePlot'),buttons=$('routeList');
 svg.replaceChildren();buttons.replaceChildren();
 function plot(tag,props,caption){
   const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
   for(const [k,v] of Object.entries(props))el.setAttribute(k,v);
   if(caption!=null)el.textContent=caption;
   svg.append(el);return el;
 }
 const xy=p=>[286+540*p.y/m.iceLength,166+300*p.x/m.iceWidth];
 plot('rect',{x:16,y:16,width:540,height:300,rx:70,fill:'#f0f8fc',stroke:'#c1dbe5','stroke-width':2});
 for(const x of [180,286,392])plot('path',{d:'M'+x+' 16v300',stroke:x===286?'#e7c7c7':'#d0e4ef','stroke-width':1.4});
 plot('circle',{cx:286,cy:166,r:40,stroke:'#d0e4ef',fill:'none'});
 const traces=[];
 for(const seg of m.parts){
    let d='';
    for(let i=Math.round(seg.start*100),end=Math.round(seg.end*100);i<=end;i++){
       const [x,y]=xy(plan.frames[i]);
       d+=(d?'L':'M')+x.toFixed(1)+' '+y.toFixed(1);
    }
    const link=seg.c.kind;
    const pen=link?'#678396':seg.c.start.state[0]===1?'#04766c':'#b4531d';
    const path=plot('path',{d,stroke:pen,'stroke-width':link?2:3.3,'stroke-linecap':'round','stroke-linejoin':'round',fill:'none'});
    if(link&&link!=='onedge')path.setAttribute('stroke-dasharray','4 5');
    if(!link)traces.push(path);
 }
 const placed=[];
 function highlight(active){
    traces.forEach((line,i)=>{
      line.setAttribute('opacity',active<0||active===i?1:.24);
      line.setAttribute('stroke-width',active===i?5.5:3.3);
      buttons.children[i].classList.toggle('current',i===active);
    });
 }
 const point=i=>xy(plan.frames[i]);
 for(const [i,seg] of m.steps.entries()){
    const [cx,cy]=point(Math.round(seg.start*100));
    const pen=traces[i].getAttribute('stroke');
    let x=cx,y=cy;
    for(let k=0;k<36;k++){
      const radius=k?22+10*Math.floor((k-1)/8):0;
      x=clamp(cx+radius*Math.cos(k*pi/4),17,555);
      y=clamp(cy+radius*Math.sin(k*pi/4),18,313);
      if(placed.every(([a,b])=>Math.hypot(a-x,b-y)>23))break;
    }
    if(i<20){
      placed.push([x,y]);
      if(x!==cx||y!==cy)plot('path',{d:'M'+x+' '+y+'L'+cx+' '+cy,stroke:pen,'stroke-width':1.25});
      const marker=plot('circle',{cx:x,cy:y,r:10,fill:pen,stroke:'white','stroke-width':1.6});
      marker.style.pointerEvents='all';marker.style.cursor='pointer';
      marker.onclick=()=>buttons.children[i].click();
      marker.onpointerenter=()=>highlight(i);marker.onpointerleave=()=>highlight(-1);
      plot('text',{x,y:y+4,fill:'white','text-anchor':'middle'},i+1);
    }
    const step=chInfo(group[i]);
    const caption=(i+1)+' · '+(step.turns?'Twizzle × '+step.turns:seg.c.label.replace(' réglable',''));
    const timing=ch?' · '+sec(seg.start-m.start/100):'';
    const b=button(buttons,'',caption+' · '+edgePair(step),caption+timing,()=>{
      $('course').close();
      if(preview){
         const row=$('draft').children[2*i];
         row.scrollIntoView({block:'center'});row.querySelector('select,strong[tabindex]').focus({preventScroll:true});
      }else jump(motionPeak(seg),false);
    });
    b.onpointerenter=b.onfocus=()=>highlight(i);
    b.onpointerleave=b.onblur=()=>highlight(-1);
 }
 const [x,y]=point(m.stop);
 plot('path',{d:'M'+x+' '+y+'m-6 -6h12v12h-12z',stroke:'#fff','stroke-width':2,fill:'#0e3048'});
 $('routeNote').textContent='Trajet du bassin. Vert pour un départ à gauche, orange à droite. Le carré marque la fin. Les pourcentages mesurent les écarts entre les extrémités du trajet, sans attribuer de niveau. '+(preview?'Choisissez un pas pour le modifier.':'Choisissez un pas pour le revoir.');
 if(ch)$('routeNote').textContent='Le point numéroté indique le départ de chaque ligne. Vert pour le pied gauche, orange pour le droit. Les temps sont relatifs à la séquence. '+(preview?'Choisissez une ligne à modifier.':'Choisissez une ligne pour revoir la pose clé.');
 $('course').showModal();
}
