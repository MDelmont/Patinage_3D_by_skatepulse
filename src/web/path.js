// Rigid alignment at the point of support. Rotations here are in radians.
const rad=Math.PI/180,pi=Math.PI,stride=info.names.length*10;
const principal=a=>Math.atan2(Math.sin(a),Math.cos(a));
const rotate=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
const point=(d,x,y)=>add(d,rotate(x,y,d[2]));
const matrix=(x,y,a,b)=>{let [u,v]=rotate(...b,a);return [x-u,y-v,a]};
// Curvature only affects connecting glides. It moves the entire skeleton rigidly
// about the loaded ankle. Integration uses the midpoint tangent in each interval.
const paths=new Map();
function prepare(key,bend=0,cache=true){
 const hash=key+':'+bend;
 if(paths.has(hash))return paths.get(hash);
 const c=info.clips[key],n=c.n,poses=[],coords=[];
 const data=c.poseData||clip;
 let [x,y]=[0,0],prior=[0,0],prev=0;
 for(let i=0;i<n;i++){
   let f=i/(n-1),k=c.offset+i*stride,a=bend*fade(0,1,f);
   let foot=c.switch&&i>=100*c.switch?c.end.state[0]:c.start.state[0];
   let j=k+(foot===1?leftSkate:rightSkate)*10;
   let pivot=[data[j],data[j+1]];
   if(i===0){x=pivot[0];y=pivot[1]}
   else {
    let move=rotate(pivot[0]-prior[0],pivot[1]-prior[1],(prev+a)*.5);
    x+=move[0];y+=move[1];
   }
   let d=bend?matrix(x,y,a,pivot):[0,0,0];
   poses.push(d);
   if(i%30===0||i===n-1)coords.push(point(d,data[k],data[k+1]));
   prior=pivot;prev=a;
 }
 const result={poses,coords,end:point(poses[n-1],...c.end.origin),turn:(c.glide?c.glide.rate*rad*(c.n-1)/100*c.start.state[0]*c.start.state[1]*c.start.state[2]:principal((c.end.angle-c.start.angle)*rad))+bend};
 if(cache)paths.set(hash,result);
 return result;
}
function attach(last,key,steer=0,cache=true){
 const c=info.clips[key],curve=prepare(key,steer,cache);
 const orient=last.heading-c.start.angle*rad;
 const align=matrix(...last.pos,orient,c.start.origin);
 let minX=last.minX,minY=last.minY,maxX=last.maxX,maxY=last.maxY;
 for(let r of curve.coords){
   const [x,y]=point(align,...r);
   minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);
 }
 const seg={align,curve,key,c,steer,heading:last.heading};
 return {pos:point(align,...curve.end),heading:last.heading+curve.turn,minX,maxX,minY,maxY,
  parts:last.parts.concat(seg),strain:last.strain+Math.abs(steer)};
}
// Beam search chooses a smooth route before playback. Moving the boards only
// happens when the user edits a programme, never during a performance.
function layout(ids,connections){
 const grade=o=>{
   const dx=o.maxX-o.minX,dy=o.maxY-o.minY;
   return 1.65*Math.max(0,dx-19)**2+1.15*Math.max(0,dy-41)**2+.13*(dx+dy)+o.strain*6;
 };
 let beam=[];
 for(let h=-90;h<90;h+=15)
   beam.push(attach({pos:[0,0],heading:h*rad,minX:0,maxX:0,minY:0,maxY:0,parts:[],strain:0},ids[0]));
 for(let i=1;i<ids.length;i++){
   const k=connections[i-1],s=Math.min(75,info.clips[k].n*.33)*rad;
   const opts=k.startsWith('@')||info.clips[k].kind==='onedge'?[0]:[-s,-s/2,0,s/2,s];
   const nxt=[];
   for(let p of beam)for(let a of opts){
     const result=attach(attach(p,k,a),ids[i]);result.cost=grade(result);
     nxt.push(result);
   }
   nxt.sort((a,b)=>a.cost-b.cost);
   beam=nxt.slice(0,28);
 }
 beam.sort((a,b)=>grade(a)-grade(b));
 return beam[0];
}
// Conserver les mesures des lames intactes. Les appuis sur le tissu
// ou le cuir sont déduits des articulations de la pose déjà projetée.
const knees=[boneIndex('Genou.G'),boneIndex('Genou.D')];
function lowContacts(c,data,k,tr,contacts){
 const base=c.glide.base,limit=c.contactZ+.0007;
 const surfaces=contacts.map(c=>c?'blade':null);
 for(const side of [0,1]){
   const j=k+10*knees[side];
   if(base==='slide'&&data[j+2]<=limit){
     contacts[side]=point(tr,data[j],data[j+1]);
     surfaces[side]='knee';
   }
   const a=k+10*(side?rightSkate:leftSkate);
   if(base==='lunge'&&data[a+2]<=limit){
     // Flanc du cuir sous l'avant-pied, en coordonnées du patin.
     const x=data[a+3],y=data[a+4],z=data[a+5],w=data[a+6];
     const u=side?.052:-.052,v=-.086,h=-.062;
     const dx=u*(1-2*(y*y+z*z))+2*v*(x*y-z*w)+2*h*(x*z+y*w);
     const dy=2*u*(x*y+z*w)+v*(1-2*(x*x+z*z))+2*h*(y*z-x*w);
     contacts[side]=point(tr,data[a]+dx,data[a+1]+dy);
     surfaces[side]='boot';
   }
 }
 return surfaces;
}
function contactLabel(surfaces){
 if(surfaces?.includes('boot'))return 'Lame et bottine';
 if(!surfaces?.includes('knee'))return null;
 if(surfaces.every(k=>k==='knee'))return 'Deux genoux';
 const knee=surfaces[0]==='knee'?'gauche':'droit';
 return surfaces.includes('blade')?'Lame et genou '+knee:'Genou '+knee;
}
// Recul de la caméra pendant les envols, calculé sur tout le parcours : un saut
// enchaîné est coupé juste après sa réception, le recul doit continuer au-delà.
// Entre deux envols rapprochés, la caméra garde sa distance au lieu d'avancer puis de reculer.
function suivreEnvols(parts,frames){
 const envols=[];
 for(const {c,start} of parts)for(const [out,landing] of c.flight||[]){
   // Le recul suit la hauteur, donc le carré de la durée du vol. Au-dessus de 0,62 s, il grandit.
   const last=envols[envols.length-1],haut=Math.max(1,((landing-out)/.62)**2);
   if(last&&start+out-last[1]<1.2){last[1]=start+landing;last[2]=Math.max(last[2],haut)}
   else envols.push([start+out,start+landing,haut]);
 }
 for(const [out,landing,haut] of envols){
   const end=Math.min(frames.length-1,Math.ceil(100*(landing-.12+.54*haut)));
   for(let i=Math.max(0,Math.floor(100*(out+.10-.56*haut)));i<=end;i++){
     const t=i/100;
     frames[i].air=Math.max(frames[i].air,haut*fade(out+.10-.56*haut,out+.10,t)*(1-fade(landing-.12,landing-.12+.54*haut,t)));
   }
 }
}
function construct(blocks,placement=null){
 const {ids,connections,slots}=expand(blocks);
 const plan=layout(ids,connections),route=chooseRoute(plan,slots,placement);
 const {parts,cx,cy,scale}=route.shape,frames=[];
 const dx=route.placement?route.shape.dx:plan.maxX-plan.minX;
 const dy=route.placement?route.shape.dy:plan.maxY-plan.minY;
 let i0=0;
 for(const [index,seg] of parts.entries()){
   const {align,curve,key,c}=seg;
   const data=c.poseData||clip,blades=c.bladeData||marks;
   seg.start=i0/100;seg.end=(i0+c.n-1)/100;const j=Math.floor(index/2),slot=slots[j];
   seg.step=slot.index;seg.inner=slot.pos;
   for(let i=0;i<c.n;i++){
     const d=curve.poses[i],p=point(align,d[0],d[1]);
     const tr=[p[0]-cx,p[1]-cy,align[2]+d[2]],f=i/(c.n-1);

     const k=c.offset+i*stride,stamp=(c.sample+i)*6,t=i/100;
     const contacts=[0,3].map(d=>blades[stamp+d+2]<.0007?point(tr,blades[stamp+d],blades[stamp+d+1]):null);
     const surfaces=c.contactZ?lowContacts(c,data,k,tr,contacts):null;
     const support=contacts[0]&&contacts[1]?2:contacts[0]?1:contacts[1]?-1:0;
     let [x,y]=point(tr,data[k],data[k+1]);
     const smooth=v=>v?fade(v[0],v[1],t)*(1-fade(v[2],v[3],t)):0;
     let h=smooth(c.center);
     x+=(tr[0]-x)*h;y+=(tr[1]-y)*h;
     const [ax,ay]=support===2?[(contacts[0][0]+contacts[1][0])/2,(contacts[0][1]+contacts[1][1])/2]:(contacts[0]||contacts[1]||[x,y]);
     const angle=seg.heading+curve.turn*(c.glide?f:fade(0,1,f));
     let sit=smooth(c.low),wide=smooth(c.wide),horizontal=c.hold?.horizontal?wide:0;
     if(c.windows)for(const view of c.windows){
       const amount=smooth(view.range);
       if(view.low)sit+=amount;else wide+=amount;
       if(view.horizontal)horizontal+=amount;
     }
     frames[i0+i]={k,tr,seg,x,y,ax,ay,angle,sit,air:0,wide,horizontal,support,contacts,surfaces};
   }
   i0+=c.n-1;
 }
 suivreEnvols(parts,frames);
 // Centred finite window avoids sudden camera reversals around spins and picks.
 const track=['x','y','ax','ay','angle'];
 for(let i=0;i<frames.length;i++){
   const b=[0,0,0,0,0];let sum=0;
   for(let j=-28;j<=28;j++){
    let a=frames[clamp(i+j,0,frames.length-1)],w=(29-Math.abs(j))**2;
    sum+=w;
    for(let n=0;n<5;n++)b[n]+=a[track[n]]*w;
   }
   frames[i].cam=b.map(v=>v/sum);
 }
 const cells=blocks.map((_,i)=>parts.find(s=>s.index===i*2));
 const joins=blocks.slice(1).map((_,i)=>parts.find(s=>s.index===i*2+1));
 return {cells,joins,parts,frames,duration:i0/100,dx,dy,scale,route};
}
