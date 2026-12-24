// Corps réaliste : forme calculée à partir de vendor/makehuman/corps.json, puis report des tenues. Aucun affichage ici.
// Une tenue vient du modèle d'origine : ses couleurs deviennent une image déroulée autour de chaque membre,
// ses broderies et sa jupe sont accrochées à la nouvelle surface et la suivent quand le corps change.
const NOS_CORPS=23;
async function lireCorpsReel(file){
 const {n,f,pas,morphes}=file,brut=new Uint8Array(await new Response(new Blob([Uint8Array.from(atob(file.data),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
 let o=0;const prendre=(T,k)=>{const t=new T(brut.slice(o,o+k*T.BYTES_PER_ELEMENT).buffer);o+=k*T.BYTES_PER_ELEMENT;return t};
 const c={n,f,pas,morphes,anatomie:file.anatomie,base:Float32Array.from(prendre(Int32Array,3*n),v=>v/1e6),os:prendre(Uint8Array,4*n),poids:prendre(Uint16Array,4*n),faces:prendre(Uint16Array,4*f)};
 c.ecarts=morphes.map(()=>prendre(Int16Array,3*n));return preparerCorps(c);
}
// Une subdivision (Catmull-Clark) : la surface garde sa forme et devient lisse.
function preparerCorps(c){
 const {n,f,faces}=c,aretes=new Map(),A=[];
 for(let i=0;i<f;i++){const p=[...new Set(faces.subarray(4*i,4*i+4))];for(let k=0;k<p.length;k++){const a=p[k],b=p[(k+1)%p.length],cle=a<b?a*65536+b:b*65536+a;let e=aretes.get(cle);if(e===undefined){e=A.length;aretes.set(cle,e);A.push([a,b,i,-1])}else A[e][3]=i}}
 const total=n+A.length+f,tris=[],arete=(a,b)=>n+aretes.get(a<b?a*65536+b:b*65536+a);
 for(let i=0;i<f;i++){const p=[...new Set(faces.subarray(4*i,4*i+4))],m=n+A.length+i;p.forEach((a,k)=>{const s=arete(a,p[(k+1)%p.length]),r=arete(p[(k+p.length-1)%p.length],a);tris.push(a,s,m,a,m,r)})}
 const bord=new Uint8Array(n),val=new Uint8Array(n);for(const [a,b,,g] of A){val[a]++;val[b]++;if(g<0)bord[a]=bord[b]=1}
 const lisser=(X,d)=>{
  const Y=new Float32Array(total*d),mf=n+A.length,S=new Float32Array(n*d),nf=new Uint8Array(n);
  for(let i=0;i<f;i++){const q=4*i,a=faces[q],b=faces[q+1],e=faces[q+2],g=faces[q+3],tri=g===e;for(let k=0;k<d;k++){const v=tri?(X[a*d+k]+X[b*d+k]+X[e*d+k])/3:(X[a*d+k]+X[b*d+k]+X[e*d+k]+X[g*d+k])/4;Y[(mf+i)*d+k]=v;S[a*d+k]+=v;S[b*d+k]+=v;S[e*d+k]+=v;if(!tri)S[g*d+k]+=v}nf[a]++;nf[b]++;nf[e]++;if(!tri)nf[g]++}
  const M=new Float32Array(n*d);
  A.forEach(([a,b,g,h],i)=>{for(let k=0;k<d;k++){const x=X[a*d+k],y=X[b*d+k],m=(x+y)/2;Y[(n+i)*d+k]=h<0?m:(x+y+Y[(mf+g)*d+k]+Y[(mf+h)*d+k])/4;if(h<0){M[a*d+k]+=y;M[b*d+k]+=x}else{if(!bord[a])M[a*d+k]+=m;if(!bord[b])M[b*d+k]+=m}}});
  for(let v=0;v<n;v++)for(let k=0;k<d;k++){const x=X[v*d+k];Y[v*d+k]=bord[v]?(6*x+M[v*d+k])/8:(S[v*d+k]/nf[v]+2*M[v*d+k]/val[v]+(val[v]-3)*x)/val[v]}
  return Y;
 };
 const W=new Float32Array(n*NOS_CORPS);for(let i=0;i<4*n;i++)W[(i>>2)*NOS_CORPS+c.os[i]]+=c.poids[i]/65535;
 const V=lisser(W,NOS_CORPS),os=new Uint8Array(4*total),poids=new Float32Array(4*total),partie=new Uint8Array(total),qui=new Float32Array(2*total);
 for(let v=0;v<total;v++){
  const l=[...V.subarray(v*NOS_CORPS,(v+1)*NOS_CORPS)].map((w,j)=>[w,j]).sort((a,b)=>b[0]-a[0]).slice(0,4),s=l.reduce((t,e)=>t+e[0],0);l.forEach(([w,j],k)=>{os[4*v+k]=j;poids[4*v+k]=w/s});
  const p=[0,0,0,0,0];for(const [w,j] of l)p[PARTIE_OS[j]]+=w/s;partie[v]=p.indexOf(Math.max(...p));qui[2*v]=p[1]+p[2];qui[2*v+1]=p[3]+p[4];
 }
 return Object.assign(c,{total,tris:Uint32Array.from(tris),lisser,os4:os,poids4:poids,partie,qui});
}
// 0 tronc, 1 et 2 jambes, 3 et 4 bras.
const PARTIE_OS=[0,0,1,1,3,3,3,1,1,2,2,4,4,4,2,2,0,3,4,3,4,1,2],PARENT_OS=[...Array(17).keys(),5,12,4,11,2,9],AXES=[0,.085,-.085,.175,-.175],HAUTEURS_TENUE=[[-.12,.60],[-.92,.12],[-.92,.12],[-.10,.52],[-.10,.52]];
// Les animations tournent l'os du bras sur lui-même presque d'un demi-tour. Sur une vraie épaule, cette torsion casserait la surface.
// Elle est répartie comme dans un vrai bras : aucune à l'épaule, le coude suit son pli, le poignet suit la main.
// os : 17 {q,t,s} de la pose. Rend 23 os dont les signes se suivent, à mélanger sans les retourner.
const qMul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const qInv=q=>[-q[0],-q[1],-q[2],q[3]],qVec=(q,v)=>{const [x,y,z,w]=q,a=y*v[2]-z*v[1]+w*v[0],b=z*v[0]-x*v[2]+w*v[1],c=x*v[1]-y*v[0]+w*v[2];return [v[0]+2*(y*c-z*b),v[1]+2*(z*a-x*c),v[2]+2*(x*b-y*a)]};
const qCourt=(a,b)=>{const q=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0],1+a[0]*b[0]+a[1]*b[1]+a[2]*b[2]],l=Math.hypot(...q);return l<1e-6?[1,0,0,0]:q.map(v=>v/l)};
const qAxe=a=>[0,0,Math.sin(a/2),Math.cos(a/2)],BAS=[0,0,-1],tourDe=(a,centre)=>{const t=2*Math.PI;return a-t*Math.round((a-centre)/t)};
// Une main libre reste dans ce que peut faire un vrai bras : l'avant-bras se tourne de 75° au plus, le poignet se plie de 50° au plus.
// prise : de 0 (main libre) à 1 (main sur la lame, orientation exacte), pour chaque côté.
const demiTour=a=>tourDe(a,0),TORSION_LIBRE=1.05,TORSION_MAX=1.3;
// Exacte jusqu'à 60°, puis bornée ; elle revient à zéro au demi-tour, ce qui évite tout saut.
const borneTorsion=a=>{const b=Math.abs(a);if(b<=TORSION_LIBRE)return a;const t=(b-TORSION_LIBRE)/(Math.PI-TORSION_LIBRE),h=(TORSION_LIBRE+(Math.PI-TORSION_LIBRE)*t*(1-t))*(1-t*t*(3-2*t));return Math.sign(a)*Math.min(TORSION_MAX,h)};
const bornePoignet=a=>a<=.45?a:.45+.42*Math.tanh((a-.45)/.42);
function osDuCorps(os,an,prise=[0,0]){
 const r=os.map(o=>({...o})),pareil=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]<0?a.map(v=>-v):a,B=r[0].q;
 r[1].q=pareil(r[1].q,B);r[16].q=pareil(r[16].q,r[1].q);
 for(const [i,c] of OS.cotes.entries()){
  const s=c.s,b=r[1].q,bi=qInv(b),dir=j=>qVec(bi,qVec(os[j].q,BAS)),A=[s*an.bras[0],an.bras[1],an.bras[2]],dU=dir(c.bras),dF=dir(c.avant),dH=dir(c.main);
  const S=qMul(qCourt(A,dU),qCourt(BAS,A)),F=qMul(qCourt(dU,dF),S),exact=qMul(qCourt(dF,dH),F),h=qMul(qInv(exact),qMul(bi,os[c.main].q)),tenu=prise[i];
  const voulu=tourDe(2*Math.atan2(h[2],h[3])*s-an.poignet,-.26);
  // Coude : orienté par son pli dès que le bras est fléchi, sinon presque neutre : l'avant-bras fait le reste.
  const l=qVec(qInv(S),dF),pli=Math.acos(Math.max(-1,Math.min(1,dU[0]*dF[0]+dU[1]*dF[1]+dU[2]*dF[2]))),milieu=.1*voulu*(1-lisse(1.8,Math.PI,Math.abs(voulu+.26))),coude=milieu+lisse(.2,.9,pli)*.8*Math.sin(Math.atan2(l[0]*s,-l[1])-an.coude-milieu);
  const ecart=demiTour(voulu-coude),main=coude+ecart*tenu+borneTorsion(ecart)*(1-tenu);
  // Poignet : la main se rapproche de l'axe de l'avant-bras.
  const cassure=Math.acos(Math.max(-1,Math.min(1,dF[0]*dH[0]+dF[1]*dH[1]+dF[2]*dH[2]))),part=cassure>1e-4?tenu+(1-tenu)*bornePoignet(cassure)/cassure:1,sc=Math.sin(cassure);
  const dM=part>.9999||sc<1e-4?dH:dF.map((v,e)=>(v*Math.sin((1-part)*cassure)+dH[e]*Math.sin(part*cassure))/sc),H=qMul(qCourt(dF,dM),F);
  r[c.bras].q=qMul(b,S);r[19+i]={...os[c.bras],q:qMul(r[c.bras].q,qAxe(s*coude))};
  r[c.avant].q=qMul(qMul(b,F),qAxe(s*coude));r[17+i]={...os[c.avant],q:pareil(qMul(qMul(b,F),qAxe(s*main)),r[c.avant].q)};
  r[c.main].q=pareil(qMul(qMul(b,H),qAxe(s*main)),r[17+i].q);
  // Hanche : un tiers de la torsion de la cuisse, le reste vient en descendant.
  const Bi=qInv(B),dC=qVec(Bi,qVec(os[c.cuisse].q,BAS)),L=[.10*s,-.34,-.935],C=qMul(qCourt(L,dC),qCourt(BAS,L)),t=qMul(qInv(C),qMul(Bi,os[c.cuisse].q)),tc=tourDe(2*Math.atan2(t[2],t[3]),0);
  r[21+i]={...os[c.cuisse],q:qMul(qMul(B,C),qAxe(tc/3))};r[c.cuisse].q=qMul(qMul(B,C),qAxe(tc));
  r[c.jambe].q=pareil(r[c.jambe].q,r[c.cuisse].q);r[c.genou].q=pareil(r[c.genou].q,r[c.cuisse].q);r[c.patin].q=pareil(r[c.patin].q,r[c.jambe].q);
 }
 return r;
}
// Des proportions d'ado gardent des formes discrètes, quels que soient les autres curseurs.
function reglagesDuCorps(corps){const a=corps?.ado||0;if(!a)return corps;const r={...corps};for(const k of ['poitrine','fessier','hanches'])if(r[k]>0)r[k]*=Math.max(0,1-2*a);return r}
function formeReelle(c,corps){
 corps=reglagesDuCorps(corps);
 const X=Float32Array.from(c.base);
 c.morphes.forEach(([nom,signe],i)=>{const v=(corps?.[nom]||0)*signe*c.pas;if(v>0){const E=c.ecarts[i];for(let k=0;k<X.length;k++)X[k]+=v*E[k]}});
 const position=c.lisser(X,3);return {position,normale:normales(position,c.tris)};
}
function normales(P,I){
 const N=new Float32Array(P.length);
 for(let t=0;t<I.length;t+=3){const a=3*I[t],b=3*I[t+1],c=3*I[t+2],ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const i of [a,b,c]){N[i]+=x;N[i+1]+=y;N[i+2]+=z}}
 for(let i=0;i<N.length;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}return N;
}
// Encolure : les deux corps n'ont pas la même pente d'épaules. On avance d'autant sur chaque pente, du buste jusqu'au cou.
const COL=[.43,.51,.572],TOURS_COL=96,PAS_COL=33;
function pentesCol(ancien,nouveau){
 const suivre=(rayon,haut)=>{const l=[];let r=.17,long=0,avant=null;for(let i=0;i<PAS_COL;i++){const h=COL[0]+(haut-COL[0])*i/(PAS_COL-1);r=rayon(h)??r;if(avant)long+=Math.hypot(h-avant[0],r-avant[1]);avant=[h,r];l.push([h,long]);if(r<.062)break}for(const e of l)e[1]/=long||1;return l};
 const lire=(l,x,de,vers)=>{if(x<=l[0][de])return l[0][vers];for(let i=1;i<l.length;i++)if(x<=l[i][de]){const [a,b]=[l[i-1],l[i]];return a[vers]+(b[vers]-a[vers])*(x-a[de])/(b[de]-a[de]||1)}return l[l.length-1][vers]};
 const tours=Array.from({length:TOURS_COL},(_,k)=>{const u=2*Math.PI*(k/TOURS_COL-.5);return [suivre(h=>ancien([0],0,u,h)?.d,COL[1]),suivre(h=>nouveau([0,3,4],0,u,h)?.d,COL[2])]});
 const passer=(de,vers)=>(u,h)=>{if(h<=COL[0])return h;const x=(u/(2*Math.PI)+.5)*TOURS_COL,i=Math.floor(x),f=x-i,un=k=>{const t=tours[(k%TOURS_COL+TOURS_COL)%TOURS_COL];return lire(t[vers],lire(t[de],h,0,1),1,0)};return un(i)*(1-f)+un(i+1)*f};
 return {monter:passer(0,1),descendre:passer(1,0)};
}
const sondeAncienne=(modele,tri)=>sonde((i,k)=>modele.array[15*i+k],modele.index,t=>tri.classe[modele.index[t]]===1?tri.partie[modele.index[t]]:-1);
// Rayon d'une surface autour de l'axe d'un membre : triangle le plus loin de l'axe, à une hauteur et dans une direction.
function sonde(P,I,choisir,pas=.01){
 const SECT=24,cases=Array.from({length:5},()=>new Map()),lire=i=>[P(i,0),P(i,1),P(i,2)];
 // Secteurs d'angle vus depuis l'axe du membre et depuis le milieu du corps : on ne teste que les triangles proches.
 const arc=(t,p)=>{let bas=9,haut=-9,r0=0,tour=false;for(const ax of p>2?[AXES[p],0]:p?[AXES[p],0]:[0])for(let k=0;k<3;k++){const i=I[t+k],x=P(i,0)-ax,y=P(i,1);if(Math.hypot(x,y)<.02)tour=true;let r=Math.atan2(y,x)/(2*Math.PI);if(bas>8)r0=r;while(r-r0>.5)r--;while(r-r0<-.5)r++;bas=Math.min(bas,r);haut=Math.max(haut,r)}
  if(tour||haut-bas>.6)return [0,SECT-1];const a=Math.floor((bas+2)*SECT),b=Math.floor((haut+2)*SECT);return [a%SECT,Math.min(SECT-1,b-a)]};
 for(let t=0;t<I.length;t+=3){const p=choisir(t);if(p<0)continue;const z=[0,1,2].map(k=>P(I[t+k],2)),[a0,larg]=arc(t,p);for(let b=Math.floor(Math.min(...z)/pas);b<=Math.floor(Math.max(...z)/pas);b++){const m=cases[p];for(let s=0;s<=larg;s++){const k=b*SECT+(a0+s)%SECT;if(!m.has(k))m.set(k,[]);m.get(k).push(t)}}}
 return (parties,axe,u,h)=>{
  const cu=Math.cos(u),su=Math.sin(u);let r=null;const s=Math.floor((u/(2*Math.PI)+2)*SECT)%SECT;
  for(const p of parties)for(const t of cases[p].get(Math.floor(h/pas)*SECT+s)||[]){
   const T=[lire(I[t]),lire(I[t+1]),lire(I[t+2])],S=[];
   for(let k=0;k<3;k++){const a=T[k],b=T[(k+1)%3];if(a[2]<=h!==b[2]<=h){const f=(h-a[2])/(b[2]-a[2]),w=[0,0,0];w[k]=1-f;w[(k+1)%3]=f;S.push([a[0]+(b[0]-a[0])*f-axe,a[1]+(b[1]-a[1])*f,w])}}
   if(S.length<2)continue;const [a,b]=S,ca=a[0]*su-a[1]*cu,cb=b[0]*su-b[1]*cu;if(ca*cb>0||ca===cb)continue;
   const f=ca/(ca-cb),d=(a[0]+(b[0]-a[0])*f)*cu+(a[1]+(b[1]-a[1])*f)*su;if(d>0&&(!r||d>r.d))r={d,t,w:a[2].map((x,k)=>x+(b[2][k]-x)*f)};
  }
  return r;
 };
}
// Trie le modèle d'origine : 0 gardé (patins, tête), 1 surface du corps, 2 mains, 3 broderies, 4 jupe.
function trierModele(modele){
 const {array:a,index:I}=modele,n=a.length/15,P=new Int32Array(n).map((_,i)=>i),rac=i=>{while(P[i]!==i)i=P[i]=P[P[i]];return i},lieu=new Map();
 for(let i=0;i<n;i++){const o=15*i,k=Math.round(a[o]*2e5)+','+Math.round(a[o+1]*2e5)+','+Math.round(a[o+2]*2e5)+','+a[o+12];if(lieu.has(k))P[rac(i)]=rac(lieu.get(k));else lieu.set(k,i)}
 for(let t=0;t<I.length;t+=3){P[rac(I[t])]=rac(I[t+1]);P[rac(I[t+1])]=rac(I[t+2])}
 const groupes=new Map();for(let i=0;i<n;i++){const r=rac(i);if(!groupes.has(r))groupes.set(r,[]);groupes.get(r).push(i)}
 const classe=new Uint8Array(n),partie=new Uint8Array(n),morceaux=[];
 for(const l of groupes.values()){
  const vus=new Set();let haut=-9,bas=9,cote=0,loin=0;for(const i of l){vus.add(a[15*i+12]);if(a[15*i+14]<1)vus.add(a[15*i+13]);haut=Math.max(haut,a[15*i+2]);bas=Math.min(bas,a[15*i+2]);cote+=a[15*i]}
  if(vus.has(16)||vus.has(8)||vus.has(15))continue;
  let c=3,p=0;const a1=vus.has(0)||vus.has(1),jambe=vus.has(2)||vus.has(9),bras=[4,5,11,12].some(j=>vus.has(j));
  if((vus.has(6)||vus.has(13))&&!bras)c=2;
  p=bras?cote>0?3:4:a1&&haut>.1?0:cote>0?1:2;
  if(c===3){
   for(const i of l){const [x,y,z]=[a[15*i],a[15*i+1],a[15*i+2]],h=p<1?z:p<3?-z:.447-z;repere(p<1?TRONC:p<3?JAMBE:BRAS,h,PT);loin+=Math.abs(Math.hypot((x-AXES[p])/PT[0],(y-PT[2])/PT[1])-1)*PT[0]}loin/=l.length;
   // La surface du corps fait le tour du membre ; un galon reste d'un côté.
   const tour=new Uint16Array(8);for(const i of l)tour[Math.floor((Math.atan2(a[15*i+1],a[15*i]-AXES[p])/Math.PI+1)*3.999)]++;
   if(haut-bas>.5&&l.length>400&&loin<.012&&Math.min(...tour)>.05*l.length)c=1;else if(p===0&&jambe||jambe&&bas>-.2&&loin>.009){c=4;p=0}
  }
  for(const i of l){classe[i]=c;partie[i]=p}if(c>2)morceaux.push({c,p,l});
 }
 return {classe,partie,morceaux};
}
const LARGEUR_TENUE=256,HAUT_TENUE=512;
// Couleurs d'une tenue, déroulées : une colonne par membre, l'angle en largeur, la hauteur en hauteur. alpha 0 : peau nue.
function deroulerTenue(modele,tri,descendre){
 const {array:a,index:I}=modele,L=5*LARGEUR_TENUE,couleur=new Uint8Array(4*L*HAUT_TENUE),matiere=new Uint8Array(4*L*HAUT_TENUE),plein=new Uint8Array(L*HAUT_TENUE),peau=new Uint8Array(a.length/15);let d=0;
 for(const [z,n] of modele.zones||[]){if(z==='peau'||z==='peau2')peau.fill(1,d,d+n);d+=n}
 // Une couleur par triangle, écrite d'un bloc de quatre octets.
 const c32=new Uint32Array(couleur.buffer),m32=new Uint32Array(matiere.buffer),bloc=new Uint8Array(8),b32=new Uint32Array(bloc.buffer);let teinteT=0,matiereT=0;
 const encre=i=>{const o=15*i;for(let e=0;e<3;e++){bloc[e]=Math.round(255*Math.sqrt(Math.max(0,Math.min(1,a[o+6+e]))));bloc[4+e]=Math.round(255*Math.max(0,Math.min(1,a[o+9+e])))}bloc[3]=peau[i]?0:255;bloc[7]=255;teinteT=b32[0];matiereT=b32[1]},poser=k=>{c32[k]=teinteT;m32[k]=matiereT;plein[k]=1};
 for(let t=0;t<I.length;t+=3){
  const i=I[t];if(tri.classe[i]!==1)continue;const p=tri.partie[i],[b,h]=HAUTEURS_TENUE[p],Q=[0,1,2].map(k=>{const o=15*I[t+k];return [Math.atan2(a[o+1],a[o]-AXES[p])/(2*Math.PI)+.5,(a[o+2]-b)/(h-b)*HAUT_TENUE,Math.hypot(a[o]-AXES[p],a[o+1])]});
  if(Math.min(...Q.map(q=>q[2]))<.012)continue;
  for(let k=1;k<3;k++){while(Q[k][0]-Q[0][0]>.5)Q[k][0]--;while(Q[k][0]-Q[0][0]<-.5)Q[k][0]++}for(const q of Q)q[0]*=LARGEUR_TENUE-2;
  const [A,B,C]=Q,det=(B[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(B[1]-A[1]);if(Math.abs(det)<1e-9)continue;encre(i);
  const x0=Math.floor(Math.min(A[0],B[0],C[0])),x1=Math.ceil(Math.max(A[0],B[0],C[0]));
  for(let y=Math.max(0,Math.floor(Math.min(A[1],B[1],C[1])));y<=Math.min(HAUT_TENUE-1,Math.ceil(Math.max(A[1],B[1],C[1])));y++)for(let x=x0;x<=x1;x++){
   const u=((x-A[0])*(C[1]-A[1])-(C[0]-A[0])*(y+.5-A[1]))/det,v=((B[0]-A[0])*(y+.5-A[1])-(x-A[0])*(B[1]-A[1]))/det;if(u<-.02||v<-.02||u+v>1.02)continue;
   const m=LARGEUR_TENUE-2,X=((x%m)+m)%m;poser(y*L+p*LARGEUR_TENUE+1+X);if(X===0)poser(y*L+p*LARGEUR_TENUE+m+1);if(X===m-1)poser(y*L+p*LARGEUR_TENUE);
  }
 }
 // Au-delà de l'ancienne surface, la dernière rangée se prolonge.
 for(let p=0;p<5;p++)for(let x=p*LARGEUR_TENUE;x<(p+1)*LARGEUR_TENUE;x++)for(const s of [1,-1]){let der=-1;for(let e=0;e<HAUT_TENUE;e++){const y=s>0?e:HAUT_TENUE-1-e,k=y*L+x;if(plein[k])der=k;else if(der>=0){c32[k]=c32[der];m32[k]=m32[der];plein[k]=1}}}
 // Le haut du buste est rangé à la hauteur du nouveau corps.
 const [b,h]=HAUTEURS_TENUE[0],c0=c32.slice(),m0=m32.slice();
 for(let x=0;x<LARGEUR_TENUE;x++){const u=2*Math.PI*((x-1)/(LARGEUR_TENUE-2)-.5);for(let y=0;y<HAUT_TENUE;y++){const z=b+(y+.5)/HAUT_TENUE*(h-b);if(z<=COL[0])continue;const v=Math.max(0,Math.min(HAUT_TENUE-1,Math.floor((descendre(u,z)-b)/(h-b)*HAUT_TENUE)));c32[y*L+x]=c0[v*L+x];m32[y*L+x]=m0[v*L+x]}}
 return {couleur,matiere,largeur:L,hauteur:HAUT_TENUE};
}
// Broderies et jupe : chaque sommet retient son point d'accroche sur la nouvelle surface et son écart, dans le repère de cette surface.
function accrocher(c,modele,tri,ancien,nouveau,neutre,monterCol){
 const {array:a,index:I}=modele,Pn=neutre.position,Nn=neutre.normale;
 const rang=new Int32Array(a.length/15).fill(-1),garde=[],ancres=[],ecarts=[],norm=[],os=[],poids=[],repereEn=(N)=>{const n=Math.hypot(...N)||1,z=N.map(v=>v/n);let x=[-z[1],z[0],0],l=Math.hypot(...x);if(l<1e-4){x=[1,0,0];l=1}x=x.map(v=>v/l);return [x,[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]],z]};
 const normaleEn=r=>{const N=[0,0,0];r.w.forEach((w,k)=>{const v=3*c.tris[r.t+k];for(let e=0;e<3;e++)N[e]+=w*Nn[v+e]});return N},pointEn=r=>{const N=[0,0,0];r.w.forEach((w,k)=>{const v=3*c.tris[r.t+k];for(let e=0;e<3;e++)N[e]+=w*Pn[v+e]});return N};
 const osEn=r=>{const m=new Map();r.w.forEach((w,k)=>{const v=4*c.tris[r.t+k];for(let e=0;e<4;e++)m.set(c.os4[v+e],(m.get(c.os4[v+e])||0)+w*c.poids4[v+e])});const l=[...m].sort((x,y)=>y[1]-x[1]).slice(0,4),s=l.reduce((t,e)=>t+e[1],0);while(l.length<4)l.push([0,0]);return l.map(([j,w])=>[j,w/s])};
 const toutes=p=>p?[p]:[0],trouver=(p,u,h0)=>{const h=p?h0:monterCol(u,h0);return nouveau(toutes(p),AXES[p],u,h)||(p?null:nouveau([0,3,4],0,u,h)||nouveau([0,1,2],0,u,h))};
 // Direction de l'ancienne surface : elle se couche en montant vers le cou.
 const penteAncienne=(u,h)=>{const b=ancien([0],0,u,h-.004),c=ancien([0],0,u,h+.004);return [Math.cos(u),Math.sin(u),b&&c?Math.max(-4,Math.min(4,(b.d-c.d)/.008)):0]};
 let perdus=0;const APPUIS=7,jupe=[];
 for(const {c:genre,p,l} of tri.morceaux){
  let centre=null;
  if(genre===3){const b=[9,9,9,-9,-9,-9],m=[0,0,0];for(const i of l)for(let e=0;e<3;e++){const v=a[15*i+e];b[e]=Math.min(b[e],v);b[e+3]=Math.max(b[e+3],v);m[e]+=v/l.length}if(Math.max(b[3]-b[0],b[4]-b[1],b[5]-b[2])<.045)centre=m}
  const ancre=(x,y,z)=>{
   const u=Math.atan2(y,x-AXES[p]),d=Math.hypot(x-AXES[p],y);let h=z;
   if(genre===4){
    // Jupe : elle passe par-dessus le point le plus large entre la taille et elle, quel que soit le corps.
    const appuis=[];let large=0;for(let k=0;k<APPUIS;k++){const q=.128-(.128-Math.max(-.14,Math.min(.128,z)))*k/(APPUIS-1),r=nouveau([0,1,2],0,u,q),v=ancien([0,1,2],0,u,q);if(v)large=Math.max(large,v.d);appuis.push(r||appuis[k-1])}
    if(!appuis[0])return null;return {r:appuis[0],appuis,u,jeu:Math.max(.004,d-large),z,libre:true};
   }
   const v=ancien([p],AXES[p],u,h),r=trouver(p,u,h);if(!r)return null;return {r,jeu:v?d-v.d:.001,u,z};
  };
  let commun=null;if(centre){commun=ancre(...centre);if(!commun){perdus+=l.length;continue}}
  // Galon du col : on reporte sa ligne centrale, sinon son épaisseur s'étire avec la pente.
  const milieux=new Map();if(genre===3&&p===0&&!centre){const hauts=l.filter(i=>a[15*i+2]>COL[0]-.01);for(const i of hauts){const m=[0,0,0];let n=0;for(const j of hauts){const d=(a[15*i]-a[15*j])**2+(a[15*i+1]-a[15*j+1])**2+(a[15*i+2]-a[15*j+2])**2;if(d<1e-4){n++;for(let e=0;e<3;e++)m[e]+=a[15*j+e]}}milieux.set(i,m.map(v=>v/n))}}
  const suite=[];let mauvais=false;
  for(const i of l){const milieu=centre||milieux.get(i);
   const o=15*i,q=[a[o],a[o+1],a[o+2]],n0=[a[o+3],a[o+4],a[o+5]],A=commun||ancre(...(milieu||q));if(!A){mauvais=true;break}
   const S=pointEn(A.r),R=repereEn(normaleEn(A.r)),u=A.u??Math.atan2(q[1],q[0]-AXES[p]),R0=repereEn(milieu&&p===0?penteAncienne(u,milieu[2]):[Math.cos(u),Math.sin(u),0]);let cible,nn;
   if(A.libre){cible=S;nn=n0}
   else{const dd=milieu?q.map((v,e)=>v-milieu[e]):[0,0,0],loc=R0.map(b=>b[0]*dd[0]+b[1]*dd[1]+b[2]*dd[2]);loc[2]+=A.jeu*(milieu&&p===0?1/Math.hypot(...penteAncienne(u,milieu[2])):1);cible=S.map((v,e)=>v+R[0][e]*loc[0]+R[1][e]*loc[1]+R[2][e]*loc[2]);const ln=R0.map(b=>b[0]*n0[0]+b[1]*n0[1]+b[2]*n0[2]);nn=[0,1,2].map(e=>R[0][e]*ln[0]+R[1][e]*ln[1]+R[2][e]*ln[2])}
   const dl=cible.map((v,e)=>v-S[e]),dans=v=>A.libre?v:R.map(b=>b[0]*v[0]+b[1]*v[1]+b[2]*v[2]);
   suite.push({i,A,e:dans(dl),n:dans(nn),libre:!!A.libre,o:genre===4?[[a[o+12],a[o+14]],[a[o+13],1-a[o+14]],[0,0],[0,0]]:osEn(A.r)});
  }
  if(mauvais){perdus+=l.length;continue}
  for(const s of suite){if(s.libre)jupe.push([garde.length,s.A]);rang[s.i]=garde.length;garde.push(s.i);ancres.push(s);ecarts.push(...s.e);norm.push(...s.n);for(const [j,w] of s.o){os.push(j);poids.push(w)}}
 }
 const index=[];for(let t=0;t<I.length;t+=3)if(rang[I[t]]>=0&&rang[I[t+1]]>=0&&rang[I[t+2]]>=0)index.push(rang[I[t]],rang[I[t+1]],rang[I[t+2]]);
 const m=garde.length,sommets=new Uint32Array(3*m),bary=new Float32Array(3*m),libre=new Uint8Array(m),teinte=new Float32Array(3*m),finition=new Float32Array(3*m);
 ancres.forEach((s,k)=>{for(let e=0;e<3;e++){sommets[3*k+e]=c.tris[s.A.r.t+e];bary[3*k+e]=s.A.r.w[e];teinte[3*k+e]=a[15*s.i+6+e];finition[3*k+e]=a[15*s.i+9+e]}libre[k]=s.libre?1:0});
 const J=jupe.length,jQui=new Uint32Array(J),jSom=new Uint32Array(3*APPUIS*J),jBar=new Float32Array(3*APPUIS*J),jDir=new Float32Array(4*J);
 jupe.forEach(([k,A],i)=>{jQui[i]=k;jDir.set([Math.cos(A.u),Math.sin(A.u),A.jeu,A.z],4*i);A.appuis.forEach((r,q)=>{for(let e=0;e<3;e++){jSom[3*(APPUIS*i+q)+e]=c.tris[r.t+e];jBar[3*(APPUIS*i+q)+e]=r.w[e]}})});
 const E=Float32Array.from(ecarts),NN=Float32Array.from(norm);
 return {m,perdus,index:Uint32Array.from(index),os:Uint8Array.from(os),poids:Float32Array.from(poids),teinte,finition,
  placer({position:P,normale:N},pos,nor){
   for(let k=0;k<m;k++){
    const S=[0,0,0],R=[0,0,0];for(let j=0;j<3;j++){const v=3*sommets[3*k+j],w=bary[3*k+j];for(let e=0;e<3;e++){S[e]+=w*P[v+e];R[e]+=w*N[v+e]}}
    if(libre[k]){for(let e=0;e<3;e++){nor[3*k+e]=NN[3*k+e]}continue}
    const B=repereEn(R);for(let e=0;e<3;e++){pos[3*k+e]=S[e]+B[0][e]*E[3*k]+B[1][e]*E[3*k+1]+B[2][e]*E[3*k+2];nor[3*k+e]=B[0][e]*NN[3*k]+B[1][e]*NN[3*k+1]+B[2][e]*NN[3*k+2]}
   }
   for(let i=0;i<J;i++){let r=0;const [cu,su,jeu,z]=jDir.subarray(4*i,4*i+4);for(let q=0;q<APPUIS;q++){let x=0,y=0;for(let e=0;e<3;e++){const o=3*(APPUIS*i+q)+e,v=3*jSom[o];x+=jBar[o]*P[v];y+=jBar[o]*P[v+1]}r=Math.max(r,x*cu+y*su)}const k=3*jQui[i];pos[k]=(r+jeu)*cu;pos[k+1]=(r+jeu)*su;pos[k+2]=z}
  }};
}
// Tout ce qu'il faut pour porter une tenue d'origine.
function reporterTenue(c,modele){
 const tri=trierModele(modele),ancien=sondeAncienne(modele,tri),neutre=formeReelle(c,null),nouveau=c.sondeNeutre??=sonde((i,k)=>neutre.position[3*i+k],c.tris,t=>c.partie[c.tris[t]]),{monter,descendre}=pentesCol(ancien,nouveau);
 return {tri,d:deroulerTenue(modele,tri,descendre),o:accrocher(c,modele,tri,ancien,nouveau,neutre,monter)};
}
// Épaisseurs lues par l'adaptation des poses. Même format que formeCorps de morphologie.js.
function epaisseursReelles(formes,morphes,epaules,corps){
 corps=reglagesDuCorps(corps);
 const t=formes.neutre.map(a=>a.map(l=>[...l]));let carrure=formes.carrure;
 morphes.forEach(([nom,signe],i)=>{const v=(corps?.[nom]||0)*signe;if(v>0){carrure+=v*epaules[i];formes.morphes[i].forEach((a,p)=>a.forEach((l,k)=>l.forEach((x,e)=>{t[p][k][e]+=v*x})))}});
 const [zt,zj,zb]=formes.z,q=[0,0,0],m=Math.max(-1,Math.min(1,corps?.muscles||0));
 return {tronc:zt.map((z,i)=>{repere(TRONC,z,q);const l=t[0][i];return [z,l[0]-q[0],l[1]-q[1]+q[2],l[2]-q[1]-q[2]]}),
  jambe:zj.map((z,i)=>{repere(JAMBE,z,q);const l=t[1][i];return [z,l[0]-q[0],l[1]-q[0],l[2]-q[1]+q[2],l[3]-q[1]-q[2]]}),
  bras:zb.map((z,i)=>{repere(BRAS,z,q);return [z,t[2][i][0]-(q[0]+q[1])/2]}),carrure,epaule:.50-.14*m,ventre:0,poitrine:0,fessier:0};
}
