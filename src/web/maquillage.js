// Peindre le maquillage : tous les calques sont réunis dans une image du visage de repos, puis lus par la peau.
// Deux images : la couleur, et l'effet (brillance, métal, paillettes). Le nombre de calques ne coûte rien au patinage.
const CARTE_FARD={x0:-120,z0:-36,large:240,haut:180,L:2048,H:1536};
// Vers les tempes, la peau tourne : la carte s'y déroule pour ne pas étirer le dessin. Même calcul que dans la peau.
const deroule=(x,y)=>{const a=Math.min(1,Math.max(0,(Math.abs(x)-34)/18));return x+Math.sign(x)*.9*Math.max(0,y+84)*a*a*(3-2*a)};
Object.assign(couleursVisage,{fard:{value:0},fardC:{value:null},fardM:{value:null}});
const peindreFard=(()=>{
 const {x0,z0,large,haut,L,H}=CARTE_FARD,K=L/large,toile=(l=L,h=H)=>{const c=document.createElement('canvas');c.width=l;c.height=h;return c.getContext('2d')};
 const vide=new T.DataTexture(new Uint8Array(4),1,1);vide.needsUpdate=true;couleursVisage.fardC.value=couleursVisage.fardM.value=vide;
 let couleur,effet,a,b,d,levres,peint='[]';
 // Le calque en cours de dessin garde ses touches déjà posées : seule la dernière est refaite.
 const garde={cle:'',c:null};
 // Repère en mm, du côté s.
 const repere=(c,s=1)=>c.setTransform(s*K,0,0,-K,-x0*K,(z0+haut)*K);
 const net=c=>{c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.shadowColor='transparent';c.clearRect(0,0,L,H)};
 // Contour des lèvres, relevé une fois sur le visage de repos.
 function releverLevres(){
  const l=Math.round(64*K),h=Math.round(40*K),c=toile(l,h),im=c.createImageData(l,h),{repos,masques,index}=visage;
  for(let t=0;t<index.length;t+=3){
   const p=[0,1,2].map(k=>{const i=index[t+k];return [(1000*repos[3*i]+32)*K,(37-1000*repos[3*i+2])*K,masques[8*i+1],masques[8*i+7]]});
   if(!p.some(q=>q[2]>.05)||p.some(q=>q[3]>.3))continue;
   const [A,B,C]=p,d=(B[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(B[1]-A[1]);if(Math.abs(d)<1e-6)continue;
   for(let y=Math.max(0,Math.floor(Math.min(A[1],B[1],C[1])));y<=Math.min(h-1,Math.max(A[1],B[1],C[1]));y++)for(let x=Math.max(0,Math.floor(Math.min(A[0],B[0],C[0])));x<=Math.min(l-1,Math.max(A[0],B[0],C[0]));x++){
    const u=((x-A[0])*(C[1]-A[1])-(C[0]-A[0])*(y-A[1]))/d,v=((B[0]-A[0])*(y-A[1])-(x-A[0])*(B[1]-A[1]))/d;if(u<-.01||v<-.01||u+v>1.01)continue;
    const m=Math.min(1,Math.max(0,(A[2]+u*(B[2]-A[2])+v*(C[2]-A[2])-.32)/.3)),i=4*(y*l+x);im.data[i]=im.data[i+1]=im.data[i+2]=255;im.data[i+3]=Math.max(im.data[i+3],255*m);
   }
  }
  c.putImageData(im,0,0);return c.canvas;
 }
 const poserLevres=(c,k=1,kz=k)=>{c.save();c.translate(0,16.5);c.scale(k,-kz);c.drawImage(levres,-32,16.5-37,64,40);c.restore()};
 // Dégradé d'un calque, sur deux ou trois couleurs. Sans sens choisi : le long de l'œil, en travers du motif, vers la tempe pour les joues.
 const BOITES={yeux:[16,80,52,106],traits:[17,78,60,96],cils:[17,74,54,100],sourcils:[12,103,56,113],joues:[24,42,80,90],levres:[-27,4,27,29],motifs:[16,70,54,86]};
 function teinte(c,q,f){
  if(!q.couleur2)return q.couleur;let g,o=BOITES[f.zone]||[0,-20,96,140];
  if(f.place){const r=rayonMotif(q);o=[q.x-r,q.z-r,q.x+r,q.z+r]}
  else if(f.zone==='libre'){const l=q.touches.filter(t=>t.o!=='gomme'&&t.o!=='estompe').flatMap(t=>t.p);if(l.length){const k=p=>l.filter((_,i)=>i%2===p);o=[0,1].map(p=>k(p).reduce((a,b)=>Math.min(a,b))/10).concat([0,1].map(p=>k(p).reduce((a,b)=>Math.max(a,b))/10+1))}}
  const [x0,z0,x1,z1]=o,x=(x0+x1)/2,z=(z0+z1)/2;
  if(q.sens==='rond')g=c.createRadialGradient(x,z,0,x,z,Math.max(x1-x0,z1-z0)/2);
  else if(q.sens==='horizontal')g=c.createLinearGradient(x0,0,x1,0);else if(q.sens==='vertical')g=c.createLinearGradient(0,z1,0,z0);else if(q.sens==='diagonal')g=c.createLinearGradient(x0,z0,x1,z1);
  else if(f.place||f.zone==='libre')g=c.createLinearGradient(x,z1,x,z0);
  else if(f.zone==='levres')g=c.createLinearGradient(0,25,0,8);
  else if(f.zone==='joues'||f.zone==='teint')g=c.createLinearGradient(12,48,72,84);
  else g=c.createLinearGradient(19,0,f.r.longueur!==undefined?60:47,0);
  g.addColorStop(0,q.couleur);if(q.couleur3){g.addColorStop(.5,q.couleur2);g.addColorStop(1,q.couleur3)}else g.addColorStop(1,q.couleur2);return g;
 }
 // Image floue d'une autre : son ombre portée, seule. Elle existe dans tous les navigateurs.
 function flouter(c,source,rayon,encore){c.shadowColor='#fff';c.shadowBlur=2*rayon*K;c.shadowOffsetX=2*L;c.drawImage(source,-2*L,0);if(encore)c.drawImage(source,-2*L,0);c.shadowColor='transparent';c.shadowOffsetX=0}
 // Une touche de pinceau, blanche, dans le repère du calque. Un bord doux est l'ombre portée du trait.
 function toucher(c,t,s,[dx,dz],force=t.f){
  const doux=t.o==='eponge'||t.o==='sec'?0:t.d,l=Array.from({length:t.p.length/2},(_,i)=>[t.p[2*i]/10,t.p[2*i+1]/10]);if(l.length<2)l.push([l[0][0]+.02,l[0][1]]);
  c.save();c.setTransform(s*K,0,0,-K,-x0*K+s*dx*K-(doux>.02?2*L:0),(z0+haut-dz)*K);c.globalAlpha=force;c.fillStyle=c.strokeStyle='#fff';c.lineCap=c.lineJoin='round';
  if(doux>.02){c.shadowColor='#fff';c.shadowBlur=2*t.e*.24*doux*K;c.shadowOffsetX=2*L}
  const tracer=(m,e)=>{c.lineWidth=e;c.beginPath();c.moveTo(...m[0]);for(let i=1;i<m.length-1;i++)c.quadraticCurveTo(...m[i],...(i<m.length-2?[(m[i][0]+m[i+1][0])/2,(m[i][1]+m[i+1][1])/2]:m[i+1]));if(m.length<3)c.lineTo(...m[1]);c.stroke()};
  if(t.o==='eponge'){
   // Tapotements réguliers le long du geste, chacun fait de petits points.
   let g=97,reste=0;const a=()=>(g=g*48271%2147483647)/2147483647,pas=t.e*.22;c.beginPath();
   for(let i=1;i<l.length;i++){const [x,z]=l[i-1],n=Math.hypot(l[i][0]-x,l[i][1]-z);let u=i===1?0:pas-reste;for(;u<=n;u+=pas)for(let k=0;k<9;k++){const b=6.284*a(),r=t.e*.5*Math.sqrt(a()),e=t.e*(.012+.032*a()),X=x+(l[i][0]-x)*u/(n||1)+r*Math.cos(b),Z=z+(l[i][1]-z)*u/(n||1)+r*Math.sin(b);c.moveTo(X+e,Z);c.arc(X,Z,e,0,7)}reste=n-(u-pas)}
   c.fill();
  }else if(t.o==='sec'){
   const n=l.map((p,i)=>{const u=l[Math.max(0,i-1)],v=l[Math.min(l.length-1,i+1)],h=Math.hypot(v[0]-u[0],v[1]-u[1])||1;return [(u[1]-v[1])/h,(v[0]-u[0])/h]});
   for(let k=0;k<9;k++){const o=t.e*(k/8-.5),coupe=Math.floor(l.length*(.12*((k*7)%5)/4)),m=l.map((p,i)=>[p[0]+n[i][0]*o,p[1]+n[i][1]*o]).slice(coupe);if(m.length>1)tracer(m,t.e*(.035+.05*((k*5)%4)/3))}
  }else tracer(l,Math.max(.25,t.e*(1-.62*doux)));
  c.restore();
 }
 const copier=(c,source)=>{c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='copy';c.drawImage(source,0,0);c.restore()};
 // Pose les touches dans m ; n et d servent de brouillon. Rend rien : m est modifié.
 function retoucher(m,n,q,f,s){
  const l=q.touches,place=f.place?[q.x,q.z]:[q.dx||0,q.dz||0],cle=JSON.stringify({...q,couleur:0,couleur2:0,couleur3:0,force:0,matiere:0,touches:l.slice(0,-1)});let i=0;
  if(garde.c&&garde.cle===cle){copier(m,garde.c.canvas);i=l.length-1}
  for(;i<l.length;i++){
   if(i===l.length-1&&i>2&&garde.cle!==cle){garde.c=garde.c||toile();copier(garde.c,m.canvas);garde.cle=cle}
   const t=l[i];
   if(t.o==='estompe'){
    let r=t.e;net(d);while(true){toucher(d,l[i],s,place);r=Math.max(r,l[i].e);if(l[i+1]?.o!=='estompe'||i+1===l.length-1)break;i++}
    net(n);flouter(n,m.canvas,.16*r+.5);n.globalCompositeOperation='destination-in';n.drawImage(d.canvas,0,0);
    m.save();m.setTransform(1,0,0,1,0,0);m.globalAlpha=1;m.globalCompositeOperation='destination-out';m.drawImage(d.canvas,0,0);m.globalCompositeOperation='lighter';m.drawImage(n.canvas,0,0);m.restore();
   }else{m.globalCompositeOperation=t.o==='gomme'?'destination-out':'source-over';toucher(m,t,s,place)}
  }
  m.globalCompositeOperation='source-over';
 }
 function calque(q){
  const f=formeFard(q.forme),force=q.force;if(!force)return;
  const s=q.cote==='droit'?-1:1,reflet=aReflet(q);
  const bouger=c=>{if(!f.place&&(q.dx||q.dz||q.ech||q.rot)){const [x,z]=centreFard(f),k=3**(q.ech||0);c.translate(x+(q.dx||0),z+(q.dz||0));c.rotate(-(q.rot||0)*Math.PI);c.scale(k,k);c.translate(-x,-z)}};
  const placer=c=>{repere(c,s);bouger(c);if(f.place){const r=rayonMotif(q);c.translate(q.x,q.z);c.rotate(-q.angle*Math.PI);c.scale(r,r)}};
  net(a);placer(a);a.fillStyle=a.strokeStyle='#fff';f.trace(a,q,(k,kz)=>poserLevres(a,k,kz));
  let m=a,n=b;
  const flou=(.02+7.5*(q.flou||0)**1.6)*({traits:.45,levres:.45,motifs:.45,cils:.45,sourcils:.45,joues:1.5,teint:1.5}[f.zone]||1);
  if(q.flou>.01){net(b);flouter(b,a.canvas,flou,q.flou>.25);m=b;n=a}
  if(f.lisere){m.setTransform(1,0,0,1,0,0);m.globalCompositeOperation='destination-in';net(n);repere(n);poserLevres(n);m.drawImage(n.canvas,0,0);m.globalCompositeOperation='source-over'}
  if(q.touches?.length)retoucher(m,n,q,f,s);
  if(q.dans){
   const z=LIMITES.find(o=>o.id===q.dans);net(n);repere(n,s);n.fillStyle='#fff';if(z.levres)poserLevres(n);else z.trace(n);
   if(!z.levres){net(d);flouter(d,n.canvas,.35);n=d}m.save();m.setTransform(1,0,0,1,0,0);m.globalAlpha=1;m.globalCompositeOperation='destination-in';m.drawImage(n.canvas,0,0);m.restore();
  }
  m.globalAlpha=1;m.globalCompositeOperation='source-in';repere(m,s);bouger(m);m.fillStyle=teinte(m,q,f);m.fillRect(-3000,-3000,6000,6000);
  if(f.relief){m.globalCompositeOperation='source-atop';placer(m);f.relief(m,q)}
  // L'autre côté est le même tracé retourné.
  const verser=(c,l,h)=>{c.globalAlpha=force;c.drawImage(m.canvas,0,0,l,h);if(reflet){c.setTransform(-1,0,0,1,l,0);c.drawImage(m.canvas,0,0,l,h);c.setTransform(1,0,0,1,0,0)}};verser(couleur,L,H);
  m.setTransform(1,0,0,1,0,0);m.globalCompositeOperation='source-in';m.fillStyle='rgb('+MATIERES.find(e=>e.id===q.matiere).effet.map(v=>Math.round(255*v))+')';m.fillRect(0,0,L,H);
  verser(effet,L/2,H/2);
 }
 // Les calques sous celui qui change sont gardés tout peints : un maquillage chargé reste fluide à dessiner.
 const socle={cle:'',c:null,e:null};let anciens=[];
 return calques=>{
  const vus=(calques||[]).filter(q=>!q.cache),cle=JSON.stringify(vus);if(cle===peint)return;peint=cle;
  couleursVisage.fard.value=vus.length?1:0;if(!vus.length)return;
  if(!couleur){
   couleur=toile();effet=toile(L/2,H/2);a=toile();b=toile();d=toile();levres=releverLevres();
   for(const [k,c] of [['fardC',couleur],['fardM',effet]]){const t=new T.CanvasTexture(c.canvas);t.premultiplyAlpha=true;t.anisotropy=8;couleursVisage[k].value=t}
  }
  const cles=vus.map(q=>JSON.stringify(q));let i=0;while(i<cles.length-1&&cles[i]===anciens[i])i++;anciens=cles;
  const dessous=cles.slice(0,i).join();let k=0;
  if(i>1&&socle.cle===dessous){copier(couleur,socle.c.canvas);copier(effet,socle.e.canvas);k=i}
  else for(const c of [couleur,effet]){c.globalAlpha=1;c.clearRect(0,0,c.canvas.width,c.canvas.height)}
  for(;k<vus.length;k++){if(k===i&&i>1&&socle.cle!==dessous){socle.c=socle.c||toile();socle.e=socle.e||toile(L/2,H/2);copier(socle.c,couleur.canvas);copier(socle.e,effet.canvas);socle.cle=dessous}calque(vus[k])}
  couleursVisage.fardC.value.needsUpdate=couleursVisage.fardM.value.needsUpdate=true;
 };
})();
// Mascara et sourcils teints : la couleur au pied et à la pointe des poils, et la force.
for(const k of ['cils','sourcils'])couleursVisage['fard_'+k]={value:[new T.Vector4(0,0,0,0),new T.Vector4(0,0,0,0)]};
function teindrePoils(m){
 for(const k of ['cils','sourcils']){const q=m?.[k],[a,b]=couleursVisage['fard_'+k].value;if(!q?.couleur){a.w=0;continue}a.set(...lineaire(q.couleur),q.force);b.set(...lineaire(q.couleur2||q.couleur),1)}
}
