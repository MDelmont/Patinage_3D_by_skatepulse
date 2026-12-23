// Atelier maquillage, rangé par partie du visage : choisir un look par partie, empiler des formes, peindre à la main, puis en faire une fiche.
const CLE_FARDS='patinage.studio.maquillages',FARDS_MAX=200;
const TEINTES_FARD=['#ffffff','#f2dcc8','#d9a22e','#f28a1c','#d01808','#8e1028','#e0506a','#f2a6c4','#8a3fb0','#3a1a6a','#2f6fd0','#8fd3f2','#1f9a8a','#5fae5a','#7a4a38','#3a221a','#9a9aa4','#0b090c'];
VUES.fardOeil={cible:[.034,-.09,.650],de:[.30,-.80,.02],recul:.27};VUES.fardJoue={cible:[.018,-.03,.638],de:[.42,-.77,.02],recul:.66};VUES.fardLevres={cible:[0,-.09,.575],de:[.14,-.85,.02],recul:.27};VUES.fardMotif={cible:[.040,-.075,.632],de:[.56,-.66,.02],recul:.30};
const vueFard={yeux:'fardOeil',traits:'fardOeil',cils:'fardOeil',sourcils:'fardOeil',joues:'fardJoue',teint:'fardVisage',levres:'fardLevres',motifs:'fardMotif'};
VUES.fardVisage={cible:[0,-.02,.640],de:[.26,-.83,.02],recul:.74};
const DEPART_FARD={yeux:'#2f6fd0',traits:'#0b090c',cils:'#0b090c',sourcils:'#8e1028',joues:'#d0485c',teint:'#d0485c',levres:'#a8142c',motifs:'#2f6fd0'};
const mesFards=()=>{try{return JSON.parse(localStorage.getItem(CLE_FARDS)).map(lireMaquillage).filter(m=>m?.id&&m.nom)}catch{return []}};
const garderFards=l=>{try{localStorage.setItem(CLE_FARDS,JSON.stringify(l));return true}catch{message('Ce navigateur ne peut pas garder le maquillage.');return false}};
const tousFards=()=>[...MAQUILLAGES,...mesFards()];
const copie=o=>JSON.parse(JSON.stringify(o));
// Vignettes : un maquillage entier, ou une forme seule.
const contenu=m=>({calques:m.calques.map(lireCalque),...(m.cils?{cils:copie(m.cils)}:{}),...(m.sourcils?{sourcils:copie(m.sourcils)}:{})});
const poserFard=(p,m)=>{if(estVide(m))delete p.maquillage;else p.maquillage=m};
ESSAIS.maquillage=(p,id)=>{const m=tousFards().find(q=>q.id===id);poserFard(p,m&&{id,...contenu(m)})};
ESSAIS.fard=(p,id)=>{const f=formeFard(id);p.maquillage={calques:[nouveauCalque(id,DEPART_FARD[f.zone],{force:f.zone==='joues'||f.zone==='teint'?.75:1})]}};
// Looks d'une partie : ceux faits pour elle, puis la même partie prise aux maquillages entiers.
const looksDe=partie=>[...LOOKS.filter(m=>m.partie===partie),...tousFards().filter(m=>!estVide(extraire(m,partie))).map(m=>({...m,id:'entier:'+m.id,...extraire(m,partie)}))];
const poserPartie=(p,partie,id)=>poserFard(p,remplacerPartie(p.maquillage,partie,looksDe(partie).find(m=>m.id===id)||{calques:[]}));
for(const [partie] of PARTIES)ESSAIS['fard-'+partie]=(p,id)=>{delete p.maquillage;poserPartie(p,partie,id)};
ESSAIS.fauxCils=(p,id)=>{p.maquillage={calques:[],cils:{forme:id}};if(!id)delete p.maquillage};
let partieFard='',calqueOuvert=-1,ajoutOuvert=false,ficheFard={nom:'',prix:0,rarete:'commun'},passeFard=[],futurFard=[],etatFard='';
const calquesFard=()=>perso.maquillage?.calques||[];
const texteFard=()=>JSON.stringify(perso.maquillage||null);
const poserCalques=l=>poserFard(perso,{...perso.maquillage,calques:l});
// Pinceaux : chaque outil garde sa taille, sa douceur et sa force.
let outilFard='tourner';const pinceauxFard=Object.fromEntries(OUTILS.map(o=>[o.id,{taille:o.taille,douceur:o.douceur,force:o.force}]));
// Fin d'un geste : on garde l'état d'avant pour « Annuler ».
function noterFard(){const t=texteFard();if(t===etatFard)return;passeFard.push(etatFard);if(passeFard.length>60)passeFard.shift();futurFard=[];etatFard=t;boutonsFard()}
function remonterFard(de,vers){if(!de.length)return;vers.push(texteFard());etatFard=de.pop();const m=JSON.parse(etatFard);if(m)perso.maquillage=m;else delete perso.maquillage;calqueOuvert=Math.min(calqueOuvert,calquesFard().length-1);panneauFard();rafraichir()}
function boutonsFard(){const a=$('fardAnnuler'),r=$('fardRefaire');if(a){a.disabled=!passeFard.length;r.disabled=!futurFard.length}}
const changerFard=()=>{noterFard();panneauFard();rafraichir()};
function bouton(texte,action,plus={}){return element('button',{type:'button',textContent:texte,onclick:action,...plus})}
// Monter ou descendre d'un cran, parmi les calques montrés.
function bouger(i,d){const l=calquesFard();let j=i+d;while(l[j]&&partieFard&&partieDe(l[j])!==partieFard)j+=d;if(!l[j])return;const q=l.splice(i,1)[0];l.splice(j,0,q);calqueOuvert=calqueOuvert===i?j:-1;changerFard()}
// Une rangée de couleurs. « vide » : bouton pour ne pas en mettre.
function rangeeFard(nom,actuelle,ecrire,vide){
 const r=element('div',{className:'pastilles'},element('span',{className:'nomTeinte',textContent:nom}));
 if(vide){const b=bouton(vide,()=>{ecrire(undefined);changerFard()});b.setAttribute('aria-pressed',!actuelle);r.append(b)}
 const portees=[...new Set(calquesFard().flatMap(q=>[q.couleur,q.couleur2,q.couleur3]))].filter(h=>h&&!TEINTES_FARD.includes(h)).slice(0,8);
 for(const h of [...TEINTES_FARD,...portees]){const b=element('button',{type:'button',className:'pastille',title:h,onclick:()=>{ecrire(h);changerFard()}});b.style.background=h;b.setAttribute('aria-label',nom+' '+h);b.setAttribute('aria-pressed',h===actuelle);r.append(b)}
 const libre=element('input',{type:'color',value:actuelle||TEINTES_FARD[0],title:'Choisir une autre couleur'});libre.setAttribute('aria-label',nom+' · autre couleur');libre.classList.toggle('choisie',!!actuelle&&!TEINTES_FARD.includes(actuelle)&&!portees.includes(actuelle));
 libre.oninput=()=>{ecrire(libre.value);rafraichir()};libre.onchange=changerFard;r.append(libre);return r;
}
function curseurFard(q,k,nom){
 const bas=k==='angle'?-100:0,v=element('output'),i=element('input',{type:'range',min:bas,max:100,step:1,value:Math.round(100*q[k])});i.setAttribute('aria-label',nom);v.textContent=i.value;
 i.oninput=()=>{q[k]=i.value/100;v.textContent=i.value;rafraichir()};i.onchange=noterFard;return element('label',{className:'reglage'},element('span',{textContent:nom}),i,v);
}
// Curseur libre : lire et écrire disent où va la valeur, entre bas et haut.
function curseurLibre(nom,bas,haut,lire,ecrire,texte=v=>v){
 const v=element('output'),i=element('input',{type:'range',min:bas,max:haut,step:1,value:Math.round(lire())});i.setAttribute('aria-label',nom);v.textContent=texte(+i.value);
 i.oninput=()=>{ecrire(+i.value);v.textContent=texte(+i.value)};return element('label',{className:'reglage'},element('span',{textContent:nom}),i,v);
}
const AIDES_OUTILS={tourner:'Faites glisser le visage pour le tourner.',deplacer:'Faites glisser sur le visage pour déplacer le calque.',estompe:'Frottez pour fondre les couleurs de ce calque.',gomme:'Frottez pour effacer ce calque, bord compris.'};
// Les outils agissent sur le calque ouvert. Un geste à côté du visage tourne toujours la tête.
function outilsCalque(q){
 const b=element('div',{className:'outilsFard'}),r=element('div',{className:'choixPiece'},element('span',{className:'nomTeinte',textContent:'Outil'})),f=formeFard(q.forme);
 for(const [id,nom] of [['tourner','Tourner la tête'],['deplacer','Déplacer'],...OUTILS.map(o=>[o.id,o.nom])]){const n=bouton(nom,()=>{outilFard=id;panneauFard()});n.setAttribute('aria-pressed',id===outilFard);r.append(n)}
 b.append(r,element('p',{className:'aide',textContent:AIDES_OUTILS[outilFard]||'Peignez sur le visage, à la souris ou au doigt. Repassez au même endroit pour en mettre plus.'}));
 const p=pinceauxFard[outilFard];
 if(p){
  b.append(curseurLibre('Taille du pinceau',0,100,()=>100*Math.log(p.taille/.4)/Math.log(100),v=>{p.taille=Math.round(4*100**(v/100))/10},()=>p.taille.toLocaleString('fr')+' mm'));
  if(outilFard!=='eponge'&&outilFard!=='sec')b.append(curseurLibre('Douceur du bord',0,100,()=>100*p.douceur,v=>{p.douceur=v/100}));
  b.append(curseurLibre('Dosage',2,100,()=>100*p.force,v=>{p.force=v/100}));
 }
 const t=q.touches||[],retirer=l=>{if(l.length||f.zone==='libre')q.touches=l;else delete q.touches;changerFard()};
 if(t.length)b.append(element('div',{className:'barreTete'},...(f.zone==='libre'?[bouton('Autre couleur, par-dessus',()=>ajouterCalque('libre'))]:[]),bouton('Retirer la dernière touche',()=>retirer(t.slice(0,-1))),bouton('Retirer toutes les touches',()=>retirer([]))));
 return b;
}
const NOMS_COTES={deux:'Deux côtés',gauche:'Gauche',droit:'Droite'};
function reglagesCalque(q){
 const f=formeFard(q.forme),b=element('div',{className:'reglagesCalque'}),choix=(nom,liste,actuel,ecrire)=>{const r=element('div',{className:'choixPiece'},element('span',{className:'nomTeinte',textContent:nom}));for(const [id,texte] of liste){const n=bouton(texte,()=>{ecrire(id);changerFard()});n.setAttribute('aria-pressed',id===actuel);r.append(n)}return r};
 b.append(outilsCalque(q));
 b.append(rangeeFard('Couleur',q.couleur,v=>{q.couleur=v}),rangeeFard('Dégradé vers',q.couleur2,v=>{if(v)q.couleur2=v;else{delete q.couleur2;delete q.couleur3;delete q.sens}},'Aucun'));
 if(q.couleur2)b.append(rangeeFard('Puis vers',q.couleur3,v=>{if(v)q.couleur3=v;else delete q.couleur3},'Aucun'),choix('Sens',SENS_FARD,q.sens||'',v=>{if(v)q.sens=v;else delete q.sens}),bouton('Inverser le dégradé',()=>{const k=q.couleur3?'couleur3':'couleur2';[q.couleur,q[k]]=[q[k],q.couleur];changerFard()}));
 b.append(choix('Matière',MATIERES.map(m=>[m.id,m.nom]),q.matiere,v=>{q.matiere=v}));
 if(f.zone!=='levres')b.append(choix('Côté',COTES.map(c=>[c,NOMS_COTES[c]]),q.cote,v=>{q.cote=v;if(v==='deux'&&f.place)q.x=Math.abs(q.x)}));
 b.append(curseurFard(q,'force','Force'));for(const k in REGLAGES_FARD)if(k in f.r)b.append(curseurFard(q,k,REGLAGES_FARD[k]));
 if(!f.place){
  const poser=(k,m)=>v=>{if(v)q[k]=v/m;else delete q[k];rafraichir()};
  for(const [k,nom,m,texte] of f.zone==='libre'?[]:[['ech','Agrandir',100,v=>'×'+(3**(v/100)).toFixed(2).replace('.',',')],['rot','Tourner',100,v=>Math.round(1.8*v)+'°'],['dx','Vers l’extérieur',1,v=>v+' mm'],['dz','Vers le haut',1,v=>v+' mm']]){const c=curseurLibre(nom,m===1?-90:-100,m===1?90:100,()=>(q[k]||0)*m,poser(k,m),texte);c.querySelector('input').onchange=noterFard;b.append(c)}
  if(q.dx||q.dz||q.ech||q.rot)b.append(bouton('Remettre à sa place',()=>{for(const k of ['dx','dz','ech','rot'])delete q[k];changerFard()}));
 }
 b.append(choix('Limiter à',LIMITES.map(l=>[l.id,l.nom]),q.dans||'',v=>{if(v)q.dans=v;else delete q.dans}));
 return b;
}
// Ouvrir un calque choisit un outil qui a du sens pour lui.
function ouvrirCalque(i){calqueOuvert=i;const q=calquesFard()[i],f=q&&formeFard(q.forme);outilFard=!q?'tourner':f.zone==='libre'?(pinceauxFard[outilFard]?outilFard:'pinceau'):f.place?'deplacer':'tourner'}
function ligneCalque(q,i){
 const f=formeFard(q.forme),ouvert=i===calqueOuvert,n=calquesFard().length,voisin=d=>{const l=calquesFard();let j=i+d;while(l[j]&&partieFard&&partieDe(l[j])!==partieFard)j+=d;return !!l[j]},puce=element('i',{className:'puceFard'});puce.style.background=q.couleur2?'linear-gradient(135deg,'+[q.couleur,q.couleur2,q.couleur3].filter(Boolean)+')':q.couleur;
 const petit=(signe,titre,action,plus)=>{const b=bouton(signe,action,{title:titre,className:'petit',...plus});b.setAttribute('aria-label',titre+' · '+f.nom);return b};
 const nom=element('button',{type:'button',className:'nomCalque',onclick:()=>{ouvrirCalque(ouvert?-1:i);ajoutOuvert=false;panneauFard()}},puce,element('span',{textContent:f.nom}));nom.setAttribute('aria-expanded',ouvert);
 const ligne=element('div',{className:'calque'+(ouvert?' ouvert':'')+(q.cache?' cache':'')},element('div',{className:'teteCalque'},nom,
  petit(q.cache?'Montrer':'Cacher',q.cache?'Montrer le calque':'Cacher le calque',()=>{if(q.cache)delete q.cache;else q.cache=true;changerFard()}),
  petit('↑','Mettre au-dessus',()=>bouger(i,1),{disabled:!voisin(1)}),petit('↓','Mettre en dessous',()=>bouger(i,-1),{disabled:!voisin(-1)}),
  petit('×','Supprimer le calque',()=>{calquesFard().splice(i,1);poserCalques(calquesFard());calqueOuvert=calqueOuvert===i?-1:calqueOuvert>i?calqueOuvert-1:calqueOuvert;changerFard()})));
 if(ouvert)ligne.append(reglagesCalque(q),bouton('Dupliquer ce calque',()=>{if(n>=CALQUES_MAX){message('Un maquillage a '+CALQUES_MAX+' calques au plus.');return}calquesFard().splice(i+1,0,copie(q));calqueOuvert=i+1;changerFard()}));
 return ligne;
}
function ajouterCalque(id){
 const l=calquesFard();if(l.length>=CALQUES_MAX){message('Un maquillage a '+CALQUES_MAX+' calques au plus.');return}
 const f=formeFard(id),partie=f.zone==='libre'?partieFard||'motifs':partieFard||f.zone,siens=l.filter(q=>partieDe(q)===partie),avant=siens[siens.length-1],i=placeDe(l,partie);
 l.splice(i,0,nouveauCalque(id,{yeux:'#7a4a38',traits:'#0b090c',cils:'#0b090c',joues:'#e0506a',levres:'#8e1028',sourcils:'#3a221a'}[f.zone]||(avant&&avant.couleur!=='#0b090c'?avant.couleur:DEPART_FARD[partie]),{partie,force:f.zone==='joues'||f.zone==='teint'?.5:f.zone==='yeux'?.8:1}));
 poserCalques(l);ouvrirCalque(i);ajoutOuvert=false;changerFard();
}
// Vues rapprochées : de quoi travailler un œil ou la bouche.
const PLANS_FARD=[['Visage',null,.5],['Œil',[.031,-.085,.647,.34],.35],['Les deux yeux',[0,-.085,.647,.52],0],['Joue',[.035,-.06,.622,.5],.7],['Bouche',[0,-.09,.576,.34],.1],['Front',[0,-.07,.682,.45],.2]];
const PLAN_PARTIE={yeux:'Œil',traits:'Œil',cils:'Œil',sourcils:'Œil',joues:'Joue',levres:'Bouche',motifs:'Joue'};
function allerPartie(id){partieFard=id;ouvrirCalque(-1);ajoutOuvert=false;const [,point,az]=PLANS_FARD.find(([n])=>n===(PLAN_PARTIE[id]||'Visage'));if(apercu){apercu.point=point;apercu.zoom=1;regarder(az)}panneauFard();$('tetePanneaux').scrollTop=0;atelierVignettes.rafraichir()}
function plansFard(){
 const r=element('div',{className:'choixPiece'},element('span',{className:'nomTeinte',textContent:'Voir de près'}));
 PLANS_FARD.forEach(([nom,point,az])=>{const b=bouton(nom,()=>{apercu.point=point;apercu.zoom=1;regarder(az);for(const n of r.querySelectorAll('button'))n.setAttribute('aria-pressed',n===b)});b.setAttribute('aria-pressed',(apercu?.point||null)===point);r.append(b)});return r;
}
const barreGestes=()=>element('div',{className:'barreTete'},bouton('Annuler le geste',()=>remonterFard(passeFard,futurFard),{id:'fardAnnuler'}),bouton('Refaire',()=>remonterFard(futurFard,passeFard),{id:'fardRefaire'}));
// Mêmes formes, autres couleurs : les teintes tournent ensemble.
function declinerFard(){
 const m=perso.maquillage;if(!m)return;const tourner=o=>{for(const k of ['couleur','couleur2','couleur3'])if(o[k])o[k]=tournerTeintes(o[k],40)};
 for(const q of m.calques)if(!partieFard||partieDe(q)===partieFard)tourner(q);for(const k of ['cils','sourcils'])if(m[k]&&(!partieFard||partieFard===k))tourner(m[k]);changerFard();
}
// Un mélange au hasard : un look tiré pour chaque partie, certaines restant nues.
function fardHasard(){
 const p={};for(const [partie,chance] of [['teint',.3],['joues',.7],['yeux',.95],['traits',.75],['cils',.7],['sourcils',.35],['levres',.95],['motifs',.4]])if(Math.random()<chance){const l=LOOKS.filter(m=>m.partie===partie);poserPartie(p,partie,l[Math.floor(Math.random()*l.length)].id)}
 poserFard(perso,p.maquillage);ouvrirCalque(-1);changerFard();
}
function blocCalques(){
 const l=calquesFard(),vus=l.map((q,i)=>[q,i]).filter(([q])=>!partieFard||partieDe(q)===partieFard),b=bloc(partieFard?'Créer':'Tous les calques'),nom=PARTIES.find(([p])=>p===partieFard)?.[1];
 if(partieFard){
  const formes=FORMES_FARD.filter(f=>f.zone===partieFard);
  b.append(element('div',{className:'barreTete'},bouton('Peindre à la main',()=>ajouterCalque('libre'),{className:'principal'}),bouton(ajoutOuvert?'Fermer les formes':'Ajouter une forme ('+formes.length+')',()=>{ajoutOuvert=!ajoutOuvert;panneauFard();atelierVignettes.rafraichir()})));
  if(ajoutOuvert)b.append(grilleChoix('fard',formes.map(f=>({id:f.id,name:f.nom,vue:f.id==='rang-strass'?'fardOeil':vueFard[f.zone]})),'',ajouterCalque));
 }
 if(!vus.length)b.append(element('p',{className:'aide',textContent:partieFard?'Rien ici pour l’instant. Prenez un look ci-dessus, ajoutez une forme ou peignez.':'Aucun calque. Choisissez une partie du visage pour commencer.'}));
 else b.append(element('p',{className:'aide',textContent:'Le calque du haut de la liste recouvre les autres. Touchez son nom pour le régler, le repeindre ou l’effacer.'}),...vus.map(([q,i])=>ligneCalque(q,i)).reverse());
 return b;
}
// Couleur des vrais poils : mascara ou sourcils teints.
function blocPoils(k){
 const v=()=>perso.maquillage?.[k]||{},ecrire=o=>{const n={...v(),...o};for(const c in n)if(n[c]===undefined)delete n[c];if(!n.couleur){delete n.couleur2;delete n.force}const m={calques:[],...perso.maquillage};if(Object.keys(n).length)m[k]=n;else delete m[k];poserFard(perso,m)};
 const b=bloc(k==='cils'?'Mascara':'Teinter les poils',rangeeFard('Couleur',v().couleur,c=>ecrire({couleur:c,...(c&&v().force===undefined?{force:1}:{})}),'Aucun'));
 if(v().couleur){b.append(rangeeFard('Pointes',v().couleur2,c=>ecrire({couleur2:c}),'Pareilles'));const c=curseurLibre('Force',0,100,()=>100*(v().force??1),n=>{ecrire({force:n/100});rafraichir()});c.querySelector('input').onchange=noterFard;b.append(c)}
 if(k==='cils')b.append(element('h3',{textContent:'Faux cils'}),grilleChoix('fauxCils',[{id:'',name:'Les siens',vue:'cils'},...FORMES_CILS.filter(f=>f.id).map(f=>({...f,vue:'cils'}))],v().forme||'',id=>{ecrire({forme:id||undefined});changerFard()}));
 return b;
}
// Enregistrer : une fiche avec son identifiant, gardée ici et échangée par fichier.
const nouvelId=nom=>{const base=nom.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,30)||'maquillage';return base+'-'+Date.now().toString(36)};
function telechargerFard(o,nom){const url=URL.createObjectURL(new Blob([JSON.stringify(o)],{type:'application/json'}));element('a',{href:url,download:nom.replace(/[\\/:*?"<>|]/g,'-')+'.json'}).click();setTimeout(()=>URL.revokeObjectURL(url),4000)}
function ficheCourante(){
 const nom=ficheFard.nom.trim().slice(0,40);if(!nom){$('fardNom').focus();message('Donnez un nom au maquillage.');return null}
 if(estVide(perso.maquillage)){message('Choisissez ou créez d’abord un maquillage.');return null}
 return lireMaquillage({...ficheFard,nom,id:mesFards().find(m=>m.nom===nom)?.id||nouvelId(nom),...contenu(perso.maquillage)});
}
function garderFiche(){
 const m=ficheCourante();if(!m)return null;const l=mesFards();if(l.length>=FARDS_MAX&&!l.some(q=>q.id===m.id)){message('La liste est pleine : exportez puis supprimez des maquillages.');return null}
 if(!garderFards([...l.filter(q=>q.id!==m.id),m]))return null;
 perso.maquillage.id=m.id;noterFard();panneauFard();atelierVignettes.rafraichir();message(m.nom+' est enregistré.');return m;
}
async function ouvrirFards(f){
 try{
  if(f.size>5e6)throw Error();const o=JSON.parse(await f.text()),lus=(o.type==='maquillages'?o.liste:o.type==='maquillage'?[o]:[]).map(lireMaquillage).filter(m=>m?.nom);if(!lus.length)throw Error();
  const l=mesFards();for(const m of lus){if(!m.id||MAQUILLAGES.some(q=>q.id===m.id))m.id=nouvelId(m.nom);const i=l.findIndex(q=>q.id===m.id);if(i<0)l.push(m);else l[i]=m}
  if(l.length>FARDS_MAX){message('Trop de maquillages : '+FARDS_MAX+' au plus.');return}
  if(!garderFards(l))return;prendreFard(lus[0].id);message(lus.length>1?lus.length+' maquillages ouverts.':lus[0].nom+' est ouvert.');
 }catch{message('Choisissez un fichier de maquillage enregistré ici.')}
}
function prendreFard(id){
 const m=tousFards().find(q=>q.id===id);ESSAIS.maquillage(perso,id);ouvrirCalque(-1);ajoutOuvert=false;
 ficheFard=m?{nom:MAQUILLAGES.includes(m)?m.nom+' à moi':m.nom,prix:m.prix,rarete:m.rarete}:{nom:'',prix:0,rarete:'commun'};changerFard();
}
function blocFiche(){
 const nom=element('input',{id:'fardNom',maxLength:40,autocomplete:'off',value:ficheFard.nom,oninput:()=>{ficheFard.nom=nom.value}}),prix=element('input',{type:'number',min:0,max:99999,step:10,value:ficheFard.prix,oninput:()=>{ficheFard.prix=+prix.value||0}});
 const rar=element('select',{onchange:()=>{ficheFard.rarete=rar.value}});for(const [k,t] of RARETES)rar.append(element('option',{value:k,textContent:t,selected:k===ficheFard.rarete}));
 const fichier=element('input',{type:'file',accept:'.json,application/json',hidden:true,onchange:()=>{const f=fichier.files[0];fichier.value='';if(f)ouvrirFards(f)}}),miens=mesFards(),b=bloc('Enregistrer');
 b.append(element('label',{className:'nomPerso'},'Nom',nom,bouton('Enregistrer',garderFiche,{className:'principal'})),
  element('div',{className:'ficheFard'},element('label',{},'Rareté',rar),element('label',{},'Prix en jetons',prix)),element('p',{className:'aide',textContent:'Le prix et la rareté serviront à la future boutique. Ils ne changent rien pour l’instant.'}),
  element('div',{className:'barreTete'},bouton('Exporter ce maquillage',()=>{const m=garderFiche();if(m)telechargerFard({type:'maquillage',version:1,...m},m.nom)}),bouton('Exporter tous les miens',()=>telechargerFard({type:'maquillages',version:1,liste:mesFards()},'Mes maquillages'),{disabled:!miens.length}),bouton('Ouvrir un fichier',()=>fichier.click())),fichier);
 for(const m of miens){
  const r=bouton('Supprimer',()=>{if(r.dataset.sur){garderFards(mesFards().filter(q=>q.id!==m.id));panneauFard()}else{r.dataset.sur=1;r.textContent='Confirmer'}});r.setAttribute('aria-label','Supprimer '+m.nom);
  b.append(element('div',{className:'rangPerso'},element('strong',{textContent:m.nom}),r));
 }
 return b;
}
// Le maquillage porté, s'il est resté tel qu'enregistré.
const memeContenu=(a,b)=>JSON.stringify(contenu(a))===JSON.stringify(contenu(b));
const fardPorte=()=>{const p=perso.maquillage;if(!p)return '';const m=tousFards().find(q=>q.id===p.id);return m&&memeContenu(m,p)?m.id:null};
function panneauFard(){
 const boite=$('teteFard'),haut=$('tetePanneaux').scrollTop;boite.replaceChildren();if(!estReel(perso)){versReel(boite,'Le maquillage se pose sur la tête réaliste.');return}
 const onglets=element('div',{id:'partiesFard',role:'group'});onglets.setAttribute('aria-label','Partie du visage');
 for(const [id,nom] of [['','Tout'],...['yeux','traits','cils','sourcils','joues','teint','levres','motifs'].map(k=>PARTIES.find(([p])=>p===k))]){const b=bouton(nom,()=>allerPartie(id));b.setAttribute('aria-pressed',id===partieFard);if(id&&!estVide(extraire(perso.maquillage,id)))b.classList.add('garnie');onglets.append(b)}
 boite.append(onglets,plansFard(),barreGestes());
 if(!partieFard)boite.append(bloc('Maquillages entiers',element('div',{className:'barreTete'},bouton('Mélange au hasard',fardHasard),bouton('Autres couleurs',declinerFard,{disabled:!perso.maquillage})),grilleChoix('maquillage',[{id:'',nom:'Aucun'},...tousFards()].map(m=>({id:m.id,name:m.nom,vue:'fardJoue'})),fardPorte(),prendreFard)),blocCalques(),blocFiche());
 else{
  const porte=extraire(perso.maquillage,partieFard),looks=looksDe(partieFard),actuel=estVide(porte)?'':looks.find(m=>memeContenu(m,porte))?.id??null;
  boite.append(bloc(PARTIES.find(([p])=>p===partieFard)[1],element('div',{className:'barreTete'},bouton('Autres couleurs',declinerFard,{disabled:estVide(porte)})),grilleChoix('fard-'+partieFard,[{id:'',nom:'Nu'},...looks].map(m=>({id:m.id,name:m.nom,vue:partieFard==='motifs'?'fardVisage':vueFard[partieFard]})),actuel,id=>{poserPartie(perso,partieFard,id);ouvrirCalque(-1);changerFard()})));
  if(partieFard==='cils'||partieFard==='sourcils')boite.append(blocPoils(partieFard));boite.append(blocCalques());
 }
 boutonsFard();if(!boite.hidden)$('tetePanneaux').scrollTop=haut;
}
// Départ d'un nouveau personnage : l'historique repart de là.
function ouvrirFard(){passeFard=[];futurFard=[];etatFard=texteFard();partieFard='';ouvrirCalque(-1);ajoutOuvert=false;const m=mesFards().find(q=>q.id===perso.maquillage?.id);ficheFard=m?{nom:m.nom,prix:m.prix,rarete:m.rarete}:{nom:'',prix:0,rarete:'commun'};panneauFard()}
// Geste sur le visage : déplacer le calque ouvert ou y peindre. Rend faux quand le geste doit tourner la tête.
const gesteFard={
 outil:()=>outilFard,
 rayon:()=>(pinceauxFard[outilFard]?.taille||0)/2,
 actif(){const q=calquesFard()[calqueOuvert];return !$('teteFard').hidden&&q&&!q.cache&&outilFard!=='tourner'?q:null},
 debut(p){
  const q=this.actif();if(!q||!p)return false;const f=formeFard(q.forme),o=OUTILS.find(t=>t.id===outilFard),r=pinceauxFard[outilFard];
  // Un tracé qui a son reflet s'édite des deux côtés du visage.
  this.s=q.cote==='droit'||aReflet(q)&&p[0]<0?-1:1;this.f=f;this.o=o;
  if(!o&&!f.place)this.ecart=[this.s*p[0]-(q.dx||0),p[1]-(q.dz||0)];
  if(o){
   if((q.touches||[]).reduce((n,t)=>n+t.p.length/2,0)>=POINTS_MAX){message('Ce calque est plein : ajoutez-en un autre.');return false}
   (q.touches=q.touches||[]).push({o:o.geste,e:r.taille,d:r.douceur,f:r.force,p:[]});
  }
  this.q=q;this.suite(p);return true;
 },
 suite(p){
  if(!p||!this.q)return;const q=this.q,x=this.s*p[0],z=p[1],dixieme=v=>Math.round(10*v)/10;
  if(!this.o){
   if(this.f.place){q.x=dixieme(q.cote==='deux'?Math.abs(x):x);q.z=dixieme(z)}
   else for(const [k,v] of [['dx',x-this.ecart[0]],['dz',z-this.ecart[1]]]){const n=dixieme(Math.max(-90,Math.min(90,v)));if(n)q[k]=n;else delete q[k]}
  }else{
   const [ox,oz]=this.f.place?[q.x,q.z]:[q.dx||0,q.dz||0],t=q.touches[q.touches.length-1],l=t.p,n=l.length,a=Math.round(10*(x-ox)),b=Math.round(10*(z-oz));
   if(n&&Math.hypot(a-l[n-2],b-l[n-1])<Math.max(6,.8*t.e)||q.touches.reduce((s,v)=>s+v.p.length/2,0)>=POINTS_MAX)return;l.push(a,b);
  }
  rafraichir();
 },
 fin(){if(!this.q)return;this.q=null;noterFard();panneauFard()}
};
