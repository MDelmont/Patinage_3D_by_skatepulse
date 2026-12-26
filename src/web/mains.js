// Mains : trois articulations par doigt, trouvées sur la surface du corps, puis des gestes calculés à chaque instant.
// Les doigts sont pliés dans le repère de repos, avant la pose du poignet. Aucun affichage ici.
// Du bout du doigt vers la paume, en mètres : dernière phalange, milieu, première. Pouce d'abord, puis index à auriculaire.
const PHALANGES=[[.028,.033,.042],[.023,.024,.042],[.024,.027,.045],[.024,.026,.042],[.021,.019,.034]],NOS_DOIGTS=15;
const mMoins=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mPlus=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]],mPoint=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],mCroix=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mUnite=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
// Rend, pour chaque sommet, quatre os de doigt et leurs parts (le reste appartient à la paume), et le squelette des deux mains.
function doigtsDuCorps(c){
 const {n,f,faces,base:P,total}=c,W=new Float32Array(n*NOS_DOIGTS),lieu=v=>[P[3*v],P[3*v+1],P[3*v+2]],cotes=[];
 for(const cote of OS.cotes){
  const part=v=>{let m=0;for(let e=0;e<4;e++)if(c.os[4*v+e]===cote.main)m+=c.poids[4*v+e]/65535;return m},H=[];for(let v=0;v<n;v++)if(part(v)>.3)H.push(v);
  const dedans=new Set(H),voisins=new Map(H.map(v=>[v,new Set()]));
  for(let i=0;i<4*f;i+=4)for(let k=0;k<4;k++){const a=faces[i+k],b=faces[i+(k+1)%4];if(a!==b&&dedans.has(a)&&dedans.has(b)){voisins.get(a).add(b);voisins.get(b).add(a)}}
  // Distances le long de la peau.
  const loin=departs=>{const D=new Map(H.map(v=>[v,1e9]));for(const [v,d] of departs)D.set(v,d);for(let file=departs.map(e=>e[0]);file.length;){const suite=new Set();for(const v of file)for(const u of voisins.get(v)){const d=D.get(v)+Math.hypot(...mMoins(lieu(u),lieu(v)));if(d<D.get(u)-1e-9){D.set(u,d);suite.add(u)}}file=[...suite]}return D};
  const haut=Math.max(...H.map(v=>P[3*v+2])),D=loin(H.filter(v=>P[3*v+2]>haut-.01).map(v=>[v,haut-P[3*v+2]]));
  // Les cinq bouts : les points les plus loin du poignet, à plus de 11 mm l'un de l'autre.
  const bouts=[];for(const v of H.filter(v=>D.get(v)>.10&&[...voisins.get(v)].every(u=>D.get(u)<=D.get(v))).sort((a,b)=>D.get(b)-D.get(a)))if(bouts.every(b=>Math.hypot(...mMoins(lieu(v),lieu(b)))>.011))bouts.push(v);
  bouts.length=Math.min(5,bouts.length);bouts.sort((a,b)=>P[3*a+1]-P[3*b+1]);if(bouts.length<5)throw Error('Doigts introuvables');
  const L=bouts.map(b=>loin([[b,0]])),qui=new Map(H.map(v=>{let k=0;for(let i=1;i<5;i++)if(L[i].get(v)<L[k].get(v))k=i;return [v,k]}));
  const chaines=PHALANGES.map((l,i)=>{
   const anneau=d=>{const m=[0,0,0];let s=0;for(const v of H){if(qui.get(v)!==i)continue;const w=Math.max(0,1-Math.abs(L[i].get(v)-d)/.005);s+=w;for(let e=0;e<3;e++)m[e]+=w*P[3*v+e]}return m.map(x=>x/s)};
   const J2=anneau(l[0]),J1=anneau(l[0]+l[1]),d=mUnite(mMoins(J1,i?anneau(l[0]+.012):J2)),proche=i?mPlus(J1,d,.018):anneau(l[0]+l[1]+.022),J0=mPlus(J1,mUnite(mMoins(proche,J1)),l[2]);
   // La base du doigt se place au milieu de l'épaisseur de la main, un peu vers le dos.
   if(i){let a=9,b=-9;for(const v of H)if(Math.hypot(P[3*v+1]-J0[1],P[3*v+2]-J0[2])<.011){const x=Math.abs(P[3*v]);a=Math.min(a,x);b=Math.max(b,x)}if(b>a)J0[0]=cote.s*(.42*a+.58*b)}
   return {J:[J0,J1,J2],bout:lieu(bouts[i])};
  });
  // Repère de la main : vers les doigts, vers le creux de la paume, vers le pouce.
  const long=mUnite(mMoins(chaines[2].J[1],chaines[2].J[0])),large=mUnite(mMoins(chaines[1].J[0],chaines[4].J[0])),paume=mUnite(mCroix(long,large)).map(v=>v*cote.s),pouce=mUnite(mMoins(large,long.map(v=>v*mPoint(large,long))));
  // Parts des doigts : chaque point à son doigt, puis mélange doux là où les doigts rejoignent la paume. Trop court, la peau se casse à la base de l’index.
  let F=H.map(v=>{const r=[0,0,0,0,0];r[qui.get(v)]=1;return r});const rang=new Map(H.map((v,i)=>[v,i]));
  for(let t=0;t<40;t++)F=F.map((r,i)=>{const l=[...voisins.get(H[i])],m=r.map(x=>.5*x);for(const u of l)for(let e=0;e<5;e++)m[e]+=.5*F[rang.get(u)][e]/l.length;return m});
  H.forEach((v,i)=>chaines.forEach(({J,bout},k)=>{
   let w=F[i][k];if(w<.002)return;const q=lieu(v),pts=[...J,bout];
   const passe=j=>{const d=mUnite(mPlus(mUnite(mMoins(pts[j+1],pts[j])),j?mUnite(mMoins(pts[j],pts[j-1])):[0,0,0])),h=k?j?.0065:.020:j?.009:.020;return lisse(-h,h,mPoint(mMoins(q,J[j]),d))};
   if(!k){const d=mUnite(mMoins(J[1],J[0])),e=mMoins(q,J[0]),t=mPoint(e,d);w*=1-lisse(.020,.036,Math.hypot(...mPlus(e,d,-t)))*(1-lisse(.035,.055,t))}
   const a=passe(0),b=a*passe(1),z=b*passe(2);W[NOS_DOIGTS*v+3*k]+=w*(a-b);W[NOS_DOIGTS*v+3*k+1]+=w*(b-z);W[NOS_DOIGTS*v+3*k+2]+=w*z;
  }));
  cotes.push({s:cote.s,chaines,long,paume,pouce});
 }
 const V=c.lisser(W,NOS_DOIGTS),os=new Float32Array(4*total),poids=new Float32Array(4*total),repos=c.lisser(P,3);
 for(let v=0;v<total;v++){const l=[];let s=0;for(let j=0;j<NOS_DOIGTS;j++){const w=V[NOS_DOIGTS*v+j];if(w>.001){l.push([w,j]);s+=w}}if(!l.length)continue;l.sort((a,b)=>b[0]-a[0]);l.length=Math.min(4,l.length);const g=l.reduce((t,e)=>t+e[0],0);l.forEach(([w,j],e)=>{os[4*v+e]=j+(repos[3*v]>0?0:NOS_DOIGTS);poids[4*v+e]=w*Math.min(1,s)/g})}
 // Points de peau autour de chaque articulation : elle les suit quand la carrure change.
 for(const q of cotes)q.tour=q.chaines.map(({J})=>J.map(j=>{const l=[];for(let v=0;v<total;v++)if(repos[3*v]*q.s>0){const d=Math.hypot(repos[3*v]-j[0],repos[3*v+1]-j[1],repos[3*v+2]-j[2]);if(d<.030)l.push([d,v])}return l.sort((a,b)=>a[0]-b[0]).slice(0,24).map(e=>e[1])}));
 return {os,poids,cotes,repos};
}
// Articulations pour une carrure donnée.
const articulations=(d,X=d.repos)=>d.cotes.map(q=>q.chaines.map(({J},k)=>J.map((j,i)=>{const l=q.tour[k][i],r=j.slice();for(const v of l)for(let e=0;e<3;e++)r[e]+=(X[3*v+e]-d.repos[3*v+e])/l.length;return r})));
// Geste : pour chaque doigt, trois plis et un écart vers l'extérieur de la main, en degrés. Pouce : creux, plis, passage sous la paume, puis écart (négatif : il se range contre l'index).
const GESTES={
 // Main libre et tendue : le majeur descend vers le pouce, l'index et l'auriculaire restent plus hauts.
 ouverte:[[4,8,12,14,-13],[-7,5,3,-5],[4,12,6,0],[2,12,6,5],[-9,7,5,4]],
 // Bras ramenés : doigts groupés et souples.
 serree:[[8,14,20,22,-15],[14,24,14,-7],[17,28,16,0],[18,29,17,6],[17,28,17,6]],
 // Main sur la lame ou la bottine.
 prise:[[22,24,30,46,0],[62,72,34,-5],[64,74,36,0],[64,74,36,6],[60,72,34,8]],
};
const mGeste=(a,b,k)=>a.map((d,i)=>d.map((v,e)=>v+(b[i][e]-v)*k));
// Place des 15 os de doigt d'une main : { q, t }, à appliquer aux points de repos.
function poserDoigts(q,J,geste){
 const rad=Math.PI/180,tour=(a,o)=>{const s=Math.sin(o/2);return [a[0]*s,a[1]*s,a[2]*s,Math.cos(o/2)]},r=[];
 geste.forEach(([a,b,c,e,ecart=0],k)=>{
  const j=J[k],d=mUnite(mMoins(j[1],j[0])),pli=mUnite(mCroix(d,q.paume)),axes=k?[pli,pli,pli]:(()=>{const x=mUnite(mPlus(mCroix(d,q.pouce).map(v=>-v),pli,.45));return [x,x,x]})();
  let Q=[0,0,0,1],t=[0,0,0];
  [a,b,c].forEach((angle,i)=>{
   let R=tour(axes[i],angle*rad);if(!i)R=k?qMul(R,tour(q.paume,q.s*e*rad)):qMul(qMul(tour(q.paume,q.s*ecart*rad),tour(q.long,-q.s*e*rad)),R);
   const p=j[i],base=mPlus(qVec(Q,p),t);Q=qMul(Q,R);t=mMoins(base,qVec(Q,p));r.push({q:Q,t});
  });
 });
 return r;
}
// --- Mouvement. Le bras mène, le poignet suit, puis les doigts, de l'index à l'auriculaire. Tout se calcule depuis l'instant demandé :
// avancer, reculer ou s'arrêter donne toujours la même image. ---
const PAS_MAINS=.04,RECUL_MAINS=20,RETARD_POIGNET=.09,RETARDS_DOIGTS=[.11,.12,.155,.19,.225];
// Une pose, réduite à ce qui guide les mains, vue du buste : place du poignet, creux de la paume, direction du pouce, ouverture du bras,
// puis liberté : réduite quand la main touche l'autre, nulle contre un patin.
function releverMains(P,k,doigts,an){
 const os=osDuCorps(Array.from({length:17},(_,j)=>({q:[P[10*j+3],P[10*j+4],P[10*j+5],P[10*j+6]]})),an),Bi=qInv(os[OS.buste].q);
 const D=(a,b)=>Math.hypot(P[10*a]-P[10*b],P[10*a+1]-P[10*b+1],P[10*a+2]-P[10*b+2])/k,jointes=.25+.75*lisse(.12,.30,D(OS.cotes[0].main,OS.cotes[1].main));
 return OS.cotes.map((c,n)=>{
  const m=10*c.main,b=10*c.bras,B=10*OS.buste,F=doigts.cotes[n],Q=qMul(Bi,os[c.main].q),l=Math.hypot(P[m]-P[b],P[m+1]-P[b+1],P[m+2]-P[b+2])/(k*(LONG.bras+LONG.avant));
  return [...qVec(Bi,[(P[m]-P[B])/k,(P[m+1]-P[B+1])/k,(P[m+2]-P[B+2])/k]),...qVec(Q,F.paume),...qVec(Q,F.pouce),lisse(.52,.88,l),jointes*Math.min(...OS.cotes.map(q=>lisse(.12,.26,D(c.main,q.patin))))];
 });
}
// Poids du passé : nul à l'instant même, le plus fort peu après, puis il s'éteint. La réponse est donc toujours douce.
const POIDS_MAINS=[RETARD_POIGNET,...RETARDS_DOIGTS].map(T=>{const u=.8*T,w=Array.from({length:RECUL_MAINS+1},(_,i)=>i*Math.exp(-i*PAS_MAINS/u)),s=w.reduce((a,b)=>a+b,0);return w.map(x=>x/s)});
// passe(i) : relevé à i fois 40 ms avant l'instant. Rend, pour chaque main, l'élan du poignet puis de chaque doigt
// (vers la paume, vers le pouce, en mètres) et l'ouverture du bras. Chaque déplacement est lu avec la main de son époque.
function elanMains(passe){
 const l=Array.from({length:RECUL_MAINS+2},(_,i)=>passe(i));
 return OS.cotes.map((_,n)=>POIDS_MAINS.map((W,d)=>{
  const T=d?RETARDS_DOIGTS[d-1]:RETARD_POIGNET;let a=0,b=0,ouvert=0,libre=0;
  for(let i=1;i<=RECUL_MAINS;i++){const m=l[i][n],v=[0,1,2].map(e=>(l[i-1][n][e]-l[i+1][n][e])/(2*PAS_MAINS));a+=W[i]*T*(v[0]*m[3]+v[1]*m[4]+v[2]*m[5]);b+=W[i]*T*(v[0]*m[6]+v[1]*m[7]+v[2]*m[8]);ouvert+=W[i]*m[9];libre+=W[i]*m[10]}
  return {a,b,ouvert,libre};
 }));
}
// Mains posées : os est le corps réparti (osDuCorps), dont le poignet est tourné ici. Rend les cinq doigts de chaque main, en degrés.
// etat : { elans, prises, t } ou rien pour un personnage immobile.
function gesteMains(os,doigts,etat){
 return OS.cotes.map((c,n)=>{
  const q=doigts.cotes[n],prise=etat?.prises[n]||0,elan=etat?.elans[n],tient=1-Math.min(1,2*prise),Q=os[c.main].q,souffle=k=>etat?1.6*Math.sin(etat.t*1.7+k*.75+n*1.3):0;
  if(elan&&tient>0){
   // Un poignet déjà plié n'en rajoute pas.
   const pli=Math.acos(Math.max(-1,Math.min(1,mPoint(qVec(os[c.avant].q,BAS),qVec(Q,BAS))))),marge=elan[0].libre*tient*(1-.8*lisse(.45,.88,pli)),{a,b}=elan[0];
   const R=(x,o)=>{const s=Math.sin(o/2);return [x[0]*s,x[1]*s,x[2]*s,Math.cos(o/2)]};
   os[c.main].q=qMul(Q,qMul(R(mUnite(mCroix(q.long,q.paume)),-.40*Math.tanh(a/.11)*marge),R(mUnite(mCroix(q.long,q.pouce)),-.24*Math.tanh(b/.13)*marge)));
  }
  return GESTES.ouverte.map((_,k)=>{
   const v=elan?.[k+1],o=v?v.ouvert:1,l=GESTES.serree[k].map((x,e)=>x+(GESTES.ouverte[k][e]-x)*o);
   if(v){const libre=v.libre*tient,suit=-24*Math.tanh(v.a/.16)*libre+souffle(k)*libre;l[0]+=suit*(k?1:.5);l[1]=Math.max(0,l[1]+.55*suit);l[2]=Math.max(0,l[2]+.35*suit);if(k)l[3]+=-6*Math.tanh(v.b/.2)*libre}
   return l.map((x,e)=>x+(GESTES.prise[k][e]-x)*Math.min(1,prise));
  });
 });
}
