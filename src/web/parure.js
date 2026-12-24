// Accessoires portés : accroche au visage en cours, os mobiles et couleurs des patins. Modèles dans accessoires.js.
const geometrieParure=geometrie(new Float32Array(15),new Uint32Array(0));
const parure=(()=>{
 const R=visage.repos,proche=c=>{let k=0,m=1e9;for(let i=0;i<visage.n;i++){if(visage.masques[8*i+7]>.3)continue;const d=(1000*R[3*i]-c[0])**2+(1000*R[3*i+1]-c[1])**2+(1000*R[3*i+2]-c[2])**2;if(d<m){m=d;k=i}}return k};
 const ancre=Object.fromEntries(Object.entries(ANCRES).map(([k,c])=>[k,proche(c)]));
 // Chemin de la chaîne : de l'aile du nez au lobe, sur la peau la plus en dehors.
 const PAS=34,chemin=(()=>{
  const a=ANCRES.aile,b=ANCRES.lobeG,A=Math.atan2(a[0],-(a[1]+20)),B=Math.atan2(b[0],-(b[1]+20)),r=[];
  for(let i=0;i<=PAS;i++){
   const t=i/PAS,f=A+(B-A)*t,z=a[2]-5+(b[2]+1-a[2]+5)*t-13*Math.sin(Math.PI*t);let k=0,m=-1e9;
   for(let j=0;j<visage.n;j++){if(visage.masques[8*j+7]>.3||oreilleVisage.has(j)||R[3*j]<.008)continue;const x=1000*R[3*j],y=1000*R[3*j+1]+20,s=Math.hypot(x,y)-6*Math.abs(1000*R[3*j+2]-z)-260*Math.abs(Math.atan2(x,-y)-f);if(s>m){m=s;k=j}}
   r.push(k);
  }
  return r;
 })();
 const crane=(()=>{const l=[];for(let i=0;i<visage.n;i++)if(R[3*i+2]>.115&&visage.masques[8*i+7]<.3)l.push(i);return l})();
 function mesurer(){
  const p=peauVisage.getAttribute('position').array,pt=i=>[1000*p[3*i],1000*p[3*i+1],1000*p[3*i+2]];
  const bornes=a=>{const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(const i of crane)for(let k=0;k<3;k++){const v=1000*a[3*i+k];if(v<b[k])b[k]=v;if(v>b[k+3])b[k+3]=v}return b},u=bornes(R),v=bornes(p);
  const adapter=q=>[(v[0]+v[3])/2+q[0]*(v[3]-v[0])/(u[3]-u[0]),v[1]+(q[1]-u[1])*(v[4]-v[1])/(u[4]-u[1]),q[2]>110?110+(q[2]-110)*(v[5]-110)/(u[5]-110):q[2]];
  // Dessus de ce qui est vraiment dessiné autour de x,y : cheveux gardés, sinon crâne.
  const haut=(x,y,r)=>{
   let z=0;for(const i of crane){const q=pt(i);if(Math.hypot(q[0]-x,q[1]-y)<r)z=Math.max(z,q[2])}
   const b=portes.cheveux;if(b){const h=b.g.getAttribute('position').array,I=b.g.index.array,n=Math.min(I.length,b.g.drawRange.count),l=[];for(let i=0;i<n;i+=18){const j=3*I[i];if(Math.hypot(1000*h[j]-x,1000*h[j+1]-y)<r)l.push(1000*h[j+2])}if(l.length>30){l.sort((a,b)=>a-b);z=Math.max(z,l[Math.floor(l.length*.97)])}}
   return z;
  };
  const c=chemin.map(pt),dehors=c.map((q,i)=>{const s=[0,0,0];let n=0;for(let j=-3;j<=3;j++){const a=c[Math.max(0,Math.min(PAS,i+j))];n++;for(let k=0;k<3;k++)s[k]+=a[k]}return s.map(x=>x/n)}),L=pt(ancre.lobeG),A=pt(ancre.aile);
  const joue=dehors.map(q=>{const d=norme([q[0],q[1]+20,0]);return [q[0]+2.2*d[0],q[1]+2.2*d[1],q[2]]});joue[0]=[A[0]+1,A[1]-1.5,A[2]-6.8];joue[PAS]=[L[0]+2.5,L[1]-2,L[2]+2];
  return {ancres:Object.fromEntries(Object.entries(ancre).map(([k,i])=>[k,pt(i)])),joue,crane:adapter,haut};
 }
 // Patins : couleurs d'origine de chaque modèle, notées avant le premier changement.
 const origines=new WeakMap();
 function patinsDe(g){
  let o=origines.get(g);if(!o){const a=g.getAttribute('position').data.array,l=[];for(let i=0;i<a.length;i+=15){const p=partiePatin(a[i+12],a[i+2],[a[i+6],a[i+7],a[i+8]],[a[i+9],a[i+10],a[i+11]]);if(p)l.push({i,p,d:a.slice(i,i+12)})}origines.set(g,o=l)}
  return o;
 }
 const peints=new WeakMap();
 function chausser(acc){
  const l=patinsDe(modeleBrut),g=actor.geometry,cle=JSON.stringify([acc.lames,acc.bottines]);if((peints.get(g)||'[null,null]')===cle.replace('undefined','null'))return;peints.set(g,cle);
  const b=g.getAttribute('position').data,a=b.array;
  for(const {i,p,d} of l){let f=null,v=null;for(const k of ['lames','bottines'])if(TEINTES_PATIN[acc[k]?.id]?.[p]){v=acc[k];f=TEINTES_PATIN[v.id][p]}const t=f&&f(d,couleurAccessoire(v));for(let k=0;k<3;k++){a[i+6+k]=t?t.c[k]:d[6+k];a[i+9+k]=t?t.f[k]:d[9+k]}}
  b.needsUpdate=true;
 }
 let porte='',pivots={},lourds=false;const cuits=new Map();
 // Chaque scène a ses os : les trois premiers servent aux objets mobiles, les autres sont ceux du corps.
 const scenes=[];
 function brancher(monde,rig,miroir){
  const os=rig.map((m,i)=>i<3?rig[OS_TETE].clone():m),l=(miroir?[{SKATE:1,MIRROR:1},{SKATE:1}]:[{SKATE:1}]).map(d=>{const s=shade(d);s.uniforms={rig:{value:os},grip:{value:new T.Vector2()}};const o=new T.Mesh(geometrieParure,s);o.frustumCulled=false;o.renderOrder=d.MIRROR?1:2;monde.add(o);return o});
  const moi={os,rig,l};scenes.push(moi);return moi;
 }
 const piste=brancher(scene,bones,true);
 function porter(p,nu=false){
  const acc=p.accessoires||{},reel=estReel(p);chausser(!acc.bottines&&p.tenue?.pieces.collants&&formePortee(p.tenue,'collants').bottine?{...acc,bottines:{id:'bottines-collant',couleur:p.tenue.pieces.collants.a}}:acc);
  const liste=PLACES.filter(q=>acc[q.id]&&MODELES[acc[q.id].id]&&(!q.tete||reel&&!nu)).map(q=>[q,acc[q.id]]),surTete=liste.some(([q])=>q.tete);
  const c=liste.some(([,v])=>accessoire(v.id).couvre);couleursVisage.couvre.value.set((BORD[0]+4)/1000,BORD[1],c?1:0);
  const cle=JSON.stringify([liste.map(([,v])=>v),p.corps,surTete?[versionVisage,portees,cheveuxTailles]:0]);if(cle===porte)return;porte=cle;
  const appuis=surTete?mesurer():null,parts=liste.map(([q,v])=>{
   if(q.tete)return modelerAccessoire(v.id,couleurAccessoire(v),appuis);
   const k=v.id+couleurAccessoire(v)+JSON.stringify(p.corps||0);if(!cuits.has(k)){if(cuits.size>6)cuits.clear();const m=modelerAccessoire(v.id,couleurAccessoire(v),null);m.array=modelerCorps(m.array,Float32Array.from(m.array),p.corps);cuits.set(k,m)}return cuits.get(k);
  });
  const a=new Float32Array(Math.max(15,parts.reduce((n,q)=>n+q.array.length,0))),I=new Uint32Array(parts.reduce((n,q)=>n+q.index.length,0));let v=0,w=0;
  for(const q of parts){a.set(q.array,15*v);for(let i=0;i<q.index.length;i++)I[w+i]=q.index[i]+v;v+=q.array.length/15;w+=q.index.length}
  const n=geometrie(a,I);geometrieParure.dispose();for(const k of ['position','normal','tint','finish','joints'])geometrieParure.setAttribute(k,n.getAttribute(k));geometrieParure.setIndex(n.index);
  lourds=surTete;if(appuis){const t=appuis.crane([0,-6,150]);pivots={tete:[t[0]/1000,t[1]/1000,(appuis.haut(t[0],t[1],22)-7)/1000],G:appuis.ancres.lobeG.map(x=>x/1000),D:appuis.ancres.lobeD.map(x=>x/1000)}}
  for(const s of scenes)repos(s);
 }
 function repos(s){for(let i=0;i<3;i++)s.os[i].copy(s.rig[OS_TETE])}
 // Balancement calculé à partir du mouvement des dernières dixièmes de seconde : le même instant donne toujours la même image.
 const PASSE=16,H=.03,mats=Array.from({length:PASSE+2},()=>new M()),A=new V(),B=new V(),C=new V(),S=new V(),D=new V(),tour=new Q(),inverse=new Q(),un=new V(1,1,1),bas=new V(0,0,-1),m1=new M(),m2=new M(),rien=new V(),posT=new V(),tailleT=new V();
 function secousse(c,poids,cible){
  cible.set(0,0,0);for(let j=0;j<PASSE;j++){A.set(...c).applyMatrix4(mats[j]);B.set(...c).applyMatrix4(mats[j+1]);C.set(...c).applyMatrix4(mats[j+2]);A.addScaledVector(B,-2).add(C).multiplyScalar(poids(j*H)/H);cible.add(A)}return cible;
 }
 const ressort=t=>Math.exp(-3.6*t)*Math.sin(15*t)/15,douce=t=>Math.exp(-t/.07)/.07;
 const tourner=(cible,axe,q,leve=0)=>{m1.makeTranslation(...axe);if(leve)m1.elements[14]+=leve;m2.makeRotationFromQuaternion(q);cible.copy(bones[OS_TETE]).multiply(m1).multiply(m2).multiply(m1.makeTranslation(-axe[0],-axe[1],-axe[2]))};
 return {brancher,porter,
  poser(){repos(piste)},reposer(){for(const s of scenes)if(s!==piste)repos(s)},
  animer(t){
   repos(piste);if(!lourds)return;
   for(let j=0;j<PASSE+2;j++)osAu(t-j*H,OS_TETE,mats[j]);bones[OS_TETE].decompose(posT,inverse,tailleT);inverse.invert();
   // Objet de tête : il penche à l'opposé du mouvement et sautille à la réception.
   secousse(pivots.tete,ressort,S).applyQuaternion(inverse);const px=Math.max(-.42,Math.min(.42,-9*S.x)),py=Math.max(-.42,Math.min(.42,-9*S.y));
   D.set(-py,px,0);const an=D.length();if(an>1e-5)tour.setFromAxisAngle(D.divideScalar(an),an);else tour.identity();tourner(piste.os[0],pivots.tete,tour,Math.max(0,Math.min(.03,-.9*S.z)));
   // Boucles : pendues dans le sens de la pesanteur ressentie, sans traverser la joue.
   for(const [i,k,s] of [[1,'G',1],[2,'D',-1]]){
    secousse(pivots[k],douce,S).multiplyScalar(-1);S.z-=9.81;secousse(pivots[k],ressort,D);S.addScaledVector(D,-60).applyQuaternion(inverse).normalize();
    if(s*S.x<-.06)S.x=-.06*s;if(S.z>-.2)S.z=-.2;S.normalize();tourner(piste.os[i],pivots[k],tour.setFromUnitVectors(bas,S));
   }
  }
 };
})();
