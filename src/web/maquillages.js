// Maquillage : les formes, les matières et les maquillages prêts. Une ligne par forme, une fiche par maquillage.
// Tout est tracé sur le visage de repos, vu de face, en millimètres : x vers l'extérieur du visage, z vers le haut.
// Un tracé suit donc n'importe quel visage. Il est écrit pour un côté, l'autre est son reflet.
const {PARTIES,LOOKS,partieDe,extraire,estVide,placeDe,remplacerPartie,OUTILS,SENS_FARD,LIMITES,centreFard,aReflet,tournerTeintes,MATIERES,ZONES_FARD,REGLAGES_FARD,FORMES_FARD,formeFard,rayonMotif,nouveauCalque,lireCalque,lireMaquillage,MAQUILLAGES,RARETES,COTES,CALQUES_MAX,POINTS_MAX,PAUPIERE_HAUT,PAUPIERE_BAS}=(()=>{
const PAUPIERE_HAUT=[[17,83.2],[19.5,84.8],[21.9,86.6],[24.1,88],[26.4,89],[29.8,89.6],[32.9,89.3],[35.2,88.7],[37.6,87.7],[39.7,86.3],[41,85.2],[42.6,83.9]];
const PAUPIERE_BAS=[[17,82.6],[19.5,82.1],[21.9,81.7],[25.4,80.7],[28.8,80.2],[32.1,80.2],[35.7,80.4],[39.2,81.2],[40.9,81.9],[42.6,83.4]];
const SOURCIL=[[12.5,105],[20,107.5],[28,109],[37,110.6],[46,111],[54,109.4],[60.5,106.6]];
const surCourbe=(l,t)=>{const u=Math.max(0,Math.min(1,t))*(l.length-1),i=Math.min(l.length-2,Math.floor(u)),f=u-i,k=j=>.5*(2*l[i][j]+(l[i+1][j]-l[Math.max(0,i-1)][j])*f+(2*l[Math.max(0,i-1)][j]-5*l[i][j]+4*l[i+1][j]-l[Math.min(l.length-1,i+2)][j])*f*f+(3*l[i][j]-l[Math.max(0,i-1)][j]-3*l[i+1][j]+l[Math.min(l.length-1,i+2)][j])*f*f*f);return [k(0),k(1)]};
const cran=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const hautOeil=(d=0,a=0,b=1)=>cran(28,t=>{const [x,z]=surCourbe(PAUPIERE_HAUT,a+(b-a)*t);return [x,z+(typeof d==='function'?d(t):d)]});
const basOeil=(d=0,a=0,b=1)=>cran(28,t=>{const [x,z]=surCourbe(PAUPIERE_BAS,a+(b-a)*t);return [x,z-(typeof d==='function'?d(t):d)]});
const bosse=(t,m=.5)=>Math.sin(Math.PI*t**(Math.log(.5)/Math.log(m)));
function polygone(c,l){c.beginPath();l.forEach(([x,z],i)=>i?c.lineTo(x,z):c.moveTo(x,z));c.closePath();c.fill()}
function ellipse(c,x,z,a,b,angle=0){c.beginPath();c.ellipse(x,z,a,b,angle,0,7);c.fill()}
// Trait d'épaisseur variable : e(t) est la largeur totale en mm.
function ruban(c,l,e){
 const g=[],d=[];l.forEach(([x,z],i)=>{const a=l[Math.max(0,i-1)],b=l[Math.min(l.length-1,i+1)],n=Math.hypot(b[0]-a[0],b[1]-a[1])||1,w=(typeof e==='function'?e(i/(l.length-1)):e)/2,p=(a[1]-b[1])/n*w,q=(b[0]-a[0])/n*w;g.push([x+p,z+q]);d.unshift([x-p,z-q])});
 polygone(c,[...g,...d]);
}
// Aile d'un trait d'œil : part du coin externe et monte vers la tempe.
const aile=(long,angle,z0=0)=>{const a=(28+45*angle)/57.3;return cran(10,t=>[42.6+long*t*Math.cos(a),83.9+z0+long*(t*Math.sin(a)+.10*t*t)])};
const hasardFixe=n=>{let g=11+n;return ()=>(g=g*48271%2147483647)/2147483647};
function branches(c,n,r,r2){polygone(c,cran(2*n-1,t=>{const i=Math.round(t*(2*n-1)),a=Math.PI*(.5+i/n),q=i%2?r2:r;return [q*Math.cos(a),q*Math.sin(a)]}))}
const trait=(c,l,e)=>{c.lineWidth=e;c.lineCap=c.lineJoin='round';c.beginPath();l.forEach(([x,z],i)=>i?c.lineTo(x,z):c.moveTo(x,z));c.stroke()};
// Trait à main levée : arrondi en passant par le milieu de chaque segment.
const traitDoux=(c,l,e)=>{if(l.length<3)return trait(c,l,e);c.lineWidth=e;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(...l[0]);for(let i=1;i<l.length-1;i++)c.quadraticCurveTo(...l[i],...(i<l.length-2?[(l[i][0]+l[i+1][0])/2,(l[i][1]+l[i+1][1])/2]:l[i+1]));c.stroke()};
// Ligne au-dessus des cils, à la hauteur h, plus basse vers les coins.
const pli=(h,a=0,b=1)=>hautOeil(t=>h*(.55+.45*bosse(t,.55)),a,b);
function coeur(c){c.beginPath();c.moveTo(0,-.95);c.bezierCurveTo(-1.5,.1,-.85,1.15,0,.45);c.bezierCurveTo(.85,1.15,1.5,.1,0,-.95);c.fill()}
function strass(c,x,z,r){ellipse(c,x,z,r,r)}
// Facettes d'un strass : claires et sombres, posées sur sa couleur.
function facettes(c,x,z,r,petit){
 if(petit){c.fillStyle='#00000040';ellipse(c,x+.2*r,z-.25*r,.62*r,.5*r);c.fillStyle='#ffffffd0';ellipse(c,x-.25*r,z+.25*r,.42*r,.36*r);return}
 for(let i=0;i<8;i++){const a=i*Math.PI/4+.2,b=a+Math.PI/4;c.fillStyle=['#ffffffb0','#00000048','#ffffff50','#00000020','#ffffff88','#00000058','#ffffff38','#0000002c'][i];polygone(c,[[x+.5*r*Math.cos(a),z+.5*r*Math.sin(a)],[x+r*Math.cos(a),z+r*Math.sin(a)],[x+r*Math.cos(b),z+r*Math.sin(b)],[x+.5*r*Math.cos(b),z+.5*r*Math.sin(b)]])}
 c.fillStyle='#ffffffa0';ellipse(c,x-.18*r,z+.18*r,.26*r,.2*r);
}
const rangStrass=q=>{const n=Math.round(3+13*q.nombre);return cran(n-1,t=>{const [x,z]=surCourbe(PAUPIERE_BAS,.12+.98*t);return [x+(t>.9?14*(t-.9):0),z-3.2-3.6*bosse(t,.45),(.45+1.1*q.taille)*(.7+.5*bosse(t,.6))]})};

// Matières : brillance, métal, paillettes.
const MATIERES=[
 {id:'mat',nom:'Mat',effet:[0,0,0]},{id:'satine',nom:'Satiné',effet:[.42,.10,0]},{id:'brillant',nom:'Brillant',effet:[1,0,0]},
 {id:'metal',nom:'Métallique',effet:[.55,1,0]},{id:'paillettes',nom:'Pailleté',effet:[.30,.25,1]}
];
// Parties du visage, du dessous au dessus. Chaque calque appartient à une partie : celle de sa forme, sauf s'il en porte une autre.
const PARTIES=[['teint','Teint'],['joues','Joues'],['yeux','Paupières'],['traits','Traits d’œil'],['cils','Cils'],['sourcils','Sourcils'],['levres','Lèvres'],['motifs','Motifs']];
const ZONES_FARD=[['yeux','Paupières'],['traits','Traits d’œil'],['cils','Cils'],['sourcils','Sourcils'],['joues','Joues'],['teint','Teint'],['levres','Lèvres'],['motifs','Motifs'],['libre','Dessin']];
// Réglages possibles d'un calque, de 0 à 1 (angle : de -1 à 1). Chaque forme annonce les siens avec leur départ.
const REGLAGES_FARD={taille:'Taille',epaisseur:'Épaisseur',longueur:'Longueur',hauteur:'Hauteur',angle:'Inclinaison',nombre:'Nombre',flou:'Fondu'};
const mm=(q,a,b)=>a+(b-a)*q;
const FORMES_FARD=[
 // Paupières
 {id:'fard',nom:'Paupière',zone:'yeux',r:{taille:.45,flou:.45},trace:(c,q)=>polygone(c,[...hautOeil(-.6),...hautOeil(t=>mm(q.taille,3,17)*(.55+.48*bosse(t,.6))).reverse()])},
 {id:'creux',nom:'Creux',zone:'yeux',r:{epaisseur:.35,hauteur:.5,flou:.5},trace:(c,q)=>ruban(c,hautOeil(t=>mm(q.hauteur,4,13)*(.62+.4*bosse(t,.55)),.12,1),t=>mm(q.epaisseur,1.5,10)*(.35+.65*bosse(t,.65)))},
 {id:'fume',nom:'Fumé',zone:'yeux',r:{taille:.45,flou:.55},trace:(c,q)=>polygone(c,[...hautOeil(t=>mm(q.taille,3,15)*(.5+.6*bosse(t,.62))),...basOeil(t=>mm(q.taille,1.5,7)*(.4+.6*bosse(t,.65))).reverse()])},
 {id:'coin-externe',nom:'Coin externe',zone:'yeux',r:{taille:.45,flou:.45},trace:(c,q)=>{const k=mm(q.taille,.5,1.5);polygone(c,[surCourbe(PAUPIERE_HAUT,.62),[33,89.6+7*k],[42,89+6*k],[43+7*k,87+4.2*k],[43.5,82.6],[39.5,83.6]])}},
 {id:'coin-interne',nom:'Coin interne',zone:'yeux',r:{taille:.35,flou:.35},trace:(c,q)=>{const k=mm(q.taille,1.2,6);ellipse(c,17.6,83.4,k,k*.9)}},
 {id:'centre',nom:'Centre lumineux',zone:'yeux',r:{taille:.4,flou:.45},trace:(c,q)=>ellipse(c,30,92.4,mm(q.taille,2.5,10),mm(q.taille,1.8,5.5))},
 {id:'etire',nom:'Étiré vers la tempe',zone:'yeux',r:{longueur:.5,taille:.45,angle:0,flou:.4},trace:(c,q)=>{const a=aile(mm(q.longueur,6,30),q.angle);polygone(c,[...hautOeil(-.4),...a,...hautOeil(t=>mm(q.taille,3,15)*(.35+.75*t)).reverse()])}},
 {id:'sous-oeil',nom:'Sous l’œil',zone:'yeux',r:{epaisseur:.3,flou:.4},trace:(c,q)=>{const e=mm(q.epaisseur,1,10);ruban(c,basOeil(e/2+.2,.08,1),t=>e*(.45+.55*bosse(t,.6)))}},
 {id:'arcade',nom:'Sous le sourcil',zone:'yeux',r:{epaisseur:.35,flou:.45},trace:(c,q)=>ruban(c,cran(20,t=>{const [x,z]=surCourbe(SOURCIL,.3+.62*t);return [x,z-9]}),t=>mm(q.epaisseur,1.5,8)*bosse(.06+.88*t,.5))},
 {id:'bandeau',nom:'Bandeau',zone:'yeux',r:{epaisseur:.45,hauteur:.5,flou:.12},trace:(c,q)=>{const e=mm(q.epaisseur,3,26),z=mm(q.hauteur,72,100);polygone(c,[[-1,z-e/2],[92,z-e/2],[92,z+e/2],[-1,z+e/2]])}},
 {id:'nette',nom:'Paupière nette',zone:'yeux',r:{taille:.4,flou:0},trace:(c,q)=>polygone(c,[...hautOeil(-.5),...pli(mm(q.taille,3,14)).reverse()])},
 {id:'moitie-interne',nom:'Moitié intérieure',zone:'yeux',r:{taille:.45,flou:.4},trace:(c,q)=>polygone(c,[...hautOeil(-.5,0,.5),...pli(mm(q.taille,3,16),0,.5).reverse()])},
 {id:'moitie-externe',nom:'Moitié extérieure',zone:'yeux',r:{taille:.45,flou:.4},trace:(c,q)=>polygone(c,[...hautOeil(-.5,.5,1),...pli(mm(q.taille,4,18),.5,1).reverse()])},
 {id:'milieu',nom:'Bande au centre',zone:'yeux',r:{taille:.45,epaisseur:.4,flou:.3},trace:(c,q)=>{const e=mm(q.epaisseur,.08,.3);polygone(c,[...hautOeil(-.5,.5-e,.5+e),...pli(mm(q.taille,4,17),.5-e,.5+e).reverse()])}},
 {id:'halo',nom:'Deux coins',zone:'yeux',r:{taille:.45,flou:.42},trace:(c,q)=>{const h=mm(q.taille,3,16);polygone(c,[...hautOeil(-.5,0,.33),...pli(h,0,.33).reverse()]);polygone(c,[...hautOeil(-.5,.67,1),...pli(h*1.15,.67,1).reverse()])}},
 {id:'au-sourcil',nom:'Jusqu’au sourcil',zone:'yeux',r:{taille:.6,flou:.35},trace:(c,q)=>polygone(c,[...hautOeil(-.5),...cran(20,t=>{const [x,z]=surCourbe(SOURCIL,t),[u,v]=surCourbe(PAUPIERE_HAUT,t),k=mm(q.taille,.35,.92);return [u+(x-u)*k,v+(z-2-v)*k]}).reverse()])},
 {id:'arcs',nom:'Arcs',zone:'yeux',r:{nombre:.35,epaisseur:.3,flou:0},trace:(c,q)=>{const n=Math.round(mm(q.nombre,2,6)),e=mm(q.epaisseur,.4,2.4);for(let i=0;i<n;i++)ruban(c,pli(3.5+i*(e+1.1),.04,1.0),t=>e*bosse(.05+.9*t,.55))}},
 {id:'rayons',nom:'Rayons',zone:'yeux',r:{nombre:.5,longueur:.45,epaisseur:.3,flou:0},trace:(c,q)=>{const n=Math.round(mm(q.nombre,5,17)),l=mm(q.longueur,4,17);for(let i=0;i<n;i++){const t=i/(n-1),[x,z]=surCourbe(PAUPIERE_HAUT,.06+.92*t),a=2.3-2.0*t;ruban(c,cran(5,k=>[x+(2.5+l*k)*Math.cos(a),z+(2.5+l*k)*Math.sin(a)]),k=>mm(q.epaisseur,.4,2.4)*(1-.9*k))}}},
 {id:'flammes',nom:'Flammes',zone:'yeux',r:{taille:.45,longueur:.5,flou:.08},trace:(c,q)=>{const h=mm(q.taille,4,13),l=mm(q.longueur,8,26);polygone(c,[...hautOeil(-.5),[43+l*.55,87.5],[43+l*.42,90],[43+l,97+h*.35],[43+l*.38,95+h*.2],[41+l*.62,104+h*.5],[40+l*.12,97.5+h*.3],[42,107+h*.35],[34.5,96+h*.5],[31,103+h*.35],[27,93+h*.45],[20,87+h*.2]])}},
 {id:'aile-papillon',nom:'Aile de papillon',zone:'yeux',r:{taille:.5,flou:.05},trace:(c,q)=>{const k=mm(q.taille,.65,1.3),p=(x,z)=>[40+(x-40)*k,86+(z-86)*k];c.beginPath();c.moveTo(18,84);for(const [x,z] of hautOeil(-.5))c.lineTo(x,z);for(const [a,b,d] of [[p(60,84),p(66,92),p(62,97)],[p(72,102),p(66,111),p(57,107)],[p(53,115),p(42,114),p(40,106)],[p(33,110),p(25,103),p(19,85)]])c.bezierCurveTo(...a,...b,...d);c.fill()}},
 {id:'vagues',nom:'Bord en vagues',zone:'yeux',r:{taille:.45,nombre:.4,flou:0},trace:(c,q)=>{const h=mm(q.taille,4,14),n=Math.round(mm(q.nombre,3,9));polygone(c,[...hautOeil(-.5),...cran(60,t=>{const [x,z]=surCourbe(PAUPIERE_HAUT,t);return [x,z+h*(.55+.45*bosse(t,.55))+1.3*Math.abs(Math.sin(Math.PI*n*t))]}).reverse()])}},
 {id:'larme-oeil',nom:'Goutte étirée',zone:'yeux',r:{longueur:.45,taille:.4,flou:.2},trace:(c,q)=>{const h=mm(q.taille,5,13),l=mm(q.longueur,6,26);c.beginPath();c.moveTo(43+l,86+l*.38);c.bezierCurveTo(40,88+h*1.5,22,86+h*1.4,16.5,83);c.bezierCurveTo(22,83-h*.7,40,82-h*.7,43+l,86+l*.38);c.fill()}},
 {id:'losange-oeil',nom:'Losange',zone:'yeux',r:{taille:.45,flou:0},trace:(c,q)=>{const k=mm(q.taille,.6,1.35);polygone(c,[[30,85+31*k],[30+17*k,85],[30,85-34*k],[30-17*k,85]])}},
 {id:'etoile-oeil',nom:'Étoile autour',zone:'yeux',r:{taille:.45,flou:0},trace:(c,q)=>{const r=mm(q.taille,17,36);c.save();c.translate(30,85);branches(c,5,r,r*.46);c.restore()}},
 {id:'rond-oeil',nom:'Rond autour',zone:'yeux',r:{taille:.35,flou:.3},trace:(c,q)=>ellipse(c,30.5,85.5,mm(q.taille,15,30),mm(q.taille,13,28))},
 {id:'diagonale',nom:'Diagonale',zone:'yeux',r:{epaisseur:.4,angle:0,flou:.12},trace:(c,q)=>{const e=mm(q.epaisseur,3,20),a=(25+35*q.angle)/57.3,d=[Math.cos(a),Math.sin(a)];polygone(c,[[-24,-e/2],[46,-e/2+e*.25],[46,e/2],[-24,e/2-e*.3]].map(([u,v])=>[30+u*d[0]-v*d[1],85+u*d[1]+v*d[0]]))}},
 {id:'points-pli',nom:'Points sur le pli',zone:'yeux',r:{nombre:.4,taille:.3,hauteur:.4,flou:0},trace:(c,q)=>{const n=Math.round(mm(q.nombre,4,15));for(let i=0;i<n;i++){const t=.05+.93*i/(n-1),[x,z]=surCourbe(PAUPIERE_HAUT,t),r=mm(q.taille,.4,1.7)*(.6+.55*bosse(t,.6));ellipse(c,x,z+mm(q.hauteur,4,14)*(.55+.45*bosse(t,.55)),r,r)}}},
 {id:'voile',nom:'Voile sous l’œil',zone:'yeux',r:{taille:.45,flou:.5},trace:(c,q)=>polygone(c,[...basOeil(.2),...basOeil(t=>mm(q.taille,6,26)*(.35+.75*bosse(t,.6))).reverse()])},
 {id:'coin-bas',nom:'Coin du bas',zone:'yeux',r:{taille:.45,flou:.35},trace:(c,q)=>{const k=mm(q.taille,.5,1.7);polygone(c,[...basOeil(.1,.5,1),[43+9*k,86+4*k],[41,81-5*k],[33,79-3*k]])}},
 {id:'plumes-oeil',nom:'Plumes',zone:'yeux',r:{nombre:.45,longueur:.5,flou:0},trace:(c,q)=>{const n=Math.round(mm(q.nombre,4,11)),l=mm(q.longueur,8,26);for(let i=0;i<n;i++){const t=i/(n-1),[x,z]=surCourbe(PAUPIERE_HAUT,.45+.55*t),a=1.75-1.5*t;ruban(c,cran(10,k=>[x+(1.5+l*k*(.7+.4*t))*Math.cos(a-.35*k),z+(1.5+l*k*(.7+.4*t))*Math.sin(a-.35*k)]),k=>3.2*bosse(.05+.93*k,.62))}}},
 {id:'cote-nez',nom:'Coin vers le nez',zone:'yeux',r:{taille:.45,flou:.45},trace:(c,q)=>{const k=mm(q.taille,.6,1.4);polygone(c,[[19,85],[24,90],[22,90+11*k],[14,90+13*k],[10,88+6*k],[11.5,82]])}},
 // Traits d'œil
 {id:'liner',nom:'Eye-liner',zone:'traits',r:{epaisseur:.3,longueur:.35,angle:0,flou:0},trace:(c,q)=>{const e=mm(q.epaisseur,.5,5),l=mm(q.longueur,0,20),a=l>.4?aile(l,q.angle).slice(1):[];polygone(c,[...hautOeil(-.5),...a,...hautOeil(t=>.15+e*(.12+.88*t**1.3)).reverse()])}},
 {id:'liner-fin',nom:'Trait fin',zone:'traits',r:{epaisseur:.4,flou:0},trace:(c,q)=>ruban(c,hautOeil(.3,.04,1),t=>mm(q.epaisseur,.35,3)*(.35+.65*bosse(.08+.86*t,.6)))},
 {id:'liner-bas',nom:'Trait du bas',zone:'traits',r:{epaisseur:.25,flou:.08},trace:(c,q)=>ruban(c,basOeil(.35,.12,1),t=>mm(q.epaisseur,.35,3.5)*(.3+.7*t))},
 {id:'kohl',nom:'Tour complet',zone:'traits',r:{epaisseur:.25,flou:.1},trace:(c,q)=>{const e=mm(q.epaisseur,.6,4.5);ruban(c,hautOeil(.2),t=>e*(.5+.5*t));ruban(c,basOeil(.2),t=>e*(.4+.4*t))}},
 {id:'double-aile',nom:'Double aile',zone:'traits',r:{epaisseur:.25,longueur:.45,angle:0,flou:0},trace:(c,q)=>{const e=mm(q.epaisseur,.5,4),l=mm(q.longueur,3,20);polygone(c,[...hautOeil(-.5),...aile(l,q.angle).slice(1),...hautOeil(t=>.15+e*(.12+.88*t)).reverse()]);ruban(c,[...basOeil(.5,.45,1),...aile(l*.85,q.angle-.5,-2.2).slice(1)],t=>e*.55*(1-.85*t)+.12)}},
 {id:'flottant',nom:'Trait flottant',zone:'traits',r:{epaisseur:.2,hauteur:.5,longueur:.4,flou:0},trace:(c,q)=>{const h=mm(q.hauteur,4,14),l=hautOeil(t=>h*(.55+.45*bosse(t,.55)),.05,1),[x,z]=l[28],f=mm(q.longueur,0,16);ruban(c,[...l,...cran(8,t=>[x+f*(t+.12),z+f*.42*(t+.12)])],t=>mm(q.epaisseur,.4,3.4)*(.25+.75*bosse(.04+.92*t,.55)))}},
 {id:'pointe',nom:'Pointe interne',zone:'traits',r:{epaisseur:.3,longueur:.4,flou:0},trace:(c,q)=>{const e=mm(q.epaisseur,.6,3.5),l=mm(q.longueur,2,11);polygone(c,[[21,86.2],[17.5,84+e*.3],[17-l,82.6-l*.42],[17.5,82.4],[21,82]])}},
 {id:'annees-60',nom:'Années 60',zone:'traits',r:{epaisseur:.45,hauteur:.5,flou:0},trace:(c,q)=>{polygone(c,[...hautOeil(-.5),...aile(9,-.35).slice(1),...hautOeil(t=>mm(q.epaisseur,1,5)*(.3+.7*t)).reverse()]);ruban(c,pli(mm(q.hauteur,6,13),.06,1),t=>1.1*bosse(.05+.9*t,.6)+.15)}},
 {id:'triple-aile',nom:'Triple aile',zone:'traits',r:{longueur:.45,epaisseur:.3,angle:0,flou:0},trace:(c,q)=>{const l=mm(q.longueur,5,20),e=mm(q.epaisseur,.6,2.8);ruban(c,hautOeil(.2,.1,1),t=>e*(.25+.6*t));for(const k of [-1,0,1])ruban(c,aile(l*(1-.16*Math.abs(k)),q.angle+k*.42,k*1.3),t=>e*(1-.93*t))}},
 {id:'aile-ouverte',nom:'Aile ouverte',zone:'traits',r:{longueur:.5,epaisseur:.2,angle:0,flou:0},trace:(c,q)=>{const a=aile(mm(q.longueur,8,24),q.angle),b=a[10],e=mm(q.epaisseur,.4,2);trait(c,[...hautOeil(.2,.5,1),...a.slice(1),surCourbe(PAUPIERE_HAUT,.5).map((v,i)=>v+(i?7:0))],e)}},
 {id:'pointille',nom:'Pointillé',zone:'traits',r:{nombre:.5,taille:.3,flou:0},trace:(c,q)=>{const n=Math.round(mm(q.nombre,5,18));for(let i=0;i<n;i++){const t=.05+.95*i/(n-1),[x,z]=surCourbe(PAUPIERE_BAS,t),r=mm(q.taille,.3,1.2);ellipse(c,x,z-2,r,r)}}},
 {id:'geometrique',nom:'Géométrique',zone:'traits',r:{taille:.45,epaisseur:.25,flou:0},trace:(c,q)=>{const k=mm(q.taille,.6,1.5),e=mm(q.epaisseur,.4,2.4);trait(c,[[24,90],[31,90+7*k],[43+3*k,90+6*k],[43+13*k,84+9*k],[44,84]],e);trait(c,[[44,81],[43+10*k,83.5],[43+13*k,84+9*k]],e)}},
 {id:'fleche',nom:'Flèche',zone:'traits',r:{longueur:.45,epaisseur:.3,flou:0},trace:(c,q)=>{const l=mm(q.longueur,6,20),e=mm(q.epaisseur,.5,2.2);trait(c,[[43.5,84],[43.5+l,84+l*.35]],e);trait(c,[[39.5+l,87+l*.35],[43.5+l,84+l*.35],[40.5+l,80+l*.35]],e)}},
 {id:'larme-trait',nom:'Trait de larme',zone:'traits',r:{longueur:.4,epaisseur:.3,flou:0},trace:(c,q)=>{const l=mm(q.longueur,6,40),e=mm(q.epaisseur,.5,3);ruban(c,cran(10,t=>[30,79.5-l*t]),t=>e*(.25+.6*t));ellipse(c,30,79-l,e*.95,e*1.25)}},
 {id:'epines',nom:'Épines',zone:'traits',r:{nombre:.4,longueur:.35,flou:0},trace:(c,q)=>{ruban(c,basOeil(.4,.08,1),.6);const n=Math.round(mm(q.nombre,3,11)),l=mm(q.longueur,2,11);for(let i=0;i<n;i++){const [x,z]=surCourbe(PAUPIERE_BAS,.12+.84*i/(n-1));polygone(c,[[x-1,z-.4],[x+1,z-.4],[x+.25,z-.4-l*(.6+.4*(i%2))]])}}},
 {id:'boucle',nom:'Aile bouclée',zone:'traits',r:{longueur:.45,epaisseur:.3,flou:0},trace:(c,q)=>{const l=mm(q.longueur,6,18),e=mm(q.epaisseur,.5,2.4),a=aile(l,-.1),[x,z]=a[10],r=2+l*.18;ruban(c,[...hautOeil(.2,.1,1),...a.slice(1)],t=>e*(.3+.7*t));ruban(c,cran(30,t=>{const b=-.9+5.6*t,k=r*(1-.62*t);return [x-r*.62+k*Math.cos(b),z+r*.78+k*Math.sin(b)]}),t=>e*(1-.75*t))}},
 {id:'vague-pli',nom:'Vague sur le pli',zone:'traits',r:{hauteur:.5,epaisseur:.25,nombre:.4,flou:0},trace:(c,q)=>{const h=mm(q.hauteur,5,14),n=mm(q.nombre,2,7);ruban(c,cran(60,t=>{const [x,z]=surCourbe(PAUPIERE_HAUT,.05+.95*t);return [x+3*t,z+h*(.6+.4*bosse(t,.55))+1.2*Math.sin(6.284*n*t)]}),t=>mm(q.epaisseur,.4,2.4)*bosse(.05+.9*t))}},
 // Cils peints sur la peau. Le mascara et les faux cils sont réglés à part.
 {id:'cils-dessines',nom:'Cils dessinés',zone:'cils',r:{longueur:.4,nombre:.35,epaisseur:.2,flou:0},trace:(c,q)=>{const n=Math.round(mm(q.nombre,3,16));for(let i=0;i<n;i++){const t=.3+.68*(n>1?i/(n-1):.5),[x,z]=surCourbe(PAUPIERE_BAS,t),l=mm(q.longueur,1.5,10)*(.6+.5*t),a=-1.75+1.1*t;ruban(c,cran(6,k=>[x+l*k*Math.cos(a+.3*k),z-.3+l*k*Math.sin(a+.3*k)]),k=>mm(q.epaisseur,.4,2)*(1-.85*k))}}},
 {id:'cils-haut',nom:'Cils peints en haut',zone:'cils',r:{longueur:.4,nombre:.45,epaisseur:.25,flou:0},trace:(c,q)=>{const n=Math.round(mm(q.nombre,4,18));for(let i=0;i<n;i++){const t=.08+.92*i/(n-1),[x,z]=surCourbe(PAUPIERE_HAUT,t),l=mm(q.longueur,3,17)*(.55+.6*t),a=1.95-1.45*t;ruban(c,cran(8,k=>[x+(.6+l*k)*Math.cos(a-.35*k),z+(.6+l*k)*Math.sin(a-.35*k)]),k=>mm(q.epaisseur,.4,2.2)*(1-.88*k))}}},
 {id:'cils-perles',nom:'Perles au bout des cils',zone:'cils',matiere:'brillant',r:{longueur:.4,nombre:.35,taille:.35,flou:0},trace:(c,q)=>{const n=Math.round(mm(q.nombre,4,15));for(let i=0;i<n;i++){const t=.1+.9*i/(n-1),[x,z]=surCourbe(PAUPIERE_HAUT,t),l=mm(q.longueur,4,15)*(.6+.5*t),a=1.95-1.5*t,r=mm(q.taille,.4,1.5);trait(c,[[x+.6*Math.cos(a),z+.6],[x+l*Math.cos(a),z+l*Math.sin(a)]],.28);ellipse(c,x+l*Math.cos(a),z+l*Math.sin(a),r,r)}}},
 // Sourcils
 {id:'sourcil',nom:'Dessous teinté',zone:'sourcils',r:{epaisseur:.4,flou:.18},trace:(c,q)=>ruban(c,cran(24,t=>surCourbe(SOURCIL,t)),t=>mm(q.epaisseur,2,9)*(1-.72*t))},
 {id:'sourcil-fin',nom:'Trait fin',zone:'sourcils',r:{epaisseur:.3,hauteur:.5,flou:0},trace:(c,q)=>ruban(c,cran(24,t=>{const [x,z]=surCourbe(SOURCIL,t);return [x,z+mm(q.hauteur,-6,8)+2*bosse(t,.6)]}),t=>mm(q.epaisseur,.5,3)*bosse(.12+.8*t,.4))},
 {id:'sourcil-pointe',nom:'En pointe',zone:'sourcils',r:{epaisseur:.35,longueur:.45,flou:0},trace:(c,q)=>{const l=mm(q.longueur,4,24),e=mm(q.epaisseur,2,7);polygone(c,[[12,104-e/2],[32,109-e*.2],[48+l,113+l*.7],[33,112+e*.6],[12,104+e/2]])}},
 {id:'sourcil-dessus',nom:'Souligné au-dessus',zone:'sourcils',r:{epaisseur:.3,flou:.1},trace:(c,q)=>ruban(c,cran(24,t=>{const [x,z]=surCourbe(SOURCIL,t);return [x,z+5.2-1.6*t]}),t=>mm(q.epaisseur,.6,4)*bosse(.08+.86*t,.5))},
 {id:'sourcil-points',nom:'En points',zone:'sourcils',r:{nombre:.4,taille:.4,hauteur:.85,flou:0},trace:(c,q)=>{const n=Math.round(mm(q.nombre,4,14));for(let i=0;i<n;i++){const t=i/(n-1),[x,z]=surCourbe(SOURCIL,t),r=mm(q.taille,.6,2.2)*(1-.5*t);ellipse(c,x,z+mm(q.hauteur,-8,8)*(1-.3*t),r,r)}}},
 {id:'sourcil-tirets',nom:'En tirets',zone:'sourcils',r:{nombre:.4,epaisseur:.4,flou:0},trace:(c,q)=>{const n=Math.round(mm(q.nombre,3,9));for(let i=0;i<n;i++)ruban(c,cran(4,k=>surCourbe(SOURCIL,(i+.72*k)/n)),mm(q.epaisseur,1,4.5)*(1-.4*i/n))}},
 {id:'sourcil-flammes',nom:'Flammèches',zone:'sourcils',r:{nombre:.4,longueur:.4,flou:0},trace:(c,q)=>{const n=Math.round(mm(q.nombre,4,11)),l=mm(q.longueur,4,17);for(let i=0;i<n;i++){const t=i/(n-1),[x,z]=surCourbe(SOURCIL,t),a=1.75-1.2*t;ruban(c,cran(8,k=>[x+l*k*Math.cos(a-.4*k),z-1+l*k*Math.sin(a-.4*k)]),k=>2.6*(1-.95*k))}}},
 // Joues et teint
 {id:'blush-rond',nom:'Joue ronde',zone:'joues',r:{taille:.45,hauteur:.5,flou:.75},trace:(c,q)=>{const k=mm(q.taille,5,20);ellipse(c,41,mm(q.hauteur,44,66),k,k*.86)}},
 {id:'blush-etire',nom:'Joue étirée',zone:'joues',r:{taille:.45,longueur:.5,flou:.72},trace:(c,q)=>ruban(c,cran(18,t=>[38+mm(q.longueur,14,44)*t,54+mm(q.longueur,6,24)*t]),t=>mm(q.taille,7,24)*(1-.55*t))},
 {id:'soleil',nom:'Coup de soleil',zone:'joues',r:{epaisseur:.4,hauteur:.5,flou:.75},trace:(c,q)=>ruban(c,cran(18,t=>[-2+56*t,mm(q.hauteur,52,70)-6*t*t]),t=>mm(q.epaisseur,6,24)*(.75+.35*bosse(t,.7)))},
 {id:'drape',nom:'Drapé',zone:'joues',r:{taille:.45,flou:.75},trace:(c,q)=>ruban(c,cran(22,t=>[42+32*Math.sin(1.9*t),56+44*t]),t=>mm(q.taille,8,28)*(1-.3*t))},
 {id:'creux-joue',nom:'Creux de joue',zone:'joues',r:{epaisseur:.4,longueur:.55,flou:.62},trace:(c,q)=>ruban(c,cran(18,t=>[86-mm(q.longueur,24,58)*t,56-mm(q.longueur,12,30)*t]),t=>mm(q.epaisseur,5,17)*(1-.6*t))},
 {id:'pommette',nom:'Haut de pommette',zone:'joues',r:{taille:.4,flou:.6},trace:(c,q)=>ruban(c,cran(16,t=>[44+27*t,65+19*t+3*bosse(t)]),t=>mm(q.taille,3,14)*bosse(.08+.84*t,.45))},
 {id:'nez',nom:'Arête du nez',zone:'teint',r:{epaisseur:.35,longueur:.6,flou:.45},trace:(c,q)=>{const e=mm(q.epaisseur,1,7),z=mm(q.longueur,80,48);polygone(c,[[-.2,88],[e*.5,88],[e*.62,z],[-.2,z]])}},
 {id:'nez-cotes',nom:'Côtés du nez',zone:'teint',r:{epaisseur:.35,flou:.5},trace:(c,q)=>ruban(c,[[10,97],[8.6,86],[8.4,72],[9.5,58]],mm(q.epaisseur,1.5,7))},
 {id:'visage',nom:'Visage entier',zone:'teint',r:{taille:.6,flou:.55},trace:(c,q)=>{const k=mm(q.taille,.62,1.18);polygone(c,cran(40,t=>{const a=Math.PI*(t-.5),z=58+92*k*Math.sin(a);return [(Math.sin(a)<0?112+30*Math.sin(a):112)*k*Math.cos(a)**.6,z]}))}},
 {id:'demi',nom:'Demi-visage',zone:'teint',cote:'gauche',r:{flou:.1},trace:c=>polygone(c,[[0,150],[118,150],[118,-30],[0,-30]])},
 {id:'rousseurs',nom:'Taches de rousseur',zone:'teint',r:{nombre:.5,taille:.35,flou:.12},trace:(c,q)=>{const a=hasardFixe(3),n=Math.round(mm(q.nombre,8,70));for(let i=0;i<n;i++){const x=a()*52,z=66-8*a()*(x>12?1.6:1)+4*(a()-.5)-x*.08,r=mm(q.taille,.25,1.1)*(.6+.8*a());ellipse(c,x,z,r,r)}}},
 {id:'joue-poupee',nom:'Pastille',zone:'joues',r:{taille:.35,hauteur:.5,flou:.06},trace:(c,q)=>{const k=mm(q.taille,4,17);ellipse(c,43,mm(q.hauteur,42,64),k,k)}},
 {id:'joue-coeur',nom:'Cœur fondu',zone:'joues',r:{taille:.45,hauteur:.5,flou:.12},trace:(c,q)=>{const k=mm(q.taille,6,20);c.save();c.translate(43,mm(q.hauteur,44,66));c.scale(k,k);coeur(c);c.restore()}},
 {id:'joue-tempe',nom:'Tempe',zone:'joues',r:{taille:.45,flou:.65},trace:(c,q)=>ellipse(c,70,92,mm(q.taille,7,20),mm(q.taille,9,26),.35)},
 {id:'joue-triangle',nom:'Triangle',zone:'joues',r:{taille:.45,flou:.3},trace:(c,q)=>{const k=mm(q.taille,.6,1.4);polygone(c,[[45-17*k,70],[45+24*k,76+4*k],[45,70-34*k]])}},
 {id:'joue-trait',nom:'Trait en travers',zone:'joues',r:{epaisseur:.4,longueur:.5,flou:.06},trace:(c,q)=>{const l=mm(q.longueur,.5,1.2);ruban(c,cran(12,t=>[26+48*l*t,56+18*l*t]),t=>mm(q.epaisseur,1.5,11)*bosse(.12+.8*t,.4))}},
 {id:'joue-traits',nom:'Peinture de guerre',zone:'joues',r:{nombre:.35,epaisseur:.35,longueur:.45,flou:.03},trace:(c,q)=>{const n=Math.round(mm(q.nombre,2,5)),e=mm(q.epaisseur,1.2,5.5);for(let i=0;i<n;i++)ruban(c,[[27+i*2,66-i*(e+2.6)],[27+i*2+mm(q.longueur,14,44)*(1-.12*i),69-i*(e+2.6)]],e)}},
 {id:'joue-moustaches',nom:'Moustaches de chat',zone:'joues',r:{longueur:.5,epaisseur:.25,flou:0},trace:(c,q)=>{for(const k of [-1,0,1])ruban(c,cran(10,t=>[21+mm(q.longueur,16,46)*t,41+k*4.4+k*9*t+2.5*bosse(t)]),t=>mm(q.epaisseur,.5,2.6)*(1-.9*t))}},
 {id:'joue-vagues',nom:'Vagues',zone:'joues',r:{nombre:.35,epaisseur:.3,flou:0},trace:(c,q)=>{const n=Math.round(mm(q.nombre,1,5));for(let i=0;i<n;i++)ruban(c,cran(40,t=>[28+46*t,68-i*6.5+6*t+2.2*Math.sin(12.6*t+i)]),t=>mm(q.epaisseur,.6,3.4)*bosse(.05+.9*t))}},
 {id:'joue-voile',nom:'Grand voile',zone:'joues',r:{taille:.5,flou:.8},trace:(c,q)=>{const k=mm(q.taille,.6,1.35);polygone(c,[[30,72],[52,80],[80*k+6,96],[80*k+4,60],[58,34],[38,44]])}},
 {id:'nez-bout',nom:'Bout du nez',zone:'teint',r:{taille:.35,flou:.4},trace:(c,q)=>ellipse(c,0,47.5,mm(q.taille,3,11),mm(q.taille,2.6,9.5))},
 {id:'front',nom:'Centre du front',zone:'teint',r:{taille:.45,flou:.7},trace:(c,q)=>ellipse(c,0,122,mm(q.taille,10,38),mm(q.taille,6,19))},
 {id:'front-bord',nom:'Haut du front',zone:'teint',r:{epaisseur:.4,flou:.65},trace:(c,q)=>ruban(c,cran(24,t=>[-2+80*t,140-46*t*t]),mm(q.epaisseur,6,26))},
 {id:'menton',nom:'Menton',zone:'teint',r:{taille:.4,flou:.6},trace:(c,q)=>ellipse(c,0,-11,mm(q.taille,6,19),mm(q.taille,4.5,13))},
 {id:'machoire',nom:'Mâchoire',zone:'teint',r:{epaisseur:.4,flou:.6},trace:(c,q)=>ruban(c,cran(20,t=>[16+72*t,-20+44*t*t]),mm(q.epaisseur,5,20))},
 {id:'loup',nom:'Loup',zone:'teint',r:{taille:.45,flou:.03},trace:(c,q)=>{const k=mm(q.taille,.75,1.25);c.beginPath();c.moveTo(-.5,99);c.bezierCurveTo(18,99+16*k,48,99+20*k,62+18*k,96+14*k);c.bezierCurveTo(66+8*k,86,60,66-6*k,40,70-8*k);c.bezierCurveTo(26,68-8*k,14,72-6*k,9,76);c.lineTo(-.5,82);c.fill()}},
 {id:'bas-visage',nom:'Bas du visage',zone:'teint',r:{hauteur:.5,flou:.25},trace:(c,q)=>{const z=mm(q.hauteur,20,72);polygone(c,[[-1,z],[118,z+14],[118,-36],[-1,-36]])}},
 {id:'haut-visage',nom:'Haut du visage',zone:'teint',r:{hauteur:.45,flou:.25},trace:(c,q)=>{const z=mm(q.hauteur,56,122);polygone(c,[[-1,z],[118,z],[118,150],[-1,150]])}},
 {id:'bande-verticale',nom:'Bande verticale',zone:'teint',r:{epaisseur:.35,flou:.03},trace:(c,q)=>{const e=mm(q.epaisseur,2,24);polygone(c,[[-.5,146],[e/2,146],[e/2,-34],[-.5,-34]])}},
 {id:'contour-visage',nom:'Cadre du visage',zone:'teint',r:{epaisseur:.45,flou:.6},trace:(c,q)=>ruban(c,cran(36,t=>{const a=Math.PI*(t-.5);return [94*Math.cos(a)**.6,58+92*Math.sin(a)]}),mm(q.epaisseur,10,46))},
 {id:'coulures',nom:'Coulures',zone:'teint',r:{nombre:.4,longueur:.5,epaisseur:.35,flou:0},trace:(c,q)=>{const n=Math.round(mm(q.nombre,2,7)),a=hasardFixe(5);for(let i=0;i<n;i++){const [x,z]=surCourbe(PAUPIERE_BAS,.12+.8*i/(n-1)),l=mm(q.longueur,8,58)*(.45+.75*a()),e=mm(q.epaisseur,.8,3.4);ruban(c,cran(14,t=>[x+1.4*Math.sin(3*t+i),z-.3-l*t]),t=>e*(.55+.45*t));ellipse(c,x+1.4*Math.sin(3+i),z-l,e*.7,e*.95)}}},
 {id:'fissures',nom:'Fissures',zone:'teint',r:{nombre:.45,epaisseur:.25,flou:0},trace:(c,q)=>{const n=Math.round(mm(q.nombre,2,8)),a=hasardFixe(19);for(let i=0;i<n;i++){let x=62+22*((i*.618)%1),z=122-15*i,d=2.6+1.1*a();const l=[[x,z]],e=mm(q.epaisseur,.7,2.8);for(let k=0;k<7;k++){d+=1.5*(a()-.5);x+=4.6*Math.cos(d);z+=4.6*Math.sin(d);l.push([x,z]);if(k===3)ruban(c,[[x,z],[x-3*Math.sin(d),z+3*Math.cos(d)],[x-6*Math.sin(d+.4),z+5*Math.cos(d+.4)]],t=>e*.7*(1-.9*t))}ruban(c,l,t=>e*(1-.85*t))}}},
 {id:'tigre',nom:'Rayures de tigre',zone:'teint',r:{epaisseur:.4,longueur:.5,flou:.02},trace:(c,q)=>{const e=mm(q.epaisseur,2,7.5),l=mm(q.longueur,14,40);for(const [x,z,a] of [[88,112,2.9],[92,96,3.05],[94,78,3.2],[92,58,3.3],[86,38,3.35],[74,16,3.3]])ruban(c,cran(12,t=>[x+l*t*Math.cos(a+.3*t),z+l*t*Math.sin(a+.3*t)]),t=>e*bosse(.35+.63*t,.4));for(const z of [138,129,120])ruban(c,cran(8,t=>[-.5+15*t*(z-105)/25,z-3*t]),t=>e*.8*(1-.9*t))}},
 {id:'leopard',nom:'Taches de léopard',zone:'teint',r:{nombre:.5,taille:.4,flou:0},trace:(c,q)=>{const a=hasardFixe(23),n=Math.round(mm(q.nombre,8,38)),r=mm(q.taille,1.6,4.6);for(let i=0;i<n;i++){const z=18+108*(i+.5)/n,x=46+50*((i*.618)%1)+(z>72&&z<102?16:0),k=r*(.7+.6*a()),b=6.3*a();for(const d of [0,2.3,4.2])trait(c,cran(5,u=>[x+k*Math.cos(b+d+1.4*u),z+k*Math.sin(b+d+1.4*u)]),k*.42)}}},
 // Lèvres : le contour vient du visage, voir maquillage.js.
 {id:'rouge',nom:'Lèvres pleines',zone:'levres',r:{taille:.3,flou:.05},trace:(c,q,l)=>l(mm(q.taille,.94,1.16))},
 {id:'levres-contour',nom:'Contour',zone:'levres',r:{taille:.35,epaisseur:.35,flou:.06},trace:(c,q,l)=>{const k=mm(q.taille,.94,1.16);l(k);c.globalCompositeOperation='destination-out';l(k*mm(q.epaisseur,.92,.55),k*mm(q.epaisseur,.86,.40))}},
 {id:'levres-centre',nom:'Cœur des lèvres',zone:'levres',lisere:1,r:{taille:.45,flou:.5},trace:(c,q)=>ellipse(c,0,16.6,mm(q.taille,4,20),mm(q.taille,3,9.5))},
 {id:'levres-haut',nom:'Lèvre du haut',zone:'levres',r:{taille:.3,flou:.04},trace:(c,q,l)=>{l(mm(q.taille,.94,1.16));c.globalCompositeOperation='destination-in';polygone(c,[[-40,40],[40,40],[40,14.2],[23,14.6],[8,17],[0,16.4],[-8,17],[-23,14.6],[-40,14.2]])}},
 {id:'levres-bas',nom:'Lèvre du bas',zone:'levres',r:{taille:.3,flou:.04},trace:(c,q,l)=>{l(mm(q.taille,.94,1.16));c.globalCompositeOperation='destination-in';polygone(c,[[-40,-9],[40,-9],[40,14.2],[23,14.6],[8,17],[0,16.4],[-8,17],[-23,14.6],[-40,14.2]])}},
 {id:'levres-trait',nom:'Trait au milieu',zone:'levres',lisere:1,r:{epaisseur:.35,flou:.05},trace:(c,q)=>{const e=mm(q.epaisseur,.6,7);polygone(c,[[-e,-4],[e,-4],[e,34],[-e,34]])}},
 {id:'levres-coins',nom:'Coins des lèvres',zone:'levres',lisere:1,r:{taille:.45,flou:.4},trace:(c,q)=>{for(const s of [-1,1])ellipse(c,s*25,15,mm(q.taille,5,18),12)}},
 {id:'levres-demi',nom:'Une moitié',zone:'levres',lisere:1,cote:'gauche',r:{flou:0},trace:c=>polygone(c,[[0,34],[40,34],[40,-6],[0,-6]])},
 {id:'levres-reflet',nom:'Touche de lumière',zone:'levres',lisere:1,matiere:'brillant',r:{taille:.4,flou:.35},trace:(c,q)=>{const k=mm(q.taille,3,12);ellipse(c,0,11.4,k,k*.28);ellipse(c,0,21.5,k*.6,k*.17)}},
 {id:'levres-arc',nom:'Arc souligné',zone:'levres',r:{epaisseur:.3,flou:.15},trace:(c,q)=>ruban(c,[[-13,26],[-6,28.6],[-2.4,28],[0,26.9],[2.4,28],[6,28.6],[13,26]],t=>mm(q.epaisseur,.6,3)*bosse(.1+.8*t))},
 {id:'levres-rayures',nom:'Rayures',zone:'levres',lisere:1,r:{nombre:.45,epaisseur:.45,flou:0},trace:(c,q)=>{const n=Math.round(mm(q.nombre,3,14)),p=52/n;for(let i=0;i<=n;i++){const x=-26+i*p,e=p*mm(q.epaisseur,.15,.8)/2;polygone(c,[[x-e,-6],[x+e,-6],[x*.92+e,34],[x*.92-e,34]])}}},
 {id:'levres-pois',nom:'Pois',zone:'levres',lisere:1,r:{nombre:.45,taille:.4,flou:0},trace:(c,q)=>{const p=mm(q.nombre,7,2.8);for(let j=-6;j<=6;j++)for(let i=-10;i<=10;i++)ellipse(c,(i+(j&1?.5:0))*p,16+j*p*.85,p*mm(q.taille,.12,.42),p*mm(q.taille,.12,.42))}},
 {id:'levres-coeur',nom:'Petit cœur',zone:'levres',r:{taille:.4,flou:0},trace:(c,q)=>{const k=mm(q.taille,6,14);c.save();c.translate(0,17);c.scale(k,k*.85);coeur(c);c.restore()}},
 {id:'levres-couture',nom:'Couture',zone:'levres',r:{nombre:.4,epaisseur:.25,flou:0},trace:(c,q)=>{const n=Math.round(mm(q.nombre,3,9)),e=mm(q.epaisseur,.5,1.8);trait(c,cran(20,t=>[-31+62*t,14.6+2*bosse(t)]),e);for(let i=0;i<n;i++){const x=-25+50*(n>1?i/(n-1):.5);trait(c,[[x-1,20+6*(1-Math.abs(x)/30)],[x+1,11-5*(1-Math.abs(x)/30)]],e)}}},
 {id:'levres-bavure',nom:'Fondu débordant',zone:'levres',r:{taille:.55,flou:.6},trace:(c,q,l)=>l(mm(q.taille,.9,1.3))},
 {id:'levres-sourire',nom:'Sourire étiré',zone:'levres',r:{longueur:.4,epaisseur:.35,flou:0},trace:(c,q)=>{for(const s of [-1,1])ruban(c,cran(12,t=>[s*(23+mm(q.longueur,6,32)*t),14.5+mm(q.longueur,3,22)*t*t]),t=>mm(q.epaisseur,1,5)*(1-.92*t))}},
 // Motifs : placés où l'on veut, dessinés autour de zéro, 1 = rayon choisi.
 ...[
  ['etoile','Étoile',c=>branches(c,5,1,.42)],['eclat','Éclat',c=>branches(c,4,1.15,.2)],['soleil-motif','Petit soleil',c=>{ellipse(c,0,0,.45,.45);for(let i=0;i<10;i++){const a=i*Math.PI/5;ruban(c,[[.55*Math.cos(a),.55*Math.sin(a)],[1.05*Math.cos(a),1.05*Math.sin(a)]],t=>.16*(1-.8*t))}}],
  ['flocon','Flocon',c=>{for(let i=0;i<6;i++){const a=Math.PI*(.5+i/3),p=(r,b)=>[r*Math.cos(a)+b*Math.sin(a),r*Math.sin(a)-b*Math.cos(a)];trait(c,[[0,0],p(1,0)],.11);for(const [r,l] of [[.42,.24],[.68,.2]])for(const s of [-1,1])trait(c,[p(r,0),p(r+l*.7,s*l)],.09)}}],
  ['coeur','Cœur',coeur],
  ['rond','Rond',c=>ellipse(c,0,0,.8,.8)],['anneau','Anneau',c=>trait(c,cran(40,t=>[.8*Math.cos(6.284*t),.8*Math.sin(6.284*t)]),.2)],
  ['larme','Larme',c=>{c.beginPath();c.moveTo(0,1.15);c.bezierCurveTo(.12,.55,.62,.1,.62,-.36);c.arc(0,-.36,.62,0,Math.PI,true);c.bezierCurveTo(-.62,.1,-.12,.55,0,1.15);c.fill()}],
  ['lune','Croissant',c=>{c.beginPath();c.arc(0,0,1,1.05,5.23,false);c.arc(.42,0,.88,4.93,1.35,true);c.fill()}],
  ['losange','Losange',c=>polygone(c,[[0,1.1],[.6,0],[0,-1.1],[-.6,0]])],['eclair','Éclair',c=>polygone(c,[[.25,1.2],[-.55,-.05],[-.08,.02],[-.3,-1.2],[.58,.22],[.1,.14]])],
  ['fleur','Fleur',c=>{for(let i=0;i<5;i++){const a=Math.PI*(.5+.4*i);ellipse(c,.55*Math.cos(a),.55*Math.sin(a),.42,.27,a)}c.globalCompositeOperation='destination-out';ellipse(c,0,0,.14,.14);c.globalCompositeOperation='source-over'}],
  ['papillon','Papillon',c=>{for(const s of [-1,1]){ellipse(c,s*.58,.38,.62,.38,s*.65);ellipse(c,s*.42,-.42,.42,.28,s*-.7);trait(c,[[0,.4],[s*.12,.75],[s*.32,.98]],.06)}ellipse(c,0,0,.09,.55)}],
  ['feuille','Feuille',c=>{c.beginPath();c.moveTo(0,-1.1);c.quadraticCurveTo(.85,-.1,0,1.1);c.quadraticCurveTo(-.85,-.1,0,-1.1);c.fill();c.globalCompositeOperation='destination-out';trait(c,[[0,-.9],[0,.75]],.07);c.globalCompositeOperation='source-over'}],
  ['plume','Plume',c=>{for(let i=0;i<13;i++){const z=-.75+1.6*i/12,l=.52*bosse(.1+.85*i/12,.4);for(const s of [-1,1])ruban(c,[[0,z],[s*l*.6,z+.16],[s*l,z+.42]],t=>.13*(1-.8*t))}trait(c,[[0,-1.2],[0,.95]],.06)}],
  ['spirale','Volute',c=>ruban(c,cran(60,t=>{const a=9.5*t,r=.08+.95*t;return [r*Math.cos(a),r*Math.sin(a)]}),t=>.05+.17*bosse(.03+.94*t,.7))],
  ['vague','Vague',c=>ruban(c,cran(40,t=>[-1.3+2.6*t,.32*Math.sin(9.4*t)]),t=>.26*bosse(.03+.94*t))],
  ['griffes','Griffes',c=>{for(const k of [-1,0,1])ruban(c,cran(12,t=>[k*.55+.35*(t-.5),1.1-2.2*t+.12*k]),t=>.24*bosse(.03+.94*t,.4))}],
  ['ecailles','Écailles',c=>{for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const x=(i+(j&1?.5:0))*.5,z=j*.36;if(Math.hypot(x,z)<1.05)trait(c,cran(8,t=>{const a=Math.PI*(1+t);return [x+.24*Math.cos(a),z+.26*Math.sin(a)]}),.07)}}],
  ['toile','Toile',c=>{for(let i=0;i<8;i++){const a=i*Math.PI/4;trait(c,[[0,0],[1.05*Math.cos(a),1.05*Math.sin(a)]],.045)}for(const r of [.32,.62,.92])for(let i=0;i<8;i++){const a=i*Math.PI/4,b=a+Math.PI/4;c.lineWidth=.045;c.beginPath();c.moveTo(r*Math.cos(a),r*Math.sin(a));c.quadraticCurveTo(r*.78*Math.cos((a+b)/2),r*.78*Math.sin((a+b)/2),r*Math.cos(b),r*Math.sin(b));c.stroke()}}],
  ['etoile-filante','Étoile filante',c=>{c.save();c.translate(-.5,-.35);c.scale(.55,.55);branches(c,5,1,.42);c.restore();for(const [a,l] of [[.25,1.5],[.55,1.75],[.85,1.45]])ruban(c,[[-.35+.4*Math.cos(a),-.2+.4*Math.sin(a)],[-.35+l*Math.cos(a),-.2+l*Math.sin(a)]],t=>.13*(1-.9*t))}],
  ['constellation','Constellation',c=>{const p=[[-1.1,-.3],[-.55,.35],[0,.05],[.45,.65],[1,.3],[.75,-.5]];trait(c,p,.035);p.forEach(([x,z],i)=>{c.save();c.translate(x,z);branches(c,4,i%2?.2:.28,.07);c.restore()})}],
  ['trois-etoiles','Trois étoiles',c=>{for(const [x,z,r] of [[-.55,-.4,.6],[.45,.15,.42],[.1,.85,.28]]){c.save();c.translate(x,z);branches(c,5,r,r*.42);c.restore()}}],
  ['nuage','Nuage',c=>{for(const [x,z,r] of [[-.6,-.1,.38],[-.15,.2,.5],[.4,.08,.42],[.78,-.16,.3]])ellipse(c,x,z,r,r);polygone(c,[[-.75,-.45],[.85,-.45],[.85,-.1],[-.75,-.1]])}],
  ['trefle','Trèfle',c=>{for(let i=0;i<4;i++){c.save();c.rotate(i*Math.PI/2+.785);c.translate(0,.62);c.scale(.5,.5);coeur(c);c.restore()}trait(c,cran(8,t=>[.05+.3*t,-.2-.95*t]),.09)}],
  ['couronne','Couronne',c=>{polygone(c,[[-1,-.55],[1,-.55],[1.15,.5],[.52,-.02],[0,.85],[-.52,-.02],[-1.15,.5]]);for(const [x,z] of [[-1.15,.62],[0,1],[1.15,.62]])ellipse(c,x,z,.13,.13)}],
  ['note','Note de musique',c=>{ellipse(c,-.55,-.8,.34,.25,.35);ellipse(c,.6,-.6,.34,.25,.35);polygone(c,[[-.32,-.75],[-.2,-.75],[-.2,.6],[-.32,.6]]);polygone(c,[[.82,-.55],[.94,-.55],[.94,.85],[.82,.85]]);polygone(c,[[-.32,.4],[.94,.62],[.94,1],[-.32,.78]])}],
  ['infini','Infini',c=>ruban(c,cran(70,t=>{const a=6.284*t,d=1+Math.sin(a)**2;return [1.25*Math.cos(a)/d,1.25*Math.sin(a)*Math.cos(a)/d]}),t=>.15+.07*Math.cos(12.57*t))],
  ['flamme','Flamme',c=>{c.beginPath();c.moveTo(0,-1.1);c.bezierCurveTo(1,-1,.95,0,.35,.45);c.bezierCurveTo(.45,.1,.25,-.05,.15,-.1);c.bezierCurveTo(.3,.5,.05,1,-.35,1.25);c.bezierCurveTo(-.2,.6,-.95,.2,-.8,-.4);c.bezierCurveTo(-.72,-.85,-.4,-1.1,0,-1.1);c.fill()}],
  ['cristal','Cristal',c=>{for(const [x,h,l,a] of [[0,1.2,.3,0],[-.42,.8,.23,.35],[.42,.88,.24,-.35]]){c.save();c.translate(x,-.6);c.rotate(a);polygone(c,[[-l,0],[-l,h],[0,h+.42],[l*.96,h],[l,0]]);c.globalCompositeOperation='destination-out';trait(c,[[-l*.25,.1],[-l*.25,h],[0,h+.35]],.035);c.globalCompositeOperation='source-over';c.restore()}}],
  ['rose','Rose',c=>{ellipse(c,0,0,1,.95);c.globalCompositeOperation='destination-out';for(const [r,a] of [[.2,0],[.42,1.6],[.63,3.4],[.82,5]])trait(c,cran(18,t=>{const b=a+4.2*t;return [r*Math.cos(b),r*.95*Math.sin(b)]}),.07);c.globalCompositeOperation='source-over'}],
  ['branche','Rameau',c=>{trait(c,cran(14,t=>[-.9+1.8*t,-.8+1.5*t-.35*Math.sin(3*t)]),.06);for(let i=0;i<6;i++){const t=.12+.16*i,x=-.9+1.8*t,z=-.8+1.5*t-.35*Math.sin(3*t);for(const s of [-1,1]){const a=.65+s*.95;ellipse(c,x+.26*Math.cos(a),z+.26*Math.sin(a),.25,.095,a)}}}],
  ['cerises','Cerises',c=>{ellipse(c,-.5,-.6,.42,.42);ellipse(c,.5,-.75,.42,.42);trait(c,cran(8,t=>[-.45+.75*t,-.25+1.2*t**.8]),.07);trait(c,cran(8,t=>[.5-.2*t*t,-.4+1.35*t]),.07);ellipse(c,.62,.95,.36,.15,.3)}],
  ['oiseau','Hirondelle',c=>{c.beginPath();c.moveTo(.95,.35);c.quadraticCurveTo(.5,.45,.3,.3);c.quadraticCurveTo(-.1,1,-1.1,1.1);c.quadraticCurveTo(-.45,.6,-.3,.1);c.lineTo(-1.15,-.75);c.lineTo(-.55,-.45);c.lineTo(-.6,-1.1);c.quadraticCurveTo(-.1,-.35,.1,-.2);c.quadraticCurveTo(.6,-.5,1.05,-.45);c.quadraticCurveTo(.65,-.1,.62,.15);c.closePath();c.fill()}],
  ['libellule','Libellule',c=>{for(const s of [-1,1]){ellipse(c,s*.62,.38,.62,.15,s*.22);ellipse(c,s*.55,.05,.53,.14,s*-.2)}ellipse(c,0,.62,.14,.14);ruban(c,[[0,.55],[0,-1.2]],t=>.2-.12*t)}],
  ['poisson','Poisson',c=>{ellipse(c,-.15,0,.78,.42);polygone(c,[[.45,0],[1.15,.5],[.95,0],[1.15,-.5]]);c.globalCompositeOperation='destination-out';ellipse(c,-.6,.1,.07,.07);trait(c,cran(8,t=>[-.32+.1*Math.sin(3.14*t),-.28+.56*t]),.05);c.globalCompositeOperation='source-over'}],
  ['ruban','Nœud',c=>{for(const s of [-1,1]){c.beginPath();c.moveTo(0,.1);c.bezierCurveTo(s*.4,.8,s*1.2,.8,s*1.1,.15);c.bezierCurveTo(s*1.15,-.4,s*.5,-.3,0,.1);c.fill();polygone(c,[[s*.02,.05],[s*.75,-1.05],[s*.42,-.9],[s*.25,-1.15]])}ellipse(c,0,.1,.19,.22)}],
  ['patin','Patin',c=>{polygone(c,[[-.6,1],[.1,1],[.12,.25],[.95,-.05],[1,-.45],[-.62,-.45]]);trait(c,[[-.8,-.8],[.95,-.8],[1.12,-.62]],.1);trait(c,[[-.35,-.45],[-.35,-.8]],.1);trait(c,[[.55,-.45],[.55,-.8]],.1)}],
  ['croix','Croix fine',c=>{ruban(c,[[0,1.15],[0,-1.15]],t=>.05+.2*bosse(.03+.94*t));ruban(c,[[-.8,.2],[.8,.2]],t=>.05+.2*bosse(.03+.94*t))}],
  ['triangle','Triangle',c=>polygone(c,[[0,1],[.95,-.7],[-.95,-.7]])],
  ['arlequin','Trois losanges',c=>{for(const [x,z,k] of [[0,.75,.62],[0,-.15,.5],[0,-.85,.38]])polygone(c,[[x,z+k*.9],[x+k*.5,z],[x,z-k*.9],[x-k*.5,z]])}],
  ['arabesque','Arabesque',c=>{for(const [s,r] of [[1,1],[-1,.72]]){c.save();c.scale(s*r,r);ruban(c,cran(50,t=>{const a=-1.6+7.2*t,k=.62*(1-.8*t);return [.55+k*Math.cos(a),.15+k*Math.sin(a)]}),t=>.05+.15*bosse(.04+.92*t,.4));c.restore()}ruban(c,cran(12,t=>[.1*Math.sin(4*t),-.45-.75*t]),t=>.16*(1-.9*t));ellipse(c,0,.95,.1,.16);ruban(c,cran(12,t=>[-.38+.93*t,-.3-.17*Math.sin(2.2*t)]),t=>.1)}],
  ['tribal','Tribal',c=>{for(const [x,z,l,a] of [[-.7,-.8,1.9,.95],[-.2,-.95,1.7,.6],[.35,-1,1.3,.3]])ruban(c,cran(16,t=>[x+l*t*Math.cos(a+1.1*t-.3),z+l*t*Math.sin(a+1.1*t-.3)]),t=>.34*bosse(.04+.92*t,.35))}],
  ['dentelle','Dentelle',c=>{for(let i=0;i<5;i++){const x=-1.1+.55*i;trait(c,cran(12,t=>[x+.28*Math.cos(Math.PI*(1+t)),.25+.42*Math.sin(Math.PI*(1+t))]),.05);trait(c,cran(12,t=>[x+.15*Math.cos(Math.PI*(1+t)),.25+.22*Math.sin(Math.PI*(1+t))]),.035);ellipse(c,x,-.3,.06,.06);ellipse(c,x,.13,.045,.045)}trait(c,[[-1.4,.27],[1.4,.27]],.05);trait(c,[[-1.4,.42],[1.4,.42]],.035)}],
  ['empreinte','Empreinte',c=>{ellipse(c,0,-.35,.52,.42);for(const [x,z] of [[-.68,.12],[-.25,.55],[.25,.55],[.68,.12]])ellipse(c,x,z,.19,.26,-x*.4)}],
  ['serpent','Serpent',c=>{ruban(c,cran(60,t=>[.55*Math.sin(9*t)*(1-.25*t),1.1-2.2*t]),t=>.26*(1-.75*t));ellipse(c,.02,1.1,.17,.23)}],
  ['araignee','Araignée',c=>{ellipse(c,0,-.2,.3,.38);ellipse(c,0,.28,.18,.18);for(const s of [-1,1])for(const [a,b] of [[1,.9],[.45,.55],[-.1,-.35],[-.6,-.95]])trait(c,[[0,.1],[s*.6,.1+a*.55],[s*.95,b*.75-.1]],.055)}],
  ['notes-points','Perles en arc',c=>{for(let i=0;i<9;i++){const a=Math.PI*(.12+.095*i),r=.07+.075*Math.sin(Math.PI*i/8);ellipse(c,1.05*Math.cos(a),1.05*Math.sin(a)-.4,r,r)}}]
 ].map(([id,nom,dessin])=>({id,nom,zone:'motifs',place:[48,66],r:{taille:.35,angle:0,flou:0},trace:dessin})),
 {id:'strass',nom:'Strass',zone:'motifs',place:[44,74],matiere:'metal',r:{taille:.25,flou:0},trace:c=>strass(c,0,0,.55),relief:c=>facettes(c,0,0,.55)},
 {id:'rang-strass',nom:'Rang de strass',zone:'motifs',matiere:'metal',r:{nombre:.5,taille:.4,flou:0},trace:(c,q)=>rangStrass(q).forEach(s=>strass(c,...s)),relief:(c,q)=>rangStrass(q).forEach(s=>facettes(c,...s,1))},
 {id:'semis',nom:'Semis de points',zone:'motifs',place:[50,70],matiere:'paillettes',r:{taille:.5,nombre:.5,epaisseur:.3,flou:0},trace:(c,q)=>{const a=hasardFixe(7),n=Math.round(mm(q.nombre,6,90));for(let i=0;i<n;i++){const b=6.284*a(),d=Math.sqrt(a())**1.3,r=mm(q.epaisseur,.02,.11)*(.5+a());ellipse(c,1.3*d*Math.cos(b),1.3*d*Math.sin(b),r,r)}}},
 // Peinture à main levée : aucune forme, seulement des touches de pinceau.
 {id:'libre',nom:'Peinture libre',zone:'libre',r:{},trace(){}}
];
// Rayon d'un motif en mm.
const rayonMotif=q=>mm(q.taille,1.2,24);
const formeFard=id=>FORMES_FARD.find(f=>f.id===id),COTES=['deux','gauche','droit'],CALQUES_MAX=40,POINTS_MAX=4000;
// Outils à main levée, avec leur départ : taille en mm, douceur du bord, force de chaque passage.
// geste : trait, eponge et sec ajoutent ; gomme enlève ; estompe fond ce qui est déjà posé.
const OUTILS=[
 {id:'crayon',nom:'Crayon',geste:'trait',taille:1.2,douceur:.05,force:1},{id:'pinceau',nom:'Pinceau',geste:'trait',taille:5,douceur:.45,force:.75},{id:'poudre',nom:'Pinceau à poudre',geste:'trait',taille:18,douceur:1,force:.22},
 {id:'doigt',nom:'Doigt',geste:'trait',taille:9,douceur:.8,force:.45},{id:'eponge',nom:'Éponge',geste:'eponge',taille:14,douceur:.1,force:.5},{id:'sec',nom:'Pinceau sec',geste:'sec',taille:9,douceur:.05,force:.8},
 {id:'estompe',nom:'Estomper',geste:'estompe',taille:9,douceur:.8,force:.7},{id:'gomme',nom:'Gomme',geste:'gomme',taille:4,douceur:.25,force:1}];
const GESTES=[...new Set(OUTILS.map(o=>o.geste))];
const SENS_FARD=[['','D’origine'],['horizontal','Vers la tempe'],['vertical','De haut en bas'],['diagonal','En diagonale'],['rond','Du centre au bord']];
// Où un calque a le droit de peindre.
const LIMITES=[{id:'',nom:'Partout'},
 {id:'paupiere',nom:'La paupière',trace:c=>polygone(c,[...hautOeil(-1.5),...pli(9.5).reverse()])},
 {id:'oeil',nom:'Jusqu’au sourcil',trace:c=>polygone(c,[...hautOeil(-1.5),[52,90],[58,104],...cran(20,t=>{const [x,z]=surCourbe(SOURCIL,t);return [x,z-2.5]}).reverse(),[12,90]])},
 {id:'dessous',nom:'Sous l’œil',trace:c=>polygone(c,[...basOeil(-1.5),[52,80],[56,66],[40,58],[22,62],[12,74]])},
 {id:'levres',nom:'Les lèvres',levres:1}];
// Centre d'une forme : elle tourne et grandit autour de lui.
const centreFard=f=>f.place||{yeux:[31,87],traits:[34,85],cils:[32,86],sourcils:[34,109],joues:[46,60],levres:[0,16.5],motifs:[32,78]}[f.zone]||[0,60];
// Un tracé au milieu du visage, ou sur les lèvres, n'a pas besoin de son reflet.
const aReflet=q=>{const f=formeFard(q.forme);return q.cote==='deux'&&(f.zone!=='levres')&&!(f.place&&Math.abs(q.x)<.6&&!q.angle)};
// Décliner une couleur : tourner sa teinte. Les gris, noirs et blancs ne bougent pas.
function tournerTeintes(hex,angle){
 const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255),M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m,l=(M+m)/2;if(d<.04)return hex;
 const h=((M===r?(g-b)/d+6:M===g?(b-r)/d+2:(r-g)/d+4)*60+angle+720)%360,s=d/(1-Math.abs(2*l-1)),k=n=>{const t=(n+h/30)%12;return l-s*Math.min(l,1-l)*Math.max(-1,Math.min(t-3,9-t,1))};
 return '#'+[0,8,4].map(n=>Math.round(255*Math.min(1,Math.max(0,k(n)))).toString(16).padStart(2,'0')).join('');
}
const estTeinte=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
// Un calque complet, avec les réglages de départ de sa forme.
const nouveauCalque=(id,couleur='#8d293e',plus={})=>{const f=formeFard(id);return lireCalque({forme:id,couleur,matiere:f.matiere,cote:f.cote,...plus})};
// Relire un calque venu d'un fichier : tout ce qui est inconnu est écarté.
function lireCalque(o){
 const f=formeFard(o?.forme);if(!f)return null;
 const r={forme:f.id,couleur:estTeinte(o.couleur)?o.couleur.toLowerCase():'#8d293e'},borne=(v,a,b,d)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:d));
 if(estTeinte(o.couleur2)){r.couleur2=o.couleur2.toLowerCase();if(estTeinte(o.couleur3))r.couleur3=o.couleur3.toLowerCase();if(o.sens&&SENS_FARD.some(([k])=>k===o.sens))r.sens=o.sens}
 r.matiere=MATIERES.some(m=>m.id===o.matiere)?o.matiere:'mat';r.force=Math.round(100*borne(o.force,0,1,.8))/100;r.cote=COTES.includes(o.cote)?o.cote:'deux';
 for(const k in f.r)r[k]=Math.round(100*borne(o[k],k==='angle'?-1:0,1,f.r[k]))/100;
 if(f.place){r.x=Math.round(10*borne(o.x,-115,115,f.place[0]))/10;r.z=Math.round(10*borne(o.z,-34,142,f.place[1]))/10}
 // Déplacement en mm, taille et rotation : écrits seulement s'ils changent quelque chose.
 else for(const [k,m,p] of [['dx',90,10],['dz',90,10],['ech',1,100],['rot',1,100]]){const v=Math.round(p*borne(o[k],-m,m,0))/p;if(v)r[k]=v}
 if(o.partie!==f.zone&&PARTIES.some(([k])=>k===o.partie))r.partie=o.partie;else if(f.zone==='libre')r.partie='motifs';
 if(o.dans&&LIMITES.some(l=>l.id===o.dans))r.dans=o.dans;
 // Touches de pinceau : outil, taille en mm, douceur, force, puis des points [x,z,x,z…] en dixièmes de mm, depuis la place du calque.
 let reste=POINTS_MAX;const touches=[];
 for(const t of Array.isArray(o.touches)?o.touches:[]){const l=t?.p;if(!GESTES.includes(t?.o)||!Array.isArray(l)||l.length<2||l.length%2||!l.every(Number.isFinite)||l.length/2>reste)continue;reste-=l.length/2;touches.push({o:t.o,e:Math.round(10*borne(t.e,.3,45,3))/10,d:Math.round(100*borne(t.d,0,1,.3))/100,f:Math.round(100*borne(t.f,.02,1,1))/100,p:l.map(v=>Math.round(borne(v,-2500,2500)))})}
 if(touches.length||f.zone==='libre')r.touches=touches;
 if(o.cache)r.cache=true;return r;
}
const RARETES=[['commun','Commun'],['rare','Rare'],['epique','Épique'],['legendaire','Légendaire']];
// Une fiche : identifiant fixe, nom, prix en jetons et rareté pour la future boutique, puis les calques du dessous au dessus.
function lireMaquillage(o){
 if(!o||typeof o!=='object'||!Array.isArray(o.calques))return null;
 const calques=o.calques.slice(0,CALQUES_MAX).map(lireCalque).filter(Boolean),poils={};
 // Mascara, faux cils et sourcils teints : couleur, deuxième couleur vers la pointe, force, et forme des cils.
 for(const k of ['cils','sourcils']){const v=o[k];if(!v||typeof v!=='object')continue;const p={};if(estTeinte(v.couleur)){p.couleur=v.couleur.toLowerCase();if(estTeinte(v.couleur2))p.couleur2=v.couleur2.toLowerCase();p.force=Math.round(100*Math.max(0,Math.min(1,Number.isFinite(v.force)?v.force:1)))/100}if(k==='cils'&&v.forme&&FORMES_CILS.some(f=>f.id===v.forme))p.forme=v.forme;if(Object.keys(p).length)poils[k]=p}
 if(!calques.length&&!poils.cils&&!poils.sourcils)return null;
 const r={};if(typeof o.id==='string'&&/^[a-z0-9-]{1,48}$/.test(o.id))r.id=o.id;if(typeof o.nom==='string'&&o.nom.trim())r.nom=o.nom.trim().slice(0,40);
 r.prix=Math.max(0,Math.min(99999,Math.round(Number.isFinite(o.prix)?o.prix:0)));r.rarete=RARETES.some(([k])=>k===o.rarete)?o.rarete:'commun';r.calques=calques;return Object.assign(r,poils);
}
// Maquillages prêts. Un de plus = une fiche de plus ; un fichier exporté depuis l'atelier a exactement cette forme.
const MAQUILLAGES=[
 {id:'naturel',nom:'Naturel',prix:0,rarete:'commun',calques:[{forme:'fard',couleur:'#b98468',matiere:'satine',force:.45,taille:.35},{forme:'creux',couleur:'#7a4a38',force:.4},{forme:'liner-fin',couleur:'#2a1a16',force:.8},{forme:'blush-etire',couleur:'#d0665c',force:.38},{forme:'rouge',couleur:'#b5575a',matiere:'satine',force:.65}]},
 {id:'soiree',nom:'Soirée',prix:50,rarete:'commun',calques:[{forme:'fume',couleur:'#2b2430',force:.85},{forme:'centre',couleur:'#c9a98c',matiere:'metal',force:.75},{forme:'liner',couleur:'#0b090c',force:1},{forme:'creux-joue',couleur:'#7a4634',force:.35},{forme:'pommette',couleur:'#ffdcc0',matiere:'metal',force:.4},{forme:'rouge',couleur:'#8e1028',matiere:'satine',force:.95}]},
 {id:'reine-glaces',nom:'Reine des glaces',prix:250,rarete:'epique',calques:[{forme:'etire',couleur:'#dff4ff',couleur2:'#2f6fd0',matiere:'satine',force:.85,longueur:.6,taille:.55},{forme:'flottant',couleur:'#e8f4ff',matiere:'metal',force:1,longueur:.6},{forme:'liner',couleur:'#0d1c3c',force:1,longueur:.55},{forme:'pommette',couleur:'#cfeaff',matiere:'paillettes',force:.7},{forme:'flocon',couleur:'#ffffff',matiere:'metal',force:.95,x:59,z:70,taille:.42,angle:.1},{forme:'flocon',couleur:'#bfe2ff',matiere:'metal',force:.9,x:51,z:61,taille:.2},{forme:'rang-strass',couleur:'#bfe4ff',force:1},{forme:'rouge',couleur:'#a884b8',matiere:'brillant',force:.75}]},
 {id:'oiseau-feu',nom:'Oiseau de feu',prix:250,rarete:'epique',calques:[{forme:'etire',couleur:'#ffc21a',couleur2:'#d01808',matiere:'satine',force:.95,longueur:.8,taille:.6,flou:.3},{forme:'sous-oeil',couleur:'#e2470c',force:.8},{forme:'double-aile',couleur:'#120606',force:1,longueur:.6},{forme:'plume',couleur:'#e8b020',matiere:'metal',force:.95,x:66,z:93,taille:.55,angle:-.3},{forme:'blush-etire',couleur:'#d8401c',force:.45},{forme:'rouge',couleur:'#b8140c',matiere:'brillant',force:.95}]},
 {id:'cygne-noir',nom:'Cygne noir',prix:200,rarete:'rare',calques:[{forme:'visage',couleur:'#f2ecec',force:.6},{forme:'etire',couleur:'#0a0a10',force:.95,longueur:.65,taille:.5,flou:.12},{forme:'sous-oeil',couleur:'#0a0a10',force:.85,epaisseur:.25,flou:.15},{forme:'flottant',couleur:'#dfe4ee',matiere:'metal',force:1,hauteur:.85,longueur:.8},{forme:'coin-interne',couleur:'#ffffff',matiere:'metal',force:.8},{forme:'rouge',couleur:'#4a0614',matiere:'satine',force:1}]},
 {id:'or',nom:'Pluie d’or',prix:150,rarete:'rare',calques:[{forme:'fard',couleur:'#d9a22e',matiere:'paillettes',force:.95,taille:.6},{forme:'coin-externe',couleur:'#5a2c10',force:.7},{forme:'liner',couleur:'#1a0e08',force:1,longueur:.3},{forme:'semis',couleur:'#f2c14a',matiere:'metal',force:1,x:54,z:68,taille:.75,nombre:.5},{forme:'rouge',couleur:'#a8402c',matiere:'brillant',force:.85}]},
 {id:'printemps',nom:'Printemps',prix:100,rarete:'commun',calques:[{forme:'fard',couleur:'#f2a6c4',couleur2:'#a8d8a0',matiere:'satine',force:.8,taille:.5},{forme:'liner-fin',couleur:'#4a2c2c',force:.8},{forme:'soleil',couleur:'#ee7f86',force:.42},{forme:'fleur',couleur:'#ffffff',force:.95,x:55,z:72,taille:.32},{forme:'fleur',couleur:'#f58fb0',force:.95,x:62.5,z:80,taille:.22,angle:.3},{forme:'feuille',couleur:'#5fae5a',force:.9,x:49,z:64.5,taille:.18,angle:-.5},{forme:'levres-centre',couleur:'#e0506a',matiere:'brillant',force:.8}]},
 {id:'nuit-etoilee',nom:'Nuit étoilée',prix:400,rarete:'legendaire',calques:[{forme:'bandeau',couleur:'#1a1450',couleur2:'#5a1f8a',matiere:'satine',force:.9,epaisseur:.75,hauteur:.5,flou:.4},{forme:'semis',couleur:'#ffffff',matiere:'paillettes',force:1,x:48,z:88,taille:1,nombre:.8,epaisseur:.2},{forme:'etoile',couleur:'#ffe9a0',matiere:'metal',force:1,x:62,z:78,taille:.3},{forme:'etoile',couleur:'#ffffff',matiere:'metal',force:1,x:53,z:70,taille:.16,angle:.2},{forme:'lune',couleur:'#ffe9a0',matiere:'metal',force:1,x:0,z:122,taille:.4,cote:'gauche'},{forme:'liner',couleur:'#ffffff',force:1,longueur:.4,epaisseur:.2},{forme:'rouge',couleur:'#3a1a6a',matiere:'metal',force:.95}]}
].map(lireMaquillage);
const partieDe=q=>q.partie||formeFard(q.forme).zone;
// Ne garder d'un maquillage qu'une partie du visage.
const extraire=(m,partie)=>{const r={calques:(m?.calques||[]).filter(q=>partieDe(q)===partie)};if((partie==='cils'||partie==='sourcils')&&m?.[partie])r[partie]=m[partie];return r};
const estVide=m=>!m||!m.calques?.length&&!m.cils&&!m.sourcils;
// Où glisser un calque de cette partie : au-dessus des siens et de ceux des parties plus basses.
const placeDe=(l,partie)=>{const rang=k=>PARTIES.findIndex(([p])=>p===k);let i=l.length;while(i&&rang(partieDe(l[i-1]))>rang(partie))i--;return i};
// Remplacer une partie par celle d'un autre maquillage : les yeux de l'un, les lèvres de l'autre.
function remplacerPartie(m,partie,source){
 const copie=o=>JSON.parse(JSON.stringify(o)),r={...copie(m||{calques:[]})},prise=copie(extraire(source,partie));delete r.id;
 r.calques=(r.calques||[]).filter(q=>partieDe(q)!==partie);r.calques.splice(placeDe(r.calques,partie),0,...prise.calques);
 if(partie==='cils'||partie==='sourcils'){delete r[partie];if(prise[partie])r[partie]=prise[partie]}return estVide(r)?null:r;
}
// Looks d'une seule partie : une ligne par look, à mélanger librement.
const LOOKS=[
 ['yeux',[
  ['fume-noir','Fumé noir',[['fume','#1c1a20',{force:.9,taille:.6}],['centre','#8a8490',{matiere:'metal',force:.6}]]],
  ['fume-brun','Fumé brun',[['fard','#a8765a',{matiere:'satine',taille:.6}],['fume','#4a2a1e',{force:.75,taille:.35}],['coin-interne','#f2dcc8',{matiere:'metal',force:.7}]]],
  ['creux-coupe','Creux coupé',[['creux','#5a2c22',{force:.85,flou:.35}],['nette','#f4e6d8',{matiere:'satine',force:.95}],['moitie-externe','#3a1a16',{force:.7,taille:.35}]]],
  ['halo-rose','Halo rosé',[['halo','#7a2a4a',{force:.85}],['centre','#ffc9d8',{matiere:'metal',force:.95,taille:.6}]]],
  ['coucher-soleil','Coucher de soleil',[['au-sourcil','#ffc83a',{couleur2:'#e8501c',couleur3:'#7a1e6a',matiere:'satine',force:.9}],['coin-interne','#fff0b0',{matiere:'metal',force:.8}]]],
  ['ocean','Océan',[['fard','#8fe0e0',{couleur2:'#1f7ad0',couleur3:'#12246a',matiere:'satine',force:.9,taille:.75}],['sous-oeil','#1f9aa8',{force:.7}],['centre','#d8fff8',{matiere:'paillettes',force:.9}]]],
  ['arc-en-ciel','Arc-en-ciel',[['moitie-interne','#f2d01a',{force:.9,taille:.6}],['milieu','#2fa85a',{force:.9,taille:.6}],['moitie-externe','#3a5ae0',{force:.9,taille:.6}],['sous-oeil','#e0508a',{couleur2:'#8a3fd0',force:.85}]]],
  ['papillon-bleu','Papillon',[['aile-papillon','#2f6fd0',{couleur2:'#8a4ae0',matiere:'satine',force:.95}],['arcs','#0b090c',{force:.9,nombre:.2}],['points-pli','#ffffff',{matiere:'brillant',force:1,hauteur:.75}]]],
  ['brasier','Brasier',[['flammes','#ffd02a',{couleur2:'#e02808',matiere:'satine',force:1,taille:.6}],['fume','#2a0a06',{force:.7,taille:.2}]]],
  ['paon','Paon',[['etire','#1f9a6a',{couleur2:'#2a3ad0',matiere:'metal',force:.9,longueur:.6}],['plumes-oeil','#d9a22e',{matiere:'metal',force:.95}],['coin-interne','#7af0c0',{matiere:'metal',force:.8}]]],
  ['galaxie','Galaxie',[['larme-oeil','#1a1450',{couleur2:'#8a2a9a',matiere:'paillettes',force:1,taille:.7}],['points-pli','#ffffff',{matiere:'metal',force:1,taille:.2,nombre:.8}]]],
  ['pastel','Pastel',[['vagues','#f8b8d0',{couleur2:'#a8c8f8',force:.85}],['voile','#c8f0d0',{force:.5}]]],
  ['graphique','Graphique',[['losange-oeil','#0b090c',{force:1,taille:.4}],['nette','#ffffff',{force:1}]]],
  ['voile-sous','Lueur basse',[['voile','#e0506a',{couleur2:'#f28a1c',force:.6}],['coin-bas','#8e1028',{force:.6}]]]]],
 ['traits',[
  ['fin','Discret',[['liner-fin','#2a1a16',{force:.9}]]],
  ['chat','Œil de chat',[['liner','#0b090c',{force:1,longueur:.65,epaisseur:.4,angle:.15}],['pointe','#0b090c',{force:1}]]],
  ['double','Double aile',[['double-aile','#0b090c',{force:1,longueur:.55}]]],
  ['sixties','Années 60',[['annees-60','#0b090c',{force:1}],['epines','#0b090c',{force:.9,longueur:.2}]]],
  ['blanc-flottant','Blanc flottant',[['liner','#0b090c',{force:1}],['flottant','#ffffff',{force:1}]]],
  ['neon','Néon',[['aile-ouverte','#2aff8a',{matiere:'brillant',force:1,epaisseur:.4}],['liner-bas','#ff3aa8',{matiere:'brillant',force:1}]]],
  ['boucles-or','Boucles d’or',[['boucle','#d9a22e',{matiere:'metal',force:1,epaisseur:.45}],['liner-fin','#1a0e08',{force:1}]]],
  ['kohl-fondu','Khôl fondu',[['kohl','#120e12',{force:.95,epaisseur:.5,flou:.35}]]],
  ['vague-mer','Vague',[['vague-pli','#2f6fd0',{matiere:'metal',force:1,epaisseur:.4}],['liner','#12246a',{force:1}]]],
  ['larme','Larme',[['larme-trait','#0b090c',{force:1,longueur:.3}],['liner-fin','#0b090c',{force:1}]]]]],
 ['cils',[
  ['mascara-noir','Mascara noir',[],{couleur:'#0b090c',forme:'volume'}],['mascara-brun','Mascara brun',[],{couleur:'#4a2a1c',forme:'longs'}],
  ['mascara-bleu','Mascara bleu',[],{couleur:'#1f4ad0',forme:'eventail'}],['mascara-blanc','Givrés',[],{couleur:'#f4f8ff',forme:'scene'}],
  ['pointes-or','Pointes dorées',[],{couleur:'#1a0e08',couleur2:'#e8b83a',forme:'scene'}],['pointes-roses','Pointes roses',[],{couleur:'#3a0a2a',couleur2:'#ff6ab0',forme:'poupee'}],
  ['vert-emeraude','Émeraude',[],{couleur:'#0a7a4a',forme:'chat'}],['poupee-dessinee','Poupée dessinée',[['cils-dessines','#0b090c',{force:1}]],{couleur:'#0b090c',forme:'poupee'}],
  ['soleil-cils','Rayons peints',[['cils-haut','#d9a22e',{matiere:'metal',force:1}]],{couleur:'#2a1408',forme:'eventail'}]]],
 ['sourcils',[
  ['teinte-brune','Brun dessiné',[['sourcil','#3a221a',{force:.6}]],{couleur:'#3a221a',force:.8}],['blonds','Blonds',[],{couleur:'#c8a060'}],['blancs','Blancs',[],{couleur:'#f4f4f8'}],
  ['rouges','Rouges',[['sourcil','#a81c14',{force:.5}]],{couleur:'#b81c14'}],['bleu-violet','Bleu et violet',[['sourcil','#2f5ad0',{couleur2:'#8a3fb0',force:.5}]],{couleur:'#2f5ad0',couleur2:'#8a3fb0'}],
  ['soulignes-or','Soulignés d’or',[['sourcil-dessus','#d9a22e',{matiere:'metal',force:1}]]],['pointus','Pointus',[['sourcil-pointe','#0b090c',{force:1}]],{couleur:'#0b090c'}],['perles','Perlés',[['sourcil-points','#ffffff',{matiere:'brillant',force:1}]]]]],
 ['joues',[
  ['rose-frais','Rose frais',[['blush-rond','#e86a80',{force:.5}]]],['peche','Pêche',[['blush-etire','#f08a5a',{force:.5}],['pommette','#ffe0c0',{matiere:'satine',force:.5}]]],
  ['sculpte','Sculpté',[['creux-joue','#6a3a2a',{force:.45}],['blush-etire','#c0584a',{force:.35}],['pommette','#ffe8d0',{matiere:'metal',force:.55}]]],
  ['drape-prune','Drapé prune',[['drape','#a83a6a',{couleur2:'#7a4ac0',force:.55}]]],['poupee-joues','Poupée',[['joue-poupee','#e8384a',{force:.8}]]],
  ['amoureux','Amoureux',[['joue-coeur','#e0305a',{force:.75}]]],['chat-joues','Chat',[['joue-moustaches','#0b090c',{force:1}]]],['guerre','Peinture de guerre',[['joue-traits','#b81c14',{force:.95}]]],
  ['lueur','Lueur glacée',[['pommette','#e0f0ff',{matiere:'paillettes',force:.8,taille:.6}],['joue-tempe','#c0d8ff',{force:.4}]]],['ete','Coup de soleil',[['soleil','#e0584a',{force:.5}]]]]],
 ['teint',[
  ['rousseurs-look','Taches de rousseur',[['rousseurs','#7a3a1c',{force:.9,taille:.45}]]],['lumiere','Lumière',[['nez','#fff0e0',{matiere:'satine',force:.4}],['front','#fff0e0',{matiere:'satine',force:.35}],['menton','#fff0e0',{matiere:'satine',force:.3}]]],
  ['porcelaine','Porcelaine',[['visage','#f6eeea',{force:.65}]]],['loup-noir','Loup noir',[['loup','#0b090c',{force:.95}]]],['bicolore','Bicolore',[['visage','#f2ecec',{force:.8}],['demi','#0b090c',{force:.85}]]],
  ['tigre-look','Tigre',[['visage','#f08a2a',{force:.7}],['bas-visage','#ffffff',{force:.6,hauteur:.25,flou:.8}],['tigre','#0b090c',{force:.95}],['nez-bout','#1a0e0c',{force:.9}]]],
  ['leopard-look','Léopard',[['contour-visage','#d9a24a',{force:.7}],['leopard','#2a1408',{force:.9}]]],['larmes-noires','Larmes noires',[['coulures','#0b090c',{force:.95}]]],
  ['fissure-or','Porcelaine fêlée',[['visage','#f0ebe4',{force:.7}],['fissures','#d9a22e',{matiere:'metal',force:1}]]],['bande-rouge','Bande rouge',[['bande-verticale','#c01c14',{force:.9}]]]]],
 ['levres',[
  ['rouge-classique','Rouge',[['rouge','#b0101c',{matiere:'satine',force:.95}]]],['nude','Nude',[['rouge','#b87868',{force:.7}],['levres-reflet','#ffffff',{force:.35}]]],
  ['gloss-rose','Rose brillant',[['rouge','#f07a9a',{matiere:'brillant',force:.75}]]],['mordues','Mordues',[['levres-centre','#c01c3a',{force:.85,flou:.7}]]],
  ['ombre','Ombré',[['rouge','#4a0a1a',{force:.95}],['levres-centre','#e8304a',{matiere:'brillant',force:.95}]]],['noires','Noires',[['rouge','#0e0a0e',{matiere:'brillant',force:.95}]]],
  ['or-levres','Dorées',[['rouge','#d9a22e',{matiere:'metal',force:.95}]]],['paillettes-roses','Pailletées',[['rouge','#e0409a',{matiere:'paillettes',force:.95}]]],
  ['bicolores','Bicolores',[['levres-haut','#8a3fb0',{force:.95}],['levres-bas','#e0409a',{force:.95}]]],['coeur-levres','Petit cœur',[['rouge','#f0d8d0',{force:.6}],['levres-coeur','#c0101c',{force:1}]]],
  ['trois-tons','Trois tons',[['rouge','#ffc83a',{couleur2:'#f0503a',couleur3:'#a01a7a',sens:'horizontal',matiere:'satine',force:.95}]]],['rayees','Rayées',[['rouge','#ffffff',{force:.9}],['levres-rayures','#c0101c',{force:1}]]]]],
 ['motifs',[
  ['flocons','Flocons',[['flocon','#ffffff',{matiere:'metal',force:1,x:57,z:69,taille:.4}],['flocon','#bfe2ff',{matiere:'metal',force:1,x:49,z:59,taille:.2}]]],
  ['strass-look','Strass',[['rang-strass','#dff0ff',{force:1}],['strass','#ffffff',{force:1,x:52,z:85,taille:.2}]]],['etoiles','Étoiles',[['trois-etoiles','#ffd86a',{matiere:'metal',force:1,x:56,z:72,taille:.5}]]],
  ['fleurs','Fleurs',[['rose','#e0406a',{force:1,x:57,z:72,taille:.36}],['branche','#4a9a4a',{force:1,x:50,z:59,taille:.42}]]],['papillon-look','Papillon',[['papillon','#2f6fd0',{couleur2:'#8a4ae0',matiere:'metal',force:1,x:56,z:72,taille:.55}]]],
  ['arabesques','Arabesques',[['arabesque','#d9a22e',{matiere:'metal',force:1,x:0,z:118,taille:.5}],['arabesque','#d9a22e',{matiere:'metal',force:1,x:62,z:86,taille:.45,angle:-.3}]]],
  ['dentelle-look','Dentelle',[['dentelle','#0b090c',{force:1,x:54,z:74,taille:.7,angle:-.1}]]],['confettis','Confettis',[['semis','#ff6ab0',{couleur2:'#ffd02a',couleur3:'#3ab0ff',matiere:'mat',force:1,taille:.8,epaisseur:.55}]]]]]
].flatMap(([partie,l])=>l.map(([id,nom,calques,poils],i)=>({...lireMaquillage({id:partie+'-'+id,nom,prix:20+10*(i%6),rarete:i%6>3?'rare':'commun',calques:calques.map(([forme,couleur,plus])=>nouveauCalque(forme,couleur,plus)),...(poils?{[partie]:poils}:{})}),partie})));
return {PARTIES,LOOKS,partieDe,extraire,estVide,placeDe,remplacerPartie,OUTILS,SENS_FARD,LIMITES,centreFard,aReflet,tournerTeintes,MATIERES,ZONES_FARD,REGLAGES_FARD,FORMES_FARD,formeFard,rayonMotif,nouveauCalque,lireCalque,lireMaquillage,MAQUILLAGES,RARETES,COTES,CALQUES_MAX,POINTS_MAX,PAUPIERE_HAUT,PAUPIERE_BAS};
})();
