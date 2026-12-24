function placeCamera([x,y,sx,sy,angle],sit,air,wide,horizontal){
 let az=angle-2.37-.32*wide,el=.145,d=5.28-1.42*sit+.97*air+.45*wide;
 const target=new V(x,y,.871-.346*sit+.23*air);
 // Les longues glisses peuvent dépasser un demi-tour. Suivre la
 // tangente pendant la tenue, puis revenir à la vue commune en sortie.
 if((displayed.c.glide||displayed.c.kind==='onedge')&&(mode===0||mode===1)){
   // Entre deux glisses sur la même carre, conserver un point de vue
   // intermédiaire pendant le raccord au lieu de refaire le tour du corps.
   const i=run.parts.indexOf(displayed);
   const shift=clip=>{
     if(!clip?.glide)return 0;
     const s=clip.start.state[0],front=s>0?-pi:0;
     if(clip.glide.spiral){
       const forward=clip.start.state[1]===1;
       if(clip.glide.base==='yspiral')return (forward?-pi/2:-3*pi/2)+2.37+(gripFocus?-1.75:.31)*s;
       return -.77+(forward?.40:-.40);
     }
     if(clip.glide.low){
       const side=clip.glide.base==='hydro'?-1.21:clip.glide.base==='slide'?.59:.34;
       return front+s*side+2.37;
     }
     const side=clip.glide.base==='bauer'?(mode===0?-.63:-.20):.16;
     return front+s*side+(mode===0?2.37:2.81);
   };
   const bridge=j=>{
     if(run.parts[j]?.c.kind!=='onedge')return 0;
     const a=run.parts[j-1]?.c,b=run.parts[j+1]?.c;
     return a?.glide&&b?.glide?(shift(a)+shift(b))/2:0;
   };
   if(displayed.c.kind==='onedge')az+=bridge(i);
   else{
     const s=displayed.start,t=displayed.end;
     const a=i?bridge(i-1):displayed.c.start.state[0]===-1?1.27:0;
     const b=i<run.parts.length-1?bridge(i+1):displayed.c.start.state[0]===-1?1.27:0;
     const ease=gripFocus&&displayed.c.glide.grip?1.18:1.96;
     const approach=fade(.06,ease,time-s),leave=fade(.06,ease,t-time);
     az+=a*(1-approach)+b*(1-leave)+shift(displayed.c)*approach*leave;
   }
 }
 if(displayed.c.glide&&(mode===0||mode===1)){
   const {c,start,end}=displayed;
   const w=fade(.06,1.96,Math.min(time-start,end-time));
   const bauer=c.glide.base==='bauer',low=c.glide.base==='besti';
   if(c.glide.spiral&&mode===0){
     const y=c.glide.base==='yspiral';
     target.z+=(y?.059:.147)*w;
     el-=.059*w;
     d+=(y?.36:.94)*w;
     if(gripFocus&&c.glide.grip){
       const focus=fade(.38,c.glide.grip.catchAt,Math.min(time-start,end-time));
       const free=c.start.state[0]===1?R:L;
       target.lerp(new V(free.x,free.y,free.z/gabarit.k+.091),focus);
       d+=((y?1.82:2.23)-d)*focus;
       el+=.15*focus;
     }
   }else el+=(mode===1?.21:.07)*w;
   if(mode===0){
     target.z-=(c.glide.low?(c.glide.base==='hydro'?.375:.231):low?.25:bauer?.095:0)*w;
     d+=(c.glide.low?(c.glide.base==='hydro'?-.98:-.67):low?-.73:bauer?.18:0)*w;
     if(stage.clientWidth<=620)d+=.51*w;
   }else d+=.58*w;
 }
 if(displayed.c.aerial&&mode===0){
   const {c,start,align}=displayed,t=time-start,[off,land]=c.flight[0];
   const w=fade(off-1.23,off-.19,t)*(1-fade(land+.12,land+1.24,t));
   const fly=c.aerial.base==='butterfly';
   const face=c.aerial.base==='split'?-pi+(c.start.state[0]===1?.31:.64):fly?-pi/2+.24:-pi/2;
   az+=principal(align[2]+face-az)*w;
   const crest=fade(off-.05,off+.2,t)*(1-fade(land-.2,land+.05,t));
   el+=(fly?.08:-.046)*w;
   d-=(fly?1.41:1.19)*air;
   target.z+=(fly?-.24:-.047)*air+(fly?.29:.228)*crest;
   if(stage.clientWidth<=630)d+=1.29*w;
 }
 // Les deux patins doivent se détacher au moment du croisement.
 // Le décalage se résorbe avant le raccord avec la figure suivante.
 if(mode===0&&displayed.c.step?.outer){
   const {c,start}=displayed;
   const f=(time-start)*100/(c.n-1),view=fade(0,.39,f)*(1-fade(.61,1,f));
   const face=c.step.base==='roll'&&c.step.entry[1]==='F'?.20:-.29;
   az+=(2.37-pi/2+c.start.state[0]*face)*view;
   el+=.123*view;d+=.22*view;
 }
 // On a narrow display, keep raised hands below the row of view controls.
 if(mode===0&&(displayed.c.hold||displayed.c.holds)){
   // Fit the outstretched free leg throughout the turn, including on mobile.
   const across=clamp((camera.aspect-1)/.48,0,1);
   d+=(.23-1.48*across)*horizontal;target.z-=.055*horizontal;
   // Dégager la lame au-dessus des repères de l'entrée sautée.
   if(displayed.c.review)d+=.39*horizontal+.27*air+.13*sit;
   if(displayed.c.holds?.some(h=>h.base==='biellmann'||h.cuff)){
     const up=wide-horizontal;
     d+=.36*up;target.z+=.105*up;
   }
   if(stage.clientWidth<=620){
     d+=.76*(wide-horizontal);target.z+=.080*(wide-horizontal);
   }
 }
 if(mode===1){
   target.set(sx,sy,.294+.39*air);
   d=2.11+1.68*air;el=.168;az=angle-2.81;
   if(displayed.c.glide?.low){
     const w=fade(.06,1.96,Math.min(time-displayed.start,displayed.end-time));
     d+=1.3*w;el+=.18*w;target.z+=.044*w;
   }
 }else if(mode===2){
   d=10.4;el=.44;az=angle-2.92;target.z=.63;
 }else if(mode===3){
   el=pi*.4998;az=0;target.set(0,0,0);
   d=Math.max(14,(run.dy+4)/camera.aspect*2.35,(run.dx+4)*2.35);
 }
 // Le regard suit la hauteur du personnage. Le recul la suit à moitié : une petite taille se voit petite.
 if(mode!==3){target.z*=gabarit.k;d*=gabarit.k>1?gabarit.k:Math.sqrt(gabarit.k)}
 if(mode!==3)d*=Math.max(1,(mode===1?.93:mode===2?.76:.85+.16*sit+.1*wide)/camera.aspect);
 az+=offset;el=clamp(el+rise,.019,1.5705);d*=zoom;
 const dir=new V(Math.cos(az)*Math.cos(el),Math.sin(az)*Math.cos(el),Math.sin(el));
 if(el<.58)for(let i=0;i<2;i++)if(Math.abs(dir.getComponent(i))>.0001){
  const limit=(i===0?14.1:25.5)*run.scale*Math.sign(dir.getComponent(i));
  d=Math.min(d,(limit-target.getComponent(i))/dir.getComponent(i));
 }
 camera.position.copy(target).addScaledVector(dir,Math.max(d,1));
 camera.lookAt(target);camera.updateMatrixWorld();
 trace.visible=!!ids.length&&tracks;
 scratch.material.opacity=mode===3?.036:.095;
 for(const line of lines)line.geometry.setDrawRange(0,6*Math.floor(100*time));
 for(const [pin,n] of pins)pin.visible=100*time>=n;
 beacon.visible=mode===3;
 beacon.position.set(x,y,.009);beacon.scale.setScalar(Math.max(1,d*.022));
}
let changed=true;
new ResizeObserver(()=>{changed=dirty=true}).observe(stage);
function draw(){
 if(changed){
  let W=stage.clientWidth,H=stage.clientHeight;
  if(W*H<10)return;
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));renderer.setSize(W,H,false);
  camera.aspect=W/H;camera.updateProjectionMatrix();changed=false;
 }
 pose();
 // Derrière le panneau Personnage, la piste garde la coiffure et la jupe au repos : les curseurs restent rapides.
 visagePiste.animer(estReel(perso)&&!apercu?.ouvert?cheveuxVivants.avancer(time):null);visagePiste.preparer();if(!apercu?.ouvert)jupeVivante.animer(time);parure.animer(time);effetsGlace.animer(time);
 renderer.render(scene,camera);dirty=false;
}
let last=performance.now();
function animate(now){
 const dt=clamp((now-last)/1000,0,.2);last=now;
 if(playing&&!document.hidden){
  const stop=airReplayEnd??sequenceEnd??run.duration;
  time=Math.min(stop,time+dt*(airReplayEnd==null?rate:.25));
  if(time>=stop)play(false);
  dirty=true;
 }
 if(dirty){draw();tickUI()}
 requestAnimationFrame(animate)
}
