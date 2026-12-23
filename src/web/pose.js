// Reusable world-space pose buffers, no skeletal reparenting at transitions.
const Q0=new Q(),Q1=new Q(),up=new V(0,0,1),originA=new V(),originB=new V();
let displayed,frame;
// Matrice d'un seul os à l'instant t, sans rien changer à l'image en cours.
const osA=new V(),osB=new V(),osQa=new Q(),osQb=new Q(),osTa=new Q(),osTb=new Q(),osS=new V(),osS2=new V();
function osAu(t,j,cible){
 const l=run.frames,idx=clamp(t*100,0,l.length-1),n=Math.floor(idx+1e-8),f=Math.max(0,idx-n),a=l[n],b=l[Math.min(n+1,l.length-1)],A=a.seg.c.poseData||clip,B=b.seg.c.poseData||clip,i=a.k+j*10,k=b.k+j*10;
 osTa.setFromAxisAngle(up,a.tr[2]);osTb.setFromAxisAngle(up,b.tr[2]);
 osA.fromArray(A,i).applyQuaternion(osTa);osA.x+=a.tr[0];osA.y+=a.tr[1];osB.fromArray(B,k).applyQuaternion(osTb);osB.x+=b.tr[0];osB.y+=b.tr[1];osA.lerp(osB,f);
 osQa.fromArray(A,i+3).premultiply(osTa).normalize();osQb.fromArray(B,k+3).premultiply(osTb).normalize();osQa.slerp(osQb,f);
 osS.fromArray(A,i+7).lerp(osS2.fromArray(B,k+7),f);return cible.compose(osA,osQa,osS).multiply(inv[j]);
}
function pose(){
 const samples=run.frames,idx=clamp(time*100,0,samples.length-1);
 const first=Math.floor(idx+1e-8),f=Math.max(0,idx-first),a=samples[first],b=samples[Math.min(first+1,samples.length-1)];
 displayed=a.seg;frame=a;
 holdBlade(a.seg.c,time-a.seg.start);
 const firstData=a.seg.c.poseData||clip,nextData=b.seg.c.poseData||clip;
 Q0.setFromAxisAngle(up,a.tr[2]);Q1.setFromAxisAngle(up,b.tr[2]);
 originA.set(a.tr[0],a.tr[1],0);originB.set(b.tr[0],b.tr[1],0);
 for(let j=0;j<info.names.length;j++){
  const i=a.k+j*10,k=b.k+j*10;
  p.fromArray(firstData,i).applyQuaternion(Q0).add(originA);
  p2.fromArray(nextData,k).applyQuaternion(Q1).add(originB);
  p.lerp(p2,f);
  q.fromArray(firstData,i+3).premultiply(Q0).normalize();
  q2.fromArray(nextData,k+3).premultiply(Q1).normalize();
  q.slerp(q2,f);s.fromArray(firstData,i+7).lerp(s2.fromArray(nextData,k+7),f);
  bones[j].compose(p,q,s).multiply(inv[j]);
  if(j===0)root.copy(p);
  if(j===leftSkate)L.copy(p);
  if(j===rightSkate)R.copy(p);
 }
 L.z=Math.max(0,L.z-.146);R.z=Math.max(0,R.z-.146);
 const interp=(v,w)=>v+(w-v)*f;
 placeCamera(a.cam.map((v,i)=>interp(v,b.cam[i])),interp(a.sit,b.sit),interp(a.air,b.air),interp(a.wide,b.wide),interp(a.horizontal,b.horizontal));
}
// Shared rig, shader, ice and arena from the two individual scenes.
