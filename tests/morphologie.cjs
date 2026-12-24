// Corps : relecture des réglages, maillage, puis toutes les figures sur des gabarits extrêmes, sans navigateur.
// « node morphologie.cjs 2/3 » lance la deuxième partie sur trois. Sans argument, tout est lancé.
const fs=require('fs'),path=require('path'),vm=require('vm'),zlib=require('zlib'),assert=require('assert');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),source=k=>read('src/web/'+k+'.js');
const [part,parts]=(process.argv[2]||'1/1').split('/').map(Number);
const lib=JSON.parse(read('generated/common/library.json')),info=JSON.parse(read('generated/common/rig.json')),assets={};
for(const name of new Set(Object.values(lib).flatMap(o=>o&&typeof o==='object'&&!Array.isArray(o)?Object.values(o):[]).filter(n=>typeof n==='string'))){
 const group=name.startsWith('figure-')?'figures':name.startsWith('bridge-')?'bridges':'common',f='generated/'+group+'/'+name+'.json';if(fs.existsSync(path.join(root,f)))assets[name]=JSON.parse(read(f));
}
assets.corps=JSON.parse(read('vendor/makehuman/corps.json'));
const decode=async a=>{const b=zlib.gunzipSync(Buffer.from(a.data,'base64'));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
const pre=source('startup'),code=[source('interface').split('\n').filter(l=>/^(const|function) (clamp|fade)\b/.test(l)).join('\n'),pre.slice(pre.indexOf('const boneIndex=')),...['path','placement','spins','footwork','variations','flying','choreo','positions','steps','aerials','glides','chSequence','course','combos','morphologie','corpsReel'].map(source)].join('\n');
const maillages=['lagon','grenat'].map(n=>{const d=JSON.parse(read('generated/models/model-'+n+'.json')),b=zlib.gunzipSync(Buffer.from(d.data,'base64')),buf=b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);return {nom:n,array:new Float32Array(buf,0,d.lengths[0]),index:new Uint32Array(buf,4*d.lengths[0],d.lengths[1]),zones:d.zones}});
const test=async()=>{
 const pire={},note=(k,v,ou)=>{if(!(v<=(pire[k]?.[0]??-1e9)))pire[k]=[v,ou]};
 const GABARITS={petit:{hauteur:125,corpulence:-1,jambes:-1,epaules:-1},petitRond:{hauteur:125,corpulence:1,jambes:-1,ventre:1,poitrine:1},grand:{hauteur:200,corpulence:-1,jambes:1,epaules:1},grandRond:{hauteur:200,corpulence:1,muscles:1,jambes:1,ventre:1,poitrine:1,epaules:1,hanches:1,bras:1,cuisses:1,taille:1,fessier:1},jambesCourtes:{jambes:-1,corpulence:.6},jambesLongues:{jambes:1},bassinLarge:{structure:-1,corpulence:1,hanches:1,poitrine:1},epaulesLarges:{structure:1,muscles:1,epaules:1,corpulence:.8},ado:{hauteur:140,ado:1}};
 // « GALERIE=1 » : les seize morphologies de l'éditeur au lieu des gabarits extrêmes.
 // « HASARD=20 » : vingt corps aux curseurs tirés au hasard, toujours les mêmes d'une fois à l'autre.
 let graine=7;const tirer=()=>(graine=graine*16807%2147483647)/2147483647,HASARD=Object.fromEntries(Array.from({length:+process.env.HASARD||0},(_,i)=>['hasard'+i,lireCorps(Object.fromEntries([['hauteur',125+75*tirer()],...REGLAGES_CORPS.map(k=>[k,2*tirer()-1])]))]));
 const ESSAYES=process.env.HASARD?HASARD:process.env.GALERIE?Object.fromEntries(SILHOUETTES.map(s=>[s.id,s.corps])):GABARITS;
 if(part===1){
  // Lecture : bornes, valeurs inconnues, aller-retour.
  for(const o of [null,3,[],{},{hauteur:166},{corpulence:0},{inconnu:1},{corpulence:'x'}])assert.strictEqual(lireCorps(o),null);
  assert.strictEqual(JSON.stringify(lireCorps({hauteur:900,corpulence:9,bras:-.333})),JSON.stringify({hauteur:200,corpulence:1,bras:-.33}));
  for(const s of SILHOUETTES){const l=lireCorps(s.corps)||{};assert.strictEqual(Object.keys(l).length,Object.keys(s.corps).length);for(const k in l)assert.strictEqual(l[k],s.corps[k],s.id+k)};
  assert.strictEqual(new Set(REGLAGES_CORPS).size,REGLAGES_CORPS.length);
  // Hauteur réelle : pieds au sommet du crâne.
  for(const h of [125,166,200])for(const j of [-1,1]){const g=gabaritDe({hauteur:h,jambes:j});assert(Math.abs(g.k*(.862*g.jambes+.612)+.186*g.tete-h/100)<1e-9)}
  // Maillage : nombres finis, normales unitaires, peu de triangles retournés, mains, tête et patins intacts.
  const essais=[...SILHOUETTES.map(s=>[s.id,s.corps]),...REGLAGES_CORPS.flatMap(k=>[-1,1].map(v=>[k+v,{[k]:v}])),...Object.entries({...GABARITS,...HASARD})];
  // Seuls les patins et la tête du modèle d'origine sont encore affichés.
  for(const m of maillages){const {classe}=trierModele(m);for(const [nom,corps] of essais){
   const r=modelerCorps(m.array,m.array.slice(),corps);let retournes=0,total=0;
   for(let i=0;i<r.length;i+=15){assert(Number.isFinite(r[i]+r[i+1]+r[i+2]),nom);assert(Math.abs(Math.hypot(r[i+3],r[i+4],r[i+5])-1)<.01,nom+' normale');if([6,8,13,15,16].includes(r[i+12])&&r[i+14]===1)for(let k=0;k<15;k++)assert(r[i+k]===m.array[i+k])}
   const N=(a,t)=>{const [p,q,s]=[0,1,2].map(k=>15*m.index[t+k]),u=[0,1,2].map(k=>a[q+k]-a[p+k]),v=[0,1,2].map(k=>a[s+k]-a[p+k]);return [u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]};
   for(let t=0;t<m.index.length;t+=9){if(classe[m.index[t]])continue;const a=N(m.array,t),b=N(r,t);total++;if(a[0]*b[0]+a[1]*b[1]+a[2]*b[2]<0)retournes++}
   note('triangles retournés %',100*retournes/total,m.nom+' '+nom);
  }}
 }
 if(part===1){
  // Corps réaliste : surface sans repli sur chaque réglage, os répartis, tenues reportées sans perte.
  const c=await lireCorpsReel(assets.corps),neutre=formeReelle(c,null),I=c.tris;
  for(let v=0;v<c.total;v++){let w=0;for(let e=0;e<4;e++)w+=c.poids4[4*v+e];assert(Math.abs(w-1)<1e-5)}
  const tenues=maillages.map(m=>[m,reporterTenue(c,m)]);
  for(const [m,t] of tenues){const n=[0,0,0,0,0];for(const k of t.tri.classe)n[k]++;assert(n[1]>9000&&n[2]>1000,m.nom+' classes '+n);note('broderies perdues %',100*t.o.perdus/(n[3]+n[4]),m.nom)}
  assert.strictEqual(SILHOUETTES.length,16);
  for(const [nom,corps] of [...SILHOUETTES.map(s=>[s.id,s.corps]),...REGLAGES_CORPS.flatMap(k=>[-1,1].map(v=>[k+v,{[k]:v}])),...Object.entries({...GABARITS,...HASARD})]){
   const f=formeReelle(c,corps);let replis=0;
   for(let t=0;t<I.length;t+=3){const [a,b,d]=[I[t],I[t+1],I[t+2]].map(i=>3*i),P=f.position,u=[0,1,2].map(e=>P[b+e]-P[a+e]),v=[0,1,2].map(e=>P[d+e]-P[a+e]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],N=neutre.normale;if(n[0]*N[a]+n[1]*N[a+1]+n[2]*N[a+2]<0&&Math.hypot(...n)>1e-9)replis++}
   note('corps réaliste retourné %',300*replis/I.length,nom);for(const x of f.position)if(!Number.isFinite(x))throw Error('Corps invalide '+nom);
   for(const [m,t] of tenues){const p=new Float32Array(3*t.o.m),q=p.slice();t.o.placer(f,p,q);for(const x of p)if(!(Math.abs(x)<1.2))throw Error('Broderie invalide '+m.nom+' '+nom)}
  }
 }
 // Torsion : l'épaule ne tourne jamais sur elle-même, et aucun os voisin ne passe par le long chemin.
 if(part===parts)for(const id of Object.keys(library.moves)){let F;try{F=construct([id]).frames}catch{continue}
  for(let i=0;i<F.length;i+=3){const d=F[i].seg.c.poseData||clip,os=Array.from({length:17},(_,j)=>{const o=F[i].k+10*j;return {q:[...d.slice(o+3,o+7)],t:[0,0,0],s:[1,1,1]}}),r=osDuCorps(os,assets.corps.anatomie,[1,1]),libre=osDuCorps(os,assets.corps.anatomie),dot=(a,b)=>a.reduce((t,v,e)=>t+v*b[e],0),ou=id+' '+i;
   OS.cotes.forEach((c,n)=>{
    for(const j of [c.bras,c.avant,c.main,c.cuisse]){const u=qVec(os[j].q,BAS),v=qVec(r[j].q,BAS);note('axe du membre',Math.hypot(...u.map((x,e)=>x-v[e])),ou)}
    // Main libre : jamais de vrille ni de poignet cassé.
    note('vrille de l’avant-bras °',2*Math.acos(Math.min(1,Math.abs(dot(libre[c.avant].q,libre[17+n].q))))*180/Math.PI,ou);note('poignet plié °',Math.acos(Math.max(-1,Math.min(1,qVec(libre[c.avant].q,BAS).reduce((t,v,e)=>t+v*qVec(libre[c.main].q,BAS)[e],0))))*180/Math.PI,ou);
    // L'avant-bras et la main gardent leur orientation d'origine.
    const h=qMul(r[c.main].q,qAxe(c.s*assets.corps.anatomie.poignet));note('main tournée',1-Math.abs(dot(h,os[c.main].q)),ou);
    const S=qMul(qInv(r[1].q),r[c.bras].q),A=[c.s*assets.corps.anatomie.bras[0],assets.corps.anatomie.bras[1],assets.corps.anatomie.bras[2]],t=qMul(qInv(qMul(qCourt(A,qVec(S,BAS)),qCourt(BAS,A))),S);note('torsion à l’épaule',Math.hypot(t[0],t[1],t[2]),ou);
    for(const [a,b] of [[c.bras,19+n],[19+n,c.avant],[17+n,c.main],[21+n,c.cuisse],[c.cuisse,c.jambe],[0,1]])note('os voisins opposés',-dot(r[a].q,r[b].q),ou);
   })}}
 // En lecture : aucun os réparti ne tourne plus vite que les os d'origine qui l'entourent.
 const angle=(a,b)=>2*Math.acos(Math.min(1,Math.abs(a.reduce((t,v,e)=>t+v*b[e],0))))*180/Math.PI;
 Object.keys(library.moves).forEach((id,rang)=>{if(rang%parts!==part-1)return;let F;try{F=construct([id]).frames}catch{return}let av=null;
  for(let i=0;i<F.length;i++){const d=F[i].seg.c.poseData||clip,os=Array.from({length:17},(_,j)=>{const o=F[i].k+10*j;return {q:[...d.slice(o+3,o+7)],t:[0,0,0],s:[1,1,1]}}),r=osDuCorps(os,assets.corps.anatomie);
   if(av)OS.cotes.forEach((c,n)=>{const v=j=>angle(os[j].q,av.os[j].q),libre=Math.max(v(1),v(c.bras),v(c.avant),v(c.main)),jambe=Math.max(v(0),v(c.cuisse),v(c.jambe));
    for(const j of [c.bras,19+n,c.avant,17+n])note('os du bras en trop °/image',angle(r[j].q,av.r[j].q)-libre,id+' '+i+' os '+j);note('os de la cuisse en trop °/image',Math.max(angle(r[21+n].q,av.r[21+n].q),angle(r[c.cuisse].q,av.r[c.cuisse].q))-jambe,id+' '+i)});
   av={os,r}}});
 const run1=(ids,nom)=>{
  const run=construct(ids),F=run.frames,A=appuisParcours(F),n=F.length,P0=new Float64Array(170),P=new Float64Array(170);
  for(const [cle,corps] of Object.entries(ESSAYES)){
   const g=gabaritDe(corps),{k}=g;let av=null,av0=null,vit=null,vit0=null;
   for(let i=0;i<n;i+=1){
    const f=F[i],d=f.seg.c.poseData||clip,c=Math.cos(f.tr[2]/2),s=Math.sin(f.tr[2]/2);
    for(let j=0;j<17;j++){const o=f.k+10*j,[x,y]=point(f.tr,d[o],d[o+1]);P0.set([x,y,d[o+2],c*d[o+3]-s*d[o+4],c*d[o+4]+s*d[o+3],c*d[o+5]+s*d[o+6],c*d[o+6]-s*d[o+5],d[o+7],d[o+8],d[o+9]],10*j)}
    P.set(P0);adapterPose(P,A[i],g);const ou=[nom,cle,i,f.seg.key].join(' ');
    for(let e=0;e<170;e++)if(!Number.isFinite(P[e]))throw Error('Pose invalide '+ou);
    const D=(Q,a,b)=>Math.hypot(Q[10*a]-Q[10*b],Q[10*a+1]-Q[10*b+1],Q[10*a+2]-Q[10*b+2]);
    for(const c of OS.cotes){
     note('longueur des os mm',1000*Math.max(Math.abs(D(P,c.cuisse,c.jambe)-k*g.jambes*.438),Math.abs(D(P,c.jambe,c.patin)-k*g.jambes*.424),Math.abs(D(P,c.bras,c.avant)-k*.288),Math.abs(D(P,c.avant,c.main)-k*.25)),ou);
     const n=c.s>0?0:1,p=10*c.patin;
     // La lame qui touche la glace la touche toujours, et aucune ne passe dessous.
     if(f.contacts[n])note('hauteur de la lame mm',1000*Math.abs(P[p+2]-k*P0[p+2]),ou);
     else note('lame sous la glace mm',1000*Math.max(0,k*Math.min(.146,P0[p+2])-P[p+2]),ou);
     if(f.contacts[n]&&A[i][3+n]>.999){
      const T=[A[i][0]+k*(P0[p]-A[i][0]),A[i][1]+k*(P0[p+1]-A[i][1])];note('lame hors de sa trace mm',1000*Math.hypot(P[p]-T[0],P[p+1]-T[1]),ou);
     }
     // Prises.
     for(const m of OS.cotes){const r0=D(P0,m.main,c.patin);if(r0<.15&&r0>0)note('main et patin mm',1000*Math.hypot(...[0,1,2].map(e=>(P[10*m.main+e]-P[p+e])-k*(P0[10*m.main+e]-P0[p+e]))),ou)}
    }
    const r0=D(P0,6,13);if(r0<.10)note('mains jointes mm',1000*(D(P,6,13)/k-r0),ou);
    // Avant-bras et mains hors du tronc.
    const dedans=(Q,forme,ech,pt)=>{let max=0;for(const j of [0,1]){const o=10*j,q=qInverse(Q,o+3,(pt[0]-Q[o])/ech,(pt[1]-Q[o+1])/ech,(pt[2]-Q[o+2])/ech,[0,0,0]),h=q[2]+(j?.227:0);if(j?h<.19||h>.42:h>.19||h<-.02)continue;repere(TRONC,h,PT);const a=[...PT];repere(forme.tronc,h,D3);const w=q[1]-a[2],b=a[1]+(w<0?D3[1]:D3[2]);max=Math.max(max,(1-Math.hypot(q[0]/(a[0]+D3[0]),w/b))*Math.min(a[0]+D3[0],b))}return max};
    if(i%4===0)for(const c of OS.cotes)for(const t of [.35,.7,1]){const m=Q=>[0,1,2].map(e=>Q[10*c.avant+e]+t*(Q[10*c.main+e]-Q[10*c.avant+e])),v=1000*(dedans(P,g.forme,k,m(P))-dedans(P0,NEUTRE,1,m(P0)));note("bras dans le corps mm",v,ou);note("bras dans le corps, figure d’origine mm",1000*dedans(P0,NEUTRE,1,m(P0)),ou);note("bras dans le corps sans écart mm",1000*dedans(P0,g.forme,1,m(P0)),ou)}
    // Fluidité : aucune articulation ne saute par rapport à la figure d'origine.
    const p=[];for(let j=0;j<16;j++)for(let e=0;e<3;e++)p.push([P[10*j+e]/k,P0[10*j+e]]);
    if(av){const v=p.map((x,q)=>[x[0]-av[q][0],x[1]-av[q][1]]);if(vit)for(let q=0;q<v.length;q++)note('à-coup mm/image²',1000*(Math.abs(v[q][0]-vit[q][0])-Math.abs(v[q][1]-vit[q][1])),ou+' '+info.names[Math.floor(q/3)]);vit=v}av=p;images++;
   }
   // Glissement ajouté au pied porteur, en part de sa course.
   for(let i=5;i<n;i++)for(const q of [0,1]){const a=F[i-5].contacts[q],b=F[i].contacts[q];if(!a||!b)continue;let ok=true;for(let e=i-5;e<=i;e++)if(!F[e].contacts[q])ok=false;if(!ok)continue;
    const T=(i,c)=>[A[i][0]+k*(c[0]-A[i][0]),A[i][1]+k*(c[1]-A[i][1])],u=T(i-5,a),v=T(i,b);const du=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...du),e=[v[0]-u[0]-du[0],v[1]-u[1]-du[1]],lieu=[nom,cle,i,F[i].seg.key,'vitesse',(l/.05).toFixed(2),'glace',F[i].contacts.map(c=>c?1:0).join('')].join(' ');
    if(l>.03)note('dérapage latéral ajouté cm/s',100*Math.abs(e[0]*du[1]-e[1]*du[0])/l/.05,lieu);else note('pied planté qui bouge cm/s',100*Math.hypot(...e)/.05,lieu)}
  }
 };
 let images=0;const NEUTRE=formeCorps({corpulence:-.0});for(const l of NEUTRE.tronc)for(let e=1;e<4;e++)l[e]=0;
 const keys=Object.keys(library.moves);
 const listes=[...keys.map(k=>[k]),...(library.demo?[library.demo]:[]),...['sit','camel','upright'].map(b=>[spinKey({base:b,foot:'D',entry:'back',turns:3,speed:80})])];
 for(const base of ['eagle','bauer','lunge','slide','hydro','arab'])for(const entry of ['LFO','RFO','LBO','RBI'])for(const seconds of [2]){let id;try{id=glideKey({base,entry,seconds});if(glideOptions(id)&&info.clips[id]||glideOptions(id))listes.push([id])}catch{}}
 listes.forEach((l,i)=>{if(i%parts!==part-1)return;try{run1(l,l.join('+'))}catch(e){if(/Pose invalide/.test(e.message))throw e;echecs.push(l.join()+' '+e.message)}});
 // Limites : au-delà, une figure se dégrade sur un des gabarits.
 const LIMITES={'vrille de l’avant-bras °':80,'poignet plié °':52,'os du bras en trop °/image':10,'os de la cuisse en trop °/image':2,'axe du membre':1e-3,'main tournée':1e-3,'torsion à l’épaule':1e-3,'os voisins opposés':0,'corps réaliste retourné %':1,'broderies perdues %':5,'triangles retournés %':.1,'longueur des os mm':1,'hauteur de la lame mm':1,'lame sous la glace mm':1,'lame hors de sa trace mm':1,'main et patin mm':1,'mains jointes mm':12,'bras dans le corps mm':12,'à-coup mm/image²':35,'pied planté qui bouge cm/s':65,'dérapage latéral ajouté cm/s':80};
 if(process.env.DETAIL)for(const [k,[v,ou]] of Object.entries(pire))console.log(k.padEnd(28),v.toFixed(2).padStart(9),' ',ou);
 assert.strictEqual(echecs.length,0,echecs.join(' | '));assert(images>1000);
 for(const [k,[v,ou]] of Object.entries(pire))if(k in LIMITES)assert(v<=LIMITES[k],k+' : '+v.toFixed(2)+' pour '+LIMITES[k]+' au plus, '+ou);
 console.log('OK corps : '+images+' poses de figures sur '+Object.keys(ESSAYES).length+(process.env.HASARD?' corps au hasard,':process.env.GALERIE?' morphologies,':' gabarits extrêmes,')+' partie '+part+'/'+parts);
};
const echecs=[];
vm.runInNewContext('(async()=>{'+code+'\n('+test.toString()+')();})()',{atob,Blob,Response,DecompressionStream,Uint8Array,Uint16Array,Uint32Array,Int16Array,Int32Array,Float32Array,Float64Array,assert,console,process,part,parts,assets,info,library:lib,decode,maillages,echecs}).catch(e=>{console.error(e);process.exitCode=1});
