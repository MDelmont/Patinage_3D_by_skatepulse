// Forme de la tête. Chaque réglage déplace tout l'espace autour du visage, en
// millimètres, dans le repère de l'os de la tête (visage vers -Y, Z en haut).
// Les yeux, les cheveux et les accessoires suivent donc la même déformation.
// Les effets s'additionnent : un réglage peut être modifié sans toucher aux autres.
const cloche=u=>Math.exp(-u*u);
const pente=(a,b,t)=>{const f=Math.max(0,Math.min(1,(t-a)/(b-a)));return f*f*(3-2*f)};
const cote=(x,w)=>x/Math.sqrt(x*x+w*w);
const avant=y=>1/(1+Math.exp((y+38)/9));
const zoneOeil=(x,y,z)=>cloche((Math.abs(x)-34)/21)*cloche((z-73)/16)*avant(y);
const zoneSourcil=(x,y,z)=>cloche((Math.abs(x)-36)/27)*cloche((z-97)/11)*avant(y);
const zoneNez=(x,y,z)=>cloche(x/19)*avant(y);
const zoneBouche=(x,y,z)=>cloche(x/34)*cloche((z-14)/14)*avant(y);
const zoneOreille=(x,y,z)=>pente(66,80,Math.abs(x))*cloche((z-60)/30)*cloche(y/30);
// Identifiant, nom, déplacement (o[0] à gauche, o[1] vers l'arrière, o[2] en haut).
const FORMES=[
 {groupe:'Tête',reglages:[
  ['tete_taille','Taille',(x,y,z,o)=>{o[0]+=.08*x;o[1]+=.08*y;o[2]+=.08*(z+10)}],
  ['tete_largeur','Largeur',(x,y,z,o)=>{o[0]+=.10*x}],
  ['tete_hauteur','Longueur',(x,y,z,o)=>{o[2]+=.10*(z-60)}],
  ['tete_profondeur','Profondeur',(x,y,z,o)=>{o[1]+=.09*y}],
  ['crane_sommet','Haut du crâne',(x,y,z,o)=>{o[2]+=13*pente(105,205,z)}],
  ['crane_arriere','Arrière du crâne',(x,y,z,o)=>{o[1]+=13*pente(-10,120,y)*cloche((z-100)/75)}]]},
 {groupe:'Front',reglages:[
  ['front_largeur','Largeur',(x,y,z,o)=>{o[0]+=8*cote(x,38)*cloche((z-124)/27)}],
  ['front_relief','Bombé',(x,y,z,o)=>{o[1]-=8*cloche((z-128)/27)*cloche(x/62)*avant(y)}],
  ['arcade','Arcades',(x,y,z,o)=>{o[1]-=4.5*cloche((z-95)/11)*cloche(x/56)*avant(y)}]]},
 {groupe:'Joues et mâchoire',reglages:[
  ['pommettes_largeur','Largeur des pommettes',(x,y,z,o)=>{o[0]+=8*cote(x,34)*cloche((z-57)/20)*(1-.55*pente(-20,60,y))}],
  ['pommettes_relief','Relief des pommettes',(x,y,z,o)=>{o[1]-=5*cloche((Math.abs(x)-44)/19)*cloche((z-54)/13)*avant(y)}],
  ['joues','Volume des joues',(x,y,z,o)=>{const k=cloche((z-22)/19)*(1-.8*pente(-30,40,y));o[0]+=7*cote(x,26)*k*pente(12,42,Math.abs(x));o[1]-=4.5*cloche((Math.abs(x)-40)/20)*k*avant(y)}],
  ['machoire_largeur','Largeur de la mâchoire',(x,y,z,o)=>{o[0]+=10*cote(x,28)*cloche((z-6)/22)*(1-.5*pente(0,70,y))}],
  ['machoire_angle','Mâchoire carrée',(x,y,z,o)=>{const k=cloche((Math.abs(x)-46)/20)*cloche((z-1)/15)*(1-pente(0,60,y));o[0]+=8*cote(x,20)*k;o[2]-=5*k}],
  ['sous_menton','Sous le menton',(x,y,z,o)=>{const k=pente(6,-22,z)*cloche((y+42)/42);o[2]-=9*k;o[0]+=5*cote(x,20)*k}]]},
 {groupe:'Menton',reglages:[
  ['menton_largeur','Largeur',(x,y,z,o)=>{o[0]+=8*cote(x,16)*cloche((z+16)/14)*avant(y)}],
  ['menton_hauteur','Longueur',(x,y,z,o)=>{o[2]-=9*pente(8,-24,z)*(1-pente(-50,40,y))}],
  ['menton_avance','Avancée',(x,y,z,o)=>{o[1]-=9*cloche((z+13)/15)*cloche(x/38)*avant(y)}]]},
 {groupe:'Yeux',reglages:[
  ['yeux_ecart','Écartement',(x,y,z,o)=>{o[0]+=5*cote(x,12)*zoneOeil(x,y,z)}],
  ['yeux_hauteur','Hauteur',(x,y,z,o)=>{o[2]+=5*zoneOeil(x,y,z)}],
  ['yeux_largeur','Largeur',(x,y,z,o)=>{const s=x<0?-1:1;o[0]+=.22*s*(Math.abs(x)-34)*zoneOeil(x,y,z)*pente(0,14,Math.abs(x))}],
  ['yeux_ouverture','Ouverture',(x,y,z,o)=>{o[2]+=.42*(z-73)*zoneOeil(x,y,z)}],
  ['yeux_inclinaison','Inclinaison',(x,y,z,o)=>{o[2]+=.24*(Math.abs(x)-34)*zoneOeil(x,y,z)}],
  ['yeux_profondeur','Enfoncement',(x,y,z,o)=>{o[1]+=5*zoneOeil(x,y,z)}]]},
 {groupe:'Sourcils',reglages:[
  ['sourcils_hauteur','Hauteur',(x,y,z,o)=>{o[2]+=4.5*zoneSourcil(x,y,z)}],
  ['sourcils_inclinaison','Inclinaison',(x,y,z,o)=>{o[2]+=.17*(Math.abs(x)-34)*zoneSourcil(x,y,z)}],
  ['sourcils_epaisseur','Épaisseur',(x,y,z,o)=>{o[2]+=.55*(z-96)*zoneSourcil(x,y,z)}]]},
 {groupe:'Nez',reglages:[
  ['nez_longueur','Longueur',(x,y,z,o)=>{o[2]-=6*zoneNez(x,y,z)*cloche((z-38)/15)}],
  ['nez_avance','Avancée',(x,y,z,o)=>{o[1]-=8*zoneNez(x,y,z)*cloche((z-45)/17)}],
  ['nez_arete','Bosse de l’arête',(x,y,z,o)=>{o[1]-=4.5*cloche(x/12)*cloche((z-60)/10)*avant(y)}],
  ['nez_racine','Racine',(x,y,z,o)=>{o[1]-=4.5*cloche(x/13)*cloche((z-78)/11)*avant(y)}],
  ['nez_ailes','Largeur des narines',(x,y,z,o)=>{o[0]+=5.5*cote(x,9)*cloche(x/26)*cloche((z-39)/10)*avant(y)}],
  ['nez_dos','Largeur de l’arête',(x,y,z,o)=>{o[0]+=3.2*cote(x,8)*cloche(x/20)*cloche((z-62)/15)*avant(y)}],
  ['nez_pointe','Pointe relevée',(x,y,z,o)=>{o[2]+=5*cloche(x/14)*cloche((z-42)/10)/(1+Math.exp((y+101)/3))}]]},
 {groupe:'Bouche',reglages:[
  ['bouche_largeur','Largeur',(x,y,z,o)=>{o[0]+=.28*x*zoneBouche(x,y,z)}],
  ['bouche_hauteur','Hauteur',(x,y,z,o)=>{o[2]+=4.5*zoneBouche(x,y,z)}],
  ['levre_haute','Lèvre du haut',(x,y,z,o)=>{const k=cloche(x/30)*cloche((z-19)/8)*avant(y);o[2]+=2.6*k*pente(12.5,19,z);o[1]-=1.8*k}],
  ['levre_basse','Lèvre du bas',(x,y,z,o)=>{const k=cloche(x/30)*cloche((z-9)/8)*avant(y);o[2]-=2.8*k*pente(15.5,9,z);o[1]-=1.8*k}],
  ['bouche_avance','Avancée',(x,y,z,o)=>{o[1]-=5*zoneBouche(x,y,z)}],
  ['bouche_coins','Coins relevés',(x,y,z,o)=>{o[2]+=4*pente(6,26,Math.abs(x))*zoneBouche(x,y,z)}]]},
 {groupe:'Oreilles et cou',reglages:[
  ['oreilles_taille','Taille des oreilles',(x,y,z,o)=>{const k=zoneOreille(x,y,z);o[2]+=.38*(z-60)*k;o[1]+=.30*y*k}],
  ['oreilles_decollees','Oreilles décollées',(x,y,z,o)=>{o[0]+=9*Math.sign(x)*zoneOreille(x,y,z)}],
  ['oreilles_hauteur','Hauteur des oreilles',(x,y,z,o)=>{o[2]+=8*zoneOreille(x,y,z)}],
  // Le cou appartient au corps. Voir assembler().
  ['cou','Largeur du cou',()=>{}]]}
];
const REGLAGES=new Map(FORMES.flatMap(g=>g.reglages.map(([id,nom,fn])=>[id,fn])));
const COULEURS=['peau','iris','cheveux','sourcils','levres','barbe','lunettes'];

function champ(forme){
 const actifs=Object.entries(forme||{}).filter(([k,v])=>v&&k!=='cou'&&REGLAGES.has(k)).map(([k,v])=>[REGLAGES.get(k),v]);
 if(!actifs.length)return null;
 const t=[0,0,0];
 return (x,y,z,o)=>{
  o[0]=x;o[1]=y;o[2]=z;
  for(const [f,v] of actifs){t[0]=t[1]=t[2]=0;f(x,y,z,t);o[0]+=v*t[0];o[1]+=v*t[1];o[2]+=v*t[2]}
 };
}
// Déterminant du champ. Positif : la peau ne se retourne nulle part.
function volume(f,x,y,z,J){
 const h=.5,a=[0,0,0],b=[0,0,0];
 for(let k=0;k<3;k++){
  f(x+(k===0?h:0),y+(k===1?h:0),z+(k===2?h:0),a);f(x-(k===0?h:0),y-(k===1?h:0),z-(k===2?h:0),b);
  for(let i=0;i<3;i++)J[3*i+k]=(a[i]-b[i])/(2*h);
 }
 return J[0]*(J[4]*J[8]-J[5]*J[7])-J[1]*(J[3]*J[8]-J[5]*J[6])+J[2]*(J[3]*J[7]-J[4]*J[6]);
}
const lineaire=hex=>[1,3,5].map(i=>{const v=parseInt(hex.slice(i,i+2),16);return v>10?((v/255+.055)/1.055)**2.4:v/3294.6});
const enHexa=c=>'#'+c.map(v=>Math.round(255*Math.max(0,Math.min(1,v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055))).toString(16).padStart(2,'0')).join('');
const FAMILLE={peau2:'peau',cheveux2:'cheveux'};
function plages(source,visite){let i=0;for(const [zone,n] of source.zones){visite(zone,i,n);i+=n}}
function teinte(source,zone){
 let c=null;plages(source,(z,i)=>{if(!c&&z===zone)c=[...source.array.subarray(15*i+6,15*i+9)]});return c;
}
// Les réglages s'additionnent : quand un seul curseur bouge, seule sa part est
// recalculée. Par sommet de la tête : déplacement (3) puis ses dérivées (9), en mm.
const cumuls=new WeakMap();
function cumul(s,forme,tete){
 let m=cumuls.get(s.array);
 if(!m){
  const v=[];for(let i=0;i<s.array.length/15;i++)if(s.array[15*i+12]===tete)v.push(i);
  m={sommets:Uint32Array.from(v),forme:{},somme:new Float64Array(12*v.length)};cumuls.set(s.array,m);
 }
 let ecarts=[...REGLAGES.keys()].map(k=>[k,(forme?.[k]||0)-(m.forme[k]||0)]).filter(e=>e[1]);
 const actifs=[...REGLAGES.keys()].filter(k=>forme?.[k]);
 // Repartir de zéro quand c'est aussi court : les arrondis ne s'accumulent pas.
 if(ecarts.length>=actifs.length){m.somme.fill(0);ecarts=actifs.map(k=>[k,forme[k]])}
 const a=[0,0,0],b=[0,0,0],h=.5,S=m.somme;
 for(const [k,poids] of ecarts){
  const f=REGLAGES.get(k);
  for(let n=0;n<m.sommets.length;n++){
   const i=15*m.sommets[n],q=12*n,x=1000*s.array[i],y=1000*s.array[i+1],z=1000*s.array[i+2];
   a[0]=a[1]=a[2]=0;f(x,y,z,a);S[q]+=poids*a[0];S[q+1]+=poids*a[1];S[q+2]+=poids*a[2];
   for(let e=0;e<3;e++){
    a[0]=a[1]=a[2]=b[0]=b[1]=b[2]=0;
    f(x+(e===0?h:0),y+(e===1?h:0),z+(e===2?h:0),a);f(x-(e===0?h:0),y-(e===1?h:0),z-(e===2?h:0),b);
    for(let r=0;r<3;r++)S[q+3+3*r+e]+=poids*(a[r]-b[r]);
   }
  }
 }
 m.forme={...forme};
 return m;
}
// Réunir le modèle et les pièces choisies. Aucune donnée d'origine n'est modifiée.
function assembler(modele,pieces,perso,os){
 const p=perso||{},couleurs=p.couleurs||{},f=champ(p.forme),cou=p.forme?.cou||0;
 const cache=new Set();
 if(p.coiffure&&p.coiffure!=='modele'){cache.add('cheveux');cache.add('cheveux2');cache.add('parure')}
 if(p.bijoux===false)cache.add('bijoux');
 if(p.cils===false)cache.add('cils');
 const cheveux=couleurs.cheveux?lineaire(couleurs.cheveux):teinte(modele,'cheveux');
 const sources=[modele,...pieces],total=sources.reduce((n,s)=>n+s.array.length,0);
 const array=new Float32Array(total),index=new Uint32Array(sources.reduce((n,s)=>n+s.index.length,0));let base=0,fin=0;
 const J=new Float64Array(9);
 sources.forEach((s,rang)=>{
  array.set(s.array,base*15);
  const garde=new Uint8Array(s.array.length/15).fill(1);
  plages(s,(zone,debut,n)=>{
   if(!zone)return;
   if(!rang&&cache.has(zone)){garde.fill(0,debut,debut+n);return}
   const famille=FAMILLE[zone]||zone;
   let c=couleurs[famille]&&lineaire(couleurs[famille]);
   // Sans choix précis, sourcils, barbe et nouvelle coiffure prennent la couleur des cheveux.
   if(!c&&(famille==='barbe'||famille==='sourcils'&&couleurs.cheveux||famille==='cheveux'&&rang))c=cheveux;
   if(!c)return;
   const ref=teinte(s,famille)||c;
   // Une nuance garde son écart avec la couleur principale, adouci sur les tons clairs.
   const doux=1-.8*Math.min(1,2.2*(.3*c[0]+.6*c[1]+.1*c[2]));
   for(let v=base+debut;v<base+debut+n;v++)for(let k=0;k<3;k++){
    const i=15*v+6+k,ecart=array[i]/Math.max(.0005,ref[k]);
    array[i]=zone===famille?c[k]:Math.min(1,c[k]*(1+(ecart-1)*(ecart>1?doux:1)));
   }
  });
  const m=f&&cumul(s,p.forme,os.tete),S=m&&m.somme,rangs=m&&new Uint32Array(garde.length);
  if(m)m.sommets.forEach((v,n)=>{rangs[v]=n});
  for(let v=0;v<garde.length;v++){
   if(!garde[v])continue;
   const i=15*(base+v);
   if(array[i+12]===os.tete){
    if(!f)continue;
    const q=12*rangs[v];
    for(let k=0;k<3;k++)array[i+k]+=S[q+k]/1000;
    for(let k=0;k<9;k++)J[k]=S[q+3+k]+(k%4?0:1);
    // La normale suit la matrice des cofacteurs, calculée avant normalisation.
    const a=array[i+3],b=array[i+4],c=array[i+5];
    const nx=(J[4]*J[8]-J[5]*J[7])*a+(J[5]*J[6]-J[3]*J[8])*b+(J[3]*J[7]-J[4]*J[6])*c;
    const ny=(J[2]*J[7]-J[1]*J[8])*a+(J[0]*J[8]-J[2]*J[6])*b+(J[1]*J[6]-J[0]*J[7])*c;
    const nz=(J[1]*J[5]-J[2]*J[4])*a+(J[2]*J[3]-J[0]*J[5])*b+(J[0]*J[4]-J[1]*J[3])*c;
    const l=Math.hypot(nx,ny,nz)||1;array[i+3]=nx/l;array[i+4]=ny/l;array[i+5]=nz/l;
   }else if(cou&&!rang&&array[i+12]===os.buste&&array[i+2]>.505){
    const k=1+.22*cou*pente(.505,.54,array[i+2]);array[i]*=k;array[i+1]*=k;
   }
  }
  for(let i=0;i<s.index.length;i+=3){
   const a=s.index[i],b=s.index[i+1],c=s.index[i+2];
   if(garde[a]&&garde[b]&&garde[c]){index[fin++]=base+a;index[fin++]=base+b;index[fin++]=base+c}
  }
  base+=garde.length;
 });
 return {array,index:index.slice(0,fin)};
}
// Réglages de la tête réaliste, remplis par le lecteur.
const TRAITS=[],GRAIN=['ans','rides','gris','relachement','perte','grains','grainsPlace','cheveuxDensite','cheveuxSouplesse','frontHauteur','cils','rousseur','maquillage','barbeLongueur','moustacheLongueur','barbeRemplissage','barbeJoue','barbeContour','sourcilEpaisseur','sourcilDensite'];
// Pièces de la tête réaliste : genre, choix de départ, puis la liste remplie par le lecteur.
const POILS={coiffure:'chignon',sourcils:'naturels'},PIECES=[],BARBE=['menton','joues','pattes','cou'];
// Visages de départ (config/visages.json) : une identité chacun. Les curseurs s'ajoutent à la base choisie.
const BASES=[],MELANGE_MAX=60;
const melangeDe=p=>p.melange||BASES.find(b=>b.id===p.base)?.melange||null;
// Relire un personnage venu d'un fichier. Tout ce qui est inconnu est écarté.
function lirePersonnage(o,pieces){
 if(!o||typeof o!=='object'||Array.isArray(o))return null;
 const r={forme:{},couleurs:{},coiffure:'modele',barbe:'',lunettes:'',bijoux:o.bijoux!==false,cils:o.cils!==false};
 for(const k of REGLAGES.keys()){const v=o.forme?.[k];if(Number.isFinite(v)&&v)r.forme[k]=Math.max(-1,Math.min(1,Math.round(v*100)/100))}
 for(const k of COULEURS){const v=o.couleurs?.[k];if(typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v))r.couleurs[k]=v.toLowerCase()}
 for(const [k,kind] of [['coiffure','coiffure'],['barbe','barbe'],['lunettes','lunettes']])if(pieces.some(p=>p.id===o[k]&&p.kind===kind))r[k]=o[k];
 if(o.visage==='simple')r.visage='simple';
 if(BASES.some((b,i)=>i&&b.id===o.base))r.base=o.base;
 if(Array.isArray(o.melange)&&o.melange.length&&o.melange.length<=MELANGE_MAX&&o.melange.every(Number.isFinite)){delete r.base;r.melange=o.melange.map(v=>Math.max(-300,Math.min(300,Math.round(v))))}
 for(const [cle,noms,bas] of [['traits',TRAITS,-1],['peau',GRAIN,0]]){const q={};for(const k of noms){const v=o[cle]?.[k];if(Number.isFinite(v))q[k]=Math.max(bas,Math.min(1,Math.round(v*100)/100))}if(Object.keys(q).length)r[cle]=q}
 // Anciennes sauvegardes : l'âge allait de 18 à 80 ans, il va maintenant de 10 à 50.
 if(!Number.isFinite(o.peau?.ans)&&Number.isFinite(o.peau?.age))(r.peau=r.peau||{}).ans=Math.max(0,Math.min(1,Math.round(100*(8+62*o.peau.age)/40)/100));
 for(const {id,sansDepart} of MORCEAUX)if([...sansDepart?[]:BASES,...FORMES_TYPEES[id]||[]].some(b=>b.id===o.morceaux?.[id]))(r.morceaux=r.morceaux||{})[id]=o.morceaux[id];
 if(Array.isArray(o.barbeZones)){const z=BARBE.filter(k=>o.barbeZones.includes(k));if(z.length)r.barbeZones=z;if(o.barbeZones.includes('moustache'))r.moustache='naturelle'}
 // Choix simples, rangés dans implantations.js et marques.js.
 for(const [cle,liste] of [['implantation',IMPLANTATIONS],['moustache',MOUSTACHES],['barbeForme',BARBES],['cicatrice',CICATRICES],['cilsForme',FORMES_CILS]])if(liste.some((q,i)=>i&&q.id===o[cle]))r[cle]=o[cle];
 if(r.barbeForme)delete r.barbeZones;
 // Iris : réglages des deux yeux, puis œil droit seul s'il est différent.
 const i=lireIris(o.iris,false),d=lireIris(o.irisDroit,true);if(i)r.iris=i;if(d)r.irisDroit=d;
 const fard=lireMaquillage(o.maquillage);if(fard){r.maquillage={...(fard.id?{id:fard.id}:{}),calques:fard.calques};for(const k of ['cils','sourcils'])if(fard[k])r.maquillage[k]=fard[k]}
 for(const kind in POILS){const v=o.meches?.[kind];if(PIECES.some(p=>p.id===v&&p.kind===kind)&&v!==POILS[kind])(r.meches=r.meches||{})[kind]=v}
 const acc=lireAccessoires(o.accessoires);if(acc)r.accessoires=acc;
 const tenue=lireTenue(o.tenue);if(tenue){delete tenue.nom;r.tenue=tenue}
 const corps=lireCorps(o.corps);if(corps)r.corps=corps;
 if(typeof o.nom==='string'&&o.nom.trim())r.nom=o.nom.trim().slice(0,40);
 if(typeof o.modele==='string')r.modele=o.modele.slice(0,40);
 return r;
}
// Rien n'a été changé : un programme s'enregistre alors sans personnage. Tout réglage relu ci-dessus compte.
const personnageVierge=(p,pieces)=>JSON.stringify(lirePersonnage(p,pieces))===JSON.stringify(lirePersonnage({},pieces));
