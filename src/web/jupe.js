// Les tissus portés : jupe, voile, manches, jambes et chemises amples. Coupe et couture sur le corps en cours, puis mouvement lié à la lecture.
// Même instant, même image, même en reculant dans le temps. Le calcul est dans tissu.js, les pièces dans tenue.js, les couleurs dans corpsRendu.js.
const jupeVivante=(()=>{
 const modele=JUPES.petales,rendus=[],REPERE=60,uniformes={jupeC:{value:modele.couleurs.map(c=>new V(...c))},jupeF:{value:modele.finitions.map(c=>new V(...c))}};
 // Une pièce : {cle, k, atelier, coupe, fin, tissu, reperes, X}. Un atelier de couture sert à tous les corps.
 let pieces=[],corpsCle='',parcours=null,n=1e9;const ateliers=new Map(),poses=new Map(),pivots=PARENT_OS.map(j=>info.rest[j]);
 const garder=(m,cle,v,max)=>{m.set(cle,v);if(m.size>max)m.delete(m.keys().next().value);return v};
 const osComplets=l=>osDuCorps(l,assets.corps.anatomie).map((o,j)=>({...o,p:pivots[j]}));
 // liste : [{k,cle,coudre}]. Seules les pièces nouvelles sont recoupées ; un autre corps les recoupe toutes à sa taille.
 function porter(liste,corps,cle){
  const avant=new Map(cle===corpsCle?pieces.map(p=>[p.cle,p]):[]);corpsCle=cle;let neuf=liste.length!==pieces.length;
  pieces=liste.map(q=>{
   const deja=avant.get(q.cle);if(deja)return deja;neuf=true;
   const atelier=ateliers.get(q.cle)||garder(ateliers,q.cle,q.coudre(corpsReel),40),coupe=atelier.couper(corps),fin=affinerTissu(coupe);let tour=0;
   for(let i=0;i<coupe.S-1;i++){const a=3*(coupe.n-coupe.S+i);tour+=Math.hypot(coupe.repos[a+3]-coupe.repos[a],coupe.repos[a+4]-coupe.repos[a+1])}
   return {cle:q.cle,k:q.k,atelier,coupe,fin,tour,tissu:atelier.tisser(coupe),reperes:new Map(),X:new Float64Array(3*coupe.n)};
  });
  if(!neuf&&liste.every((q,i)=>pieces[i].cle===q.cle)&&rendus.every(r=>r.pour===pieces.map(p=>p.cle).join()+cle)){for(const r of rendus)voir(r);return}
  parcours=null;for(const r of rendus)habiller(r);
 }
 function habiller(r){
  r.vu='';r.pour=pieces.map(p=>p.cle).join()+corpsCle;while(r.toiles.length<pieces.length)r.toiles.push(toile(r));
  r.toiles.forEach((t,i)=>{
   const p=pieces[i];for(const o of t.vues)o.visible=!!p&&r.montre;if(!p||t.piece===p)return;t.piece=p;t.g?.dispose();
   const {fin,coupe}=p,g=t.g=new T.BufferGeometry(),U=new Float32Array(3*fin.n),R=new Float32Array(3*fin.n),jeu=p.k<0?modele.panneaux:1;fin.ecrire(coupe.repos,R,new Float32Array(3*fin.n));
   for(let j=0;j<fin.n;j++){U[3*j]=fin.uv[2*j]*jeu;U[3*j+1]=fin.uv[2*j+1];U[3*j+2]=coupe.long(fin.uv[2*j])}
   for(const [k,v] of [['position',new Float32Array(3*fin.n)],['normal',new Float32Array(3*fin.n)],['tint',U],['finish',R]])g.setAttribute(k,new T.BufferAttribute(v,3));
   g.setIndex(new T.BufferAttribute(fin.index,1));t.u.quelle.value=p.k;t.u.tour.value=p.tour;for(const o of t.vues)o.geometry=g;
  });voir(r);
 }
 // Un voile laisse passer la lumière : il est dessiné après le reste, l'arrière avant l'avant.
 function voir(r){for(const t of r.toiles)if(t.piece){const m=t.piece.k<0?0:composeeU.tM.value[t.piece.k].x,clair=m>4.5&&m<6.5&&t.piece.k!==RANGS_TENUE.relief;for(const o of t.vues){if(o.material.transparent!==clair){o.material.transparent=clair;o.material.depthWrite=!clair;o.material.needsUpdate=true}o.renderOrder=(o.userData.miroir?1:2)+(clair?.5:0)}}}
 function toile(r){
  const u={quelle:{value:-1},tour:{value:1}},vues=[];
  for(const m of r.piste?[{},{MIROIR:1}]:[{}]){const o=new T.Mesh(new T.BufferGeometry(),new T.ShaderMaterial({defines:{...m,ORNE:1,JUPE:1},uniforms:{...r.u,...uniformes,...u},vertexShader:corpsV,fragmentShader:corpsF,side:T.DoubleSide}));o.frustumCulled=false;o.userData.miroir=!!m.MIROIR;r.monde.add(o);vues.push(o)}
  return {u,vues,piece:null,g:null};
 }
 function afficher(t,X){const {position:p,normal:q}=t.g.attributes;t.piece.fin.ecrire(X,p.array,q.array);p.needsUpdate=q.needsUpdate=true}
 // Un rendu : la patinoire et son reflet, ou l'aperçu au repos.
 function montrer(monde,rig,piste,u){
  const r={monde,rig,piste,u,toiles:[],vu:'',pour:'',montre:true};rendus.push(r);habiller(r);
  // Aperçu immobile : le tissu tombe une fois, puis reste en place. Une forme déjà tombée est retrouvée telle quelle.
  if(!piste)monde.onBeforeRender=()=>{
   if(!pieces.length)return;const l=osLus(rig),pose=JSON.stringify([0,1,2,4,5,9].map(j=>[l[j].t,l[j].q].flat().map(v=>Math.round(v*1e4)))),cle=corpsCle+pose;if(cle===r.vu)return;r.vu=cle;let os=null;
   r.toiles.forEach(t=>{const p=t.piece;if(!p||!pieces.includes(p))return;let X=poses.get(p.cle+cle);if(!X){os??=osComplets(l);const s=p.atelier.tisser(p.coupe);s.placer(os);for(let i=0;i<70;i++)s.avancer(os);X=garder(poses,p.cle+cle,s.lire(1,new Float64Array(3*s.n)),160)}afficher(t,X)});
  };
 }
 // Avant le début du programme, le personnage arrive déjà lancé, à la même vitesse.
 function osInstant(t){
  osAu(t,0,mA);const l=Array.from({length:17},(_,j)=>({t:[...poseB.subarray(10*j,10*j+3)],q:[...poseB.subarray(10*j+3,10*j+7)],s:[...poseB.subarray(10*j+7,10*j+10)]}));
  if(t<0){const a=l[0].t.slice();osAu(.05,0,mA);const v=[0,1].map(e=>(poseB[e]-a[e])*t/.05);for(const o of l){o.t[0]+=v[0];o.t[1]+=v[1]}}
  return osComplets(l);
 }
 const mA=new M();
 // Amène les tissus à l'instant t. Après un saut dans le temps, on repart du dernier repère, ou on rejoue la seconde d'avant.
 function animer(t){
  if(!pieces.length)return;const but=Math.ceil(t/PAS_TISSU-1e-6);
  if(parcours!==run){parcours=run;for(const p of pieces)p.reperes.clear();n=1e9}
  if(but<n||but>n+REPERE){
   const k=Math.floor(but/REPERE)*REPERE,la=pieces.every(p=>p.reperes.has(k));
   if(la){n=k;const os=osInstant(n*PAS_TISSU);for(const p of pieces)p.tissu.reprendre(p.reperes.get(k),os)}else if(but<n||but>n+120){n=but-120;const os=osInstant(n*PAS_TISSU);for(const p of pieces)p.tissu.placer(os)}
  }
  while(n<but){n++;const os=osInstant(n*PAS_TISSU);for(const p of pieces){p.tissu.avancer(os);if(n%REPERE===0)p.reperes.set(n,p.tissu.noter())}}
  const a=Math.max(0,Math.min(1,t/PAS_TISSU-(n-1)));for(const p of pieces)p.tissu.lire(a,p.X);
  for(const r of rendus)if(r.piste)for(const s of r.toiles)if(s.piece&&pieces.includes(s.piece))afficher(s,s.piece.X);
 }
 return {porter,montrer,animer};
})();
