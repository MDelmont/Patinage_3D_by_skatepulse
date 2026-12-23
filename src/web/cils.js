// Formes de cils : une ligne par forme. t : place le long de la paupière, du coin intérieur (0) au coin extérieur (1). h : hasard du cil.
// long, bas : longueur des cils du haut et du bas (1 = d'origine). courbe : plus relevés. ecart : en éventail.
// double : deux fois plus de cils. epais : largeur. touffes : pointes réunies. garde : cils montrés.
const FORMES_CILS=[
 {id:'',name:'Naturels'},
 {id:'courts',name:'Courts',long:.55,bas:.55},
 {id:'longs',name:'Longs',long:1.55,bas:1.25},
 {id:'releves',name:'Recourbés',long:1.2,courbe:1.3},
 {id:'droits',name:'Droits',long:1.1,courbe:-.9},
 {id:'poupee',name:'De poupée',long:t=>1+.85*Math.exp(-(((t-.5)/.24)**2)),courbe:.9,double:1,bas:1.3},
 {id:'chat',name:'De chat',long:t=>.65+1.35*t*t,courbe:.5,ecart:.5},
 {id:'ecureuil',name:'Longs aux deux tiers',long:t=>.8+.95*Math.exp(-(((t-.7)/.17)**2)),courbe:.7},
 {id:'eventail',name:'En éventail',long:1.35,ecart:1.1,courbe:.6},
 {id:'fournis',name:'Fournis',long:1.1,double:1,epais:1.15,bas:1.1},
 {id:'volume',name:'Grand volume',long:1.5,courbe:.8,double:1,epais:1.45,bas:1.2},
 {id:'fins',name:'Clairsemés',long:.85,epais:.8,garde:(t,h)=>h<.45},
 {id:'touffes',name:'En étoile',long:1.35,courbe:.5,touffes:9,double:1,bas:1.2},
 {id:'irreguliers',name:'Irréguliers',long:(t,h)=>h>.72?1.75:.8,courbe:.5},
 {id:'bas',name:'Bas marqués',bas:2.1,long:1.05,double:1},
 {id:'sans-bas',name:'Sans cils du bas',long:1.15,garde:(t,h,haut)=>haut},
 {id:'scene',name:'De spectacle',long:t=>1.35+.6*t,courbe:.9,ecart:.35,double:1,epais:1.5,bas:1.4}
];
