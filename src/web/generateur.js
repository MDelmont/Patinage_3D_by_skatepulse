// Générateur de tenues : une ambiance, une palette accordée, puis des pièces qui vont ensemble. Aucun genre, aucune catégorie de corps.
// Tout passe par « alea » : le même tirage redonne la même tenue.
const AMBIANCES_TENUE=[['','Surprise'],['sobre','Sobre'],['eclatant','Éclatant'],['vaporeux','Vaporeux'],['nocturne','Nocturne'],['audacieux','Audacieux']];
const COUPES_TENUE=[['melange','Mélangée'],['ajustee','Ajustée'],['ample','Ample']];
const ECLATS_TENUE=[['aucun','Sans'],['peu','Un peu'],['beaucoup','Beaucoup']];
// Pour chaque ambiance : tissus et motifs possibles (un tissu répété sort plus souvent), chance d'un dégradé, d'un motif, et de chaque pièce en plus.
const GOUTS_TENUE={
 sobre:{veste:.35,col:.18,jambieres:.04,relief:.04,matieres:['mat','mat','satin','velours'],legers:['mat','voile'],motifs:['rayures','losanges','dentelle'],degrade:.25,motif:.2,jupe:.35,voile:.08,taille:.5,gants:.15},
 eclatant:{veste:.2,col:.15,jambieres:.08,relief:.28,matieres:['satin','satin','metal','paillettes'],legers:['satin','voile'],motifs:['flammes','eclats','chevrons','losanges','vagues'],degrade:.5,motif:.55,jupe:.4,voile:.15,taille:.45,gants:.3},
 vaporeux:{veste:.06,col:.08,jambieres:.04,relief:.22,matieres:['satin','mat'],legers:['voile'],motifs:['aquarelle','arabesques','dentelle','plumes'],degrade:.8,motif:.35,jupe:.55,voile:.3,taille:.2,gants:.1},
 nocturne:{veste:.28,col:.22,jambieres:.05,relief:.22,matieres:['velours','satin','paillettes'],legers:['voile','resille'],motifs:['galaxie','plumes','eclats','arabesques'],degrade:.45,motif:.5,jupe:.4,voile:.25,taille:.45,gants:.35},
 audacieux:{veste:.32,col:.22,jambieres:.18,relief:.22,matieres:['satin','metal','mat'],legers:['resille','satin'],motifs:['chevrons','eclats','rayures','losanges','flammes'],degrade:.45,motif:.7,jupe:.35,voile:.2,taille:.5,gants:.5,cote:.35}
};
const teinteHSL=(h,s,l)=>{const a=s*Math.min(l,1-l);return '#'+[0,8,4].map(n=>{const k=(n+(h%360+360)%360/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')}).join('')};
const clarte=h=>{const [r,g,b]=versLineaire(h);return .2126*r+.7152*g+.0722*b},ecartTeintes=(a,b)=>{const x=clarte(a)+.05,y=clarte(b)+.05;return Math.max(x/y,y/x)};
// Un motif doit se lire sur ses deux couleurs de fond.
const surFond=(c,encre,...fonds)=>{const lit=h=>Math.min(...fonds.filter(Boolean).map(f=>ecartTeintes(h,f)));return lit(c)>=1.8?c:encre&&lit(encre)>=1.8?encre:['#fbf4e6','#101016'].sort((a,b)=>lit(b)-lit(a))[0]};
function paletteTenue(ambiance,alea){
 const e=(a,b)=>a+(b-a)*alea(),h=e(0,360),d=alea()<.5?1:-1,oppose=h+e(150,210),voisin=h+d*e(25,60);
 if(ambiance==='sobre'){const sombre=alea()<.6;return {fond:teinteHSL(h,e(.05,.35),sombre?e(.09,.24):e(.82,.95)),second:teinteHSL(h+d*15,e(.03,.25),sombre?e(.3,.6):e(.35,.6)),accent:alea()<.5?teinteHSL(e(36,46),.6,.58):teinteHSL(h,e(.4,.6),e(.35,.5)),pierre:'#ffffff'}}
 if(ambiance==='vaporeux')return {fond:teinteHSL(h,e(.55,.9),e(.82,.92)),second:teinteHSL(voisin,e(.45,.75),e(.52,.68)),accent:teinteHSL(voisin+d*30,e(.5,.8),e(.72,.86)),encre:teinteHSL(voisin,e(.4,.6),e(.24,.34)),pierre:'#ffffff'};
 if(ambiance==='nocturne')return {fond:teinteHSL(h,e(.35,.7),e(.06,.13)),second:teinteHSL(voisin,e(.55,.8),e(.28,.44)),accent:teinteHSL(voisin,e(.6,.9),e(.68,.8)),pierre:teinteHSL(voisin,.9,.92)};
 if(ambiance==='audacieux')return {fond:alea()<.5?teinteHSL(h,.2,.08):alea()<.4?teinteHSL(h,.3,.95):teinteHSL(h,e(.8,.95),e(.42,.52)),second:teinteHSL(oppose,e(.8,1),e(.45,.58)),accent:teinteHSL(oppose+d*e(60,110),e(.85,1),e(.5,.62)),pierre:'#ffffff'};
 return {fond:teinteHSL(h,e(.72,.92),e(.36,.5)),second:teinteHSL(alea()<.5?oppose:voisin,e(.7,.95),e(.45,.6)),accent:alea()<.5?teinteHSL(e(40,50),.95,.6):teinteHSL(h,.5,.95),pierre:alea()<.3?teinteHSL(45,1,.8):'#ffffff'};
}
// o.garder : pièces imposées par partie (null : cette partie reste vide). o.couleurs : couleurs imposées. o.seule : la seule partie à inventer.
function genererTenue(o={},alea=Math.random){
 const pris=l=>l[Math.floor(alea()*l.length)],entre=(a,b)=>Math.round(100*(a+(b-a)*alea()))/100,garder=o.garder||{},impose=k=>garder[k]!==undefined;
 const ambiance=GOUTS_TENUE[o.ambiance]?o.ambiance:pris(Object.keys(GOUTS_TENUE)),G=GOUTS_TENUE[ambiance],coupe=o.coupe||'melange',eclat=o.eclat||'peu',ajustee=coupe==='ajustee',ample=coupe==='ample';
 const p=paletteTenue(ambiance,alea),mes=(o.couleurs||[]).filter(h=>HEXA.test(h));if(mes.length){p.fond=pris(mes);p.second=pris(mes);p.accent=pris(mes);delete p.encre}
 // 1. Les formes. Les tissus ne se cognent pas entre eux : pas de jupe sur un pantalon ample, pas de voile sur un haut ou des manches amples, pas de traîne sur un pantalon ample.
 const F={},forme=(k,id)=>formeTenue(k,id),libres=(k,sauf=[])=>FORMES_TENUE[k].filter(f=>!sauf.includes(f.id)&&(!ajustee||!f.ample));
 for(const k in garder)if(garder[k])F[k]=forme(k,garder[k].forme);
 const avec=(k,chance)=>!impose(k)&&(o.seule===k||alea()<chance),tirer=(k,veut,sauf)=>{const l=libres(k,sauf),v=l.filter(f=>!!f.ample===veut);F[k]=pris(v.length?v:l)};
 const large=()=>!ajustee&&alea()<(ample?.8:.35);
 if(avec('jupe',ajustee||F.bas?.ample||F.haut?.id==='tunique'?0:G.jupe))F.jupe=pris(FORMES_TENUE.jupe);
 if(!impose('haut'))tirer('haut',!F.voile&&large(),F.jupe?['tunique']:[]);
 if(!impose('manches')&&(o.seule==='manches'||alea()<.82))tirer('manches',!F.voile&&large(),[]);
 if(!impose('bas')){if(F.jupe)F.bas=forme('bas',pris(['shorty','shorty','shorty','pantalon']));else tirer('bas',F.voile?.id!=='traine'&&large(),['shorty'])}
 // Coupe ample : au moins deux pièces de vrai tissu.
 if(ample&&!o.seule)for(const k of ['manches','bas','haut']){if(Object.values(F).filter(f=>f.ample).length>=2)break;if(!impose(k)&&!F[k]?.ample&&!(k==='bas'&&(F.jupe||F.voile?.id==='traine'))&&!(k!=='bas'&&F.voile))tirer(k,true,k==='haut'&&F.jupe?['tunique']:[])}
 if(avec('voile',ajustee||F.haut?.ample||F.manches?.ample?0:G.voile))F.voile=pris(FORMES_TENUE.voile.filter(f=>f.id!=='echarpe'&&!((F.jupe||F.bas?.ample)&&f.id==='traine')));
 if(avec('taille',F.haut?.id==='tunique'&&!F.jupe?0:G.taille))F.taille=pris(FORMES_TENUE.taille);
 if(avec('gants',F.manches&&F.manches.ample&&!['ballon','volant'].includes(F.manches.id)?0:G.gants))F.gants=pris(FORMES_TENUE.gants);
 // Pièces en plus : veste, col, collants, jambières, relief.
 if(avec('veste',F.haut?.ample||F.voile?0:G.veste))F.veste=pris(FORMES_TENUE.veste.filter(f=>!(ample&&!f.ample&&f.fin!==undefined)&&!(f.ample&&(ajustee||F.jupe||F.voile?.id==='traine'))));
 if(avec('col',F.haut?.ample||F.voile&&F.voile.id==='cape'?0:G.col))F.col=pris(FORMES_TENUE.col.filter(f=>f.id!=='epaulettes'||!F.manches?.ample||F.veste));
 const courtes=['shorty','short'].includes(F.bas?.id);if(avec('collants',courtes?.6:F.bas?.id==='corsaire'?.3:0))F.collants=pris(FORMES_TENUE.collants);
 if(avec('jambieres',F.bas?.ample?0:G.jambieres))F.jambieres=pris(FORMES_TENUE.jambieres);
 if(avec('relief',F.voile?0:G.relief))F.relief=pris(FORMES_TENUE.relief.filter(f=>!(ajustee&&f.ample)&&!(F.col&&(f.id==='plumescol'||f.id==='plumesepaules'))));
 // Une pièce qui ne tient pas avec les autres prend sa forme ajustée, ou s'en va.
 for(let tour=0;tour<2;tour++)for(const [k] of PARTIES_TENUE){if(!F[k]||impose(k))continue;const f=formePortee({pieces:Object.fromEntries(Object.entries(F).map(([q,f])=>[q,{forme:f.id}]))},k);if(f)F[k]=f;else if(k!==o.seule)delete F[k]}
 if(ample&&!o.seule&&!impose('bas')&&Object.values(F).filter(f=>f.ample).length<2&&!F.jupe&&F.voile?.id!=='traine')F.bas=forme('bas','patte');
 if(ample&&!o.seule&&!impose('manches')&&Object.values(F).filter(f=>f.ample).length<2&&!F.voile&&F.veste?.fin===undefined&&!(F.relief?.bande?.partie==='manches'))F.manches=forme('manches','evasees');
 // 2. Les couleurs. Une pièce porte le motif, les autres la laissent parler.
 const vedette=o.seule||(alea()<G.motif?pris(['haut','haut','haut','bas']):null),motif=pris(G.motifs),fondBas=alea()<.55?p.fond:p.second,sens=pris(['bas','bas','biais','cotes',ambiance==='audacieux'?'moities':'bas']),fondu=alea()<G.degrade;
 const pieces={};
 for(const [k] of PARTIES_TENUE){
  if(impose(k)){if(garder[k])pieces[k]=garder[k];continue}
  const f=F[k];if(!f)continue;const q={forme:f.id},leger=k==='collants'||k==='manches'||k==='jupe'||k==='voile'||k==='gants';
  q.a=k==='haut'||k==='manches'?p.fond:k==='bas'?(F.jupe?p.fond:fondBas):k==='jupe'?p.fond:k==='voile'||k==='veste'||k==='relief'||k==='jambieres'?p.second:p.accent;
  if(k==='collants'&&alea()<.5)q.a=pris(['#e8c4a4','#8a5a3c','#0e0e14','#f6f2ee']);
  if(k==='gants'&&alea()<.5)q.a=p.fond;
  // Buste et jambes : jamais de tissu transparent. Il reste pour les manches, les jupes, les voiles et les gants.
  q.matiere=pris(leger&&alea()<.6?G.legers:G.matieres);if(k==='collants')q.matiere=pris(['voile','voile','resille','satin']);if(k==='jambieres')q.matiere=pris(['tricot','tricot',ambiance==='nocturne'||ambiance==='audacieux'?'cuir':'tricot']);if(k==='veste'&&(f.id==='blouson'||alea()<.12))q.matiere=pris(['cuir','satin','velours']);if(k==='relief'||k==='col')q.matiere=pris(['satin','mat']);
  if(k==='veste'||k==='col')q.c=surFond(p.accent,p.encre,q.a);
  if(f.ample&&q.matiere==='paillettes')q.matiere='satin';if(k==='taille')q.matiere=pris(['satin','metal','velours']);
  if((fondu||k==='relief')&&k!=='collants'&&k!=='jambieres'&&k!=='veste'&&k!=='col'&&k!=='taille'&&k!=='gants'&&(k!=='bas'||!F.jupe&&alea()<.5)){q.b=k==='voile'?p.fond:q.a===p.second?p.fond:p.second;q.degrade=f.ample&&sens==='moities'?'bas':sens;if(q.b===q.a)delete q.b}
  if(k===vedette&&!(leger&&f.ample)&&(o.seule!==k||alea()<.6)){q.motif=motif;q.c=surFond(p.accent,p.encre,q.a,q.b);if(q.b&&Math.min(ecartTeintes(q.c,q.a),ecartTeintes(q.c,q.b))<1.8){delete q.b;delete q.degrade;q.c=surFond(p.accent,p.encre,q.a)}q.echelle=entre(.35,.75)}
  else if(alea()<.18&&k!=='voile'&&aMotif(k)&&k!=='collants'){q.galon=true;q.c=surFond(p.accent,p.encre,q.a,q.b)}
  else if(q.matiere==='resille')q.c=surFond(p.accent,p.encre,q.a);
  if(k==='haut'&&['v','coeur','bateau','bretelles'].includes(f.id)&&alea()<.55)q.illusion=true;
  if(f.tissu||f.jupe)q.ampleur=ample?entre(.5,.8):entre(.35,.65);if(k==='jupe')q.longueur=entre(.3,.7);if(k==='taille'&&f.id!=='corselet')q.ampleur=entre(.3,.6);
  if(f.cote)q.cote=pris(['gauche','droite']);else if((k==='manches'&&!F.voile||k==='gants')&&alea()<(G.cote||.08))q.cote=pris(['gauche','droite']);
  pieces[k]=q;
 }
 // 3. Les strass : sur une pièce, ou sur presque toutes.
 if(eclat!=='aucun'){
  const l=['veste','haut','jupe','manches','bas','voile','gants'].filter(k=>pieces[k]&&!impose(k)&&!(k==='bas'&&F.jupe)),n=eclat==='peu'?1:3;
  l.slice(0,n).forEach((k,i)=>{const tissu=F[k].ample;pieces[k].strass={motif:i===0&&(k==='haut'||k==='veste')&&!tissu?pris(['semis','pluie','montee','bord','lignes','eclat','arabesques']):k==='haut'||k==='veste'||k==='manches'||k==='gants'?'pluie':'montee',couleur:p.pierre,densite:eclat==='peu'?entre(.25,.5):entre(.5,.85)}});
 }
 return {ambiance,pieces:lireTenue({pieces}).pieces};
}
// Plusieurs propositions qui ne se ressemblent pas : deux d'entre elles n'ont pas les mêmes formes.
function proposerTenues(n,o={},alea=Math.random){
 const vues=new Set(),r=[];
 for(let i=0;i<n;i++){let t,cle;for(let essai=0;essai<8;essai++){t=genererTenue(o,alea);cle=['haut','manches','bas','jupe'].map(k=>t.pieces[k]?.forme).join();if(!vues.has(cle))break}vues.add(cle);r.push(t)}
 return r;
}
