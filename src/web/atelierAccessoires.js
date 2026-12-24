// Onglet Accessoires : une grille par emplacement, puis les couleurs de ce qui est porté. Catalogue dans accessoires.js.
const DESSINS_EFFETS={
 'arc-en-ciel':['#ff2a38','#ff8a1c','#ffdf2a','#2fd45a','#2a86ff','#9b45ff'].map((c,i)=>'<path d="M'+(6+4.6*i)+' 96C'+(10+4.6*i)+' '+(40+3*i)+' '+(44+2*i)+' '+(62+4.6*i)+' 96 '+(14+4.8*i)+'" fill="none" stroke="'+c+'" stroke-width="5"/>').join(''),
 etincelles:c=>Array.from({length:26},(_,i)=>{const a=-.15-1.35*tirage(i,3),d=16+62*tirage(i,4),x=16+d*Math.cos(a),y=84+d*Math.sin(a);return '<path d="M'+x+' '+y+'l'+7*Math.cos(a)+' '+7*Math.sin(a)+'" stroke="'+c+'" stroke-width="'+(1.4+2*tirage(i,5))+'" stroke-linecap="round"/>'}).join('')+'<path d="M4 90h52" stroke="white" stroke-width="3"/>',
 petales:c=>Array.from({length:15},(_,i)=>{const t=i/15,a=i*2.1,r=14+22*t,x=50+r*Math.cos(a),y=88-76*t+6*Math.sin(a);return '<ellipse cx="'+x+'" cy="'+y+'" rx="7.5" ry="4.6" fill="'+c+'" transform="rotate('+(i*67)+' '+x+' '+y+')"/>'}).join('')+'<ellipse cx="50" cy="90" rx="30" ry="5" fill="none" stroke="white" stroke-width="2"/>',
 flammes:c=>'<ellipse cx="50" cy="86" rx="42" ry="9" fill="'+c+'" opacity=".45"/>'+[[24,.7],[50,1.1],[76,.75]].map(([x,k])=>'<path transform="translate('+x+' 88) scale('+k+')" d="M0 0C-20-4-17-26-6-38C-6-29 0-30 1-58C15-42 20-20 12-6C9-2 5 0 0 0Z" fill="'+c+'"/><path transform="translate('+x+' 88) scale('+.5*k+')" d="M0 0C-20-4-17-26-6-38C-6-29 0-30 1-58C15-42 20-20 12-6C9-2 5 0 0 0Z" fill="#fff3b8"/>').join('')
};
const VUES_ACCESSOIRES={'Bijoux et piercings':[0,-.03,.62,.62],'Sur la tête':[0,-.005,.69,1.12],Patins:[0,-.04,-.86,1.15]};
function regarderAccessoires(groupe){
 if(!apercu||!VUES_ACCESSOIRES[groupe])return;apercu.point=VUES_ACCESSOIRES[groupe];cadrerEntier(groupe==='Patins');apercu.zoom=1;if(groupe==='Patins'){apercu.az=.85;apercu.el=.18}else if(apercu.el>.17){apercu.az=.62;apercu.el=.04}apercu.sale=true;
}
function porterAccessoire(place,v){
 const a={...perso.accessoires};if(v)a[place]=v;else delete a[place];const r=lireAccessoires(a);if(r)perso.accessoires=r;else delete perso.accessoires;
 panneauAccessoires();rafraichir();
}
function panneauAccessoires(){
 if($('partiesTenue').firstChild)panneauTenue();
 const boite=$('teteAccessoires'),reel=estReel(perso);boite.replaceChildren();
 boite.append(element('p',{className:'aide',textContent:'Touchez un accessoire pour le porter, encore une fois pour le retirer. Tout est ouvert à l’essai : les prix en jetons serviront à la future boutique.'}));
 for(const groupe of new Set(PLACES.map(p=>p.groupe))){
  const s=bloc(groupe),places=PLACES.filter(p=>p.groupe===groupe);boite.append(s);
  if(places[0].tete&&!reel){versReel(s,'Ces accessoires se portent sur la tête réaliste. Choisissez-la dans l’onglet Visage.');continue}
  if(places[0].effet)s.append(element('p',{className:'aide',textContent:'Ces effets se voient pendant la lecture du programme.'}));
  else s.append(element('div',{className:'barreTete'},element('button',{type:'button',textContent:groupe==='Patins'?'Voir les patins':'Voir de près',onclick:()=>regarderAccessoires(groupe)})));
  for(const place of places){
   const porte=perso.accessoires?.[place.id],liste=ACCESSOIRES.filter(a=>a.place===place.id),choisir=id=>{porterAccessoire(place.id,porte?.id===id?null:{id});regarderAccessoires(groupe)};
   const grille=grilleChoix('accessoire',liste.map(a=>({id:a.id,name:a.nom,vue:a.vue})),porte?.id,choisir);
   liste.forEach((a,i)=>{
    const b=grille.children[i],prix=a.merite?'À gagner : '+a.merite:a.prix+' jetons',rarete=RARETES.find(([k])=>k===a.rarete)[1];
    // Un effet n'existe qu'en mouvement : son image est dessinée.
    if(place.effet){const d=DESSINS_EFFETS[a.id],q=element('i',{className:'dessinEffet'});q.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true">'+(typeof d==='function'?d(couleurAccessoire(porte?.id===a.id?porte:{id:a.id})):d)+'</svg>';b.firstChild.replaceWith(q)}
    b.lastChild.append(element('small',{className:'rarete '+a.rarete,textContent:rarete}),element('small',{textContent:prix}));b.setAttribute('aria-label',a.nom+', '+rarete+', '+prix);
   });
   s.append(element('p',{className:'aide nomPlace',textContent:place.nom}),grille);
   const a=porte&&accessoire(porte.id);if(!a?.couleurs)continue;
   const actuelle=couleurAccessoire(porte),poser=c=>porterAccessoire(place.id,{id:a.id,couleur:c}),rang=element('div',{className:'pastilles'},element('span',{className:'nomTeinte',textContent:'Couleur'}));
   for(const c of a.couleurs){const b=element('button',{type:'button',className:'pastille',title:c,onclick:()=>poser(c)});b.style.background=c;b.setAttribute('aria-label',a.nom+' '+c);b.setAttribute('aria-pressed',c===actuelle);rang.append(b)}
   const libre=element('input',{type:'color',value:actuelle,title:'Choisir une autre couleur'});libre.setAttribute('aria-label',a.nom+' · autre couleur');libre.classList.toggle('choisie',!a.couleurs.includes(actuelle));
   libre.oninput=()=>{perso.accessoires[place.id].couleur=libre.value;rafraichir()};libre.onchange=()=>poser(libre.value);rang.append(libre);s.append(rang);
  }
 }
}
