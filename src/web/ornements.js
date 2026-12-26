// Ornements en volume d'une tenue : cols, nœuds, jabot, épaulettes, capuche, plumes et pointes. Aucun affichage ici.
// Chaque point garde le sommet de peau le plus proche : il suit ses os et se replace sur tous les corps.
const FINITIONS_TENUE={mat:[.62,0,0],satin:[.30,.18,0],velours:[.88,0,0],metal:[.22,.82,.03],paillettes:[.20,.55,.04],voile:[.45,.05,0],resille:[.45,.05,0],tricot:[.80,0,0],cuir:[.28,.10,0]};
function taillerOrnes(c,t){
 const {P}=reposTenue(c),rayon=rayonNeutre(c),V=[],TAU=2*Math.PI,dec=epaisseursTenue(t)[0],melange=(a,b,k)=>a+(b-a)*k;let piece=null;
 // Un point de la surface : direction u autour du corps, hauteur z.
 function sf(u,z,parts=[0]){
  for(let d=0;d<.14;d+=.006)for(const l of [parts,[0,3,4]]){const r=rayon(l,0,u,z-d);if(!r)continue;const k=r.w.indexOf(Math.max(...r.w)),v=c.tris[r.t+k];return {v,x:r.d*Math.cos(u),y:r.d*Math.sin(u),z:z-d,d:r.d}}
  throw Error('Ornement hors du corps : '+z);
 }
 const proche=(x,y,z)=>{let b=0,m=9;for(let v=0;v<c.total;v++){const d=(P[3*v]-x)**2+(P[3*v+1]-y)**2+(P[3*v+2]-z)**2;if(d<m){m=d;b=v}}return b};
 // f(u,v) → {v: sommet d'accroche, p: place au repos, t: 0 première couleur, 1 seconde}. Une surface souple, vue des deux côtés.
 function nappe(nu,nv,f,o={}){
  const G=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)G.push(f(i/nu,j/nv));
  const N=G.map((_,k)=>{const i=k%(nu+1),j=Math.floor(k/(nu+1)),a=G[k+(i<nu?1:0)].p,b=G[k-(i?1:0)].p,d=G[k+(j<nv?nu+1:0)].p,e=G[k-(j?nu+1:0)].p,U=[0,1,2].map(q=>a[q]-b[q]),W=[0,1,2].map(q=>d[q]-e[q]),n=[U[1]*W[2]-U[2]*W[1],U[2]*W[0]-U[0]*W[2],U[0]*W[1]-U[1]*W[0]],l=Math.hypot(...n)||1;return n.map(x=>x/l)});
  const point=k=>V.push({v:G[k].v,p:G[k].p,n:N[k],t:G[k].t||0,c:o.c||0,k:piece.k,f:o.f||piece.f});
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;for(const k of [a,b,a+1,a+1,b,b+1])point(k)}
 }
 const croix=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unite=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)};
 // Une plume : une lame bombée, plus large au milieu, qui retombe vers la pointe.
 function plume(v,p,dir,haut,long,large,o={}){
  dir=unite(dir);const cote=unite(croix(dir,haut)),h=croix(cote,dir),b=o.courbe??.35;
  nappe(2,6,(a,s)=>{const x=(a-.5)*2,w=large*Math.pow(Math.sin(Math.PI*Math.min(1,.08+.92*Math.pow(s,.8))),.75)*(s>.99?0:1),q=[0,1,2].map(e=>p[e]+dir[e]*long*s+cote[e]*x*w+h[e]*((1-x*x)*.18*w-b*long*s*s));return {v,p:q,t:Math.min(1,Math.max(0,.15+.85*s))}},o);
 }
 const pointe=(v,p,dir,long,r)=>{dir=unite(dir);const a=unite(croix(dir,Math.abs(dir[2])<.8?[0,0,1]:[1,0,0])),b=croix(dir,a);nappe(7,3,(u,s)=>{const f=u*TAU,w=r*Math.pow(1-s,.8);return {v,p:[0,1,2].map(e=>p[e]+a[e]*w*Math.cos(f)+b[e]*w*Math.sin(f)*1.0+dir[e]*long*s-(e===2?.25*long*s*s:0)),t:s}})};
 // Ligne du cou : bas devant, haute sur les côtés. f : 0 devant, un demi-tour derrière.
 const cou=(()=>{const N=48;let l=Array.from({length:N},(_,i)=>{const u=-TAU/4+TAU*i/N;let z=.56-.05*Math.max(0,Math.cos(TAU*i/N));while(z>.462){const r=rayon([0],0,u,z);if(r&&r.d>.069)break;z-=.004}return Math.max(z,.5*(1-Math.cos(TAU*i/N))*.505)});for(let k=0;k<3;k++)l=l.map((x,i)=>(l[(i+N-1)%N]+2*x+l[(i+1)%N])/4);return f=>{const x=((f%TAU+TAU)%TAU)/TAU*N,i=Math.floor(x);return melange(l[i%N],l[(i+1)%N],x-i)}})();
 // Un point du cou, à la distance « loin » de la peau et « haut » au-dessus de la ligne.
 const auCou=(f,loin,haut=0)=>{const u=-TAU/4+f,z=cou(f),s=sf(u,z),d=s.d+loin;return {v:s.v,p:[d*Math.cos(u),d*Math.sin(u),s.z+haut]}};
 // Hauteur de la peau à la distance d de l'axe : un col posé sur les épaules ne les traverse pas.
 const sols=new Map(),sol=(f,d)=>{const i=Math.round((f/TAU%1+1)%1*96)%96,k=i+'/'+Math.round(d*400);if(!sols.has(k)){const u=-TAU/4+TAU*i/96;let z=cou(TAU*i/96)+.012;while(z>.40){const r=rayon([0],0,u,z)||rayon([3,4],0,u,z);if(r&&r.d>=d)break;z-=.004}sols.set(k,z)}return sols.get(k)};
 // Devant du buste, à x mètres du milieu.
 const devant=(x,z,loin)=>{const u0=Math.atan2(-.1,x),s=sf(u0,z),k=Math.atan2(-s.d*Math.abs(Math.sin(u0)),x),r=sf(k,z);return {v:r.v,p:[r.x+loin*Math.cos(k),r.y+loin*Math.sin(k),r.z]}};
 const FAIRE={
  chemise(){for(const s of [1,-1])nappe(40,8,(u,v)=>{const f=s*(.07+(Math.PI-.07)*u),devantCol=Math.exp(-(((f*s-.07)/.38)**2)),pli=Math.max(0,(v-.35)/.65),q=auCou(f,.004,0),x=q.p[0],y=q.p[1],d=Math.hypot(x,y),dd=d+.003*Math.min(1,v/.35)+pli*(.020+.012*devantCol),debout=.013+.016*Math.abs(Math.cos(f)),h=v<.35?debout*v/.35:debout+.004*Math.sin(Math.PI*pli)-pli*(.040+.022*devantCol),z=Math.max(q.p[2]+h,pli?sol(f,dd)+.005+dec:-9);q.p=[x*dd/d+s*.012*pli*devantCol,y*dd/d,z];return {...q,t:pli}});},
  haut(){nappe(40,6,(u,v)=>{const f=.62+(TAU-1.24)*u,d=Math.sin(Math.PI*u),h=.035+.085*Math.pow(d,.7),q=auCou(f,.006+.052*v*v+.010*v,h*v);return {...q,t:v}});},
  anneau(){nappe(48,12,(u,v)=>{const a=TAU*v;return {...auCou(TAU*u,.016+.013*Math.cos(a),.006+.013*Math.sin(a)),t:.5+.5*Math.cos(a)}});},
  fraise(){for(const h of [.006,.021])nappe(288,4,(u,v)=>{const f=TAU*u,q=auCou(f,.004+.050*v),d=Math.hypot(q.p[0],q.p[1]);q.p[2]=Math.max(q.p[2],sol(f,d)-.004)+h+.006*v+.0070*Math.min(1,v*1.6)*Math.sin(f*22);return {...q,t:v}});},
  papillon(){
   const o=auCou(0,.014,.004);for(const s of [1,-1])for(const face of [1,-1])nappe(8,6,(u,v)=>{const x=.046*u,h=(.007+.017*Math.pow(u,.8))*(1-.10*Math.pow(Math.max(0,u-.8)/.2,2)),y=v*2-1;return {v:o.v,p:[o.p[0]+s*x,o.p[1]-face*(.0015+.007*Math.sin(Math.PI*Math.min(1,u*1.05))*(1-y*y))-.0015*Math.sin(y*7),o.p[2]+h*y],t:u}});
   nappe(10,6,(u,v)=>{const a=TAU*u,y=v*2-1;return {v:o.v,p:[o.p[0]+.0075*Math.cos(a),o.p[1]-.001+.0085*Math.sin(a),o.p[2]+.0095*y],t:0}},{c:1});
  },
  cravate(){
   const o=auCou(0,.012,-.002);nappe(12,5,(u,v)=>{const a=TAU*u,w=.0135-.0055*v;return {v:o.v,p:[o.p[0]+w*Math.cos(a),o.p[1]+.007*Math.sin(a),o.p[2]+.010-.024*v],t:0}},{c:1});
   const z0=o.p[2]-.012,z1=.130;nappe(4,24,(u,v)=>{const x=(u-.5)*2,fin=Math.max(0,(v-.92)/.08),w=(.009+.021*v)*(1-fin),z=z0+(z1-z0)*v,q=devant(x*w,Math.min(z,.455),.010+dec+.004*(1-x*x)+.004*Math.exp(-v*14));q.p[2]=z;return {...q,t:v}});
  },
  jabot(){
   for(let k=0;k<5;k++){const z=.462-.030*k,l=.026+.0055*k;nappe(44,5,(u,v)=>{const x=(u-.5)*2,q=devant(x*l*(.80+.45*v),Math.min(.455,z-.040*v*(1-.35*x*x)),.007+dec+.011*v+.0050*v*Math.sin(u*TAU*4+k*1.7));q.p[2]=z-.040*v*(1-.35*x*x);return {...q,t:v}})}
   const o=auCou(0,.012,0);nappe(10,6,(u,v)=>{const a=TAU*u,b=Math.PI*v;return {v:o.v,p:[o.p[0]+.012*Math.sin(b)*Math.cos(a),o.p[1]+.007*Math.sin(b)*Math.sin(a),o.p[2]+.012*Math.cos(b)],t:0}},{c:1,f:FINITIONS_TENUE.metal});
  },
  capuche(){
   nappe(40,12,(u,v)=>{const f=.42+(TAU-.84)*u,d=Math.pow(Math.sin(Math.PI*u),1.6),a=TAU*v,r=.010+.026*d,bas=Math.max(0,-Math.sin(a)),q=auCou(f,.006+r+(r*Math.cos(a))*(1+.35*d)+.006*d*bas,.006+.010*d+r*1.05*Math.sin(a)-.055*d*d*bas);return {...q,t:.5+.5*Math.sin(a)}});
   for(const s of [1,-1])nappe(5,12,(u,v)=>{const a=TAU*u,z=.452-.105*v,q=devant(s*(.030+.006*v),z,.004+dec+.0025);return {v:q.v,p:[q.p[0]+.0026*Math.cos(a),q.p[1]+.0026*Math.sin(a),q.p[2]],t:1}},{c:1,f:FINITIONS_TENUE.mat});
  },
  epaulettes(){
   for(const s of [1,-1]){const v=proche(s*.178,.004,.452),p=[P[3*v],P[3*v+1],P[3*v+2]+.004+dec];
    // Le dessus suit la pente de l'épaule.
    const pose=(x,y,h)=>[p[0]+s*(x*.94),p[1]+y,p[2]+h-.32*x-4.2*Math.max(0,x)**2-3.4*y*y+.004];
    nappe(14,5,(a,b)=>{const f=TAU*a;return {v,p:pose(.046*b*Math.cos(f),.043*b*Math.sin(f),.009*(1-b*b*b)),t:b}});
    nappe(20,5,(a,b)=>{const f=TAU*a,g=TAU*b;return {v,p:pose((.046+.006*Math.cos(g))*Math.cos(f),(.043+.006*Math.cos(g))*Math.sin(f),.006*Math.sin(g)),t:1}},{c:1});
    for(let k=0;k<26;k++){const f=-1.75+3.5*k/25,q=pose(.049*Math.cos(f),.046*Math.sin(f),-.002),l=.036+.006*Math.sin(k*2.4);nappe(4,3,(a,b)=>{const g=TAU*a;return {v,p:[q[0]+.0022*Math.cos(g)+s*.006*Math.cos(f)*b,q[1]+.0022*Math.sin(g)+.006*Math.sin(f)*b,q[2]-l*b],t:1}},{c:1})}
   }
  },
  plumesepaules(){
   // L'épaule vue comme une boule : les rangs descendent du dessus vers le bras, chacun couché sur le suivant.
   for(const s of [1,-1])for(let rang=0;rang<8;rang++){const h=.12+.25*rang,n=Math.round(9+6*Math.sin(Math.min(h,1.5)));for(let k=0;k<n;k++){
    const f=-1.85+3.7*(k+.5*(rang%2))/(n-.5),alea=Math.sin(k*12.9+rang*7.1),d=[Math.sin(h)*Math.cos(f),Math.sin(h)*Math.sin(f),Math.cos(h)],v=proche(s*(.172+.070*d[0]),.004+.070*d[1],.395+.075*d[2]),p=[P[3*v],P[3*v+1],P[3*v+2]+.002+dec];
    plume(v,p,[s*(Math.cos(h)*Math.cos(f)+.50*d[0]),Math.cos(h)*Math.sin(f)+.50*d[1]+.12*alea,-Math.sin(h)+.50*d[2]],[s*d[0],d[1],d[2]],.074+.003*rang+.008*alea,.0170,{courbe:.18});
   }}
  },
  plumescol(){
   for(let rang=0;rang<5;rang++)for(let k=0;k<44;k++){const f=TAU*(k+.37*rang)/44,a=Math.sin(k*7.7+rang*3.1),b=Math.sin(k*3.3+rang*5.9),q=auCou(f,.003,-.006+.006*rang),u=-TAU/4+f;plume(q.v,q.p,[Math.cos(u)+.45*a*Math.sin(u),Math.sin(u)-.45*a*Math.cos(u),[-.05,.25,.55,.95,1.5][rang]+.2*b],[0,0,1],.050+.012*b,.0115,{courbe:.5})}
  },
  plumespoignets(){
   const p0=t.pieces.relief;for(const s of cotes(p0))for(let rang=0;rang<4;rang++)for(let k=0;k<20;k++){const u=TAU*(k+.5*rang)/20,m=s>0?3:4;let r=null,z=-.050+.007*rang;for(let d=0;!r&&d<.05;d+=.006)r=rayon([m],AXES[m],u,z+d);if(!r)continue;const v=c.tris[r.t+r.w.indexOf(Math.max(...r.w))],q=[AXES[m]+(r.d+.003+dec)*Math.cos(u),(r.d+.003+dec)*Math.sin(u),z],a=Math.sin(k*5.3+rang*2.1);plume(v,q,[Math.cos(u),Math.sin(u),[-.5,.2,.9,1.7][rang]+.25*a],[0,0,1],.046+.010*a,.0125,{courbe:.4})}
  },
  pointes(){
   for(let k=0;k<13;k++){const z=.500-.041*k,s=sf(TAU/4,z),l=.078*Math.sin(Math.PI*(.18+.80*(1-k/12)))+.010;pointe(s.v,[s.x,s.y-.004,s.z],[0,1,.30],l+dec,.0170)}
   for(const s of [1,-1])for(let k=0;k<3;k++){const v=proche(s*(.145+.030*k),.020,.462-.012*k);pointe(v,[P[3*v],P[3*v+1],P[3*v+2]-.004],[s*(.35+.3*k),.25,.9-.2*k],  .062-.008*k+dec,.0155)}
  }
 };
 for(const k of ['col','relief']){const p=t.pieces[k],f=formePortee(t,k);if(!f?.orne)continue;piece={k:RANGS_TENUE[k],f:FINITIONS_TENUE[p.matiere]||FINITIONS_TENUE.satin};FAIRE[f.id]()}
 const m=V.length,os=new Uint8Array(4*m),poids=new Float32Array(4*m),finition=new Float32Array(3*m),ecarts=new Float32Array(3*m),normales=new Float32Array(3*m);
 V.forEach((q,i)=>{for(let e=0;e<4;e++){os[4*i+e]=c.os4[4*q.v+e];poids[4*i+e]=c.poids4[4*q.v+e]}for(let e=0;e<3;e++){finition[3*i+e]=q.f[e];ecarts[3*i+e]=q.p[e]-P[3*q.v+e];normales[3*i+e]=q.n[e]}});
 return {m,os,poids,finition,
  placer({position:Q},pos,nor){for(let i=0;i<m;i++)for(let e=0;e<3;e++){pos[3*i+e]=Q[3*V[i].v+e]+ecarts[3*i+e];nor[3*i+e]=normales[3*i+e]}},
  // q : nombresTenue. Première couleur, seconde vers le bout, troisième pour les boutons, nœuds et cordons.
  teindre(q,sortie){for(let i=0;i<m;i++){const {k,t,c}=V[i];for(let e=0;e<3;e++)sortie[3*i+e]=c?q.C[k][e]:(Math.sqrt(q.A[k][e])*(1-t)+Math.sqrt(q.B[k][e])*t)**2}}};
}
