// Tête réaliste : données entières, symétriques, et curseurs sans surface retournée.
const fs=require('fs'),path=require('path'),vm=require('vm'),zlib=require('zlib'),assert=require('assert');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const f=JSON.parse(read('vendor/gnm/visage.json')),b=zlib.gunzipSync(Buffer.from(f.data,'base64'));
const buf=b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),{n,t}=f;let o=0;
const prendre=(Type,nb)=>{const a=new Type(buf,o,nb);o+=nb*Type.BYTES_PER_ELEMENT;return a};
const P=prendre(Float32Array,3*n),M=prendre(Float32Array,8*n),I=prendre(Uint32Array,3*t),D=f.reglages.map(()=>prendre(Int16Array,3*n));
const total=f.brins.reduce((s,q)=>s+q.n*q.k,0),B=prendre(Int16Array,3*total),A=prendre(Uint16Array,total);
assert(buf.byteLength-o<4,'octets en trop');
assert(P.every(Number.isFinite)&&M.every(Number.isFinite)&&B.length===3*total);
assert(I.every(i=>i<n)&&A.every(i=>i<n),'indice hors du maillage');
assert.strictEqual(new Set(f.reglages.map(r=>r.id)).size,f.reglages.length);
const normales=p=>{
 const r=new Float64Array(3*t);
 for(let i=0;i<t;i++){
  const [a,c,d]=[3*I[3*i],3*I[3*i+1],3*I[3*i+2]],u=[0,1,2].map(k=>p[c+k]-p[a+k]),v=[0,1,2].map(k=>p[d+k]-p[a+k]);
  r[3*i]=u[1]*v[2]-u[2]*v[1];r[3*i+1]=u[2]*v[0]-u[0]*v[2];r[3*i+2]=u[0]*v[1]-u[1]*v[0];
 }
 return r;
};
const N=normales(P);let pire=0,nom='';
D.forEach((d,i)=>{
 let bouge=0,cote=0;for(let j=0;j<n;j++){bouge=Math.max(bouge,Math.abs(d[3*j]),Math.abs(d[3*j+1]),Math.abs(d[3*j+2]));cote+=d[3*j]}
 assert(bouge>100,f.reglages[i].id+' ne change rien');assert(Math.abs(cote/n)<25,f.reglages[i].id+' déplace la tête de côté : '+cote/n);
 for(const s of [-1,1]){
  const m=normales(P.map((v,j)=>v+s*2e-6*d[j]));let k=0;
  for(let j=0;j<t;j++)if(N[3*j]*m[3*j]+N[3*j+1]*m[3*j+1]+N[3*j+2]*m[3*j+2]<0)k++;
  if(k/t>pire){pire=k/t;nom=f.reglages[i].id}
 }
});
assert(pire<.005,'surface retournée : '+nom+' '+(100*pire).toFixed(2)+' %');
// Identités : mêmes sommets que la tête, visages de départ tous différents et sans surface retournée.
const ident=JSON.parse(read('vendor/gnm/identites.json')),E=(b=>new Int16Array(b.buffer,b.byteOffset,3*n*ident.k))(zlib.gunzipSync(Buffer.from(ident.data,'base64')));
assert.deepStrictEqual([ident.signature,ident.n],[f.signature,n]);
const forme=z=>{const p=Float64Array.from(P);for(let i=0;i<ident.k;i++){const k=ident.pas*(i?z[i-1]/100:1);for(let j=0;j<p.length;j++)p[j]+=k*E[3*n*i+j]}return p};
const bases=JSON.parse(read('config/visages.json')).bases,formes=[];assert(new Set(bases.map(b=>b.id)).size===bases.length&&!bases[0].melange);
for(const b of bases.slice(1)){
 assert.strictEqual(b.melange.length,ident.k-1,b.id);const p=forme(b.melange),m=normales(p);let k=0;
 for(let j=0;j<t;j++)if(N[3*j]*m[3*j]+N[3*j+1]*m[3*j+1]+N[3*j+2]*m[3*j+2]<0)k++;assert(k/t<.006,'visage '+b.id+' retourné '+(100*k/t).toFixed(2)+' %');
 for(const [q,nom] of formes){let d=0;for(let j=0;j<p.length;j++)d+=(p[j]-q[j])**2;assert(Math.sqrt(d/n)>.0025,b.id+' trop proche de '+nom)}
 formes.push([p,b.id]);
}
// Réglages fins : chacun agit, des deux côtés pareil (ou en sens contraire pour l'asymétrie), sans retourner la peau.
const FIN=vm.runInThisContext('(()=>{'+read('src/web/finesse.js')+read('src/web/formes.js')+';return {FORMES_NEZ,FORMES_YEUX,FORMES_TYPEES,champForme,FINESSE,REGLAGES_FINS,MORCEAUX,JEUNE_TRAITS,champFin,poserMorceau,poidsMorceau}})()'),oeil=i=>M[8*i+7]>1.5;
const retourne=e=>{const m=normales(P.map((v,j)=>v+e[j]));let k=0;for(let j=0;j<t;j++)if(N[3*j]*m[3*j]+N[3*j+1]*m[3*j+1]+N[3*j+2]*m[3*j+2]<0)k++;return k/t};
let pireFin=0,nomFin='';const connus=new Set(f.reglages.map(r=>r.id));
for(const r of FIN.REGLAGES_FINS){
 assert(!connus.has(r.id),r.id+' en double');connus.add(r.id);const e=FIN.champFin(r,P,oeil);let bouge=0,x=0;
 for(let j=0;j<n;j++){bouge=Math.max(bouge,Math.hypot(e[3*j],e[3*j+1],e[3*j+2]));x+=e[3*j]}
 assert(bouge>.0008&&bouge<.012,r.id+' déplace de '+1000*bouge+' mm');if(r.sens!=='cote')assert(Math.abs(x/n)<5e-5,r.id+' déplace la tête de côté');
 for(const s of [-1,1]){const k=retourne(e.map(v=>s*v));if(k>pireFin){pireFin=k;nomFin=r.id}}
}
assert(pireFin<.006,'réglage fin : '+nomFin+' '+(100*pireFin).toFixed(2)+' %');for(const k in FIN.JEUNE_TRAITS)assert(connus.has(k),'enfance : '+k);
// Morceaux : le cœur vient de l'autre visage, le reste ne bouge pas.
let pireMorceau=0;const ecarts=bases.slice(1).map(b=>forme(b.melange).map((v,j)=>v-P[j]));
for(const m of FIN.MORCEAUX)for(const i of m.sansDepart?[]:[1,4,9]){
 const e=Float32Array.from(ecarts[0]),avant=e.slice();FIN.poserMorceau(m,e,ecarts[i],P,oeil);let loin=0,change=0;
 for(let j=0;j<n;j++){const w=FIN.poidsMorceau(m,1000*P[3*j],1000*P[3*j+1],1000*P[3*j+2]),d=Math.hypot(...[0,1,2].map(k=>e[3*j+k]-avant[3*j+k]));if(w<.0005&&!oeil(j))loin=Math.max(loin,d);change=Math.max(change,d)}
 assert(loin<1e-6&&change>.001,m.id+' '+loin+' '+change);pireMorceau=Math.max(pireMorceau,retourne(e));
}
// Un élargissement laisse la ligne du milieu en place.
for(const r of FIN.REGLAGES_FINS){if(r.sens)continue;const e=FIN.champFin(r,P,oeil);for(let j=0;j<n;j++)if(Math.abs(P[3*j])<1e-5)assert(Math.abs(e[3*j])<1e-5,r.id+' dévie le milieu')}
// Nez et yeux typés : connus, sans peau retournée une fois posés, et tous différents dans leur morceau.
// PROCHES=1 : affiche les formes les plus ressemblantes au lieu de s'arrêter à la première.
const interieur=i=>oeil(i)?0:M[8*i+7];
const proches=[],SEUIL={yeux:.8,nez:.8,bouche:.6,menton:.6,contour:.8,oreilles:.6,machoire:.7,crane:.8};let pireForme=0,nomForme='';const moyen=forme(Array(ident.k-1).fill(0)).map((v,j)=>v-P[j]),champ=id=>{const i=f.reglages.findIndex(r=>r.id===id);return i>=0?D[i].reduce((a,v,j)=>(a[j]=v*2e-6,a),new Float32Array(3*n)):FIN.champFin(FIN.REGLAGES_FINS.find(r=>r.id===id),P,oeil)};
const idsFormes=Object.values(FIN.FORMES_TYPEES).flat().map(q=>q.id);assert.strictEqual(new Set([...idsFormes,...bases.map(b=>b.id)]).size,idsFormes.length+bases.length);
for(const [id,liste] of Object.entries(FIN.FORMES_TYPEES)){
 const m=FIN.MORCEAUX.find(q=>q.id===id),faites=[],[lx,z0,lz]={yeux:[20,87,11],nez:[16,55,24],bouche:[27,17,14],menton:[30,-15,17],contour:[80,55,95],oreilles:[18,57,34],machoire:[62,2,28],crane:[85,135,55]}[id];
 // Écart moyen entre deux formes, sur la peau que l'on voit.
 const vus=[...Array(n).keys()].filter(i=>!oeil(i)&&P[3*i+1]<({menton:-.06,contour:-.02,oreilles:.045,machoire:0,crane:.2}[id]??-.08)&&(id!=='oreilles'||P[3*i+1]>-.02)&&M[8*i+7]<.3&&((Math.abs(1000*P[3*i])-m.c[0])/lx)**2+((1000*P[3*i+2]-z0)/lz)**2<1);assert(vus.length>120,id+" : "+vus.length);
 for(const q of liste){
  for(const k in q.traits)assert(connus.has(k),q.id+' : '+k);assert(q.zones.length||Object.keys(q.traits).length,q.id+' vide');
  const autre=FIN.champForme(q,m.ajoute?new Float32Array(3*n):moyen,champ,P,oeil,m.bas&&interieur);assert(autre.every(Number.isFinite),q.id);
  for(const depart of [new Float32Array(3*n),ecarts[4]]){const e=Float32Array.from(depart);FIN.poserMorceau(m,e,autre,P,oeil,q);const k=retourne(e);if(k>pireForme){pireForme=k;nomForme=q.id}if(depart!==ecarts[4]){for(const [a,nom] of faites){let d=0;for(const j of vus)for(let k=0;k<3;k++)d+=(e[3*j+k]-a[3*j+k])**2;d=1000*Math.sqrt(d/vus.length);if(process.env.PROCHES)proches.push([d,q.id+' / '+nom]);else assert(d>SEUIL[id],q.id+' trop proche de '+nom+' '+d.toFixed(2)+' mm')}faites.push([e,q.id])}}
 }
}
// L'intérieur de la bouche reste derrière la peau, pour chaque forme du bas du visage sur les douze visages :
// un rayon lancé vers l'extérieur depuis un point caché doit toujours rencontrer la joue.
const loin=i=>Math.abs(P[3*i])>.06||P[3*i+1]>-.05||P[3*i+2]<-.02||P[3*i+2]>.05,dedans=[...Array(n).keys()].filter(i=>!loin(i)&&!oeil(i)&&M[8*i+7]>.3),joue=[];
for(let k=0;k<I.length;k+=3)if([0,1,2].every(m=>!loin(I[k+m])&&M[8*I[k+m]+7]<.3))joue.push([I[k],I[k+1],I[k+2]]);
const caches=e=>{
 const q=new Float32Array(3*n);for(let j=0;j<3*n;j++)q[j]=P[j]+e[j];
 // Repère du rayon : u de côté, z en hauteur, w vers l'extérieur.
 const c=Math.SQRT1_2,r=new Set(),cote=s=>{
  const u=i=>c*(s*q[3*i]+q[3*i+1]),w=i=>c*(s*q[3*i]-q[3*i+1]),tris=joue.filter(t=>s*P[3*t[0]]>-.004).map(t=>t.map(i=>[u(i),q[3*i+2],w(i)]));
  for(const i of dedans)if(s*P[3*i]>.012){const x=u(i),z=q[3*i+2],p=w(i);for(const [A,B,C] of tris){
   if((A[0]<x&&B[0]<x&&C[0]<x)||(A[0]>x&&B[0]>x&&C[0]>x))continue;
   const d=(B[1]-C[1])*(A[0]-C[0])+(C[0]-B[0])*(A[1]-C[1]),l=((B[1]-C[1])*(x-C[0])+(C[0]-B[0])*(z-C[1]))/d,m=((C[1]-A[1])*(x-C[0])+(A[0]-C[0])*(z-C[1]))/d;
   if(l>=0&&m>=0&&l+m<=1&&l*A[2]+m*B[2]+(1-l-m)*C[2]>p){r.add(i);break}
  }}
 };cote(1);cote(-1);return r;
};
const departs=[new Float32Array(3*n),...ecarts],couverts=departs.map(caches),percees=[];assert(couverts.every(c=>c.size>40),'intérieur : '+couverts.map(c=>c.size));
for(const id of ['menton','contour','machoire','bouche'])for(const q of FIN.FORMES_TYPEES[id]){
 const m=FIN.MORCEAUX.find(r=>r.id===id),autre=FIN.champForme(q,m.ajoute?new Float32Array(3*n):moyen,champ,P,oeil,m.bas&&interieur);
 departs.forEach((depart,i)=>{const e=Float32Array.from(depart);FIN.poserMorceau(m,e,autre,P,oeil,q);const c=caches(e),k=[...couverts[i]].filter(j=>!c.has(j));if(k.length)percees.push([k.length,q.id+' sur visage-'+(i+1)+' ('+k.slice(0,3).map(j=>[0,1,2].map(m=>Math.round(1000*P[3*j+m])).join(','))+')'])});
}
//PAIRES
percees.sort((a,b)=>b[0]-a[0]);assert(!percees.length||process.env.PROCHES,'bouche visible à travers la joue : '+percees.slice(0,8).map(q=>q[1]).join(', '));
if(process.env.PROCHES)console.log(proches.sort((a,b)=>a[0]-b[0]).slice(0,24).map(q=>q[0].toFixed(2)+' '+q[1]).join('\n'));
assert(pireForme<.01,'forme typée : '+nomForme+' '+(100*pireForme).toFixed(2)+' %');
assert(pireMorceau<.01,'morceau : peau retournée '+(100*pireMorceau).toFixed(2)+' %');
const deplierPoints=(s=>vm.runInThisContext('('+s.slice(s.indexOf('function deplierPoints'),s.indexOf('const cilsVisage='))+')'))(read('src/web/visage.js'));
// Pièces de mèches : lisibles, plantées dans le visage, et une seule matière par barbe ou sourcils.
const pieces=JSON.parse(read('generated/common/meches.json')).pieces;let poils=0;
assert.deepStrictEqual(pieces,JSON.parse(read('config/meches.json')).pieces,'meches.json à reconstruire');
for(const p of pieces){
 const g=JSON.parse(read('generated/common/meches-'+p.id+'.json')),c=zlib.gunzipSync(Buffer.from(g.data,'base64')),nb=g.lots.reduce((s,l)=>s+l.n*l.k,0);
 assert.strictEqual(g.signature,f.signature,p.id);assert.strictEqual(c.length,4*g.mots);assert(c.length-(8*nb+(g.ombre?n:0)+(g.poils?3*g.lots[0].n:0))<4,p.id+' octets en trop');
 const d=c.buffer.slice(c.byteOffset,c.byteOffset+c.length),q=deplierPoints(g.lots,new Uint8Array(d,0,6*nb)),a=new Uint16Array(d,6*nb,nb);
 assert(q.every(Number.isFinite)&&q.some(v=>v),p.id+' points');if(p.kind==='coiffure')assert(p.famille,p.id+' sans famille');
 assert(a.every(i=>i<n),p.id+' ancre hors du visage');
 const matieres=[...new Set(g.lots.map(l=>l.lot))].sort().join();assert.strictEqual(matieres,p.kind==='coiffure'?(matieres.includes('duvet')?'cheveux,duvet':'cheveux'):p.kind,p.id);assert(g.lots.every(l=>['fixe','segment','souple',undefined].includes(l.regle)),p.id+' règle inconnue');
 if(p.kind!=='coiffure'){ // le poil part de la peau et une seule ancre le porte, sauf s'il est souple
  const k=g.lots[0].k;for(let i=0;i<nb;i+=k){let m=0;for(let j=0;j<3;j++)m+=(q[3*i+j]*1e-5-P[3*a[i]+j])**2;assert(m<.006**2,p.id+' poil loin de la peau');if(g.lots[0].regle!=='souple')for(let j=1;j<k;j++)assert.strictEqual(a[i+j],a[i])}
 }
 poils+=g.lots.reduce((s,l)=>s+l.n,0);
 if(g.poils){ // chaque zone de barbe a assez de poils, et le remplissage en montre de plus en plus
  const z=new Uint8Array(d,8*nb+(g.ombre?n:0),3*g.lots[0].n),k=[0,0,0,0,0],peu=[0,0,0,0,0];
  for(let i=0;i<z.length;i+=3){k[z[i]]++;if(z[i+1]<77)peu[z[i]]++}
  k.forEach((v,i)=>assert(v>400&&peu[i]>.02*v&&peu[i]<.6*v,'zone de barbe '+i+' : '+peu[i]+'/'+v));
 }
}
const T=vm.runInThisContext('(()=>{'+read('src/web/implantations.js')+read('src/web/marques.js')+read('src/web/finesse.js')+read('src/web/formes.js')+read('src/web/iris.js')+read('src/web/cils.js')+read('src/web/maquillages.js')+read('src/web/accessoires.js')+read('src/web/morphologie.js')+read('src/web/tissu.js')+read('src/web/tenue.js')+read('src/web/tete.js')+';return {FORMES_TYPEES,MOTIFS_IRIS,MELANGES_IRIS,FORMES_CILS,FORMES_FARD,LOOKS,PARTIES,OUTILS,LIMITES,partieDe,extraire,estVide,remplacerPartie,tournerTeintes,MAQUILLAGES,MATIERES,ZONES_FARD,REGLAGES_FARD,CALQUES_MAX,POINTS_MAX,PAUPIERE_HAUT,PAUPIERE_BAS,nouveauCalque,lireCalque,lireMaquillage,lireIris,REGLAGES_FINS,IMPLANTATIONS,MOUSTACHES,BARBES,ZONES_BARBE,CICATRICES,zonesBarbe,suite,angleTete,borne01,TRAITS,PIECES,POILS,BASES,REGLAGES,melangeDe,lirePersonnage,personnageVierge}})()');T.TRAITS.push(...connus);
const lu=T.lirePersonnage({visage:'simple',traits:{nez_longueur:9,inconnu:1,menton_largeur:'x'},peau:{rousseur:-3,maquillage:.456}},[]);
assert.deepStrictEqual([lu.visage,{...lu.traits},{...lu.peau}],['simple',{nez_longueur:1},{rousseur:0,maquillage:.46}]);
T.PIECES.push(...pieces);for(const k in T.POILS)assert(!T.POILS[k]||pieces.some(p=>p.kind===k&&p.id===T.POILS[k]),'départ '+k);
const mo=T.lirePersonnage({meches:{coiffure:'tresse',sourcils:'naturels',barbe:'tresse',autre:'x'},peau:{barbeLongueur:2}},[]);
assert.deepStrictEqual([{...mo.meches},{...mo.peau}],[{coiffure:'tresse'},{barbeLongueur:1}]);
T.BASES.push(...bases);
const ba=T.lirePersonnage({base:'visage-3',traits:{joues:1},barbeZones:['cou','menton','x']},[]);
assert.deepStrictEqual([ba.base,[...ba.barbeZones],T.melangeDe(ba)===bases[2].melange,T.melangeDe({})],['visage-3',['menton','cou'],true,null]);
const mel=T.lirePersonnage({base:'visage-3',melange:[1.4,-900]},[]);assert.deepStrictEqual([mel.base,[...mel.melange]],[undefined,[1,-300]]);
for(const m of [[],[1,'x'],Array(61).fill(0),'a'])assert(!('melange' in T.lirePersonnage({melange:m},[])));
// Mode aléatoire : chaque tirage est un personnage valide, relu sans perte, et les tirages ne se répètent pas.
const pa=read('src/web/personnage.js'),bloc=n=>pa.slice(pa.indexOf('const '+n+'='),pa.indexOf(n==='TEINTES'?'};':']];',pa.indexOf('const '+n+'='))+3);
const H=vm.runInThisContext('((T,identites)=>{const {REGLAGES,PIECES,POILS,lirePersonnage,IMPLANTATIONS,MOUSTACHES,BARBES,CICATRICES,FORMES_TYPEES,MOTIFS_IRIS,MELANGES_IRIS,FORMES_CILS}=T,REGLAGES_FINS=T.REGLAGES_FINS,piecesTete=[],estReel=p=>p.visage!=="simple",$=()=>({}),document={querySelectorAll:()=>[]};'+bloc('TEINTES')+['tissu','tenue','generateur','hasard'].map(n=>read('src/web/'+n+'.js')).join('\n')+';return auHasard})')(T,ident);
const vus=new Set(),vu={implantation:new Set(),moustache:new Set(),barbeForme:new Set(),cicatrice:new Set(),coiffure:new Set()};let barbus=0,enfants=0;
for(let i=0;i<300;i++){const p=H('tout',T.lirePersonnage({nom:'Léa'},[]));assert.strictEqual(p.nom,'Léa');assert.strictEqual(p.melange.length,ident.k-1);assert(/^#[0-9a-f]{6}$/.test(p.couleurs.peau));assert.deepStrictEqual(JSON.stringify(T.lirePersonnage(JSON.parse(JSON.stringify(p)),[])),JSON.stringify(p));vus.add(p.melange.join());if(p.barbeForme)barbus++;for(const k in vu)vu[k].add(k==='coiffure'?p.meches?.coiffure:p[k]);assert(p.peau.ans>=0&&p.peau.ans<=1&&!('age' in p.peau));if(p.peau.ans<.18){enfants++;assert(!p.barbeForme&&!p.moustache,'enfant barbu')}}
assert(enfants>25);
// Cils : identifiants uniques, valeurs utilisables tout le long de la paupière, relus depuis un fichier.
assert.strictEqual(new Set(T.FORMES_CILS.map(q=>q.id)).size,T.FORMES_CILS.length);assert(!T.FORMES_CILS[0].id);
for(const q of T.FORMES_CILS){for(const k of ['long','bas','courbe','ecart'])for(let t=0;t<=1;t+=.1){const v=typeof q[k]==='function'?q[k](t,.5):q[k]??1;assert(Number.isFinite(v)&&v>=-1.5&&v<=2.6,q.id+' '+k)}assert.strictEqual(T.lirePersonnage({cilsForme:q.id},[]).cilsForme,q.id||undefined)}
assert(!('cilsForme' in T.lirePersonnage({cilsForme:'inconnu'},[])));
// Maquillage : chaque forme trace quelque chose dans la carte, avec tous ses réglages au plus bas et au plus haut.
{
 const vu=new Set();
 for(const f of T.FORMES_FARD){
  assert(!vu.has(f.id)&&T.ZONES_FARD.some(([z])=>z===f.zone)&&Object.keys(f.r).every(k=>k in T.REGLAGES_FARD),f.id);vu.add(f.id);
  for(const v of [null,0,1]){
   const q=T.nouveauCalque(f.id,'#102030',{...(v===null?{}:Object.fromEntries(Object.keys(f.r).map(k=>[k,v]))),touches:f.zone==='libre'?[{o:'trait',e:3,d:.3,f:1,p:[0,0,100,100]}]:0});let traits=0,pts=0;
   const point=(...a)=>{for(let i=0;i+1<a.length;i+=2){pts++;assert(Number.isFinite(a[i])&&Number.isFinite(a[i+1])&&Math.abs(a[i])<420&&Math.abs(a[i+1])<420,f.id+' '+v+' '+a)}};
   const c=new Proxy({},{get:(o,k)=>k in o?o[k]:['fill','stroke'].includes(k)?()=>{traits++}:['moveTo','lineTo','quadraticCurveTo','bezierCurveTo','ellipse','arc'].includes(k)?(...a)=>{assert(a.every(x=>typeof x==='boolean'||Number.isFinite(x)),f.id+' '+k+' '+a);if(k!=='ellipse'&&k!=='arc')point(...a);else{pts+=9;assert(a[2]>=0&&(k==='arc'||a[3]>=0),f.id+' rayon '+a)}}:()=>{},set:(o,k,v)=>{o[k]=v;return true}});
   f.trace(c,q,()=>{traits++;pts+=9});assert(f.zone==='libre'||traits&&pts>1,f.id+' ne trace rien');if(f.relief)f.relief(c,q);
   assert.strictEqual(JSON.stringify(T.lireCalque(JSON.parse(JSON.stringify(q)))),JSON.stringify(q),f.id+' mal relu');
  }
 }
 // Les repères des paupières suivent la racine des vrais cils, des deux côtés.
 const cils=f.brins[0];let loin=0;for(let j=0;j<cils.n;j++){const [x,,z]=[0,1,2].map(k=>B[3*j*cils.k+k]/100),haut=B[3*(j*cils.k+cils.k-1)+2]>B[3*j*cils.k+2],l=haut?T.PAUPIERE_HAUT:T.PAUPIERE_BAS,a=Math.abs(x),i=Math.max(1,l.findIndex(p=>p[0]>=a)),[p,q]=[l[i-1],l[i]];loin=Math.max(loin,Math.abs(z-p[1]-(q[1]-p[1])*(a-p[0])/(q[0]-p[0])))}
 assert(loin<.35,'paupières à '+loin+' mm des cils');
 assert(T.MAQUILLAGES.every(m=>m&&m.id&&m.nom&&m.calques.length));assert.strictEqual(new Set(T.MAQUILLAGES.map(m=>m.id)).size,T.MAQUILLAGES.length);
 for(const m of T.MAQUILLAGES){assert.strictEqual(JSON.stringify(T.lireMaquillage(JSON.parse(JSON.stringify(m)))),JSON.stringify(m));const p=T.lirePersonnage({maquillage:m},[]);assert.strictEqual(JSON.stringify(p.maquillage),JSON.stringify({id:m.id,calques:m.calques}));assert.strictEqual(JSON.stringify(T.lirePersonnage(JSON.parse(JSON.stringify(p)),[])),JSON.stringify(p))}
 // Fichiers abîmés : écartés ou ramenés dans les bornes, jamais d'erreur.
 for(const o of [null,7,[],{},{calques:7},{calques:[]},{calques:[null,{forme:'x'},7]}])assert.strictEqual(T.lireMaquillage(o),null);assert(!('maquillage' in T.lirePersonnage({maquillage:{calques:[{}]}},[])));
 const mq=T.lireMaquillage({id:'<b>',nom:'  A ',prix:-5,rarete:'z',calques:Array(99).fill({forme:'etoile',couleur:'red',couleur2:'url(x)',matiere:'x',force:9,cote:'x',x:1e9,z:NaN,taille:-3,angle:-8,autre:1})});
 assert.deepStrictEqual([mq.id,mq.nom,mq.prix,mq.rarete,mq.calques.length],[undefined,'A',0,'commun',T.CALQUES_MAX]);assert.deepStrictEqual({...mq.calques[0]},{forme:'etoile',couleur:'#8d293e',matiere:'mat',force:1,cote:'deux',taille:0,angle:-1,flou:0,x:115,z:66});
const t={o:'trait',e:3,d:.3,f:1},li=T.lireCalque({forme:'libre',touches:[{...t,p:[1,2,3]},{...t,p:[1,'x']},7,null,{...t,o:'x',p:[1,2]},{...t,p:[5,6]},{...t,p:Array(2*T.POINTS_MAX).fill(1)},{o:'gomme',e:900,d:-4,f:NaN,p:[9e9,-9e9]}]});
 assert.deepStrictEqual(JSON.parse(JSON.stringify(li.touches)),[{...t,p:[5,6]},{o:'gomme',e:45,d:0,f:1,p:[2500,-2500]}]);assert.strictEqual(li.partie,'motifs');
 // Déplacements, limites, trois couleurs : gardés s'ils servent, écartés sinon.
 const de=T.lireCalque({forme:'fard',dx:3,dz:0,ech:9,rot:-.5,dans:'levres',couleur2:'#112233',couleur3:'#445566',sens:'rond',partie:'joues'});assert.deepStrictEqual([de.dx,'dz' in de,de.ech,de.rot,de.dans,de.couleur3,de.sens,de.partie],[3,false,1,-.5,'levres','#445566','rond','joues']);
 const nu=T.lireCalque({forme:'fard',dx:NaN,ech:0,dans:'x',couleur3:'#445566',sens:'rond',partie:'yeux'});for(const k of ['dx','ech','dans','couleur3','sens','partie','touches'])assert(!(k in nu),k);
 // Looks par partie : chacun reste dans la sienne, se relit, et se mélange aux autres sans les toucher.
 assert.strictEqual(new Set(T.LOOKS.map(m=>m.id)).size,T.LOOKS.length);
 for(const m of T.LOOKS){const {partie,...f}=m;assert(m.id&&!T.estVide(m)&&m.calques.every(q=>T.partieDe(q)===partie),m.id);assert.strictEqual(JSON.stringify(T.lireMaquillage(JSON.parse(JSON.stringify(f)))),JSON.stringify(f),m.id);
  for(const e of T.MAQUILLAGES){const x=T.remplacerPartie(e,partie,m);for(const [p] of T.PARTIES)assert.strictEqual(JSON.stringify(T.extraire(x,p)),JSON.stringify(T.extraire(p===partie?m:e,p)),m.id+' '+e.id+' '+p)}}
 for(const [p] of T.PARTIES)assert(T.LOOKS.some(m=>m.partie===p)&&T.FORMES_FARD.some(q=>q.zone===p),p);
 assert.strictEqual(T.remplacerPartie(T.LOOKS[0],'yeux',null),null);
 // Mascara et faux cils sans aucun calque, puis valeurs abîmées.
 const ma=T.lirePersonnage({maquillage:{calques:[],cils:{couleur:'#1F4AD0',forme:'scene',force:4},sourcils:{couleur:'x'}}},[]).maquillage;assert.deepStrictEqual(JSON.parse(JSON.stringify(ma)),{calques:[],cils:{couleur:'#1f4ad0',force:1,forme:'scene'}});
 assert.deepStrictEqual([T.tournerTeintes('#ff0000',120),T.tournerTeintes('#808080',90),T.tournerTeintes('#2f6fd0',360)],['#00ff00','#808080','#2f6fd0']);
 console.log('OK '+vu.size+' formes de maquillage, '+T.MATIERES.length+' matières, '+T.MAQUILLAGES.length+' maquillages prêts, '+T.LOOKS.length+' looks par partie, paupières à '+loin.toFixed(2)+' mm des cils au pire');
}
for(const [k,l] of [['implantation',T.IMPLANTATIONS],['moustache',T.MOUSTACHES],['barbeForme',T.BARBES],['cicatrice',T.CICATRICES]])assert(vu[k].size>=l.length-1,'hasard : '+k);assert(vu.coiffure.size>=pieces.filter(p=>p.kind==='coiffure').length-1);
assert(vus.size===300&&barbus>60&&barbus<175);
const seul=H('visage',T.lirePersonnage({couleurs:{peau:'#112233'},barbeZones:['menton']},[]));assert.deepStrictEqual([seul.couleurs.peau,[...seul.barbeZones]],['#112233',['menton']]);
const vide=T.lirePersonnage({base:'autre',barbeZones:'menton'},[]);assert(!('base' in vide)&&!('barbeZones' in vide));
assert(!('visage' in T.lirePersonnage({},[])));
console.log('OK '+f.reglages.length+' curseurs de la tête réaliste, '+n+' sommets, '+total+' points de brins, au pire '+(100*pire).toFixed(2)+' % de triangles retournés ('+(nom||'aucun')+')');
// Implantations : chacune garde une part de cheveux différente, mesurée sur les racines d'une vraie coiffure.
const racines=id=>{const g=JSON.parse(read('generated/common/meches-'+id+'.json')),c=zlib.gunzipSync(Buffer.from(g.data,'base64')),q=new Int16Array(c.buffer.slice(c.byteOffset,c.byteOffset+c.length)),l=g.lots[0],nb=g.lots.reduce((s,x)=>s+x.n*x.k,0),p=deplierPoints(g.lots,new Uint8Array(q.buffer,0,6*nb));
 return {R:Array.from({length:l.n},(_,i)=>[0,1,2].map(j=>p[3*i*l.k+j]/100)),z:g.poils?new Uint8Array(c.buffer,c.byteOffset+8*nb+(g.ombre?n:0),3*l.n):null}};
const ligne=JSON.parse(read('generated/common/meches.json')).ligne,tetes=racines('rase').R,part={};
for(const q of T.IMPLANTATIONS){const s=tetes.reduce((s,[x,y,z])=>{const a=T.angleTete(x,y),g=q.garde?q.garde(x,y,z):1;assert(g>=0&&g<=1,q.id);return s+(z>T.suite(ligne,a)+T.suite(q.recul,a)?g:0)},0);part[q.id]=s/tetes.length}
assert(part.naturelle>.8&&part.chauve===0&&part.couronne<.65&&part.avant<part.tempes&&part.tempes<part.naturelle,JSON.stringify(part));
// Moustaches et barbes : chaque forme montre assez de poils, des deux côtés, et deux formes ne se confondent pas.
const {R:poil,z:zone}=racines('barbe'),dessins=[];let formesBarbe=0;
for(const l of [T.MOUSTACHES,T.BARBES]){assert(!l[0].forme);for(const q of l.slice(1)){
 const on=poil.map(([x,y,z],i)=>q.forme(Math.abs(x),y,z,zone[3*i])>0),nbre=on.filter(Boolean).length,gauche=on.filter((v,i)=>v&&poil[i][0]<0).length;
 assert(nbre>60,q.id+' : '+nbre+' poils');assert(Math.abs(gauche/nbre-.5)<.12,q.id+' penche');
 for(const [o,nom] of dessins)assert(on.reduce((s,v,i)=>s+(v!==o[i]),0)>60,q.id+' identique à '+nom);dessins.push([on,q.id]);formesBarbe++;
}}
for(const c of T.CICATRICES.slice(1))assert(c.points.length===3&&c.large>0,c.id);
const im=T.lirePersonnage({implantation:'tempes',moustache:'fine',barbeForme:'bouc',barbeZones:['cou'],cicatrice:'joue',peau:{ans:3}},[]);assert.deepStrictEqual([im.implantation,im.moustache,im.barbeForme,im.barbeZones,im.cicatrice,im.peau.ans],['tempes','fine','bouc',undefined,'joue',1]);
// Anciennes sauvegardes : 18 ans reste 18 ans, 80 ans devient 50 ans. Morceaux inconnus ignorés.
assert.deepStrictEqual([0,.5,1].map(age=>10+40*T.lirePersonnage({peau:{age}},[]).peau.ans),[18,49.2,50]);
assert.deepStrictEqual({...T.lirePersonnage({morceaux:{nez:'visage-3',yeux:'x',autre:'visage-2'}},[]).morceaux},{nez:'visage-3'});assert(!('morceaux' in T.lirePersonnage({morceaux:{}},[])));
const fx=T.lirePersonnage({implantation:'x',moustache:7,barbeForme:'naturelle',cicatrice:null},[]);assert(!['implantation','moustache','barbeForme','cicatrice'].some(k=>k in fx));
assert.strictEqual(T.lirePersonnage({barbeZones:['moustache','menton']},[]).moustache,'naturelle','ancienne sauvegarde');
// Un seul réglage changé suffit pour que le personnage parte avec le programme, et il revient à l'identique.
assert(T.personnageVierge(T.lirePersonnage({},[]),[]));assert(T.personnageVierge({...T.lirePersonnage({},[]),peau:{},traits:{},meches:{}},[]));
const seuls={forme:{[[...T.REGLAGES.keys()][0]]:.5},couleurs:{peau:'#112233'},bijoux:false,cils:false,visage:'simple',base:'visage-3',melange:[1],traits:{joues:1},peau:{ans:.8},morceaux:{nez:'visage-3'},barbeZones:['cou'],implantation:'tempes',moustache:'fine',barbeForme:'bouc',cicatrice:'joue',cilsForme:T.FORMES_CILS[1].id,iris:{motif:'rayons'},irisDroit:{couleur:'#112233'},maquillage:T.MAQUILLAGES[0],meches:{coiffure:'tresse'}};
for(const [k,v] of Object.entries(seuls)){const p=T.lirePersonnage({[k]:v},[]);assert(!T.personnageVierge(p,[]),k+' perdu à l’enregistrement');assert.strictEqual(JSON.stringify(T.lirePersonnage(JSON.parse(JSON.stringify(p)),[])),JSON.stringify(p),k)}
console.log('OK '+T.IMPLANTATIONS.length+' implantations de cheveux, '+formesBarbe+' formes de moustache et de barbe');
console.log('OK '+FIN.REGLAGES_FINS.length+' réglages fins (au pire '+(100*pireFin).toFixed(2)+' % retournés, '+nomFin+'), '+FIN.MORCEAUX.length+' morceaux (au pire '+(100*pireMorceau).toFixed(2)+' %)');
// Iris : lecture sûre, sauvegarde stable, et un motif dans le shader pour chaque motif proposé.
const li=T.lirePersonnage({morceaux:{nez:'nez-aquilin',yeux:'nez-aquilin',bouche:'yeux-chat'},iris:{motif:'rayons',centre:'#ABCDEF',bord:'rouge',etendue:7,taille:.5,autre:1},irisDroit:{couleur:'#112233'}},[]);
assert.deepStrictEqual([{...li.morceaux},{...li.iris},{...li.irisDroit}],[{nez:'nez-aquilin'},{motif:'rayons',centre:'#abcdef',etendue:1},{couleur:'#112233'}]);
for(const v of [null,'x',[1],{},{motif:'uni'},{motif:'inconnu',taille:'9'}])assert(!('iris' in T.lirePersonnage({iris:v},[])));assert(!('irisDroit' in T.lirePersonnage({irisDroit:7},[])));
for(const m of T.MELANGES_IRIS){const r=T.lireIris(m,true);for(const k of ['couleur','motif','centre','bord'])assert.strictEqual(r[k],m[k],m.id+' '+k)}
const glsl=read('src/web/visage.js');T.MOTIFS_IRIS.forEach((m,i)=>i&&assert(glsl.includes('M.x>'+(i-.5).toString().replace(/^0/,'')+')'),'motif sans dessin : '+m.id));
console.log('OK '+Object.entries(FIN.FORMES_TYPEES).map(([k,l])=>l.length+' '+k).join(', ')+' : formes typées (au pire '+(100*pireForme).toFixed(2)+' % retournés, '+nomForme+'), '+T.MOTIFS_IRIS.length+' motifs et '+T.MELANGES_IRIS.length+' mélanges d’iris');
console.log('OK '+bases.length+' visages de départ');
console.log('OK '+pieces.length+' coiffures, barbes et sourcils, '+poils+' mèches');
