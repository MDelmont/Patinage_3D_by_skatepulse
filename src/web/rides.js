// Âge : rides, relâchement de la peau et grains de beauté.
// Les rides sont tracées sur le visage de départ (x, z en millimètres) : elles suivent donc toutes les formes de visage.
couleursVisage.rides={value:(()=>{
 const L=1024,H=1536,X0=-80,Z0=-75,PAS=.15625,h=new Float32Array(L*H),seuils=new Uint8Array(L*H).fill(255);let graine=31;
 const alea=()=>(graine=graine*16807%2147483647)/2147483647,entre=(a,b)=>a+(b-a)*alea();
 // Un sillon : largeur et profondeur en mm. seuil : âge (0 à 1) où il commence à se voir.
 const sillon=(pts,large,creux,seuil)=>{
  const P=[],ph=entre(0,6),ph2=entre(0,6);
  for(let i=0;i<pts.length-1;i++){const a=pts[Math.max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[Math.min(pts.length-1,i+2)],n=Math.max(2,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/.3));
   for(let j=0;j<n;j++){const t=j/n,f=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t);P.push([f(0),f(1)])}}
  const R=Math.ceil(large*2.6/PAS);
  P.forEach(([x,z],i)=>{
   const t=i/P.length,force=creux*Math.sin(Math.PI*Math.min(1,Math.max(0,.04+.92*t)))**.6*(.78+.22*Math.sin(i*.09+ph)*Math.sin(i*.031+ph2)),w=large*(.8+.2*Math.sin(i*.05+ph2)),cx=(x-X0)/PAS,cz=(z-Z0)/PAS;
   for(let v=Math.max(0,Math.ceil(cz-R));v<=Math.min(H-1,cz+R);v++)for(let u=Math.max(0,Math.ceil(cx-R));u<=Math.min(L-1,cx+R);u++){
    const d=Math.hypot(u-cx,v-cz)*PAS/w,q=-force*Math.exp(-d*d*1.6),k=v*L+u;
    if(q<h[k])h[k]=q;if(d<2.4)seuils[k]=Math.min(seuils[k],255*seuil);
   }
  });
 };
 // Front : lignes horizontales qui suivent les sourcils.
 [[113,.40],[121,.27],[129,.30],[137,.40],[145,.55]].forEach(([z,s],i)=>{const a=entre(-5,5),l=44-3*Math.abs(i-2);sillon(Array.from({length:15},(_,k)=>{const x=-l+a+2*l*k/14;return [x,z+2.4*Math.cos(Math.abs(x)*.085)-.0016*x*x+entre(-.7,.7)]}),1.3,.36,s)});
 for(let i=0;i<9;i++){const x=entre(-34,20),z=entre(110,146),l=entre(12,26);sillon([0,1,2,3].map(k=>[x+l*k/3,z+entre(-.8,.8)]),.75,.22,entre(.5,.75))}
 for(const s of [-1,1]){
  // Entre les sourcils, pattes d'oie, dessous des yeux.
  sillon([[s*5,91],[s*6.6,98],[s*6.2,107],[s*7.4,113]],1.1,.50,.38);sillon([[s*9.6,94],[s*10.8,101],[s*11,107]],.8,.26,.6);
  for(let i=0;i<6;i++){const a=(-52+20*i+entre(-5,5))/57.3,r0=entre(3,5),r1=entre(12,21),b=entre(-.25,.1);sillon([0,1,2,3].map(k=>{const r=r0+(r1-r0)*k/3,q=a+b*k/3;return [s*(45+r*Math.cos(q)),84.5+r*Math.sin(q)]}),.8,.36,.22+.06*Math.abs(i-2.5)+entre(0,.08))}
  [[0,.34,.34],[4.2,.50,.26],[7.6,.66,.2]].forEach(([d,se,c])=>sillon(Array.from({length:7},(_,k)=>{const x=15+30*k/6;return [s*x,76.5-d-5.5*Math.sin(Math.PI*k/6.6)]}),.95,c,se));
  // Du nez à la bouche, puis de la bouche au menton.
  sillon([[s*15.5,46],[s*20,40],[s*26,31],[s*30.5,21],[s*32.5,11],[s*32,4]],2.1,1.0,.24);
  sillon([[s*25,14],[s*27.5,5],[s*29.5,-5],[s*30,-14]],1.5,.70,.46);
  sillon([[s*36,30],[s*39,17],[s*39.5,2],[s*37,-10]],1.2,.42,.66);
  for(let i=0;i<4;i++){const x=43+4.6*i;sillon([[s*(x+3),56-3*i],[s*(x+2.4),40],[s*x,22],[s*(x-3.4),6]],.95,.17,.62+.05*i)}
 }
 sillon([[-9,83],[0,82],[9,83]],1.1,.34,.52);sillon([[-10,79],[0,77.6],[10,79]],.8,.22,.68);
 // Autour des lèvres et sur le menton.
 for(let i=0;i<13;i++){const x=-19.5+3.25*i+entre(-.6,.6),b=levreHaut(Math.abs(x));sillon([[x,b-.6],[x*1.05,b+3],[x*1.11,b+entre(5.5,9)]],.62,.27,.54+entre(0,.14))}
 for(let i=0;i<9;i++){const x=-15+3.75*i+entre(-.6,.6);sillon([[x,7.5],[x*1.05,4],[x*1.1,entre(-2,1)]],.62,.22,.64+entre(0,.12))}
 sillon([[-15,-2.4],[-7,.4],[0,1],[7,.4],[15,-2.4]],2,.55,.36);
 // Cou.
 [[-38,.42],[-47,.36],[-56,.46],[-64,.6]].forEach(([z,s])=>sillon(Array.from({length:9},(_,k)=>{const x=-46+92*k/8;return [x,z+.0035*x*x+entre(-.8,.8)]}),1.5,.62,s));
 for(const x of [-13,-5,6,14])sillon([[x*1.2,-34],[x,-48],[x*.9,-66]],1.7,.55,.66);
 const data=new Uint8Array(4*L*H),octet=v=>Math.max(0,Math.min(255,Math.round(v)));
 for(let v=0;v<H;v++)for(let u=0;u<L;u++){
  const k=v*L+u,dx=(h[v*L+Math.min(L-1,u+1)]-h[v*L+Math.max(0,u-1)])/(2*PAS),dz=(h[Math.min(H-1,v+1)*L+u]-h[Math.max(0,v-1)*L+u])/(2*PAS);
  data[4*k]=octet(127.5+127*dx);data[4*k+1]=octet(127.5+127*dz);data[4*k+2]=octet(-255*h[k]);data[4*k+3]=seuils[k];
 }
 const t=new T.DataTexture(data,L,H,T.RGBAFormat);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t;
})()};
// Relâchement : ce que l'âge fait aux curseurs, plus des creux et des affaissements propres (centre, rayon, déplacement, en mm).
const AGE_TRAITS={joues:-.28,levre_haute:-.50,levre_basse:-.38,nez_longueur:.32,nez_ailes:.28,oreilles:.22,tempes:-.38,yeux_ouverture:-.42,yeux_enfonces:.22,bouche_largeur:.12};
const AFFAISSEMENTS=[[37,-66,-7,14,2.6,1,-4.6],[38,-84,31,15,.5,1.2,-3.0],[40,-86,97,10,.6,-.6,-2.4],[30,-93,71,8,0,-1.5,-.8],[0,-62,-33,18,0,-1,-4.5],[0,-126,43,10,0,.4,-1.6],[45,-72,42,12,-1.4,2.2,0],[12,-36,-52,11,0,-1.6,-1]];
const affaissement=(()=>{
 const e=new Float32Array(3*visage.n);
 for(let i=0;i<visage.n;i++){if(visage.masques[8*i+7]>1.5)continue;const [x,y,z]=[0,1,2].map(k=>1000*visage.repos[3*i+k]),s=Math.sign(x)||1;
  for(const [a,b,c,r,dx,dy,dz] of AFFAISSEMENTS){const g=.00125*Math.exp(-((Math.abs(x)-a)**2+(y-b)**2+(z-c)**2)/(r*r));e[3*i]+=s*dx*g*(a?1:0);e[3*i+1]+=dy*g;e[3*i+2]+=dz*g}}
 return e;
})();
function vieillir(traits,k){
 if(k<.005)return {traits,ajout:null};
 const t={...traits};for(const [id,v] of Object.entries(AGE_TRAITS))t[id]=(t[id]||0)+v*k;return {traits:t,ajout:[affaissement,k]};
}
// Points du visage où poser des marques.
const placesGrains=[];for(let i=0;i<visage.n;i++){const m=8*i,[x,y,z]=[0,1,2].map(k=>1000*visage.repos[3*i+k]);if(visage.masques[m+7]<.5&&visage.masques[m+1]<.05&&y<-38&&Math.abs(x)<64&&z>-55&&z<128&&!(Math.abs(z-86)<15&&Math.abs(x)>9&&Math.abs(x)<48))placesGrains.push(i)}
couleursVisage.grainsBeaute={value:Array.from({length:16},()=>new T.Vector4(0,0,0,0))};couleursVisage.cicatrice={value:[0,1,2].map(()=>new T.Vector4(0,0,0,0))};
for(const k of ['ride','tache','grisCheveux','grisBarbe','grisSourcils'])couleursVisage[k]={value:0};
function poserMarques(nombre,place,cicatrice){
 let g=1+Math.round(place*997);const alea=()=>(g=g*48271%2147483647)/2147483647,n=Math.round(16*nombre);alea();alea();
 couleursVisage.grainsBeaute.value.forEach((v,i)=>{const k=placesGrains[Math.floor(alea()*placesGrains.length)],r=.0006+.0011*alea()**2.5;v.set(visage.repos[3*k],visage.repos[3*k+1],visage.repos[3*k+2],i<n?r:0)});
 const c=CICATRICES.find(q=>q.id===cicatrice&&q.points);
 couleursVisage.cicatrice.value.forEach((v,i)=>{
  if(!c){v.set(0,0,9,0);return}
  const [x,z]=c.points[i];let m=1e9,k=0;for(const q of placesGrains){const d=(1000*visage.repos[3*q]-x)**2+(1000*visage.repos[3*q+2]-z)**2;if(d<m){m=d;k=q}}
  v.set(x/1000,visage.repos[3*k+1],z/1000,c.large/1000);
 });
}
