// Atelier de tenues, rangé par partie du corps comme le maquillage : un kit prêt, puis forme, coupe, couleurs, tissu, motif et strass.
const CLE_TENUES='patinage.studio.tenues',TENUES_MAX=100;
const TEINTES_TENUE=['#ffffff','#f3ead8','#b8c0cc','#5a6472','#14141a','#7a1020','#d8232f','#ff6a14','#ffcf40','#8fce7a','#1f6b4a','#1f8f9a','#8cc6f2','#2f5fd0','#0b0f2e','#7a3fd0','#f07aa8','#d8a02c'];
Object.assign(VUES,{tenue:{cible:[0,0,.0],de:[.40,-.92,.05],recul:5.5,entier:true},tenueHaut:{cible:[0,-.01,.33],de:[.34,-.93,.08],recul:2.35,entier:true},tenueManches:{cible:[.06,0,.27],de:[.70,-.72,.06],recul:2.6,entier:true},tenueBas:{cible:[0,0,-.38],de:[.40,-.92,.04],recul:3.2,entier:true},tenueJupe:{cible:[0,0,-.08],de:[.42,-.90,.08],recul:2.9,entier:true},tenueVoile:{cible:[0,0,.12],de:[.62,.78,.10],recul:3.9,entier:true},tenueTaille:{cible:[0,0,.12],de:[.28,-.95,.06],recul:1.7,entier:true},tenueGants:{cible:[.10,0,.10],de:[.70,-.72,.04],recul:2.3,entier:true}});
Object.assign(VUES,{tenueJambes:{cible:[0,0,-.44],de:[.62,-.76,.05],recul:2.5,entier:true},tenueCol:{cible:[0,-.02,.67],de:[.34,-.92,.12],recul:1.65,entier:true},tenueRelief:{cible:[0,0,.16],de:[.62,-.74,.10],recul:4.2,entier:true}});
const GROUPES_TENUE=[['','De gala'],['theme','À thème'],['glace','Entraînement']];
const VUE_TENUE={veste:'tenueJupe',col:'tenueCol',collants:'tenueBas',jambieres:'tenueJambes',relief:'tenueRelief',haut:'tenueHaut',manches:'tenueManches',bas:'tenueBas',jupe:'tenueJupe',voile:'tenueVoile',taille:'tenueTaille',gants:'tenueGants'},DOS_TENUE=['voile'];
const POINTS_TENUE={veste:[0,0,.30,3.2],col:[0,0,.68,1.7],collants:[0,0,-.36,3.7],jambieres:[0,0,-.44,2.6],relief:[0,0,.05,4.6],'':[0,0,-.03,6.3],haut:[0,0,.32,2.6],manches:[0,0,.26,3.0],bas:[0,0,-.36,3.7],jupe:[0,0,-.10,3.4],voile:[0,0,.05,4.6],taille:[0,0,.12,2.0],gants:[0,0,.06,2.9]};
const mesTenues=()=>{try{return JSON.parse(localStorage.getItem(CLE_TENUES)).map(lireTenue).filter(t=>t?.nom&&t.id)}catch{return []}};
const garderTenues=l=>{try{localStorage.setItem(CLE_TENUES,JSON.stringify(l));return true}catch{message('Ce navigateur ne peut pas garder la tenue.');return false}};
const toutesTenues=()=>[...TENUES,...mesTenues()];
let partieTenue='',passeTenue=[],futurTenue=[],etatTenue='null',nomTenue='';
const texteTenue=()=>JSON.stringify(perso.tenue||null);
// --- Essais, pour les vignettes comme pour le vrai choix. ---
const poserTenue=(p,t)=>{const r=lireTenue(t);if(r){delete r.nom;p.tenue=r}else delete p.tenue};
const poserPiece=(p,partie,piece)=>{const t=copie(p.tenue||TENUE_DEPART);if(piece)t.pieces[partie]=piece;else delete t.pieces[partie];delete t.id;poserTenue(p,t)};
const changerPiece=(p,partie,o)=>{const q=p.tenue?.pieces[partie]||{forme:FORMES_TENUE[partie][0].id,a:(p.tenue||TENUE_DEPART).pieces.haut.a};poserPiece(p,partie,{...q,...o})};
ESSAIS.tenue=(p,id)=>{const essai=tirages.find(q=>q.id===id);if(essai)return poserTirage(p,essai);const t=toutesTenues().find(q=>q.id===id);if(t)poserTenue(p,copie(t));else delete p.tenue};
for(const [partie] of PARTIES_TENUE){
 ESSAIS['tenue-'+partie]=(p,id)=>poserPiece(p,partie,id?copie(KITS_TENUE[partie].find(k=>k.id===id).piece):partie==='haut'?{forme:'rond',a:'#1c1c28'}:null);
 ESSAIS['tenueForme-'+partie]=(p,id)=>changerPiece(p,partie,{forme:id});
 ESSAIS['tenueMotif-'+partie]=(p,id)=>{const q=p.tenue?.pieces[partie];changerPiece(p,partie,{motif:id,...(id!=='uni'&&!q?.c?{c:contraste(q?.a)}:{})})};
 ESSAIS['tenueStrass-'+partie]=(p,id)=>{const q=p.tenue?.pieces[partie];changerPiece(p,partie,{strass:id?{couleur:'#ffffff',...q?.strass,motif:id}:undefined})};
}
// Une teinte qui se voit sur la couleur de base.
const contraste=h=>{const [r,g,b]=versLineaire(h||'#14141a');return .21*r+.72*g+.07*b>.25?'#14141a':'#f3ead8'};
function noterTenue(){const t=texteTenue();if(t===etatTenue)return;passeTenue.push(etatTenue);if(passeTenue.length>60)passeTenue.shift();futurTenue=[];etatTenue=t}
function remonterTenue(de,vers){if(!de.length)return;vers.push(texteTenue());etatTenue=de.pop();const t=JSON.parse(etatTenue);if(t)perso.tenue=t;else delete perso.tenue;panneauTenue();rafraichir()}
const changerTenue=()=>{noterTenue();panneauTenue();rafraichir()};
function allerTenue(partie){
 partieTenue=partie;if(apercu&&partie!=='accessoires'){apercu.point=POINTS_TENUE[partie];cadrerEntier(true);apercu.zoom=1;apercu.az=DOS_TENUE.includes(partie)?2.5:partie==='manches'||partie==='gants'?.75:.42;apercu.el=.05;apercu.sale=true}
 else if(apercu){apercu.point=null;cadrerEntier(false);apercu.zoom=1;regarder(.5)}
 panneauTenue();$('tetePanneaux').scrollTop=0;atelierVignettes.rafraichir();
}
// Une rangée de couleurs. vide : bouton pour s'en passer.
function rangeeTenue(nom,actuelle,ecrire,vide){
 const r=element('div',{className:'pastilles'},element('span',{className:'nomTeinte',textContent:nom})),portees=[...new Set(Object.values(perso.tenue?.pieces||{}).flatMap(p=>[p.a,p.b,p.c]))].filter(h=>h&&!TEINTES_TENUE.includes(h)).slice(0,8);
 if(vide){const b=bouton(vide,()=>{ecrire(undefined);changerTenue()});b.setAttribute('aria-pressed',!actuelle);r.append(b)}
 for(const h of [...TEINTES_TENUE,...portees]){const b=element('button',{type:'button',className:'pastille',title:h,onclick:()=>{ecrire(h);changerTenue()}});b.style.background=h;b.setAttribute('aria-label',nom+' '+h);b.setAttribute('aria-pressed',h===actuelle);r.append(b)}
 const libre=element('input',{type:'color',value:actuelle||'#ffffff',title:'Choisir une autre couleur'});libre.setAttribute('aria-label',nom+' · autre couleur');libre.classList.toggle('choisie',!!actuelle&&!TEINTES_TENUE.includes(actuelle)&&!portees.includes(actuelle));
 libre.oninput=()=>{ecrire(libre.value);rafraichir()};libre.onchange=changerTenue;r.append(libre);return r;
}
const choixTenue=(nom,liste,actuel,ecrire)=>{const r=element('div',{className:'choixPiece'},element('span',{className:'nomTeinte',textContent:nom}));for(const [id,texte] of liste){const b=bouton(texte,()=>{ecrire(id);changerTenue()});b.setAttribute('aria-pressed',id===actuel);r.append(b)}return r};
function curseurTenue(q,k,nom,bouts){const c=curseurLibre(nom,0,100,()=>100*(q[k]??LIBRE),v=>{q[k]=v/100;rafraichir()}),i=c.querySelector('input');if(bouts)i.title=bouts.join(' ↔ ');i.onchange=noterTenue;i.ondblclick=()=>{q[k]=LIBRE;changerTenue()};return c}
// Réglages de la pièce portée.
function reglagesPiece(partie){
 const q=perso.tenue.pieces[partie],f=formeTenue(partie,q.forme),coupe=bloc('Coupe'),r=[coupe];const poser=(k,v)=>{if(v===undefined)delete q[k];else q[k]=v};
 if(aCote(partie,f))coupe.append(choixTenue('Côté',f.cote?GAUCHE_DROITE.slice(1):GAUCHE_DROITE,q.cote||(f.cote?'gauche':'deux'),v=>poser('cote',v==='deux'?undefined:v)));
 if(f.tissu||f.jupe||partie==='taille')coupe.append(curseurTenue(q,'ampleur',partie==='taille'?'Largeur':'Ampleur',partie==='taille'?['Étroite','Large']:['Près du corps','Très ample']));
 if(aLongueur(partie,f))coupe.append(curseurTenue(q,'longueur','Longueur',['Court','Long']));
 if(partie==='haut'){const c=element('input',{type:'checkbox',checked:!!q.illusion,onchange:()=>{poser('illusion',c.checked||undefined);changerTenue()}});coupe.append(element('div',{className:'choixPiece'},element('label',{},c,' Fine maille transparente au-dessus de l’encolure')))}
 if(coupe.children.length<2)r.pop();
 const couleurs=bloc('Couleurs et tissu',rangeeTenue('Couleur',q.a,v=>{q.a=v}),rangeeTenue('Dégradé vers',q.b,v=>{poser('b',v);if(v)q.degrade=q.degrade||'bas';else delete q.degrade},'Aucun'));
 if(q.b)couleurs.append(choixTenue('Sens',DEGRADES_TENUE,q.degrade,v=>{q.degrade=v}),element('div',{className:'barreTete'},bouton('Inverser le dégradé',()=>{[q.a,q.b]=[q.b,q.a];changerTenue()})));
 couleurs.append(choixTenue('Tissu',MATIERES_TENUE,q.matiere,v=>{q.matiere=v}));r.push(couleurs);
 if(!aMotif(partie)){if(partie==='col'&&!['fraise','haut','anneau'].includes(q.forme)&&q.forme!=='chemise')couleurs.append(rangeeTenue('Détails',q.c||q.b||q.a,v=>{q.c=v}));return r}
 if(partie==='veste')couleurs.append(rangeeTenue('Revers',q.c||q.b||q.a,v=>{q.c=v}));
 const motif=bloc('Motif',grilleChoix('tenueMotif-'+partie,MOTIFS_TENUE.map(([id,name])=>({id,name,vue:VUE_TENUE[partie]})),q.motif||'uni',id=>{ESSAIS['tenueMotif-'+partie](perso,id);changerTenue()}));
 const g=element('input',{type:'checkbox',checked:!!q.galon,onchange:()=>{poser('galon',g.checked||undefined);if(g.checked&&!q.c)q.c=contraste(q.a);changerTenue()}});motif.append(element('div',{className:'choixPiece'},element('label',{},g,' Galon au bord')));
 if(q.motif||q.galon)motif.append(rangeeTenue('Teinte',q.c||q.b||q.a,v=>{q.c=v}));if(q.motif)motif.append(curseurTenue(q,'echelle','Taille du motif'));r.push(motif);
 const s=bloc('Strass',grilleChoix('tenueStrass-'+partie,STRASS_TENUE.map(([id,name])=>({id,name,vue:VUE_TENUE[partie]})),q.strass?.motif||'',id=>{ESSAIS['tenueStrass-'+partie](perso,id);changerTenue()}));
 if(q.strass)s.append(rangeeTenue('Pierres',q.strass.couleur,v=>{q.strass.couleur=v}),curseurTenue(q.strass,'densite','Quantité'),curseurTenue(q.strass,'taille','Grosseur'));r.push(s);
 return r;
}
// Toutes les couleurs de la tenue : en changer une la change partout.
function blocCouleursTenue(){
 const P=Object.values(perso.tenue.pieces),b=bloc('Couleurs de toute la tenue'),r=element('div',{className:'pastilles'}),lire=()=>[...new Set(P.flatMap(p=>[p.a,p.b,p.c]).filter(Boolean))];
 for(const h of lire()){let avant=h;const i=element('input',{type:'color',value:h,title:'Changer cette couleur partout'});i.setAttribute('aria-label','Changer '+h+' partout');const ou=P.flatMap(p=>['a','b','c'].filter(k=>p[k]===avant).map(k=>[p,k]));i.oninput=()=>{for(const [p,k] of ou)p[k]=i.value;rafraichir()};i.onchange=changerTenue;r.append(i)}
 b.append(r,element('p',{className:'aide',textContent:'Touchez une couleur pour la remplacer sur toutes les pièces.'}));return b;
}
function declinerTenue(partie){for(const [k,p] of Object.entries(perso.tenue.pieces))if(!partie||k===partie)for(const c of ['a','b','c'])if(p[c])p[c]=tournerTeintes(p[c],40);delete perso.tenue.id;changerTenue()}
// --- Générateur : huit propositions à la fois. On peut garder des parties ou les couleurs, et revenir au tirage d'avant. ---
const TIRAGES=8,choixGenerateur={ambiance:'',coupe:'melange',eclat:'peu',couleurs:false,garder:new Set()};let tirages=[],anciensTirages=[];
const couleursPortees=()=>[...new Set(Object.values(perso.tenue?.pieces||{}).flatMap(p=>[p.a,p.b,p.c]).filter(Boolean))];
function genererPropositions(){
 const {ambiance,coupe,eclat,couleurs,garder}=choixGenerateur,P=perso.tenue?.pieces||{};
 if(tirages.length){anciensTirages.push(tirages);if(anciensTirages.length>20)anciensTirages.shift()}
 tirages=proposerTenues(TIRAGES,{ambiance,coupe,eclat,couleurs:couleurs?couleursPortees():[],garder:Object.fromEntries([...garder].filter(k=>P[k]).map(k=>[k,copie(P[k])]))}).map((t,i)=>({...t,id:'tirage-'+(i+1)}));
 poserTirage(perso,tirages[0]);changerTenue();atelierVignettes.rafraichir();
}
const poserTirage=(p,t)=>poserTenue(p,{pieces:copie(t.pieces)});
// Une seule partie réinventée, dans les couleurs de la tenue.
function partieAuHasard(partie){
 const P=perso.tenue?.pieces||TENUE_DEPART.pieces,garder=Object.fromEntries(PARTIES_TENUE.filter(([k])=>k!==partie).map(([k])=>[k,P[k]?copie(P[k]):null]));
 poserTenue(perso,genererTenue({seule:partie,garder,couleurs:couleursPortees(),eclat:Math.random()<.4?'peu':'aucun'}));changerTenue();
}
function blocGenerateur(){
 const g=choixGenerateur,rangee=(nom,liste,cle)=>{const r=element('div',{className:'choixPiece'},element('span',{className:'nomTeinte',textContent:nom}));for(const [id,texte] of liste){const b=bouton(texte,()=>{g[cle]=id;panneauTenue()});b.setAttribute('aria-pressed',g[cle]===id);r.append(b)}return r};
 const b=bloc('Générateur',rangee('Ambiance',AMBIANCES_TENUE,'ambiance'),rangee('Coupe',COUPES_TENUE,'coupe'),rangee('Strass',ECLATS_TENUE,'eclat'));
 if(perso.tenue){
  const r=element('div',{className:'choixPiece'},element('span',{className:'nomTeinte',textContent:'Garder'})),c=bouton('Couleurs',()=>{g.couleurs=!g.couleurs;panneauTenue()});c.setAttribute('aria-pressed',g.couleurs);r.append(c);
  for(const [k,nom] of PARTIES_TENUE)if(perso.tenue.pieces[k]){const q=bouton(nom,()=>{if(!g.garder.delete(k))g.garder.add(k);panneauTenue()});q.setAttribute('aria-pressed',g.garder.has(k));r.append(q)}
  b.append(r);
 }
 b.append(element('div',{className:'barreTete'},bouton(tirages.length?'Générer '+TIRAGES+' autres tenues':'Générer '+TIRAGES+' tenues',genererPropositions,{className:'principal'}),bouton('Tirage précédent',()=>{tirages=anciensTirages.pop();panneauTenue();atelierVignettes.rafraichir()},{disabled:!anciensTirages.length})));
 if(tirages.length)b.append(grilleChoix('tenue',tirages.map((t,i)=>({id:t.id,name:AMBIANCES_TENUE.find(([k])=>k===t.ambiance)[1]+' '+(i+1),vue:'tenue'})),perso.tenue&&tirages.find(t=>memeTenue(t,perso.tenue))?.id,id=>{ESSAIS.tenue(perso,id);changerTenue()}),element('p',{className:'aide',textContent:'Touchez une tenue pour l’essayer. Pour la conserver, donnez-lui un nom dans « Mes tenues ».'}));
 return b;
}
const memeTenue=(a,b)=>JSON.stringify(lireTenue(a).pieces)===JSON.stringify(lireTenue(b).pieces);
function blocMesTenues(){
 const nom=element('input',{maxLength:40,autocomplete:'off',value:nomTenue,oninput:()=>{nomTenue=nom.value}}),miennes=mesTenues(),fichier=element('input',{type:'file',accept:'.json,application/json',hidden:true,onchange:()=>{const f=fichier.files[0];fichier.value='';if(f)ouvrirTenues(f)}});
 const garder=()=>{const n=nomTenue.trim();if(!n){nom.focus();message('Donnez un nom à la tenue.');return}if(!perso.tenue){message('Choisissez ou créez d’abord une tenue.');return}const deja=miennes.find(t=>t.nom===n);if(!deja&&miennes.length>=TENUES_MAX){message('La liste est pleine : supprimez une tenue.');return}
  const t={id:deja?.id||nouvelId(n),nom:n,pieces:copie(perso.tenue.pieces)};if(garderTenues([...miennes.filter(q=>q.id!==t.id),t])){message(n+' est enregistrée.');panneauTenue();atelierVignettes.rafraichir()}};
 const b=bloc('Mes tenues',element('label',{className:'nomPerso'},'Nom',nom,bouton('Enregistrer',garder,{className:'principal'})),element('div',{className:'barreTete'},bouton('Exporter',()=>telechargerFard({type:'tenues',version:1,liste:mesTenues()},'Mes tenues'),{disabled:!miennes.length}),bouton('Ouvrir un fichier',()=>fichier.click())),fichier);
 for(const t of miennes){const r=bouton('Supprimer',()=>{if(r.dataset.sur){garderTenues(mesTenues().filter(q=>q.id!==t.id));panneauTenue();atelierVignettes.rafraichir()}else{r.dataset.sur=1;r.textContent='Confirmer'}});r.setAttribute('aria-label','Supprimer '+t.nom);b.append(element('div',{className:'rangPerso'},element('strong',{textContent:t.nom}),r))}
 return b;
}
async function ouvrirTenues(f){
 try{if(f.size>2e6)throw Error();const o=JSON.parse(await f.text()),lues=(o.type==='tenues'?o.liste:[]).map(lireTenue).filter(t=>t?.nom);if(!lues.length)throw Error();const l=mesTenues();
  for(const t of lues){if(!t.id||TENUES.some(q=>q.id===t.id))t.id=nouvelId(t.nom);const i=l.findIndex(q=>q.id===t.id);if(i<0)l.push(t);else l[i]=t}
  if(l.length>TENUES_MAX){message('Trop de tenues : '+TENUES_MAX+' au plus.');return}if(garderTenues(l)){message(lues.length>1?lues.length+' tenues ouvertes.':lues[0].nom+' est ouverte.');panneauTenue();atelierVignettes.rafraichir()}
 }catch{message('Choisissez un fichier de tenues enregistré ici.')}
}
function panneauTenue(){
 const nav=$('partiesTenue'),zone=$('tenueZone'),acc=partieTenue==='accessoires',haut=$('tetePanneaux').scrollTop;nav.replaceChildren();zone.replaceChildren();zone.hidden=acc;$('teteAccessoires').hidden=!acc;
 for(const [id,nom] of [['','Tout'],...PARTIES_TENUE,['accessoires','Accessoires']]){const b=bouton(nom,()=>allerTenue(id));b.setAttribute('aria-pressed',id===partieTenue);if(id==='accessoires'?perso.accessoires:id&&perso.tenue?.pieces[id])b.classList.add('garnie');nav.append(b)}
 if(acc)return;
 zone.append(element('div',{className:'barreTete'},bouton('Annuler le geste',()=>remonterTenue(passeTenue,futurTenue),{disabled:!passeTenue.length}),bouton('Refaire',()=>remonterTenue(futurTenue,passeTenue),{disabled:!futurTenue.length}),bouton('Tourner',()=>{apercu.az+=Math.PI;apercu.sale=true})));
 if(!partieTenue){
  const portee=perso.tenue?toutesTenues().find(t=>memeTenue(t,perso.tenue))?.id??null:'',boite=element('div'),ranger=(titre,liste)=>{
   const grille=grilleChoix('tenue',liste.map(t=>({id:t?t.id:'',name:t?t.nom:'Du modèle',vue:'tenue'})),portee,id=>{ESSAIS.tenue(perso,id);changerTenue()});
   liste.forEach((t,i)=>{if(!t?.prix)return;const b=grille.children[i],rarete=RARETES.find(([k])=>k===t.rarete)[1];b.lastChild.append(element('small',{className:'rarete '+t.rarete,textContent:rarete}),element('small',{textContent:t.prix+' jetons'}));b.setAttribute('aria-label',t.nom+', '+rarete+', '+t.prix+' jetons')});
   boite.append(element('p',{className:'aide nomPlace',textContent:titre}),grille);
  };
  for(const [g,titre] of GROUPES_TENUE)ranger(titre,[...(g?[]:[null]),...TENUES.filter(t=>(t.groupe||'')===g)]);if(mesTenues().length)ranger('Les miennes',mesTenues());
  zone.append(blocGenerateur());zone.append(bloc('Tenues entières',element('div',{className:'barreTete'},bouton('Autres couleurs',()=>declinerTenue(),{disabled:!perso.tenue})),element('p',{className:'aide',textContent:'Partez d’une tenue, puis changez chaque partie avec les boutons du haut. Tout se mélange.'}),boite));
  if(perso.tenue)zone.append(blocCouleursTenue());zone.append(blocMesTenues());
 }else{
  const nom=PARTIES_TENUE.find(([k])=>k===partieTenue)[1],q=perso.tenue?.pieces[partieTenue],kits=KITS_TENUE[partieTenue],vue=VUE_TENUE[partieTenue],kit=q?kits.find(k=>JSON.stringify(k.piece)===JSON.stringify(q))?.id??null:'';
  zone.append(bloc(nom+' : kits prêts',element('div',{className:'barreTete'},bouton('Au hasard',()=>partieAuHasard(partieTenue)),bouton('Autres couleurs',()=>declinerTenue(partieTenue),{disabled:!q})),grilleChoix('tenue-'+partieTenue,[...(partieTenue==='haut'?[]:[{id:'',nom:'Sans'}]),...kits].map(k=>({id:k.id,name:k.nom,vue})),kit,id=>{ESSAIS['tenue-'+partieTenue](perso,id);changerTenue()})));
  if(!perso.tenue)zone.append(element('p',{className:'aide',textContent:'Votre personnage porte la tenue de son modèle. Choisissez un kit ou une forme pour commencer la vôtre.'}));
  const formes=FORMES_TENUE[partieTenue],choisir=id=>{ESSAIS['tenueForme-'+partieTenue](perso,id);changerTenue()},b=bloc('Forme');
  for(const [titre,l] of [['Ajustée',formes.filter(f=>!f.ample)],['Ample, en vrai tissu',formes.filter(f=>f.ample)]])if(l.length)b.append(...(formes.every(f=>f.ample)||formes.every(f=>!f.ample)?[]:[element('p',{className:'aide nomPlace',textContent:titre})]),grilleChoix('tenueForme-'+partieTenue,l.map(f=>({id:f.id,name:f.nom,vue:f.id==='dosnu'?'tenueVoile':vue})),q?.forme,choisir));
  if(partieTenue==='haut'&&q?.forme==='tunique'&&perso.tenue.pieces.jupe)b.append(element('p',{className:'aide',textContent:'Avec une jupe, la tunique se rentre à la taille.'}));
  const portee=q&&formePortee(perso.tenue,partieTenue);if(q&&portee?.id!==q.forme&&!(partieTenue==='haut'&&perso.tenue.pieces.jupe&&!perso.tenue.pieces.veste))b.append(element('p',{className:'aide',textContent:portee?'Sous la pièce portée par-dessus, celle-ci devient ajustée. Votre choix est gardé.':'Cette pièce ne tient pas avec les autres tissus amples de la tenue : elle reviendra si vous les retirez.'}));
  zone.append(b);if(q)zone.append(...reglagesPiece(partieTenue));
 }
 $('tetePanneaux').scrollTop=haut;
}
function ouvrirTenue(){choixGenerateur.garder.clear();choixGenerateur.couleurs=false;passeTenue=[];futurTenue=[];etatTenue=texteTenue();partieTenue='';nomTenue=mesTenues().find(t=>perso.tenue&&memeTenue(t,perso.tenue))?.nom||'';panneauTenue()}
