// Mesures sur les données du lecteur, après symétrie et calcul des vitesses.
function checkTransfers(check){
 const types=Object.keys(spinConfig.positions);
 let tested=0,slowest=Infinity,worst=0;
 for(const id of ['CCoSp:G:front:sit-3-100/sit-3-100','CoSp:G:front:sit-3-100/sit-3-100',
   'CSSp:G:front:sit-3-100//sit-3-100','CCSp:G:front:camel-3-100/','CSSp:G:front:sit-3-100',
   'CCoSp:G:front:camel-3-100/tw-2-100','CCoSp:D:back:sit-9-100/upright-3-80']){
   assert.strictEqual(positionOptions(id),null,id);
 }
 function test(key){
   const opts=positionOptions(key);
   assert(opts,key);
   assert.strictEqual(positionKey(opts),key);
   const expanded=expand([['triple','toe',key,'arab']]);check(layout(expanded.ids,expanded.connections));
   const c=info.clips[key],d=c.poseData,b=c.bladeData,sign=opts.foot==='G'?1:-1;
   const swaps=c.changes.filter(ch=>ch.transfer);
   assert.strictEqual(swaps.length,key.split('/').length-1);
   assert.strictEqual(c.code,key.split(':')[0]);
   assert.strictEqual(c.start.state[0],sign);assert.strictEqual(c.end.state[0],-sign);
   assert.strictEqual(c.end.state[1],-1);assert.strictEqual(c.end.state[2],1);
   assert(c.phases.every(([t],i)=>i===0?t===0:t>c.phases[i-1][0]&&100*t<c.n),key);
   const supports=[],a=Math.round(c.holds[0].start*100),z=Math.round(c.holds.at(-1).end*100);
   const yaw=i=>{
     const u=i*stride+3;
     return Math.atan2(2*(d[u+3]*d[u+2]+d[u]*d[u+1]),1-2*(d[u+1]**2+d[u+2]**2));
   };
   const height=(i,name)=>d[i*stride+10*boneIndex(name)+2];
   let previous=0;
   for(let i=0;i<c.n;i++){
     const l=b[i*6+2],r=b[i*6+5];
     const now=(l<.0007?'G':'')+(r<.0007?'D':'');
     assert(now&&Math.min(l,r)>-.001,key+' contact '+i);
     if(now!==supports.at(-1)?.foot)supports.push({foot:now,i});
     if(i>a&&i<=z){
       const speed=sign*principal(yaw(i)-yaw(i-1))/rad;
       assert(speed>2.9&&speed<9.5,key+' rotation '+i+' '+speed);
       if(previous)assert(Math.abs(speed-previous)<.22,key+' vitesse '+i);
       previous=speed;slowest=Math.min(slowest,speed);
     }
     if(i>0)for(let k=0;k<stride;k+=10){
       const u=i*stride+k,v=u-stride;
       const delta=(d[u]-d[v])**2+(d[u+1]-d[v+1])**2+(d[u+2]-d[v+2])**2;
       const dot=d[u+3]*d[v+3]+d[u+4]*d[v+4]+d[u+5]*d[v+5]+d[u+6]*d[v+6];
       assert(delta<.162**2&&Math.abs(dot)>Math.cos(8*rad),key+' rupture '+i+' '+k);
     }
   }
   assert.strictEqual(supports[0].foot,opts.foot);
   swaps.forEach(({transfer:t},i)=>{
     const j=2*i;
     assert.strictEqual(supports[j].foot,t.from);
     assert.strictEqual(supports[j+1].foot,'GD');
     assert.strictEqual(supports[j+1].i,Math.round(t.begin*100));
     assert.strictEqual(supports[j+2].i,Math.round(t.end*100)+1);
     assert.strictEqual(supports[j+2].foot,t.to);
   });
   assert.strictEqual(supports.length,1+2*swaps.length+(opts.positions.at(-1).back?0:2));
   assert.strictEqual(supports.at(-1).foot,opposite(opts.foot));
   c.holds.forEach((h,p)=>{
     const foot=bearing(opts.foot,opts.positions[p]),other=opposite(foot);
     const start=Math.round(h.start*100),end=Math.round(h.end*100);
     assert.strictEqual(h.foot,foot);
     let angle=0;
     for(let i=start;i<=end;i++){
       const j=i*6+(foot==='G'?0:3);
       assert(b[j+2]<.0007&&Math.abs(Math.hypot(b[j],b[j+1])-.041)<.001,key+' axe '+i);
       assert(b[i*6+(foot==='G'?5:2)]>.025,key+' pied libre '+i);
       if(h.base==='camel')assert(height(i,'Jambe.'+other)>height(i,'Cuisse.'+other)+.1,key);
       if(h.base==='sit')assert(height(i,'Jambe.'+foot)>=height(i,'Cuisse.'+foot),key);
       if(h.base==='upright')assert(height(i,'Main.'+other)>height(i,'Tête'),key);
       if(i>start)angle+=sign*principal(skateAngle(c,i,foot==='D')-skateAngle(c,i-1,foot==='D'));
     }
     worst=Math.max(worst,Math.abs(angle/(2*pi)-h.turns));
     assert(Math.abs(angle/(2*pi)-h.turns)<.0002,key+' tours '+p);
   });
   tested++;
 }
 const preset='CCoSp:G:front:camel-3-100,sit-3-100/sit-3-100,upright-3-100';
 test(preset);
 const run=construct([preset]);assert.strictEqual(run.parts.length,1);
 assert.strictEqual(run.duration,16.35);
 assert.strictEqual(run.parts[0].c.holds.reduce((n,h)=>n+h.turns,0),12);
 assert(run.frames.every(f=>f.cam.every(Number.isFinite)&&f.sit+f.wide<=1.00001));
 const mixed=construct([['triple','toe',preset,'arab']]);check(mixed);
 assert.strictEqual(mixed.parts.length,7);
 assert(mixed.parts.every(seg=>seg.index===0));
 for(const foot of ['G','D'])for(const entry of ['front','back']){
   for(const a of types)for(const b of types)for(const [v,w] of [[100,100],[80,120],[120,80]]){
     test(positionKey({foot,entry,positions:[{base:a,turns:v===80?1:3,speed:v},{base:b,turns:w===120?8:3,speed:w,back:true}]}));
   }
   for(const a of types)for(const b of types)if(a!==b){
     test('CCoSp:'+foot+':'+entry+':'+a+'-3-80/'+b+'-2-100,'+a+'-3-120');
   }
   test('CCoSp:'+foot+':'+entry+':sit-3-100/sit-3-80/upright-3-100');
 }
 prepareSpins(['sit']);
 console.log('OK',tested,'pirouettes avec transfert. Vitesse minimale',slowest.toFixed(2),'degrés par pas de 10 ms. Erreur max.',worst.toFixed(6),'tour');
}
