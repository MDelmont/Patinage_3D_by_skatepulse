// Reusable world-space pose buffers, no skeletal reparenting at transitions.
const up=new V(0,0,1);
let displayed,frame;
const osA=new V(),osB=new V(),osQa=new Q(),osQb=new Q(),osTa=new Q(),osTb=new Q(),osS=new V(),osS2=new V();
// Avec un corps réglé, toute la pose est calculée d'un coup, puis gardée tant que l'instant ne change pas.
const poseA=new Float64Array(170),poseB=new Float64Array(170);let gabarit=gabaritDe(null),instantPose=NaN,parcoursPose=null;const appuiA=[0,0,0,0,0];
function posture(t,cible){
 const l=run.frames,idx=clamp(t*100,0,l.length-1),n=Math.floor(idx+1e-8),f=Math.max(0,idx-n),a=l[n],b=l[Math.min(n+1,l.length-1)],A=a.seg.c.poseData||clip,B=b.seg.c.poseData||clip;
 osTa.setFromAxisAngle(up,a.tr[2]);osTb.setFromAxisAngle(up,b.tr[2]);
 for(let j=0;j<info.names.length;j++){
  const i=a.k+j*10,k=b.k+j*10,o=10*j;
  osA.fromArray(A,i).applyQuaternion(osTa);osA.x+=a.tr[0];osA.y+=a.tr[1];osB.fromArray(B,k).applyQuaternion(osTb);osB.x+=b.tr[0];osB.y+=b.tr[1];osA.lerp(osB,f).toArray(cible,o);
  osQa.fromArray(A,i+3).premultiply(osTa).normalize();osQb.fromArray(B,k+3).premultiply(osTb).normalize();osQa.slerp(osQb,f).toArray(cible,o+3);
  osS.fromArray(A,i+7).lerp(osS2.fromArray(B,k+7),f).toArray(cible,o+7);
 }
 for(let e=0;e<5;e++)appuiA[e]=a.appui[e]+(b.appui[e]-a.appui[e])*f;
 return adapterPose(cible,appuiA,gabarit);
}
const lireOsPose=(P,j,cible)=>cible.compose(osA.fromArray(P,10*j),osQa.fromArray(P,10*j+3),osS.fromArray(P,10*j+7)).multiply(inv[j]);
function osAu(t,j,cible){
 if(t!==instantPose||parcoursPose!==run){posture(t,poseB);instantPose=t;parcoursPose=run}
 return lireOsPose(poseB,j,cible);
}
// Les appuis au sol suivent le gabarit : traces et effets sont ceux des lames affichées. `contactsOrigine` ne change jamais.
function poserGabarit(r){
 const F=r.frames;if(!F[0].contactsOrigine)for(const f of F)f.contactsOrigine=f.contacts;
 if(!F[0].appui)appuisParcours(F).forEach((a,i)=>{F[i].appui=a});
 for(const f of F)f.contacts=f.contactsOrigine.map(c=>c&&[f.appui[0]+gabarit.k*(c[0]-f.appui[0]),f.appui[1]+gabarit.k*(c[1]-f.appui[1])]);
 instantPose=NaN;return r;
}
// Rend vrai si la carrure a changé : le parcours est alors repris pour les traces, les cheveux et les effets.
let cleGabarit='null';
function reglerGabarit(corps){
 const cle=JSON.stringify(corps||null);if(cle===cleGabarit)return false;cleGabarit=cle;gabarit=gabaritDe(corps);
 if(run){run=poserGabarit({...run});makePath()}return true;
}
// Mains de la piste. Les relevés passés sont gardés par pas de 40 ms, pour ne pas recalculer les mêmes poses.
let mainsPiste=null,releves=new Map(),relevesDe=null;const poseM=new Float64Array(170);
function animerMains(t,prises){
 if(relevesDe!==run||releves.size>4000){relevesDe=run;releves=new Map()}
 const lire=i=>{if(!releves.has(i)){posture(Math.max(0,i*PAS_MAINS),poseM);releves.set(i,releverMains(poseM,gabarit.k,doigts,assets.corps.anatomie))}return releves.get(i)},x=t/PAS_MAINS,n=Math.floor(x),f=x-n;
 const passe=i=>{const a=lire(n-i),b=f?lire(n-i+1):a;return a.map((q,m)=>q.map((v,e)=>v+(b[m][e]-v)*f))};
 mainsPiste={t,prises,elans:elanMains(passe)};
}
// Image isolée, sans mouvement avant elle.
function poserMains(P,prises){const r=releverMains(P,gabarit.k,doigts,assets.corps.anatomie);mainsPiste={t:0,prises,elans:elanMains(()=>r)}}
function pose(){
 const samples=run.frames,idx=clamp(time*100,0,samples.length-1);
 const first=Math.floor(idx+1e-8),f=Math.max(0,idx-first),a=samples[first],b=samples[Math.min(first+1,samples.length-1)];
 displayed=a.seg;frame=a;
 holdBlade(a.seg.c,time-a.seg.start);
 posture(time,poseA);animerMains(time,gripAmount.toArray());
 for(let j=0;j<info.names.length;j++){
  lireOsPose(poseA,j,bones[j]);p.fromArray(poseA,10*j);
  if(j===0)root.copy(p);
  if(j===leftSkate)L.copy(p);
  if(j===rightSkate)R.copy(p);
 }
 L.z=Math.max(0,L.z-.146*gabarit.k);R.z=Math.max(0,R.z-.146*gabarit.k);
 const interp=(v,w)=>v+(w-v)*f;
 placeCamera(a.cam.map((v,i)=>interp(v,b.cam[i])),interp(a.sit,b.sit),interp(a.air,b.air),interp(a.wide,b.wide),interp(a.horizontal,b.horizontal));
}
// Shared rig, shader, ice and arena from the two individual scenes.
