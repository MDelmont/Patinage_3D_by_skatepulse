// Tenues à composer : une pièce par partie du corps, chacune ajustée ou ample. Aucun affichage ici.
// Une pièce ajustée est peinte sur la peau : on calcule sa distance au bord pour chaque sommet du corps, au repos.
// Une pièce ample est un vrai tissu (tissu.js), cousu sur le corps à sa taille. Aucune pièce n'est réservée à qui que ce soit.
const PARTIES_TENUE=[['haut','Haut'],['manches','Manches'],['bas','Bas'],['jupe','Jupe'],['voile','Voiles'],['taille','Ceinture'],['gants','Gants']];
// Rang de chaque pièce dans les tableaux du rendu. L'empiècement est la fine maille posée au-dessus de l'encolure.
const RANGS_TENUE={haut:0,manches:1,bas:2,gants:3,taille:4,illusion:5,jupe:6,voile:7},PEINTES=6,DESSUS=[3,4,1,0,2,5];
const LIBRE=.5,GAUCHE_DROITE=[['deux','Les deux'],['gauche','Gauche'],['droite','Droite']];
const MATIERES_TENUE=[['mat','Mat'],['satin','Satin'],['velours','Velours'],['metal','Métal'],['paillettes','Paillettes'],['voile','Voile transparent'],['resille','Résille']];
const MOTIFS_TENUE=[['uni','Uni'],['rayures','Rayures'],['chevrons','Chevrons'],['vagues','Vagues'],['flammes','Flammes'],['eclats','Éclats'],['losanges','Losanges'],['aquarelle','Aquarelle'],['galaxie','Galaxie'],['dentelle','Dentelle'],['plumes','Plumes'],['arabesques','Arabesques']];
const DEGRADES_TENUE=[['bas','Vers le bas'],['biais','En biais'],['cotes','Vers les côtés'],['moities','Deux moitiés']];
const STRASS_TENUE=[['','Aucun'],['semis','Semés'],['pluie','Pluie du haut'],['montee','Montée du bas'],['bord','Le long des bords'],['lignes','En lignes'],['eclat','Éclat'],['arabesques','Arabesques']];
// --- Formes. « fin » : hauteur du bord bas au repos, en mètres depuis le bassin. « tissu » : la partie ample. ---
const ell=(x,z,w,d,zt)=>{const a=x/w,b=(Math.min(z,zt)-zt)/d;return z>zt?Math.abs(x)-w:(Math.hypot(a,b)-1)*Math.min(w,d)};
const pointeV=(x,z,bas,w,h=.56)=>{const k=w/(h-bas);return (Math.abs(x)-(z-bas)*k)/Math.hypot(1,k)};
const bustier=(x,z)=>.372+.020*Math.sin(Math.min(1,Math.abs(x)/.105)*Math.PI)-z,DOS_ROND=(x,z)=>ell(x,z,.085,.045,.55);
const FORMES_TENUE={
 haut:[
  {id:'rond',nom:'Col rond',devant:(x,z)=>ell(x,z,.085,.095,.55),dos:DOS_ROND},
  {id:'montant',nom:'Col montant',devant:(x,z)=>.572-z,dos:(x,z)=>.572-z},
  {id:'bateau',nom:'Col bateau',devant:(x,z)=>ell(x,z,.135,.062,.555),dos:(x,z)=>ell(x,z,.135,.062,.555)},
  {id:'v',nom:'Col en V',devant:(x,z)=>pointeV(x,z,.30,.085),dos:DOS_ROND},
  {id:'coeur',nom:'Bustier',devant:bustier,dos:(x,z)=>.335-z},
  {id:'bretelles',nom:'Bretelles',devant:(x,z)=>Math.max(bustier(x,z),.011-Math.abs(Math.abs(x)-.092)),dos:(x,z)=>Math.max(.31-z,.011-Math.abs(Math.abs(x)-.092))},
  {id:'epaule',nom:'Une épaule',devant:(x,z)=>.80*x-.60*(z-.445)+.045,dos:(x,z)=>.80*x-.60*(z-.445)+.045,cote:true},
  {id:'dosnu',nom:'Dos nu',devant:(x,z)=>.572-z,dos:(x,z)=>Math.min(.572-z,(Math.hypot(x/.088,(z-.35)/.165)-1)*.088)},
  {id:'chemise',nom:'Chemise ample',ample:true,devant:(x,z)=>pointeV(x,z,.36,.075),dos:DOS_ROND,tissu:{h0:.345,h1:.112,fin:true,tendu:1.10,ample:(o,v)=>(.012+.040*Math.sin(Math.PI*Math.min(1,v*1.05)))*(1-.45*Math.abs(o)),S:44,rangs:12}},
  {id:'tunique',nom:'Tunique ample',ample:true,devant:(x,z)=>ell(x,z,.085,.095,.55),dos:DOS_ROND,tissu:{h0:.345,h1:-.13,ample:(o,v)=>(.004+.055*v)*(1-.25*Math.abs(o)),S:44,rangs:19}}
 ],
 manches:[
  {id:'longues',nom:'Longues',fin:-.085},{id:'pointe',nom:'Sur la main',fin:-.085,pointe:true},{id:'troisquarts',nom:'Trois-quarts',fin:.07},{id:'courtes',nom:'Courtes',fin:.31},{id:'froides',nom:'Épaules nues',fin:-.085,haut:.365},
  {id:'droites',nom:'Amples droites',ample:true,fin:-.02,tissu:{h1:-.06,ample:(o,v)=>.010+.024*Math.sqrt(v),S:20,rangs:16}},
  {id:'bouffantes',nom:'Bouffantes',ample:true,fin:-.085,tissu:{h1:-.065,fin:true,tendu:1.10,ample:(o,v)=>.008+.052*Math.sin(Math.PI*Math.pow(v,1.5)),S:24,rangs:17}},
  {id:'evasees',nom:'Évasées',ample:true,fin:.17,tissu:{h1:-.07,ample:(o,v)=>.006+.115*v*v,S:26,rangs:17}},
  {id:'ballon',nom:'Ballon court',ample:true,fin:.27,tissu:{h1:.26,fin:true,tendu:1.22,ample:(o,v)=>.008+.050*Math.sin(Math.PI*v),S:24,rangs:9}},
  {id:'volant',nom:'Volant court',ample:true,fin:.36,tissu:{h1:.235,ample:(o,v)=>.004+.085*v,S:28,rangs:8}}
 ],
 bas:[
  {id:'pantalon',nom:'Pantalon ajusté',fin:-.84},{id:'corsaire',nom:'Corsaire',fin:-.54},{id:'short',nom:'Short',fin:-.24},{id:'shorty',nom:'Shorty',fin:-.125},
  {id:'droit',nom:'Ample droit',ample:true,fin:-.84,tissu:{h1:-.825,ample:(o,v)=>.008+.030*Math.sqrt(v),S:28,rangs:22}},
  {id:'large',nom:'Très large',ample:true,fin:-.84,tissu:{h1:-.825,ample:(o,v)=>.010+.085*v,S:32,rangs:22}},
  {id:'patte',nom:'Évasé au genou',ample:true,fin:-.84,tissu:{genou:true,h1:-.83,ample:(o,v)=>.004+.075*v,S:26,rangs:13}},
  {id:'bouffant',nom:'Bouffant',ample:true,fin:-.84,tissu:{h1:-.76,fin:true,tendu:1.06,ample:(o,v)=>.010+.060*Math.sin(Math.PI*Math.pow(v,.9)),S:30,rangs:20}}
 ],
 jupe:[
  {id:'petales',nom:'Pétales',ample:true,jupe:{...JUPES.petales}},
  {id:'cercle',nom:'Courte',ample:true,jupe:{S:72,rangs:11,ampleur:.80,longueur:()=>.21}},
  {id:'flammes',nom:'En pointes',ample:true,jupe:{S:84,rangs:12,ampleur:.70,longueur:x=>.135+.115*Math.abs((x*14)%1*2-1)}},
  {id:'basque',nom:'Basque',ample:true,jupe:{S:64,rangs:7,ampleur:.62,longueur:x=>.105+.03*Math.sin(2*Math.PI*x)}},
  {id:'asymetrique',nom:'Asymétrique',ample:true,jupe:{S:72,rangs:16,ampleur:.66,longueur:x=>.30+.17*Math.cos(2*Math.PI*(x-.06))}},
  {id:'plongeante',nom:'Plongeante',ample:true,jupe:{S:72,rangs:16,ampleur:.66,longueur:x=>.31+.17*Math.sin(2*Math.PI*x)}},
  {id:'milongue',nom:'Mi-longue',ample:true,jupe:{S:72,rangs:16,ampleur:.60,longueur:()=>.42}},
  {id:'ouverte',nom:'Ouverte devant',ample:true,jupe:{S:60,rangs:18,ampleur:.55,ouvert:true,de:-.10,a:.60,longueur:x=>.36+.22*Math.sin(Math.PI*x)}}
 ],
 voile:[
  {id:'cape',nom:'Cape',ample:true,jupe:{S:38,rangs:16,ampleur:.34,ouvert:true,de:.08,a:.42,h:.452,longueur:x=>.44+.05*Math.sin(Math.PI*x)}},
  {id:'epaule',nom:'Drapé d’épaule',ample:true,cote:true,jupe:{S:30,rangs:13,ampleur:.42,ouvert:true,de:-.14,a:.20,h:.440,longueur:x=>.07+.25*Math.pow(Math.sin(Math.PI*x),.75)}},
  {id:'echarpe',nom:'Écharpe',ample:true,cote:true,jupe:{S:14,rangs:22,ampleur:.18,ouvert:true,de:.13,a:.225,h:.452,longueur:x=>.66+.08*x}},
  {id:'traine',nom:'Traîne',ample:true,jupe:{S:34,rangs:20,ampleur:.42,ouvert:true,de:.07,a:.43,h:.10,longueur:x=>.56+.08*Math.sin(Math.PI*x)}}
 ],
 taille:[
  {id:'fine',nom:'Fine',demi:()=>.010,z:()=>.105},{id:'large',nom:'Large',demi:()=>.034,z:()=>.112},{id:'pointe',nom:'En pointe',demi:x=>.016+.034*Math.max(0,1-Math.abs(x)/.10),z:x=>.110},{id:'drapee',nom:'Drapée en biais',demi:()=>.030,z:x=>.105-.30*x},{id:'corselet',nom:'Corselet',demi:x=>.065+.022*Math.max(0,1-Math.abs(x)/.09),z:()=>.150}
 ],
 gants:[
  {id:'courts',nom:'Courts',haut:-.055},{id:'longs',nom:'Longs',haut:.22},{id:'avant',nom:'Avant-bras',haut:.10},{id:'mitaines',nom:'Mitaines',haut:-.02,doigts:true},{id:'mitaineslongues',nom:'Mitaines longues',haut:.20,doigts:true}
 ]
};
const formeTenue=(partie,id)=>FORMES_TENUE[partie].find(f=>f.id===id);
// Réglages possibles, selon la forme.
const aCote=(partie,f)=>partie==='manches'||partie==='gants'||partie==='bas'||!!f.cote;
const aLongueur=(partie,f)=>!!f.jupe||(partie==='manches'||partie==='bas'||partie==='gants')&&!(f.tissu?.fin)||f.id==='tunique';
const HEXA=/^#[0-9a-f]{6}$/i;
// --- Lecture d'une sauvegarde : tout ce qui est inconnu ou hors limites est écarté. ---
function lirePieceTenue(partie,o){
 const f=o&&typeof o==='object'&&formeTenue(partie,o.forme);if(!f)return null;const r={forme:f.id},hexa=v=>typeof v==='string'&&HEXA.test(v)?v.toLowerCase():null,dans=(l,v)=>l.some(([k])=>k===v)?v:null;
 r.a=hexa(o.a)||'#1a1a24';if(hexa(o.b)){r.b=hexa(o.b);r.degrade=dans(DEGRADES_TENUE,o.degrade)||'bas'}if(hexa(o.c))r.c=hexa(o.c);
 r.matiere=dans(MATIERES_TENUE,o.matiere)||'satin';const m=dans(MOTIFS_TENUE,o.motif);if(m&&m!=='uni')r.motif=m;if(o.galon===true)r.galon=true;if(partie==='haut'&&o.illusion===true)r.illusion=true;
 if(aCote(partie,f)&&(o.cote==='gauche'||o.cote==='droite'))r.cote=o.cote;
 for(const k of ['longueur','ampleur','echelle'])if(Number.isFinite(o[k])){const v=Math.max(0,Math.min(1,Math.round(100*o[k])/100));if(v!==LIBRE)r[k]=v}
 const s=o.strass&&dans(STRASS_TENUE,o.strass.motif);if(s){r.strass={motif:s,couleur:hexa(o.strass.couleur)||'#ffffff'};for(const k of ['densite','taille'])if(Number.isFinite(o.strass[k])){const v=Math.max(0,Math.min(1,Math.round(100*o.strass[k])/100));if(v!==LIBRE)r.strass[k]=v}}
 return r;
}
function lireTenue(o){
 if(!o||typeof o!=='object'||!o.pieces||typeof o.pieces!=='object')return null;const r={pieces:{}};
 for(const [k] of PARTIES_TENUE){const p=lirePieceTenue(k,o.pieces[k])||(k==='haut'?lirePieceTenue(k,{forme:'rond'}):null);if(p)r.pieces[k]=p}
 if(typeof o.id==='string'&&/^[a-z0-9-]{1,60}$/.test(o.id))r.id=o.id;if(typeof o.nom==='string'&&o.nom.trim())r.nom=o.nom.trim().slice(0,40);return r;
}
// Une tunique passe par-dessus la taille : avec une jupe, elle se rentre comme une chemise.
const formePortee=(t,partie)=>{const p=t.pieces[partie];if(!p)return null;return formeTenue(partie,partie==='haut'&&p.forme==='tunique'&&t.pieces.jupe?'chemise':p.forme)};
const cotes=p=>p.cote==='gauche'?[1]:p.cote==='droite'?[-1]:[1,-1];
const allonger=(f,p)=>.60+.80*(p.longueur??LIBRE);
// Sous un tissu transparent, rien n'est peint sur le bras ni la jambe : la peau se voit.
const CLAIRS=['voile','resille'];
const finDe=(partie,f,p)=>{if(f.tissu&&CLAIRS.includes(p.matiere))return partie==='bas'?f.tissu.genou?-.40:-.10:.385;const d=((p.longueur??LIBRE)-LIBRE)*(partie==='bas'?.5:.30);return Math.max(partie==='bas'?-.86:-.095,Math.min(partie==='bas'?-.07:f.tissu?.34:.44,(f.fin??0)-d))};
const hautGants=(f,p)=>Math.max(-.075,Math.min(.33,f.haut+((p.longueur??LIBRE)-LIBRE)*.24));
// --- Pièces peintes : distance au bord en mètres, positive à l'intérieur. Six valeurs par sommet. ---
function reposTenue(c){
 if(c.reposTenue)return c.reposTenue;const {position:P,normale:N}=formeReelle(c,null),n=c.total,bras=new Float32Array(n);
 // Ligne d'emmanchure : le milieu entre le poids du bras et une verticale à l'épaule.
 for(let v=0;v<n;v++){const w=(c.qui[2*v+1]-.5)*.12,t=lisse(.38,.43,P[3*v+2]);bras[v]=w*(1-t)+Math.max(-.06,Math.min(.06,Math.abs(P[3*v])-.150))*t}
 return c.reposTenue={P,N,bras};
}
function bordsTenue(c,t){
 const {P,bras}=reposTenue(c),n=c.total,B=new Float32Array(PEINTES*n).fill(-1),{haut,manches,bas,gants,taille,jupe}=t.pieces,fh=formePortee(t,'haut'),fm=formePortee(t,'manches'),fb=formePortee(t,'bas'),fg=formePortee(t,'gants'),ft=formePortee(t,'taille');
 const miroir=haut.cote==='droite'?-1:1,porte=(p,s)=>!p.cote||p.cote===(s>0?'gauche':'droite'),nue=manches?0:.012;
 for(let v=0;v<n;v++){
  const x=P[3*v],y=P[3*v+1],z=P[3*v+2],s=x<0?-1:1,b=bras[v],o=PEINTES*v,X=x*miroir,ax=Math.abs(x);
  if(b<.0599||z>.30){
   // Devant et dos se rejoignent sur l'épaule.
   const q=lisse(-.022,.022,y),col=fh.devant(X,z)*(1-q)+fh.dos(X,z)*q,culotte=.72*(z-(q>.5?-.118:-.108)-(q>.5?.56:.74)*Math.max(0,ax-.012));
   const sous=bas?z-(fh.id==='tunique'?-.045:.098):culotte,emm=-b-(manches&&porte(manches,s)&&!fm.haut?0:nue||.012);
   B[o]=Math.min(col,emm,sous);
   if(haut.illusion)B[o+5]=Math.min(.566-z,-b,sous);
   if(bas){let d=.108-z;const fin=finDe('bas',fb,bas);d=Math.min(d,porte(bas,s)?z-fin:Math.max(culotte,-1),-b);B[o+2]=d}
   if(taille)B[o+4]=Math.min(ft.demi(x)*(.6+.8*(taille.ampleur??LIBRE))-Math.abs(z-ft.z(x)),-b);
  }
  if(b>-.0599){
   if(manches&&porte(manches,s)){let d=Math.min(b,z-finDe('manches',fm,manches));if(fm.haut)d=Math.min(d,fm.haut-z);if(fm.pointe&&z<.02)d=Math.min(b,z+.135-1.1*Math.max(0,Math.abs(y+.005)-.012));B[o+1]=d}
   if(gants&&porte(gants,s)){let d=Math.min(b,hautGants(fg,gants)-z);if(fg.doigts)d=Math.min(d,z+.150);B[o+3]=d}
  }
 }
 return B;
}
// Pièce visible sur un sommet, ou -1 sur la peau nue.
const pieceEn=(B,v)=>{for(const k of DESSUS)if(B[PEINTES*v+k]>0)return k;return -1};
// Étendue de chaque pièce, du haut vers le bas, pour les dégradés.
function etenduesTenue(t){
 const {bas,manches,gants,jupe,voile}=t.pieces;return [[.56,formePortee(t,'haut').id==='tunique'?-.13:bas?.10:-.06],[.47,manches?finDe('manches',formePortee(t,'manches'),manches):0],[.10,bas?finDe('bas',formePortee(t,'bas'),bas):-.8],[gants?hautGants(formePortee(t,'gants'),gants):0,-.24],[.15,.07],[.56,.30],[.10,-.10],[.45,0]];
}
// Au-dessous de cette hauteur, une pièce ample cache la peau peinte : pas de strass dessous.
function cacheTenue(t){const r=Array(PEINTES).fill(-9);for(const k of ['haut','manches','bas']){const f=formePortee(t,k);if(f?.tissu)r[RANGS_TENUE[k]]=k==='haut'?f.tissu.h0:k==='manches'?.42:f.tissu.genou?-.42:-.09}return r}
// --- Strass : de petites pierres posées sur la peau peinte, à leur place sur tous les corps. ---
const STRASS_MAX=3200;
function semerStrass(c,t,B){
 const {P}=reposTenue(c),I=c.tris,E=etenduesTenue(t),cache=cacheTenue(t),sorties=[],cases=new Map(),noms=Object.keys(RANGS_TENUE);let graine=7;
 const alea=()=>{graine=graine*16807%2147483647;return graine/2147483647},pieces=noms.slice(0,PEINTES).map((k,i)=>k==='illusion'?(t.pieces.haut.illusion&&t.pieces.haut.strass?{strass:t.pieces.haut.strass}:null):t.pieces[k]);
 function poser(tri,w,k,r,ecart){
  if(sorties.length>=4*STRASS_MAX)return;const p=[0,1,2].map(e=>w[0]*P[3*I[tri]+e]+w[1]*P[3*I[tri+1]+e]+w[2]*P[3*I[tri+2]+e]);if(p[2]<cache[k]||p[2]<-.80)return;
  const pas=.009,q=p.map(v=>Math.floor(v/pas));for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let d=-1;d<2;d++)for(const s of cases.get([q[0]+a,q[1]+b,q[2]+d].join())||[])if((s[0]-p[0])**2+(s[1]-p[1])**2+(s[2]-p[2])**2<Math.min(ecart,s[3])**2)return;
  const cle=q.join();if(!cases.has(cle))cases.set(cle,[]);cases.get(cle).push([...p,ecart]);sorties.push({t:tri,w,k,r});
 }
 const grosseur=s=>.0011+.0016*(s.taille??LIBRE),dense=s=>.35+1.3*(s.densite??LIBRE);
 // Suit une courbe de niveau à travers les triangles, une pierre à la fois.
 function ligne(k,f,niveau,r,ecart){
  for(let i=0;i<I.length;i+=3){const A=[f(I[i]),f(I[i+1]),f(I[i+2])];if(A.some(v=>v===null))continue;const S=[];for(let e=0;e<3;e++){const a=A[e]-niveau,b=A[(e+1)%3]-niveau;if(a>0!==b>0){const w=[0,0,0],u=a/(a-b);w[e]=1-u;w[(e+1)%3]=u;S.push(w)}}
   if(S.length===2)for(const u of [.15,.5,.85]){const w=S[0].map((v,e)=>v+(S[1][e]-v)*u);if(pieceEn(B,I[i+w.indexOf(Math.max(...w))])===k)poser(i,w,k,r,ecart)}}
 }
 for(let k=0;k<PEINTES;k++){
  const s=pieces[k]?.strass;if(!s)continue;const r=grosseur(s),d=dense(s),bord=v=>B[PEINTES*v+k],[h0,h1]=E[k],ici=v=>bord(v)>.002;
  if(s.motif==='bord'){ligne(k,bord,.005,r,2.5*r/Math.min(1.1,d));if(d>.9)ligne(k,bord,.005+2.8*r,r*.72,3.4*r/d);continue}
  if(s.motif==='lignes'){const g=k===1||k===3||k===2;for(let q=0;q<5;q++)ligne(k,v=>{const x=Math.abs(P[3*v]),y=P[3*v+1],z=P[3*v+2];return ici(v)?g?Math.atan2(y+.004,x-(k===2?.085:.175))+.35*Math.sin(z*18):x+.014*Math.sin(z*24+q)-.3*Math.max(0,.10-z):null},g?-2.4+1.2*q:.014+.027*q,r*(q%2?.75:1),3*r/d);continue}
  if(s.motif==='arabesques'){for(const [n,e] of [[.0,1],[.62,.7],[-.62,.7]])ligne(k,v=>{const x=Math.abs(P[3*v]),y=P[3*v+1],z=P[3*v+2];return ici(v)?Math.sin(46*x+2.4*Math.sin(31*z+1))+Math.sin(38*z+2.2*Math.sin(41*x)+30*y):null},n,r*e,3.1*r/d);continue}
  for(let i=0;i<I.length;i+=3){
   const a=3*I[i],b=3*I[i+1],g=3*I[i+2];if(pieceEn(B,I[i])!==k)continue;
   const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[g]-P[a],vy=P[g+1]-P[a+1],vz=P[g+2]-P[a+2],aire=.5*Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx),x=P[a],y=P[a+1],z=P[a+2],h=Math.max(0,Math.min(1,(h0-z)/(h0-h1)));
   let w=.16;if(s.motif==='pluie')w=.02+.95*(1-h)**2.6;else if(s.motif==='montee')w=.02+.95*h**2.6;
   else if(s.motif==='eclat'){const [cx,cz]=k===0||k===5?[.055,.40]:k===2?[.10,-.02]:[.175,(h0+h1)/2],X=k===0||k===5?x:Math.abs(x),l=Math.hypot(X-cx,z-cz),u=Math.atan2(z-cz,X-cx);w=(y<.02||k===1?1:.15)*Math.exp(-l*9)*(.18+Math.pow(Math.abs(Math.cos(4.5*u+.4)),6)*1.5)}
   const attendu=aire*26000*d*w;for(let q=Math.floor(attendu)+(alea()<attendu%1?1:0);q>0;q--){let e=alea(),f=alea();if(e+f>1){e=1-e;f=1-f}const petit=.62+.55*alea();poser(i,[1-e-f,e,f],k,r*petit,2.3*r*petit+.0007)}
  }
 }
 // Trop de pierres : on en retire partout autant.
 let reste=STRASS_MAX;return sorties.length<=STRASS_MAX?sorties:sorties.filter((_,i)=>alea()*(sorties.length-i)<reste&&reste-->0);
}
// Chaque pierre : six facettes autour d'une pointe. Elle garde ses os et suit la surface du corps.
function taillerStrass(c,t,B){
 const L=semerStrass(c,t,B),n=L.length,SF=18,os=new Uint8Array(4*SF*n),poids=new Float32Array(4*SF*n),qui=new Uint8Array(n);
 L.forEach((s,i)=>{const o=osDe(c,s);qui[i]=s.k===5?0:s.k;for(let v=0;v<SF;v++)for(let e=0;e<4;e++){os[4*(SF*i+v)+e]=o[e][0];poids[4*(SF*i+v)+e]=o[e][1]}});
 return {n,m:SF*n,os,poids,qui,placer({position:P,normale:N},pos,nor){
  L.forEach((s,i)=>{const S=[0,0,0],Z=[0,0,0];s.w.forEach((w,k)=>{const v=3*c.tris[s.t+k];for(let e=0;e<3;e++){S[e]+=w*P[v+e];Z[e]+=w*N[v+e]}});const l=Math.hypot(...Z)||1;for(let e=0;e<3;e++)Z[e]/=l;
   let X=[-Z[1],Z[0],0],m=Math.hypot(...X);if(m<1e-3){X=[1,0,0];m=1}X=X.map(v=>v/m);const Y=[Z[1]*X[2]-Z[2]*X[1],Z[2]*X[0]-Z[0]*X[2],Z[0]*X[1]-Z[1]*X[0]],r=s.r,tour=i*1.7;
   for(let f=0;f<6;f++){const a=tour+f*Math.PI/3,b=a+Math.PI/3,mi=(a+b)/2,Q=[[Math.cos(a)*r,Math.sin(a)*r,.0002],[Math.cos(b)*r,Math.sin(b)*r,.0002],[0,0,.75*r]],n0=[Math.cos(mi)*.62,Math.sin(mi)*.62,.785];
    Q.forEach((q,k)=>{const o=3*(18*i+3*f+k);for(let e=0;e<3;e++){pos[o+e]=S[e]+X[e]*q[0]+Y[e]*q[1]+Z[e]*q[2];nor[o+e]=X[e]*n0[0]+Y[e]*n0[1]+Z[e]*n0[2]}})}
  });
 }};
}
// Les quatre os qui portent un point de la surface.
function osDe(c,r){const m=new Map();r.w.forEach((w,k)=>{const v=4*c.tris[r.t+k];for(let e=0;e<4;e++)if(c.poids4[v+e]>0)m.set(c.os4[v+e],(m.get(c.os4[v+e])||0)+w*c.poids4[v+e])});const l=[...m].sort((x,y)=>y[1]-x[1]).slice(0,4),s=l.reduce((t,e)=>t+e[1],0);while(l.length<4)l.push([0,0]);return l.map(([j,w])=>[j,w/s])}
// --- Pièces amples. ---
const rayonNeutre=c=>{const {P}=reposTenue(c);return c.sondeNeutre??=sonde((i,k)=>P[3*i+k],c.tris,t=>c.partie[c.tris[t]])};
// Un tube autour d'un bras, d'une jambe ou du buste. o : 1 vers l'extérieur du corps, -1 vers l'intérieur.
function coudreTube(c,{membre,S,rangs,h0,h1,ample,fin,tendu,peau}){
 const rayon=rayonNeutre(c),{P}=reposTenue(c),axe=AXES[membre],cote=axe<0?-1:1,n=S*rangs,points=[],os4=new Uint8Array(4*n),poids4=new Float32Array(4*n),uv=new Float32Array(2*n),index=[];
 for(let j=0;j<rangs;j++)for(let i=0;i<S;i++){
  const v=j/(rangs-1),a=2*Math.PI*i/S,o=Math.cos(a),dir=[o*cote,Math.sin(a)],u=Math.atan2(dir[1],dir[0]),hv=h0(o)*(1-v)+h1*v,h=membre?hv:Math.max(.02,hv),k=S*j+i;let r=null,d=0;
  for(;!r&&d<.16;d+=.008)r=rayon([membre],axe,u,h+(v>.5?d:-d));if(!r)throw Error('Couture hors du corps : '+membre+' '+h.toFixed(3));
  points.push({r,dir,e:ample(membre?o:o,v),z:(v>.5&&d>.008?-(d-.008):0)+hv-h});osDe(c,r).forEach(([b,w],e)=>{os4[4*k+e]=b;poids4[4*k+e]=w});uv[2*k]=i/S;uv[2*k+1]=v;
  if(j){const a=S*(j-1)+i,b=S*(j-1)+(i+1)%S,d=S*j+(i+1)%S;(i+j)%2?index.push(a,k,b,b,k,d):index.push(a,k,d,a,d,b)}
 }
 const touche=peauTouchee({position:P,os4:c.os4,poids4:c.poids4,choisir:v=>peau(c.partie[v],P[3*v],P[3*v+2])},.020),bords=fin?[...Array(S).keys(),...Array.from({length:S},(_,i)=>n-S+i)]:[...Array(S).keys()],bo=Uint8Array.from(bords.flatMap(k=>[...os4.subarray(4*k,4*k+4)])),bp=Float32Array.from(bords.flatMap(k=>[...poids4.subarray(4*k,4*k+4)]));
 return {
  couper({position:Q,normale:N}){
   const repos=new Float32Array(3*n),place=new Float32Array(3*n),sens=new Float32Array(3*n),loin=new Float32Array(n);points.forEach(({r,dir,e,z},k)=>{for(let q=0;q<3;q++){let s=0;r.w.forEach((w,m)=>{const v=3*c.tris[r.t+m];s+=w*(Q[v+q]+.003*N[v+q])});repos[3*k+q]=s+(q<2?dir[q]*e:z);place[3*k+q]=s+(q<2?0:z);sens[3*k+q]=q<2?dir[q]:0}loin[k]=.03+1.7*e+.05*Math.floor(k/S)/(rangs-1)});
   touche.former(Q,N);const l=Math.abs(repos[3*(n-S)+2]-repos[2]);return {S,rangs,n,repos,uv,fin,tendu,index:Uint32Array.from(index),long:()=>l,bord:Float32Array.from(bords.flatMap(k=>[...repos.subarray(3*k,3*k+3)])),guide:{loin,poser:(os,G,D)=>peauPosee(os,place,sens,os4,poids4,n,G,D)},debut:(os,X)=>peauPosee(os,repos,null,os4,poids4,n,X,null)};
  },
  tisser:coupe=>creerTissu(coupe,touche,(os,sortie)=>peauPosee(os,coupe.bord,null,bo,bp,bords.length,sortie,null))
 };
}
// Jupes et voiles : une ligne de couture, puis le tissu tombe. de, a : part du tour, 0 à gauche, un quart derrière.
function coudrePan(c,m,miroir=1){
 const rayon=rayonNeutre(c),{P}=reposTenue(c),S=m.S||m.panneaux*m.parPanneau,h=m.h??m.taille??.10,points=[],os4=new Uint8Array(4*S),poids4=new Float32Array(4*S),loin=Math.max(...Array.from({length:33},(_,i)=>m.longueur(i/32)));
 for(let i=0;i<S;i++){const x=m.ouvert?i/(S-1):i/S,a=2*Math.PI*(m.ouvert?m.de+(m.a-m.de)*x:x),dir=[Math.cos(a)*miroir,Math.sin(a)],u=Math.atan2(dir[1],dir[0]);let r=null;for(let d=0;!r&&d<.12;d+=.008)r=rayon(h>.2?[0,3,4]:[0,1,2],0,u,h-d);if(!r)throw Error('Couture hors du corps : pan');points.push([r,dir]);osDe(c,r).forEach(([b,w],e)=>{os4[4*i+e]=b;poids4[4*i+e]=w})}
 const bas=h-loin-.06,touche=peauTouchee({position:P,os4:c.os4,poids4:c.poids4,choisir:v=>P[3*v+2]<h+.10&&P[3*v+2]>bas&&(h>.2||c.partie[v]<3)},h-bas>.4?.024:.018);
 return {
  couper({position:Q,normale:N}){
   const taille=[],bord=new Float32Array(3*S);points.forEach(([r,dir],i)=>{const q=[0,0,0];r.w.forEach((w,k)=>{const v=3*c.tris[r.t+k];for(let e=0;e<3;e++)q[e]+=w*(Q[v+e]+.004*N[v+e])});bord.set(q,3*i);taille.push(...q,...dir)});
   touche.former(Q,N);const o=couperJupe({taille,rangs:m.rangs,longueur:m.longueur,ampleur:m.ampleur,ouvert:m.ouvert});
   // Une cape part du buste : elle le suit dès le départ.
   const W4=new Uint8Array(4*o.n),w4=new Float32Array(4*o.n);for(let k=0;k<o.n;k++)for(let e=0;e<4;e++){W4[4*k+e]=os4[4*(k%S)+e];w4[4*k+e]=poids4[4*(k%S)+e]}
   return {...o,long:m.longueur,bord,...(h>.2?{debut:(os,X)=>peauPosee(os,o.repos,null,W4,w4,o.n,X,null)}:{})};
  },
  tisser:coupe=>creerTissu(coupe,touche,(os,sortie)=>peauPosee(os,coupe.bord,null,os4,poids4,S,sortie,null))
 };
}
// Tous les tissus d'une tenue. cle change seulement quand il faut recouper.
function tissusTenue(t){
 const r=[],ajout=(partie,cote,cle,coudre)=>r.push({k:RANGS_TENUE[partie],cote,cle:partie+cote+cle,coudre}),ampl=p=>.35+1.3*(p.ampleur??LIBRE);
 for(const partie of ['haut','manches','bas']){
  const p=t.pieces[partie],f=formePortee(t,partie),x=f?.tissu;if(!x)continue;const a=ampl(p),l=aLongueur(partie,f)?((p.longueur??LIBRE)-LIBRE):0,ample=(o,v)=>x.ample(o,v)*a*lisse(0,.24,v),suite=f.id+a+'/'+l;
  if(partie==='haut')ajout(partie,0,suite,c=>coudreTube(c,{...x,membre:0,h0:()=>x.h0,h1:x.h1-l*.30,ample,peau:(q,X,z)=>(q===0||!x.fin&&q<3)&&z<.42&&z>x.h1-l*.3-.08}));
  else for(const s of cotes(p)){
   const m=partie==='bas'?s>0?1:2:s>0?3:4;
   if(partie==='manches')ajout(partie,s,suite,c=>coudreTube(c,{...x,membre:m,h0:o=>.405+.052*o,h1:Math.max(-.10,Math.min(.27,x.h1-l*.22)),ample:(o,v)=>ample(o,v)*(o<0?1+.35*o*(1-v):1),peau:(q,X,z)=>q===m||q===0&&X*s>.03&&z>-.12&&z<.36}));
   else ajout(partie,s,suite,c=>coudreTube(c,{...x,membre:m,h0:x.genou?()=>-.40:o=>-.085+.030*o,h1:Math.max(-.84,x.h1-l*.5),ample:(o,v)=>ample(o,v)*(o<0?1+.62*o:1),peau:q=>q===m}));
  }
 }
 for(const partie of ['jupe','voile']){
  const p=t.pieces[partie],f=formePortee(t,partie);if(!f)continue;const m=f.jupe,l=allonger(f,p),a=Math.min(.96,m.ampleur*(.55+.9*(p.ampleur??LIBRE)));
  const nom=f.id+l+'/'+a,base={...m,ampleur:a,longueur:x=>m.longueur(x)*l};ajout(partie,p.cote==='droite'?-1:1,nom,c=>coudrePan(c,base,p.cote==='droite'?-1:1));
 }
 return r;
}
// --- Nombres lus par le rendu. ---
const versLineaire=hex=>[1,3,5].map(i=>{const v=parseInt(hex.slice(i,i+2),16);return v>10?((v/255+.055)/1.055)**2.4:v/3294.6});
function nombresTenue(t){
 const rang=(l,v)=>Math.max(0,l.findIndex(([k])=>k===v)),noms=Object.keys(RANGS_TENUE),E=etenduesTenue(t),r={A:[],B:[],C:[],G:[],M:[],S:[],H:E};
 for(const k of noms){
  const haut=t.pieces.haut,p=k==='illusion'?{a:haut.a,matiere:'voile',illusion:true}:t.pieces[k]||{a:'#000000',matiere:'mat'},s=p.strass;r.A.push(versLineaire(p.a));r.B.push(versLineaire(p.b||p.a));r.C.push(versLineaire(p.c||(p.b||p.a)));r.G.push(versLineaire(s?.couleur||'#ffffff'));
  r.M.push([rang(MATIERES_TENUE,p.matiere),rang(MOTIFS_TENUE,p.motif||'uni'),p.b?1+rang(DEGRADES_TENUE,p.degrade):0,.45+1.1*(p.echelle??LIBRE)]);r.S.push([s?1+rang(STRASS_TENUE,s.motif)-1:0,.35+1.3*(s?.densite??LIBRE),.0011+.0016*(s?.taille??LIBRE),(p.galon?1:0)+(p.illusion?2:0)]);
 }
 return r;
}
