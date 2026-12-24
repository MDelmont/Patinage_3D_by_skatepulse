// Placement des entrées, rigidité des cases et continuité os par os.
function checkPlacement(check){
 let n=0,error=0,poses=0;
 const decks=[library.demo,['eagle','split','sit'],[['triple','toe'],'sit',makeChSq(chPreset)],
   ['arab',['3F','Eu','3S'],'camel'],['lutz','sit','tw','split'],[makeStSq(routePreset),'eagle','bauer'],['butterfly']];
 for(const deck of decks){
   const original=construct(deck),ref=original.route.base;
   assert(ref.gap>.65);
   for(const [i,s] of ref.cells.entries()){
     const start=routeEntry(ref,i);
     assert(validPlacement(start,deck.length));
     const again=anchoredRoute(ref,start);
     for(const [j,seg] of ref.parts.entries()){
       const dest=again.parts[j];
       assert(Math.abs(principal(dest.heading-seg.heading))<1e-8);
       assert(Math.hypot(dest.align[0]-seg.align[0]+ref.cx,dest.align[1]-seg.align[1]+ref.cy)<1e-7);
     }
     for(const [dx,dy,degrees] of [[.5,-.35,0],[0,0,4],[-1,1,-7],[1,1,7],[-2,1.8,12]]){
       const p=routeEntry(ref,i);
       p.x+=dx;p.y+=dy;p.angle=principal((p.angle+degrees)*rad)/rad;
       followEntry(ref,ref,p);
       const plan=construct(deck,JSON.parse(JSON.stringify(p)));
       if(!plan.route.placement){assert(anchoredRoute(ref,p).gap<.65);continue}
       const out=routeEntry(plan.route.shape,i);
       assert(Math.hypot(out.x-p.x,out.y-p.y)<1e-7&&Math.abs(principal((out.angle-p.angle)*rad))<1e-7);
       assert.strictEqual(original.duration,plan.duration);
       for(const [j,seg] of plan.parts.entries()){
         const pre=original.parts[j];
         if(seg.index%2){
           assert(Math.abs(seg.steer/rad)<=steeringLimit(seg)+1e-8);
           continue;
         }
         assert.strictEqual(pre.curve,seg.curve);
         const a=original.cells[seg.step],b=plan.cells[seg.step],turn=b.heading-a.heading;
         const tr=matrix(b.align[0],b.align[1],turn,a.align.slice(0,2));
         assert(Math.abs(principal(pre.heading+turn-seg.heading))<1e-8);
         for(let u=0;u<seg.line.length;u++){
           const xy=point(tr,pre.line[u][0]+ref.cx,pre.line[u][1]+ref.cy);
           error=Math.max(error,Math.hypot(xy[0]-seg.line[u][0],xy[1]-seg.line[u][1]));
           poses++;
         }
       }
       check(plan);n++;
     }
   }
   const bad={...routeEntry(ref,0),x:200};
   assert(!construct(deck,bad).route.placement);
   for(const extra of [{angle:181},{anchor:-1},{bends:[76]},{y:Infinity},{x:'2'}])assert(!validPlacement({...bad,...extra},deck.length));
 }
 assert(error<1e-7&&n>40);
 console.log('OK',n,'placements,',poses,'points contrôlés, erreur rigide maximale (m)',error);
}
