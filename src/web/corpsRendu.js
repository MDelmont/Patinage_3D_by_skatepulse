// Affichage du corps réaliste : peau commune avec le visage, tissu, broderies. Les os se mélangent en quaternions duaux :
// une épaule, une hanche ou un poignet qui tourne beaucoup garde son volume.
const corpsReel=await lireCorpsReel(assets.corps);
const fil={position:new T.BufferAttribute(new Float32Array(3*corpsReel.total),3),normal:new T.BufferAttribute(new Float32Array(3*corpsReel.total),3)};
const geometriePeau=(()=>{
 const g=new T.BufferGeometry();g.setAttribute('position',fil.position);g.setAttribute('normal',fil.normal);g.setAttribute('repos',new T.BufferAttribute(formeReelle(corpsReel,null).position,3));
 g.setAttribute('os',new T.BufferAttribute(Float32Array.from(corpsReel.os4),4));g.setAttribute('poids',new T.BufferAttribute(corpsReel.poids4,4));g.setAttribute('qui',new T.BufferAttribute(corpsReel.qui,2));g.setIndex(new T.BufferAttribute(corpsReel.tris,1));return g;
})();
const tenueU={tenueC:{value:null},tenueM:{value:null}},tenues=new Map();let geometrieOrne=new T.BufferGeometry(),tenuePortee=null,corpsCourant=null;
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
let corpsFormes='';
function porterCorps(modele,corps){
 const cle=JSON.stringify(corps||null),t=tenueDe(modele),change=cle!==corpsFormes;
 if(change||!corpsCourant){corpsFormes=cle;corpsCourant=formeReelle(corpsReel,corps);fil.position.array.set(corpsCourant.position);fil.normal.array.set(corpsCourant.normale);fil.position.needsUpdate=fil.normal.needsUpdate=true}
 if(change||t!==tenuePortee){tenuePortee=t;const {position:p,normal:n}=t.g.attributes;t.o.placer(corpsCourant,p.array,n.array);p.needsUpdate=n.needsUpdate=true;tenueU.tenueC.value=t.c;tenueU.tenueM.value=t.m;geometrieOrne=t.g;for(const c of corpsPoses)c.vetir();jupeVivante.porter(t.jupe,corpsCourant)}
}
const corpsV=`
#ifndef ORNE
attribute vec3 repos;attribute vec2 qui;varying vec3 r;varying vec2 q2;varying vec3 nr;
#else
attribute vec3 tint,finish;varying vec3 tc,tf;
#endif
#ifdef JUPE
varying vec3 p,n;
void main(){p=position;n=normal;tc=tint;tf=finish;
#else
attribute vec4 os,poids;uniform vec4 qr[${NOS_CORPS}],qd[${NOS_CORPS}];uniform vec3 ech[${NOS_CORPS}],pivots[${NOS_CORPS}];uniform vec2 grip;varying vec3 p,n;
void main(){
 vec3 x=position,m=normal;int b=int(os.x+.5);
 // Doigts refermés sur la lame, avant la pose du poignet.
 float curl=b==${OS.cotes[0].main}?grip.x:b==${OS.cotes[1].main}?grip.y:0.;
 // Main libre : doigts souples, l'index plus tendu que l'auriculaire.
 if(b==${OS.cotes[0].main}||b==${OS.cotes[1].main})curl=max(curl,.24*(1.+11.*x.y));
 if(curl>.001){float cote=x.x<0.?-1.:1.,ax=cote*float(${Math.abs(info.rest[OS.cotes[0].main][0]).toFixed(5)});vec2 rp=vec2(cos(${(-assets.corps.anatomie.poignet).toFixed(5)}),cote*sin(${(-assets.corps.anatomie.poignet).toFixed(5)}));mat2 paume=mat2(rp.x,rp.y,-rp.y,rp.x);
  x.xy=paume*(x.xy-vec2(ax,0.))+vec2(ax,0.);m.xy=paume*m.xy;
  float palm=${info.rest[OS.cotes[0].main][2].toFixed(5)}-.079,u=palm-x.z;if(u>0.){float l=.032/curl,a=u/l,c=cos(a),s=sin(a);x=vec3(x.x,(l+x.y)*c-l,palm-(l+x.y)*s);m.yz=mat2(c,-s,s,c)*m.yz;}
  x.xy=(x.xy-vec2(ax,0.))*paume+vec2(ax,0.);m.xy=m.xy*paume;}
 vec4 A=vec4(0.),B=vec4(0.);vec3 y=vec3(0.),e=vec3(0.),droit=vec3(0.);
 for(int i=0;i<4;i++){float w=poids[i];if(w<=0.)continue;int j=int(os[i]+.5);A+=w*qr[j];B+=w*qd[j];vec3 z=pivots[j]+ech[j]*(x-pivots[j]);vec4 a=qr[j],d=qd[j];y+=w*z;droit+=w*(z+2.*cross(a.xyz,cross(a.xyz,z)+a.w*z)+2.*(a.w*d.xyz-d.w*a.xyz+cross(a.xyz,d.xyz)));e+=w*ech[j];}
 float l=length(A);A/=l;B/=l;
 p=y+2.*cross(A.xyz,cross(A.xyz,y)+A.w*y)+2.*(A.w*B.xyz-B.w*A.xyz+cross(A.xyz,B.xyz));
 // Les quaternions duaux gonflent les plis, le mélange droit les creuse : à parts presque égales, l'articulation garde sa forme.
 p=mix(p,droit,.45);
 m=normalize(m/e);n=m+2.*cross(A.xyz,cross(A.xyz,m)+A.w*m);
 #ifndef ORNE
 r=repos;q2=qui;nr=normal;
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
varying vec3 r;varying vec2 q2;varying vec3 nr;
#else
varying vec3 tc,tf;
#endif
// La peau suit le visage, qui écrit film() tel quel ; le tissu suit les patins, convertis pour l'écran.
vec3 ecran(vec3 x){x=film(x);return mix(12.92*x,1.055*pow(max(x,1e-5),vec3(1./2.4))-.055,step(.0031308,x));}
// Tissu : mêmes lumières que les patins et les autres pièces du modèle.
vec3 tissu(vec3 c,vec3 f,vec3 N,vec3 V,float g){
 vec3 K1=normalize(vec3(.48,-.62,.76)),F1=normalize(vec3(-.84,-.43,.46)),B1=normalize(vec3(-.51,.66,.31));float nk=max(0.,dot(N,K1)),nf=max(0.,dot(N,F1)),nb=max(0.,dot(N,B1)),rim=pow(1.-clamp(dot(V,N),0.,1.),3.),sh=3./(f.x*f.x+.005);
 float sp=pow(max(dot(N,normalize(K1+V)),0.),sh)+.5*pow(max(dot(N,normalize(F1+V)),0.),sh)+1.4*pow(max(dot(N,normalize(B1+V)),0.),sh);
 vec3 li=vec3(.44,.49,.59)+vec3(1.05,.94,.82)*nk+vec3(.29,.42,.55)*nf+vec3(.44,.65,.85)*nb,z=c*(li*(1.-.33*f.y)+f.z)*g+mix(vec3(.038),c,f.y)*sp*(1.55+.03*sh);
 z+=rim*vec3(.07,.14,.22)*(.36+nb*2.7)+rim*f.y*c;return z*(.74+.26*smoothstep(0.,.09,p.z));}
#ifdef JUPE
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
vec3 chair(vec3 N,vec3 V){
 vec3 w=pow(abs(nr),vec3(4.));w/=w.x+w.y+w.z;vec3 g=bosse(r*42.,w)+.55*bosse(r*17.+.3,w);vec4 nu=trois(r*9.,w),nl=trois(r*2.7+.2,w),np=trois(r*42.,w);
 vec3 Nd=normalize(N-g*.30),Nm=normalize(mix(N,Nd,.55));
 vec3 c=mix(vec3(dot(peau,vec3(.3,.59,.11))),peau,.80)*1.16*(1.+.42*(nu.a-.48)+.30*(nl.a-.48));c=mix(c,peau*vec3(1.05,.76,.72),clamp(.12+.35*(nl.a-.5),0.,1.));c*=.90+.10*smoothstep(.25,.6,np.b);
 vec3 W=vec3(.46,.20,.13),kd=clamp((vec3(dot(N,K),dot(Nm,K),dot(Nd,K))+W)/(1.+W),0.,1.),fd=clamp((vec3(dot(N,F),dot(Nm,F),dot(Nd,F))+W)/(1.+W),0.,1.),bd=clamp((vec3(dot(N,B),dot(Nm,B),dot(Nd,B))+W)/(1.+W),0.,1.);
 vec3 L=cK*pow(kd,vec3(1.25))+(cF*fd+cB*bd)+ambiance(N);float ru=.54,nv=max(.02,dot(Nd,V)),fr=.026+.40*pow(1.-nv,5.);vec3 h1=normalize(K+V),h2=normalize(F+V),h3=normalize(B+V);
 #define LOBE(h,l) (.70*ggx(max(0.,dot(Nd,h)),ru)+.30*ggx(max(0.,dot(Nd,h)),ru*.62))*(.026+.97*pow(1.-max(0.,dot(V,h)),5.))*smoothstep(0.,.25,dot(N,l))*.34
 vec3 sp=cK*LOBE(h1,K)+cF*LOBE(h2,F)+cB*LOBE(h3,B)+decor(reflect(-V,Nd),.75)*fr*.8;float vo=pow(max(0.,dot(N,h1)),6.)+.45*pow(max(0.,dot(N,h2)),6.)+.85;
 return c*L*mix(1.36,1.10,smoothstep(.08,.24,dot(peau,vec3(.3,.59,.11))))+vec3(.034,.032,.029)*vo+sp*smoothstep(.10,.55,np.b);}
#endif
void main(){
 vec3 N=normalize(n),V=normalize(cameraPosition-p);
 #ifdef MIROIR
 V=normalize(vec3(cameraPosition.xy,-cameraPosition.z)-p);
 #endif
 #ifndef ORNE
 // Sous un bras levé, la normale calculée s'écarte de la vraie surface : elle y revient.
 vec3 G=normalize(cross(dFdx(p),dFdy(p)));if(dot(G,V)<0.)G=-G;if(dot(N,G)<0.)N=-N;N=normalize(mix(N,G,smoothstep(.12,.45,1.-dot(N,G))));
 #endif
 if(dot(N,V)<0.)N=-N;
 #ifdef JUPE
 vec3 c,f;motif(tc,c,f);vec3 z=ecran(tissu(c,f,N,V,1.));
 #elif defined(ORNE)
 vec3 z=ecran(tissu(tc,tf,N,V,1.));
 #else
 vec2 l=lieu();vec4 c=texture2D(tenueC,l);vec3 f=texture2D(tenueM,l).rgb;float nu=r.z<${(info.rest[OS.cotes[0].main][2]+.012).toFixed(4)}&&q2.y>.5?1.:1.-smoothstep(.35,.65,c.a);
 vec3 z=vec3(0.);if(nu>0.)z+=nu*film(chair(N,V));if(nu<1.)z+=(1.-nu)*ecran(tissu(c.rgb*c.rgb,f,N,V,1.));
 #endif
 #ifdef MIROIR
 z=mix(vec3(.27,.46,.58),z,.6);
 #endif
 gl_FragColor=vec4(z,1.);
}`;
const corpsPoses=[];
// Les 17 os d'un rendu : rotation, place du pivot, échelle.
const osLus=rig=>{const t=new V(),q=new Q(),s=new V();return Array.from({length:17},(_,j)=>{rig[j].decompose(t,q,s);t.fromArray(info.rest[j]).applyMatrix4(rig[j]);return {q:q.toArray(),t:t.toArray(),s:s.toArray()}})};
// rig : matrices des 17 os. Un corps par rendu : la patinoire, puis l'aperçu.
function creerCorps(monde,rig,avecMiroir){
 const u={qr:{value:Array.from({length:NOS_CORPS},()=>new T.Vector4(0,0,0,1))},qd:{value:Array.from({length:NOS_CORPS},()=>new T.Vector4())},ech:{value:Array.from({length:NOS_CORPS},()=>new V(1,1,1))},pivots:{value:Array.from({length:NOS_CORPS},(_,j)=>new V(...info.rest[PARENT_OS[j]]))},grip:{value:avecMiroir?gripAmount:new T.Vector2()},grain:{value:grainPeau},peau:couleursVisage.peau,argile:couleursVisage.argile,...tenueU};
 const pieces=[];for(const m of avecMiroir?[{},{MIROIR:1}]:[{}])for(const orne of [false,true]){const o=new T.Mesh(orne?geometrieOrne:geometriePeau,new T.ShaderMaterial({defines:{...m,...(orne?{ORNE:1}:{})},uniforms:u,vertexShader:corpsV,fragmentShader:corpsF,side:T.DoubleSide}));o.frustumCulled=false;o.renderOrder=m.MIROIR?1:2;monde.add(o);pieces.push([o,orne]);
  // Les os sont relus juste avant chaque dessin : la pose vient d'être calculée.
  if(!orne)o.onBeforeRender=()=>lire()}
 const t=new V(),q=new Q(),s=new V(),r=new V();
 function lire(){
  const poser=(j,q,t,s)=>{r.copy(u.pivots.value[j]).applyQuaternion(q);const x=.5*(t.x-r.x),y=.5*(t.y-r.y),z=.5*(t.z-r.z);u.qr.value[j].set(q.x,q.y,q.z,q.w);u.qd.value[j].set(x*q.w+y*q.z-z*q.y,y*q.w+z*q.x-x*q.z,z*q.w+x*q.y-y*q.x,-x*q.x-y*q.y-z*q.z);u.ech.value[j].copy(s)};
  osDuCorps(osLus(rig),assets.corps.anatomie,u.grip.value.toArray().map(v=>Math.min(1,v*2))).forEach((o,j)=>poser(j,q.fromArray(o.q),t.fromArray(o.t),s.fromArray(o.s)));
 }
 jupeVivante.montrer(monde,rig,avecMiroir,u);
 const moi={lire,montrer(v){for(const [o] of pieces)o.visible=v},vetir(){for(const [o,orne] of pieces)if(orne)o.geometry=geometrieOrne}};corpsPoses.push(moi);return moi;
}
