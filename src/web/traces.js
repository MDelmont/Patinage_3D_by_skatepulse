const trace=new T.Group();scene.add(trace);
let lines=[],pins=[],beacon;
function lineMesh(values,color,alpha,order){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(values,3));
 const line=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,color,transparent:true,opacity:alpha,depthWrite:false}));
 line.renderOrder=order;trace.add(line);return line;
}
function makePath(){
 for(const o of [...trace.children]){o.geometry.dispose();o.material.dispose();trace.remove(o)}
 const pts=run.frames;lines=[];pins=[];
 for(let foot=0;foot<2;foot++){
  const trail=[],color=foot?0xb75c20:0x00766d;
  for(let i=1;i<pts.length;i++){
   const a=pts[i-1].contacts[foot],b=pts[i].contacts[foot];
   const kind=pts[i].surfaces?.[foot]||'blade';
   if(!a||!b||kind!==(pts[i-1].surfaces?.[foot]||'blade')){for(let j=0;j<18;j++)trail.push(0);continue}
   const vx=b[0]-a[0],vy=b[1]-a[1],d=Math.hypot(vx,vy);
   if(d<1e-6||d>.27){for(let j=0;j<18;j++)trail.push(0);continue}
   const width=mode===3?Math.max(.061,.061*run.scale):kind==='blade'?.017:.036;
   const dx=vy*width/d,dy=-vx*width/d;
   for(const [at,n] of [[a,1],[a,-1],[b,1],[b,1],[a,-1],[b,-1]])trail.push(at[0]+n*dx,at[1]+n*dy,.004);
  }
  lines.push(lineMesh(trail,color,.92,7));
  if(mode===3)lineMesh(trail,color,.25,5);
 }
 for(const seg of run.parts)for(const [when,side] of seg.c.hits||[]){
  const n=Math.round((seg.start+when)*100);
  const a=pts.slice(n,n+12).find(z=>z.contacts[side==='G'?0:1]);
  const xy=a?.contacts[side==='G'?0:1];if(!xy)continue;
  const pin=new T.Mesh(new T.RingGeometry(.047,.079,36),new T.MeshBasicMaterial({color:side==='G'?0x00766d:0xb75c20,transparent:true,opacity:.95,side:T.DoubleSide}));
  pin.position.set(xy[0],xy[1],.008);pin.renderOrder=8;pin.scale.setScalar(mode===3?3:1);trace.add(pin);pins.push([pin,n]);
 }
 beacon=new T.Mesh(new T.RingGeometry(.305,.362,56),new T.MeshBasicMaterial({color:0x092e46,transparent:true,opacity:.85,side:T.DoubleSide}));
 beacon.renderOrder=8;trace.add(beacon);
 const sizes=[run.scale,run.scale,1],rs=rink.attributes.position;
 if(!rink.userData.src)rink.userData.src=rs.data.array.slice();
 const src=rink.userData.src;
 for(let j=0;j<src.length;j+=15){for(let n=0;n<3;n++)rs.data.array[j+n]=src[j+n]*sizes[n]}
 rs.data.needsUpdate=true;
 rink.computeBoundingSphere();
 floorIce.scale.set(run.scale,run.scale,1);scratch.scale.set(run.scale,run.scale,1);
 camera.far=Math.max(145,run.scale*160);camera.updateProjectionMatrix();
}
