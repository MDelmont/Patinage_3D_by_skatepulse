// Vignettes : chaque choix (coiffure, implantation, barbe…) dessiné sur le personnage en cours.
// Elles sont faites une par une, quand l'éditeur est au repos, puis gardées tant que rien d'autre ne change.
const VUES={
 cheveux:{cible:[0,.012,.640],de:[.40,-.80,.10],recul:.98},dos:{cible:[0,.030,.625],de:[.72,.52,.12],recul:1.05},long:{cible:[0,.02,.585],de:[.46,-.78,.06],recul:1.32},
 front:{cible:[0,.0,.668],de:[.20,-.86,.16],recul:.78},haut:{cible:[0,.01,.665],de:[.42,-.62,.50],recul:.86},cils:{cible:[.031,-.097,.6475],de:[.50,-.70,.05],recul:.135},yeux:{cible:[.018,-.09,.654],de:[.22,-.86,.02],recul:.36},bas:{cible:[.006,-.06,.572],de:[.34,-.82,-.02],recul:.50},bouche:{cible:[.004,-.08,.584],de:[.26,-.84,.02],recul:.32},visage:{cible:[0,-.01,.628],de:[.26,-.84,.02],recul:.74},irisG:{cible:[.0298,-.10,.6435],de:[.06,-.87,.02],recul:.115},irisD:{cible:[-.0298,-.10,.6435],de:[-.06,-.87,.02],recul:.115}
};
// Pour chaque genre : comment essayer un choix sur une copie du personnage.
const ESSAIS={
 coiffure:(p,id)=>{p.meches={...p.meches,coiffure:id};if(p.implantation==='chauve')delete p.implantation},
 sourcils:(p,id)=>{p.meches={...p.meches,sourcils:id}},
 implantation:(p,id)=>{p.implantation=id},
 moustache:(p,id)=>{p.moustache=id},
 barbe:(p,id)=>{delete p.barbeZones;p.barbeForme=id},
 cicatrice:(p,id)=>{p.cicatrice=id},
 cilsForme:(p,id)=>{p.cilsForme=id},
 accessoire:(p,id)=>{const a=accessoire(id),v=p.accessoires?.[a.place];p.accessoires={...p.accessoires,[a.place]:v?.id===id?v:{id}}}
};
Object.assign(VUES,{oreille:{cible:[.074,-.022,.600],de:[.74,-.52,.05],recul:.30},boucles:{cible:[0,-.02,.602],de:[.10,-.88,.02],recul:.56},nez:{cible:[0,-.12,.597],de:[.22,-.84,-.04],recul:.18},joue:{cible:[.036,-.06,.592],de:[.62,-.62,.02],recul:.36},arcade:{cible:[.044,-.095,.655],de:[.42,-.76,.04],recul:.20},chapeau:{cible:[0,-.005,.672],de:[.36,-.80,.12],recul:.96},grand:{cible:[0,-.005,.715],de:[.38,-.79,.10],recul:1.16},patins:{cible:[0,-.05,-.868],de:[.70,-.56,.16],recul:1.02}});
for(const m of MORCEAUX){VUES[m.id]=m.vue;ESSAIS['morceau-'+m.id]=(p,id)=>{const q={...p.morceaux};if(id)q[m.id]=id;else delete q[m.id];if(Object.keys(q).length)p.morceaux=q;else delete p.morceaux}}
// Iris : le même essai pour chaque œil. Un mélange change aussi la couleur principale.
for(const [cote,cle] of [['irisG','iris'],['irisD','irisDroit']]){
 ESSAIS[cote+'-motif']=(p,id)=>{p[cle]={...p[cle],motif:id}};
 ESSAIS[cote+'-melange']=(p,id)=>{const {couleur,motif,centre,bord,etendue}=MELANGES_IRIS.find(q=>q.id===id),r={...p[cle],motif,centre,bord,etendue};if(cle==='iris')p.couleurs={...p.couleurs,iris:couleur};else r.couleur=couleur;p[cle]=r};
}
// Les morceaux se jugent en forme seule, quand l'aperçu l'est aussi.
const vignetteNue=kind=>kind.startsWith('morceau-')&&voitForme();
const atelierVignettes=(()=>{
 const faites=new Map(),attente=[];let enCours=false,minuterie=0;
 const cleDe=(kind,id)=>{const p=JSON.parse(JSON.stringify(perso));ESSAIS[kind](p,id);delete p.nom;return kind+vignetteNue(kind)+JSON.stringify([p,modeleBrut.uuid])};
 // Une vignette ratée ne bloque pas les suivantes.
 async function suivante(){
  const t=attente.shift();if(!t){enCours=false;return}
  enCours=true;try{await dessiner(t)}catch(e){console.warn('Vignette '+t.id,e)}
  setTimeout(suivante,10);
 }
 async function dessiner(t){
  if(apercu?.ouvert&&t.img.isConnected&&t.img.offsetParent){
   const cle=cleDe(t.kind,t.id);let image=faites.get(cle);
   if(!image){
    const p=JSON.parse(JSON.stringify(perso));ESSAIS[t.kind](p,t.id);
    const ids=mechesDe(p);await preparerMeches([...new Set([...ids,...mechesDe(perso)])]);
    if(apercu.ouvert&&cle===cleDe(t.kind,t.id)&&mechesDe(perso).every(id=>mechesPretes[id])){
     const enPied=t.kind==='silhouette'||t.kind.startsWith('tenue');if(enPied)formerCorps(corps.g,corps.source,p.corps,p.tenue);habillerVisage(p,vignetteNue(t.kind));image=apercu.photo(132,t.kind==='sourcils'?84:t.kind==='silhouette'||t.kind==='tenue'?220:132,VUES[t.vue]);if(enPied)formerCorps(corps.g,corps.source,perso.corps,perso.tenue);habillerVisage(perso);changed=dirty=true;
     faites.set(cle,image);if(faites.size>400)faites.delete(faites.keys().next().value);
    }
    // Une coiffure juste essayée est rendue : dix coiffures en mémoire seraient trop lourdes.
    const portees=mechesDe(perso);
    for(const id of ids)if(!portees.includes(id)&&t.kind==='coiffure'&&mechesPretes[id]){for(const b of Object.values(mechesPretes[id]))b?.g?.dispose();delete mechesPretes[id]}
   }
   if(image){t.img.src=image;t.img.classList.add('prete')}
  }
 }
 return {
  demander(kind,id,vue,img){const image=faites.get(cleDe(kind,id));if(image){img.src=image;img.classList.add('prete');return}attente.push({kind,id,vue,img});if(!enCours){enCours=true;setTimeout(suivante,60)}},
  // Après un réglage : on attend la fin du geste avant de tout redessiner.
  rafraichir(){clearTimeout(minuterie);minuterie=setTimeout(()=>{attente.length=0;document.querySelectorAll('#tetePanneaux>div:not([hidden]) .choixImage img').forEach(m=>{const {kind,id,vue}=m.dataset;atelierVignettes.demander(kind,id,vue,m)})},450)}
 };
})();
// Grille de choix en images.
function grilleChoix(kind,choix,actuel,choisir){
 const rang=element('div',{className:'choixImages'+(kind==='sourcils'?' larges':kind==='silhouette'||kind==='tenue'?' hautes':'')});
 for(const c of choix){
  const m=element('img',{alt:''});Object.assign(m.dataset,{kind,id:c.id,vue:c.vue});
  const b=element('button',{type:'button',className:'choixImage',onclick:()=>choisir(c.id)},m,element('span',{textContent:c.name}));
  b.setAttribute('aria-pressed',c.id===actuel);b.setAttribute('aria-label',c.name);rang.append(b);
 }
 return rang;
}
