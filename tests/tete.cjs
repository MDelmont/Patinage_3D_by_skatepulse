// Forme de la tête, couleurs, et pièces, sans navigateur.
const fs=require('fs'),path=require('path'),vm=require('vm'),zlib=require('zlib'),assert=require('assert');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const info=JSON.parse(read('generated/common/rig.json')),catalogue=JSON.parse(read('generated/common/tetes.json')).pieces;
const os={tete:info.names.indexOf('Tête'),buste:info.names.indexOf('Buste')};
const charge=nom=>{
 const d=JSON.parse(read('generated/models/'+nom+'.json')),b=zlib.gunzipSync(Buffer.from(d.data,'base64')),buf=b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);
 const s={array:new Float32Array(buf,0,d.lengths[0]),index:new Uint32Array(buf,4*d.lengths[0],d.lengths[1]),zones:d.zones};
 assert.strictEqual(s.zones.reduce((n,z)=>n+z[1],0),s.array.length/15,nom+' zones');
 return s;
};
const T=vm.runInThisContext('(()=>{'+read('src/web/implantations.js')+read('src/web/marques.js')+read('src/web/finesse.js')+read('src/web/formes.js')+read('src/web/iris.js')+read('src/web/cils.js')+read('src/web/maquillages.js')+read('src/web/accessoires.js')+read('src/web/morphologie.js')+read('src/web/tissu.js')+read('src/web/tenue.js')+read('src/web/tete.js')+
 ';return {FORMES,REGLAGES,champ,volume,assembler,lirePersonnage,teinte,lineaire}})()');
let graine=7;const alea=()=>(graine=graine*16807%2147483647)/2147483647;
const ids=[...T.REGLAGES.keys()];
assert.strictEqual(new Set(ids).size,T.FORMES.flatMap(g=>g.reglages).length);
const modeles={lagon:charge('model-lagon'),grenat:charge('model-grenat')};
const pieces=Object.fromEntries(catalogue.map(p=>[p.id,charge('piece-'+p.id)]));
const egal=(a,b)=>Buffer.compare(Buffer.from(a.buffer,a.byteOffset,a.byteLength),Buffer.from(b.buffer,b.byteOffset,b.byteLength))===0;
// Sans réglage, chaque modèle garde exactement ses données.
for(const [k,m] of Object.entries(modeles)){
 const r=T.assembler(m,[],T.lirePersonnage({},catalogue),os);
 assert(egal(r.array,m.array)&&egal(r.index,m.index),k+' modifié sans réglage');
}
for(const [k,s] of Object.entries(pieces))for(let i=12;i<s.array.length;i+=15)assert(s.array[i]===os.tete&&s.array[i+2]===1,k);
// Aucun repli de la peau, pour chaque réglage aux deux bouts puis pour des mélanges.
const points=[];
for(const s of [modeles.lagon,modeles.grenat])for(let i=0;i<s.array.length;i+=15*7)if(s.array[i+12]===os.tete)points.push([0,1,2].map(k=>1000*s.array[i+k]));
let mini=9;const J=new Float64Array(9),essais=[];
for(const k of ids)for(const v of [-1,1])essais.push({[k]:v});
for(let i=0;i<30;i++)essais.push(Object.fromEntries(ids.map(k=>[k,2*alea()-1])));
for(const forme of essais){
 const f=T.champ(forme);if(!f){assert('cou' in forme);continue}
 let bouge=0;const o=[0,0,0];
 for(const p of points){const d=T.volume(f,...p,J);mini=Math.min(mini,d);assert(d>.05,JSON.stringify(forme)+' repli '+d.toFixed(3)+' en '+p.map(v=>v.toFixed(0)));f(...p,o);bouge=Math.max(bouge,Math.hypot(o[0]-p[0],o[1]-p[1],o[2]-p[2]))}
 if(Object.keys(forme).length===1)assert(bouge>1.2,JSON.stringify(forme)+' sans effet visible');
}
// Le visage reste symétrique, le corps et les animations ne sont pas concernés.
{const f=T.champ(essais.at(-1)),a=[0,0,0],b=[0,0,0];for(const [x,y,z] of points){f(x,y,z,a);f(-x,y,z,b);assert(Math.hypot(a[0]+b[0],a[1]-b[1],a[2]-b[2])<1e-9)}}
for(const m of Object.values(modeles)){
 const r=T.assembler(m,[],{forme:essais.at(-1),couleurs:{peau:'#804020',iris:'#3060a0'}},os);
 for(let i=0;i<m.array.length;i+=15){
  for(let k=9;k<15;k++)assert(r.array[i+k]===m.array[i+k]);
  if(m.array[i+12]!==os.tete&&m.array[i+2]<=.505)for(let k=0;k<6;k++)assert(r.array[i+k]===m.array[i+k]);
  assert(Math.abs(Math.hypot(r.array[i+3],r.array[i+4],r.array[i+5])-1)<.01);
 }
 assert(T.teinte({...m,array:r.array},'iris').every((v,k)=>Math.abs(v-T.lineaire('#3060a0')[k])<1e-6));
}
// Bouger les curseurs un par un donne la même tête que le calcul complet.
let duree=0;
{const m=modeles.lagon,forme={...essais.at(-1)},f0=[0,0,0];
 T.assembler(m,[],{forme},os);
 for(let pas=0;pas<60;pas++){forme[ids[pas*7%ids.length]]=pas%9?2*alea()-1:0;const t=performance.now();T.assembler(m,[],{forme},os);duree+=(performance.now()-t)/60}
 const r=T.assembler(m,[],{forme},os),f=T.champ(forme);let e=0,en=0;
 for(let i=0;i<m.array.length;i+=15*5)if(m.array[i+12]===os.tete){
  const q=[0,1,2].map(k=>1000*m.array[i+k]);f(...q,f0);T.volume(f,...q,J);
  const [a,b,c]=m.array.subarray(i+3,i+6),n=[(J[4]*J[8]-J[5]*J[7])*a+(J[5]*J[6]-J[3]*J[8])*b+(J[3]*J[7]-J[4]*J[6])*c,(J[2]*J[7]-J[1]*J[8])*a+(J[0]*J[8]-J[2]*J[6])*b+(J[1]*J[6]-J[0]*J[7])*c,(J[1]*J[5]-J[2]*J[4])*a+(J[2]*J[3]-J[0]*J[5])*b+(J[0]*J[4]-J[1]*J[3])*c],l=Math.hypot(...n)||1;
  for(let k=0;k<3;k++){e=Math.max(e,Math.abs(1000*r.array[i+k]-f0[k]));en=Math.max(en,Math.abs(r.array[i+3+k]-n[k]/l))}
 }
 assert(e<1e-3&&en<1e-3,'calcul curseur par curseur '+[e,en]);
}
// Chaque pièce s'assemble avec les deux modèles et chaque coiffure remplace l'ancienne.
let assemblages=0;
for(const m of Object.values(modeles))for(const p of catalogue){
 const r=T.assembler(m,[pieces[p.id]],{[p.kind]:p.id},os);assemblages++;
 assert(r.array.every(Number.isFinite)&&r.index.every(i=>i<r.array.length/15));
 if(p.kind==='coiffure')assert(r.index.length<m.index.length+pieces[p.id].index.length);
 else assert(r.index.length===m.index.length+pieces[p.id].index.length);
}
// Un fichier abîmé ou inconnu ne casse rien.
assert.strictEqual(T.lirePersonnage([],catalogue),null);
const lu=T.lirePersonnage({forme:{nez_longueur:9,inconnu:1,cou:'x'},couleurs:{peau:'red',iris:'#ABCDEF'},coiffure:'../x',barbe:'queue',nom:' Léa '},catalogue);
assert.deepStrictEqual(JSON.parse(JSON.stringify(lu)),{forme:{nez_longueur:1},couleurs:{iris:'#abcdef'},coiffure:'modele',barbe:'',lunettes:'',bijoux:true,cils:true,nom:'Léa'});
console.log('OK',ids.length,'réglages de tête,',essais.length,'formes sans repli (minimum '+mini.toFixed(2)+'),',assemblages,'assemblages');
console.log('OK un curseur recalculé en',duree.toFixed(0),'ms, identique au calcul complet');
