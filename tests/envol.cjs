// Essais du moteur après montage des prises d'élan, vols et tenues.
function checkFlights(check){
 let runs=0,combined=0,apex={};
 const flag=f=>f==='G'?1:-1;
 for(const id of ['upright:G:3:100:fly','sit:D:9:80:fly','arab:G:3:100:fly',
      'FCoSp:D:fly:upright-3-100,sit-2-80','CoSp:G:fly:sit-1-80,camel-2-80',
      'FCCoSp:D:front:camel-3-100/sit-3-100','FCCSp:G:fly:camel-2-100/sit-1-100']){
    assert(!spinOptions(id)&&!positionOptions(id),id);
 }
 function test(key){
   const opts=asCombination(key),launch=launchFoot(opts),s=flag(launch),p=opts.positions[0];
   assert.strictEqual(positionKey(opts),key);
   const expanded=expand([['triple','toe',key,'arab']]);
   check(layout(expanded.ids,expanded.connections));
   const c=info.clips[key],d=c.poseData,b=c.bladeData;
   const [[off,land]]=c.flight,first=c.holds[0],last=c.holds.at(-1);
   const out=Math.round(off*100),on=Math.round(land*100),centred=Math.round(first.start*100);
   const mid=Math.round((out+on)/2),sit=p.base==='sit';
   assert.strictEqual(c.code,sequenceCode(opts));
   assert.strictEqual(launch,sit?opts.foot:opposite(opts.foot));
   assert.strictEqual(c.start.state.join(),[s,1,1].join());
   assert.strictEqual(c.end.state.join(),[-s,-1,1].join());
   assert.strictEqual(c.hits.map(v=>v[1]).join(''),launch+opts.foot);
   assert(c.phases.every(([t],i)=>i===0?t===0:t>c.phases[i-1][0]&&100*t<c.n),key);
   assert.strictEqual(c.changes.filter(x=>x.transfer).length,key.split('/').length-1);
   const height=(i,name)=>d[i*stride+boneIndex(name)*10+2];
   const mass=(i,x)=>{
     const v=k=>d[i*stride+boneIndex(k)*10+x];
     let sum=.18*v('Bassin')+.32*v('Buste')+.08*v('Tête');
     for(const side of ['.G','.D'])sum+=.055*v('Cuisse'+side)+.08*v('Jambe'+side)+.025*v('Patin'+side)
            +.015*v('Bras'+side)+.022*v('Avant-bras'+side)+.013*v('Main'+side);
     return sum;
   };
   const angle=i=>{
     const u=i*stride+3;
     return Math.atan2(2*(d[u+3]*d[u+2]+d[u]*d[u+1]),1-2*(d[u+1]**2+d[u+2]**2));
   };
   for(let i=0;i<c.n;i++){
     const l=b[i*6+2],r=b[i*6+5];
     const feet=(l<.0007?'G':'')+(r<.0007?'D':'');
     assert(Math.min(l,r)>-.001,key+' glace '+i);
     assert.strictEqual(!feet,i>out&&i<on,key+' vol '+i);
     if(i<=out)assert.strictEqual(feet,launch);
     if(i>=on&&i<=centred)assert.strictEqual(feet,opts.foot);
     if(i>out&&i<on)for(const axis of [0,1,2]){
       const t=(i-out)/(on-out),g=axis===2?9.81:0;
       const goal=(1-t)*mass(out,axis)+t*mass(on,axis)+.5*g*(land-off)**2*t*(1-t);
       assert(Math.abs(mass(i,axis)-goal)<.00001,key+' trajectoire '+i);
     }
     if(i>120&&i<=Math.round(last.end*100)){
       const speed=s*principal(angle(i)-angle(i-1))/rad;
       assert(speed>0&&speed<10,key+' rotation '+i+' '+speed);
     }
     if(i>0)for(let k=0;k<stride;k+=10){
       const u=i*stride+k,v=u-stride;
       const delta=Math.hypot(d[u]-d[v],d[u+1]-d[v+1],d[u+2]-d[v+2]);
       const dot=d[u+3]*d[v+3]+d[u+4]*d[v+4]+d[u+5]*d[v+5]+d[u+6]*d[v+6];
       assert(delta<.162&&Math.abs(dot)>Math.cos(8*rad),key+' rupture '+i+' '+k+' '+delta);
     }
   }
   const clear=Math.min(b[mid*6+2],b[mid*6+5]);
   assert(clear>.50,key+' hauteur');
   apex[p.base]=clear.toFixed(3);
   if(sit)assert(height(mid,'Jambe.'+launch)>height(mid,'Cuisse.'+launch));
   else assert(height(on,'Jambe.'+launch)>height(on,'Cuisse.'+launch));
   c.holds.forEach((h,j)=>{
     let angle=0;
     const a=Math.round(100*h.start),z=Math.round(100*h.end),right=h.foot==='D';
     assert.strictEqual(h.foot,bearing(opts.foot,opts.positions[j]));
     for(let i=a;i<=z;i++){
       const k=i*6+(right?3:0);
       assert(Math.abs(Math.hypot(b[k],b[k+1])-.041)<.001);
       assert(b[k+2]<.0007&&b[i*6+(right?2:5)]>.025);
       if(h.base==='sit')assert(height(i,'Jambe.'+h.foot)>=height(i,'Cuisse.'+h.foot));
       if(h.base==='camel')assert(height(i,'Jambe.'+opposite(h.foot))>height(i,'Cuisse.'+opposite(h.foot))+.10);
       if(i>a)angle+=s*principal(skateAngle(c,i,right)-skateAngle(c,i-1,right));
     }
     assert(Math.abs(angle/(2*pi)-h.turns)<.0002,key+' tours');
   });
   if(c.holds.length>1)combined++;else runs++;
 }
 for(const foot of ['G','D'])for(const base of ['sit','camel']){
    for(let turns=1;turns<=8;turns++)for(const speed of spinConfig.speeds)test(spinKey({foot,base,entry:'fly',speed,turns}));
    for(const next of ['sit','upright','camel'])for(const back of [false,true]){
      if(next===base&&!back)continue;
      for(const speed of spinConfig.speeds){
        test(positionKey({foot,entry:'fly',positions:[{base,turns:2,speed},{base:next,turns:3,speed:80,back}]}));
      }
    }
    test(positionKey({foot,entry:'fly',positions:[{base,turns:2,speed:120},
      {base:'upright',turns:2,speed:80,back:true},{base:'sit',turns:1,speed:100}]}));
 }
 const two=['sit:G:6:100:fly','camel:D:6:100:fly'];
 const twelve='CCoSp:G:front:camel-3-100,sit-3-100/sit-3-100,upright-3-100';
 for(const blocks of [two,[two[1],twelve],[[...two,'triple','toe']],[['triple','toe','FCCoSp:D:fly:camel-3-100,sit-3-100/upright-3-100','arab']]]){
   const run=construct(blocks);check(run);
   if(blocks===two)assert.strictEqual(run.duration,21.94);
   assert(run.frames.every(f=>f.cam.every(Number.isFinite)&&f.sit+f.wide<=1.00001));
 }
 prepareSpins(['sit']);
 console.log('OK',runs,'entrées sautées isolées,',combined,'combinées. Lame la plus basse à mi-vol (m)',apex);
}
