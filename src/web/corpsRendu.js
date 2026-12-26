// Affichage du corps réaliste : peau commune avec le visage, tissu, broderies. Les os se mélangent en quaternions duaux :
// une épaule, une hanche ou un poignet qui tourne beaucoup garde son volume.
const corpsReel=await lireCorpsReel(assets.corps),mesurerCou=P=>profilCou(P,visage.index,i=>visage.masques[8*i+7]<.3);corpsReel.couNeutre=mesurerCou(visage.repos);
const doigts=doigtsDuCorps(corpsReel);
const fil={position:new T.BufferAttribute(new Float32Array(3*corpsReel.total),3),normal:new T.BufferAttribute(new Float32Array(3*corpsReel.total),3)};
const geometriePeau=(()=>{
 const g=new T.BufferGeometry();g.setAttribute('position',fil.position);g.setAttribute('normal',fil.normal);g.setAttribute('repos',new T.BufferAttribute(formeReelle(corpsReel,null).position,3));
 g.setAttribute('os',new T.BufferAttribute(Float32Array.from(corpsReel.os4),4));g.setAttribute('poids',new T.BufferAttribute(corpsReel.poids4,4));g.setAttribute('pente',new T.BufferAttribute(corpsReel.pente,3));g.setAttribute('qui',new T.BufferAttribute(corpsReel.qui,2));g.setAttribute('osDoigt',new T.BufferAttribute(doigts.os,4));g.setAttribute('partDoigt',new T.BufferAttribute(doigts.poids,4));g.setIndex(new T.BufferAttribute(corpsReel.tris,1));return g;
})();
const tenueU={tenueC:{value:null},tenueM:{value:null}},tenues=new Map();let geometrieOrne=new T.BufferGeometry(),tenuePortee=null,corpsCourant=null;
// Tenue composée (tenue.js) : distances au bord sur la peau, strass posés, nombres pour le rendu. neuf : 0 tenue du modèle, 1 tenue composée.
const bordsA=new T.BufferAttribute(new Float32Array(3*corpsReel.total),3),bordsB=new T.BufferAttribute(new Float32Array(3*corpsReel.total),3);geometriePeau.setAttribute('bordA',bordsA);geometriePeau.setAttribute('bordB',bordsB);const bordsC=new T.BufferAttribute(new Float32Array(3*corpsReel.total).fill(-1),3);geometriePeau.setAttribute('bordC',bordsC);
const tableau=(n,V)=>({value:Array.from({length:n},()=>new V())}),NT=Object.keys(RANGS_TENUE).length,composeeU={neuf:{value:0},epais:{value:new T.Vector2()},tA:tableau(NT,V),tB:tableau(NT,V),tC:tableau(NT,V),tG:tableau(NT,V),tM:tableau(NT,T.Vector4),tS:tableau(NT,T.Vector4),tH:tableau(NT,T.Vector2)};
let colPorte=null,ornesPoses=null,tenueVoulue=null,tenueCle='',coupeCle='',strassPoses=null,pierres=null;
const mettreTenue=t=>{tenueVoulue=t||null};
const texteCorps=(d,l,h)=>{const t=new T.DataTexture(d,l,h,T.RGBAFormat);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t};
function tenueDe(modele){
 if(!tenues.has(modele)){
  const {tri,jupe,d,o}=reporterTenue(corpsReel,brut(modele)),g=new T.BufferGeometry();
  for(const [k,v,n] of [['position',new Float32Array(3*o.m),3],['normal',new Float32Array(3*o.m),3],['tint',o.teinte,3],['finish',o.finition,3],['os',Float32Array.from(o.os),4],['poids',o.poids,4]])g.setAttribute(k,new T.BufferAttribute(v,n));
  g.setIndex(new T.BufferAttribute(o.index,1));tenues.set(modele,{tri,jupe,o,g,c:texteCorps(d.couleur,d.largeur,d.hauteur),m:texteCorps(d.matiere,d.largeur,d.hauteur)});
 }
 return tenues.get(modele);
}
// Patins et tête seulement : le reste vient du corps réaliste.
const horsCorps=(modele,index)=>{const {classe}=tenueDe(modele).tri,r=[];for(let i=0;i<index.length;i+=3)if(!classe[index[i]]&&!classe[index[i+1]]&&!classe[index[i+2]])r.push(index[i],index[i+1],index[i+2]);return r};
let corpsFormes='',corpsNu=null,couPorte=corpsReel.couNeutre,couVu=0;
// Le cou change avec le visage (âge, forme, curseurs) : le corps se recoud dessus seulement quand c'est le cas.
const sommetsCou=(()=>{const l=[];for(let i=0;i<visage.n;i++)if(visage.repos[3*i+2]<.045&&visage.masques[8*i+7]<.3&&Math.hypot(visage.repos[3*i],visage.repos[3*i+1])<.12)l.push(i);return l})();let couLu=null;
function recoudre(){
 const P=peauVisage.getAttribute('position').array;let ecart=couLu?0:1;if(couLu)for(let k=0;k<sommetsCou.length&&!ecart;k++)for(let e=0;e<3;e++)if(Math.abs(P[3*sommetsCou[k]+e]-couLu[3*k+e])>1e-4)ecart=1;if(!ecart)return;
 couLu=Float32Array.from({length:3*sommetsCou.length},(_,i)=>P[3*sommetsCou[Math.floor(i/3)]+i%3]);couPorte=mesurerCou(P);couVu++;
 if(corpsCourant)porterCorps(modeleBrut,corpsReglage);
}
let corpsReglage=null;
// b : distance au bord du col. Sur les côtés et la nuque, le col reste épais jusqu'au bord, coupé net par la carte
// graphique (COUPE_COL) ; sous le menton, il s'amincit et se referme.
const EPAIS_COL=.0022,COUPE_COL=.556;
function epaisseurCol(y,z,b){const devant=1-lisse(-.030,-.012,y);return EPAIS_COL*lisse(.520,.548,z)*(lisse(.001,.009,b)*devant+lisse(-.016,-.012,b)*(1-devant))}
function epaissir(e){const p=corpsNu.position.slice(),n=corpsNu.normale;for(let v=0;v<corpsReel.total;v++)if(e[v])for(let k=0;k<3;k++)p[3*v+k]+=n[3*v+k]*e[v];return {position:p,normale:n}}
// Tenue du modèle : le col est lu sur son image, à la place de chaque point (même déroulé que lieu(), plus bas).
function colDuModele({data,width,height}){
 const {P}=reposTenue(corpsReel),r=new Float32Array(corpsReel.total);
 for(let v=0;v<corpsReel.total;v++){const x=P[3*v],y=P[3*v+1],z=P[3*v+2];if(z<.515)continue;
  const i=Math.floor((1.5+253*(Math.atan2(y,x)/6.2831853+.5))/1280*width),j=Math.min(height-1,Math.floor((z+.12)/.72*height));if(data[4*(j*width+i)+3]<128)continue;
  r[v]=epaisseurCol(y,z,(y<0?hautDuCol(x):HAUT_NUQUE)-z)}
 return r;
}
const envoyerCorps=()=>{fil.position.array.set(corpsCourant.position);fil.normal.array.set(corpsCourant.normale);fil.position.needsUpdate=fil.normal.needsUpdate=true};
// Un strass ou une broderie posé sur un doigt le suit : il prend les parts de la peau la plus proche.
// lot : les points d'une même pierre bougent ensemble.
const casesDoigts=(()=>{const m=new Map();for(let v=0;v<corpsReel.total;v++)if(doigts.poids[4*v]>0){const c=[0,1,2].map(e=>Math.floor(doigts.repos[3*v+e]/.006)).join();if(!m.has(c))m.set(c,[]);m.get(c).push(v)}return m})();
function suivreDoigts(g,lot=0){
 const P=g.attributes.position.array,m=P.length/3,o=new Float32Array(4*m),w=new Float32Array(4*m);
 for(let i=0;i<m;i++){
  if(P[3*i+2]>-.10||Math.abs(P[3*i])<.10)continue;const d=i<lot?18*Math.floor(i/18):i;if(d<i){for(let e=0;e<4;e++){o[4*i+e]=o[4*d+e];w[4*i+e]=w[4*d+e]}continue}
  const c=[0,1,2].map(e=>Math.floor(P[3*i+e]/.006));let r=.010,v=-1;for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++)for(const u of casesDoigts.get([c[0]+x,c[1]+y,c[2]+z].join())||[]){const l=Math.hypot(doigts.repos[3*u]-P[3*i],doigts.repos[3*u+1]-P[3*i+1],doigts.repos[3*u+2]-P[3*i+2]);if(l<r){r=l;v=u}}
  if(v>=0)for(let e=0;e<4;e++){o[4*i+e]=doigts.os[4*v+e];w[4*i+e]=doigts.poids[4*v+e]}
 }
 g.setAttribute('osDoigt',new T.BufferAttribute(o,4));g.setAttribute('partDoigt',new T.BufferAttribute(w,4));
}
let jointsDoigts=articulations(doigts);
function porterCorps(modele,corps){
 corpsReglage=corps;const cle=JSON.stringify(corps||null)+'/'+couVu,t=tenueDe(modele),change=cle!==corpsFormes||!corpsCourant,compo=tenueVoulue?JSON.stringify(tenueVoulue.pieces):'',autre=compo!==tenueCle;
 if(change){corpsFormes=cle;corpsCourant=corpsNu=formeReelle(corpsReel,corps,couPorte);jointsDoigts=articulations(doigts,corpsNu.position);envoyerCorps()}
 if(!change&&!autre&&t===tenuePortee)return;tenuePortee=t;tenueCle=compo;composeeU.neuf.value=tenueVoulue?1:0;composeeU.epais.value.set(...tenueVoulue?epaisseursTenue(tenueVoulue):[0,0]);
 if(tenueVoulue)composer(tenueVoulue,change,cle);
 else{coupeCle='';corpsCourant=epaissir(colDuModele(t.c.image));envoyerCorps();const {position:p,normal:n}=t.g.attributes;t.o.placer(corpsCourant,p.array,n.array);p.needsUpdate=n.needsUpdate=true;suivreDoigts(t.g);tenueU.tenueC.value=t.c;tenueU.tenueM.value=t.m;geometrieOrne=t.g;jupeVivante.porter(t.jupe?[JUPE_MODELE]:[],corpsCourant,cle)}
 for(const c of corpsPoses)c.vetir();
}
const JUPE_MODELE={k:-1,cle:'modele',coudre:c=>{const a=coudreJupe(JUPES.petales,c);return {couper:q=>({...a.couper(q),long:JUPES.petales.longueur}),tisser:a.tisser}}};
// Changer une couleur ne recoupe rien : seules les formes et les strass demandent un nouveau calcul.
function composer(t,change,cleCorps){
 const q=nombresTenue(t);q.A.forEach((_,k)=>{for(const [u,l] of [['tA',q.A],['tB',q.B],['tC',q.C],['tG',q.G],['tM',q.M],['tS',q.S],['tH',q.H]])composeeU[u].value[k].set(...l[k])});
 const coupe=JSON.stringify(Object.entries(t.pieces).map(([k,p])=>[k,p.forme,p.cote,p.longueur,p.ampleur,p.illusion,(k==='col'||k==='relief')&&p.matiere,p.strass&&[p.strass.motif,p.strass.densite,p.strass.taille]]));
 if(coupe!==coupeCle){
  coupeCle=coupe;const B=bordsTenue(corpsReel,t);for(let v=0;v<corpsReel.total;v++)for(let e=0;e<3;e++){bordsA.array[3*v+e]=B[PEINTES*v+e];bordsB.array[3*v+e]=B[PEINTES*v+3+e];bordsC.array[3*v+e]=B[PEINTES*v+6+e]}bordsA.needsUpdate=bordsB.needsUpdate=bordsC.needsUpdate=true;
  // Un col a une épaisseur : il passe devant le cou, et son bord s'y referme.
  colPorte=new Float32Array(corpsReel.total);for(let v=0;v<corpsReel.total;v++)if(corpsNu.position[3*v+2]>.515)colPorte[v]=epaisseurCol(corpsNu.position[3*v+1],corpsNu.position[3*v+2],B[PEINTES*v]);
  strassPoses=taillerStrass(corpsReel,t,B);ornesPoses=taillerOrnes(corpsReel,t);const m0=strassPoses.m,m=m0+ornesPoses.m,fini=new Float32Array(3*m).fill(-1),os=new Float32Array(4*m),poids=new Float32Array(4*m);fini.set(ornesPoses.finition,3*m0);os.set(strassPoses.os);os.set(ornesPoses.os,4*m0);poids.set(strassPoses.poids);poids.set(ornesPoses.poids,4*m0);pierres?.dispose();pierres=new T.BufferGeometry();
  for(const [k,v,n] of [['position',new Float32Array(3*m),3],['normal',new Float32Array(3*m),3],['tint',new Float32Array(3*m),3],['finish',fini,3],['os',os,4],['poids',poids,4]])pierres.setAttribute(k,new T.BufferAttribute(v,n));change=true;
 }
 if(change){corpsCourant=epaissir(colPorte);envoyerCorps()}
 const a=pierres.attributes;if(change&&a.position.count){const d=3*strassPoses.m;strassPoses.placer(corpsCourant,a.position.array,a.normal.array);ornesPoses.placer(corpsCourant,a.position.array.subarray(d),a.normal.array.subarray(d));a.position.needsUpdate=a.normal.needsUpdate=true}
 if(change||!a.osDoigt)suivreDoigts(pierres,strassPoses.m);
 for(let i=0;i<strassPoses.m;i++)a.tint.array.set(q.G[strassPoses.qui[Math.floor(i/18)]],3*i);ornesPoses.teindre(q,a.tint.array.subarray(3*strassPoses.m));a.tint.needsUpdate=true;geometrieOrne=pierres;
 jupeVivante.porter(tissusTenue(t),corpsCourant,cleCorps);
}
const corpsV=`
#ifndef ORNE
attribute vec3 repos,bordA,bordB,bordC,pente;attribute vec2 qui;uniform vec2 epais;varying vec3 r,bA,bB,bC;varying vec2 q2;varying vec3 nr;
#else
attribute vec3 tint,finish;varying vec3 tc,tf;
#endif
#ifdef JUPE
varying vec3 p,n;
void main(){p=position;n=normal;tc=tint;tf=finish;
#else
attribute vec4 os,poids;uniform vec4 qr[${NOS_CORPS}],qd[${NOS_CORPS}];uniform vec3 ech[${NOS_CORPS}],pivots[${NOS_CORPS}];attribute vec4 osDoigt,partDoigt;uniform vec4 dq[30];uniform vec3 dt[30];varying vec3 p,n;varying float souple;
void main(){
 vec3 x=position,m=normal;int b=int(os.x+.5);
 #ifndef ORNE
 // Veste et jambières ont une épaisseur.
 x+=m*max(epais.x*smoothstep(0.,.006,bordC.x),epais.y*smoothstep(0.,.006,bordC.z));
 #endif
 souple=smoothstep(0.,.12,dot(partDoigt,vec4(1.)));
 // Doigts pliés à leurs articulations, avant la pose du poignet (mains.js).
 if(partDoigt.x>0.){vec3 dx=vec3(0.),dm=vec3(0.);for(int i=0;i<4;i++){float w=partDoigt[i];if(w<=0.)continue;int j=int(osDoigt[i]+.5);vec4 a=dq[j];dx+=w*(2.*cross(a.xyz,cross(a.xyz,x)+a.w*x)+dt[j]);dm+=w*2.*cross(a.xyz,cross(a.xyz,m)+a.w*m);}x+=dx;m=normalize(m+dm);}
 vec4 A=vec4(0.),B=vec4(0.);vec3 y=vec3(0.),e=vec3(0.),droit=vec3(0.),avecTete=vec3(0.);float tete=0.;
 for(int i=0;i<4;i++){float w=poids[i];if(w<=0.)continue;int j=int(os[i]+.5);A+=w*qr[j];B+=w*qd[j];vec3 z=pivots[j]+ech[j]*(x-pivots[j]);vec4 a=qr[j],d=qd[j];y+=w*z;vec3 la=z+2.*cross(a.xyz,cross(a.xyz,z)+a.w*z)+2.*(a.w*d.xyz-d.w*a.xyz+cross(a.xyz,d.xyz));droit+=w*la;e+=w*ech[j];if(j==16){tete=w;avecTete=la;}}
 float l=length(A);A/=l;B/=l;
 p=y+2.*cross(A.xyz,cross(A.xyz,y)+A.w*y)+2.*(A.w*B.xyz-B.w*A.xyz+cross(A.xyz,B.xyz));
 // Les quaternions duaux gonflent les plis, le mélange droit les creuse : à parts presque égales, l'articulation garde sa forme.
 p=mix(p,droit,.45);
 m=normalize(m/e);n=m+2.*cross(A.xyz,cross(A.xyz,m)+A.w*m);
 #ifndef ORNE
 // Cou plié : la surface s'incline là où la part de la tête change vite, la lumière doit suivre.
 if(tete>.002&&tete<.995){vec3 g=pente+2.*cross(A.xyz,cross(A.xyz,pente)+A.w*pente),ec=(avecTete-droit)/(1.-tete);n=normalize(n-g*dot(ec,n)/max(.3,1.+dot(ec,g)));}
 r=repos;q2=qui;nr=normal;bA=bordA;bB=bordB;bC=bordC;
 #else
 tc=tint;tf=finish;
 #endif
 #endif
 vec3 o=p;
 #ifdef MIROIR
 o.z=-o.z;
 #endif
 gl_Position=projectionMatrix*viewMatrix*vec4(o,1.);
}`;
const corpsF=eclairage+`
uniform sampler2D grain,tenueC,tenueM;uniform vec3 peau;uniform float argile;varying vec3 p,n;
#ifndef ORNE
varying vec3 r,bA,bB,bC;varying vec2 q2;varying vec3 nr;varying float souple;
#else
varying vec3 tc,tf;
#endif
uniform int neuf;uniform vec3 tA[${NT}],tB[${NT}],tC[${NT}],tG[${NT}];uniform vec4 tM[${NT}],tS[${NT}];uniform vec2 tH[${NT}];
// Mètres depuis la ligne du côté, et place sur un membre ou non : pour les bandes et le squelette.
float cote=0.;bool membre=false;
// La peau suit le visage, qui écrit film() tel quel ; le tissu suit les patins, convertis pour l'écran.
vec3 ecran(vec3 x){x=film(x);return mix(12.92*x,1.055*pow(max(x,1e-5),vec3(1./2.4))-.055,step(.0031308,x));}
// Tissu : mêmes lumières que les patins et les autres pièces du modèle.
vec3 tissu(vec3 c,vec3 f,vec3 N,vec3 V,float g){
 vec3 K1=normalize(vec3(.48,-.62,.76)),F1=normalize(vec3(-.84,-.43,.46)),B1=normalize(vec3(-.51,.66,.31));float nk=max(0.,dot(N,K1)),nf=max(0.,dot(N,F1)),nb=max(0.,dot(N,B1)),rim=pow(1.-clamp(dot(V,N),0.,1.),3.),sh=3./(f.x*f.x+.005);
 float sp=pow(max(dot(N,normalize(K1+V)),0.),sh)+.5*pow(max(dot(N,normalize(F1+V)),0.),sh)+1.4*pow(max(dot(N,normalize(B1+V)),0.),sh);
 vec3 li=vec3(.44,.49,.59)+vec3(1.05,.94,.82)*nk+vec3(.29,.42,.55)*nf+vec3(.44,.65,.85)*nb,z=c*(li*(1.-.33*f.y)+f.z)*g+mix(vec3(.038),c,f.y)*sp*(1.55+.03*sh)*(f.x>.895?.12:1.);
 z+=rim*vec3(.07,.14,.22)*(.36+nb*2.7)+rim*f.y*c;return z*(.74+.26*smoothstep(0.,.09,p.z));}
// --- Tenue composée. R : place au repos, a : mètres autour du membre depuis le devant, h : 0 en haut, 1 en bas, b : mètres jusqu'au bord. ---
float al(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float bruit(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(al(i),al(i+vec3(1,0,0)),f.x),mix(al(i+vec3(0,1,0)),al(i+vec3(1,1,0)),f.x),f.y),mix(mix(al(i+vec3(0,0,1)),al(i+vec3(1,0,1)),f.x),mix(al(i+vec3(0,1,1)),al(i+vec3(1,1,1)),f.x),f.y),f.z);}
float nuage(vec3 p){return .55*bruit(p)+.28*bruit(p*2.1+7.)+.17*bruit(p*4.3+3.);}
float net(float d){float w=fwidth(d)+1e-5;return clamp(.5+d/w,0.,1.);}
struct Habit{vec3 c;vec3 f;float op;};
// Dessin du motif, de 0 à 1. t2 : seconde teinte à mêler, pour les motifs à trois couleurs.
float dessin(int m,vec3 R,float a,float h,float e,out float t2){
 t2=0.;vec2 q=vec2(a,R.z);
 if(m==1){float x=a/(.030*e);return net((abs(fract(x)-.5)-.30)*.030*e);}
 if(m==2){float x=(abs(a)*.8-R.z)/(.052*e);return net((abs(fract(x)-.5)-.27)*.052*e);}
 if(m==3){float x=(R.z+.012*e*sin(a*46./e)+.006*sin(a*91./e+1.))/(.026*e);return net((abs(fract(x)-.5)-.36)*.026*e);}
 if(m==4){float x=a*13./e,n=bruit(vec3(x*.9,h*3.,1.)),l=abs(fract(x+.55*(n-.5)+.18*sin(h*11.))-.5)*2.,H=.98-.62*(1.-pow(l,1.25))*(.55+.75*al(vec3(floor(x),3.,1.)));t2=smoothstep(H+.05,H+.34,h);return smoothstep(H-.012,H+.012,h);}
 if(m==5){vec2 u=vec2(q.x+.55*q.y,q.y*.55)/(.040*e),i=floor(u);float d1=9.,d2=9.,k=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 c=i+vec2(x,y),o=c+vec2(al(vec3(c,1.)),al(vec3(c,2.)));float d=length((u-o)*vec2(1.,.8));if(d<d1){d2=d1;d1=d;k=al(vec3(c,5.));}else d2=min(d2,d);}t2=step(.78,k)*.9;return step(.42,k)*(.35+.65*fract(k*7.))*smoothstep(.015,.06,d2-d1);}
 if(m==6){vec2 u=q/(vec2(.040,.066)*e);float x=sin(3.14159*(u.x+u.y))*sin(3.14159*(u.x-u.y));return net(x*.012*e);}
 if(m==7){float n=nuage(R*vec3(9.,9.,6.)/e+2.*nuage(R*5./e));t2=smoothstep(.62,.74,n)*.7;return smoothstep(.40,.60,n);}
 if(m==8){float n=nuage(R*vec3(8.,8.,5.)/e+1.7*nuage(R*4./e+4.));vec2 u=q/.0085,i=floor(u);float s=al(vec3(i,9.));t2=step(.90,s)*smoothstep(.30,.05,length(fract(u)-.5-.25*(vec2(al(vec3(i,1.)),al(vec3(i,2.)))-.5)))*(.4+.6*fract(s*77.));return smoothstep(.46,.72,n)*.85;}
 if(m==9){vec2 u=q/(.046*e);u.x+=.5*mod(floor(u.y),2.);vec2 i=floor(u),f=fract(u)-.5;float l=length(f),k=atan(f.y,f.x)+al(vec3(i,4.))*3.,p=.33+.10*cos(6.*k),x=net((p-l)*.046*e)*(1.-net((.10-abs(l-.20))*.0184*e)*.8);x=max(x,net((.055-l)*.046*e));float t=min(abs(fract((q.x+q.y)/.0052)-.5),abs(fract((q.x-q.y)/.0052)-.5));return max(x,.55*net((.10-t)*.0052));}
 if(m==10){vec2 u=q/(vec2(.026,.030)*e);float best=0.;for(int k=1;k>=0;k--){float y=floor(u.y)+float(k),x=u.x+.5*mod(y,2.);vec2 f=vec2(fract(x)-.5,u.y-y);float l=length(vec2(f.x,(f.y+.05)*.62));if(f.y<1.0&&l<.60&&best==0.)best=.25+.75*smoothstep(.15,.58,l);}return best;}
 // Squelette : un os par membre, les côtes, le sternum, la colonne et le bassin.
 if(m==12){
  if(membre){bool br=R.z>-.10&&abs(R.x)>.13;float tr=br?.132:.236,u=min(abs(a),abs(tr-abs(a))),w=br?.0085:.012,j=9.;if(br){j=min(abs(R.z-.40),min(abs(R.z-.165),abs(R.z+.085)));}else j=min(abs(R.z+.06),min(abs(R.z+.44),abs(R.z+.80)));w+=(br?.007:.013)*exp(-pow((j-.016)/.013,2.))-(br?.020:.030)*smoothstep(.006,.001,j);return net(w-u);}
  float X=abs(R.x),d=net(.009-X)*step(R.z,.42)*step(-.02,R.z)*net((abs(fract(R.z/.030)-.5)-.10)*.030);if(R.y<0.&&R.z>.215)d=net((.0105-X))*step(R.z,.41);
  float l=.105-.55*max(0.,R.z-.33)-.5*max(0.,.20-R.z),y=R.z+(R.y<0.?.40:.22)*X-.0*X;d=max(d,net((abs(fract(y/.034)-.5)-.29)*.034)*net(l-X)*smoothstep(.0,.004,X-.013)*step(.155,R.z)*step(R.z,.405));
  float q=length(vec2((X-.055)/.050,(R.z-.035)/.045));d=max(d,net((.17-abs(q-.80))*.045)*step(-.03,R.z)*step(R.z,.09));return d;}
 // Circuits : plaques, joints et voyants.
 if(m==13){vec2 u=q/(vec2(.052,.060)*e);u.x+=.35*mod(floor(u.y),2.);vec2 i=floor(u),z=fract(u);float s=al(vec3(i,2.)),l=min(min(z.x,1.-z.x),min(z.y,1.-z.y))*.052*e,d=net(.0013-l);d=max(d,net(.0011-abs(abs(z.x-.5)*.052*e-.010*e))*step(.55,s)*step(.2,z.y)*step(z.y,.8));float v=net(.0042*e-length((z-vec2(.5,.5))*vec2(.052,.060)*e))*step(.70,s);t2=v;return max(d,v);}
 // Étoile : un grand emblème au milieu, un semis sur les membres.
 if(m==14){vec2 c;float g;if(membre){vec2 u=q/(.075*e);u.x+=.5*mod(floor(u.y),2.);c=(fract(u)-.5)*.075*e;g=.020*e;}else{c=vec2(R.x,R.z-.285);g=.075*(.55+.45*e);}float f=atan(c.x,c.y),k=abs(fract(f/1.2566+.5)-.5)*2.,rr=g*.40/(1.-.60*(1.-k)*1.0);rr=g/(1.+1.55*k);float d=net(rr-length(c));if(!membre){float o=abs(length(c)-g*1.16);d=max(d,net(.0035-o));}return d;}
 if(m==15)return net(.0045*e-abs(abs(cote)-.0085*e));
 float n=nuage(R*vec3(13.,13.,10.)/e+1.2*nuage(R*6./e)),x=abs(fract(n*5.)-.5);return smoothstep(.10,.06,x);
}
// Couleur, matière et transparence d'une pièce. N est penchée pour les paillettes.
Habit habit(int k,vec3 R,float a,float h,float b,inout vec3 N,vec3 V){
 vec4 M=tM[k];int m=int(M.x+.5),dg=int(M.z+.5);vec3 c=tA[k];float t=0.,t2;
 if(dg==1)t=smoothstep(.08,.95,h);else if(dg==2)t=smoothstep(.12,.88,.5+R.x*2.4+(h-.5)*.85);else if(dg==3)t=smoothstep(.02,.17,abs(a));else if(dg==4)t=net(k==1||k==3?a:R.x);
 // Mélange des teintes en lumière douce : le milieu reste vif.
 c=pow(mix(pow(c,vec3(.5)),pow(tB[k],vec3(.5)),t),vec3(2.));
 float d=0.;int mo=int(M.y+.5);if(mo>0){d=dessin(mo,R,a,h,M.w,t2);c=mix(c,tC[k],d);if(mo==8)c=mix(c,vec3(1.),t2);else c=mix(c,mix(tC[k]*1.5+.02,tB[k],.35),t2);if(mo==10)c=mix(tA[k]*.55,c,.35+.65*d);}
 bool gal=mod(tS[k].w,2.)>.5;if(gal){float g=1.-smoothstep(.0075,.0085,b);c=mix(c,tC[k],g);d*=1.-g;}
 vec3 f=m==0?vec3(.62,0.,0.):m==1?vec3(.30,.18,0.):m==2?vec3(.90,0.,0.):m==3?vec3(.22,.82,.03):m==4?vec3(.20,.55,.04):m==7?vec3(.80,0.,0.):m==8?vec3(.27,.10,0.):vec3(.45,.05,0.);
 if(m==2){float r=pow(1.-clamp(dot(N,V),0.,1.),2.4);c=c*(.50+1.7*r)+.012*r;}
 if(k==6){
  // Veste : revers, boutons, fermeture.
  int de=int(floor(tS[6].w/4.)+.5);float X=abs(R.x);bool av=R.y<0.&&!membre;
  if((de==1||de==3)&&!membre){float bas=de==1?.16:.12,w=.017+.10*max(0.,min(R.z,.36)-.22);bool ici=(av&&R.z>bas&&X<.115&&R.z<.50)||R.z>.485;if(ici){float v=net(w-b);c=mix(c,tC[k]*.92,v);f=mix(f,vec3(.26,.20,0.),v);c*=1.-.55*net(.0013-abs(b-w));}
   float cx=de==1?.0:.034,p=de==1?.042:.032,z0=de==1?.145:.225,z=(z0-R.z)/p;if(av&&z>-.5&&z<2.5){vec2 o=vec2(X-cx,(fract(z+.5)-.5)*p);float l=length(o),v=net(.0058-l)*step(.001,b);c=mix(c,mix(tC[k],vec3(.85,.62,.28),.7),v);f=mix(f,vec3(.2,.7,.02),v);N=normalize(N+v*vec3(sign(R.x)*o.x,0.,o.y)*90.);c*=1.-.5*net(.0012-abs(l-.0068));}}
  if(de==2&&av){float v=net(.0045-X),dt=step(.5,fract(R.z/.0042+step(0.,R.x)*.5));c=mix(c,mix(vec3(.10),vec3(.75,.76,.8),dt),v);f=mix(f,vec3(.25,.75,.02),v*dt);c*=1.-.45*net(.0014-abs(X-.0062));}
  if(de==2&&!membre){c*=1.-.35*net(.0012-abs(R.z-.115));}
  if(de==0||de==2){float bc=membre?R.z+.045:9.;float v=net(.022-b)*(membre?step(R.z,-.02):step(R.z,.12));c*=1.-.30*v*step(.5,fract(a/.0052));}
 }
 if(k==7&&mod(floor(tS[7].w/4.+.01),2.)>.5){float v=net(.0022-abs(abs(a)-.236))*step(R.z,.02);c=mix(c,c*.25,v);}
 if(m==7){float w=fwidth(a)/.0068,x=.5+.5*sin(a*924.),v=smoothstep(.42,.14,w);c*=mix(.86,.62+.42*x,v);c*=mix(1.,.90+.10*sin(R.z*1100.+sin(a*924.)*1.5),smoothstep(.30,.10,fwidth(R.z)/.0057));}
 if(m==8){float g=bruit(R*230.),v=smoothstep(.010,.002,fwidth(R.z));c*=1.-.16*v*g;N=normalize(N+.16*v*(vec3(bruit(R*230.+3.),bruit(R*230.+7.),g)-.5));}
 float op=1.;
 if(m==4){vec2 u=vec2(a,R.z)/.0042;u.x+=.5*mod(floor(u.y),2.);vec2 i=floor(u),z=fract(u)-.5;vec3 g=vec3(al(vec3(i,1.)),al(vec3(i,2.)),al(vec3(i,3.)))-.5;float loin=smoothstep(.9,.25,fwidth(u.y));N=normalize(N+g*.75*loin);c*=mix(1.,smoothstep(.56,.42,length(z))*.6+.5,loin);float x=pow(max(0.,dot(N,normalize(V+vec3(.48,-.62,.76)))),90.);f.z+=x*5.;}
 if(m==5)op=.40;if(m==6){vec2 u=vec2(a+R.z,a-R.z)/.0068,z=abs(fract(u)-.5);float w=fwidth(u.x)+1e-4,x=max(smoothstep(.34-w,.34+w,z.x),smoothstep(.34-w,.34+w,z.y));op=mix(x,.45,smoothstep(.25,.8,w));}
 if(op<1.){float face=max(.30,abs(dot(N,V)));op=max(1.-pow(1.-op,1./face),(mo>11||mo==9||mo==11||mo==3||mo==1||mo==2||mo==4||mo==5)?d*.95:0.);if(gal)op=max(op,1.-smoothstep(.0075,.0085,b));if(b<.0025)op=max(op,.8);}
 // Doublure : un haut ou un bas transparent reste opaque là où il faut.
 if(k==0&&R.z<.362)op=1.;if(k==2&&R.z+.112>.62*max(0.,abs(R.x)-.012))op=1.;
 // Couture du bord.
 c*=mix(.72,1.,smoothstep(.0008,.0030,b));return Habit(c,f,op);
}
// Pierre taillée : elle prend la lumière d'un coup, une facette à la fois.
vec3 gemme(vec3 c,vec3 N,vec3 V){vec3 d=reflect(-V,N),e=decor(d,.12);float x=pow(max(0.,dot(N,normalize(V+vec3(.44,-.57,.70)))),26.)+.8*pow(max(0.,dot(N,normalize(V+vec3(-.85,-.43,.30)))),26.)+pow(max(0.,dot(N,normalize(V+vec3(-.59,.73,.35)))),26.);vec3 feu=.5+.5*cos(6.283*(dot(N,V)*2.3+vec3(0.,.33,.67)));return c*(.30+.55*e)+mix(vec3(1.),c+.35*feu,.55)*(x*2.6)+.10*c*feu;}
#ifdef JUPE
uniform int quelle;uniform float tour;
// Franges et plumes : on ne garde que les brins. x : autour, h : le long, l : longueur.
float brins(int genre,float x,float h,float l,out float ombre){
 float pas=genre==1?.0052:.024,u=x/pas,i=floor(u),z=abs(fract(u)-.5)*2.,w=fwidth(u),s=al(vec3(i,3.,1.)),bout=1.-.13*s;ombre=1.;
 if(genre==1){ombre=mix(1.05,.55,z*z)*(.82+.36*s);if(h>bout)return 0.;return max(step(z,.80),step(.55,w));}
 if(h<.24)return 1.;float t=clamp((h-.12)/(bout-.12),0.,1.2),g=t>1.?0.:pow(1.-pow(t,5.),.5)*(.80+.20*sin(t*3.));float bar=abs(fract(h*l/.0035+z*.8)-.5);ombre=(.72+.42*(1.-z))*(1.-.30*smoothstep(.25,.5,bar)*smoothstep(.8,.2,fwidth(h*l/.0035)))*mix(.55,1.,smoothstep(.0,.10,z));return step(z,g*1.12);}
// Strass cousus sur le tissu : une pierre par case, selon le dessin choisi.
float pierre(int k,vec2 q,float h,float b,out vec3 g){
 int m=int(tS[k].x+.5);g=vec3(0.);if(m==0)return 0.;float d=tS[k].y,r=tS[k].z*1.25,pas=m==4?r*2.9:.0125/sqrt(d);vec2 u=q/pas;if(m!=4)u.x+=.5*mod(floor(u.y),2.);vec2 i=floor(u),o=m==4?vec2(0.):.42*(vec2(al(vec3(i,1.)),al(vec3(i,2.)))-.5);
 float s=al(vec3(i,3.)),w=m==1?.30:m==2?pow(1.-h,1.8):m==3?pow(h,1.8):m==5?step(.5,mod(i.x,5.)/4.99)*step(mod(i.x,5.),.5)+0.:m==6?exp(-6.*h)*1.2:m==7?smoothstep(.16,.10,abs(sin(q.x*46.+2.4*sin(q.y*31.))+sin(q.y*38.+2.2*sin(q.x*41.))))*1.2:0.;
 if(m==5){w=abs(fract(q.x/.052)-.5)<pas*.5/.052?.95:0.;o*=.3;}
 vec2 z=fract(u)-.5-o;if(m==4){float v=b/pas;z=vec2(fract(u.x)-.5,v-.75);w=1.;}
 float l=length(z)*pas,rr=r*(m==4?1.:.6+.5*fract(s*13.));if(s>w||l>rr)return 0.;float a=floor(atan(z.y,z.x)/1.0472+.5)*1.0472+s;g=vec3(cos(a),sin(a),0.)*.62;return 1.-smoothstep(rr*.86,rr,l);}
// Tissu de la jupe : panneaux, galon au bord, strass au milieu. k : panneaux et place, hauteur, longueur en mètres.
uniform vec3 jupeC[5],jupeF[4];
void motif(vec3 k,out vec3 c,out vec3 f){
 float q=fract(k.x),pair=mod(floor(k.x+.001),2.),bord=k.z*(1.-k.y),l=(q-.5)*.055;c=mix(jupeC[0],jupeC[1],pair);f=mix(jupeF[0],jupeF[1],pair);
 float g=1.-smoothstep(.0045,.0060,bord),h=fract(k.y*6.)-.5;g=max(g,(1.-smoothstep(.0012,.0022,abs(l)))*step(.1,k.y));c=mix(c,jupeC[2],g);f=mix(f,jupeF[2],g);
 float s=(1.-smoothstep(.0026,.0036,length(vec2(l,h*k.z/6.))))*step(.33,k.y)*step(k.y,.95);c=mix(c,jupeC[3],s);f=mix(f,jupeF[3],s);}
#endif
#ifndef ORNE
vec4 trois(vec3 q,vec3 w){return texture2D(grain,q.yz)*w.x+texture2D(grain,q.xz)*w.y+texture2D(grain,q.xy)*w.z;}
vec3 bosse(vec3 q,vec3 w){vec2 a=texture2D(grain,q.yz).xy-.5,b=texture2D(grain,q.xz).xy-.5,c=texture2D(grain,q.xy).xy-.5;return vec3(0.,a.x,a.y)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c.x,c.y,0.)*w.z;}
vec2 lieu(){
 bool g=r.x>0.;float k=q2.y>.5?(g?3.:4.):q2.x>.5?(g?1.:2.):0.;float ax=k>2.5?(g?.175:-.175):k>.5?(g?.085:-.085):0.;vec2 h=k>2.5?vec2(-.10,.52):k>.5?vec2(-.92,.12):vec2(-.12,.60);
 float u=atan(r.y,r.x-ax)/6.2831853+.5;return vec2((k*256.+1.5+u*253.)/1280.,(r.z-h.x)/(h.y-h.x));}
// Ombre de la tête sur le cou et les épaules, la même que celle du visage. Elle s'efface au bord de sa carte.
float ombreTete(vec3 N){vec3 s=(versOmbre*vec4(p+N*.0016,1.)).xyz*.5+.5,m=min(s,1.-s);float f=smoothstep(0.,.10,min(m.x,m.y))*step(0.,m.z);return f>0.?mix(1.,eclaire(p,N,.0032),f):1.;}
vec3 chair(vec3 N,vec3 V){
 vec3 w=pow(abs(nr),vec3(4.));w/=w.x+w.y+w.z;vec3 g=bosse(r*42.,w)+.55*bosse(r*17.+.3,w);vec4 nu=trois(r*9.,w),nl=trois(r*2.7+.2,w),np=trois(r*42.,w);
 vec3 Nd=normalize(N-g*.30),Nm=normalize(mix(N,Nd,.55));
 vec3 c=mix(vec3(dot(peau,vec3(.3,.59,.11))),peau,.80)*1.16*(1.+.42*(nu.a-.48)+.30*(nl.a-.48));c=mix(c,peau*vec3(1.05,.76,.72),clamp(.12*(1.-smoothstep(.44,.54,r.z)*(1.-q2.y))+.35*(nl.a-.5),0.,1.));c*=.90+.10*smoothstep(.25,.6,np.b);
 vec3 W=vec3(.46,.20,.13),kd=clamp((vec3(dot(N,K),dot(Nm,K),dot(Nd,K))+W)/(1.+W),0.,1.),fd=clamp((vec3(dot(N,F),dot(Nm,F),dot(Nd,F))+W)/(1.+W),0.,1.),bd=clamp((vec3(dot(N,B),dot(Nm,B),dot(Nd,B))+W)/(1.+W),0.,1.);
 float s=ombreTete(N);vec3 L=cK*pow(kd,vec3(1.25))*pow(vec3(s),vec3(.62,.9,1.))+(cF*fd+cB*bd)+ambiance(N);float ru=.54,nv=max(.02,dot(Nd,V)),fr=.026+.40*pow(1.-nv,5.);vec3 h1=normalize(K+V),h2=normalize(F+V),h3=normalize(B+V);
 #define LOBE(h,l) (.70*ggx(max(0.,dot(Nd,h)),ru)+.30*ggx(max(0.,dot(Nd,h)),ru*.62))*(.026+.97*pow(1.-max(0.,dot(V,h)),5.))*smoothstep(0.,.25,dot(N,l))*.34
 vec3 sp=cK*s*LOBE(h1,K)+cF*LOBE(h2,F)+cB*LOBE(h3,B)+decor(reflect(-V,Nd),.75)*fr*.8;float vo=pow(max(0.,dot(N,h1)),6.)*s+.45*pow(max(0.,dot(N,h2)),6.)+.85;
 return c*L*mix(1.36,1.10,smoothstep(.08,.24,dot(peau,vec3(.3,.59,.11))))+vec3(.034,.032,.029)*vo+sp*smoothstep(.10,.55,np.b);}
#endif
void main(){
 vec3 N=dot(n,n)>1e-6?normalize(n):normalize(cross(dFdx(p),dFdy(p))+vec3(0.,-1e-9,0.)),V=normalize(cameraPosition-p);
 #ifdef MIROIR
 V=normalize(vec3(cameraPosition.xy,-cameraPosition.z)-p);
 #endif
 #ifndef ORNE
 // Sous un bras levé, la normale calculée s'écarte de la vraie surface : elle y revient. Pas sur les doigts : leurs petites facettes se verraient.
 vec3 G=normalize(cross(dFdx(p),dFdy(p)));if(dot(G,V)<0.)G=-G;if(dot(N,G)<0.)N=-N;N=normalize(mix(N,G,(1.-souple)*smoothstep(.12,.45,1.-dot(N,G))));
 #endif
 if(dot(N,V)<0.)N=-N;float opaque=1.;
 #ifdef JUPE
 vec3 z;if(quelle<0){vec3 c,f;motif(tc,c,f);z=ecran(tissu(c,f,N,V,1.));}
 else{float a=(tc.x-.5)*tour,b=tc.z*(1.-tc.y);vec3 M=N,g;cote=min(tc.x,1.-tc.x)*tour;membre=quelle==1||quelle==2;
  float ombre=1.;if(quelle==12){int ge=int(floor(tS[12].w/4.)+.5);if(brins(ge,a,tc.y,tc.z,ombre)<.5)discard;b=1.;}Habit q=habit(quelle,tf,a,tH[quelle].y>tH[quelle].x-.001?tc.y:quelle>8?tc.y:clamp((tH[quelle].x-tf.z)/(tH[quelle].x-tH[quelle].y),0.,1.),b,M,V);z=ecran(tissu(q.c*ombre,q.f,M,V,1.));opaque=q.op;
  float s=pierre(quelle,vec2(a,tc.y*tc.z),tc.y,b,g);if(s>0.){vec3 X=normalize(cross(vec3(0.,0.,1.),N)+1e-4),Y=cross(N,X);z=mix(z,ecran(gemme(tG[quelle],normalize(N+X*g.x+Y*g.y),V)),s);opaque=max(opaque,s);}}
 #elif defined(ORNE)
 vec3 z=ecran(tf.x<0.?gemme(tc,N,V):tissu(tc,tf,N,V,1.));
 #else
 vec3 z=vec3(0.);
 if(neuf==1){
  // Pièces peintes, de la plus haute à la plus basse, puis la peau.
  float reste=1.,B[9];B[6]=bC.x;B[7]=bC.y;B[8]=bC.z;B[0]=bA.x;B[1]=bA.y;B[2]=bA.z;B[3]=bB.x;B[4]=bB.y;B[5]=bB.z;
  bool g=r.x>0.;float br=step(.5,q2.y),ja=step(.5,q2.x)*(1.-br),ax=(g?1.:-1.)*(br*.175+ja*.085),R0=mix(mix(.125,.075,ja),.042,br);float an=atan(r.x-ax,-r.y)*(br+ja>.5&&!g?-1.:1.);
  membre=br+ja>.5;cote=abs(membre?an*R0:atan(r.x,-r.y)*.125)-(br>.5?.066:ja>.5?.118:.196);
  int O[9];O[0]=8;O[1]=3;O[2]=6;O[3]=4;O[4]=1;O[5]=0;O[6]=2;O[7]=7;O[8]=5;float proche=-1.;
  for(int i=0;i<9;i++){int k=O[i];float b=B[k];proche=max(proche,b);if(reste<.01||b<-.004)continue;float w=fwidth(b)+1e-6,v=clamp(.5+b/w,0.,1.);if(v<=0.)continue;
   vec3 M=N;Habit q=habit(k,r,k==0||k==4||k==5||(k==6&&br<.5)?atan(r.x,-r.y)*.125:an*R0,clamp((tH[k].x-r.z)/(tH[k].x-tH[k].y),0.,1.),max(b,0.),M,V);float p=v*q.op;
   // La veste et les jambières font de l'ombre sur ce qu'elles recouvrent.
   if(k!=6&&k!=8)q.c*=mix(.62,1.,smoothstep(0.,.007,-bC.x))*mix(.7,1.,smoothstep(0.,.007,-bC.z));z+=reste*p*ecran(tissu(q.c,q.f,M,V,1.));reste*=1.-p;}
  // Au-dessus du col, c'est la peau de la tête qu'on voit.
  if(reste>.5&&r.z>${COUPE_COL}&&br<.5&&bA.x>-.03)discard;
  // Le tissu fait une petite ombre sur la peau, juste à côté de lui.
  if(reste>.01)z+=reste*film(chair(N,V))*mix(.80,1.,smoothstep(0.,.005,-proche));
 }else{
 vec2 l=lieu();vec4 c=texture2D(tenueC,l);vec3 f=texture2D(tenueM,l).rgb;float nu=r.z<${(info.rest[OS.cotes[0].main][2]+.012).toFixed(4)}&&q2.y>.5?1.:1.-smoothstep(.35,.65,c.a);
 if(r.z>${HAUT_NUQUE}&&q2.y<.5)discard;if(nu>0.)z+=nu*film(chair(N,V));if(nu<1.)z+=(1.-nu)*ecran(tissu(c.rgb*c.rgb,f,N,V,1.));}
 #endif
 #ifdef MIROIR
 z=mix(vec3(.27,.46,.58),z,.6);
 #endif
 gl_FragColor=vec4(z,opaque);
}`;
// La carte graphique met plusieurs secondes à préparer tous les motifs de tissu. Au départ, seuls ceux de la tenue
// portée sont préparés ; les autres le sont en arrière-plan, puis remplacent la version légère sans rien changer à l'image.
const motifsDuCorps=[...corpsF.matchAll(/^ if\(m==(\d+)\)/gm)].filter(m=>m.index<corpsF.indexOf('// Couleur, matière et transparence')).map(m=>+m[1]);
function corpsLeger(motifs){
 const [debut,suite]=corpsF.split('t2=0.;vec2 q=vec2(a,R.z);\n'),fin=suite.indexOf('\n}\n'),blocs=suite.slice(0,fin).split(/\n(?= if\(m==|  ?\/\/ | float n=nuage)/),garde=[];
 for(const b of blocs){const m=/^ if\(m==(\d+)\)/.exec(b);if(m?motifs.has(+m[1]):!b.startsWith(' float n=')||motifs.has(11))garde.push(b)}
 return debut+'t2=0.;vec2 q=vec2(a,R.z);\n'+garde.join('\n')+(motifs.has(11)?'':'\n return 0.;')+suite.slice(fin);
}
const matieresCorps=[];let corpsActuel=corpsF;
function matiereCorps(defines,uniforms){
 const m=new T.ShaderMaterial({defines,uniforms,vertexShader:corpsV,fragmentShader:corpsActuel,side:T.DoubleSide});matieresCorps.push(m);return m;
}
function ecrireMatieres(f){corpsActuel=f;for(const m of matieresCorps){m.fragmentShader=f;m.needsUpdate=true}}
const allegerCorps=()=>ecrireMatieres(corpsLeger(new Set(composeeU.tM.value.map(v=>Math.round(v.y)))));
async function completerCorps(){
 const monde=new T.Scene(),copies=[];
 scene.traverse(o=>{if(!matieresCorps.includes(o.material))return;const {defines,uniforms,transparent,depthWrite}=o.material,m=new T.ShaderMaterial({defines,uniforms,transparent,depthWrite,vertexShader:corpsV,fragmentShader:corpsF,side:T.DoubleSide});copies.push(m);monde.add(new T.Mesh(o.geometry,m))});
 try{await renderer.compileAsync(monde,camera)}finally{ecrireMatieres(corpsF);dirty=true}
 // Les copies gardent les effets prêts jusqu'au premier dessin des vraies matières.
 requestAnimationFrame(()=>requestAnimationFrame(()=>copies.forEach(m=>m.dispose())));
}
const corpsPoses=[];
// Les 17 os d'un rendu : rotation, place du pivot, échelle.
const osLus=rig=>{const t=new V(),q=new Q(),s=new V();return Array.from({length:17},(_,j)=>{rig[j].decompose(t,q,s);t.fromArray(info.rest[j]).applyMatrix4(rig[j]);return {q:q.toArray(),t:t.toArray(),s:s.toArray()}})};
// rig : matrices des 17 os. Un corps par rendu : la patinoire, puis l'aperçu.
function creerCorps(monde,rig,avecMiroir,lumiere){
 const u={...lumiere,qr:{value:Array.from({length:NOS_CORPS},()=>new T.Vector4(0,0,0,1))},qd:{value:Array.from({length:NOS_CORPS},()=>new T.Vector4())},ech:{value:Array.from({length:NOS_CORPS},()=>new V(1,1,1))},pivots:{value:Array.from({length:NOS_CORPS},(_,j)=>new V(...pivotsCorps(info.rest)[j]))},dq:{value:Array.from({length:30},()=>new T.Vector4(0,0,0,1))},dt:{value:Array.from({length:30},()=>new V())},grain:{value:grainPeau},peau:couleursVisage.peau,argile:couleursVisage.argile,...tenueU,...composeeU};
 const pieces=[];for(const m of avecMiroir?[{},{MIROIR:1}]:[{}])for(const orne of [false,true]){const o=new T.Mesh(orne?geometrieOrne:geometriePeau,matiereCorps({...m,...(orne?{ORNE:1}:{})},u));o.frustumCulled=false;o.renderOrder=m.MIROIR?1:2;monde.add(o);pieces.push([o,orne]);
  // Les os sont relus juste avant chaque dessin : la pose vient d'être calculée.
  if(!orne)o.onBeforeRender=()=>lire()}
 const t=new V(),q=new Q(),s=new V(),r=new V();
 function lire(){
  const poser=(j,q,t,s)=>{r.copy(u.pivots.value[j]).applyQuaternion(q);const x=.5*(t.x-r.x),y=.5*(t.y-r.y),z=.5*(t.z-r.z);u.qr.value[j].set(q.x,q.y,q.z,q.w);u.qd.value[j].set(x*q.w+y*q.z-z*q.y,y*q.w+z*q.x-x*q.z,z*q.w+x*q.y-y*q.x,-x*q.x-y*q.y-z*q.z);u.ech.value[j].copy(s)};
  const etat=avecMiroir?mainsPiste:null,os=osDuCorps(osLus(rig),assets.corps.anatomie,etat?etat.prises.map(v=>Math.min(1,v*2)):undefined);
  gesteMains(os,doigts,etat).forEach((g,n)=>poserDoigts(doigts.cotes[n],jointsDoigts[n],g).forEach((d,k)=>{u.dq.value[15*n+k].set(...d.q);u.dt.value[15*n+k].set(...d.t)}));
  os.forEach((o,j)=>poser(j,q.fromArray(o.q),t.fromArray(o.t),s.fromArray(o.s)));
 }
 jupeVivante.montrer(monde,rig,avecMiroir,u);
 const moi={lire,montrer(v){for(const [o] of pieces)o.visible=v},vetir(){for(const [o,orne] of pieces)if(orne)o.geometry=geometrieOrne}};corpsPoses.push(moi);return moi;
}
