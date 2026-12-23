// Mesures des coordonnées de contact encodées dans le studio, miroirs compris.
function checkCroises(check){
 const group=['cross','roll','toesteps'];
 const keys=[...stepKeys].filter(k=>group.includes(stepData(k).base));
 const bases=[...new Set([...stepKeys].map(k=>stepData(k).base))];
 assert.strictEqual(keys.length,16);
 assert.strictEqual(String(setStepEntry(crossChain,0,'RBO')),'cross:RBO,roll:RBO,toesteps:LBO');
 assert.strictEqual(String(setStepEntry(['loop','cross','roll'],0,'LFI')),'loop:LFI,cross,roll');
 assert.strictEqual(appendStep(['chasse'],'roll'),'roll:RFO');
 assert(!stepKeys.has('roll:RBI')&&!stepKeys.has('cross:LFI'));
 let contacts=0,glides=0,links=0;
 for(const key of keys){
   const c=info.clips[key],q=c.step;
   const d=c.poseData||clip,blades=c.bladeData||marks;
   const s=q.entry[0]==='L'?1:-1,f=q.entry[1]==='F'?1:-1;
   const last=q.base==='roll'?-s:s;
   const at=(i,leg)=>6*(c.sample+i)+(leg===1?0:3);
   const bone=(i,leg,name='Patin')=>c.offset+i*stride+10*boneIndex(name+(leg===1?'.G':'.D'));
   function skate(i,leg){
     const u=bone(i,leg)+3,m=at(i,leg);
     const [a,b,z,w]=d.subarray(u,u+4);
     return {x:blades[m],y:blades[m+1],height:blades[m+2],roll:2*(w*b-a*z),
       pitch:2*(w*a+b*z),yaw:Math.atan2(2*(w*z+a*b),1-2*(b*b+z*z))};
   }
   const name=i=>key+' · '+i;
   assert.deepStrictEqual(q.exit,(last===1?'L':'R')+q.entry.slice(1));
   for(const [i,foot] of [[17,s],[c.n-18,last]]){
     const a=skate(i,foot),b=skate(i+1,foot);
     assert(a.roll*foot*(q.entry[2]==='O'?1:-1)>.14);
     assert(((b.x-a.x)*Math.sin(a.yaw)-(b.y-a.y)*Math.cos(a.yaw))*f>.027);
   }
   for(let i=0;i<c.n;i++){
     const foot=leadingFoot(q,i/100)===0?1:-1;
     const a=skate(i,foot),b=skate(i,-foot);
     assert(Math.abs(a.height)<.0007&&b.height>-.0007,'contact '+name(i));
     assert(Math.hypot(a.x-b.x,a.y-b.y,a.height-b.height)>.087,'écart entre lames '+name(i));
     if(b.height<.0007)contacts++;
     for(const leg of [1,-1]){
       for(const [parent,child,len] of [['Cuisse','Jambe',.438],['Jambe','Patin',.424],['Bras','Avant-bras',.288],['Avant-bras','Main',.25]]){
         const u=bone(i,leg,parent),v=bone(i,leg,child);
         assert(Math.abs(Math.hypot(d[u]-d[v],d[u+1]-d[v+1],d[u+2]-d[v+2])-len)<.0001,'longueur '+name(i));
       }
     }
     if(i)for(let k=c.offset+i*stride;k<c.offset+(i+1)*stride;k+=10){
       const l=k-stride;
       const angle=Math.abs(d[k+3]*d[l+3]+d[k+4]*d[l+4]+d[k+5]*d[l+5]+d[k+6]*d[l+6]);
       assert(Math.hypot(d[k]-d[l],d[k+1]-d[l+1],d[k+2]-d[l+2])<.055&&angle>Math.cos(3*rad),'continuité '+name(i));
     }
   }
   if(q.base==='toesteps'){
     assert.strictEqual(c.hits.length,5);
     for(const [j,t] of q.plants.entries()){
       const foot=j%2?s:-s;
       const pin=skate(Math.round(100*t),foot);
       assert.strictEqual(c.hits[j][1],foot===1?'G':'D');
       for(let i=Math.round(q.changes[j]*100);i<=Math.round(q.changes[j+1]*100);i++){
          const a=skate(i,foot);
          assert(a.pitch>.70&&Math.abs(a.height)<.0007,'pointe '+name(i));
          assert(Math.hypot(a.x-pin.x,a.y-pin.y)<.00001,'pointe glissante '+name(i));
       }
       assert(skate(Math.round(100*t),-foot).height>.05);
     }
   }else{
     const i=Math.round(100*q.changes[0]),a=skate(i,s),b=skate(i,-s);
     // Contrôler le croisement par rapport à la ligne des hanches,
     // indépendamment de l'angle que font les lames entre elles.
     const hip=bone(i,s,'Cuisse'),other=bone(i,-s,'Cuisse');
     const left=bone(i,s),right=bone(i,-s);
     const across=((d[right]-d[left])*(d[hip]-d[other])+
        (d[right+1]-d[left+1])*(d[hip+1]-d[other+1]))/.17;
     assert(across>.085,'croisement par rapport au bassin '+name(i));
     const [x,y]=rotate(b.x-a.x,b.y-a.y,-a.yaw);
     assert(s*x>.065&&y*(q.base==='cross'?1:f)<-.26,'position croisée '+name(i));
     assert(Math.abs(a.height)<.0007&&Math.abs(b.height)<.0007&&a.roll*s>.14);
     if(q.base==='roll'){
       assert(-s*b.roll>.14&&Math.abs(principal(b.yaw-a.yaw))>1.16);
       for(const [from,to,leg] of [[30,150,s],[210,330,-s]]){
         assert(principal(skate(to,leg).yaw-skate(from,leg).yaw)*leg*f>.36,'lobe '+key);
       }
     }else{
       if(f===1){
         const touch=Array.from({length:i+1},(_,j)=>j).find(j=>skate(j,-s).height<.0007);
         assert(touch>184&&touch<192,'pose après le croisement '+key);
       }
       assert(b.roll*s>.14&&skate(226,s).height>.09&&skate(226,-s).height<.0007);
       assert(skate(266,s).height<.0007&&skate(266,-s).height<.0007);
       for(let j=112;j<=165;j++)assert((skate(j,-s).height<.0007)===(f===-1),'poussée '+name(j));
     }
   }
   const around=expand([['lutz',key,'tw']]);
   check(layout(around.ids,around.connections));
 }
 for(const prev of stepKeys)for(const base of bases){
   if(!keys.includes(prev)&&!group.includes(base))continue;
   const after=appendStep([prev],base);
   assert(stepKeys.has(after));
   const a=stepData(prev).exit,b=stepData(after).entry;
   const seq=expand([[prev,after]]);
   const link=info.clips[seq.connections[0]];
   if(a===b){assert(link.kind==='onedge'&&link.n===19);glides++}
   else{
     assert(stepData(after).outer&&a[2]==='I'&&b===a.slice(0,2)+'O'&&link.kind!=='onedge');
     links++;
   }
   check(layout(seq.ids,seq.connections));
 }
 const run=construct([crossChain,['mohawk:RFO','cross:LBO','roll:LBO']]);
 check(run);
 assert(run.frames.every(f=>f.support!==0&&f.cam.every(Number.isFinite)));
 console.log('OK',keys.length,'variantes de pas,',glides,'raccords sur la même carre,',links,'liaisons,',contacts,'images en double appui');
}
