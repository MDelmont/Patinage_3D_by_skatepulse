// Tissus portés (jupe du modèle et toutes les pièces amples de l'atelier) : dans de vraies figures et sur des corps très différents, le tissu reste hors du corps, garde sa longueur et se rejoue à l'identique.
// « node tissu.cjs 2/3 » lance la deuxième partie sur trois. « DETAIL=1 » montre chaque figure. « REGLAGES={"pli":.1} » essaie d'autres valeurs. « PIECE=large » ne garde qu'une pièce.
const fs=require('fs'),path=require('path');
let t=fs.readFileSync(path.join(__dirname,'morphologie.cjs'),'utf8');t=t.slice(0,t.indexOf('const test=async')).replace("'corpsReel'].map(source)","'corpsReel','physique','tissu','tenue'].map(source)");
const test=async()=>{
 Object.assign(TISSU,REGLAGES);
 const c=await lireCorpsReel(assets.corps),pivots=PARENT_OS.map(j=>info.rest[j]);
 const CORPS={neutre:null,petitRond:{hauteur:125,corpulence:1,jambes:-1,ventre:1,poitrine:1},grand:{hauteur:200,corpulence:-1,jambes:1,epaules:1},grandRond:{hauteur:200,corpulence:1,muscles:1,jambes:1,ventre:1,hanches:1,cuisses:1,taille:1,fessier:1},ado:{hauteur:150,ado:1,corpulence:-.5}};
 const FIGURES=['lutz','2A','upright','sit','camel','layback','biellmann','yspiral','eagle','hydro','russian','split','chasse','tw'];
 // La jupe du modèle passe partout ; chaque pièce de l'atelier passe dans toutes les figures, en changeant de corps à chaque fois. DECALE=1 à 4 donne les autres corps.
 const noms=Object.keys(CORPS),PIECES=[{nom:'jupe du modèle',coudre:c=>coudreJupe(JUPES.petales,c),membres:[0,1,2]}];
 for(const [k] of PARTIES_TENUE)for(const f of FORMES_TENUE[k])if(f.ample&&f.id!=='petales'){const q=tissusTenue(lireTenue({pieces:{[k]:{forme:f.id}}})).find(q=>q.k===RANGS_TENUE[k]);PIECES.push({nom:f.id,coudre:q.coudre,membres:k==='manches'?f.id==='volant'?[0,3]:[3]:k==='bas'?[1]:f.bande?f.bande.partie==='bas'?[1]:[3]:f.id==='frangesbuste'?[0]:k==='voile'&&f.id!=='traine'?[0,1,2,3,4]:[0,1,2]})}
 const cas=PIECES.flatMap((p,q)=>q?FIGURES.map((id,i)=>[noms[(i+q+(+process.env.DECALE||0))%noms.length],id,p]):noms.flatMap(n=>FIGURES.map(id=>[n,id,p]))).filter(([,,p])=>!process.env.PIECE||p.nom===process.env.PIECE).filter((_,i)=>i%parts===part-1),ateliers=new Map();let ms=0,pas=0;const pire={};
 const note=(k,v,ou)=>{if(!(v<=(pire[k]?.[0]??-1e9)))pire[k]=[v,ou]};
 for(const [nom,id,piece] of cas){
  const atelier=ateliers.get(piece.nom)||piece.coudre(c);ateliers.set(piece.nom,atelier);
  const corps=CORPS[nom],f=formeReelle(c,corps),g=gabaritDe(corps),coupe=atelier.couper(f),tissu=atelier.tisser(coupe),F=construct([id]).frames,A=appuisParcours(F),duree=(F.length-1)/100;
  const os=t=>{const x=Math.max(0,Math.min(F.length-1.001,t*100)),i=Math.floor(x),u=x-i,L=[0,1].map(s=>{const fz=F[i+s],d=fz.seg.c.poseData||clip,co=Math.cos(fz.tr[2]/2),si=Math.sin(fz.tr[2]/2),P=new Float64Array(170);
    for(let j=0;j<17;j++){const o=fz.k+10*j,[x,y]=point(fz.tr,d[o],d[o+1]);P.set([x,y,d[o+2],co*d[o+3]-si*d[o+4],co*d[o+4]+si*d[o+3],co*d[o+5]+si*d[o+6],co*d[o+6]-si*d[o+5],d[o+7],d[o+8],d[o+9]],10*j)}return adapterPose(P,A[i+s],g)}),l=[];
   for(let j=0;j<17;j++){const [a,b]=L.map(P=>P.subarray(10*j,10*j+10));let d=0;for(let e=3;e<7;e++)d+=a[e]*b[e];const m=Array.from(a,(v,e)=>v+((e>2&&e<7&&d<0?-1:1)*b[e]-v)*u),n=Math.hypot(m[3],m[4],m[5],m[6]);l.push({t:m.slice(0,3),q:m.slice(3,7).map(v=>v/n),s:m.slice(7)})}
   return osDuCorps(l,assets.corps.anatomie).map((o,j)=>({...o,p:pivots[j]}))};
  // Vraie peau, sans le pas de deux centimètres du calcul : elle dit si le tissu est dedans.
  const qui=[];for(let v=0;v<c.total;v++)if(piece.membres.includes(c.partie[v])&&(piece.membres.length!==3||f.position[3*v+2]>-.70&&f.position[3*v+2]<.45))qui.push(v);const nv=qui.length,pr=(a,k,T)=>T.from(qui.flatMap(v=>[...a.slice(k*v,k*v+k)])),pos=pr(f.position,3,Float32Array),nor=pr(f.normale,3,Float32Array),o4=pr(c.os4,4,Uint8Array),p4=pr(c.poids4,4,Float32Array),P=new Float32Array(3*nv),N=new Float32Array(3*nv);
  let o=os(0);tissu.placer(o);for(let i=0;i<120;i++)tissu.avancer(o);const [a,b,L,K]=tissu.liens;let dedans=0,mes=0,fond=0,etire=0,photo=null,suite=null;
  for(let i=1;i/120<duree;i++){
   o=os(i/120);const t0=performance.now();tissu.avancer(o);ms+=performance.now()-t0;pas++;
   if(i===120)photo=tissu.noter();if(i===180)suite=tissu.X.slice();
   if(i%48)continue;const X=tissu.X;for(const x of X)if(!Number.isFinite(x))throw Error('Tissu invalide '+nom+' '+id);
   peauPosee(o,pos,nor,o4,p4,nv,P,N);mes++;
   for(let k=tissu.S;k<tissu.libre;k++){let m=9,q=0;for(let v=0;v<3*nv;v+=3){const x=X[3*k]-P[v],y=X[3*k+1]-P[v+1],z=X[3*k+2]-P[v+2],d=x*x+y*y+z*z;if(d<m){m=d;q=v}}const d=(X[3*k]-P[q])*N[q]+(X[3*k+1]-P[q+1])*N[q+1]+(X[3*k+2]-P[q+2])*N[q+2];if(d<-.004)dedans+=1/(tissu.libre-tissu.S);fond=Math.max(fond,-d)}
   let e=0,n=0;for(let k=0;k<a.length;k++)if(K[k]===1){const l=Math.hypot(X[3*a[k]]-X[3*b[k]],X[3*a[k]+1]-X[3*b[k]+1],X[3*a[k]+2]-X[3*b[k]+2])/(L[k]*tissu.ech);if(l>1.25)e++;n++}etire+=e/n;
  }
  const ou=piece.nom+' '+nom+' '+id;note(/^(volant|echarpe)$/.test(piece.nom)?'volant ou écharpe dans le corps %':/^(cape|traine|basque)$/.test(piece.nom)?'cape, traîne ou basque dans le corps %':'tissu dans le corps %',100*dedans/mes,ou);note('fils trop tendus %',100*etire/mes,ou);if(DETAIL)console.log(ou.padEnd(36),(100*dedans/mes).toFixed(2).padStart(6),'% dedans',(1000*fond).toFixed(0).padStart(4),'mm',(100*etire/mes).toFixed(2).padStart(6),'% tendus');
  if(suite){tissu.reprendre(photo,os(1));for(let i=121;i<=180;i++)tissu.avancer(os(i/120));let e=0;for(let k=0;k<suite.length;k++)e=Math.max(e,Math.abs(suite[k]-tissu.X[k]));note('écart après un retour en arrière',e,ou)}
 }
 // Le pire est la spirale en Y : la cuisse levée pince le tissu dans le pli de la hanche.
 // L'écharpe, longue et étroite, s'enroule autour d'un corps qui tourne vite : elle a droit à plus.
 // Cape et traîne passent dans le corps quand le buste bascule à l'horizontale (camel), la basque quand la hanche se plie (hydro).
 const LIMITES={'tissu dans le corps %':5.5,'volant ou écharpe dans le corps %':17,'cape, traîne ou basque dans le corps %':8.5,'fils trop tendus %':5.5,'écart après un retour en arrière':1e-9};for(const k in LIMITES)if(pire[k]?.[0]>LIMITES[k])throw Error(k+' : '+pire[k]);
 console.log('OK tissus :',cas.length,'cas',(2*ms/pas).toFixed(2),'ms par image à 60 Hz',JSON.stringify(Object.fromEntries(Object.entries(pire).map(([k,[v,ou]])=>[k,+v.toFixed(4)+' '+ou]))));
};
new Function('require','process','module','__dirname',t+`
vm.runInNewContext('(async()=>{const Math=globalThis.Math;'+code+'\\n('+${JSON.stringify(test.toString())}+')();})()',{atob,Blob,Response,DecompressionStream,Uint8Array,Uint16Array,Uint32Array,Int16Array,Int32Array,Float32Array,Float64Array,assert,console,performance,process,assets,info,library:lib,decode,part,parts,DETAIL:process.env.DETAIL,REGLAGES:JSON.parse(process.env.REGLAGES||'{}')});
process.on('unhandledRejection',e=>{console.error(e);process.exit(1)});`)(require,process,module,__dirname);
