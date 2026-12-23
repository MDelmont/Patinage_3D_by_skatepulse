// Seuls les trois mouvements de base sont stockés. Une réflexion des
// poses et des appuis produit l'autre sens, sans nouvelle liaison.
const aerialPreset=['split','russian','butterfly'];
const aerials=new Map();
const aerialData=id=>aerials.get(id);
const aerialKey=(base,foot)=>foot==='L'?base:base+':R'+info.clips[base].aerial.entry.slice(1);
for(const base of aerialPreset){
 const c=info.clips[base],spec=c.aerial;
 const mirror=edge=>'R'+edge.slice(1);
 const id=mirror(spec.entry),key=aerialKey(base,'R');
 const data=new Float32Array(stride*c.n),contacts=new Float32Array(6*c.n);
 for(let i=0;i<c.n;i++)projectSpin(c,i,0,true,data,contacts,i);
 const flip={...spec,entry:id,exit:'L'+spec.exit.slice(1)};
 info.clips[key]={...c,aerial:flip,offset:0,sample:0,poseData:data,bladeData:contacts,
   hits:c.hits?.map(([t,s])=>[t,s==='G'?'D':'G']),start:reflectAnchor(c.start),end:reflectAnchor(c.end)};
 library.profiles[key]=['pas'+flip.entry,'pas'+flip.exit];
 items[key]=items[base];
 for(const [k,s] of [[base,spec],[key,flip]])aerials.set(k,{...s,aerial:true});
}
function editAerial(row,index,s){
 row.classList.add('stepRow','airRow');
 const fields=document.createElement('fieldset');
 const label=document.createElement('label'),select=document.createElement('select');
 label.textContent='Sens de rotation';
 select.dataset.aerial='foot';
 select.setAttribute('aria-label','Sens de rotation · '+(index+1));
 select.add(new Option('Vers la gauche','L'));select.add(new Option('Vers la droite','R'));
 select.value=s.entry[0];
 select.onchange=()=>{
   draft=setStepEntry(draft,index,select.value+s.entry.slice(1));
   refreshDraft();
   $('draft').children[2*index].querySelector('[data-aerial]').focus();
 };
 label.append(select);fields.append(label);row.append(fields);
 const summary=document.createElement('footer');
 summary.textContent=edgeTitle(s.entry)+' → '+edgeTitle(s.exit);
 row.append(summary);
}
// Même pondération des segments que dans le générateur du vol.
const aerialMass=[['Bassin',.18],['Buste',.32],['Tête',.08],...['.G','.D'].flatMap(s=>
   [['Cuisse',.055],['Jambe',.08],['Patin',.025],['Bras',.015],['Avant-bras',.022],['Main',.013]].map(([k,w])=>[k+s,w])
 )].map(([k,w])=>[10*boneIndex(k),w]);
function flightProfile(c){
 const [a,b]=c.flight[0].map(t=>Math.round(t*100)),data=c.poseData||clip;
 const points=[];
 for(let i=a;i<=b;i++){
   const j=c.offset+i*stride;
   points.push([0,1,2].map(n=>aerialMass.reduce((v,[k,w])=>v+w*data[j+k+n],0)));
 }
 const first=points[0],last=points.at(-1);
 const arc=points.map(p=>p[2]-first[2]);
 return {a,b,arc,rise:Math.max(...arc),length:Math.hypot(last[0]-first[0],last[1]-first[1])};
}
function airDiagram(seg,zoomed){
 const svg=$('edgeDiagram'),{a,b,arc,rise,length}=flightProfile(seg.c);
 const format=v=>v.toFixed(2).replace('.',',');
 const timing=format((b-a)/100)+' s';
 $('edgePair').textContent=timing+' de vol';
 $('mapMode').textContent=zoomed?'Vol entier':'Sommet';
 $('edgeNote').textContent='Montée '+Math.round(rise*100)+' cm · Portée '+format(length)+' m';
 svg.replaceChildren();
 function add(tag,attrs){
   const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
   for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
   svg.append(el);return el;
 }
 const start=zoomed?Math.round((b-a)*.28):0,end=b-a-start;
 const baseline=zoomed?Math.min(arc[start],arc[end]):Math.min(0,...arc);
 const x=i=>10+184*(i-start)/(end-start),y=i=>78-62*(arc[i]-baseline)/(rise-baseline);
 const path=stop=>arc.slice(start,stop+1).map((_,k)=>(k?'L':'M')+x(k+start).toFixed(2)+' '+y(k+start).toFixed(2)).join('');
 const top=arc.indexOf(rise);
 add('path',{d:'M10 78H194M'+x(top)+' 78V16',stroke:'#9eb6c4','stroke-width':1.2,'stroke-dasharray':'3 3',fill:'none'});
 add('path',{d:path(end),stroke:'#82a3b4','stroke-width':2.4,'stroke-dasharray':'4 4',fill:'none'});
 const active=add('path',{stroke:'#067870','stroke-width':3,fill:'none'});
 for(const i of [start,top,end])add('circle',{cx:x(i),cy:y(i),r:3.5,stroke:'#295567','stroke-width':1.4,fill:'white'});
 const cursor=add('circle',{r:5.7,stroke:'white','stroke-width':1.6,fill:'#c06528'});
 return t=>{
   const i=clamp(Math.round(t*100)-a,start,end);
   active.setAttribute('d',path(i));cursor.setAttribute('cx',x(i));cursor.setAttribute('cy',y(i));
 };
}
