// Physique des cheveux. Une soixantaine de mèches guides sont calculées, tous les cheveux les suivent.
// Méthode de TressFX (AMD) réécrite ici : inertie et gravité, rappel vers la coiffure, forme locale, longueur, chocs.
// Ce fichier ne dépend pas de l'affichage : tests/physique.cjs le fait tourner seul.
const NOEUDS=14,PAS_CHEVEUX=1/120,ELAN=65535;
const PHYSIQUE={gravite:9.81,coiffe:.2,air:.35,air2:.06,frottement:2.6,tenue:.0012,forme:.02,tours:8,adherence:.06};
const adouci=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const transformer=(m,x,y,z,r,o)=>{r[o]=m[0]*x+m[4]*y+m[8]*z+m[12];r[o+1]=m[1]*x+m[5]*y+m[9]*z+m[13];r[o+2]=m[2]*x+m[6]*y+m[10]*z+m[14]};
// Inverse d'une matrice de solide (rotation, échelle uniforme, position).
function inverser(m,r){
 const k=1/(m[0]*m[0]+m[1]*m[1]+m[2]*m[2]);
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)r[4*j+i]=m[4*i+j]*k;
 for(let i=0;i<3;i++)r[12+i]=-(r[i]*m[12]+r[4+i]*m[13]+r[8+i]*m[14]);
 r[3]=r[7]=r[11]=0;r[15]=1;return r;
}
function quatDe(m,q){
 const k=1/Math.hypot(m[0],m[1],m[2]),a=m[0]*k,b=m[5]*k,c=m[10]*k,t=a+b+c;let s;
 if(t>0){s=2*Math.sqrt(t+1);q[3]=s/4;q[0]=(m[6]-m[9])*k/s;q[1]=(m[8]-m[2])*k/s;q[2]=(m[1]-m[4])*k/s}
 else if(a>b&&a>c){s=2*Math.sqrt(1+a-b-c);q[3]=(m[6]-m[9])*k/s;q[0]=s/4;q[1]=(m[4]+m[1])*k/s;q[2]=(m[8]+m[2])*k/s}
 else if(b>c){s=2*Math.sqrt(1+b-a-c);q[3]=(m[8]-m[2])*k/s;q[0]=(m[4]+m[1])*k/s;q[1]=s/4;q[2]=(m[9]+m[6])*k/s}
 else{s=2*Math.sqrt(1+c-a-b);q[3]=(m[1]-m[4])*k/s;q[0]=(m[8]+m[2])*k/s;q[1]=(m[9]+m[6])*k/s;q[2]=s/4}
 return q;
}
const VT=[0,0,0];
function tournerPar(q,x,y,z){
 const a=2*(q[1]*z-q[2]*y),b=2*(q[2]*x-q[0]*z),c=2*(q[0]*y-q[1]*x);
 VT[0]=x+q[3]*a+q[1]*c-q[2]*b;VT[1]=y+q[3]*b+q[2]*a-q[0]*c;VT[2]=z+q[3]*c+q[0]*b-q[1]*a;return VT;
}
// Ajoute à q la plus petite rotation qui amène la direction a sur la direction b.
function suivre(q,ax,ay,az,bx,by,bz){
 const k=1/Math.sqrt(((ax*ax+ay*ay+az*az)*(bx*bx+by*by+bz*bz))||1e-20),w0=1+(ax*bx+ay*by+az*bz)*k;
 if(w0<1e-4)return q;
 const x=(ay*bz-az*by)*k,y=(az*bx-ax*bz)*k,z=(ax*by-ay*bx)*k,n=1/Math.sqrt(x*x+y*y+z*z+w0*w0),X=x*n,Y=y*n,Z=z*n,W=w0*n,a=q[0],b=q[1],c=q[2],d=q[3];
 q[0]=W*a+X*d+Y*c-Z*b;q[1]=W*b+Y*d+Z*a-X*c;q[2]=W*c+Z*d+X*b-Y*a;q[3]=W*d-X*a-Y*b-Z*c;return q;
}
// Volume par tranches : largeur, profondeur et milieu à chaque hauteur. pts : [x,y,z,…] au repos.
function tranches(pts,bas,haut,n=24){
 const d=(haut-bas)/(n-1),L=Array.from({length:n},()=>[]),a=new Float32Array(n),b=new Float32Array(n),y=new Float32Array(n);
 for(let i=0;i<pts.length;i+=3){const k=Math.round((pts[i+2]-bas)/d);if(k>=0&&k<n)L[k].push(i)}
 for(let k=0;k<n;k++){
  if(L[k].length<6)continue;let x=0,u=1e9,v=-1e9;
  for(const i of L[k]){x=Math.max(x,Math.abs(pts[i]));u=Math.min(u,pts[i+1]);v=Math.max(v,pts[i+1])}
  a[k]=Math.max(.005,x);b[k]=Math.max(.005,(v-u)/2);y[k]=(u+v)/2;
  const e=L[k].map(i=>Math.hypot(pts[i]/a[k],(pts[i+1]-y[k])/b[k])).sort((p,q)=>p-q),g=Math.min(1.12,e[Math.floor(.9*(e.length-1))]);a[k]*=g;b[k]*=g;
 }
 // Une tranche vide reprend sa voisine.
 for(let k=1;k<n;k++)if(!a[k]){a[k]=a[k-1];b[k]=b[k-1];y[k]=y[k-1]}
 for(let k=n-2;k>=0;k--)if(!a[k]){a[k]=a[k+1];b[k]=b[k+1];y[k]=y[k+1]}
 return {bas,haut,d,n,a,b,y};
}
// 1 à la surface, moins dedans. Au-dessus et au-dessous, le volume se ferme en dôme.
function dansTranches(t,x,y,z){
 let k=(z-t.bas)/t.d,dz=0;if(k<0){dz=-k*t.d/.03;k=0}if(k>t.n-1){dz=(k-t.n+1)*t.d/.02;k=t.n-1}
 const i=Math.min(t.n-2,Math.floor(k)),f=k-i,a=t.a[i]+(t.a[i+1]-t.a[i])*f,b=t.b[i]+(t.b[i+1]-t.b[i])*f,m=t.y[i]+(t.y[i+1]-t.y[i])*f;
 const u=x/a,v=(y-m)/b;return Math.sqrt(u*u+v*v+dz*dz);
}
const LOC=new Float64Array(3),LOC2=new Float64Array(3);
// Pousse le point o hors du volume, sans aller plus loin que sa place au repos.
function repousserTranches(t,m,inv,X,o,lim){
 transformer(inv,X[o],X[o+1],X[o+2],LOC,0);const x=LOC[0],y=LOC[1],z=LOC[2];if(z<t.bas-.03||z>t.haut+.02)return;
 const e=dansTranches(t,x,y,z);if(e>=lim)return;
 const h=.002,gx=(dansTranches(t,x+h,y,z)-e)/h,gy=(dansTranches(t,x,y+h,z)-e)/h,gz=(dansTranches(t,x,y,z+h)-e)/h,g=gx*gx+gy*gy+gz*gz;if(g<1)return;
 const k=Math.min(.03/Math.sqrt(g),(lim-e)/g);transformer(m,x+gx*k,y+gy*k,z+gz*k,LOC2,0);X[o]=LOC2[0];X[o+1]=LOC2[1];X[o+2]=LOC2[2];
}
function distanceSegment(c,x,y,z){
 const dx=c.b[0]-c.a[0],dy=c.b[1]-c.a[1],dz=c.b[2]-c.a[2],t=Math.max(0,Math.min(1,((x-c.a[0])*dx+(y-c.a[1])*dy+(z-c.a[2])*dz)/(dx*dx+dy*dy+dz*dz)));
 LOC2[0]=x-c.a[0]-t*dx;LOC2[1]=y-c.a[1]-t*dy;LOC2[2]=z-c.a[2]-t*dz;return Math.sqrt(LOC2[0]*LOC2[0]+LOC2[1]*LOC2[1]+LOC2[2]*LOC2[2]);
}
function repousserSegment(c,m,inv,X,o,lim){
 transformer(inv,X[o],X[o+1],X[o+2],LOC,0);const x=LOC[0],y=LOC[1],z=LOC[2],d=distanceSegment(c,x,y,z);if(d>=lim||d<1e-6)return;
 const k=Math.min(.03,lim-d)/d;transformer(m,x+LOC2[0]*k,y+LOC2[1]*k,z+LOC2[2]*k,LOC2,0);X[o]=LOC2[0];X[o+1]=LOC2[1];X[o+2]=LOC2[2];
}
// base : guides au repos, repère de la tête. libre : 0 tenu par le crâne, 1 libre. rayon : épaisseur de la mèche.
// volumes : [{type:'tranches'|'segment', os, forme, rayon}], repos : matrices des os au repos. L'os 0 est la tête.
function creerGuides(base,libre,rayon,volumes,repos){
 const n=base.length/3,G=n/NOEUDS,X=new Float64Array(3*n),P=new Float64Array(3*n),B=new Float64Array(3*n),E=new Float64Array(3*n),avant=new Float64Array(3),loc=[new Float32Array(3*n),new Float32Array(3*n)],long=new Float32Array(n),lim=volumes.map(()=>new Float32Array(n)),inv=repos.map(()=>new Float64Array(16)),q=[0,0,0,1],w=[0,0,0],but=[0,0,0],D=new Float64Array(3*n);
 for(let i=0;i<n;i++)if(i%NOEUDS)long[i]=Math.hypot(...[0,1,2].map(k=>base[3*i+k]-base[3*i-3+k]));
 // Près de la racine, un cheveu déjà collé au corps au repos a le droit d'y rester. Plus bas, il doit en sortir.
 volumes.forEach((v,c)=>{inverser(repos[v.os],inv[v.os]);for(let i=0;i<n;i++){
  transformer(repos[0],base[3*i],base[3*i+1],base[3*i+2],but,0);transformer(inv[v.os],...but,but,0);
  const seg=v.type==='segment',plein=seg?v.rayon+rayon[i]:1+rayon[i]/.09,ici=Math.min(plein,(seg?distanceSegment:dansTranches)(v.forme,...but));lim[c][i]=ici+(plein-ici)*adouci(.6,1,libre[i])*(v.os!==0);
 }});
 function garder(){const h=inverser(repos.actuel[0],inv[0]);loc.reverse();for(let i=0;i<n;i++)transformer(h,X[3*i],X[3*i+1],X[3*i+2],loc[1],3*i)}
 function placer(os){repos.actuel=os;for(let i=0;i<n;i++)transformer(os[0],base[3*i],base[3*i+1],base[3*i+2],X,3*i);P.set(X);B.set(X);garder();loc[0].set(loc[1])}
 // Choc mou : ni vitesse vers le corps ni rebond, et un peu de frottement.
 function chocs(i,os){
  const o=3*i,r=PHYSIQUE.adherence;
  for(let v=0;v<volumes.length;v++){
   const s=volumes[v];avant[0]=X[o];avant[1]=X[o+1];avant[2]=X[o+2];(s.type==='segment'?repousserSegment:repousserTranches)(s.forme,os[s.os],inv[s.os],X,o,lim[v][i]);
   const a=X[o]-avant[0],b=X[o+1]-avant[1],e=X[o+2]-avant[2],l2=a*a+b*b+e*e;if(l2<1e-16)continue;
   const u=X[o]-P[o]-E[o],m=X[o+1]-P[o+1]-E[o+1],z=X[o+2]-P[o+2]-E[o+2],kn=(u*a+m*b+z*e)/l2;
   P[o]+=kn*a*(1-r)+u*r;P[o+1]+=kn*b*(1-r)+m*r;P[o+2]+=kn*e*(1-r)+z*r;
  }
 }
 function avancer(os,souplesse=1){
  repos.actuel=os;const H=os[0],h=PAS_CHEVEUX,g=PHYSIQUE.gravite,kq=1/Math.hypot(H[0],H[1],H[2]);
  // Une petite part du poids est déjà dans la coiffure au repos.
  const c0=PHYSIQUE.coiffe*g*kq*h*h,ax=c0*H[8],ay=c0*H[9],az=c0*H[10]-g*h*h,frot=1-Math.exp(-h*PHYSIQUE.frottement);
  for(const v of volumes)inverser(os[v.os],inv[v.os]);
  for(let i=0;i<n;i++){
   const o=3*i,f=libre[i]*souplesse;transformer(H,base[o],base[o+1],base[o+2],but,0);
   if(f<.02){for(let k=0;k<3;k++){P[o+k]=X[o+k];X[o+k]=B[o+k]=but[k]}continue}
   for(let k=0;k<3;k++){w[k]=X[o+k]-P[o+k];E[o+k]=but[k]-B[o+k];w[k]+=(E[o+k]-w[k])*frot;B[o+k]=but[k]}
   const v=Math.sqrt(w[0]*w[0]+w[1]*w[1]+w[2]*w[2])/h,air=1/(1+h*(PHYSIQUE.air+PHYSIQUE.air2*v)),r=Math.min(1,.12/(v*h*air+1e-9))*air,t=PHYSIQUE.tenue*(1+3*(1-souplesse))+.45*(1-f)**3;
   P[o]=X[o];P[o+1]=X[o+1];P[o+2]=X[o+2];
   X[o]+=w[0]*r+ax*f;X[o+1]+=w[1]*r+ay*f;X[o+2]+=w[2]*r+az*f;for(let k=0;k<3;k++)X[o+k]+=(but[k]-X[o+k])*t;
  }
  // Forme locale : la direction que chaque segment aurait dans la coiffure, vue depuis le segment précédent.
  quatDe(H,q);const q0=q.slice();
  for(let c=0;c<G;c++){for(let k=0;k<4;k++)q[k]=q0[k];
   for(let j=1;j<NOEUDS;j++){const o=3*(c*NOEUDS+j),d=tournerPar(q,base[o]-base[o-3],base[o+1]-base[o-2],base[o+2]-base[o-1]);D[o]=d[0];D[o+1]=d[1];D[o+2]=d[2];suivre(q,D[o],D[o+1],D[o+2],X[o]-X[o-3],X[o+1]-X[o-2],X[o+2]-X[o-1])}}
  for(let tour=0;tour<PHYSIQUE.tours;tour++)for(let i=0;i<n;i++){
   if(!(i%NOEUDS)||libre[i]*souplesse<.02)continue;
   const o=3*i,tient=libre[i-1]*souplesse<.02||i%NOEUDS===1,a=tient?1:.5,b=tient?0:.5,kf=PHYSIQUE.forme*(1+6*(1-libre[i]));
   // Chaque segment tire autant sur ses deux bouts : c'est ce qui garde le calcul stable.
   for(let k=0;k<3;k++){const e=(X[o-3+k]+D[o+k]-X[o+k])*kf;X[o+k]+=e*a;X[o-3+k]-=e*b}
   const x=X[o]-X[o-3],y=X[o+1]-X[o-2],z=X[o+2]-X[o-1],l=long[i]/(Math.sqrt(x*x+y*y+z*z)||1e-9)-1;
   X[o]+=x*l*a;X[o+1]+=y*l*a;X[o+2]+=z*l*a;X[o-3]-=x*l*b;X[o-2]-=y*l*b;X[o-1]-=z*l*b;
   if(tour%4===3)chocs(i,os);
  }
  // Rattrapage : longueur exacte, sans rien ajouter à la vitesse.
  for(let i=0;i<n;i++){
   if(!(i%NOEUDS)||libre[i]*souplesse<.02)continue;
   const o=3*i,x=X[o]-X[o-3],y=X[o+1]-X[o-2],z=X[o+2]-X[o-1],l=long[i]/(Math.sqrt(x*x+y*y+z*z)||1e-9)-1;
   X[o]+=x*l;X[o+1]+=y*l;X[o+2]+=z*l;P[o]+=x*l;P[o+1]+=y*l;P[o+2]+=z*l;
  }
  garder();
 }
 // Écrit, pour chaque nœud, la rotation et le déplacement à appliquer aux cheveux autour. a : entre deux pas.
 function ecrire(t,a){
  const [u,v]=loc,c=[0,0,0],r=[0,0,0,1];
  for(let g0=0;g0<G;g0++){q[0]=q[1]=q[2]=0;q[3]=1;
   for(let j=0;j<NOEUDS;j++){
    const i=g0*NOEUDS+j,o=3*i,e=8*i;for(let k=0;k<3;k++)c[k]=u[o+k]+(v[o+k]-u[o+k])*a;
    if(j){const [dx,dy,dz]=tournerPar(q,base[o]-base[o-3],base[o+1]-base[o-2],base[o+2]-base[o-1]);suivre(q,dx,dy,dz,c[0]-w[0],c[1]-w[1],c[2]-w[2])}
    // Entre deux segments, le nœud prend l'angle moyen.
    if(j>1){const p=e-8;let s=0;for(let k=0;k<4;k++)r[k]=t[p+k]+q[k];s=1/Math.hypot(...r);for(let k=0;k<4;k++)r[k]*=s;poser(t,p,r,w,o-3)}
    poser(t,e,q,c,o);w[0]=c[0];w[1]=c[1];w[2]=c[2];
   }
  }
 }
 function poser(t,e,q,c,o){tournerPar(q,base[o],base[o+1],base[o+2]);for(let k=0;k<4;k++)t[e+k]=q[k];for(let k=0;k<3;k++)t[e+4+k]=c[k]-VT[k]}
 // Photo complète du mouvement, pour revenir exactement au même point.
 const noter=()=>[X.slice(),P.slice(),B.slice(),loc[0].slice(),loc[1].slice()];
 const reprendre=s=>{X.set(s[0]);P.set(s[1]);B.set(s[2]);loc[0].set(s[3]);loc[1].set(s[4])};
 return {G,placer,avancer,ecrire,noter,reprendre,X,long,lim,base,libre};
}
// Relie chaque cheveu à une ou deux mèches guides. lots : pièces portées, axes : milieu des queues et des nattes.
function relier(b,peau,fin=null){
 const P=b.repos,at=(v,k)=>P[3*v+k],guides=[],sources=[],libres=[],res=(pts,src)=>{
  // Lissage puis répartition régulière : une boucle ou une ondulation donne un guide droit.
  const n=pts.length,f=Math.max(1,Math.round(n/9)),L=pts.map((_,i)=>{const r=Math.min(f,i,n-1-i),s=[0,0,0];for(let j=i-r;j<=i+r;j++)for(let k=0;k<3;k++)s[k]+=pts[j][k]/(2*r+1);return s});
  const d=[0];for(let i=1;i<n;i++)d.push(d[i-1]+Math.hypot(...L[i].map((x,k)=>x-L[i-1][k])));
  return Array.from({length:NOEUDS},(_,j)=>{const s=d[n-1]*j/(NOEUDS-1);let i=1;while(i<n-1&&d[i]<s)i++;const t=(s-d[i-1])/((d[i]-d[i-1])||1),u=Math.max(0,Math.min(1,t));return {p:L[i].map((x,k)=>L[i-1][k]+(x-L[i-1][k])*u),s,v:src?src[Math.round(i-1+u)]:-1}});
 };
 const ajoute=(N,type)=>{for(const {p,s,v} of N){guides.push(...p);sources.push(v);
  libres.push(type==='queue'?adouci(.006,.045,s):type==='natte'?adouci(.030,-.012,p[2])*(p[1]>0):adouci(.002,.04,s)*adouci(.105,.030,p[2]))}};
 const brins=b.brins,souples=brins.filter(r=>r.regle==='souple'),queues=[],nattes=[];
 for(const {regle,axe} of b.axes||[]){
  const L=regle==='fixe'?queues:nattes,a=axe[0],z=axe[axe.length-1];
  // La touffe au bout d'une tresse prolonge la tresse.
  const i=L.findIndex(o=>Math.hypot(...a.map((x,k)=>x-o[o.length-1][k]))<.02);
  if(i>=0){const f=L[i][L[i].length-1][2];L[i]=[...L[i],...axe.filter(p=>p[2]<f-.002)];continue}if(a[2]-z[2]<.05||axe.length<8||L.some(o=>Math.hypot(...z.map((x,k)=>x-o[o.length-1][k]))<.008))continue;L.push(axe);
 }
 const debutQueue=0;for(const a of queues)ajoute(res(a),'queue');const debutNatte=queues.length;for(const a of nattes)ajoute(res(a),'natte');const debutLache=debutNatte+nattes.length;
 // Mèches lâchées : on choisit les plus éloignées les unes des autres.
 const trait=r=>{const t=[];for(const f of [.35,.65,1]){const v=r.v+2*Math.round(f*(r.k-1));t.push(at(v,0),at(v,1),.5*at(v,2))}return t},T=souples.map(trait),ec=(a,b)=>{let s=0;for(let i=0;i<9;i++)s+=(a[i]-b[i])**2;return s},choisis=[];
 if(souples.length){
  const pas=Math.max(1,Math.floor(souples.length/2500)),d=new Float32Array(souples.length).fill(9);let j=0;
  while(choisis.length<Math.min(60,souples.length)){choisis.push(j);let m=-1,k=0;for(let i=0;i<T.length;i+=pas){d[i]=Math.min(d[i],ec(T[i],T[j]));if(d[i]>m){m=d[i];k=i}}j=k}
  for(const i of choisis){const r=souples[i],src=Array.from({length:r.k},(_,j)=>r.v+2*j);ajoute(res(src.map(v=>[at(v,0),at(v,1),at(v,2)]),src),'')}
 }
 const base=Float32Array.from(guides),n=base.length/3,rayon=new Float32Array(n),poids=new Float32Array(n);
 const surGuide=(g,x,y,z,de,a)=>{let m=1e9,t=0;for(let j=de;j<a;j++){
   const o=3*(g*NOEUDS+j),dx=base[o+3]-base[o],dy=base[o+4]-base[o+1],dz=base[o+5]-base[o+2],u=Math.max(0,Math.min(1,((x-base[o])*dx+(y-base[o+1])*dy+(z-base[o+2])*dz)/(dx*dx+dy*dy+dz*dz+1e-12))),e=(x-base[o]-u*dx)**2+(y-base[o+1]-u*dy)**2+(z-base[o+2]-u*dz)**2;
   if(e<m){m=e;t=j+u}}VT[0]=t;VT[1]=m;return t};
 function lier(c){
  const A=new Uint16Array(4*c.repos.length/3),R=c.repos;let is=0;
  for(const r of c.brins){
   let g1=-1,g2=-1,w=1,arc=0,t=-1;
   const q=[R[3*r.v],R[3*r.v+1],R[3*r.v+2]];
   if(r.regle==='souple'&&choisis.length){let a=9,b2=9;const f=T[is++];choisis.forEach((s,g)=>{const e=ec(f,T[s]);if(e<a){b2=a;g2=g1;a=e;g1=g}else if(e<b2){b2=e;g2=g}});w=b2/(a+b2+1e-12);g1+=debutLache;g2+=debutLache}
   else if(r.regle==='fixe'&&queues.length||r.regle==='segment'&&nattes.length){
    const de=r.regle==='fixe'?debutQueue:debutNatte,a=r.regle==='fixe'?debutNatte:debutLache;let m=1e9;const v=3*(r.v+2*(r.k-1));
    for(let g=de;g<a;g++){surGuide(g,R[v],R[v+1],R[v+2],0,NOEUDS-1);if(VT[1]<m){m=VT[1];g1=g}}g2=g1;
   }
   for(let k=0;k<r.k;k++){
    const i=r.v+2*k,x=R[3*i],y=R[3*i+1],z=R[3*i+2];let s;
    if(k)arc+=Math.hypot(x-R[3*i-6],y-R[3*i-5],z-R[3*i-4]);
    if(g1<0){const a=3*c.anc[i],h=Math.hypot(x-peau[a],y-peau[a+1],z-peau[a+2])*(r.regle==='fixe'?.4:1);s=[ELAN,0,0,Math.min(65535,Math.round(1e5*h))]}
    else{const j=Math.floor(Math.max(0,t));t=t<0?surGuide(g1,x,y,z,0,NOEUDS-1):surGuide(g1,x,y,z,Math.max(0,j-1),Math.min(NOEUDS-1,j+3));
     const nd=g1*NOEUDS+Math.round(t);rayon[nd]+=Math.sqrt(VT[1]);poids[nd]++;s=[g1+256*g2,Math.round(65535*w),Math.round(4000*t),Math.round(65535*(r.regle==='souple'?adouci(.002,.045,arc):1))]}
    A.set(s,4*i);A.set(s,4*i+4);
   }
  }
  return A;
 }
 const liens=lier(b),liensFin=fin&&lier(fin);
 for(let i=0;i<n;i++)rayon[i]=Math.min(.012,poids[i]?.6*rayon[i]/poids[i]:.002);
 // Une queue ou une natte n'a pas de cheveu en son milieu : on suit le plus proche.
 for(let i=0;i<debutLache*NOEUDS;i++){let m=1e9;for(const r of brins)if(r.regle==='fixe'||r.regle==='segment')for(let k=0;k<r.k;k+=2){const v=r.v+2*k,e=(at(v,0)-base[3*i])**2+(at(v,1)-base[3*i+1])**2+(at(v,2)-base[3*i+2])**2;if(e<m){m=e;sources[i]=v}}}
 return {base,libre:Float32Array.from(libres),rayon,sources,liens,liensFin};
}
// Cheveux courts : un seul ressort, d'autant plus visible que le cheveu s'écarte de la peau.
function creerElan(){
 let c1=null,v0=null,x=[0,0,0],v=[0,0,0],avant=[0,0,0];const W=24,A=.28;
 return {noter:()=>[c1,v0,x,v,avant].map(a=>a&&a.slice()),reprendre(s){[c1,v0,x,v,avant]=s.map(a=>a&&a.slice())},remettre(){c1=v0=null;x=[0,0,0];v=[0,0,0];avant=[0,0,0]},
  avancer(H,souplesse){const h=PAS_CHEVEUX,c=[0,0,0];transformer(H,0,.01,.12,c,0);avant=x.slice();
   if(c1){const vit=c.map((q,k)=>(q-c1[k])/h);if(v0)for(let k=0;k<3;k++){const a=Math.max(-60,Math.min(60,(vit[k]-v0[k])/h))-9.81*.5*(H[8+k]-(k===2?1:0));v[k]+=h*(-W*W*x[k]-2*A*W*v[k]-a*souplesse);x[k]+=h*v[k]}v0=vit}c1=c},
  // Dans le repère de la tête, en part de la longueur du cheveu.
  lire(H,a){const d=x.map((q,k)=>(avant[k]+(q-avant[k])*a)*9),r=[0,1,2].map(k=>H[4*k]*d[0]+H[4*k+1]*d[1]+H[4*k+2]*d[2]),l=Math.hypot(...r)||1e-9,s=.40*Math.tanh(l/.40)/l;return r.map(q=>q*s)}};
}
