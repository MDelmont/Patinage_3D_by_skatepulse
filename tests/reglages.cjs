// Ce fichier s'exécute avec le moteur du lecteur chargé par enchainements.cjs.
function checkSpins(check){
 let runs=0,worst=0;
 const options=['sit','upright','camel'];
 for(const bad of ['camel:D:0:100:back','upright:G:100:100:front','tw:D:2:100:back',
    'sit:G:2:90:back','sit:G:4:100:jump','constructor:D:1:100:back','sit:G:4:100:front:0']){
   assert.strictEqual(spinOptions(bad),null,bad);
 }
 for(const base of options){
   assert.strictEqual(spinKey(spinOptions(base)),base);
   for(const foot of ['G','D'])for(const entry of ['front','back']){
    const side=foot==='G'?1:-1,free=foot==='G'?'D':'G';
    for(let turns=1;turns<=spinConfig.maxTurns;turns++)for(const speed of spinConfig.speeds){
     const key=spinKey({base,foot,turns,speed,entry});
     const seq=expand([['lutz',key,'2A']]);check(layout(seq.ids,seq.connections));
     const c=info.clips[key],h=c.hold||baseHold(base),native=baseHold(base);
     const a=Math.round(100*h.start),b=Math.round(100*h.end);
     const x=c.poseData||clip,y=c.bladeData||marks;
     const height=(i,name)=>x[c.offset+i*stride+boneIndex(name)*10+2];
     assert.strictEqual(c.start.state[0],side);assert.strictEqual(c.end.state[0],-side);
     assert.strictEqual(c.start.state[1],entry==='back'?-1:1);
     assert.strictEqual(c.end.state[1],-1);
     assert.strictEqual(a,Math.round(native.start*100)+(entry==='back'?180:0));
     assert.strictEqual(c.n-b,info.clips[base].n-Math.round(native.end*100));
     assert(Math.abs((b-a)/100-(native.end-native.start)/native.turns*turns*100/speed)<=.0051,key);
     if(key!==base){
       assert.strictEqual(c.phases.filter(([,s])=>s.startsWith('Tour ')).length,turns,key);
       assert(c.phases.every(([t],i)=>i===0?t===0:t>c.phases[i-1][0]&&100*t<c.n),key);
     }
     let angle=0,prev,supports=[];
     for(let i=0;i<c.n;i++){
       const j=(c.sample+i)*6,now=(y[j+2]<.0007?'G':'')+(y[j+5]<.0007?'D':'');
       assert(now&&Math.min(y[j+2],y[j+5])>=-.001,key+' contact '+i);
       if(now!==supports.at(-1))supports.push(now);
       if(i<=b)assert.strictEqual(now,foot,key);
       if(i>0){
         for(let m=0;m<stride;m+=10){
           const u=c.offset+stride*i+m,v=u-stride;
           const err=(x[u]-x[v])**2+(x[u+1]-x[v+1])**2+(x[u+2]-x[v+2])**2;
           assert(err<.145**2,key+' écart '+i+' '+m+' '+Math.sqrt(err));
           const dot=x[u+3]*x[v+3]+x[u+4]*x[v+4]+x[u+5]*x[v+5]+x[u+6]*x[v+6];
           assert(Math.abs(dot)>Math.cos(8*rad),key+' angle '+i+' '+m);
         }
       }
       if(i<a||i>b)continue;
       const p=c.offset+i*stride+3,q=x.subarray(p,p+4);
       const yaw=Math.atan2(2*(q[3]*q[2]+q[0]*q[1]),1-2*(q[1]**2+q[2]**2));
       if(i>a){
         const step=side*principal(yaw-prev);
         assert(step>0,key+' sens '+i);angle+=step;
       }
       prev=yaw;
       const offset=j+(side>0?0:3);
       assert(Math.abs(Math.hypot(y[offset],y[offset+1])-.041)<.001,key+' centre '+i);
       if(base==='camel')assert(height(i,'Jambe.'+free)-height(i,'Cuisse.'+free)>.10,key);
       if(base==='sit')assert(height(i,'Jambe.'+foot)>=height(i,'Cuisse.'+foot),key);
       if(base==='upright')assert(height(i,'Main.'+free)>height(i,'Tête'),key);
     }
     assert.strictEqual(supports.join('/'),foot+'/GD/'+free,key);
     worst=Math.max(worst,Math.abs(angle/(2*pi)-turns));
     assert(Math.abs(angle/(2*pi)-turns)<.0002,key+' tours '+angle/(2*pi));
     runs++;
    }
   }
 }
 const group=['3F','Eu','3S','camel:D:6:120:back','sit:G:5:80:front','upright:D:1:80:front','toe'];
 const run=construct([group]);check(run);
 assert(run.frames.every(f=>f.cam.every(Number.isFinite)));
 assert(run.parts.every(seg=>seg.index===0));
 assert.strictEqual(activeSpins.size,3);
 prepareSpins(['sit']);
 assert.strictEqual(activeSpins.size,0);
 console.log('OK',runs,'réglages, erreur maximale',worst.toFixed(6),'tour');
}
