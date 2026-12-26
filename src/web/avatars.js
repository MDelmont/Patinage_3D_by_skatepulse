function refreshPosters(buttons=document.querySelectorAll('.choice')){
 const preview=new T.PerspectiveCamera(26,1.15,.02,100);preview.up.set(0,0,1);
 trace.visible=false;effetsGlace.montrer(false);
 renderer.setPixelRatio(1);renderer.setSize(230,200,false);
 for(const b of buttons){
  const c=info.clips[b.dataset.preview||b.dataset.key], [stamp,az,height,dist,side=0]=c.still;
  holdBlade(c,stamp);
  const start=c.offset+Math.round(stamp*100)*stride;
  const angle=new T.Euler().setFromQuaternion(new Q().fromArray(clip,start+3),'ZYX').z+az*rad;
  for(let i=0;i<stride;i++)poseA[i]=clip[start+i];
  for(let j=bones.length-1;j>=0;j--){poseA[10*j]-=poseA[0];poseA[10*j+1]-=poseA[1]}
  adapterPose(poseA,appuiSeul(poseA),gabarit);poserMains(poseA,gripAmount.toArray());
  for(let j=0;j<bones.length;j++){
    lireOsPose(poseA,j,bones[j]);p.fromArray(poseA,10*j);
    if(j===0)root.copy(p);if(j===leftSkate)L.copy(p);if(j===rightSkate)R.copy(p);
  }
  const target=new V(-side*Math.sin(angle)*gabarit.k,side*Math.cos(angle)*gabarit.k,height*gabarit.k);
  preview.position.copy(target).addScaledVector(new V(Math.cos(angle),Math.sin(angle),.10),dist*1.14*Math.max(.8,gabarit.k));
  preview.lookAt(target);preview.updateMatrixWorld();visagePiste.animer(null);visagePiste.preparer(preview,200);parure.poser();renderer.render(scene,preview);
  b.querySelector('img').src=canvas.toDataURL('image/jpeg',.91);
 }
 changed=dirty=true;
}
function initModels(){
 const list=$('skins');
 for(const k of idsOfModels)list.add(new Option(assets[k].name,k));
 list.value=chosen;
 const pret=habiller(perso).catch(e=>{console.error(e);message('Le personnage enregistré ne peut pas être affiché.')});
 list.onchange=async()=>{
  list.disabled=true;
  try{
   const next=await unpack(assets[list.value]),old=modeleBrut;
   modeleBrut=next;await habiller(perso);old.dispose();tenues.delete(old);chosen=list.value;
   refreshPosters();draw();
   try{localStorage.setItem('patinage.studio.skin',chosen)}catch{}
  }catch(e){console.error(e);list.value=chosen;message('Modèle incompatible')}
  finally{list.disabled=false}
 };
 return pret;
}
