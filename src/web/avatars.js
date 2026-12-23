function refreshPosters(buttons=document.querySelectorAll('.choice')){
 const preview=new T.PerspectiveCamera(26,1.15,.02,100);preview.up.set(0,0,1);
 trace.visible=false;
 renderer.setPixelRatio(1);renderer.setSize(230,200,false);
 for(const b of buttons){
  const c=info.clips[b.dataset.preview||b.dataset.key], [stamp,az,height,dist,side=0]=c.still;
  holdBlade(c,stamp);
  const start=c.offset+Math.round(stamp*100)*stride;
  const angle=new T.Euler().setFromQuaternion(new Q().fromArray(clip,start+3),'ZYX').z+az*rad;
  for(let j=0;j<bones.length;j++){
    const i=start+j*10;
    p.fromArray(clip,i);p.x-=clip[start];p.y-=clip[start+1];
    bones[j].compose(p,q.fromArray(clip,i+3),s.fromArray(clip,i+7)).multiply(inv[j]);
    if(j===0)root.copy(p);if(j===leftSkate)L.copy(p);if(j===rightSkate)R.copy(p);
  }
  const target=new V(-side*Math.sin(angle),side*Math.cos(angle),height);
  preview.position.copy(target).addScaledVector(new V(Math.cos(angle),Math.sin(angle),.10),dist*1.14);
  preview.lookAt(target);preview.updateMatrixWorld();visagePiste.animer(null);visagePiste.preparer(preview,200);renderer.render(scene,preview);
  b.querySelector('img').src=canvas.toDataURL('image/jpeg',.91);
 }
 changed=dirty=true;
}
function initModels(){
 const list=$('skins');
 for(const k of idsOfModels)list.add(new Option(assets[k].name,k));
 list.value=chosen;
 habiller(perso).then(()=>{refreshPosters();draw()}).catch(e=>{console.error(e);message('Le personnage enregistré ne peut pas être affiché.')});
 list.onchange=async()=>{
  list.disabled=true;
  try{
   const next=await unpack(assets[list.value]),old=modeleBrut;
   modeleBrut=next;await habiller(perso);old.dispose();chosen=list.value;
   refreshPosters();draw();
   try{localStorage.setItem('patinage.studio.skin',chosen)}catch{}
  }catch(e){console.error(e);list.value=chosen;message('Modèle incompatible')}
  finally{list.disabled=false}
 };
}
