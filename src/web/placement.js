// Un repère de départ et les courbures entre cases suffisent pour reconstruire
// le trajet. Chaque case, avec ses reprises internes, reste un bloc rigide.
function validPlacement(p,n){
 return !!p&&Number.isInteger(p.anchor)&&p.anchor>=0&&p.anchor<n&&
   [p.x,p.y,p.angle].every(Number.isFinite)&&Math.max(Math.abs(p.x),Math.abs(p.y))<=10000&&
   Math.abs(p.angle)<=180.00001&&Array.isArray(p.bends)&&p.bends.length===n-1&&
   p.bends.every(b=>Number.isFinite(b)&&Math.abs(b)<=75.00001);
}
function steeringLimit(seg){
 return !seg||seg.c.kind==='onedge'||seg.key.startsWith('@')?0:Math.min(75,seg.c.n*.33);
}
function routeShape(parts,cx,cy,scale){
 const cells=[],joins=[];
 let gap=Infinity,near=null,mx=0,my=0;
 // Distance signée aux quatre lignes et aux coins arrondis. Échantillonner
 // bassin et patins indépendamment pour repérer les jambes en extension.
 function measure(x,y){
   mx=Math.max(mx,Math.abs(x));my=Math.max(my,Math.abs(y));
   const u=Math.abs(x)-8*scale,v=Math.abs(y)-20*scale;
   const d=7*scale-(u>0&&v>0?Math.hypot(u,v):Math.max(u,v));
   if(d<gap){gap=d;near=[x,y]}
 }
 for(const s of parts){
   if(s.index%2)joins.push(s);
   else if(!cells[s.index/2])cells.push(s);
   const {c,curve,align}=s,data=c.poseData||clip;
   const cos=Math.cos(align[2]),sin=Math.sin(align[2]);
   const line=[];
   for(let i=0;;i=Math.min(c.n-1,i+5)){
     const d=curve.poses[i],co=Math.cos(d[2]),si=Math.sin(d[2]);
     for(const j of [0,leftSkate,rightSkate]){
       const k=c.offset+i*stride+j*10;
       const a=d[0]+data[k]*co-data[k+1]*si,b=d[1]+data[k]*si+data[k+1]*co;
       const x=align[0]-cx+a*cos-b*sin,y=align[1]-cy+a*sin+b*cos;
       measure(x,y);
       if(!j)line.push([x,y]);
     }
     if(i===c.n-1)break;
   }
   s.line=line;
 }
 return {cells,joins,parts,cx,cy,scale,gap,near,dx:2*mx,dy:2*my};
}
function routeEntry(shape,i){
 const s=shape.cells[i],p=point(s.align,...s.c.start.origin);
 return {anchor:i,x:p[0]-shape.cx,y:p[1]-shape.cy,angle:principal(s.heading)/rad,
    bends:shape.joins.map(j=>j.steer/rad)};
}
function anchoredRoute(base,p){
 const parts=[];
 let state={pos:[0,0],heading:0,parts:[],strain:0,minX:0,maxX:0,minY:0,maxY:0};
 for(const s of base.parts){
   const limit=steeringLimit(s),steer=s.index%2?clamp(p.bends[(s.index-1)/2],-limit,limit)*rad:s.steer;
   state=attach(state,s.key,steer,s.index%2===0);
   const next=state.parts[0];next.index=s.index;
   parts.push(next);state.parts=[];
 }
 const pin=parts.find(s=>s.index===p.anchor*2);
 const angle=principal(p.angle*rad-pin.heading);
 const shift=matrix(p.x,p.y,angle,point(pin.align,...pin.c.start.origin));
 for(const s of parts){
   s.align=[...point(shift,...s.align),s.align[2]+angle];
   s.heading+=angle;
 }
 return routeShape(parts,0,0,base.scale);
}
// Chercher une courbure proche de la trajectoire précédente, séparément
// en amont et en aval. Aucune interpolation des os ni étirement du temps.
function followEntry(base,ref,p){
 const n=p.anchor;
 for(const i of [n-1,n]){
   const j=base.joins[i],limit=steeringLimit(j);
   if(!limit)continue;
   const before=i<n,adj=ref.cells[before?n-1:n+1];
   const start=routeEntry(ref,adj.index/2);
   const old=p.bends[i];
   // Le tronçon d'essai va du début de la case i au début de la suivante.
   const slice=base.parts.filter(s=>s.index===2*i);
   function score(b){
     let a={pos:[0,0],heading:0,parts:[],strain:0,minX:0,maxX:0,minY:0,maxY:0};
     for(const s of slice)a=attach(a,s.key,s.steer);
     a=attach(a,j.key,b*rad,false);
     const turn=before?p.angle*rad-a.heading:p.angle*rad;
     const [u,v]=rotate(...a.pos,turn),sign=before?-1:1;
     const offset=Math.hypot(p.x+sign*u-start.x,p.y+sign*v-start.y);
     const yaw=principal(turn+(before?0:a.heading)-start.angle*rad);
     return offset**2+12*yaw**2+.0002*(b-old)**2;
   }
   let best=old,cost=score(old);
   function tryBend(b){
     const value=score(b);
     if(value<cost){best=b;cost=value}
   }
   for(let k=-8;k<=8;k++)tryBend(k*limit/8);
   for(let step=limit/16;step>.1;step/=2){
     const mid=best;tryBend(Math.max(-limit,mid-step));tryBend(Math.min(limit,mid+step));
   }
   p.bends[i]=best;
 }
 return p;
}
function chooseRoute(plan,slots,placement){
 const cx=(plan.minX+plan.maxX)/2,cy=(plan.minY+plan.maxY)/2;
 const dx=plan.maxX-plan.minX,dy=plan.maxY-plan.minY;
 const scale=Math.max(1,(dx+10)/29,(dy+10)/53);
 plan.parts.forEach((s,i)=>{
   const j=Math.floor(i/2),slot=slots[j];
   s.index=2*slot.index+(i%2&&slots[j+1].index!==slot.index?1:0);
 });
 const base=routeShape(plan.parts,cx,cy,scale);
 if(placement&&validPlacement(placement,base.cells.length)){
   const custom=anchoredRoute(base,placement);
   if(custom.gap>=.65){
     const result=routeEntry(custom,placement.anchor);
     const round=v=>Number(v.toFixed(9));
     return {base,shape:custom,placement:{anchor:result.anchor,x:round(result.x),y:round(result.y),angle:round(result.angle),bends:result.bends.map(round)}};
   }
 }
 return {base,shape:base,placement:null};
}
