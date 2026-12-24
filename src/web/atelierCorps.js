// Onglet Corps : silhouettes de départ, hauteur et curseurs. Calcul dans morphologie.js.
// --- Corps affiché : maillage déformé, puis personnage debout de l'aperçu. ---
const PAUME_REPOS=s=>qAxe(s*(assets.corps.anatomie.poignet+.1));
const POSE_DEBOUT=(()=>{
 const P=new Float64Array(170),sol=1.008;for(let j=0;j<17;j++){const r=j===OS.tete?[0,-.013,.558]:info.rest[j];P.set([r[0],r[1],r[2]+sol,0,0,0,1,1,1,1],10*j)}
 // Paumes vers les cuisses.
 for(const c of OS.cotes)P.set(PAUME_REPOS(c.s),10*c.main+3);
 return {P,sol};
})();
// Bras un peu écartés pour montrer la taille.
const POSE_ECARTEE=(()=>{
 const P=POSE_DEBOUT.P.slice(),t=new V(),r=new Q();
 for(const c of OS.cotes){const e=10*c.bras,o=new V(P[e],P[e+1],P[e+2]);r.setFromAxisAngle(new V(0,1,0),-c.s*.20);for(const j of [c.bras,c.avant,c.main]){t.fromArray(P,10*j).sub(o).applyQuaternion(r).add(o).toArray(P,10*j);(j===c.main?r.clone().multiply(new Q(...PAUME_REPOS(c.s))):r).toArray(P,10*j+3)}}
 return P;
})();
// Matrices des os au repos pour un gabarit. Près du visage, la tête garde sa place et sa taille : c'est le corps qui change autour.
function osDebout(cibles,g,entier){
 const P=(entier?POSE_ECARTEE:POSE_DEBOUT.P).slice();adapterPose(P,[0,0,.5,1,1],g);
 for(let j=0;j<17;j++)lireOsPose(P,j,cibles[j]);
 const t=10*OS.tete,vers=entier?new M().makeTranslation(0,0,-POSE_DEBOUT.sol):new M().makeTranslation(0,-.013,.558).scale(new V(1/g.tete,1/g.tete,1/g.tete)).multiply(new M().makeTranslation(-P[t],-P[t+1],-P[t+2]));
 for(let j=0;j<17;j++)cibles[j].premultiply(vers);return cibles;
}
let gabaritApercu=gabaritDe(null),formeMaillage='';
function tenirApercu(){if(!apercu)return;osDebout(apercu.repos,gabaritApercu,!!apercu.entier);parure.reposer();apercu.sale=true}
// Montrer l'aperçu en pied ou près du visage.
function cadrerEntier(v){if(!apercu||!!apercu.entier===v)return;apercu.entier=v;tenirApercu()}
// Donne au maillage la forme demandée. Le patineur de la piste et l'aperçu partagent ce maillage.
function formerCorps(g,source,reglage,tenue){
 mettreTenue(tenue);porterCorps(modeleBrut,reglage);
 const cle=JSON.stringify(reglage||null);if(g.userData.corps!==cle){
  const b=g.getAttribute('position').data;modelerCorps(source,b.array,reglage);b.needsUpdate=true;g.userData.corps=cle;
 }
 if(formeMaillage!==cle){formeMaillage=cle;gabaritApercu=gabaritDe(reglage);tenirApercu()}
}
// --- Onglet. ---
const enCm=v=>v>=100?Math.floor(v/100)+' m '+String(v%100).padStart(2,'0'):v+' cm';
function changerCorps(cle,v){const c={...perso.corps,[cle]:v},r=lireCorps(c);if(r)perso.corps=r;else delete perso.corps}
function panneauCorps(){
 const boite=$('teteCorpsReglages');boite.replaceChildren();
 const actuel=JSON.stringify(lireCorps(perso.corps)),portee=SILHOUETTES.find(s=>JSON.stringify(lireCorps(s.corps))===actuel)?.id;
 boite.append(bloc('Morphologie de départ',element('p',{className:'aide',textContent:'La première est neutre. Partez de celle qui vous plaît, puis réglez tout avec les curseurs.'}),
  grilleChoix('silhouette',SILHOUETTES.map((s,i)=>({id:s.id,name:String(i+1),vue:'entier'})),portee,id=>{const c=lireCorps(SILHOUETTES.find(s=>s.id===id).corps);if(c)perso.corps=c;else delete perso.corps;panneauCorps();rafraichir()})));
 boite.querySelectorAll('.choixImage').forEach((b,i)=>b.setAttribute('aria-label','Morphologie '+(i+1)));
 const rang=(ou,cle,nom,min,max,lire,dire,bouts)=>{
  const valeur=element('output'),c=element('input',{type:'range',min,max,step:1,value:lire()});c.setAttribute('aria-label',nom+(bouts?', de '+bouts[0].toLowerCase()+' à '+bouts[1].toLowerCase():''));if(bouts)c.title=bouts.join(' ↔ ');
  valeur.textContent=dire(+c.value);const oublier=()=>boite.querySelectorAll('.choixImage').forEach(b=>b.setAttribute('aria-pressed',false));
  c.oninput=()=>{changerCorps(cle,cle==='hauteur'?+c.value:c.value/100);valeur.textContent=dire(+c.value);oublier();rafraichir()};
  // Double clic : retour au milieu.
  c.ondblclick=()=>{c.value=cle==='hauteur'?HAUTEUR:0;c.oninput()};
  ou.append(element('label',{className:'reglage'},element('span',{textContent:nom}),c,valeur));
 };
 CURSEURS_CORPS.forEach((g,i)=>{
  const s=bloc(g.groupe);if(!i)rang(s,'hauteur','Hauteur',...HAUTEURS,()=>perso.corps?.hauteur||HAUTEUR,enCm);
  for(const [cle,nom,...bouts] of g.reglages)rang(s,cle,nom,DEPUIS_ZERO.includes(cle)?0:-100,100,()=>Math.round(100*(perso.corps?.[cle]||0)),v=>v>0?'+'+v:String(v),bouts);
  boite.append(s);
 });
 boite.append(element('p',{className:'aide',textContent:'Toutes les figures s’adaptent : les lames restent sur la glace et les bras contournent le corps.'}));
}
VUES.entier={cible:[0,0,.03],de:[.36,-.93,.05],recul:5.6,entier:true};VUES.patins.entier=true;
ESSAIS.silhouette=(p,id)=>{const c=lireCorps(SILHOUETTES.find(s=>s.id===id).corps);if(c)p.corps=c;else delete p.corps};
