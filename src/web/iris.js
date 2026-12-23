// Iris : jusqu'à trois couleurs par œil. La couleur principale reste couleurs.iris ; le reste est ici.
// Le dessin de chaque motif est dans le shader de l'œil (visage.js), dans le même ordre.
const MOTIFS_IRIS=[
 {id:'uni',name:'Uni'},{id:'degrade',name:'Dégradé'},{id:'couronne',name:'Couronne'},
 {id:'rayons',name:'Rayons'},{id:'taches',name:'Taches'},{id:'secteur',name:'Secteur'}
];
// Mélanges prêts à l'emploi : couleur principale, autour de la pupille, bord.
const MELANGES_IRIS=[
 {id:'noisette',name:'Noisette',couleur:'#6f7d3a',motif:'couronne',centre:'#7a4a22',bord:'#33391f',etendue:.40},
 {id:'vert-dore',name:'Vert doré',couleur:'#4a7f4c',motif:'couronne',centre:'#a8742c',bord:'#1f4a3a',etendue:.30},
 {id:'bleu-gris',name:'Bleu gris',couleur:'#6f93ab',motif:'degrade',centre:'#a9b7bf',bord:'#2b4a66',etendue:.45},
 {id:'bleu-soleil',name:'Bleu soleil',couleur:'#4a7fb0',motif:'couronne',centre:'#a8803c',bord:'#1c3563',etendue:.22},
 {id:'ambre',name:'Ambre',couleur:'#94591c',motif:'degrade',centre:'#b98232',bord:'#5a2f12',etendue:.50},
 {id:'miel',name:'Miel',couleur:'#8a5424',motif:'rayons',centre:'#b07c38',bord:'#3f2412',etendue:.55},
 {id:'orage',name:'Gris orage',couleur:'#75828c',motif:'rayons',centre:'#c3ccd1',bord:'#26323d',etendue:.50},
 {id:'lagon',name:'Lagon',couleur:'#3d9aa0',motif:'degrade',centre:'#9fd0b0',bord:'#17505f',etendue:.45},
 {id:'mousse',name:'Mousse',couleur:'#5f7a3c',motif:'taches',centre:'#7a4a22',bord:'#2f3d1f',etendue:.45},
 {id:'secteur',name:'Bleu et brun',couleur:'#4f86a8',motif:'secteur',centre:'#6b3d1e',bord:'#24425c',etendue:.45}
];
const DEPART_IRIS={motif:'uni',etendue:.5,taille:.5};
// Garde seulement ce qui est connu, et rien de ce qui vaut la valeur de départ.
function lireIris(o,avecCouleur){
 if(!o||typeof o!=='object'||Array.isArray(o))return null;
 const r={},hexa=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
 if(avecCouleur&&hexa(o.couleur))r.couleur=o.couleur.toLowerCase();
 if(MOTIFS_IRIS.some((m,i)=>i&&m.id===o.motif))r.motif=o.motif;
 for(const k of ['centre','bord'])if(hexa(o[k]))r[k]=o[k].toLowerCase();
 for(const k of ['etendue','taille'])if(Number.isFinite(o[k])){const v=Math.max(0,Math.min(1,Math.round(100*o[k])/100));if(v!==DEPART_IRIS[k])r[k]=v}
 return Object.keys(r).length||avecCouleur?r:null;
}
// Sans choix précis, la deuxième couleur est une version claire et dorée de la première.
const centreIris=c=>c.map((v,i)=>Math.min(1,v*[1.5,1.25,.75][i]+[.07,.036,.006][i]));
