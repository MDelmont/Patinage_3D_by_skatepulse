// Essais sur les données du lecteur, après miroir et changement de durée.
function checkLow(check){
 let variations=0,poses=0;
 const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
 for(const base of ['hydro','lunge','slide']){
   const hydro=base==='hydro';
   for(const entry of hydro?['LBI','RBI']:['LFO','LFI','RFO','RFI'])
   for(const double of base==='slide'?[false,true]:[false])for(let n=2;n<=10;n++){
     const seconds=n/2,key=glideKey({base,entry,seconds,double});
     assert.strictEqual(glideKey(glideOptions(key)),key);
     const ex=expand([['lutz',key,'tw']]);
     check(layout(ex.ids,ex.connections));
     const run=construct([key]),c=info.clips[key],data=c.poseData||clip,blades=c.bladeData||marks;
     const foot=entry[0]==='L'?0:1,front=foot?'.D':'.G',back=foot?'.G':'.D';
     const joint=(i,name)=>c.offset+i*stride+10*boneIndex(name);
     const pt=(i,name)=>Array.from(data.subarray(joint(i,name),joint(i,name)+3));
     assert.strictEqual(c.n,401+seconds*100);
     assert.strictEqual(String(c.start.state),String([foot?-1:1,hydro?-1:1,entry[2]==='O'?1:-1]));
     assert.strictEqual(String(c.end.state),String(c.start.state));
     assert.strictEqual(library.profiles[key].join(','),'pas'+entry+',pas'+entry);
     let firstKnee=false;
     for(let i=0;i<c.n;i++){
       const f=run.frames[i],j=6*(c.sample+i),a=j+3*foot,b=j+3*(1-foot);
       assert(f.support!==0&&f.cam.every(Number.isFinite),'appui '+key+' '+i);
       assert(blades[a+2]>=-.0007&&blades[b+2]>.01,'lames '+key+' '+i);
       if(f.surfaces?.[1-foot]==='knee')firstKnee=true;
       if(f.surfaces?.[foot]==='knee')assert(firstKnee&&double);
       if(!double)assert(Math.abs(blades[a+2])<.0007);
       for(const side of ['.G','.D']){
         for(const [x,y,len] of [['Cuisse','Jambe',.438],['Jambe','Patin',.424],['Bras','Avant-bras',.288],['Avant-bras','Main',.25]]){
           assert(Math.abs(dist(pt(i,x+side),pt(i,y+side))-len)<.0001,'longueur '+key+' '+i);
         }
         assert(pt(i,'Genou'+side)[2]>.047,'genou sous la glace '+key);
       }
       if(i>=200&&i<=c.n-201){
         poses++;
         const hip=pt(i,'Cuisse'+front),knee=pt(i,'Jambe'+front);
         const reach=dist(pt(i,'Cuisse'+back),pt(i,'Patin'+back));
         const center=pt(i,'Bassin'),head=pt(i,'Tête');
         assert(dist(center,pt(i-1,'Bassin'))>.023,'glisse arrêtée '+key);
         if(hydro){
           const radius=p=>Math.hypot(p[0],p[1]);
           assert(hip[2]<knee[2]&&head[2]-hip[2]<.14&&reach>.85);
           assert(radius(head)<radius(hip)-.42&&radius(pt(i,'Patin'+back))>radius(hip)+.57);
           assert(pt(i,'Main'+back)[2]>.135&&pt(i,'Main'+back)[2]<.21);
           assert(f.support===(foot?-1:1));
         }else if(base==='lunge'){
           assert(reach>.858&&Math.abs(knee[2]-hip[2])<.025);
           assert(f.surfaces[1-foot]==='boot'&&f.surfaces[foot]==='blade');
           assert.strictEqual(contactLabel(f.surfaces),'Lame et bottine');
         }else{
           assert(f.surfaces[1-foot]==='knee'&&f.surfaces[foot]===(double?'knee':'blade'));
           assert.strictEqual(contactLabel(f.surfaces),double?'Deux genoux':'Lame et genou '+(foot?'gauche':'droit'));
         }
       }
       if(i)for(let j=c.offset+i*stride;j<c.offset+(i+1)*stride;j+=10){
         const k=j-stride;
         const dot=Math.abs(data[j+3]*data[k+3]+data[j+4]*data[k+4]+data[j+5]*data[k+5]+data[j+6]*data[k+6]);
         assert(Math.hypot(data[j]-data[k],data[j+1]-data[k+1],data[j+2]-data[k+2])<.065&&dot>Math.cos(3*rad),'continuité '+key+' '+i);
       }
     }
     variations++;
   }
 }
 assert.strictEqual(variations,126);
 for(const key of ['hydro:LBI:3','hydro:LFO:3','hydro:RBO:5','slide:LFO:3:arch','lunge:RFO:1:double','slide:RFI:2.1','slide:LBI:3:double'])assert(!glideOptions(key));
 assert.strictEqual(appendStep(['bauer:RFI:3'],'hydro'),'hydro:RBI:3');
 assert.strictEqual(appendStep(['hydro'],'lunge'),'lunge:LFI:3');
 const mirror=setStepEntry(lowPreset,0,'RBI');
 assert.strictEqual(String(mirror),'hydro:RBI:3,threeEdge:RBI,lunge:RFO:3,slide:RFO:3,slide:RFO:3:double');
 for(const preset of [lowPreset,mirror]){
   const plan=construct([preset]);check(plan);
   assert.strictEqual(plan.duration,32.72);
   assert(plan.frames.every(f=>f.support!==0&&f.cam.every(Number.isFinite)));
   for(const seg of plan.parts.filter(p=>p.c.kind))assert.strictEqual(seg.c.kind,'onedge');
 }
 check(construct([['triple','toe'],['hydro:RBI:4.5','lunge:LFI:1.5','slide:RFO:2:double'],'sit','lutz']));
 console.log('OK',variations,'glisses basses,',poses,'poses tenues, appuis et raccords');
}
