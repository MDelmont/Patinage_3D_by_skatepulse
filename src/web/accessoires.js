// Accessoires : catalogue, lecture des sauvegardes et modèles en volume. Rien ici ne touche à l'écran.
// Un emplacement porte un seul accessoire. `tete` : posé sur la tête réaliste ; les autres vont à tous les modèles.
const PLACES=[
 {id:'oreilles',nom:'Boucles d’oreilles',groupe:'Bijoux et piercings',tete:1},{id:'nez',nom:'Nez',groupe:'Bijoux et piercings',tete:1},{id:'arcade',nom:'Arcade',groupe:'Bijoux et piercings',tete:1},
 {id:'tete',nom:'Tête',groupe:'Sur la tête',tete:1},
 {id:'lames',nom:'Lames',groupe:'Patins'},{id:'bottines',nom:'Bottines',groupe:'Patins'},
 {id:'trace',nom:'Trace',groupe:'Effets sur la glace',effet:1},{id:'carre',nom:'Carres',groupe:'Effets sur la glace',effet:1},{id:'pirouette',nom:'Pirouettes',groupe:'Effets sur la glace',effet:1},{id:'reception',nom:'Réceptions',groupe:'Effets sur la glace',effet:1}
];
const METAUX=['#e0a83a','#c9d2da','#e09a86','#2b2d36'];
// prix en jetons et rareté : pour la future boutique, comme les maquillages. merite : ne s'achète pas, se gagne.
// couleurs : la première est celle de départ. couvre : les cheveux au-dessus du bord sont rentrés dessous.
const ACCESSOIRES=[
 {id:'creoles',nom:'Créoles',place:'oreilles',prix:50,rarete:'commun',couleurs:METAUX,vue:'oreille'},
 {id:'lune-etoile',nom:'Lune et étoile',place:'oreilles',prix:100,rarete:'commun',couleurs:METAUX,vue:'boucles'},
 {id:'bague-oreille',nom:'Bagues et chaînette',place:'oreilles',prix:150,rarete:'rare',couleurs:METAUX,vue:'oreille'},
 {id:'septum',nom:'Septum',place:'nez',prix:100,rarete:'commun',couleurs:['#c9d2da','#e0a83a','#e09a86','#2b2d36'],vue:'nez'},
 {id:'chaine-nez',nom:'Chaîne nez-oreille',place:'nez',prix:200,rarete:'rare',couleurs:METAUX,vue:'joue'},
 {id:'barre-arcade',nom:'Barre à l’arcade',place:'arcade',prix:100,rarete:'commun',couleurs:['#c9d2da','#e0a83a','#e09a86','#2b2d36'],vue:'arcade'},
 {id:'casque-chat',nom:'Casque chat',place:'tete',prix:250,rarete:'epique',couleurs:['#ff4fa3','#35d6ff','#8dff4a','#a35bff','#ffb020'],vue:'chapeau'},
 {id:'casquette',nom:'Casquette à l’envers',place:'tete',prix:100,rarete:'commun',couleurs:['#1d2333','#c22f3d','#f1efe9','#2f6fc4','#e58fb5','#2f7d4f'],couvre:1,vue:'chapeau'},
 {id:'canard',nom:'Canard',place:'tete',prix:200,rarete:'rare',couleurs:['#ffc814','#f4f4f0','#ff8ac0','#58c6ff'],vue:'grand'},
 {id:'grenouille',nom:'Bonnet grenouille',place:'tete',prix:150,rarete:'rare',couleurs:['#4fae3c','#e58fb5','#58a9e0','#8a63c9'],couvre:1,vue:'chapeau'},
 {id:'glace',nom:'Glace renversée',place:'tete',prix:200,rarete:'rare',couleurs:['#ff8fb8','#8fe0c0','#5a3220','#fff0cf','#7cc4ff'],vue:'grand'},
 {id:'lames-or',nom:'Lames dorées',place:'lames',prix:0,rarete:'legendaire',merite:'50 séances',vue:'patins'},
 {id:'lames-neon',nom:'Lames néon',place:'lames',prix:250,rarete:'epique',couleurs:['#20f0ff','#ff3dbb','#7dff3a','#ff8a1f','#9b5cff'],vue:'patins'},
 {id:'guetres',nom:'Guêtres en fourrure',place:'bottines',prix:150,rarete:'rare',couleurs:['#f3ede4','#f08fbd','#8a63c9','#5bb8e8','#25262e'],vue:'patins'},
 {id:'bottines-feu',nom:'Bottines en feu',place:'bottines',prix:250,rarete:'epique',couleurs:['#ff5a14','#2f8dff','#b04dff','#35d65a'],vue:'patins'},
 {id:'arc-en-ciel',nom:'Trace arc-en-ciel',place:'trace',prix:300,rarete:'epique'},
 {id:'etincelles',nom:'Étincelles',place:'carre',prix:200,rarete:'rare',couleurs:['#ffc04a','#6fd8ff','#ff6fd0','#a4ff6a']},
 {id:'petales',nom:'Pétales',place:'pirouette',prix:250,rarete:'epique',couleurs:['#ff9cc4','#ffffff','#c49bff','#ffd36b','#e8434f']},
 {id:'flammes',nom:'Flammes',place:'reception',prix:400,rarete:'legendaire',couleurs:['#ff6a14','#3a9dff','#c04dff','#3fe06a']}
];
const accessoire=id=>ACCESSOIRES.find(a=>a.id===id);
const couleurAccessoire=v=>v?.couleur||accessoire(v?.id)?.couleurs?.[0]||'#ffffff';
// Relire les accessoires d'un fichier : tout ce qui est inconnu ou mal placé est écarté.
function lireAccessoires(o){
 if(!o||typeof o!=='object')return null;const r={};
 for(const {id} of PLACES){
  const v=o[id],a=v&&typeof v==='object'&&accessoire(v.id);if(!a||a.place!==id)continue;
  r[id]={id:a.id};const c=a.couleurs&&typeof v.couleur==='string'&&/^#[0-9a-f]{6}$/i.test(v.couleur)&&v.couleur.toLowerCase();if(c&&c!==a.couleurs[0])r[id].couleur=c;
 }
 return Object.keys(r).length?r:null;
}

// --- Modèles. Millimètres dans le repère de la tête : x vers la gauche du patineur, y vers l'arrière, z vers le haut. ---
// Os 0, 1 et 2 : emplacements mobiles, pour l'objet de tête et les boucles gauche et droite. Voir parure.js.
const OS_TETE=16,MOBILE_TETE=0,MOBILE_OREILLE=[1,2];
const matiere=(hex,rugueux=.45,metal=0,lueur=0)=>({c:lineaire(hex),f:[rugueux,metal,lueur]});
const metal=hex=>matiere(hex,.2,.72,.04);
function creerModeleur(){
 const v=[],idx=[];let bouge=q=>q,os=()=>[OS_TETE,OS_TETE,1];
 const m={
  // Tout ce qui est ajouté pendant f passe par le déplacement t.
  dans(t,f){const a=bouge;bouge=q=>a(t(q));f();bouge=a;return m},
  os(f,g){const a=os;os=f;g();os=a;return m},
  // Surface (u,v de 0 à 1). Les points confondus partagent leur normale : ni couture, ni pointe cassée.
  surface(nu,nv,f,mat){
   const debut=v.length/15,P=[],N=new Map(),cle=q=>q.map(x=>Math.round(x*2000)).join();
   for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(bouge(f(i/nu,j/nv)));
   const cles=P.map(cle);for(const k of cles)N.set(k,[0,0,0]);
   const tri=(a,b,c)=>{
    if(cles[a]===cles[b]||cles[b]===cles[c]||cles[a]===cles[c])return;const [p,q,r]=[P[a],P[b],P[c]],u=q.map((x,k)=>x-p[k]),w=r.map((x,k)=>x-p[k]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];
    if(Math.hypot(...n)<1e-9)return;for(const e of [a,b,c]){const s=N.get(cles[e]);for(let k=0;k<3;k++)s[k]+=n[k]}idx.push(debut+a,debut+b,debut+c);
   };
   for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;tri(a,b,d);tri(a,d,c)}
   P.forEach((q,i)=>{const n=N.get(cles[i]),l=Math.hypot(...n)||1,t=typeof mat==='function'?mat((i%(nu+1))/nu,Math.floor(i/(nu+1))/nv):mat;v.push(q[0]/1000,q[1]/1000,q[2]/1000,n[0]/l,n[1]/l,n[2]/l,...t.c,...t.f,...os(q))});
   return m;
  },
  boule(c,r,mat,n=18){const [a,b,h]=Array.isArray(r)?r:[r,r,r];return m.surface(n,Math.ceil(n*.6),(u,w)=>{const s=Math.sin(Math.PI*w);return [c[0]+a*s*Math.cos(2*Math.PI*u),c[1]+b*s*Math.sin(2*Math.PI*u),c[2]+h*Math.cos(Math.PI*w)]},mat)},
  // Profil [rayon, hauteur] tourné autour de la verticale.
  tour(profil,mat,n=36){return m.surface(n,profil.length-1,(u,w)=>{const [r,z]=profil[Math.round(w*(profil.length-1))];return [r*Math.cos(2*Math.PI*u),r*Math.sin(2*Math.PI*u),z]},mat)},
  // Tuyau le long d'une courbe. rayon : nombre, ou fonction de t.
  tuyau(points,rayon,mat,{cotes=10,ferme=false}={}){
   const n=points.length,at=i=>ferme?points[(i+n)%n]:points[Math.max(0,Math.min(n-1,i))],r=typeof rayon==='function'?rayon:()=>rayon,cadres=[];let cote=null;
   for(let i=0;i<(ferme?n+1:n);i++){
    const a=at(i-1),b=at(i+1),t=norme(b.map((x,k)=>x-a[k]));if(!cote){const h=Math.abs(t[2])<.8?[0,0,1]:[1,0,0];cote=norme(croix(t,h))}
    const d=cote[0]*t[0]+cote[1]*t[1]+cote[2]*t[2];cote=norme(cote.map((x,k)=>x-d*t[k]));cadres.push([at(i),cote,croix(t,cote)]);
   }
   const L=cadres.length-1;
   m.surface(cotes,L,(u,w)=>{const [p,a,b]=cadres[Math.round(w*L)],s=r(w),x=s*Math.cos(2*Math.PI*u),y=s*Math.sin(2*Math.PI*u);return p.map((q,k)=>q+x*a[k]+y*b[k])},mat);return m;
  },
  anneau(centre,R,r,mat,{a=[0,1,0],b=[0,0,1],de=0,a2=2*Math.PI,n=40}={}){
   const plein=a2-de>6.28,p=[];for(let i=0;i<(plein?n:n+1);i++){const t=de+(a2-de)*i/n;p.push(centre.map((c,k)=>c+R*(Math.cos(t)*a[k]+Math.sin(t)*b[k])))}
   return m.tuyau(p,r,mat,{ferme:plein});
  },
  // Plaque découpée suivant un contour étoilé autour de l'origine, dans le plan x,z. Bords arrondis.
  plaque(contour,epais,mat){
   const n=contour.length,p=[[0,1],[.8,1],[.95,.7],[1,0],[.95,-.7],[.8,-1],[0,-1]];
   return m.surface(n,p.length-1,(u,w)=>{const [k,e]=p[Math.round(w*(p.length-1))],[x,z]=contour[Math.round(u*n)%n];return [x*k,-e*epais/2,z*k]},mat);
  },
  chaine(points,r,mat){for(let i=0;i+1<points.length;i++){const a=points[i],b=points[i+1],c=a.map((x,k)=>(x+b[k])/2),t=norme(b.map((x,k)=>x-a[k])),l=Math.hypot(...b.map((x,k)=>x-a[k]))/2,h=norme(croix(t,i%2?[0,1,0]:[.6,.3,1])),q=[];for(let j=0;j<10;j++){const s=2*Math.PI*j/10;q.push(c.map((x,k)=>x+(l+r)*Math.cos(s)*t[k]+l*.62*Math.sin(s)*h[k]))}m.tuyau(q,r,mat,{cotes:5,ferme:true})}return m},
  fin:()=>({array:v,index:idx})
 };
 return m;
}
const norme=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)},croix=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const versPoint=c=>q=>q.map((x,k)=>x+c[k]);
const tourneZ=a=>([x,y,z])=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),z],tourneY=a=>([x,y,z])=>[x*Math.cos(a)+z*Math.sin(a),y,z*Math.cos(a)-x*Math.sin(a)],tourneX=a=>([x,y,z])=>[x,y*Math.cos(a)-z*Math.sin(a),y*Math.sin(a)+z*Math.cos(a)];
const suivi=(...f)=>q=>f.reduce((p,g)=>g(p),q);
const etoile=(n,R,r)=>Array.from({length:8*n},(_,i)=>{const t=i/8,a=Math.floor(t*2)%2,f=t*2%1,p=k=>{const s=Math.PI*(k/n)+Math.PI/2,d=k%2?r:R;return [d*Math.cos(s),d*Math.sin(s)]},k=Math.floor(t*2),[A,B]=[p(k),p(k+1)];return [A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f]});

// Points d'accroche, en mm sur le visage de départ. Chacun suit ensuite la peau la plus proche.
const ANCRES={lobeG:[58.5,-15,28.6],lobeD:[-58.5,-15,28.6],conque:[80.5,5,70],helix:[78,9,60],septum:[0,-110.4,38.5],aile:[17.5,-102.5,42],arcade:[47.5,-86.1,102.8],oreilleG:[81.4,4.3,69.4],oreilleD:[-81.4,4.3,69.4]};
// Bord des chapeaux couvrants : z = 97 − 0,278·y sur la tête de départ.
const BORD=[97,-.278];
// p : { ancres, joue (points de la joue), haut(x,y,rayon) : dessus des cheveux ou du crâne, crane(q) : adapte à la forme de la tête }.
const MODELES={
 creoles(m,{ancres},c){
  const a=metal(c);
  [['lobeG',1,0],['lobeD',-1,1]].forEach(([k,s,i])=>{const l=ancres[k],o=[s*.5,-s*.86,0];m.os(()=>[MOBILE_OREILLE[i],OS_TETE,1],()=>{m.anneau([l[0]+s*2.5,l[1]-1,l[2]-13],15,p=>1.5,a,{a:norme([s*.42,-.9,0]),n:56})})});
 },
 'lune-etoile'(m,{ancres},c){
  const a=metal(c),strass=matiere('#f2fbff',.08,.15,.35);
  [['lobeG',1,0],['lobeD',-1,1]].forEach(([k,s,i])=>{
   const l=ancres[k];
   m.boule([l[0]+s*2,l[1]-1.5,l[2]+3],2.1,a);
   m.os(()=>[MOBILE_OREILLE[i],OS_TETE,1],()=>m.dans(suivi(tourneZ(s*.75),versPoint([l[0]+s*3.5,l[1]-2.5,l[2]])),()=>{
    m.chaine(Array.from({length:6},(_,j)=>[0,0,1.5-2.3*j]),.35,a);
    if(i)m.dans(versPoint([0,0,-19]),()=>{m.plaque(etoile(5,10,4.6),2.6,a);m.boule([0,-1.5,0],1.9,strass)});
    // Croissant : le grand arc, puis le petit au retour.
    else m.dans(versPoint([0,0,-20]),()=>{
     m.surface(12,30,(u,w)=>{const t=.62+(2*Math.PI-1.24)*w,e=Math.sin(Math.PI*w)**.8,R=9-2.9*e,q=2*Math.PI*u;return [(R+3.1*e*Math.cos(q))*Math.cos(t),1.7*(.35+.65*e)*Math.sin(q),(R+3.1*e*Math.cos(q))*Math.sin(t)]},a);
     m.boule([2.5,0,0],1.7,strass)});
   }));
  });
 },
 'bague-oreille'(m,{ancres},c){
  const a=metal(c),h=ancres.conque,l=ancres.lobeG,b=ancres.helix;
  for(const [p,r] of [[h,1.5],[b.map((x,k)=>k===2?x-3:x),1.1]])m.anneau([p[0]-1.5,p[1]+1,p[2]],4.6,r,a,{a:norme([1,.35,0]),b:norme([-.35,1,.15])});
  m.boule([l[0]+2,l[1]-1.5,l[2]+4],1.9,a);
  const A=[h[0]+3,h[1]-1,h[2]-1.5],B=[l[0]+3,l[1]-1.5,l[2]+3],n=22;
  m.chaine(Array.from({length:n+1},(_,i)=>{const t=i/n,s=Math.sin(Math.PI*t);return [A[0]+(B[0]-A[0])*t+7*s,A[1]+(B[1]-A[1])*t-2*s,A[2]+(B[2]-A[2])*t-11*s]}),.36,a);
 },
 septum(m,{ancres},c){
  const a=metal(c),[x,y,z]=ancres.septum,C=[x,y-4.5,z-1.5];m.anneau(C,5.4,.85,a,{a:[1,0,0],b:[0,-.28,-.96],de:-.25,a2:Math.PI+.25,n:26});
  for(const s of [-1,1]){const t=s>0?-.25:Math.PI+.25;m.boule([C[0]+5.4*Math.cos(t),C[1]-.28*5.4*Math.sin(t),C[2]-.96*5.4*Math.sin(t)],1.5,a,12)}
 },
 'chaine-nez'(m,{ancres,joue},c){
  const a=metal(c),n=ancres.aile;m.anneau([n[0]-.8,n[1]+.6,n[2]-2.4],3.9,.6,a,{a:norme([.72,-.69,0]),n:28});
  m.chaine(joue,.34,a);m.boule([ancres.lobeG[0]+2,ancres.lobeG[1]-1.5,ancres.lobeG[2]+3],1.8,a,12);
 },
 'barre-arcade'(m,{ancres},c){
  const a=metal(c),[x,y,z]=ancres.arcade,p=t=>[x+1.6+2.4*t,y-1.1-1.2*(1-t*t),z+6.2*t];
  m.tuyau(Array.from({length:9},(_,i)=>{const t=-1+i/4,q=p(t);return [q[0],q[1]+3.5,q[2]]}),.6,a,{cotes:8});for(const t of [-1,1])m.boule(p(t),1.75,a,14);
 },
 'casque-chat'(m,{ancres,haut},c){
  const noir=matiere('#23252e',.32,.1),mousse=matiere('#15161b',.8),l=matiere(c,.5,0,.32),doux=matiere(c,.6,0,.12),G=ancres.oreilleG,D=ancres.oreilleD,R=(G[0]-D[0])/2+9,cx=(G[0]+D[0])/2,cy=(G[1]+D[1])/2-2,z0=(G[2]+D[2])/2-12,H=Math.max(118,haut(cx,cy,16)-z0);
  // Arceau aplati, puis un filet lumineux par-dessus.
  const arc=(t,e)=>{const s=Math.PI*t,p=.62;return [cx+(R+e)*Math.sign(Math.cos(s))*Math.abs(Math.cos(s))**p,cy,z0+8+(H-8+e)*Math.sin(s)**p]};
  m.surface(14,60,(u,w)=>{const q=2*Math.PI*u,t=.04+.92*w,[x,,z]=arc(t,3.4*Math.cos(q));return [x,cy+11*Math.sin(q),z]},noir);
  m.surface(8,60,(u,w)=>{const q=2*Math.PI*u,[x,,z]=arc(.07+.86*w,3.2+1.1*Math.cos(q));return [x,cy+2*Math.sin(q),z]},l);
  // Branche réglable : elle s'allonge avec la hauteur de la coiffure et rejoint toujours l'écouteur.
  for(const t of [.05,.95]){const [x,,z]=arc(t,0);m.surface(14,2,(u,w)=>{const q=2*Math.PI*u;return [x+2.4*Math.cos(q),cy+8*Math.sin(q),z0+12+(z-z0-12)*w]},noir)}
  for(const [s,o] of [[1,G],[-1,D]])m.dans(q=>[o[0]+s*(q[2]-1),cy+q[0],z0+q[1]],()=>{
   m.tour([[16,-6],[23,-7],[29,-3],[30,3],[27,8],[20,9]],mousse,40);m.tour([[0,8],[24,8],[29,10],[30,15],[27,21],[20,24],[0,24.5]],noir,40);
   m.anneau([0,0,23],19.5,1.5,l,{a:[1,0,0],b:[0,1,0],n:44});m.dans(q=>[q[0]*.62,-q[2]*.62,24.5-q[1]*.4],()=>m.plaque(etoile(5,13,6.5),3,l));
  });
  // Oreilles de chat posées sur l'arceau, un peu ouvertes.
  for(const s of [-1,1]){const [x,,z]=arc(.5-s*.17,2);m.dans(suivi(tourneY(s*.36),versPoint([x,cy,z])),()=>{
   m.surface(24,10,(u,w)=>{const q=2*Math.PI*u,k=(1-w)**.8;return [19*k*Math.cos(q)+s*2.5*w,8*k*Math.sin(q),34*w]},noir);
   m.surface(20,8,(u,w)=>{const q=2*Math.PI*u,k=(1-w)**.85;return [12.5*k*Math.cos(q)+s*2*w,-5.2+3.4*w+4*k*Math.sin(q),4+24*w]},doux)})}
 },
 casquette(m,{crane},c){
  const t=matiere(c,.82),bande=matiere(c,.7),clair=.3*t.c[0]+.6*t.c[1]+.1*t.c[2]>.35,vif=matiere(clair?'#c22f3d':'#f4f1ea',.7),creux={...t,c:t.c.map(x=>x*.45)};
  m.dans(crane,()=>{
   calotte(m,t,8.5,{coutures:creux});bord(m,bande,9.2,8);m.boule([0,-9.5,195.5],[6,6,3.2],vif);
   // Visière à l'arrière, bombée et tombante. Devant, l'ouverture en demi-lune et sa languette.
   m.surface(24,30,(u,w)=>{
    const q=2*Math.PI*u,a=(w-.5)*1.9,L=(.5+.5*Math.cos(q))*66*Math.max(0,Math.cos(a*1.62))**.45,x=81*Math.sin(a),y=-9.5+99.5*Math.cos(a);
    return [x*(1+L*.0016),y+L*.90,97-.278*y+2-.30*L-.0022*x*x*(.3+L/50)+1.8*Math.sin(q)];
   },vif);
   const face=(a,z,e)=>{const k=Math.sqrt(Math.max(0,1-((z-110)/85.5)**2));return [(81.5+e)*k*Math.sin(a),-9.5-(100+e)*k*Math.cos(a),z]};
   m.surface(24,8,(u,w)=>{const t=Math.PI*u;return face(.36*Math.cos(t)*w,131+27*Math.sin(t)*w,1.1)},creux);
   m.tuyau(Array.from({length:25},(_,i)=>{const t=Math.PI*i/24;return face(.37*Math.cos(t),131+28*Math.sin(t),1)}),1.3,bande,{cotes:6});
   m.surface(10,24,(u,w)=>{const q=2*Math.PI*u;return face((w-.5)*.86,130+5*Math.sin(q),2.4+1.2*Math.cos(q))},vif);
  });
 },
 canard(m,{haut,crane},c){
  const j=matiere(c,.38,0,.04),o=matiere('#ff7a14',.35),n=matiere('#101015',.15),b=matiere('#ffffff',.3,0,.2),[x,y]=crane([0,-4,150]),z=haut(x,y,22)-7;
  // Le bas reste collé, le haut dodeline.
  m.os(q=>[MOBILE_TETE,OS_TETE,Math.max(0,Math.min(1,(q[2]-z)/26))],()=>m.dans(versPoint([x,y,z]),()=>{
   m.surface(32,20,(u,w)=>{const q=2*Math.PI*u,s=Math.sin(Math.PI*w),k=Math.cos(Math.PI*w),Y=40*s*Math.sin(q),fond=Y>0?(Y/40)**2:0;return [31*s*Math.cos(q)*(1-.35*fond),Y+4,22+(k>0?20:22)*k+20*fond]},j);
   m.boule([0,-20,58],[23,23,22],j,26);
   for(const s of [-1,1]){m.boule([s*28,8,25],[7,23,13],j);m.boule([s*10.5,-39,64],[4.6,3.4,5.6],b,14);m.boule([s*11,-41.6,64],[2.8,1.8,3.9],n,12);m.boule([s*10,-43.2,66],1.1,b,8)}
   m.surface(24,12,(u,w)=>{const q=2*Math.PI*u,s=Math.sin(Math.PI*w);return [11*s*Math.cos(q),-43-13*s*Math.max(-.3,-Math.sin(q)),53+3.2*Math.cos(Math.PI*w)+(Math.sin(q)<0?2.2*s*Math.sin(q)**2:0)]},o);
   m.tuyau([[0,-16,78],[2,-14,85],[7,-13,88]],t=>2.6*(1-.75*t),j,{cotes:8});m.tuyau([[0,-15,78],[-2,-11,83],[-6,-8,84]],t=>2.2*(1-.75*t),j,{cotes:8});
  }));
 },
 grenouille(m,{crane},c){
  const v=matiere(c,.88),clair={...v,c:v.c.map(x=>Math.min(1,x*1.5+.05))},b=matiere('#ffffff',.3,0,.18),n=matiere('#0e1012',.14),r=matiere('#ff8c9c',.8,0,.05);
  m.dans(crane,()=>{
   calotte(m,v,11,{cotes:.7});bord(m,clair,13.5,12,1);
   for(const s of [-1,1]){
    m.boule([s*36,-48,190],[21,19,21],v,28);m.boule([s*38,-61,193],[14,10.5,14.5],b,24);m.boule([s*37.5,-69,193],[7.4,4.6,8.6],n,18);m.boule([s*35,-73,197],[2.4,1.4,2.6],b,10);
    m.dans(q=>[s*48+q[0],-88+Math.abs(q[0])*.25+q[1],147+q[2]],()=>m.boule([0,0,0],[8.5,4,5.5],r,16));
   }
   m.tuyau(Array.from({length:25},(_,i)=>{const a=(i/12-1)*.42,z=149-9*Math.cos(a*3.7);return [84*Math.sin(a)*Math.sqrt(1-((z-110)/92)**2)/.93,-9.5-107*Math.cos(a)*Math.sqrt(1-((z-110)/92)**2)*.99,z]}),1.7,n,{cotes:8});
  });
 },
 glace(m,{haut,crane},c){
  const g=matiere(c,.3,0,.05),biscuit=matiere('#d99a4e',.75),creux=matiere('#a8682c',.8),[x,y]=crane([0,-8,150]),z=haut(x,y,24)-6,couleurs=['#ff3d6e','#ffd23d','#3dc8ff','#7dff5a','#ffffff'].map(h=>matiere(h,.4,0,.12));
  const boule=(q,w)=>{const s=Math.sin(Math.PI*w),k=Math.cos(Math.PI*w),coule=k<-.1?(.5+.5*Math.sin(3*q+.6)*Math.cos(2*q-1.1)):0,bas=Math.max(0,-k);return [(39+4*bas+15*coule*bas)*s*Math.cos(q),(39+4*bas+15*coule*bas)*s*Math.sin(q),24+30*k-(26*coule+3)*bas*s*1.15]};
  m.os(q=>[MOBILE_TETE,OS_TETE,Math.max(0,Math.min(1,(q[2]-z-12)/50))*.8],()=>m.dans(suivi(tourneY(.13),tourneX(-.10),versPoint([x,y,z])),()=>{
   m.surface(60,30,(u,w)=>boule(2*Math.PI*u,w),g);
   // Collerette fondue tout autour de la boule.
   m.surface(90,12,(u,w)=>{const q=2*Math.PI*u,p=2*Math.PI*w,o=1+.24*Math.sin(9*q)+.16*Math.sin(5*q+1),r=39+(5+5*o)*Math.cos(p);return [r*Math.cos(q),r*Math.sin(q),7-3*o+(7+1.5*o)*Math.sin(p)]},g);
   // Cornet pointe en l'air, quadrillé.
   m.surface(72,46,(u,w)=>{const r=(32*(1-w)+1.2)+(w<.06?2.5:0);return [r*Math.cos(2*Math.PI*u),r*Math.sin(2*Math.PI*u),43+92*w]},(u,w)=>{const a=(u*12+w*6)%1,b=((u*12-w*6)%1+1)%1;return a<.16||b<.16?creux:biscuit});
   for(let i=0;i<46;i++){const q=6.283*tirage(i,31),w=.22+.42*tirage(i,32),p=boule(q,w),d=norme([p[0],p[1],(p[2]-24)*1.2]),t=norme([tirage(i,33)-.5,tirage(i,34)-.5,tirage(i,35)-.5]);m.tuyau([-1,1].map(s=>p.map((k,j)=>k+.6*d[j]+s*2.6*t[j])),1.15,couleurs[i%5],{cotes:6})}
  }));
 },
 // Repère du corps au repos, en mm. La fourrure suit la jambe, son bas suit un peu le patin.
 guetres(m,_,c){
  const f=matiere(c,.95),ombre={...f,c:f.c.map(x=>x*.8)};
  for(const [s,J,P] of [[1,3,8],[-1,10,15]])m.os(q=>[J,P,Math.max(.55,Math.min(1,(q[2]+905)/80))],()=>{
   const axe=z=>[s*85,z>-760?8:8-14*borne01(-760,-890,z)],rayon=(z,q)=>58+7*Math.sin(Math.PI*borne01(-600,-880,z))+2.5*Math.sin(5*q+z*.05)+(z<-800?16*borne01(-800,-880,z)*Math.max(0,-Math.sin(q)):0);
   const pt=(q,z,e=0)=>{const [x,y]=axe(z),r=rayon(z,q)+e;return [x+r*Math.cos(q),y+r*Math.sin(q),z]};
   m.surface(34,18,(u,w)=>pt(2*Math.PI*u,-612-268*w,w<.001||w>.999?-14:0),ombre);
   for(let i=0;i<3000;i++){
    const q=6.283*tirage(i,41+s),z=-606-280*tirage(i,43+s),l=13+13*tirage(i,45),a=pt(q,z,-2),b=pt(q+(tirage(i,46)-.5)*.16,z-l*.75,6+7*tirage(i,47)),t=.75+.5*tirage(i,48),w=1.5+1.3*tirage(i,49),h=[-Math.sin(q)*w,Math.cos(q)*w,0];
    m.surface(1,2,(u,v)=>{const k=(u-.5)*2*(1-v**1.5);return a.map((x,j)=>x+(b[j]-x)*v+h[j]*k+(j<2?(j?Math.sin(q):Math.cos(q))*3.5*Math.sin(Math.PI*v):0))},{...f,c:f.c.map(x=>Math.min(1,x*t))});
   }
  });
 }
};
// Calotte commune aux chapeaux : crâne de départ agrandi de e, coupé au bord incliné.
function calotte(m,mat,e,{coutures,cotes=0}={}){
 const [a,b]=BORD,A=73+e,B=91.5+e,C=77+e;
 m.surface(72,26,(u,w)=>{
  const q=2*Math.PI*u,x=Math.cos(q),y=Math.sin(q);let bas=Math.PI/2;
  // Angle où la calotte rejoint le bord.
  for(let i=0;i<9;i++){const Y=-9.5+B*Math.sin(bas)*y;bas=Math.acos(Math.max(-.6,Math.min(1,(a+b*Y-110)/C)))}
  const t=bas*w,r=1+cotes*.012*Math.cos(36*q)*Math.sin(t);return [A*r*Math.sin(t)*x,-9.5+B*r*Math.sin(t)*y,110+C*Math.cos(t)];
 },coutures?u=>{const k=(u*6+.25)%1;return Math.min(k,1-k)<.045?coutures:mat}:mat);
}
function bord(m,mat,e,haut,rond=0){
 const [a,b]=BORD;m.surface(16,72,(u,w)=>{const p=2*Math.PI*u,q=2*Math.PI*w,r=(rond?4.5:1.6)*Math.cos(p),x=(73+e+r-(rond?1:0))*Math.cos(q)*.985,y=-9.5+(91.5+e+r)*Math.sin(q)*.985;return [x,y,a+b*y+haut*.5+haut*.5*Math.sin(p)]},mat);
}
// Un accessoire prêt à afficher : sommets de 15 nombres (position, normale, couleur, matière, os) et triangles.
function modelerAccessoire(id,couleur,appuis){const f=MODELES[id];if(!f)return null;const m=creerModeleur();f(m,appuis,couleur);return m.fin()}

// --- Patins : ces accessoires repeignent les lames et le cuir du modèle. ---
// Reconnaît lame et cuir à leur matière d'origine (src/models/skates.py).
function partiePatin(os,z,c,f){
 if(z>-.80||![3,8,10,15].includes(os))return '';
 if((os===8||os===15)&&z<-.94&&f[1]>.5&&c[2]>.1)return 'lame';
 return c[0]>.4&&c[2]>.6&&f[1]<.2?'cuir':'';
}
// Une lame garde son dessin d'origine : flanc, tranche claire et filet sombre.
const nuanceLame=d=>d[6]>.6?1.25:d[6]>.2?.85:.32;
const TEINTES_PATIN={
 // Collants portés par-dessus la bottine : même couleur, un peu satinée.
 'bottines-collant':{cuir:(d,c)=>({c:lineaire(c).map(x=>x*(.55+.45*Math.min(1,d[6]/.75))),f:[.42,.08,0]})},
 'lames-or':{lame:d=>({c:lineaire('#eda62c').map(x=>Math.min(1,x*nuanceLame(d))),f:[.2,.72,.02]})},
 'lames-neon':{lame:(d,c)=>{const n=nuanceLame(d);return {c:lineaire(c).map(x=>Math.min(1,x*n+(n>1?.10:0))),f:[.35,0,.45]}}},
 // Flammes : leur pointe monte plus ou moins haut selon l'endroit autour du pied.
 'bottines-feu':{cuir:([x,y,z],c)=>{
  const a=Math.atan2(y+.03,Math.abs(x)-.085),h=(z+.955)/.12,b=.42+.30*Math.sin(7*a+1.2)+.16*Math.sin(13*a+.4),t=h-b,vif=lineaire(c),clair=lineaire(tournerTeintes(c,vif[0]>vif[2]?28:-26)).map(v=>Math.min(1,v*1.25+.03));
  return t>.10?{c:[.012,.011,.014],f:[.3,.1,0]}:t>-.10?{c:vif,f:[.4,0,.22]}:{c:clair,f:[.4,0,.28]};
 }}
};
