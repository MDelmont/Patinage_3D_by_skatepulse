// Le dialogue travaille sur une copie légère de la trajectoire, sans modifier
// le programme ni reconstruire les tampons d’animation à chaque déplacement.
function initRink(){
 const plot=$('rkPlot'),modal=$('rinkEditor'),pick=$('rkPick'),cards=$('rkCards');
 let active=0,base,shape,manual,dragging=null;
 const dec=v=>v.toFixed(1).replace('.',',');
 const num=i=>String(i+1).padStart(2,'0');
 const title=i=>{
   const id=ids[i];
   if(isChSq(id))return 'ChSq · '+chCaption(id.moves);
   if(isStSq(id))return 'StSq · '+id.steps.length+' pas';
   return Array.isArray(id)?codes(id):items[id][0];
 };
 function svg(tag,attrs,caption){
   const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
   for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
   if(caption!=null)el.textContent=caption;
   plot.append(el);return el;
 }
 function redraw(){
   const z=10/shape.scale;
   plot.replaceChildren();
   const rect=(pad,fill,stroke)=>svg('rect',{x:-270+pad,y:-150+pad,width:540-2*pad,height:300-2*pad,rx:70-pad,fill,stroke,'stroke-width':1});
   rect(0,'#ffecdb','#cd9468');rect(2*z,'#f8fcff','none');
   for(let x=-250;x<=250;x+=50)svg('path',{d:'M'+x+' -126v252',stroke:'#e0ecf1','stroke-width':.75});
   for(let y=-100;y<=100;y+=50)svg('path',{d:'M-247 '+y+'h494',stroke:'#e0ecf1','stroke-width':.75});
   for(const x of [-106,0,106])svg('path',{d:'M'+x+' -149v298',stroke:x?'#c3d9ec':'#edc0c1','stroke-width':1.5});
   for(const [cx,cy] of [[0,0],[183,79],[183,-79],[-183,79],[-183,-79]])svg('circle',{cx,cy,r:cx?35:42,stroke:cx?'#eddbd5':'#d0e0ec',fill:'none','stroke-width':1});
   const xy=([x,y])=>[+(y*z).toFixed(2),+(x*z).toFixed(2)];
   for(const selected of [false,true])for(const s of shape.parts){
     const key=s.index===2*active;
     if(key!==selected)continue;
     const link=!!(s.index%2);
     const d='M'+s.line.map(v=>xy(v).join(' ')).join('L');
     const path=svg('path',{d,fill:'none',stroke:link?'#b16225':key?'#00786e':'#547698','stroke-width':key?3.6:2.2});
     if(link)path.setAttribute('stroke-dasharray','4 4');
     else path.dataset.case=s.index/2;
   }
   if(shape.gap<2){
     const [cx,cy]=xy(shape.near);
     svg('circle',{cx:clamp(cx,-280,280),cy:clamp(cy,-159,159),r:8,stroke:'#b43d12',fill:'none','stroke-width':2});
   }
   const end=xy(shape.parts.at(-1).line.at(-1));
   svg('rect',{x:end[0]-5,y:end[1]-5,width:10,height:10,rx:2,fill:'#102e47',stroke:'white'});
   for(const i of [...ids.keys()].filter(i=>i!==active).concat(active)){
     const a=routeEntry(shape,i),[cx,cy]=xy([a.x,a.y]),sel=i===active;
     const g=svg('g',{'data-pin':i,transform:'translate('+cx+' '+cy+')'});
     if(sel)g.append(svg('path',{transform:'rotate('+(180-a.angle)+')',d:'M12 0H35M29 -6L35 0 29 6',stroke:'#00605a',fill:'none','stroke-width':3}));
     g.append(svg('circle',{r:sel?13:10.5,stroke:'#fff','stroke-width':2,fill:sel?'#006a60':'#264c6d'}));
     g.append(svg('text',{x:0,y:4,fill:'white',stroke:'none','text-anchor':'middle'},i+1));
     if(sel)g.append(svg('circle',{r:16,stroke:'#0b9784',fill:'none','stroke-width':1.2}));
   }
 }
 function update(){
   redraw();
   pick.value=String(active);
   for(const [i,el] of [...cards.children].entries())el.setAttribute('aria-pressed',String(i===active));
   const a=routeEntry(shape,active),gap=shape.gap;
   $('rkSize').textContent=dec(54*shape.scale)+' × '+dec(30*shape.scale)+' m';
   const status=$('rkGap');
   status.className=gap<.65?'outside':gap<2?'close':'';
   status.textContent=gap<0?'Hors piste de '+dec(-gap)+' m':gap<.65?'Trop près des bandes · minimum 0,65 m':(gap<2?'Près des bandes · ':'Marge aux bandes · ')+dec(gap)+' m';
   $('rkReview').disabled=$('rkApply').disabled=$('rkView').disabled=gap<.65;
   $('rkX').value=a.y.toFixed(1);$('rkY').value=(-a.x).toFixed(1);
   const angle=Math.round(principal(pi-a.angle*rad)/rad);
   $('rkHeading').value=angle;$('rkAngle').textContent=angle+'°';
   for(const [name,i] of [['rkIn',active-1],['rkOut',active]]){
     const s=shape.joins[i],limit=steeringLimit(s),el=$(name);
     el.disabled=!limit;el.min=-limit;el.max=limit;el.value=s?a.bends[i]:0;
     $(name+'Deg').textContent=limit?Math.round(a.bends[i])+'°':'—';
     $(name+'Text').textContent=s?namesOf[s.c.kind]+' · '+sec((s.c.n-1)/100)+(limit?'':' · fixe'):i<0?'Début du programme':'Fin du programme';
   }
 }
 function select(i){
   active=i;update();
   cards.children[i].scrollIntoView({block:'nearest',inline:'nearest'});
 }
 function place(ref,p,correct=true){
   if(correct&&$('rkAuto').checked)followEntry(base,ref,p);
   shape=anchoredRoute(base,p);manual=true;update();
 }
 function position(delta,ref=shape){
   const p=routeEntry(ref,active);
   Object.assign(p,delta);place(ref,p);
 }
 $('rinkOpen').onclick=()=>{
   if(!ids.length)return;
   play(false);base=run.route.base;shape=run.route.shape;
   manual=!!placement;
   pick.replaceChildren();cards.replaceChildren();
   ids.forEach((v,i)=>{
     const text=title(i);
     pick.add(new Option(num(i)+' · '+text,i));
     const b=button(cards,'',text,'',()=>select(i));
     const name=document.createElement('span');name.textContent=text;
     const t=document.createElement('b');t.textContent=num(i)+'   ·   '+clock(run.cells[i].start);
     b.append(t,name);
   });
   modal.showModal();select(placement?.anchor??displayed?.step??0);
 };
 pick.onchange=()=>select(Number(pick.value));
 $('rkHeading').oninput=e=>position({angle:principal(pi-Number(e.target.value)*rad)/rad});
 for(const [key,axis,sign] of [['rkX','y',1],['rkY','x',-1]]){
   $(key).onchange=e=>{
     const v=e.target.valueAsNumber;
     if(Number.isFinite(v))position({[axis]:sign*clamp(v,-30*shape.scale,30*shape.scale)});
     else update();
   };
 }
 for(const [key,d] of [['rkIn',-1],['rkOut',0]]){
   $(key).oninput=e=>{
     const p=routeEntry(shape,active);
     p.bends[active+d]=Number(e.target.value);
     place(shape,p,false);
   };
 }
 function local(e){
   const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(plot.getScreenCTM().inverse());
   return [p.y*shape.scale/10,p.x*shape.scale/10];
 }
 plot.onpointerdown=e=>{
   if(dragging||e.button!==0)return;
   const pin=e.target.closest('[data-pin]'),line=e.target.closest('[data-case]');
   const [x,y]=local(e);
   if(!pin&&line){select(Number(line.dataset.case));return}
   if(pin)select(Number(pin.dataset.pin));
   const p=routeEntry(shape,active);
   dragging={id:e.pointerId,x:pin?p.x-x:0,y:pin?p.y-y:0,ref:shape};
   plot.setPointerCapture(e.pointerId);
   if(!pin)position({x,y});
 };
 plot.onpointermove=e=>{
   if(e.pointerId!==dragging?.id)return;
   const [x,y]=local(e);
   position({x:clamp(x+dragging.x,-15*shape.scale,15*shape.scale),y:clamp(y+dragging.y,-27*shape.scale,27*shape.scale)},dragging.ref);
 };
 plot.onpointerup=plot.onpointercancel=plot.onlostpointercapture=()=>{dragging=null};
 $('rkReset').onclick=()=>{shape=base;manual=false;update()};
 $('rkCenter').onclick=()=>{
   const p=routeEntry(shape,active);
   let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
   for(const s of shape.parts)for(const [x,y] of s.line){
     x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);
   }
   p.x-=(x0+x1)/2;p.y-=(y0+y1)/2;place(shape,p,false);
 };
 $('rkCancel').onclick=()=>modal.close();
 function commit(view,review=false){
   if(shape.gap<.65)return;
   const config=manual?routeEntry(shape,active):null;
   modal.close();
   if(config||placement)edit(ids,active,true,config);
   if(view)document.querySelector('[data-view="3"]').click();
   if(review){
     document.querySelector('[data-view="0"]').click();
     const start=run.joins[active-1]?.start??run.cells[active].start;
     jump(start,true);
     sequenceEnd=run.joins[active]?run.joins[active].end-.01:run.duration;
   }else jump(run.cells[active].start,view);
 }
 $('rkApply').onclick=()=>commit(false);
 $('rkView').onclick=()=>commit(true);
 $('rkReview').onclick=()=>commit(false,true);
 modal.onclose=()=>{dragging=null;shape=base=null};
}
