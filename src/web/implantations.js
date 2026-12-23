// Implantations des cheveux, de la moustache et de la barbe.
// Elles choisissent quels poils montrer : toutes marchent avec toutes les coiffures.
// Repère : tête de départ, en millimètres, visage vers -Y, Z vers le haut.
const borne01=(a,b,t)=>{const f=Math.max(0,Math.min(1,(t-a)/(b-a)));return f*f*(3-2*f)};
const suite=(t,x)=>{let i=1;while(i<t.length-1&&t[i][0]<x)i++;const [a,b]=[t[i-1],t[i]];return a[1]+(b[1]-a[1])*Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0])))};
// recul : de combien la lisière recule, selon l'angle autour de la tête (0 devant, 90 au-dessus de l'oreille).
// garde : part de cheveux gardés à un endroit du crâne.
const sommet=(x,y,z)=>Math.hypot(x,(y-48)*.85,(z-172)*.8);
const IMPLANTATIONS=[
 {id:'naturelle',name:'Naturelle',recul:[[0,0],[180,0]]},
 {id:'droite',name:'Droite',recul:[[0,-1],[20,-2],[30,-4],[40,-6],[50,-7],[60,-3],[70,0],[180,0]]},
 {id:'arrondie',name:'Arrondie',recul:[[0,9],[12,7.5],[25,2],[36,-4],[50,-6],[62,-2],[72,0],[180,0]]},
 {id:'pointe',name:'En pointe',recul:[[0,-7],[3,-5],[8,3],[14,8],[22,9],[32,5],[44,1],[60,0],[180,0]]},
 {id:'coeur',name:'En cœur',recul:[[0,-6],[5,-1],[12,9],[22,15],[32,12],[44,3],[60,0],[180,0]]},
 {id:'haute',name:'Front haut',recul:[[0,17],[30,17],[42,13],[55,5],[68,0],[180,0]]},
 {id:'tempes',name:'Tempes dégarnies',recul:[[0,1],[9,2],[15,7],[24,19],[34,26],[44,20],[56,8],[68,0],[180,0]]},
 {id:'avant',name:'Front dégarni',recul:[[0,30],[14,33],[26,40],[38,40],[48,25],[60,8],[70,0],[180,0]],garde:(x,y,z)=>.45+.55*borne01(-45,10,y)},
 {id:'sommet',vue:'haut',name:'Sommet clairsemé',recul:[[0,3],[16,8],[26,14],[38,12],[52,3],[66,0],[180,0]],garde:(x,y,z)=>.06+.94*borne01(26,62,sommet(x,y,z))},
 {id:'couronne',vue:'haut',name:'Couronne',recul:[[0,60],[40,60],[56,24],[68,3],[78,0],[180,0]],garde:(x,y,z)=>1-borne01(118,142,z-.10*(y-40))},
 {id:'chauve',name:'Chauve',recul:[[0,0],[180,0]],garde:()=>0}
];
// Moustaches et barbes : distance au bord de la forme, positive à l'intérieur. flou : bord plus net pour les formes étroites. a = écart au milieu, q = zone du poil.
const COIN=17,levreHaut=a=>suite([[0,26.2],[5,27.3],[10,25.8],[16,22.6],[23,17.5],[30,14]],a);
const boite=(v,a,b)=>Math.min(v-a,b-v);
const MOUSTACHES=[
 {id:'',name:'Aucune'},
 {id:'naturelle',name:'Naturelle',forme:(a,y,z,q)=>q===0?Math.min(9,42.5-.36*a-z):-9},
 {id:'fine',name:'Fine',flou:.22,forme:(a,y,z)=>Math.min(boite(z-levreHaut(a),.6,4.4),25-a)},
 {id:'brosse',name:'Brosse',forme:(a,y,z,q)=>q===0?Math.min(21-a,z-levreHaut(a)+2):-9},
 {id:'chevron',name:'Chevron',forme:(a,y,z,q)=>q===0?Math.min(29-a,42-.55*a-z,z-14):-9},
 {id:'guidon',name:'Guidon',piece:'guidon',forme:(a,y,z,q)=>q===0?Math.min(17-a,z-levreHaut(a)+1):-9},
 {id:'tombante',name:'Tombante',forme:(a,y,z,q)=>y>-60?-9:q===0?Math.min(33-a,42.5-.36*a-z):Math.min(boite(a,22.5,33),COIN+4-z,z+27)}
];
const machoireZ=y=>suite([[-100,-21],[-60,-13],[-20,6],[10,16]],y);
const zonesBarbe=(...l)=>(a,y,z,q)=>l.includes(q)?9:-9;
const BARBES=[
 {id:'',name:'Aucune'},
 {id:'mouche',name:'Mouche',flou:.5,forme:(a,y,z)=>y>-70?-9:Math.min(7.5-.22*(7-z)-a,boite(z,-11,9))},
 {id:'bouc-etroit',name:'Bouc étroit',forme:(a,y,z,q)=>q!==1?-9:14.5-a},
 {id:'bouc',name:'Bouc',forme:zonesBarbe(1)},
 {id:'pointe',name:'En pointe',flou:.5,forme:(a,y,z,q)=>q===1||q===4&&z>-40?Math.min(18+.62*(z+8)-a,y<-60?9:-9):-9},
 {id:'ancre',name:'Ancre',flou:.6,forme:(a,y,z)=>y>-52||z>9?-9:Math.max(Math.min(5.5-a,9-z),Math.min(36-a,boite(z,-34,-10.5-.10*(a-20))))},
 {id:'collier-fin',name:'Collier fin',flou:.6,forme:(a,y,z,q)=>q===4||q===0?-9:q===3?Math.min(6.5-Math.abs(y+17),9):Math.min(y<-72?-8-z:9,machoireZ(y)+(y<-72?14:8.5)-z)},
 {id:'collier',name:'Collier',forme:zonesBarbe(1,2,3)},
 {id:'favoris',name:'Favoris',forme:(a,y,z,q)=>q===3?9:q===2?Math.min(9,y+50):-9},
 {id:'favoris-larges',name:'Favoris larges',forme:(a,y,z,q)=>q===3?9:q===2||q===4&&z>-24?Math.min(9,y+66+.4*Math.max(0,z)):-9},
 {id:'joues-nettes',name:'Joues et cou',forme:zonesBarbe(1,2,3,4)},
 {id:'pleine',name:'Complète',forme:(a,y,z,q)=>q===0?Math.min(9,44-.36*a-z):9}
];
const ZONES_BARBE=[['menton','Menton',1],['joues','Joues',2],['pattes','Pattes',3],['cou','Cou',4]];
// Bruit propre à chaque poil : le même à chaque affichage.
const tirage=(i,k)=>{const v=Math.sin(i*12.9898+k*78.233)*43758.5453;return v-Math.floor(v)};
const angleTete=(x,y)=>Math.atan2(Math.abs(x),-(y-2))*57.29578;
