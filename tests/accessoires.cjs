// Accessoires : catalogue, relecture des sauvegardes et modèles, sans navigateur.
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,'src/web',f+'.js'),'utf8');
const T=new Function(['implantations','marques','finesse','formes','iris','cils','maquillages','accessoires','morphologie','tissu','tenue','tete'].map(read).join('\n')+';return {PLACES,ACCESSOIRES,MODELES,ANCRES,TEINTES_PATIN,lireAccessoires,couleurAccessoire,modelerAccessoire,lirePersonnage,personnageVierge}')();
const copie=o=>JSON.parse(JSON.stringify(o)),places=new Map(T.PLACES.map(p=>[p.id,p]));
// Catalogue : identifiants uniques, emplacement connu, un prix ou un mérite, et de quoi le montrer.
assert.strictEqual(new Set(T.ACCESSOIRES.map(a=>a.id)).size,T.ACCESSOIRES.length);
for(const a of T.ACCESSOIRES){
 assert(places.has(a.place),a.id+' sans emplacement');assert(a.prix>0||a.merite,a.id+' sans prix ni mérite');
 for(const c of a.couleurs||[])assert(/^#[0-9a-f]{6}$/.test(c),a.id+' couleur '+c);
 assert(T.MODELES[a.id]||T.TEINTES_PATIN[a.id]||places.get(a.place).effet,a.id+' sans rendu');
}
// Enregistrer puis rouvrir garde chaque accessoire et chaque couleur.
for(const a of T.ACCESSOIRES)for(const couleur of [undefined,...(a.couleurs||[]).slice(1),...(a.couleurs?['#123456']:[])]){
 const p=T.lirePersonnage({accessoires:{[a.place]:{id:a.id,...(couleur&&{couleur})}}},[]);
 assert.strictEqual(T.couleurAccessoire(p.accessoires[a.place]),couleur||a.couleurs?.[0]||'#ffffff');
 assert.deepStrictEqual(copie(T.lirePersonnage(copie(p),[])),copie(p));assert(!T.personnageVierge(p,[]),a.id+' perdu à l’enregistrement');
}
// Un fichier abîmé ne casse rien.
for(const o of [null,3,'x',[],{},{tete:null},{tete:{id:'creoles'}},{tete:{id:'inconnu'}},{tete:{id:'constructor'}},{inconnu:{id:'canard'}}])assert.strictEqual(T.lireAccessoires(o),null);
assert.deepStrictEqual(copie(T.lireAccessoires({tete:{id:'canard',couleur:'red'},lames:{id:'lames-or',couleur:'#123456'}})),{tete:{id:'canard'},lames:{id:'lames-or'}});
// Modèles : nombres finis, normales unitaires, index valides et poids raisonnable, sur coiffure basse, haute et très haute.
let max=0,n=0;
for(const id in T.MODELES)for(const h of [186,215,260]){
 const appuis={ancres:T.ANCRES,joue:Array.from({length:35},(_,i)=>[18+i*1.2,-108+i*2.8,36-i*.2]),crane:q=>q,haut:()=>h},g=T.modelerAccessoire(id,T.couleurAccessoire({id}),appuis),N=g.array.length/15;n++;
 assert(g.array.every(Number.isFinite),id+' nombre invalide');assert(g.index.every(i=>i<N)&&g.index.length%3===0,id+' index');max=Math.max(max,g.index.length/3);assert(g.index.length/3<25000,id+' trop lourd');
 const vus=new Set(g.index);for(const i of vus)assert(Math.abs(Math.hypot(...g.array.slice(15*i+3,15*i+6))-1)<.01,id+' normale '+i);
}
console.log('OK',T.ACCESSOIRES.length,'accessoires,',n,'modèles, au plus',max,'triangles');
