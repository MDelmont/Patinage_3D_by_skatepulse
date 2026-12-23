// Appelé par enchainements.cjs avec les fonctions de montage du studio.
function checkPositions(check){
 const types=Object.keys(spinConfig.positions);
 let tested=0,minClearance=Infinity,worst=0;
 for(const invalid of ['CoSp:D:back:sit-3-100','CoSp:G:front:camel-3-100,sit-0-100',
   'CoSp:G:front:sit-4-100,sit-3-80','CoSp:G:front:camel-3-100,tw-3-100',
   'CoSp:D:other:camel-1-80,sit-3-100','CoSp:G:front:camel-3-100,sit-3-100:more']){
   assert.strictEqual(positionOptions(invalid),null,invalid);
 }
 function testCase(foot,entry,positions){
   const o={foot,entry,positions},key=positionKey(o);
   assert.strictEqual(positionKey(positionOptions(key)),key);
   assert.strictEqual(countMoves([key]),positions.length);
   const expanded=expand([['triple','toe',key,'arab']]);
   check(layout(expanded.ids,expanded.connections));
   const c=info.clips[key],mirror=foot==='D',s=mirror?-1:1,other=mirror?'G':'D';
   const first=c.holds[0],last=c.holds.at(-1),start=Math.round(first.start*100),stop=Math.round(last.end*100);
   const d=c.poseData,marks=c.bladeData;
   assert.strictEqual(c.changes.length,positions.length-1);
   assert.strictEqual(c.holds.length,positions.length);
   assert.strictEqual(c.start.state[0],s);assert.strictEqual(c.end.state[0],-s);
   assert.strictEqual(c.start.state[1],entry==='back'?-1:1);assert.strictEqual(c.end.state[1],-1);
   assert(c.phases.every(([t],i)=>i===0?t===0:t>c.phases[i-1][0]&&100*t<c.n),key);
   assert.strictEqual(c.phases.filter(([,v])=>v.startsWith('Tour ')).length,positions.reduce((n,p)=>n+p.turns,0));
   let contact=[],rot=0,rates=[],angles=[];
   function height(i,j){return d[i*stride+10*boneIndex(j)+2]}
   for(let i=0;i<c.n;i++){
     const now=(marks[6*i+2]<.0007?'G':'')+(marks[6*i+5]<.0007?'D':'');
     assert(now,key);if(now!==contact.at(-1))contact.push(now);
     if(i<=stop)assert.strictEqual(now,foot,key);
     if(i<start||i>stop)continue;
     const j=6*i+(mirror?3:0);
     assert(Math.abs(Math.hypot(marks[j],marks[j+1])-.041)<.001,key);
     const lift=marks[i*6+(mirror?2:5)];
     assert(lift>.02,key);minClearance=Math.min(minClearance,lift);
     if(i>start){
       const w=s*principal(skateAngle(c,i,mirror)-skateAngle(c,i-1,mirror));
       assert(w>2.9*rad&&w<9.5*rad,key+' vitesse '+i);
       rot+=w;rates[i]=w;
       if(i>start+1){
         const diff=Math.abs(w-rates[i-1])/rad;
         assert(diff<.12,key+' accélération '+diff+' à '+i);
         worst=Math.max(worst,diff);
       }
     }
     angles[i]=rot;
   }
   assert.strictEqual(contact.join('/'),foot+'/GD/'+other);
   c.holds.forEach((h,i)=>{
     const a=Math.round(h.start*100),b=Math.round(h.end*100);
     assert.strictEqual(h.base,positions[i].base);
     assert.strictEqual(h.speed,positions[i].speed);
     assert(Math.abs((angles[b]-angles[a])/(2*pi)-positions[i].turns)<.0002,key);
     for(let j=a;j<=b;j++){
       if(h.base==='camel')assert(height(j,'Jambe.'+other)>height(j,'Cuisse.'+other)+.10,key);
       if(h.base==='sit')assert(height(j,'Jambe.'+foot)>=height(j,'Cuisse.'+foot),key);
       if(h.base==='upright')assert(height(j,'Main.'+other)>height(j,'Tête'),key);
     }
   });
   for(const [k,ch] of c.changes.entries()){
     assert.strictEqual(c.holds[k].end,ch.start);
     assert.strictEqual(c.holds[k+1].start,ch.end);
     for(let i=Math.round(ch.start*100);i<=Math.round(ch.end*100)+1;i++){
       for(let j=0;j<stride;j+=10){
         const u=i*stride+j,v=u-stride;
         const delta=(d[u]-d[v])**2+(d[u+1]-d[v+1])**2+(d[u+2]-d[v+2])**2;
         const dot=d[u+3]*d[v+3]+d[u+4]*d[v+4]+d[u+5]*d[v+5]+d[u+6]*d[v+6];
         assert(delta<.16**2&&Math.abs(dot)>Math.cos(8*rad),key+' rupture '+i+' '+j);
       }
     }
   }
   tested++;
 }
 const configs=[[[3,100],[3,100],[3,100]],[[1,80],[8,120],[2,80]],[[8,120],[1,80],[6,120]]];
 for(const a of types)for(const b of types)if(a!==b){
   const third=types.find(k=>k!==a&&k!==b);
   for(const bases of [[a,b],[a,b,third]])for(const foot of ['G','D'])for(const entry of ['front','back']){
     for(const cfg of configs)testCase(foot,entry,bases.map((base,i)=>({base,turns:cfg[i][0],speed:cfg[i][1]})));
   }
 }
 const preset='CoSp:G:front:camel-3-100,sit-3-100,upright-3-100';
 const single=construct([preset]);assert.strictEqual(single.parts.length,1);assert.strictEqual(single.duration,13.33);
 const run=construct([['triple','toe',preset,'CoSp:D:back:upright-4-100,sit-2-80,camel-3-100,sit-1-100','2A']]);
 check(run);
 assert(run.frames.every(f=>f.cam.every(Number.isFinite)&&Number.isFinite(f.horizontal)&&f.sit+f.wide<=1.0001));
 assert(run.parts.every(seg=>seg.index===0));
 const old=construct([['camel','sit','upright']]);assert.strictEqual(old.parts.length,5);
 assert.strictEqual(activeSpins.size,0);
 console.log('OK',tested,'pirouettes combinées. Hauteur libre minimale',minClearance.toFixed(4),'m. Variation max. de vitesse par pas de 10 ms',worst.toFixed(4),'degré par pas');
}
