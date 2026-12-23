// ChSp s'appuie sur le même moteur de positions, de transferts et de tours.
// Le repère appartient à une tenue et suit son tour quand le montage change.
const choreoPreset='ChSp:G:front:yspin-3-100-wave-2,ispin-3-100-base-0,upright-3-100-open-0';
const armNames={base:'Bras d’origine',open:'Ouverture',wave:'Vague',reach:'Diagonale'};
const armChoices=base=>base==='ispin'||base==='biellmann'?['base']:Object.keys(armNames);
const armLabel=h=>armChoices(h.base).length===1?'Deux mains':armNames[h.arms];
function cueFrame(start,end,turns,cue){
 return start+Math.round((end-start)*(cue-.5)/turns);
}
// Rotation dans le repère du corps. Les positions des articulations et
// l'orientation de chaque os sont modifiées ensemble, sans mise à l'échelle.
function turnArm(data,frame,side,yaw,lateral,spread,trail){
 const shoulder=frame*stride+10*boneIndex('Bras.'+side);
 const elbow=frame*stride+10*boneIndex('Avant-bras.'+side);
 const wrist=frame*stride+10*boneIndex('Main.'+side);
 function pivot(origin,from,a,b){
   // Rz(b) · rotation d'angle a autour de l'axe latéral du geste.
   const s=Math.sin(a/2),x=-s*Math.sin(yaw+b/2),y=s*Math.cos(yaw+b/2);
   const z=Math.cos(a/2)*Math.sin(b/2),w=Math.cos(a/2)*Math.cos(b/2);
   for(const j of from){
     if(j!==origin){
       const dx=data[j]-data[origin],dy=data[j+1]-data[origin+1],dz=data[j+2]-data[origin+2];
       const u=2*(y*dz-z*dy),v=2*(z*dx-x*dz),r=2*(x*dy-y*dx);
       data[j]+=w*u+y*r-z*v;data[j+1]+=w*v+z*u-x*r;data[j+2]+=w*r+x*v-y*u;
     }
     const i=j+3,p=data[i],q=data[i+1],h=data[i+2],k=data[i+3];
     data[i]=w*p+x*k+y*h-z*q;data[i+1]=w*q+y*k+z*p-x*h;
     data[i+2]=w*h+z*k+x*q-y*p;data[i+3]=w*k-x*p-y*q-z*h;
   }
 }
 pivot(shoulder,[shoulder,elbow,wrist],lateral,spread);
 if(trail)pivot(elbow,[elbow,wrist],trail,0);
}
function applyChoreo(c,opts){
 c.choreo=true;
 for(const [j,h] of c.holds.entries()){
   const {arms,cue}=opts.positions[j];
   Object.assign(h,{arms,cue});
   const start=Math.round(100*h.start),end=Math.round(100*h.end);
   const peak=cue?cueFrame(start,end,h.turns,cue):Math.round((start+end)/2);
   if(cue)c.beat=peak/100;
   if(arms==='base')continue;
   // Une entrée douce, un sommet calé sur le repère et un retour à la
   // pose d'origine avant chaque changement de position ou d'appui.
   const amplitude=Math.min(1,Math.min(peak-start,end-peak)/53);
   for(let i=start+1;i<end;i++){
     const u=i<peak?(i-start)/(peak-start):1-(i-peak)/(end-peak);
     const pulse=amplitude*u*u*(3-2*u);
     const follow=amplitude*u*u*(1-u)**2*16*(i<peak?-1:1);
     const yaw=skateAngle(c,i,h.foot==='D');
     for(const side of ['G','D']){
       if(h.base==='yspin'&&side!==h.foot)continue;
       const s=side==='G'?1:-1,near=side===h.foot?1:-1;
       const wave=arms==='wave',reach=arms==='reach';
       let tilt,spread;
       if(h.base==='sit'){
         tilt=reach?.46+.3*near:wave?.4:.18;
         spread=reach?.48:wave?.8:.96;
       }else if(h.base==='upright'){
         tilt=reach?.88-.64*near:wave?.84:1.40;
         spread=reach?-.25:0;
       }else if(h.base==='yspin'){
         tilt=reach?-.49:wave?1.09:.78;
         spread=reach?-.55:wave?-.63:0;
       }else{
         tilt=reach?-.68*near:wave?-.32:h.base==='camel'?.37:.48;
         spread=reach?-.14:wave?-.47:-.28;
       }
       const seated=h.base==='sit',sign=seated?-1:s,delay=wave?near*follow:0;
       turnArm(c.poseData,i,side,yaw-(seated?pi/2:0),sign*(tilt*pulse+.27*delay),
               s*(spread*pulse+.15*delay),sign*(wave?.32*delay:.1*tilt*follow));
     }
   }
 }
}
