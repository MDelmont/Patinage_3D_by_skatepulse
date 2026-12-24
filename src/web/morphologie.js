// Corps : hauteur, corpulence et proportions. Rien ici ne touche à l'écran.
// Le départ est une silhouette neutre. Aucune catégorie : chaque curseur va librement d'un bout à l'autre.
// Deux parties : la forme du corps au repos, puis l'adaptation de chaque pose au gabarit.
const HAUTEUR=166,HAUTEURS=[125,200];
const CURSEURS_CORPS=[
 {groupe:'Gabarit',reglages:[['corpulence','Corpulence','Mince','Ronde'],['muscles','Muscles','Discrets','Marqués'],['jambes','Longueur des jambes','Courtes','Longues']]},
 {groupe:'Haut du corps',reglages:[['epaules','Épaules','Étroites','Larges'],['poitrine','Poitrine','Plate','Forte'],['bras','Bras','Fins','Épais']]},
 {groupe:'Milieu et bas du corps',reglages:[['taille','Tour de taille','Marqué','Droit'],['ventre','Ventre','Plat','Rond'],['hanches','Hanches','Étroites','Larges'],['fessier','Fessier','Plat','Rond'],['cuisses','Cuisses','Fines','Épaisses'],['mollets','Mollets','Fins','Épais']]}
];
const REGLAGES_CORPS=CURSEURS_CORPS.flatMap(g=>g.reglages.map(r=>r[0]));
// Points de départ, numérotés comme les visages. Les curseurs partent ensuite de là.
const SILHOUETTES=[
 {id:'s1',corps:{}},
 {id:'s2',corps:{hauteur:174,corpulence:-.6,jambes:.6,epaules:-.1}},
 {id:'s3',corps:{hauteur:158,corpulence:.15,hanches:.6,cuisses:.45,taille:-.5,poitrine:.35,fessier:.4}},
 {id:'s4',corps:{hauteur:182,muscles:.75,epaules:.8,taille:.35,bras:.35,poitrine:-.2,hanches:-.3}},
 {id:'s5',corps:{hauteur:164,corpulence:.6,ventre:.3,poitrine:.3}},
 {id:'s6',corps:{hauteur:172,corpulence:.95,taille:.3,ventre:.55,epaules:.3,hanches:.25}},
 {id:'s7',corps:{hauteur:152,corpulence:-.35,muscles:.35,jambes:-.2}},
 {id:'s8',corps:{hauteur:168,corpulence:.25,muscles:.8,cuisses:.6,fessier:.5,mollets:.4}},
 {id:'s9',corps:{hauteur:192,corpulence:-.3,jambes:.4,epaules:.45,taille:.3}},
 {id:'s10',corps:{hauteur:132,corpulence:-.25,jambes:-.5,epaules:-.5,poitrine:-1,hanches:-.5,taille:.5}}
];
function lireCorps(o){
 if(!o||typeof o!=='object')return null;const r={};
 if(Number.isFinite(o.hauteur)){const h=Math.round(Math.max(HAUTEURS[0],Math.min(HAUTEURS[1],o.hauteur)));if(h!==HAUTEUR)r.hauteur=h}
 for(const k of REGLAGES_CORPS)if(Number.isFinite(o[k])){const v=Math.max(-1,Math.min(1,Math.round(o[k]*100)/100));if(v)r[k]=v}
 return Object.keys(r).length?r:null;
}
const lisse=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
// Valeur entre des repères [position, a, b, …], en douceur.
function repere(cles,x,out){
 let i=0;const n=cles.length;if(x<=cles[0][0]){for(let k=0;k<out.length;k++)out[k]=cles[0][k+1];return out}
 while(i<n-2&&x>cles[i+1][0])i++;const a=cles[i],b=cles[i+1],t=lisse(a[0],b[0],x);for(let k=0;k<out.length;k++)out[k]=a[k+1]+(b[k+1]-a[k+1])*t;return out;
}
// Corps d'origine : hauteur, demi-largeur, demi-profondeur, milieu. Mètres, depuis le bassin. Voir figure.py.
const TRONC=[[-.10,.160,.110,.010],[.002,.167,.113,.009],[.049,.162,.109,.007],[.106,.142,.094,.003],[.174,.113,.083,0],[.208,.112,.084,.001],[.262,.123,.093,0],[.304,.139,.108,-.009],[.35,.152,.117,-.014],[.382,.158,.113,-.012],[.415,.164,.099,-.005],[.442,.19,.088,.001],[.465,.181,.079,.003],[.485,.132,.068,.007],[.498,.08,.056,.005],[.60,.05,.05,0]];
const JAMBE=[[-.08,.081,.096,.008],[.016,.081,.096,.008],[.09,.082,.09,-.004],[.171,.078,.081,-.008],[.26,.066,.071,-.011],[.336,.055,.061,-.008],[.434,.049,.055,-.002],[.524,.049,.053,.01],[.608,.055,.059,.016],[.667,.05,.052,.016],[.743,.037,.039,.01],[.86,.034,.034,0]];
const BRAS=[[-.05,.057,.058,0],[.016,.057,.058,0],[.087,.052,.051,.003],[.165,.0445,.045,.002],[.223,.037,.038,.001],[.31,.035,.036,0],[.36,.039,.039,0],[.466,.026,.029,0],[.54,.024,.024,0]];
const OS_TRONC=[0,1],OS_JAMBES=[2,3,7,9,10,14],OS_BRAS=[4,5,11,12];
// Épaisseurs ajoutées, en mètres, pour un corps donné.
function formeCorps(corps){
 const c=corps||{},v=k=>c[k]||0,g=Math.max(0,v('corpulence')),t=Math.max(0,-v('corpulence')),m=v('muscles');
 const carrure=.005+.020*v('epaules')+.004*g+.005*Math.max(0,m),hanche=-.004+.040*g-.010*t+.020*v('hanches');
 // Côté, devant, derrière.
 const tronc=[
  [-.05,hanche,.030*g-.006*t,.034*g-.010*t],[.02,hanche,.040*g-.008*t,.036*g-.010*t],
  [.10,.004+.048*g-.010*t+.012*v('hanches')+.006*v('taille'),.052*g-.010*t+.004*v('taille'),.028*g-.006*t],
  [.19,.012+.054*g-.008*t+.018*v('taille'),.004+.056*g-.010*t+.010*v('taille'),.004+.028*g-.004*t+.005*v('taille')],
  [.35,.002+.032*g-.009*t+.009*m+.35*carrure,.026*g-.008*t+.006*m,.022*g-.007*t+.008*m],
  [.445,carrure+.006*g-.003*t,.012*g-.004*t+.003*m,.014*g-.004*t+.006*m],[.475,.6*carrure+.004*g,.005*g,.008*g+.004*m],[.498,0,0,0]];
 // Dehors, dedans, devant, derrière.
 const cu=.012*v('cuisses'),mo=.009*v('mollets'),jambe=[
  [-.02,hanche,0,.030*g-.006*t,.030*g-.010*t],[.06,hanche,.004*g-.002*t,.030*g-.006*t+.4*cu,.028*g-.010*t+.4*cu],
  [.19,.028*g-.009*t+.010*m+cu+.004*v('hanches'),.010*g-.008*t+.004*m+.5*cu,.024*g-.008*t+.011*m+cu,.022*g-.008*t+.008*m+cu],
  [.43,.011*g-.004*t,.008*g-.004*t,.009*g-.003*t,.009*g-.003*t],[.61,.014*g-.006*t+.007*m+mo,.012*g-.006*t+.005*m+.8*mo,.006*g-.003*t+.002*m+.3*mo,.015*g-.007*t+.010*m+mo],
  [.76,.005*g-.002*t,.005*g-.002*t,.004*g,.005*g-.002*t],[.83,0,0,0,0]];
 const b=.009*v('bras'),bras=[[-.02,.009*g-.004*t+.007*m],[.13,.020*g-.008*t+.010*m+b],[.29,.008*g-.004*t+.3*b],[.36,.010*g-.005*t+.005*m+.6*b],[.49,.002*g-.001*t],[.53,0]];
 return {tronc,jambe,bras,carrure,epaule:.50-.14*m,ventre:.034*v('ventre')+.012*g,poitrine:.034*Math.max(0,v('poitrine'))+.013*Math.min(0,v('poitrine')),fessier:.024*v('fessier')};
}
const bosse=(x,s)=>Math.exp(-x*x/(s*s));
const PT=[0,0,0],D3=[0,0,0],D4=[0,0,0,0],D1=[0];
function champTronc(f,x,y,z,o){
 repere(TRONC,z,PT);repere(f.tronc,z,D3);const u=x/PT[0],w=(y-PT[2])/PT[1],av=lisse(-.15,-.75,w),ar=lisse(.15,.75,w);
 o[0]=u*D3[0];o[1]=w*(w<0?D3[1]:D3[2]);o[2]=0;
 if(f.ventre)o[1]-=av*f.ventre*bosse(x,.095)*bosse(z-.085,.080);
 if(f.poitrine){const q=av*f.poitrine*bosse(Math.abs(x)-.066,.048)*bosse(z-.335,.052);o[1]-=q;o[2]-=.18*Math.max(0,q)}
 if(f.fessier)o[1]+=ar*f.fessier*bosse(Math.abs(x)-.072,.055)*bosse(z+.02,.070);
}
function champJambe(f,x,y,z,o){
 const s=x<0?-1:1;repere(JAMBE,-z,PT);repere(f.jambe,-z,D4);const u=(s*x-.085)/PT[0],w=(y-PT[2])/PT[1];
 o[0]=s*u*(u>0?D4[0]:D4[1]);o[1]=w*(w<0?D4[2]:D4[3]);o[2]=0;
 if(f.fessier)o[1]+=lisse(.15,.75,w)*f.fessier*bosse(Math.abs(x)-.072,.055)*bosse(z+.02,.070);
}
function champBras(f,x,y,z,o){
 const s=x<0?-1:1,d=.447-z;repere(BRAS,d,PT);repere(f.bras,d,D1);o[0]=(x-s*.175)/PT[0]*D1[0];o[1]=(y-PT[2])/PT[1]*D1[0];
 // Haut du bras aplati : l'épaule prolonge le buste au lieu de former une boule.
 const haut=Math.max(0,z-.435);o[2]=-haut*haut/(haut+.012)*f.epaule;
}
const CHAMPS=(()=>{const l=[];for(const i of OS_TRONC)l[i]=champTronc;for(const i of OS_JAMBES)l[i]=champJambe;for(const i of OS_BRAS)l[i]=champBras;return l})();
// Donne sa forme au maillage. source et cible : 15 nombres par sommet. Têtes, mains et patins restent tels quels.
function modelerCorps(source,cible,corps){
 const f=formeCorps(corps),a=[0,0,0],b=[0,0,0],r=[0,0,0],J=new Float64Array(9),h=5e-4;
 for(let i=0;i<source.length;i+=15){
  const A=CHAMPS[source[i+12]],B=CHAMPS[source[i+13]],p=source[i+14];if(!A&&!B)continue;
  const x=source[i],y=source[i+1],z=source[i+2];
  const total=(x,y,z,o)=>{o[0]=o[1]=o[2]=0;if(A&&p>0){A(f,x,y,z,b);for(let k=0;k<3;k++)o[k]+=p*b[k]}if(B&&p<1){B(f,x,y,z,b);for(let k=0;k<3;k++)o[k]+=(1-p)*b[k]}};
  total(x,y,z,r);
  for(let e=0;e<3;e++){total(x+(e===0?h:0),y+(e===1?h:0),z+(e===2?h:0),a);for(let k=0;k<3;k++)J[3*k+e]=(a[k]-r[k])/h+(k===e?1:0)}
  for(let k=0;k<3;k++)cible[i+k]=source[i+k]+r[k];
  const n=source[i+3],m=source[i+4],q=source[i+5];
  const nx=(J[4]*J[8]-J[5]*J[7])*n+(J[5]*J[6]-J[3]*J[8])*m+(J[3]*J[7]-J[4]*J[6])*q,ny=(J[2]*J[7]-J[1]*J[8])*n+(J[0]*J[8]-J[2]*J[6])*m+(J[1]*J[6]-J[0]*J[7])*q,nz=(J[1]*J[5]-J[2]*J[4])*n+(J[2]*J[3]-J[0]*J[5])*m+(J[0]*J[4]-J[1]*J[3])*q,l=Math.hypot(nx,ny,nz)||1;
  cible[i+3]=nx/l;cible[i+4]=ny/l;cible[i+5]=nz/l;
 }
 return cible;
}

// --- Poses. Une pose : 17 os × 10 nombres (position, rotation, échelle), dans le monde. ---
// Mesures du squelette d'origine. La tête grandit moins vite que le corps : un petit gabarit garde une tête presque normale.
const OS={bassin:0,buste:1,tete:16,cotes:[{s:1,cuisse:2,jambe:3,bras:4,avant:5,main:6,genou:7,patin:8},{s:-1,cuisse:9,jambe:10,bras:11,avant:12,main:13,genou:14,patin:15}]};
const LONG={cuisse:.438,jambe:.424,bras:.288,avant:.25};
function gabaritDe(corps){
 const h=(corps?.hauteur||HAUTEUR)/100,jambes=1+.06*(corps?.jambes||0),tete=(h/(HAUTEUR/100))**.35,k=(h-.186*tete)/(.862*jambes+.612);
 return {k,tete,jambes,forme:formeCorps(corps)};
}
const melange=(a,b,t)=>a+(b-a)*t;
function qTourne(P,i,x,y,z,o){
 const a=P[i],b=P[i+1],c=P[i+2],w=P[i+3],u=2*(b*z-c*y),v=2*(c*x-a*z),t=2*(a*y-b*x);o[0]=x+w*u+b*t-c*v;o[1]=y+w*v+c*u-a*t;o[2]=z+w*t+a*v-b*u;return o;
}
const qInverse=(P,i,x,y,z,o)=>{QI[0]=-P[i];QI[1]=-P[i+1];QI[2]=-P[i+2];QI[3]=P[i+3];return qTourne(QI,0,x,y,z,o)};
const QI=[0,0,0,1],QR=[0,0,0,1];
// Ajoute à l'os i la plus petite rotation de a vers b, en part t.
function qSuit(P,i,a,b,t=1){
 const la=Math.hypot(...a),lb=Math.hypot(...b);if(la<1e-9||lb<1e-9)return;
 let x=(a[1]*b[2]-a[2]*b[1])/la/lb,y=(a[2]*b[0]-a[0]*b[2])/la/lb,z=(a[0]*b[1]-a[1]*b[0])/la/lb,w=1+(a[0]*b[0]+a[1]*b[1]+a[2]*b[2])/la/lb;if(w<1e-6)return;
 let n=1/Math.hypot(x,y,z,w);x*=n*t;y*=n*t;z*=n*t;w=1+(w*n-1)*t;n=1/Math.hypot(x,y,z,w);x*=n;y*=n;z*=n;w*=n;
 const p=P[i],q=P[i+1],r=P[i+2],s=P[i+3];P[i]=w*p+x*s+y*r-z*q;P[i+1]=w*q+y*s+z*p-x*r;P[i+2]=w*r+z*s+x*q-y*p;P[i+3]=w*s-x*p-y*q-z*r;
}
// Articulation du milieu entre a et b, du côté de pole. Au-delà de la portée, b est ramené.
function plier(a,b,pole,l1,l2,o){
 let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];const l=Math.hypot(dx,dy,dz)||1e-9,d=Math.max(Math.abs(l1-l2)+1e-4,Math.min(l,(l1+l2)*.99999));dx/=l;dy/=l;dz/=l;
 if(Math.abs(d-l)>1e-9){b[0]=a[0]+dx*d;b[1]=a[1]+dy*d;b[2]=a[2]+dz*d}
 let u=pole[0]-a[0],v=pole[1]-a[1],w=pole[2]-a[2];const p=u*dx+v*dy+w*dz;u-=p*dx;v-=p*dy;w-=p*dz;const n=Math.hypot(u,v,w)||1e-9,m=(d+(l1*l1-l2*l2)/d)/2,e=Math.sqrt(Math.max(0,l1*l1-m*m))/n;
 o[0]=a[0]+dx*m+u*e;o[1]=a[1]+dy*m+v*e;o[2]=a[2]+dz*m+w*e;return o;
}
const V1=[0,0,0],V2=[0,0,0],V3=[0,0,0],V4=[0,0,0];
// Écarte un point du tronc de ce que le corps a pris en épaisseur. L'effet s'éteint en s'éloignant.
function ecarter(P0,f,x,y,z,epais,o){
 o[0]=o[1]=o[2]=0;let vu=0;
 for(const j of OS_TRONC){
  const i=10*j,q=qInverse(P0,i+3,x-P0[i],y-P0[i+1],z-P0[i+2],V1),h=q[2]+(j?.227:0),part=j?lisse(.045,.327,h):1-lisse(.045,.327,h);if(part<=0)continue;
  const zc=Math.max(-.05,Math.min(.46,h)),fin=(1-lisse(.47,.62,h))*lisse(-.32,-.10,h);if(fin<=0)continue;
  repere(TRONC,zc,PT);repere(f.tronc,zc,D3);const u=q[0]/PT[0],w=(q[1]-PT[2])/PT[1],r=Math.hypot(u,w)||1e-9,k=Math.min(1,1/r),pres=fin*part*Math.exp(-Math.max(0,r-1)*.13/.10);
  // Le ventre et la poitrine poussent aussi les bras posés devant.
  const devant=lisse(-.15,-.75,w*k),bossu=devant*(f.ventre*bosse(q[0],.12)*bosse(zc-.085,.09)+Math.max(0,f.poitrine)*bosse(Math.abs(q[0])-.066,.07)*bosse(zc-.335,.065));
  qTourne(P0,i+3,pres*u*k*(D3[0]+epais),pres*(w*k*((w<0?D3[1]:D3[2])+epais)-bossu),0,V2);
  o[0]+=V2[0];o[1]+=V2[1];o[2]+=V2[2];vu+=pres;
 }
 return vu;
}
const ORIGINE=new Float64Array(170);
// appui : centre au sol (x,y), part du poids à gauche, puis contact de chaque pied (0 à 1).
// Le corps grandit autour de l'appui : la lame qui porte garde sa trace, et tout ce qui se touche reste en contact.
function adapterPose(P,appui,g){
 const O=ORIGINE;O.set(P);const {k,tete,jambes,forme}=g,kj=k*jambes,[cx,cy,gauche,tG,tD]=appui,contact=[tG,tD];
 const au=(j,o)=>{o[0]=O[10*j];o[1]=O[10*j+1];o[2]=O[10*j+2];return o},sol=(x,y,z,o)=>{o[0]=cx+k*(x-cx);o[1]=cy+k*(y-cy);o[2]=k*z;return o};
 // Bassin : porté par la jambe d'appui.
 const B=[0,0,0];sol(O[0],O[1],O[2],B);
 OS.cotes.forEach((c,n)=>{const p=n?1-gauche:gauche;for(let e=0;e<3;e++)B[e]+=p*k*(jambes-1)*(O[10*c.cuisse+e]-O[10*c.patin+e])});
 // Deux pieds très écartés avec des jambes courtes : le bassin descend juste assez pour que les lames restent posées.
 for(let tour=0;tour<8;tour++)OS.cotes.forEach((c,n)=>{
  if(!contact[n])return;let l=0;for(let e=0;e<3;e++){V4[e]=B[e]+k*(O[10*c.cuisse+e]-O[e]);V3[e]=(e<2?(e?cy:cx)+k*(O[10*c.patin+e]-(e?cy:cx)):k*O[10*c.patin+2])-V4[e];l+=V3[e]*V3[e]}
  l=Math.sqrt(l);const trop=l-kj*(LONG.cuisse+LONG.jambe)*.9995;if(trop>0)for(let e=0;e<3;e++)B[e]+=V3[e]/l*trop*contact[n];
 });
 const suit=(j,o)=>{for(let e=0;e<3;e++)o[e]=B[e]+k*(O[10*j+e]-O[e]);return o},pose=(j,q)=>{P[10*j]=q[0];P[10*j+1]=q[1];P[10*j+2]=q[2]};
 for(let j=0;j<17;j++){const t=j===OS.tete?tete:k;for(let e=7;e<10;e++)P[10*j+e]=O[10*j+e]*t}
 for(const j of [OS.bassin,OS.buste,OS.tete])pose(j,suit(j,V4));
 // Prises : une main tout près d'un patin ou d'un tibia y reste attachée.
 const prise=[[0,0],[0,0]],paume=[[0,0,0],[0,0,0]];
 OS.cotes.forEach((c,m)=>{const i=10*c.main;qTourne(O,i+3,0,0,-.075,paume[m]);for(let e=0;e<3;e++)paume[m][e]+=O[i+e];
  OS.cotes.forEach((d,n)=>{
   const a=10*d.patin;let r=9;const seg=(x0,y0,z0,x1,y1,z1)=>{const p=paume[m],dx=x1-x0,dy=y1-y0,dz=z1-z0,t=Math.max(0,Math.min(1,((p[0]-x0)*dx+(p[1]-y0)*dy+(p[2]-z0)*dz)/(dx*dx+dy*dy+dz*dz)));r=Math.min(r,Math.hypot(p[0]-x0-t*dx,p[1]-y0-t*dy,p[2]-z0-t*dz))};
   qTourne(O,a+3,0,-.13,-.10,V1);qTourne(O,a+3,0,.09,-.10,V2);seg(O[a]+V1[0],O[a+1]+V1[1],O[a+2]+V1[2],O[a]+V2[0],O[a+1]+V2[1],O[a+2]+V2[2]);
   const q=10*d.jambe;seg(O[a],O[a+1],O[a+2],.4*O[a]+.6*O[q],.4*O[a+1]+.6*O[q+1],.4*O[a+2]+.6*O[q+2]);prise[m][n]=1-lisse(.13,.24,r);
  })});
 // Jambes.
 OS.cotes.forEach((c,n)=>{
  const h=suit(c.cuisse,[0,0,0]),a=au(c.patin,[0,0,0]),h0=au(c.cuisse,[0,0,0]),g0=au(c.jambe,[0,0,0]),b=[0,0,0],tenu=Math.max(prise[0][n],prise[1][n])*(1-contact[n]);
  sol(...a,V3);for(let e=0;e<3;e++){const libre=h[e]+kj*(a[e]-h0[e]),pris=B[e]+k*(a[e]-O[e]);b[e]=melange(melange(libre,pris,tenu),V3[e],contact[n])}
  b[2]=Math.max(b[2],k*Math.min(a[2],.146));
  const pole=[0,1,2].map(e=>h[e]+kj*(g0[e]-h0[e])),K=[0,0,0],ecart=Math.hypot(...pole.map((v,e)=>v+kj*(a[e]-g0[e])-b[e]));
  // Jambe presque tendue : le genou garde le côté de la figure d'origine.
  // Jambe libre en bout de portée : elle finit de se tendre en douceur.
  if(ecart>1e-7&&contact[n]<1){const L=kj*(LONG.cuisse+LONG.jambe),l=Math.hypot(b[0]-h[0],b[1]-h[1],b[2]-h[2])/L;if(l>.94){const r=1+((1-.06*Math.exp(-(l-.94)/.06))/l-1)*Math.min(1,ecart/.03)*(1-contact[n]);for(let e=0;e<3;e++)b[e]=h[e]+(b[e]-h[e])*r}}
  if(ecart<1e-7)for(let e=0;e<3;e++)K[e]=pole[e];else plier(h,b,poleMembre(O,c.cuisse,c.jambe,pole,Math.min(.012,ecart),-1),kj*LONG.cuisse,kj*LONG.jambe,K);
  const u0=g0.map((v,e)=>v-h0[e]),u1=K.map((v,e)=>v-h[e]),w0=a.map((v,e)=>v-g0[e]),w1=b.map((v,e)=>v-K[e]);
  qSuit(P,10*c.cuisse+3,u0,u1);qSuit(P,10*c.jambe+3,w0,w1);qSuit(P,10*c.genou+3,u0,u1,.5);qSuit(P,10*c.genou+3,w0,w1,.5);
  pose(c.cuisse,h);pose(c.jambe,K);pose(c.genou,K);pose(c.patin,b);for(const j of [c.cuisse,c.jambe,c.genou])P[10*j+9]=O[10*j+9]*kj;
 });
 // Bras : ils partent de l'épaule élargie et contournent le corps.
 const X=qTourne(O,10*OS.buste+3,1,0,0,[0,0,0]);
 OS.cotes.forEach((c,m)=>{
  const e0=au(c.bras,[0,0,0]),c0=au(c.avant,[0,0,0]),m0=au(c.main,[0,0,0]),lat=q=>{let s=0;for(let e=0;e<3;e++)s+=(q[e]-O[10+e])*X[e];return lisse(0,.17,c.s*s)};
  const E=suit(c.bras,[0,0,0]);for(let e=0;e<3;e++)E[e]+=k*c.s*forme.carrure*X[e];
  const vers=(q,j,epais)=>{const r=suit(j,[0,0,0]),l=lat(q);ecarter(O,forme,...q,epais,V3);for(let e=0;e<3;e++)r[e]+=k*(V3[e]*(1-.35*l)+c.s*forme.carrure*l*X[e]);return r};
  const C=vers(c0,c.avant,repere(forme.bras,.29,D1)[0]),W=vers(m0,c.main,repere(forme.bras,.49,D1)[0]);
  const [pg,pd]=prise[m],p=Math.max(pg,pd);
  if(p>0){const n=pg>=pd?0:1,d=OS.cotes[n].patin;for(let e=0;e<3;e++)W[e]=melange(W[e],P[10*d+e]+k*(m0[e]-O[10*d+e]),p)}
  // Un bras tendu garde son ouverture : le coude ne peut pas basculer.
  {const l0=Math.hypot(m0[0]-e0[0],m0[1]-e0[1],m0[2]-e0[2]),l=Math.hypot(W[0]-E[0],W[1]-E[1],W[2]-E[2])||1e-9,r=1+(k*l0/l-1)*lisse(.88,.97,l0/(LONG.bras+LONG.avant))*(1-p);for(let e=0;e<3;e++)W[e]=E[e]+(W[e]-E[e])*r}
  const K=[0,0,0];plier(E,W,C,k*LONG.bras,k*LONG.avant,K);
  const u0=c0.map((v,e)=>v-e0[e]),u1=K.map((v,e)=>v-E[e]),w0=m0.map((v,e)=>v-c0[e]),w1=W.map((v,e)=>v-K[e]);
  qSuit(P,10*c.bras+3,u0,u1);qSuit(P,10*c.avant+3,w0,w1);qSuit(P,10*c.main+3,w0,w1,1-p);
  pose(c.bras,E);pose(c.avant,K);pose(c.main,W);
 });
 return P;
}
// Côté du pli : l'axe de l'articulation d'origine sert quand le membre est tendu, pour ne jamais basculer.
function poleMembre(O,haut,bas,pole,force,signe){
 const f=qTourne(O,10*haut+3,0,signe,0,[0,0,0]),n=qTourne(O,10*bas+3,0,signe,0,[0,0,0]);return pole.map((v,e)=>v+force*(f[e]+n[e]));
}
// Appuis de tout un parcours : centre et poids, adoucis entre deux pieds et reliés pendant les vols.
function appuisParcours(frames){
 const n=frames.length,brut=frames.map(f=>{const [a,b]=f.contacts;return a&&b?[(a[0]+b[0])/2,(a[1]+b[1])/2,.5]:a?[a[0],a[1],1]:b?[b[0],b[1],0]:null});
 let i=0;while(i<n){if(brut[i]){i++;continue}let j=i;while(j<n&&!brut[j])j++;const a=brut[i-1]||brut[j]||[frames[i].x,frames[i].y,.5],b=brut[j]||a;for(let q=i;q<j;q++){const t=lisse(i-1,j,q);brut[q]=a.map((v,e)=>melange(v,b[e],t))}i=j}
 const R=24;
 // Un pied planté, comme la pointe avant l'envol, commande l'appui dès avant son contact : il ne glisse pas.
 const force=new Float32Array(n),ancre=new Float64Array(2*n);
 for(const p of [0,1]){
  const lent=q=>{const c=frames[q]?.contacts[p];if(!c)return 0;const a=frames[q-1]?.contacts[p]||c,b=frames[q+1]?.contacts[p]||c,m=(frames[q-1]?.contacts[p]?1:0)+(frames[q+1]?.contacts[p]?1:0);return m?1-lisse(.25,.8,Math.hypot(b[0]-a[0],b[1]-a[1])*100/m):0};
  const l=frames.map((_,q)=>lent(q));
  for(const sens of [1,-1]){let d=1e9,c=null,v=0;for(let e=0;e<n;e++){const q=sens>0?e:n-1-e;if(l[q]>.02){d=0;c=frames[q].contacts[p];v=l[q]}else d++;
   if(!c||d>2*R||sens<0&&!d)continue;const w=v*(d?Math.pow(1-lisse(R,2*R+1,d),2)*(frames[q].contacts[p]?.3:1):1)*(d?.5+.5*(1-d/(2*R+1)):1.5);force[q]+=w;ancre[2*q]+=w*c[0];ancre[2*q+1]+=w*c[1]}}
 }
 for(let q=0;q<n;q++)if(force[q]>0){const t=Math.min(1,force[q]*2);for(let e=0;e<2;e++)brut[q][e]=melange(brut[q][e],ancre[2*q+e]/force[q],t)}
 const poids=Array.from({length:2*R+1},(_,q)=>.5+.5*Math.cos(Math.PI*(q-R)/(R+1))),somme=poids.reduce((a,b)=>a+b,0);
 // Au bord d'un contact, le pied rejoint la glace un peu avant et la quitte un peu après.
 const pres=[0,1].map(p=>{const l=new Float32Array(n);let d=1e9;for(let q=0;q<n;q++){d=frames[q].contacts[p]?0:d+1;l[q]=d}d=1e9;for(let q=n-1;q>=0;q--){d=frames[q].contacts[p]?0:d+1;l[q]=1-lisse(0,16,Math.min(l[q],d))}return l});
 return brut.map((_,q)=>{const r=[0,0,0];for(let e=-R;e<=R;e++){
   // Aux deux bouts, on prolonge en ligne droite : le premier et le dernier appui ne traînent pas.
   const j=q+e,v=j<0?brut[0].map((x,m)=>m<2?2*x-brut[Math.min(n-1,-j)][m]:x):j>=n?brut[n-1].map((x,m)=>m<2?2*x-brut[Math.max(0,2*n-2-j)][m]:x):brut[j];
   for(let m=0;m<3;m++)r[m]+=v[m]*poids[e+R]/somme}
  return [...r,pres[0][q],pres[1][q]]});
}
// Appui d'une image seule, hors parcours : le pied le plus bas porte.
function appuiSeul(P){
 const a=P[10*8+2],b=P[10*15+2],d=(b-a)/.05,g=lisse(-1,1,d),sur=z=>1-lisse(.16,.24,z);return [P[0],P[1],g,sur(a),sur(b)];
}
