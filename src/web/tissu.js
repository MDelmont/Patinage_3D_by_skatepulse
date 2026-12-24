// Tissu qui bouge : jupe, manche, jambe, chemise ou voile, calculé point par point.
// Petits pas de temps, longueurs gardées (XPBD), poids, air, chocs avec la vraie peau du corps.
// Ce fichier ne dépend pas de l'affichage : tests/tissu.cjs le fait tourner seul.
const PAS_TISSU=1/120,TISSU={sousPas:4,gravite:9.81,air:3.2,airPlat:.5,pli:.15,biais:.35,frottement:.25,epaisseur:.005,vitesse:14,portee:.07,fond:.03,pousse:.006};
// Une jupe à plat est un morceau de disque : ampleur 1 fait le tour complet, 0 un tube.
// taille : [x,y,z, nx,ny]… la ligne de couture sur le corps au repos, et le dehors.
// ouvert : le tissu ne fait pas le tour, il a deux bords libres.
function couperJupe({taille,rangs,longueur,ampleur,ouvert}){
 const S=taille.length/5,n=S*rangs,repos=new Float32Array(3*n),uv=new Float32Array(2*n),plonge=Math.sqrt(Math.max(0,1-ampleur*ampleur)),index=[];
 for(let j=0;j<rangs;j++)for(let i=0;i<S;i++){const t=5*i,k=S*j+i,l=longueur(i/(ouvert?S-1:S))*j/(rangs-1);repos[3*k]=taille[t]+taille[t+3]*l*ampleur;repos[3*k+1]=taille[t+1]+taille[t+4]*l*ampleur;repos[3*k+2]=taille[t+2]-l*plonge;uv[2*k]=i/(ouvert?S-1:S);uv[2*k+1]=j/(rangs-1);
  if(j&&!(ouvert&&i===S-1)){const a=S*(j-1)+i,b=S*(j-1)+(i+1)%S,c=k,d=S*j+(i+1)%S;(i+j)%2?index.push(a,c,b,b,c,d):index.push(a,c,d,a,d,b)}}
 return {S,rangs,n,repos,uv,ouvert:!!ouvert,index:Uint32Array.from(index)};
}
// Peau posée, comme dans corpsRendu.js : quaternions duaux, mêlés au mélange droit.
// os : [{q,t,s,p}], chaque os tourne autour de p, amené en t.
function peauPosee(os,pos,nor,os4,poids4,n,P,N){
 const m=os.length,D=new Float64Array(14*m);
 for(let j=0;j<m;j++){const {q,t,s,p}=os[j],o=14*j;tournerPar(q,p[0],p[1],p[2]);const x=.5*(t[0]-VT[0]),y=.5*(t[1]-VT[1]),z=.5*(t[2]-VT[2]);
  D[o]=q[0];D[o+1]=q[1];D[o+2]=q[2];D[o+3]=q[3];D[o+4]=x*q[3]+y*q[2]-z*q[1];D[o+5]=y*q[3]+z*q[0]-x*q[2];D[o+6]=z*q[3]+x*q[1]-y*q[0];D[o+7]=-x*q[0]-y*q[1]-z*q[2];D[o+8]=s[0];D[o+9]=s[1];D[o+10]=s[2];D[o+11]=p[0];D[o+12]=p[1];D[o+13]=p[2]}
 for(let v=0;v<n;v++){
  let a=0,b=0,c=0,d=0,e=0,f=0,g=0,h=0,x=0,y=0,z=0,u=0,r=0,w=0;const X=pos[3*v],Y=pos[3*v+1],Z=pos[3*v+2];
  for(let i=0;i<4;i++){const k=poids4[4*v+i];if(k<=0)continue;const o=14*os4[4*v+i],px=D[o+11]+D[o+8]*(X-D[o+11]),py=D[o+12]+D[o+9]*(Y-D[o+12]),pz=D[o+13]+D[o+10]*(Z-D[o+13]),A=D[o],B=D[o+1],C=D[o+2],W=D[o+3],E=D[o+4],F=D[o+5],G=D[o+6],H=D[o+7];
   a+=k*A;b+=k*B;c+=k*C;d+=k*W;e+=k*E;f+=k*F;g+=k*G;h+=k*H;x+=k*px;y+=k*py;z+=k*pz;
   const l=B*pz-C*py+W*px,q=C*px-A*pz+W*py,s=A*py-B*px+W*pz;
   u+=k*(px+2*(B*s-C*q+W*E-H*A+B*G-C*F));r+=k*(py+2*(C*l-A*s+W*F-H*B+C*E-A*G));w+=k*(pz+2*(A*q-B*l+W*G-H*C+A*F-B*E))}
  const i=1/Math.sqrt(a*a+b*b+c*c+d*d);a*=i;b*=i;c*=i;d*=i;e*=i;f*=i;g*=i;h*=i;
  const l=b*z-c*y+d*x,q=c*x-a*z+d*y,s=a*y-b*x+d*z;
  P[3*v]=.55*(x+2*(b*s-c*q+d*e-h*a+b*g-c*f))+.45*u;P[3*v+1]=.55*(y+2*(c*l-a*s+d*f-h*b+c*e-a*g))+.45*r;P[3*v+2]=.55*(z+2*(a*q-b*l+d*g-h*c+a*f-b*e))+.45*w;
  if(N){const X=nor[3*v],Y=nor[3*v+1],Z=nor[3*v+2],l=b*Z-c*Y+d*X,q=c*X-a*Z+d*Y,s=a*Y-b*X+d*Z;N[3*v]=X+2*(b*s-c*q);N[3*v+1]=Y+2*(c*l-a*s);N[3*v+2]=Z+2*(a*q-b*l)}
 }
}
// Points de la peau que le tissu peut toucher : un tous les deux centimètres, avec leurs voisins.
const VOISINS=10;
function peauTouchee({position,os4,poids4,choisir},pas=.018){
 const cases=new Map(),n0=position.length/3;for(let v=0;v<n0;v++)if(choisir(v)){const k=[0,1,2].map(e=>Math.floor(position[3*v+e]/pas)).join();if(!cases.has(k))cases.set(k,[]);cases.get(k).push(v)}
 const l=[...cases.values()].map(c=>{const m=[0,1,2].map(e=>c.reduce((t,v)=>t+position[3*v+e],0)/c.length),d=v=>[0,1,2].reduce((t,e)=>t+(position[3*v+e]-m[e])**2,0);return c.reduce((a,b)=>d(b)<d(a)?b:a)}),n=l.length;
 const pos=new Float32Array(3*n),nor=new Float32Array(3*n),o=new Uint8Array(4*n),w=new Float32Array(4*n),voisins=new Int32Array(VOISINS*n);
 l.forEach((v,i)=>{for(let e=0;e<3;e++)pos[3*i+e]=position[3*v+e];for(let e=0;e<4;e++){o[4*i+e]=os4[4*v+e];w[4*i+e]=poids4[4*v+e]}});
 for(let i=0;i<n;i++){const d=[];for(let k=0;k<n;k++)if(k!==i){const e=(pos[3*k]-pos[3*i])**2+(pos[3*k+1]-pos[3*i+1])**2+(pos[3*k+2]-pos[3*i+2])**2;if(e<.0036)d.push([e,k])}d.sort((a,b)=>a[0]-b[0]);for(let e=0;e<VOISINS;e++)voisins[VOISINS*i+e]=d[e]?.[1]??i}
 // former : les mêmes points sur un autre corps.
 return {n,voisins,former(position,normale){l.forEach((v,i)=>{for(let e=0;e<3;e++){pos[3*i+e]=position[3*v+e];nor[3*i+e]=normale[3*v+e]}});return this},poser:(os,P,N)=>peauPosee(os,pos,nor,o,w,n,P,N)};
}
// Surface affichée : deux fois plus fine, arrondie entre les points calculés.
function affinerTissu(coupe){
 const {S,rangs,ouvert}=coupe,s=ouvert?2*S-1:2*S+1,r=2*rangs-1,col=ouvert?k=>Math.max(0,Math.min(S-1,k)):k=>(k+S)%S,index=[],uv=new Float32Array(2*s*r),L=new Float32Array(3*s*rangs);
 for(let j=0;j<r;j++)for(let i=0;i<s;i++){const k=j*s+i;uv[2*k]=i/(s-1);uv[2*k+1]=j/(r-1);if(j&&i)index.push(k-s-1,k-1,k-s,k-s,k-1,k)}
 return {n:s*r,uv,index:Uint32Array.from(index),
  ecrire(X,P,N){
   const c=(a,b,d,e)=>.5625*(b+d)-.0625*(a+e);
   for(let j=0;j<rangs;j++)for(let i=0;i<s;i++)for(let e=0;e<3;e++){const q=i>>1,x=k=>X[3*(S*j+col(k))+e];L[3*(s*j+i)+e]=i%2?c(x(q-1),x(q),x(q+1),x(q+2)):x(q)}
   for(let j=0;j<r;j++)for(let i=0;i<s;i++)for(let e=0;e<3;e++){const q=j>>1,x=k=>L[3*(s*Math.max(0,Math.min(rangs-1,k))+i)+e];P[3*(s*j+i)+e]=j%2?c(x(q-1),x(q),x(q+1),x(q+2)):x(q)}
   for(let j=0;j<r;j++)for(let i=0;i<s;i++){const k=3*(s*j+i),a=3*(s*j+(i===s-1?ouvert?i:1:i+1)),b=3*(s*j+(i?i-1:ouvert?0:s-2)),d=j?k-3*s:k,g=j<r-1?k+3*s:k,ux=P[a]-P[b],uy=P[a+1]-P[b+1],uz=P[a+2]-P[b+2],vx=P[d]-P[g],vy=P[d+1]-P[g+1],vz=P[d+2]-P[g+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=1/(Math.sqrt(x*x+y*y+z*z)||1);N[k]=x*l;N[k+1]=y*l;N[k+2]=z*l}
  }};
}
// couture(os,sortie) écrit la première rangée, tenue au corps, puis la dernière si coupe.fin (poignet, taille, cheville).
// coupe.tendu : longueur du tissu par rapport à sa place, plus de 1 fait bouffer. coupe.debut : forme de départ, posée avec le corps.
// coupe.franges : des fils presque libres, à peine liés à leurs voisins.
// coupe.ressort : rappel léger vers la forme de départ. Les franges d'une jambe s'écartent au lieu de pendre en une seule ligne.
// coupe.guide {poser(os,G,D), loin} : place de chaque point sur la peau et sens vers l'extérieur. Un bras rapide ne peut plus sortir de sa manche.
function creerTissu(coupe,peau,couture){
 const {S,rangs,n,repos,ouvert,fin,tendu=1}=coupe,libre=fin?n-S:n,tenus=fin?2*S:S,X=new Float64Array(3*n),avant=new Float64Array(3*n),P=new Float64Array(3*n),W=new Float64Array(3*n),N=new Float64Array(3*n),bord0=new Float64Array(3*tenus),bord1=new Float64Array(3*tenus),A=[],B=[],L=[],K=[],attache=new Float32Array(n);
 let peau0=new Float64Array(3*peau.n),peau1=new Float64Array(3*peau.n);const guide=coupe.guide,fr=coupe.franges,D=new Float64Array(guide?3*n:0);let G0=new Float64Array(D.length),G1=new Float64Array(D.length);
 const F=new Float64Array(coupe.ressort?3*n:0),peauN=new Float64Array(3*peau.n),pres=new Int32Array(n),V0=peau.voisins;let tour=0,ech=1;
 const loin=(a,b)=>Math.hypot(repos[3*a]-repos[3*b],repos[3*a+1]-repos[3*b+1],repos[3*a+2]-repos[3*b+2]),tenu=k=>k<S||k>=libre,rang=k=>Math.floor(k/S),lien=(a,b,k)=>{if(tenu(a)&&tenu(b))return;A.push(a);B.push(b);L.push(loin(a,b)*(rang(a)===rang(b)?1:tendu));K.push(k)};
 for(let j=0;j<rangs;j++)for(let i=0;i<S;i++){const k=S*j+i,d=S*j+(i+1)%S,cote=!ouvert||i<S-1;
  if(j){lien(k-S,k,1);if(cote&&!fr){lien(k-S,d,TISSU.biais);lien(d-S,k,TISSU.biais)}attache[k]=attache[k-S]+loin(k-S,k)*tendu}if(cote)lien(k,d,fr?.04:1);
  if(j>1)lien(k-2*S,k,TISSU.pli);if(!fr&&(!ouvert||i<S-2))lien(k,S*j+(i+2)%S,TISSU.pli)}
 const nA=Uint32Array.from(A),nB=Uint32Array.from(B),nL=Float64Array.from(L),nK=Float64Array.from(K),m=nA.length,fA=Uint8Array.from(A,k=>tenu(k)?0:1),fB=Uint8Array.from(B,k=>tenu(k)?0:1);
 // La dernière rangée tenue se range après la première.
 const tenir=(D,C)=>{for(let i=0;i<3*S;i++)D[i]=C[i];if(fin)for(let i=0;i<3*S;i++)D[3*libre+i]=C[3*S+i]};
 const ecart=(i,v)=>{const x=X[3*i]-peau1[3*v],y=X[3*i+1]-peau1[3*v+1],z=X[3*i+2]-peau1[3*v+2];return x*x+y*y+z*z};
 function chercher(i){let b=0,m=9;for(let v=0;v<peau.n;v++){const d=ecart(i,v);if(d<m){m=d;b=v}}pres[i]=b}
 // Le point de peau le plus proche change peu d'un pas à l'autre : on passe de voisin en voisin. Chacun son tour, on revérifie partout.
 function suivrePeau(){
  for(let i=S;i<libre;i++){
   if(i%30===tour%30){const v=pres[i];chercher(i);if(ecart(i,v)<1.2*ecart(i,pres[i]))pres[i]=v}
   let v=pres[i],d=ecart(i,v);for(let g=0;g<8;g++){let b=v;for(let e=0;e<VOISINS;e++){const w=V0[VOISINS*v+e],x=ecart(i,w);if(x<d){d=x;b=w}}if(b===v)break;v=b}pres[i]=v;
  }tour++;
 }
 function placer(os){
  const o=os[0],q=o.q;ech=o.s[0];couture(os,bord0);peau.poser(os,peau1,peauN);peau0.set(peau1);if(guide){guide.poser(os,G1,D);G0.set(G1)}
  if(coupe.debut)coupe.debut(os,X);else for(let k=0;k<n;k++){tournerPar(q,o.s[0]*(repos[3*k]-o.p[0]),o.s[1]*(repos[3*k+1]-o.p[1]),o.s[2]*(repos[3*k+2]-o.p[2]));for(let e=0;e<3;e++)X[3*k+e]=VT[e]+o.t[e]}
  tenir(X,bord0);P.set(X);avant.set(X);W.fill(0);tour=0;for(let i=S;i<libre;i++)chercher(i);
 }
 // Un point qui entre dans la peau en ressort, sans rebond, et freine un peu dessus. f : avancement dans le pas.
 function chocs(f,M){
  const e0=TISSU.epaisseur*ech,c=TISSU.frottement,fond=-TISSU.fond*ech,pousse=TISSU.pousse*ech,r2=(TISSU.portee*ech)**2;
  for(let k=S;k<libre;k++){
   const i=3*k,v=3*pres[k],a=X[i]-peau0[v]-(peau1[v]-peau0[v])*f,b=X[i+1]-peau0[v+1]-(peau1[v+1]-peau0[v+1])*f,g=X[i+2]-peau0[v+2]-(peau1[v+2]-peau0[v+2])*f,x=peauN[v],y=peauN[v+1],z=peauN[v+2],d=a*x+b*y+g*z;
   if(d>=e0||d<fond||a*a+b*b+g*g>r2)continue;const h=Math.min(e0-d,pousse);X[i]+=h*x;X[i+1]+=h*y;X[i+2]+=h*z;
   const u=X[i]-P[i]-(peau1[v]-peau0[v])/M,p=X[i+1]-P[i+1]-(peau1[v+1]-peau0[v+1])/M,q=X[i+2]-P[i+2]-(peau1[v+2]-peau0[v+2])/M,s=Math.max(0,u*x+p*y+q*z)*(1-c);
   P[i]+=s*x+u*c;P[i+1]+=s*y+p*c;P[i+2]+=s*z+q*c;
  }
 }
 // Jamais de l'autre côté du bras ou de la jambe, jamais trop loin non plus.
 function garder(f,M){
  const e0=TISSU.epaisseur*ech,c=TISSU.frottement;
  for(let k=S;k<libre;k++){
   const i=3*k,gx=G0[i]+(G1[i]-G0[i])*f,gy=G0[i+1]+(G1[i+1]-G0[i+1])*f,gz=G0[i+2]+(G1[i+2]-G0[i+2])*f,x=D[i],y=D[i+1],z=D[i+2];let a=X[i]-gx,b=X[i+1]-gy,g=X[i+2]-gz,q=0;const d=a*x+b*y+g*z;
   if(d<e0){const h=e0-d;a+=h*x;b+=h*y;g+=h*z;q=1}
   const l=Math.sqrt(a*a+b*b+g*g),m=guide.loin[k]*ech;if(l>m){const h=m/l;a*=h;b*=h;g*=h;q=1}
   if(!q)continue;X[i]=gx+a;X[i+1]=gy+b;X[i+2]=gz+g;
   // Repoussé, le tissu prend un peu de la vitesse du corps, sans rebondir.
   const u=X[i]-P[i]-(G1[i]-G0[i])/M,p=X[i+1]-P[i+1]-(G1[i+1]-G0[i+1])/M,r=X[i+2]-P[i+2]-(G1[i+2]-G0[i+2])/M,s=Math.max(0,u*x+p*y+r*z)*(1-c);P[i]+=s*x+u*c;P[i+1]+=s*y+p*c;P[i+2]+=s*z+r*c;
  }
 }
 function normales(){
  for(let j=0;j<rangs;j++)for(let i=0;i<S;i++){const k=3*(S*j+i),a=3*(S*j+(ouvert?Math.min(S-1,i+1):(i+1)%S)),b=3*(S*j+(ouvert?Math.max(0,i-1):(i+S-1)%S)),c=j?k-3*S:k,d=j<rangs-1?k+3*S:k,ux=X[a]-X[b],uy=X[a+1]-X[b+1],uz=X[a+2]-X[b+2],vx=X[c]-X[d],vy=X[c+1]-X[d+1],vz=X[c+2]-X[d+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=1/(Math.sqrt(x*x+y*y+z*z)||1);N[k]=x*l;N[k+1]=y*l;N[k+2]=z*l}
 }
 function avancer(os){
  avant.set(X);  ech=os[0].s[0];const M=TISSU.sousPas,h=PAS_TISSU/M,{gravite,air,airPlat,vitesse}=TISSU;[peau0,peau1]=[peau1,peau0];peau.poser(os,peau1,peauN);if(guide){[G0,G1]=[G1,G0];guide.poser(os,G1,D)}couture(os,bord1);normales();suivrePeau();if(coupe.ressort)coupe.debut(os,F);
  for(let s=1;s<=M;s++){
   for(let i=3*S;i<3*libre;i+=3){
    // L'air freine surtout ce qui se présente à plat : la jupe se gonfle et se soulève.
    let x=W[i],y=W[i+1],z=W[i+2]-gravite*h;const vn=x*N[i]+y*N[i+1]+z*N[i+2],kn=vn*(1/(1+h*air*Math.abs(vn))-1),kt=1/(1+h*airPlat);
    x=(x+kn*N[i])*kt;y=(y+kn*N[i+1])*kt;z=(z+kn*N[i+2])*kt;const l=Math.sqrt(x*x+y*y+z*z),c=l>vitesse?vitesse/l:1;
    P[i]=X[i];P[i+1]=X[i+1];P[i+2]=X[i+2];X[i]+=h*x*c;X[i+1]+=h*y*c;X[i+2]+=h*z*c;
   }
   for(let i=0;i<3*S;i++)X[i]=bord0[i]+(bord1[i]-bord0[i])*s/M;
   if(fin)for(let i=0;i<3*S;i++)X[3*libre+i]=bord0[3*S+i]+(bord1[3*S+i]-bord0[3*S+i])*s/M;
   for(let k=0;k<m;k++){
    const a=3*nA[k],b=3*nB[k],fa=fA[k],fb=fB[k],x=X[b]-X[a],y=X[b+1]-X[a+1],z=X[b+2]-X[a+2],l=Math.sqrt(x*x+y*y+z*z)||1e-9,f=(l-nL[k]*ech)/l*nK[k]*(fa&&fb?.5:1);
    if(fa){X[a]+=x*f;X[a+1]+=y*f;X[a+2]+=z*f}if(fb){X[b]-=x*f;X[b+1]-=y*f;X[b+2]-=z*f}
   }
   // Jamais plus loin de la couture que la longueur du tissu.
   for(let k=S;k<libre;k++){const a=3*(k%S),b=3*k,x=X[b]-X[a],y=X[b+1]-X[a+1],z=X[b+2]-X[a+2],l=Math.sqrt(x*x+y*y+z*z),t=attache[k]*ech*1.01;if(l>t){const f=t/l-1;X[b]+=x*f;X[b+1]+=y*f;X[b+2]+=z*f}}
   if(coupe.ressort)for(let i=3*S;i<3*libre;i++)X[i]+=(F[i]-X[i])*coupe.ressort;
   chocs(s/M,M);if(guide)garder(s/M,M);
   for(let i=3*S;i<3*libre;i++)W[i]=(X[i]-P[i])/h;
  }
  bord0.set(bord1);
 }
 const noter=()=>[X.slice(),W.slice(),avant.slice(),pres.slice(),tour],reprendre=(s,os)=>{X.set(s[0]);W.set(s[1]);avant.set(s[2]);pres.set(s[3]);tour=s[4];ech=os[0].s[0];couture(os,bord0);peau.poser(os,peau1,peauN);if(guide)guide.poser(os,G1,D)};
 // a : entre deux pas.
 const lire=(a,R)=>{for(let i=0;i<3*n;i++)R[i]=avant[i]+(X[i]-avant[i])*a;return R};
 return {n,S,libre,X,W,N,lire,liens:[nA,nB,nL,nK],placer,avancer,noter,reprendre,normales,get ech(){return ech}};
}
// Les modèles de jupe. Longueurs en mètres.
const JUPES={petales:{panneaux:10,parPanneau:8,rangs:11,taille:.10,ampleur:.72,
 // Longueur en mètres : plus courte devant, arrondie au bord de chaque panneau. u : tour complet, 0 à gauche, un quart derrière.
 longueur:u=>(.178+.022*Math.sin(2*Math.PI*u))*(.86+.14*Math.pow(Math.abs(Math.sin(10*Math.PI*u)),.6)),
 couleurs:[[.44,.01,.03],[.17,.002,.02],[.90,.45,.10],[1,.85,.59],[0,0,0]],finitions:[[.32,.16,0],[.33,.16,0],[.25,.66,.10],[.21,.28,.23]]}};
// Pose une jupe sur le corps réaliste : la couture et la peau touchée sont choisies une fois, sur le corps neutre.
function coudreJupe(modele,c){
 const S=modele.panneaux*modele.parPanneau,P=formeReelle(c,null).position,rayon=c.sondeNeutre??=sonde((i,k)=>P[3*i+k],c.tris,t=>c.partie[c.tris[t]]),os4=new Uint8Array(4*S),poids4=new Float32Array(4*S),points=[],bord=new Float32Array(3*S);
 for(let i=0;i<S;i++){const r=rayon([0,1,2],0,2*Math.PI*i/S,modele.taille);points.push(r);const v=c.tris[r.t+r.w.indexOf(Math.max(...r.w))];for(let e=0;e<4;e++){os4[4*i+e]=c.os4[4*v+e];poids4[4*i+e]=c.poids4[4*v+e]}}
 const peau=peauTouchee({position:P,os4:c.os4,poids4:c.poids4,choisir:v=>c.partie[v]<3&&P[3*v+2]>-.5&&P[3*v+2]<.22});
 return {
  // Un corps : la jupe est taillée à son tour de taille.
  couper({position:P,normale:N}){
   const taille=[];points.forEach((r,i)=>{const u=2*Math.PI*i/S,q=[0,0,0];r.w.forEach((w,k)=>{const v=3*c.tris[r.t+k];for(let e=0;e<3;e++)q[e]+=w*(P[v+e]+.003*N[v+e])});bord.set(q,3*i);taille.push(...q,Math.cos(u),Math.sin(u))});
   peau.former(P,N);return couperJupe({taille,rangs:modele.rangs,longueur:modele.longueur,ampleur:modele.ampleur});
  },
  tisser:coupe=>creerTissu(coupe,peau,(os,sortie)=>peauPosee(os,bord,null,os4,poids4,S,sortie,null))
 };
}
