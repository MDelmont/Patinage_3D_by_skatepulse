// Le sens vient de la première courbe et reste le même après un transfert.
// back indique le second appui dans ce repère, et non le sens de l'entrée.
const opposite=foot=>foot==='G'?'D':'G';
const bearing=(first,position)=>position.back?opposite(first):first;
const hasTransfer=opts=>opts.positions.some(p=>p.back);
function technicalCode(positions){
 const bases=new Set(positions.map(p=>p.base));
 return bases.size===1?'C'+info.clips[positions[0].base].code:'CCoSp';
}
const transferNames={CSSp:'Assise avec changement de pied',CCSp:'Allongée avec changement de pied',
 CUSp:'Debout avec changement de pied',CCoSp:'Pirouette combinée'};
function transferLink(a,b){
 const take=info.clips['!out-'+(a.back?'back-':'front-')+a.base];
 const place=info.clips['!in-'+(b.back?'back-':'front-')+b.base];
 const gate=info.clips['!switch'];
 return {take,gate,place,reverse:!!a.back,n:take.n+gate.n+place.n-2};
}
function rotateLocal(source,k,q,mirror,data,contacts,out){
 if(source.parts){
   for(const part of source.parts){
     if(k<part.clip.n){
       const i=part.reverse?part.clip.n-1-k:k;
       return projectSpin(part.clip,i,mirror?-q:q,mirror,data,contacts,out);
     }
     k-=part.clip.n-1;
   }
   throw Error('Image de variation absente');
 }
 projectSpin(source,k,mirror?-q:q,mirror,data,contacts,out);
}
// La vitesse rejoint celle du pas de transfert et repart en continu à la
// cadence de la tenue suivante. L'intégrale fixe aussi l'orientation de sortie.
function runArc(part,start,speed,endSpeed,mirror,data,contacts,index,reverse=false){
 const steps=part.n-1;
 for(let j=1;j<=steps;j++){
   const u=j/steps,q=start+steps*(u*speed+(endSpeed-speed)*u**3*(1-.5*u));
   rotateLocal(part,reverse?steps-j:j,q,mirror,data,contacts,index+j);
 }
 return start+steps*(speed+endSpeed)*.5;
}
function transferFrames(link,angle,v0,v1,mirror,data,contacts,i){
 const {take,gate,place,reverse}=link;
 const middle=gate.rate*rad/100*(mirror?-1:1);
 const a=runArc(take,angle,v0,middle,mirror,data,contacts,i);
 const b=runArc(gate,a,middle,middle,mirror,data,contacts,i+take.n-1,reverse);
 return runArc(place,b,middle,v1,mirror,data,contacts,i+take.n+gate.n-2);
}
function backTiming(base,steps,last){
 const leave=info.clips['!out-back-'+base],release=info.clips['!exit'];
 return {leave,release,n:steps+1+(last?leave.n+release.n-2:0)};
}
function backSpin(part,mirror,last){
 const {base,settings,steps}=part;
 const {n,leave,release}=backTiming(base,steps,last);
 const source=info.clips['!hold-'+base],native=baseHold(base),original=info.clips[base];
 const data=new Float32Array(n*stride),contacts=new Float32Array(n*6);
 const rate=2*pi*settings.turns/steps;
 for(let i=0;i<=steps;i++){
   const t=i*(source.n-1)/steps,a=Math.floor(t),f=t-a;
   projectSpin(source,a,i*rate,mirror,data,contacts,i);
   if(f)projectSpin(source,a+1,i*rate,mirror,data,contacts,i,f);
 }
 const hold={...native,start:0,end:steps/100,turns:settings.turns,foot:settings.foot};
 const c={n,hold,offset:0,sample:0,poseData:data,bladeData:contacts,phases:[]};
 const out=steps+leave.n-1;
 for(const k of ['low','wide'])if(original[k])c[k]=[0,0,steps/100,out/100];
 if(last){
   const sign=mirror?-1:1;
   const offset=runArc(leave,0,sign*rate,sign*release.rate*rad/100,mirror,data,contacts,steps);
   for(let j=1;j<release.n;j++)rotateLocal(release,j,offset,mirror,data,contacts,out+j);
   const exit=mirror?reflectAnchor(release.end):release.end;
   c.end={...exit,origin:rotate(...exit.origin,offset),angle:exit.angle+offset/rad};
   c.phases=[[steps/100,'Ouverture'],[out/100,'Sortie sur un pied'],[(out+release.glide)/100,'Arrière extérieur']];
   c.center=[0,0,out/100,(out+release.glide)/100];
 }
 return c;
}
