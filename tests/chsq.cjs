function checkChSq(check){
 const bases=['arab','eagle','bauer','besti','hydro','slide','lunge','charlotte','yspiral','bspiral',...aerialPreset];
 for(const invalid of [[],['eagle'],['eagle','eagle:RFI:2'],['split','split:RBI'],['eagle','threeEdge'],['cross','eagle','split'],['split','arab','roll'],['eagle','triple','arab'],['eagle','split:RFO'],['arab',['eagle']],['arab','constructor'],[{},'eagle']])assert(!validChSq(invalid));
 let n=0;
 function test(blocks,i){
   const cell=blocks[i],list=cellMoves(cell);
   assert(isChSq(cell)&&!isStSq(cell)&&validChSq(list));
   assert.strictEqual(countMoves([cell]),list.length);
   const p=construct(blocks),m=courseMetrics(p,i),timing=chTiming(list);
   assert.strictEqual(timing.frames,m.stop-m.start);
   assert.strictEqual(timing.parts.length,m.parts.length);
   assert.strictEqual(timing.links,m.parts.filter(s=>s.c.kind||s.c.step).reduce((a,s)=>a+s.c.n-1,0));
   assert.strictEqual(m.steps.length,list.length);
   m.parts.forEach((s,j)=>{
     assert.strictEqual(timing.parts[j].start,Math.round(s.start*100)-m.start);
     assert.strictEqual(s.key,timing.parts[j].id);
     assert.strictEqual(s.inner,Math.floor(j/2));
   });
   assert(m.meters>0&&Number.isFinite(m.length+m.width));
   check(p);n++;
   return p;
 }
 for(const a of bases)for(const b of bases)if(a!==b)test([makeChSq([a,b])],0);
 for(let t=1;t<=5;t+=.5){
   const key=glideKey({base:'eagle',seconds:t,entry:'RFO'});
   const p=test([makeChSq(['arab',key,'bauer:RFO:2.5:arch']),'sit'],0);
   assert.strictEqual(p.parts[2].c.n,401+100*t);
 }
 for(const k of stepKeys)test([makeChSq(['yspiral',k,'split'])],0);
 const preset=makeChSq(chPreset);
 const p=test([preset],0);
 console.log('ChSq',p.duration,p.parts.map(s=>[s.key,s.start,s.end]));
 assert.strictEqual(chCount(chPreset),3);
 assert.strictEqual(construct([chPreset]).duration,p.duration);
 const q=test([['triple','toe'],makeChSq(['butterfly:RFO','hydro','threeEdge:LBI','slide:LFO:2:double','charlotte:LFO:1.5']),'camel'],1);
 assert.strictEqual(q.parts[1].c.kind,'direct');
 test([makeStSq(routePreset),preset,makeStSq(stepChain)],1);
 console.log('OK',n,'séquences chorégraphiques, durées, appuis et raccords');
}
