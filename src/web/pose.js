// Reusable world-space pose buffers, no skeletal reparenting at transitions.
const Q0=new Q(),Q1=new Q(),up=new V(0,0,1),originA=new V(),originB=new V();
let displayed,frame;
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
