// Mesures du mouvement après choix du pied, de la carre et de la durée.
function checkSpirals(check){
 let variations=0,poses=0,minFree=Infinity,maxGrip=0;
 const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
 for(const base of spiralPreset)for(const foot of ['L','R'])for(const way of ['F','B'])
 for(const edge of ['O','I'])for(let n=2;n<=10;n++){
   const entry=foot+way+edge,seconds=n/2,key=glideKey({base,entry,seconds});
   assert.strictEqual(glideKey(glideOptions(key)),key);
   const ex=expand([['lutz',key,'tw']]);
   check(layout(ex.ids,ex.connections));
   const c=info.clips[key],data=c.poseData||clip,marks0=c.bladeData||marks;
   const loaded=foot==='L'?'G':'D',free=foot==='L'?'D':'G';
   const xyz=(i,bone,x=0,y=0,z=0)=>{
     const j=c.offset+i*stride+boneIndex(bone)*10;
     const a=data[j+3],b=data[j+4],h=data[j+5],w=data[j+6];
     const u=2*(b*z-h*y),v=2*(h*x-a*z),r=2*(a*y-b*x);
     return [data[j]+x+w*u+b*r-h*v,data[j+1]+y+w*v+h*u-a*r,data[j+2]+z+w*r+a*v-b*u];
   };
   assert.strictEqual(c.n,401+seconds*100);
   assert.strictEqual(String(c.start.state),String([foot==='L'?1:-1,way==='F'?1:-1,edge==='O'?1:-1]));
   assert.strictEqual(String(c.start.state),String(c.end.state));
   assert.strictEqual(library.profiles[key].join(','),'pas'+entry+',pas'+entry);
   assert(glideInfo(key).cues.every(([t])=>t>=0&&t*100<c.n));
   const testHand=(i,hand)=>{
     const sign=hand==='G'?1:-1;
     const palm=xyz(i,'Main.'+hand,0,-.017,-.080);
     const target=base==='yspiral'?xyz(i,'Jambe.'+free,sign*.045,0,-.424+.048):
       xyz(i,'Patin.'+free,sign*.002,hand===free?-.031:.026,-.135);
     const err=dist(palm,target);
     maxGrip=Math.max(maxGrip,err);
     assert(err<.00015,'prise '+key+' '+hand+' '+i+' '+err);
   };
   for(let i=0;i<c.n;i++){
     const j=6*(c.sample+i),a=j+(foot==='L'?0:3),b=j+(foot==='L'?3:0);
     assert(Math.abs(marks0[a+2])<.0007&&marks0[b+2]>.04,'lame '+key+' '+i);
     minFree=Math.min(minFree,marks0[b+2]);
     const u=Math.min(i,c.n-1-i),grip=c.glide.grip;
     if(grip&&u>=Math.round(grip.catchAt*100))testHand(i,free);
     if(grip?.twoAt&&u>=Math.round(grip.twoAt*100))testHand(i,loaded);
     if(u>=200){
       poses++;
       const ankle=xyz(i,'Patin.'+free),hip=xyz(i,'Cuisse.'+free),head=xyz(i,'Tête');
       assert(dist(xyz(i,'Patin.'+loaded),xyz(i,'Cuisse.'+loaded))>.856);
       if(base==='charlotte'){
         assert(head[2]<.59&&ankle[2]>1.78&&dist(hip,ankle)>.86);
         assert(xyz(i,'Main.G')[2]>.17&&xyz(i,'Main.D')[2]>.17);
       }else if(base==='yspiral'){
         assert(dist(hip,ankle)>.86&&ankle[2]-hip[2]>.48);
         assert(Math.hypot(ankle[0]-hip[0],ankle[1]-hip[1])>.48);
       }else{
         assert(xyz(i,'Patin.'+free,0,.03,-.065)[2]>head[2]+.2&&head[2]>1.50);
       }
     }
     if(!i)continue;
     const dx=marks0[a]-marks0[a-6],dy=marks0[a+1]-marks0[a-5];
     const p=xyz(i,'Patin.'+loaded),q=xyz(i,'Patin.'+loaded,0,-1);
     assert(Math.abs(Math.hypot(dx,dy)-.0285)<.00015&&
       ((q[0]-p[0])*dx+(q[1]-p[1])*dy)*(way==='F'?1:-1)>.028,'glisse '+key);
     for(const side of ['.G','.D'])for(const [x,y,len] of [['Cuisse','Jambe',.438],['Jambe','Patin',.424],['Bras','Avant-bras',.288],['Avant-bras','Main',.25]]){
       assert(Math.abs(dist(xyz(i,x+side),xyz(i,y+side))-len)<.0001,'longueur '+key+' '+i);
     }
     for(let j=c.offset+i*stride;j<c.offset+(i+1)*stride;j+=10){
       const k=j-stride;
       const dot=Math.abs(data[j+3]*data[k+3]+data[j+4]*data[k+4]+data[j+5]*data[k+5]+data[j+6]*data[k+6]);
       assert(Math.hypot(data[j]-data[k],data[j+1]-data[k+1],data[j+2]-data[k+2])<.065&&dot>Math.cos(3*rad),'continuité '+key+' '+i);
     }
   }
   variations++;
 }
 assert.strictEqual(variations,216);
 for(const key of ['charlotte:LFO:3','bspiral:RAO:5','yspiral:RBI:3:arch','charlotte:RBO:5.5','yspiral:RFO:0'])assert(!glideOptions(key));
 assert.strictEqual(appendStep(['hydro'],'charlotte'),'charlotte:LBI:3');
 assert.strictEqual(String(setStepEntry(spiralPreset,0,'RBI')),'charlotte:RBI:3,yspiral:RBI:3,bspiral:RBI:3');
 const plan=construct([spiralPreset]);check(plan);
 assert.strictEqual(plan.duration,21.36);
 assert(plan.frames.every(f=>f.support===1&&f.cam.every(Number.isFinite)));
 check(construct([['triple','toe'],'charlotte:RBO:3','threeEdge:RBO','yspiral:RFI:2','bspiral:RFI:3']));
 console.log('OK',variations,'spirales,',poses,'poses tenues, écart max. des prises (mm)',(maxGrip*1000).toFixed(4),'garde min. (cm)',(minFree*100).toFixed(2));
}
