// La jupe portée : coupe et couture sur le corps en cours, puis mouvement lié à la lecture.
// Même instant, même image, même en reculant dans le temps. Le calcul est dans tissu.js, les couleurs dans corpsRendu.js.
const jupeVivante=(()=>{
 const modele=JUPES.petales,rendus=[],REPERE=60,uniformes={jupeC:{value:modele.couleurs.map(c=>new V(...c))},jupeF:{value:modele.finitions.map(c=>new V(...c))}};
 let porte=false,atelier=null,coupe=null,fin=null,forme=0,parcours=null,n=1e9,tissu=null,reperes=new Map(),X=null;
 const pivots=PARENT_OS.map(j=>info.rest[j]);
 const osComplets=l=>osDuCorps(l,assets.corps.anatomie).map((o,j)=>({...o,p:pivots[j]}));
 // Un autre corps : la jupe est recoupée à sa taille.
 function porter(oui,corps){
  porte=oui;for(const r of rendus){r.vu='';for(const o of r.pieces)o.visible=oui}if(!oui)return;
  atelier??=coudreJupe(modele,corpsReel);coupe=atelier.couper(corps);if(!fin){fin=affinerTissu(coupe);X=new Float64Array(3*coupe.n);for(const r of rendus)habiller(r)}
  forme++;tissu=atelier.tisser(coupe);parcours=null;
 }
 function habiller(r){
  const g=new T.BufferGeometry(),t=new Float32Array(3*fin.n);for(let i=0;i<fin.n;i++){t[3*i]=fin.uv[2*i]*modele.panneaux;t[3*i+1]=fin.uv[2*i+1];t[3*i+2]=modele.longueur(fin.uv[2*i])}
  for(const [k,v] of [['position',new Float32Array(3*fin.n)],['normal',new Float32Array(3*fin.n)],['tint',t],['finish',new Float32Array(3*fin.n)]])g.setAttribute(k,new T.BufferAttribute(v,3));
  g.setIndex(new T.BufferAttribute(fin.index,1));r.g=g;for(const o of r.pieces)o.geometry=g;
 }
 function afficher(r,X){const {position:p,normal:q}=r.g.attributes;fin.ecrire(X,p.array,q.array);p.needsUpdate=q.needsUpdate=true}
 // Un rendu : la patinoire et son reflet, ou l'aperçu au repos.
 function montrer(monde,rig,piste,u){
  const r={pieces:[],piste,vu:''};for(const m of piste?[{},{MIROIR:1}]:[{}]){const o=new T.Mesh(new T.BufferGeometry(),new T.ShaderMaterial({defines:{...m,ORNE:1,JUPE:1},uniforms:{...u,...uniformes},vertexShader:corpsV,fragmentShader:corpsF,side:T.DoubleSide}));o.frustumCulled=false;o.visible=porte;o.renderOrder=m.MIROIR?1:2;monde.add(o);r.pieces.push(o)}
  rendus.push(r);if(fin)habiller(r);
  // Aperçu immobile : le tissu tombe une fois, puis reste en place.
  if(!piste)monde.onBeforeRender=()=>{
   if(!porte)return;const l=osLus(rig),cle=forme+JSON.stringify([0,2,9].map(j=>[l[j].t,l[j].q]));if(cle===r.vu)return;r.vu=cle;
   const os=osComplets(l),t=atelier.tisser(coupe);t.placer(os);for(let i=0;i<70;i++)t.avancer(os);afficher(r,t.lire(1,X));
  };
 }
 // Avant le début du programme, le personnage arrive déjà lancé, à la même vitesse.
 function osInstant(t){
  osAu(t,0,mA);const l=Array.from({length:17},(_,j)=>({t:[...poseB.subarray(10*j,10*j+3)],q:[...poseB.subarray(10*j+3,10*j+7)],s:[...poseB.subarray(10*j+7,10*j+10)]}));
  if(t<0){const a=l[0].t.slice();osAu(.05,0,mA);const v=[0,1].map(e=>(poseB[e]-a[e])*t/.05);for(const o of l){o.t[0]+=v[0];o.t[1]+=v[1]}}
  return osComplets(l);
 }
 const mA=new M();
 // Amène la jupe à l'instant t. Après un saut dans le temps, on repart du dernier repère, ou on rejoue la seconde d'avant.
 function animer(t){
  if(!porte)return;const but=Math.ceil(t/PAS_TISSU-1e-6);
  if(parcours!==run){parcours=run;reperes.clear();n=1e9}
  if(but<n||but>n+REPERE){
   const k=Math.floor(but/REPERE)*REPERE,s=reperes.get(k);
   if(s){n=k;tissu.reprendre(s,osInstant(n*PAS_TISSU))}else if(but<n||but>n+120){n=but-120;tissu.placer(osInstant(n*PAS_TISSU))}
  }
  while(n<but){n++;tissu.avancer(osInstant(n*PAS_TISSU));if(n%REPERE===0)reperes.set(n,tissu.noter())}
  const a=Math.max(0,Math.min(1,t/PAS_TISSU-(n-1)));for(const r of rendus)if(r.piste)afficher(r,tissu.lire(a,X));
 }
 return {porter,montrer,animer};
})();
