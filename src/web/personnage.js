// Éditeur de personnage : relie la déformation (tete.js) à l'écran et à la sauvegarde.
const CLE_TETE='patinage.studio.personnage',CLE_TETES='patinage.studio.personnages';
const piecesTete=assets.tetes.pieces,piecesChargees={};
const osTete={tete:boneIndex('Tête'),buste:boneIndex('Buste')};
TRAITS.push(...REGLAGES_VISAGE);PIECES.push(...MECHES);BASES.push(...assets.visages.bases);
const mechesDe=p=>[...Object.keys(POILS).map(k=>p.meches?.[k]??POILS[k]),...(p.moustache||p.barbeForme||p.barbeZones?.length?['barbe']:[]),...(MOUSTACHES.find(q=>q.id===p.moustache)?.piece?[MOUSTACHES.find(q=>q.id===p.moustache).piece]:[])];
// Curseurs des poils : départ, puis passage de 0–1 à la valeur du lecteur.
const DEPART_PEAU={ans:.25,rides:.5,gris:.5,relachement:.5,perte:.5,grains:0,grainsPlace:.2,cheveuxDensite:1,cheveuxSouplesse:1,frontHauteur:.25,maquillage:.1,cils:.3,barbeLongueur:.35,moustacheLongueur:.35,barbeRemplissage:.8,barbeJoue:.35,barbeContour:.3,sourcilEpaisseur:.5,sourcilDensite:.8};
const estReel=p=>p.visage!=='simple';
let modeleBrut=skater,perso=lirePersonnage({},piecesTete),assemblage=0;
try{perso=lirePersonnage(JSON.parse(localStorage.getItem(CLE_TETE)),piecesTete)||perso}catch{}
const brut=g=>({array:g.getAttribute('position').data.array,index:g.index.array,zones:g.userData.zones});
// Tête réaliste : le corps garde son maillage, ses triangles de tête sont retirés.
const visagePiste=creerVisage(renderer,scene,bones,camera,true),corpsPiste=creerCorps(scene,bones,true,visagePiste.lumiere);
function sansTete(g){
 const a=g.getAttribute('position').data.array,idx=g.index.array,garde=[],tete=i=>a[15*i+12]===osTete.tete||(a[15*i+12]===osTete.buste&&a[15*i+2]>.512&&peauDe.has(i));
 const peauDe=new Set();let d=0;for(const [z,n] of g.userData.zones||[]){if(z==='peau'||z==='peau2')for(let i=d;i<d+n;i++)peauDe.add(i);d+=n}
 for(let i=0;i<idx.length;i+=3)if(!(tete(idx[i])||tete(idx[i+1])||tete(idx[i+2])))garde.push(idx[i],idx[i+1],idx[i+2]);
 return garde;
}
// Forme seule : tête chauve, sans poils ni couleurs, pour juger la forme. Réservée à l'onglet Visage.
let formeSeule=true;
const voitForme=()=>!!apercu?.ouvert&&formeSeule&&!$('teteForme').hidden&&estReel(perso);
function habillerVisage(p,nu=voitForme()){
 const q=k=>p.peau?.[k]??DEPART_PEAU[k]??0,zones=nu?[]:p.barbeZones||[],moustache=nu?'':p.moustache||'',barbe=nu?'':p.barbeForme||'';
 // L'âge entraîne tout le reste ; quatre réglages corrigent chacun une partie (0,5 = vieillissement moyen).
 // Le curseur va de 10 à 50 ans. Avant 18 ans, les proportions d'enfant ; ensuite, le vieillissement (1 = 80 ans).
 const ans=10+40*q('ans'),age=Math.max(0,(ans-18)/62),jeune=Math.max(0,Math.min(1,(18-ans)/8)),pousse=borne01(13,17.5,ans);
 const part=k=>2*q(k),rides=Math.min(1,age**.92*part('rides')),gris=Math.min(1.1,1.10*borne01(.22,1.04,age)*part('gris')),perte=Math.min(.8,.42*borne01(.35,1,age)*part('perte'));
 couleursVisage.ride.value=rides;couleursVisage.tache.value=nu?0:Math.min(1,borne01(.40,1,age)*part('rides'));
 couleursVisage.grisCheveux.value=gris;couleursVisage.grisBarbe.value=Math.min(1.1,gris*1.12);couleursVisage.grisSourcils.value=Math.min(1,gris*.72);
 poserMarques(nu?0:q('grains'),q('grainsPlace'),nu?'':p.cicatrice);
 poilsVisage.longueur.cils=nu?0:.35+.95*q('cils');const idCils=p.maquillage?.cils?.forme||p.cilsForme||'';poserCils(idCils);const formeCils=FORMES_CILS.find(f=>f.id===idCils);poilsVisage.epaisseur.cils=nu?0:(.55+.6*q('cils'))*(formeCils.epais||1);couleursVisage.argile.value=nu?1:0;poilsVisage.longueur.barbe=.12+1.98*q('barbeLongueur');poilsVisage.longueur.poilMoustache=.12+1.68*q('moustacheLongueur');poilsVisage.longueur.moustache=Math.min(1,.45+1.6*q('moustacheLongueur'));poilsVisage.densite={cils:formeCils.double?1:.5,sourcils:(.1+.9*q('sourcilDensite'))*(1-.35*perte),moustache:.25+.75*q('barbeRemplissage')};poilsVisage.epaisseur.sourcils=.4+1.2*q('sourcilEpaisseur');
 porterMeches(nu?[]:mechesDe(p));
 cheveuxVivants.regler(q('cheveuxSouplesse'));
 taillerCheveux({implantation:p.implantation,front:(q('frontHauteur')-.25)*24,densite:(.15+.85*q('cheveuxDensite'))*(1-perte)});
 taillerBarbe({moustache,barbe,zones,remplissage:pousse<.05?-1:(.12+.88*q('barbeRemplissage'))*pousse,joue:q('barbeJoue'),contour:q('barbeContour'),rase:[q('moustacheLongueur')<.04,q('barbeLongueur')<.04]});
 const vieux=vieillir(p.traits||{},Math.min(1.4,age*part('relachement'))),traits={...vieux.traits};
 if(jeune)for(const [k,v] of Object.entries(JEUNE_TRAITS))traits[k]=(traits[k]||0)+v*jeune;
 deformerVisage(traits,melangeDe(p),vieux.ajout,p.morceaux);
 reglerIris(p);peindreFard(p.maquillage?.calques);teindrePoils(p.maquillage);
 for(const k of ['peau','cheveux','levres'])couleursVisage[k].value.set(...(p.couleurs[k]?lineaire(p.couleurs[k]):teinte(brut(modeleBrut),k)));
 couleursVisage.sourcils.value.set(...(p.couleurs.sourcils?lineaire(p.couleurs.sourcils):couleursVisage.cheveux.value.toArray()));
 couleursVisage.barbe.value.set(...(p.couleurs.barbe?lineaire(p.couleurs.barbe):couleursVisage.cheveux.value.toArray()));
 for(const k of ['rousseur','maquillage'])couleursVisage[k].value=q(k);
 couleursVisage.barbeRase.value=zones.length||moustache||barbe?.8*pousse:0;
 reglerPoils();recoudre();parure.porter(p,nu);
}
// Couleurs et motif de chaque œil. Sans réglage propre, l'œil droit copie le gauche.
function reglerIris(p){
 const base=p.couleurs.iris?lineaire(p.couleurs.iris):teinte(brut(modeleBrut),'iris'),u=couleursVisage;
 [p.iris||{},p.irisDroit||p.iris||{}].forEach((q,i)=>{
  const a=i&&p.irisDroit?.couleur?lineaire(p.irisDroit.couleur):base,v=k=>q[k]??DEPART_IRIS[k];
  u.irisA.value[i].set(...a);u.irisB.value[i].set(...(q.centre?lineaire(q.centre):centreIris(a)));u.irisC.value[i].set(...(q.bord?lineaire(q.bord):a));
  u.irisM.value[i].set(Math.max(0,MOTIFS_IRIS.findIndex(m=>m.id===v('motif'))),v('etendue'),q.bord?1:0,.86+.28*v('taille'));
 });
}
let corps=null;
async function habiller(p){
 const reel=estReel(p);visagePiste.montrer(reel);if(apercu)apercu.visage.montrer(reel);
 if(reel){
  const jeton=++assemblage,base=modeleBrut,cle=JSON.stringify(p.couleurs);
  const ids=mechesDe(p);if(ids.some(id=>!mechesPretes[id])){await preparerMeches(ids);if(jeton!==assemblage||base!==modeleBrut)return}
  // Un curseur du visage ne touche pas au corps : inutile de le réassembler.
  if(corps&&corps.base===base&&corps.cle===cle&&actor.geometry===corps.g){formerCorps(corps.g,corps.source,p.corps,p.tenue);reglerGabarit(p.corps);habillerVisage(p);changed=dirty=true;if(apercu)apercu.sale=true;return}
  const r=assembler(brut(base),[],{couleurs:p.couleurs},osTete),old=actor.geometry;
  const g=geometrie(r.array,r.index);g.userData.zones=base.userData.zones;g.setIndex(new T.BufferAttribute(Uint32Array.from(horsCorps(base,sansTete(g))),1));
  corps={base,cle,g,source:r.array.slice()};formerCorps(g,corps.source,p.corps,p.tenue);reglerGabarit(p.corps);habillerVisage(p);actor.geometry=mirror.geometry=g;if(apercu)apercu.forme.geometry=g;if(old!==modeleBrut)old.dispose();
  parure.porter(p,voitForme());changed=dirty=true;if(apercu)apercu.sale=true;return;
 }
 // Un réglage plus récent annule un assemblage encore en attente de ses pièces.
 const jeton=++assemblage,base=modeleBrut;
 const ids=[p.coiffure,p.barbe,p.lunettes].filter(k=>k&&k!=='modele');
 for(const id of ids)piecesChargees[id]=piecesChargees[id]||brut(await unpack(assets['piece-'+id]));
 if(jeton!==assemblage||base!==modeleBrut)return;
 // Le maillage d'origine n'est jamais touché : il sert de départ à chaque réglage.
 const r=assembler(brut(base),ids.map(id=>piecesChargees[id]),p,osTete),next=geometrie(r.array,Uint32Array.from(horsCorps(base,r.index)));
 couleursVisage.peau.value.set(...(p.couleurs.peau?lineaire(p.couleurs.peau):teinte(brut(base),'peau')));
 corps={base,cle:'',g:next,source:r.array.slice()};formerCorps(next,corps.source,p.corps,p.tenue);reglerGabarit(p.corps);
 const old=actor.geometry;
 actor.geometry=mirror.geometry=next;if(apercu)apercu.forme.geometry=next;
 if(old!==modeleBrut&&old!==next)old.dispose();
 parure.porter(p);
 changed=dirty=true;if(apercu)apercu.sale=true;
}
function garderPersonnage(){try{localStorage.setItem(CLE_TETE,JSON.stringify(perso))}catch{message('Ce navigateur ne peut pas garder le personnage.')}}

// Aperçu séparé : même modèle et mêmes couleurs, au repos, sans déranger la lecture.
let apercu=null;
function creerApercu(){
 const toile=$('teteVue'),rendu=new T.WebGLRenderer({canvas:toile,antialias:true,alpha:true});
 rendu.setClearColor(0,0);
 const monde=new T.Scene(),oeil=new T.PerspectiveCamera(22,1,.05,10);oeil.up.set(0,0,1);
 const repos=osDebout(info.names.map(()=>new M()),gabaritApercu,false);
 const matiere=shade({SKATE:1});matiere.uniforms={rig:{value:repos},grip:{value:new T.Vector2()}};
 const forme=new T.Mesh(actor.geometry,matiere);forme.frustumCulled=false;monde.add(forme);
 const visageApercu=creerVisage(rendu,monde,repos,oeil,false);visageApercu.montrer(estReel(perso));parure.brancher(monde,repos,false);creerCorps(monde,repos,false,visageApercu.lumiere);
 apercu={forme,repos,entier:false,visage:visageApercu,az:.5,el:.04,zoom:1,sale:true,ouvert:false};
 const doigts=new Map(),rond=element('div',{id:'anneauFard',hidden:true});toile.parentNode.append(rond);
 // Le cercle montre la taille du pinceau sur le visage.
 function anneau(e){
  const actif=e&&gesteFard.actif(),p=actif&&apercu.viser(e.clientX,e.clientY),r=p?gesteFard.rayon():0;toile.style.cursor=p?r?'none':gesteFard.outil()==='deplacer'?'move':'crosshair':'';rond.hidden=!r;if(!r)return;
  const q=apercu.viser(e.clientX+6,e.clientY)||apercu.viser(e.clientX-6,e.clientY),k=q?6/Math.max(.05,Math.hypot(q[0]-p[0],q[1]-p[1])):4,c=toile.parentNode.getBoundingClientRect(),t=Math.max(4,Math.min(400,2*r*k));
  rond.style.width=rond.style.height=t+'px';rond.style.left=e.clientX-c.left+'px';rond.style.top=e.clientY-c.top+'px';
 }
 let geste=0;
 toile.onpointerdown=e=>{toile.setPointerCapture(e.pointerId);if(!geste&&!doigts.size&&e.button<1&&gesteFard.actif()&&gesteFard.debut(apercu.viser(e.clientX,e.clientY))){geste=e.pointerId;return}doigts.set(e.pointerId,[e.clientX,e.clientY])};
 toile.onpointermove=e=>{
  if(e.pointerId===geste){anneau(e);for(const k of e.getCoalescedEvents?.()||[])gesteFard.suite(apercu.viser(k.clientX,k.clientY));gesteFard.suite(apercu.viser(e.clientX,e.clientY));return}
  if(!e.buttons)anneau(e);
  const q=doigts.get(e.pointerId);if(!q)return;
  if(doigts.size===2){
   const a=[...doigts.values()].find(v=>v!==q);
   apercu.zoom=clamp(apercu.zoom*Math.hypot(q[0]-a[0],q[1]-a[1])/Math.max(1,Math.hypot(e.clientX-a[0],e.clientY-a[1])),.45,2.2);
  }else{apercu.az-=(e.clientX-q[0])*.009;apercu.el=clamp(apercu.el+(e.clientY-q[1])*.007,-1.1,1.3)}
  doigts.set(e.pointerId,[e.clientX,e.clientY]);apercu.sale=true;
 };
 toile.onpointerleave=()=>anneau();
 toile.onpointerup=toile.onpointercancel=toile.onlostpointercapture=e=>{if(e.pointerId===geste){geste=0;gesteFard.fin()}doigts.delete(e.pointerId)};
 toile.onwheel=e=>{e.preventDefault();apercu.zoom=clamp(apercu.zoom*Math.exp(.001*e.deltaY),.45,2.2);apercu.sale=true};
 const cible=new V();
 // Petite image de face, prise entre deux affichages.
 apercu.photo=(l,h,vue={cible:[0,.004,.640],de:[.36,-.80,.03],recul:.80})=>{
  const r=rendu.getPixelRatio(),w=toile.width,k=toile.height,a=oeil.aspect;rendu.setPixelRatio(1);rendu.setSize(l,h,false);oeil.aspect=l/h;
  const debout=apercu.entier;cadrerEntier(!!vue.entier);cible.set(...vue.cible);oeil.position.set(...vue.de).multiplyScalar(vue.recul).add(cible);oeil.lookAt(cible);oeil.updateProjectionMatrix();oeil.updateMatrixWorld();
  apercu.visage.preparer(oeil,2*h);rendu.render(monde,oeil);const u=toile.toDataURL();
  rendu.setPixelRatio(r);rendu.setSize(w/r,k/r,false);oeil.aspect=a;cadrerEntier(debout);apercu.sale=true;return u;
 };
 apercu.dessiner=()=>{
  if(!apercu.ouvert)return;
  requestAnimationFrame(apercu.dessiner);
  const w=toile.clientWidth,h=toile.clientHeight,r=Math.min(2,devicePixelRatio||1);
  if(!w||!h)return;
  if(toile.width!==Math.round(w*r)||toile.height!==Math.round(h*r)){rendu.setPixelRatio(r);rendu.setSize(w,h,false);oeil.aspect=w/h;apercu.sale=true}
  if(!apercu.sale)return;apercu.sale=false;
  cadrer();apercu.visage.preparer();rendu.render(monde,oeil);
 };
 const cadrer=()=>{
  const [x,y,z,pres]=apercu.point||[0,-.005,.645,1];cible.set(x,y,z);
  const dist=1.02*pres*apercu.zoom*Math.max(1,.86/oeil.aspect);
  oeil.position.set(Math.sin(apercu.az)*Math.cos(apercu.el),-Math.cos(apercu.az)*Math.cos(apercu.el),Math.sin(apercu.el)).multiplyScalar(dist).add(cible);
  oeil.lookAt(cible);oeil.updateProjectionMatrix();oeil.updateMatrixWorld();
 };
 // Point du visage de repos sous le curseur, en mm sur la carte du maquillage, ou rien.
 const rayon=new T.Raycaster(),souris=new T.Vector2(),A=new V(),B=new V(),C=new V(),P=new V(),Q=new V(),bary=new V();
 apercu.viser=(x,y)=>{
  const r=toile.getBoundingClientRect();cadrer();souris.set(2*(x-r.left)/r.width-1,1-2*(y-r.top)/r.height);rayon.setFromCamera(souris,oeil);
  const ray=rayon.ray;ray.origin.sub(Q.set(0,-.013,.558));const p=peauVisage.getAttribute('position').array,{index,masques,repos}=visage;let loin=1e9,ici=null;
  for(let t=0;t<index.length;t+=3){
   const [a,b,c]=[index[t],index[t+1],index[t+2]];if(masques[8*a+7]>.3)continue;
   if(!ray.intersectTriangle(A.fromArray(p,3*a),B.fromArray(p,3*b),C.fromArray(p,3*c),false,P))continue;
   const d=P.distanceToSquared(ray.origin);if(d>=loin)continue;loin=d;T.Triangle.getBarycoord(P,A,B,C,bary);const m=[0,1,2].map(k=>1000*(bary.x*repos[3*a+k]+bary.y*repos[3*b+k]+bary.z*repos[3*c+k]));ici=m[1]<14?[deroule(m[0],m[1]),m[2]]:null;
  }
  return ici;
 };
}
function regarder(az){if(apercu){apercu.az=az;apercu.el=.02;apercu.sale=true}}

// Réglages en cours. Annuler rend le personnage d'avant l'ouverture.
let attente=false,avantEdition=null;
function rafraichir(){
 if(attente)return;attente=true;
 requestAnimationFrame(()=>{attente=false;atelierVignettes.rafraichir();habiller(perso).catch(e=>{console.error(e);message('Cette pièce ne peut pas être affichée.')})});
}
const TEINTES={
 peau:['#e9bfa6','#dfa98a','#d59673','#c98262','#b06c48','#8e4b33','#6b3f2a','#4a2a1e'],
 iris:['#784027','#3f2417','#a6652e','#6f7d3a','#3e8a4a','#4f86a8','#2f6fc4','#7b8791'],
 cheveux:['#17121a','#281726','#4a2b20','#7a4a2a','#a8662f','#d0a25c','#ead7ae','#9a3b1e','#8d8f96','#e6e6ea'],
 levres:['#8d293e','#b5474f','#c46d64','#a65a4c','#7a3b35','#d2697f','#5e1f2e'],
 sourcils:['#17121a','#4a2b20','#7a4a2a','#a8662f','#8d8f96'],
 barbe:['#17121a','#4a2b20','#7a4a2a','#a8662f','#8d8f96','#e6e6ea'],
 lunettes:['#1b2533','#6b3a22','#b08a3c','#8c97a3','#a3263c','#1f6f74']
};
const NOMS_TEINTES={peau:'Peau',iris:'Yeux',cheveux:'Cheveux',sourcils:'Sourcils',levres:'Lèvres',barbe:'Barbe',lunettes:'Lunettes'};
const AUTOMATIQUE={sourcils:'Comme les cheveux',barbe:'Comme les cheveux'};
function element(tag,props={},...fils){const n=Object.assign(document.createElement(tag),props);n.append(...fils);return n}
// Vignettes des visages de départ : la forme seule, pour que rien d'autre ne les fasse se ressembler.
const vignettes=[],traitsParBase={};
function dessinerVignettes(){
 if(vignettes.length||!apercu||!estReel(perso))return;
 const vue=apercu.visage;apercu.forme.visible=false;habillerVisage({couleurs:{}},true);vue.montrer(true);
 for(const b of BASES){deformerVisage({},b.melange);vignettes.push(apercu.photo(132,150))}
 apercu.forme.visible=true;habillerVisage(perso);apercu.sale=true;changed=dirty=true;
 document.querySelectorAll('.base img').forEach((m,i)=>{m.src=vignettes[i]});
}
function montrerForme(v){formeSeule=v;$('teteSeule').setAttribute('aria-pressed',v);rafraichir()}
function choixBase(){
 const rang=element('div',{className:'bases'}),actuelle=perso.melange?'':perso.base||BASES[0].id;rang.setAttribute('role','group');rang.setAttribute('aria-label','Visage de départ');
 BASES.forEach((b,i)=>{
  const m=element('img',{alt:'',src:vignettes[i]||'data:,'}),q=element('button',{type:'button',className:'base',title:b.name,onclick:()=>{
   if(b.id===actuelle)return;
   // Les réglages faits sur chaque base sont retrouvés en y revenant.
   if(actuelle)traitsParBase[actuelle]=perso.traits;delete perso.melange;perso.traits=traitsParBase[b.id]||{};if(i)perso.base=b.id;else delete perso.base;panneauForme();rafraichir();
  }},m);
  q.setAttribute('aria-label',b.name);q.setAttribute('aria-pressed',b.id===actuelle);rang.append(q);
 });
 setTimeout(dessinerVignettes);
 return element('section',{},element('h3',{textContent:'Visage de départ'}),rang);
}
// Choix par morceaux : une partie du visage à la fois. Presque tous ont en plus des formes typées.
let morceauOuvert='contour';
function choixMorceaux(){
 const m=MORCEAUX.find(q=>q.id===morceauOuvert),rang=element('div',{className:'choixPiece'}),b=bloc('Morceau par morceau',rang),actuel=perso.morceaux?.[m.id]||'';
 for(const q of MORCEAUX){const n=element('button',{type:'button',textContent:q.nom+(perso.morceaux?.[q.id]?' •':''),onclick:()=>{morceauOuvert=q.id;b.replaceWith(choixMorceaux());atelierVignettes.rafraichir()}});n.setAttribute('aria-pressed',q.id===m.id);rang.append(n)}
 const typees=FORMES_TYPEES[m.id]||[],grille=l=>grilleChoix('morceau-'+m.id,l.map(q=>({...q,vue:m.id})),actuel,id=>{ESSAIS['morceau-'+m.id](perso,id);b.replaceWith(choixMorceaux());rafraichir()});
 const reglages=REGLAGES_FINS.filter(r=>r.galerie===m.id),mien={id:'',name:'Le mien'},visages=BASES.map((q,i)=>({id:q.id,name:String(i+1)}));
 perso.traits=perso.traits||{};for(const r of reglages)b.append(curseurForme(m.nom,r.id,r.nom,perso.traits));
 b.append(grille(typees.length?[mien,...typees]:[mien,...visages]));
 if(typees.length&&!m.sansDepart)b.append(element('p',{className:'aide',textContent:'Ou ceux des douze visages de départ :'}),grille(visages));
 return b;
}
// Un curseur de forme, de -100 à 100. Un double clic le remet au milieu.
function curseurForme(groupe,id,nom,valeurs){
 const valeur=element('output'),curseur=element('input',{type:'range',min:-100,max:100,step:1,value:Math.round(100*(valeurs[id]||0))});
 curseur.setAttribute('aria-label',groupe+' · '+nom);
 const ecrire=()=>{const v=+curseur.value;valeur.textContent=(v>0?'+':'')+v;if(v)valeurs[id]=v/100;else delete valeurs[id]};
 curseur.oninput=()=>{ecrire();rafraichir()};
 curseur.ondblclick=()=>{curseur.value=0;ecrire();rafraichir()};
 ecrire();return element('label',{className:'reglage'},element('span',{textContent:nom}),curseur,valeur);
}
const EN_GALERIE=new Set(REGLAGES_FINS.filter(r=>r.galerie).map(r=>r.id));
function panneauForme(){
 const boite=$('teteForme');boite.replaceChildren();
 const reel=estReel(perso),cle=reel?'traits':'forme',valeurs=perso[cle]=perso[cle]||{},choix=element('div',{className:'choixPiece'});
 for(const [nom,v] of [['Tête réaliste',true],['Ancienne tête',false]]){
  const b=element('button',{type:'button',textContent:nom,onclick:()=>{if(v)delete perso.visage;else perso.visage='simple';toutAfficher();rafraichir()}});
  b.setAttribute('aria-pressed',v===reel);choix.append(b);
 }
 boite.append(choix);
 if(reel)boite.append(choixBase(),choixMorceaux());
 (reel?FORMES_VISAGE:FORMES).forEach((g,i)=>{
  const bloc=element('details',{open:i<1||g.reglages.some(([k])=>valeurs[k])},element('summary',{textContent:g.groupe}));
  for(const [id,nom] of g.reglages)if(!reel||!EN_GALERIE.has(id))bloc.append(curseurForme(g.groupe,id,nom,valeurs));
  boite.append(bloc);
 });
}
// La couleur de base est celle du modèle. Elle prend la place de la teinte la plus
// proche si elle manque dans la palette : une pastille est donc toujours choisie.
function palette(k,actuelle){
 const c=teinte(brut(modeleBrut),k),base=c?enHexa(c):TEINTES[k][0],liste=[...TEINTES[k]];
 if(!liste.includes(base)){
  const rvb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),b=rvb(base),ecart=h=>Math.hypot(...rvb(h).map((v,i)=>v-b[i]));
  const proche=liste.reduce((a,h)=>ecart(h)<ecart(a)?h:a);
  if(proche!==actuelle)liste[liste.indexOf(proche)]=base;
 }
 return {base,liste};
}
// Yeux : couleur principale, mélanges prêts, motif, puis couleurs du centre et du bord. Chaque œil peut avoir les siens.
let oeilOuvert=0;
function panneauIris(){
 if(!perso.irisDroit)oeilOuvert=0;
 const droit=oeilOuvert===1,cle=droit?'irisDroit':'iris',q=perso[cle]||{},cote=droit?'irisD':'irisG',{base,liste}=palette('iris',perso.couleurs.iris);
 const principale=(droit&&q.couleur)||perso.couleurs.iris||base,refaire=()=>{panneauCouleurs();rafraichir()};
 const poser=o=>{const r={...perso[cle],...o};for(const k in r)if(r[k]===undefined)delete r[k];if(droit||Object.keys(r).length)perso[cle]=r;else delete perso[cle]};
 const poserPrincipale=c=>{if(droit)poser({couleur:c});else{const avant=perso.couleurs.iris||base;if(perso.irisDroit&&!perso.irisDroit.couleur)perso.irisDroit.couleur=avant;perso.couleurs.iris=c}};
 const s=bloc('Yeux');
 const c=element('input',{type:'checkbox',checked:!!perso.irisDroit,onchange:()=>{if(c.checked){perso.irisDroit={...perso.iris,couleur:perso.couleurs.iris||base};oeilOuvert=1}else delete perso.irisDroit;refaire()}}),rang=element('div',{className:'choixPiece'},element('label',{},c,' Yeux différents'));
 if(perso.irisDroit)['Œil gauche','Œil droit'].forEach((nom,i)=>{const b=element('button',{type:'button',textContent:nom,onclick:()=>{oeilOuvert=i;refaire()}});b.setAttribute('aria-pressed',i===oeilOuvert);rang.append(b)});
 s.append(rang);
 // Une rangée de pastilles et une couleur libre.
 const rangee=(nom,couleurs,actuelle,ecrire,vide)=>{
  const r=element('div',{className:'pastilles'},element('span',{className:'nomTeinte',textContent:nom}));
  if(vide){const b=element('button',{type:'button',className:'auto',textContent:vide,onclick:()=>{ecrire(undefined);refaire()}});b.setAttribute('aria-pressed',!actuelle);r.append(b)}
  for(const h of couleurs){const b=element('button',{type:'button',className:'pastille',title:h,onclick:()=>{ecrire(h);refaire()}});b.style.background=h;b.setAttribute('aria-label',nom+' '+h);b.setAttribute('aria-pressed',h===actuelle);r.append(b)}
  const libre=element('input',{type:'color',value:actuelle||couleurs[0],title:'Choisir une autre couleur'});libre.setAttribute('aria-label',nom+' · autre couleur');libre.classList.toggle('choisie',!!actuelle&&!couleurs.includes(actuelle));
  libre.oninput=()=>{ecrire(libre.value);rafraichir()};libre.onchange=refaire;r.append(libre);return r;
 };
 s.append(rangee('Principale',liste,principale,poserPrincipale));
 const pareil=m=>m.couleur===principale&&m.motif===q.motif&&m.centre===q.centre&&m.bord===q.bord&&m.etendue===(q.etendue??DEPART_IRIS.etendue);
 const essayer=(genre,id)=>{if(genre==='melange'&&!droit)poserPrincipale(MELANGES_IRIS.find(m=>m.id===id).couleur);ESSAIS[cote+'-'+genre](perso,id);refaire()};
 s.append(element('p',{className:'aide',textContent:'Mélanges prêts'}),grilleChoix(cote+'-melange',MELANGES_IRIS.map(m=>({...m,vue:cote})),MELANGES_IRIS.find(pareil)?.id,id=>essayer('melange',id)));
 s.append(element('p',{className:'aide',textContent:'Motif'}),grilleChoix(cote+'-motif',MOTIFS_IRIS.map(m=>({...m,vue:cote})),q.motif||'uni',id=>essayer('motif',id)));
 const curseur=(k,nom)=>{const v=element('output'),i=element('input',{type:'range',min:0,max:100,step:1,value:Math.round(100*(q[k]??DEPART_IRIS[k]))});i.setAttribute('aria-label',nom);v.textContent=i.value;i.oninput=()=>{v.textContent=i.value;poser({[k]:i.value/100});rafraichir()};return element('label',{className:'reglage'},element('span',{textContent:nom}),i,v)};
 if(q.motif&&q.motif!=='uni')s.append(rangee('Deuxième',['#d0a03c','#8a4f22','#c3ccd1','#9fd0b0','#3f7fc0','#3e8a4a'],q.centre,v=>poser({centre:v}),'Auto'),curseur('etendue','Étendue du motif'));
 s.append(rangee('Bord',['#26323d','#1c3563','#1f4a3a','#3f2412','#5a2f12'],q.bord,v=>poser({bord:v}),'Aucun'),curseur('taille','Taille de l’iris'));
 return s;
}
function panneauCouleurs(){
 const boite=$('teteCouleurs');boite.replaceChildren();
 for(const k of COULEURS){
  if(estReel(perso)&&k==='lunettes')continue;
  if(estReel(perso)&&k==='iris'){boite.append(panneauIris());continue}
  const rang=element('div',{className:'pastilles'}),auto=AUTOMATIQUE[k],{base,liste}=palette(k,perso.couleurs[k]);
  const actuelle=perso.couleurs[k]||(auto?'':base);
  const choisir=v=>{if(v)perso.couleurs[k]=v;else delete perso.couleurs[k];panneauCouleurs();rafraichir()};
  if(auto){
   const b=element('button',{type:'button',className:'auto',textContent:auto,onclick:()=>choisir('')});
   b.setAttribute('aria-pressed',!actuelle);rang.append(b);
  }
  for(const c of liste){
   const b=element('button',{type:'button',className:'pastille',title:c,onclick:()=>choisir(c)});
   b.style.background=c;b.setAttribute('aria-label',NOMS_TEINTES[k]+' '+c);b.setAttribute('aria-pressed',actuelle===c);rang.append(b);
  }
  const libre=element('input',{type:'color',value:actuelle||liste[0],title:'Choisir une autre couleur'});
  libre.setAttribute('aria-label',NOMS_TEINTES[k]+' · autre couleur');
  libre.classList.toggle('choisie',!!actuelle&&!liste.includes(actuelle));
  libre.oninput=()=>{perso.couleurs[k]=libre.value;rafraichir()};libre.onchange=()=>choisir(libre.value);rang.append(libre);
  boite.append(element('section',{},element('h3',{textContent:NOMS_TEINTES[k]}),rang));
 }
}
// Curseurs de 0 à 100 rangés dans perso.peau.
function curseursPeau(ou,liste,dire={}){
 const q=perso.peau=perso.peau||{};
 for(const [k,nom] of liste){
  const valeur=element('output'),c=element('input',{type:'range',min:0,max:100,step:1,value:Math.round(100*(q[k]??DEPART_PEAU[k]??0))});c.setAttribute('aria-label',nom);
  const dit=()=>{valeur.textContent=dire[k]?dire[k](c.value/100):c.value};dit();
  c.oninput=()=>{q[k]=c.value/100;dit();rafraichir()};
  ou.append(element('label',{className:'reglage'},element('span',{textContent:nom}),c,valeur));
 }
}
const bloc=(titre,...fils)=>element('section',{},element('h3',{textContent:titre}),...fils);
const poserChoix=(cle,panneau)=>v=>{if(v&&v!=='naturelle'||cle==='moustache'&&v)perso[cle]=v;else delete perso[cle];if(cle==='barbeForme')delete perso.barbeZones;panneau();rafraichir()};
const poserMeche=(kind,panneau)=>id=>{const m={...perso.meches};if(id===POILS[kind])delete m[kind];else m[kind]=id;if(Object.keys(m).length)perso.meches=m;else delete perso.meches;panneau();rafraichir()};
const versReel=(boite,texte)=>boite.append(element('p',{textContent:texte}));
function panneauBarbe(){
 const boite=$('teteBarbe');boite.replaceChildren();if(!estReel(perso)){versReel(boite,'La barbe de l’ancienne tête se choisit dans l’onglet Cheveux.');return}
 const zones=perso.barbeZones||[],barbe=perso.barbeForme||'';
 if((perso.peau?.ans??DEPART_PEAU.ans)<.18)boite.append(element('p',{className:'aide',textContent:'La barbe pousse peu à peu entre 14 et 17 ans. Choisissez un âge plus élevé dans Peau et âge pour la voir entière.'}));
 const m=bloc('Moustache',grilleChoix('moustache',MOUSTACHES.map(q=>({...q,vue:'bouche'})),perso.moustache||'',poserChoix('moustache',panneauBarbe)));
 if(perso.moustache)curseursPeau(m,[['moustacheLongueur','Longueur de la moustache']]);
 const b=bloc('Barbe',grilleChoix('barbe',BARBES.map(q=>({...q,vue:'bas'})),zones.length?null:barbe,poserChoix('barbeForme',panneauBarbe))),rang=element('div',{className:'choixPiece zonesBarbe'},element('span',{textContent:'Ou zones au choix'}));
 for(const [k,nom] of ZONES_BARBE){
  const c=element('input',{type:'checkbox',checked:zones.includes(k),onchange:()=>{const l=BARBE.filter(q=>q===k?c.checked:zones.includes(q));delete perso.barbeForme;if(l.length)perso.barbeZones=l;else delete perso.barbeZones;panneauBarbe();rafraichir()}});rang.append(element('label',{},c,' '+nom));
 }
 b.append(rang);if(barbe||zones.length)curseursPeau(b,[['barbeLongueur','Longueur de la barbe'],['barbeJoue','Hauteur sur les joues']]);
 boite.append(m,b);if(barbe||zones.length||perso.moustache){const r=bloc('Réglages communs');curseursPeau(r,[['barbeRemplissage','Remplissage'],['barbeContour','Contour net']]);boite.append(r)}
}
const ageEnAns=v=>Math.round(10+40*v)+' ans';
function panneauPeau(){
 const boite=$('tetePeau');boite.replaceChildren();if(!estReel(perso)){versReel(boite,'L’âge et la peau se règlent sur la tête réaliste.');return}
 const a=bloc('Âge');curseursPeau(a,[['ans','Âge']],{ans:ageEnAns});
 a.append(element('p',{className:'aide',textContent:'Au milieu : vieillissement moyen. À 0, l’effet disparaît.'}));curseursPeau(a,[['rides','Rides et taches'],['gris','Cheveux gris'],['relachement','Relâchement'],['perte','Cheveux clairsemés']]);
 const g=bloc('Peau');curseursPeau(g,[['rousseur','Taches de rousseur'],['grains','Grains de beauté'],['grainsPlace','Place des grains'],['maquillage','Rouge à lèvres']]);
 boite.append(a,g,bloc('Cicatrice',grilleChoix('cicatrice',CICATRICES.map(q=>({...q,vue:'visage'})),perso.cicatrice||'',poserChoix('cicatrice',panneauPeau))));
}
let familleOuverte='';
function panneauPieces(){
 const boite=$('tetePieces');boite.replaceChildren();
 if(estReel(perso)){
  const genre=k=>MECHES.filter(p=>p.kind===k),choisie=k=>perso.meches?.[k]??POILS[k];
  const i=bloc('Implantation',grilleChoix('implantation',IMPLANTATIONS.map(q=>({...q,vue:q.vue||'front'})),perso.implantation||'naturelle',poserChoix('implantation',panneauPieces)));curseursPeau(i,[['frontHauteur','Hauteur du front'],['cheveuxDensite','Densité des cheveux'],['cheveuxSouplesse','Mouvement des cheveux']]);
  const s=bloc('Sourcils',grilleChoix('sourcils',genre('sourcils').map(q=>({...q,vue:'yeux'})),choisie('sourcils'),poserMeche('sourcils',panneauPieces)));curseursPeau(s,[['sourcilEpaisseur','Épaisseur des sourcils'],['sourcilDensite','Densité des sourcils']]);
  const cils=bloc('Cils',grilleChoix('cilsForme',FORMES_CILS.map(q=>({...q,vue:'cils'})),perso.cilsForme||'',poserChoix('cilsForme',panneauPieces)));curseursPeau(cils,[['cils','Longueur des cils']]);
  // Les coiffures se rangent par famille ; celle de la coiffure portée est ouverte.
  const coiffures=genre('coiffure'),portee=coiffures.find(q=>q.id===choisie('coiffure'))?.famille;familleOuverte=familleOuverte||portee||coiffures[0].famille;
  const rang=element('div',{className:'choixPiece'});
  for(const f of new Set(coiffures.map(q=>q.famille))){const n=element('button',{type:'button',textContent:f+(f===portee?' •':''),onclick:()=>{familleOuverte=f;panneauPieces();atelierVignettes.rafraichir()}});n.setAttribute('aria-pressed',f===familleOuverte);rang.append(n)}
  boite.append(bloc('Coiffure',rang,grilleChoix('coiffure',coiffures.filter(q=>q.famille===familleOuverte).map(q=>({...q,vue:q.vue||'cheveux'})),choisie('coiffure'),poserMeche('coiffure',panneauPieces))),i,s,cils);
  return;
 }
 for(const [kind,titre,vide,cle] of [['coiffure','Coiffure','Du modèle','modele'],['barbe','Barbe','Aucune',''],['lunettes','Lunettes','Aucune','']]){
  const rang=element('div',{className:'choixPiece'});
  const liste=[{id:cle,name:vide},...piecesTete.filter(p=>p.kind===kind)];
  for(const p of liste){
   const b=element('button',{type:'button',textContent:p.name,onclick:()=>{perso[kind]=p.id;panneauPieces();rafraichir()}});
   b.setAttribute('aria-pressed',perso[kind]===p.id);rang.append(b);
  }
  boite.append(element('section',{},element('h3',{textContent:titre}),rang));
 }
 const details=element('div',{className:'choixPiece'});
 for(const [k,nom] of [['bijoux','Boucles d’oreilles'],['cils','Cils marqués']]){
  const c=element('input',{type:'checkbox',checked:perso[k],onchange:()=>{perso[k]=c.checked;rafraichir()}});
  details.append(element('label',{},c,' '+nom));
 }
 boite.append(element('section',{},element('h3',{textContent:'Détails'}),details));
}
function toutAfficher(){panneauForme();panneauCouleurs();panneauPieces();panneauBarbe();panneauPeau();panneauFard();panneauAccessoires();panneauTenue();panneauCorps();panneauListe()}
const oublierBases=()=>{for(const k in traitsParBase)delete traitsParBase[k]};
function adopter(p){oublierBases();perso=p;noterFard();noterTenue();toutAfficher();rafraichir()}


// Personnages gardés dans ce navigateur, ou échangés par fichier.
function lireListe(){try{return JSON.parse(localStorage.getItem(CLE_TETES)).map(p=>lirePersonnage(p,piecesTete)).filter(p=>p?.nom)}catch{return []}}
function ecrireListe(l){try{localStorage.setItem(CLE_TETES,JSON.stringify(l));return true}catch{message('Ce navigateur ne peut pas garder le personnage.');return false}}
function panneauListe(){
 $('teteNom').value=perso.nom||'';
 const boite=$('teteListe'),liste=lireListe();boite.replaceChildren();
 if(!liste.length)boite.append(element('p',{textContent:'Aucun personnage enregistré. Donnez un nom au vôtre puis enregistrez-le.'}));
 for(const p of liste){
  const retirer=element('button',{type:'button',textContent:'Supprimer',onclick:()=>{
   if(retirer.dataset.sur){ecrireListe(lireListe().filter(q=>q.nom!==p.nom));panneauListe()}
   else{retirer.dataset.sur=1;retirer.textContent='Confirmer'}
  }});
  boite.append(element('div',{className:'rangPerso'},element('strong',{textContent:p.nom}),
   element('button',{type:'button',textContent:'Utiliser',onclick:()=>adopter(lirePersonnage(p,piecesTete))}),retirer));
 }
}
function initPersonnage(){
 const boite=$('personnage');
 const onglet=id=>{
  document.querySelectorAll('[data-tete]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tete===id));
  document.querySelectorAll('#tetePanneaux>div').forEach(d=>d.hidden=d.id!==id);
  $('teteSeule').hidden=id!=='teteForme'||!estReel(perso);if(apercu&&id!=='teteFard')apercu.point=id==='teteCorpsReglages'?[0,0,-.03,6.3]:null;cadrerEntier(id==='teteCorpsReglages');if(apercu)apercu.zoom=1;if(id==='teteTenue')allerTenue(partieTenue);rafraichir();
 };
 document.querySelectorAll('[data-tete]').forEach(b=>b.onclick=()=>onglet(b.dataset.tete));
 $('teteSeule').onclick=()=>montrerForme(!formeSeule);
 document.querySelectorAll('[data-angle]').forEach(b=>b.onclick=()=>regarder(+b.dataset.angle));
 $('perso').onclick=()=>{
  play(false);if(!apercu)creerApercu();
  oublierBases();avantEdition=JSON.stringify(perso);toutAfficher();ouvrirFard();ouvrirTenue();onglet('teteForme');boite.showModal();
  apercu.ouvert=apercu.sale=true;apercu.dessiner();montrerForme(true);
 };
 const fermer=garder=>{
  if(garder)garderPersonnage();else{perso=lirePersonnage(JSON.parse(avantEdition),piecesTete)}
  apercu.ouvert=false;boite.close();
  habiller(perso).then(()=>{refreshPosters();draw()}).catch(console.error);
 };
 $('teteAnnuler').onclick=()=>fermer(false);$('teteAppliquer').onclick=()=>fermer(true);
 boite.oncancel=e=>{e.preventDefault();fermer(false)};
 $('teteZero').onclick=()=>{const {nom}=perso;adopter({...lirePersonnage({},piecesTete),...(nom?{nom}:{})})};
 $('teteGarder').onclick=()=>{
  const nom=$('teteNom').value.trim().slice(0,40);if(!nom){$('teteNom').focus();message('Donnez un nom au personnage.');return}
  perso.nom=nom;
  if(ecrireListe([...lireListe().filter(p=>p.nom!==nom),perso]))message(nom+' est enregistré.');panneauListe();
 };
 $('teteExporter').onclick=()=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify({type:'personnage',version:1,...perso},null,2)],{type:'application/json'}));
  element('a',{href:url,download:(perso.nom||'Personnage').replace(/[\\/:*?"<>|]/g,'-')+'.json'}).click();setTimeout(()=>URL.revokeObjectURL(url),4000);
 };
 $('teteImporter').onclick=()=>$('teteFichier').click();
 $('teteFichier').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{if(f.size>4e6)throw Error();const o=JSON.parse(await f.text());if(o.type!=='personnage')throw Error();adopter(lirePersonnage(o,piecesTete));message('Personnage ouvert.')}
  catch{message('Choisissez un fichier de personnage enregistré ici.')}
 };
}
