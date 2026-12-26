// End-to-end numerical check of the actual offline player's path data.
const fs=require('fs'),path=require('path'),vm=require('vm'),zlib=require('zlib'),assert=require('assert');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const lib=JSON.parse(read('generated/common/library.json'));
const info=JSON.parse(read('generated/common/rig.json'));
const source=k=>read('src/web/'+k+'.js');
const assets={};
for(const name of new Set([...Object.values(lib.moves),...Object.values(lib.bridges),...Object.values(lib.transfers),...Object.values(lib.leads),...Object.values(lib.changes),...Object.values(lib.footwork),...Object.values(lib.flights),...Object.values(lib.styles),...Object.values(lib.steps),...Object.values(lib.glides)])){
 const group=name.startsWith('figure-')?'figures':name.startsWith('bridge-')?'bridges':'common';
 assets[name]=JSON.parse(read('generated/'+group+'/'+name+'.json'));
}
const decode=async asset=>{
 const arr=zlib.gunzipSync(Buffer.from(asset.data,'base64'));
 return arr.buffer.slice(arr.byteOffset,arr.byteOffset+arr.byteLength);
};
const pre=source('startup'),config=source('interface');
// Reuse the browser's clip reader, combination builder and path planner without WebGL.
const code=[pre.slice(pre.indexOf('const boneIndex=')),source('path'),source('placement'),source('spins'),source('footwork'),source('variations'),source('flying'),source('choreo'),source('positions'),source('steps'),source('aerials'),source('glides'),source('chSequence'),source('course'),source('combos'),read('tests/reglages.cjs'),read('tests/positions.cjs'),read('tests/transfert.cjs'),read('tests/envol.cjs'),read('tests/cambree.cjs'),read('tests/extensions.cjs'),read('tests/pas.cjs'),read('tests/croises.cjs'),read('tests/suite.cjs'),read('tests/glisses.cjs'),read('tests/basses.cjs'),read('tests/spirales.cjs'),read('tests/aeriens.cjs'),read('tests/chsq.cjs'),read('tests/placement.cjs'),config.slice(0,config.indexOf('const icon='))].join('\n');
// « node enchainements.cjs 2/8 » lance la deuxième partie sur huit. Sans argument, tout est lancé.
const [part,parts]=(process.argv[2]||'1/1').split('/').map(Number);
assert(part>=1&&part<=parts);
const test=()=>{
 const mine=i=>i%parts===part-1;
 function check(plan){
   for(let i=1;i<plan.parts.length;i++){
    const prev=plan.parts[i-1],next=plan.parts[i];
    assert.strictEqual(String(prev.c.end.state),String(next.c.start.state));
    for(let j=0;j<info.names.length;j++){
     function joint(seg,id){
        const {curve,align,c}=seg,t=curve.poses[id],offset=c.offset+stride*id+j*10,clip=c.poseData||buffers;
        const [x,y]=point(align,...point(t,clip[offset],clip[offset+1]));
        const q=clip.slice(offset+3,offset+7),yaw=.5*(align[2]+t[2]),s=Math.sin(yaw),r=Math.cos(yaw);
        return [x,y,clip[offset+2],q[0]*r-q[1]*s,q[1]*r+q[0]*s,q[2]*r+q[3]*s,q[3]*r-q[2]*s]
     }
     const a=joint(prev,prev.c.n-1),b=joint(next,0);
     const err=Math.hypot(...a.slice(0,3).map((u,v)=>u-b[v]));
     const ang=Math.min(...[-1,1].map(s=>Math.hypot(...a.slice(3).map((u,v)=>u-s*b[v+3]))));
     peak=Math.max(peak,err);maxAngle=Math.max(maxAngle,ang);
     assert(err<.00011&&ang<.002,[prev.key,next.key,info.names[j],err,ang].join(' / '));
    }
   }
 }
 const buffers=clip;
 let peak=0,maxAngle=0,n=0,counts={};
 let keys=Object.keys(library.moves);
 [checkPlacement,checkChSq,checkAerials,checkSpirals,checkLow,checkGlides,checkCourse,checkCroises,checkSteps,checkExtensions,checkStyles,checkFlights,checkTransfers,checkPositions,checkSpins].forEach((run,i)=>{if(mine(i))run(check)});
 for(const base of ['sit','upright','camel'])for(const foot of ['G','D'])for(const entry of ['front','back']){
   keys.push(spinKey({base,foot,entry,turns:2,speed:80}));
 }
 for(const base of ['sit','camel'])for(const foot of ['G','D'])keys.push(spinKey({base,foot,entry:'fly',turns:6,speed:100}));
 for(const [i,a] of keys.entries())if(mine(i))for(const b of keys){
  for(const grouped of [false,true]){
   const sequence=expand(grouped?[[a,b]]:[a,b]);
   const conn=sequence.connections[0],link=info.clips[conn];
   if(!grouped)assert(!conn.startsWith('@'));
   if(grouped)counts[link.kind]=(counts[link.kind]||0)+1;
   check(layout(sequence.ids,sequence.connections));n++;
  }
 }
 for(const [i,a] of Object.keys(library.jumps).entries())if(mine(i))for(const b of ['Eu','2T','1Lo','3S','2A','3F'])for(const c of ['2A','3S','3F','toe','Eu','3Lo']){
   const seq=expand([[a,b,c]]);
   check(layout(seq.ids,seq.connections));
 }
 // La caméra ne doit jamais avancer ni reculer d'un coup, surtout là où deux sauts se raccordent.
 const sauts=Object.keys(library.jumps);
 for(const [i,a] of sauts.entries())if(mine(i))for(const suite of [...sauts.map(b=>[[a,b]]),[a,'2A'],[[a,'Eu','3S'],'sit']]){
  const F=construct(suite).frames;
  for(let n=1;n<F.length;n++)for(const k of ['air','sit','wide','horizontal'])
   assert(Math.abs(F[n][k]-F[n-1][k])<.04,['caméra',JSON.stringify(suite),k,n].join(' '));
 }
 for(const triplet of [['3F','Eu','3S'],['4Lz','4T','3Lo'],['triple','Eu','3A'],['3Lo','3A','2T']]){
   const r=construct([triplet]);assert(r.frames.every(f=>f.cam.every(Number.isFinite)));
   assert(r.parts.every(seg=>seg.index===0));
   assert.strictEqual(r.parts.length,5);
   check(r);
 }
 // Une figure isolée et la même figure dans une case mixte doivent
 // conserver tous leurs échantillons, sans découpe de réception de saut.
 for(const spin of ['upright','camel']){
  for(const blocks of [[spin],['tw',spin,'sit'],[['3F','Eu','3S',spin,'2A']]]){
   const run=construct(blocks);
   const seg=run.parts.find(p=>p.key===spin);
   assert(seg && seg.c.n===info.clips[spin].n);
   const first=Math.round((seg.start+seg.c.hold.start)*100);
   const last=Math.round((seg.start+seg.c.hold.end)*100);
   const [cx,cy]=run.frames[first].tr;
   for(const f of run.frames.slice(first,last+1)){
     assert.strictEqual(f.support,1);
     assert(Math.hypot(f.contacts[0][0]-cx,f.contacts[0][1]-cy)<.045);
   }
   check(run);
  }
 }
 console.log('Partie',part+'/'+parts,'·',n,'cases de deux figures, erreur de position maximale',peak,'angle (rad)',4*Math.asin(maxAngle/2));console.log(counts)
};
vm.runInNewContext('(async()=>{'+code+'\n('+test.toString()+')();})()',{assert,console,part,parts,assets,info,library:lib,decode}).catch(e=>{console.error(e);process.exitCode=1});
