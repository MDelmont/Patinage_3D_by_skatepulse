// Tête réaliste : forme tirée de GNM Head, peau, yeux et cheveux dessinés par le
// lecteur. Indépendante du corps : elle suit l'os de la tête et le haut du buste.
const visage=await(async()=>{
 const f=assets.visage,buf=await decode(f,f.mots),{n,t}=f;let o=0;
 const prendre=(Type,nb)=>{const a=new Type(buf,o,nb);o+=nb*Type.BYTES_PER_ELEMENT;return a};
 const repos=prendre(Float32Array,3*n),masques=prendre(Float32Array,8*n),index=prendre(Uint32Array,3*t);
 const deltas=f.reglages.map(()=>prendre(Int16Array,3*n)),total=f.brins.reduce((s,b)=>s+b.n*b.k,0);
 return {...f,repos,masques,index,deltas,points:prendre(Int16Array,3*total),ancres:prendre(Uint16Array,total)};
})();
// Identités : retour au visage moyen, puis soixante façons dont les visages diffèrent entre eux.
const identites=await(async()=>{const f=assets.identites,d=new Int16Array(await decode(f,f.mots),0,3*f.n*f.k);return {...f,deltas:Array.from({length:f.k},(_,i)=>d.subarray(3*f.n*i,3*f.n*(i+1)))}})();
let ecartIdentite={z:null,e:null};
function deplacerIdentite(z){
 if(ecartIdentite.z===z)return ecartIdentite.e;
 const e=new Float32Array(3*visage.n);
 identites.deltas.forEach((d,i)=>{const k=identites.pas*(i?(z[i-1]||0)/100:1);if(k)for(let j=0;j<e.length;j++)e[j]+=k*d[j]});
 // Certaines identités ont les yeux presque clos : le réglage d'ouverture les rouvre juste assez.
 const [h,b]=identites.paupieres,o=visage.deltas[REGLAGES_VISAGE.indexOf('yeux_ouverture')],z3=(t,i)=>t[3*i+2];
 const manque=.0068-(z3(visage.repos,h)+z3(e,h)-z3(visage.repos,b)-z3(e,b)),gain=2e-6*(z3(o,h)-z3(o,b));
 if(manque>0&&gain>0){const k=2e-6*Math.min(1.5,manque/gain);for(let j=0;j<e.length;j++)e[j]+=k*o[j]}
 ecartIdentite={z,e};return e;
}
const FORMES_VISAGE=(l=>[...l.flatMap(g=>[g,...FINESSE.filter(f=>f.groupe.startsWith(g.groupe.split(' et ')[0])&&!f.pris&&(f.pris=1))]),...FINESSE.filter(f=>!f.pris)].map(g=>({groupe:g.groupe,reglages:g.reglages.map(r=>Array.isArray(r)?r:[r.id,r.nom])})))(Object.values(visage.reglages.reduce((r,q)=>{(r[q.groupe]=r[q.groupe]||{groupe:q.groupe,reglages:[]}).reglages.push([q.id,q.nom]);return r},{})));
const REGLAGES_VISAGE=[...visage.reglages.map(r=>r.id),...REGLAGES_FINS.map(r=>r.id)];

// Géométries partagées par la patinoire et l'aperçu.
const peauVisage=(()=>{
 const g=new T.BufferGeometry(),n=visage.n,m=new T.InterleavedBuffer(visage.masques,8);
 g.setAttribute('position',new T.BufferAttribute(visage.repos.slice(),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(3*n),3));
 g.setAttribute('repos',new T.BufferAttribute(visage.repos,3));
 g.setAttribute('m1',new T.InterleavedBufferAttribute(m,4,0));g.setAttribute('m2',new T.InterleavedBufferAttribute(m,4,4));
 g.setIndex(new T.BufferAttribute(visage.index,1));return g;
})();
// Chaque brin est un ruban toujours tourné vers l'œil, élargi dans la carte graphique.
// Une pièce (coiffure, barbe, sourcils) réunit des lots ; ceux de même matière forment un seul maillage.
function filerMeches(lots,points,ancres,largeur){
 const c=new V(0,.012,.085),r={};let debut=0,graine=9;
 const alea=()=>(graine=graine*16807%2147483647)/2147483647,taille={};
 for(const d of lots){d.debut=debut;debut+=d.n*d.k;const t=taille[d.lot]=taille[d.lot]||{nb:0,tri:0};t.nb+=d.n*d.k;t.tri+=6*d.n*(d.k-1)}
 for(const [lot,{nb,tri}] of Object.entries(taille)){
  const pos=new Float32Array(6*nb),tan=new Float32Array(6*nb),nor=new Float32Array(6*nb),inf=new Float32Array(8*nb),idx=new Uint32Array(tri),anc=new Uint16Array(2*nb),pied=new Uint32Array(2*nb);
  const lis=(i,v)=>v.set(points[3*i],points[3*i+1],points[3*i+2]).multiplyScalar(1e-5);
  const p=new V(),a=new V(),q=new V(),h=new V(),x=new V();let w=0,o=0,pas=0;const brins=[],souples=[];
  for(const d of lots){
   if(d.lot!==lot)continue;pas=6*(d.k-1);if(d.regle==='souple')souples.push([o,d.n,d.k]);
   const axe=d.axe&&d.axe.map(v=>new V(...v)),fond=d.creux?d.creux.map(v=>new V(...v)):axe,plat=d.plat||1;let large=1e-6;
   // Point de l'axe le plus proche : donne le sens des reflets, et assombrit le creux de la mèche.
   const centre=(l=axe)=>{if(!l)return c;let m=1e9;for(const v of l){const e=p.distanceToSquared(v);if(e<m){m=e;x.copy(v)}}return x};
   const loin=()=>{const v=centre(fond);return Math.hypot((p.x-v.x)*plat,p.y-v.y,p.z-v.z)};
   if(axe)for(let i=0;i<d.n*d.k;i+=7){lis(d.debut+i,p);large=Math.max(large,loin())}
   for(let j=0;j<d.n;j++){
    const ton=alea(),s=d.debut+j*d.k;lis(s,p);
    // Ordre dans lequel les cheveux grisonnent : les tempes d'abord.
    const gris=.06+.94*alea()*(lot==='cheveux'&&d.regle!=='fixe'&&p.z<.125&&Math.abs(p.x)>.05&&p.y<.03?.62:1);
    brins.push({debut:w,k:d.k,regle:d.regle||'',v:2*(o+j*d.k),x:1000*p.x,y:1000*p.y,z:1000*p.z});
    for(let k=0;k<d.k;k++){
     lis(s+k,p);lis(s+Math.min(d.k-1,k+1),a);lis(s+Math.max(0,k-1),q);a.sub(q).normalize();
     h.copy(p).sub(centre());const creux=axe?Math.min(1,loin()/large*(d.creux?1.12:1.35)):1;h.normalize();
     for(const cote of [0,1]){
      const i=2*(o+j*d.k+k)+cote;
      p.toArray(pos,3*i);a.toArray(tan,3*i);h.toArray(nor,3*i);inf.set([2*cote-1,k/(d.k-1),ton*(.35+.65*creux)-.45*(1-creux),gris],4*i);anc[i]=ancres[s+k];pied[i]=2*(o+j*d.k)+cote;
     }
     if(k<d.k-1){const i=2*(o+j*d.k+k);idx.set([i,i+1,i+2,i+1,i+3,i+2],w);w+=6}
    }
   }
   o+=d.n*d.k;
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));
  g.setAttribute('tangente',new T.BufferAttribute(tan,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('brin',new T.BufferAttribute(inf,4));
  g.setIndex(new T.BufferAttribute(idx,1));r[lot]={g,repos:pos.slice(),anc,pied,largeur,pas,tri,brins,souples,axes:lots.filter(d=>d.lot===lot&&d.axe&&(d.regle==='fixe'||d.regle==='segment')).map(d=>({regle:d.regle,axe:d.creux||d.axe}))};
 }
 return r;
}
// Pièces portées en ce moment, par matière. Les cils font partie du visage.
// Remet à plat les points rangés par src/models/meches/atelier.py.
function deplierPoints(lots,b){
 const m=b.length/2,r=new Int16Array(m);let o=0,s=0;
 for(const {n,k} of lots){
  for(let c=0;c<3;c++)for(let i=0;i<n;i++){let v=0,d=0;for(let j=0;j<k;j++){const q=s+(c*k+j)*n+i,e=(b[q]|b[m+q]<<8)<<16>>16;if(j<2)d=e;else d+=e;v+=d;r[3*(o+i*k+j)+c]=v}}
  o+=n*k;s+=3*n*k;
 }
 return r;
}
// Cils : derrière ceux d'origine, un cil de plus entre deux voisins, montré seulement par les formes fournies.
const cilsVisage=(()=>{
 const [{nom,n,k,largeur}]=visage.brins,p=visage.points,r=new Int16Array(6*n*k),a=new Uint16Array(2*n*k),x=j=>p[3*j*k],monte=j=>p[3*((j+1)*k-1)+2]>p[3*j*k+2];r.set(p.subarray(0,3*n*k));a.set(visage.ancres.subarray(0,n*k));
 for(let j=0;j<n;j++){
  let v=j,m=1e9;for(let i=0;i<n;i++)if(i!==j&&x(i)*x(j)>0&&monte(i)===monte(j)){const d=Math.abs(x(i))-Math.abs(x(j));if(d>0&&d<m){m=d;v=i}}
  for(let c=0;c<3*k;c++)r[3*(n+j)*k+c]=Math.round((p[3*j*k+c]+p[3*v*k+c])/2);a.set(a.subarray(j*k,(j+1)*k),(n+j)*k);
 }
 return filerMeches([{lot:nom,n:2*n,k}],r,a,largeur);
})();
// Pose une forme de cils.js : change la longueur, la courbe et l'éventail de chaque cil autour de sa racine.
let cilsPoses='';
function poserCils(id){
 if(id===cilsPoses)return;cilsPoses=id;
 const b=cilsVisage.cils,f=FORMES_CILS.find(q=>q.id===id)||{},s=b.repos,m=b.forme=s.slice(),tan=b.g.getAttribute('tangente'),monte=c=>s[3*(c.v+2*c.k-2)+2]>s[3*c.v+2];
 b.tangentes=b.tangentes||tan.array.slice();tan.array.set(b.tangentes);
 const groupes={};for(const c of b.brins){const n=(c.x>0)+'|'+monte(c),g=groupes[n]=groupes[n]||{min:1e9,max:0};g.min=Math.min(g.min,Math.abs(c.x));g.max=Math.max(g.max,Math.abs(c.x))}
 if(id)b.brins.forEach((c,n)=>{
  const sens=monte(c)?1:-1,cote=Math.sign(c.x),{min,max}=groupes[(c.x>0)+'|'+(sens>0)],t=(Math.abs(c.x)-min)/(max-min),h=tirage(n,5),v=(g,d)=>typeof g==='function'?g(t,h):g??d;
  const garde=f.garde&&!f.garde(t,h,sens>0),long=garde?0:sens>0?v(f.long,1):v(f.bas,1),courbe=sens>0?v(f.courbe,0):0,ecart=v(f.ecart,0),o=3*c.v,pt=6*(c.k-1),taille=Math.hypot(...[0,1,2].map(j=>s[o+pt+j]-s[o+j]));
  // Touffes : les pointes se rejoignent autour de quelques points.
  const centre=f.touffes&&(min+(Math.floor(t*f.touffes)+.5)/f.touffes*(max-min)-Math.abs(c.x))/1000;
  for(let k=1;k<c.k;k++){
   const q=k/(c.k-1),d=[0,1,2].map(j=>s[o+6*k+j]-s[o+j]);
   d[0]+=cote*taille*ecart*(t-.35)*q;if(centre!==undefined&&centre!==false)d[0]+=(cote*centre*(sens>0?1:.7)-d[0])*.8*q;
   d[1]*=1-.42*courbe*q;d[2]+=sens*.5*courbe*taille*q*q;
   for(let j=0;j<3;j++)m[o+6*k+j]=m[o+6*k+3+j]=s[o+j]+d[j]*long;
  }
  if(long)for(let k=0;k<c.k;k++){const a=o+6*Math.max(0,k-1),e=o+6*Math.min(c.k-1,k+1),l=Math.hypot(m[e]-m[a],m[e+1]-m[a+1],m[e+2]-m[a+2])||1;for(let j=0;j<3;j++)tan.array[o+6*k+j]=tan.array[o+6*k+3+j]=(m[e+j]-m[a+j])/l}
 });
 tan.needsUpdate=true;
}
let portes={...cilsVisage},portees='',traitsVisage={};
const MECHES=assets.meches.pieces,mechesPretes={};
async function chargerMeche(id){
 const f=assets['meches-'+id],buf=await decode(f,f.mots),nb=f.lots.reduce((s,l)=>s+l.n*l.k,0);
 return {...filerMeches(f.lots.map(l=>({...l})),deplierPoints(f.lots,new Uint8Array(buf,0,6*nb)),new Uint16Array(buf,6*nb,nb),f.largeur),cuir:f.cuir??1,ombre:f.ombre?new Uint8Array(buf,8*nb,visage.n):null,poils:f.poils?new Uint8Array(buf,8*nb+(f.ombre?visage.n:0),3*f.lots[0].n):null};
}
const preparerMeches=ids=>Promise.all(ids.map(async id=>{mechesPretes[id]=mechesPretes[id]||await chargerMeche(id)}));
// Les pièces doivent être prêtes. Rend vrai si elles ont changé.
function porterMeches(ids){
 const cle=ids.join();if(cle===portees)return false;portees=cle;portes={...cilsVisage};let ombre=null;cuirPorte=0;
 for(const id of ids){const {ombre:o,poils,cuir,...lots}=mechesPretes[id];if(lots.cheveux)cuirPorte=cuir;Object.assign(portes,lots);ombre=o||ombre}
 ombreSourcils=ombre;ombrerPeau();
 for(const t of tetesVisage)t.coiffer();return true;
}
let ombreSourcils=null,ombreBarbe=null,cuirPorte=0;
// L'ombre sous les sourcils passe par la voie de la barbe, en négatif.
function ombrerPeau(){
 for(let i=0;i<visage.n;i++)visage.masques[8*i+6]=ombreSourcils&&ombreSourcils[i]>5?-ombreSourcils[i]/255:ombreBarbe?ombreBarbe[i]:0;
 peauVisage.getAttribute('m2').data.needsUpdate=true;
}
// Barbe : zones choisies, puis remplissage, hauteur des joues et contour. L'ombre de peau suit les poils gardés.
const airePoint=(()=>{
 const a=new Float32Array(visage.n),p=visage.repos,I=visage.index,u=new V(),v=new V();
 for(let i=0;i<I.length;i+=3){
  u.set(p[3*I[i+1]]-p[3*I[i]],p[3*I[i+1]+1]-p[3*I[i]+1],p[3*I[i+1]+2]-p[3*I[i]+2]);v.set(p[3*I[i+2]]-p[3*I[i]],p[3*I[i+2]+1]-p[3*I[i]+1],p[3*I[i+2]+2]-p[3*I[i]+2]);
  const s=u.cross(v).length()/6;for(let k=0;k<3;k++)a[I[i+k]]+=s;
 }
 return a;
})();
let barbeTaillee='';
// moustache et barbe : formes de implantations.js. zones : zones cochées à la main, à la place d'une forme.
function taillerBarbe({moustache,barbe,zones,remplissage,joue,contour,rase}){
 const cle=JSON.stringify([moustache,barbe,zones,remplissage,joue,contour,rase]);if(cle===barbeTaillee)return;
 const m=mechesPretes.barbe,{forme:fm,flou:sm=1}=MOUSTACHES.find(q=>q.id===moustache)||{},{forme:fb,flou:sb=1}=zones.length?{forme:zonesBarbe(...ZONES_BARBE.filter(z=>zones.includes(z[0])).map(z=>z[2]))}:BARBES.find(q=>q.id===barbe)||{};
 if(!m||!(fm||fb)){barbeTaillee=cle;if(ombreBarbe){ombreBarbe=null;ombrerPeau()}return}
 barbeTaillee=cle;
 const {barbe:b,poils}=m,n=poils.length/3,tout=b.indexTout=b.indexTout||b.g.index.array.slice(),idx=b.g.index.array,compte=new Float32Array(visage.n);b.moustache=b.moustache||new Uint8Array(n);
 const pas=b.pas,parPoil=b.anc.length/n,decal=-80+230*joue,flou=.15+3.6*(1-contour);let w=0;
 for(let i=0;i<n;i++){
  if(poils[3*i+1]>255*remplissage)continue;
  const {x,y,z}=b.brins[i],a=Math.abs(x),q=poils[3*i],h=flou*tirage(i,1),deM=fm&&fm(a,y,z,q)>h*sm;
  if(!deM&&!(fb&&!(q===0&&(fm||barbe!=='pleine'||zones.length))&&fb(a,y,z,q)>h*sb&&(poils[3*i+2]-128+decal)*.1>h*2))continue;
  b.moustache[i]=deM?1:0;compte[b.anc[i*parPoil]]++;if(rase[deM?1:0])continue;
  idx.set(tout.subarray(i*pas,(i+1)*pas),w);w+=pas;
 }
 b.g.index.needsUpdate=true;b.g.setDrawRange(0,w);b.montres=w;
 // Couverture par point, adoucie sur les voisins.
 let c=compte.map((v,i)=>Math.min(1.3,v/(airePoint[i]*6.2e5+1e-6)));const I=visage.index;
 for(let t=0;t<3;t++){
  const s=new Float32Array(visage.n),k=new Float32Array(visage.n);
  for(let i=0;i<I.length;i+=3){const x=I[i],y=I[i+1],z=I[i+2],q=c[x]+c[y]+c[z];s[x]+=q;s[y]+=q;s[z]+=q;k[x]+=3;k[y]+=3;k[z]+=3}
  c=c.map((v,i)=>k[i]?s[i]/k[i]:v);
 }
 ombreBarbe=c.map((v,i)=>Math.min(1,v)*(1-Math.min(1,visage.masques[8*i+7]>1.5?1:visage.masques[8*i+1]*1.5)));ombrerPeau();
}
// Cheveux : montre ceux que l'implantation et la densité gardent, et colore le cuir chevelu en accord.
const LIGNE_CHEVEUX=assets.meches.ligne,oreilleVisage=new Set(visage.oreilles);let cheveuxTailles='';
function taillerCheveux({implantation,front,densite}){
 const cle=[portees,implantation,front,densite].join();if(cle===cheveuxTailles)return;cheveuxTailles=cle;
 const imp=IMPLANTATIONS.find(q=>q.id===implantation)||IMPLANTATIONS[0],bord=(x,y,z)=>{const f=angleTete(x,y);return z-suite(LIGNE_CHEVEUX,f)-suite(imp.recul,f)-front*(1-borne01(48,72,f))},garde=(x,y,z)=>densite*(imp.garde?imp.garde(x,y,z):1);
 for(const lot of ['cheveux','duvet']){
  const b=portes[lot];if(!b)continue;const tout=b.indexTout=b.indexTout||b.g.index.array.slice(),idx=b.g.index.array,p=b.repos;let w=0;
  const met=(a,z)=>{idx.set(tout.subarray(a,z),w);w+=z-a};
  b.brins.forEach((r,i)=>{
   const h=tirage(i,2),fin=r.debut+6*(r.k-1);
   if(r.regle==='fixe'){if(imp.id!=='chauve'&&h<.25+.75*densite)met(r.debut,fin);return}
   if(r.regle==='segment'){for(let k=0;k<r.k-1;k++){const v=3*(r.v+2*k),x=1000*p[v],y=1000*p[v+1],z=1000*p[v+2];if(y>30&&z<40?imp.id!=='chauve':bord(x,y,z)>-2.5&&h<garde(x,y,z))met(r.debut+6*k,r.debut+6*k+6)}return}
   if(bord(r.x,r.y,r.z)>-1.2+3.6*tirage(i,3)**2&&h<garde(r.x,r.y,r.z))met(r.debut,fin);
  });
  b.g.index.needsUpdate=true;b.g.setDrawRange(0,w);
 }
 for(let i=0;i<visage.n;i++){
  const x=1000*visage.repos[3*i],y=1000*visage.repos[3*i+1],z=1000*visage.repos[3*i+2];
  visage.masques[8*i+4]=visage.masques[8*i+7]>1.5?visage.masques[8*i+4]:cuirPorte&&!oreilleVisage.has(i)?borne01(-3,7,bord(x,y,z))*cuirPorte*Math.min(1,garde(x,y,z))**.7:0;
 }
 ombrerPeau();
}
const tetesVisage=[];
// Densité : on ne dessine qu'une partie des poils, rangés au hasard. Épaisseur et longueur : 1 = d'origine.
const poilsVisage={densite:{cils:.5},epaisseur:{},longueur:{}};
function reglerPoils(){
 for(const [lot,b] of Object.entries(portes))if(lot!=='barbe'&&lot!=='cheveux'&&lot!=='duvet')b.g.setDrawRange(0,Math.round(b.tri/b.pas*(poilsVisage.densite[lot]??1))*b.pas);
 for(const t of tetesVisage)t.coiffer();
}
// Cheveux lâchés : l'écart est lissé le long de chaque cheveu, pour qu'il ne se casse pas entre la joue et le cou.
function assouplir(b,q,m,e){
 for(const [o,n,k] of b.souples){const d=new Float32Array(3*k);
  for(let j=0;j<n;j++){
   const v=2*(o+j*k);
   for(let c=0;c<3;c++){
    for(let i=0;i<k;i++)d[i]=e[3*b.anc[v+2*i]+c];
    for(let i=1;i<k;i++)d[i]+=(d[i-1]-d[i])*.72;const r=d[0];for(let i=k-2;i>=0;i--)d[i]+=(d[i+1]-d[i])*.5;
    for(let i=0;i<k;i++){const x=i<3?d[i]+(r-d[i])*(1-i/3):d[i],a=3*(v+2*i)+c;q[a]=m[a]+x;q[a+3]=m[a+3]+x}
   }
  }
 }
}
// Une moustache à longues pointes raccourcit en s'arrêtant plus tôt sur sa courbe.
function raccourcir(b,f){
 if(f>=1)return b.repos;const m=b.repos.slice();
 for(const {v,k} of b.brins)for(let i=1;i<k;i++){const t=i*f,j=Math.min(k-2,Math.floor(t)),u=t-j;for(let c=0;c<3;c++){const a=3*(v+2*j)+c,x=b.repos[a]*(1-u)+b.repos[a+6]*u,d=3*(v+2*i)+c;m[d]=m[d+3]=x}}
 return m;
}
// Réglages fins et morceaux : calculés une seule fois, à la première utilisation.
const champsFins={},morceauxPrets={},globeVisage=i=>visage.masques[8*i+7]>1.5;
const VISAGE_MOYEN=[],RIEN=new Float32Array(3*visage.n),champReglage=id=>{
 const i=visage.reglages.findIndex(r=>r.id===id);if(i>=0)return Float32Array.from(visage.deltas[i],v=>v*2e-6);
 return champsFins[id]=champsFins[id]||champFin(REGLAGES_FINS.find(r=>r.id===id),visage.repos,globeVisage);
};
// La paupière glisse sur le globe sans entrer dedans. avant : le visage sans les réglages, qui reste tel quel.
const autourYeux=visage.yeux.map(({centre:[x,y,z],rayon})=>{
 const globe=[],peau=[],p=visage.repos;
 for(let i=0;i<visage.n;i++){const d=Math.hypot(p[3*i]-x,p[3*i+1]-y,p[3*i+2]-z);if(globeVisage(i)){if(d<1.3*rayon)globe.push(i)}else if(d<2.1*rayon&&p[3*i+1]<y)peau.push(i)}
 const milieu=p=>{const c=[0,0,0];for(const i of globe)for(let k=0;k<3;k++)c[k]+=p[3*i+k]/globe.length;return c},m=milieu(p);
 // Centre et rayon du globe déplacé ou agrandi.
 const placer=q=>{const c=milieu(q);let a=0,b=0;for(const i of globe)for(let k=0;k<3;k++){a+=(q[3*i+k]-c[k])**2;b+=(p[3*i+k]-m[k])**2}const e=Math.sqrt(a/b);return {c:c.map((v,k)=>v+([x,y,z][k]-m[k])*e),r:rayon*e}};
 return {cote:Math.sign(x),haut:z,peau,placer};
});
function degagerYeux(e,avant){
 const n=e.length,p=visage.repos,A=new Float32Array(n),B=new Float32Array(n);for(let j=0;j<n;j++){A[j]=p[j]+avant[j];B[j]=p[j]+e[j]}
 for(const {peau,placer} of autourYeux){
  const a=placer(A),b=placer(B);
  for(const i of peau){
   const u=[0,1,2].map(k=>B[3*i+k]-b.c[k]),d=Math.hypot(...u),l=b.r*Math.min(1.08,Math.hypot(A[3*i]-a.c[0],A[3*i+1]-a.c[1],A[3*i+2]-a.c[2])/a.r);
   if(d<l&&u[1]<0)for(let k=0;k<3;k++)e[3*i+k]=b.c[k]+u[k]*l/d-p[3*i+k];
  }
 }
 return e;
}
const ecartBase=id=>morceauxPrets[id]=morceauxPrets[id]||(()=>{const f=formeTypee(id);if(f){const morceau=MORCEAUX.find(m=>FORMES_TYPEES[m.id]?.includes(f)),moyen=morceau.ajoute?RIEN:Float32Array.from(deplacerIdentite(VISAGE_MOYEN));return degagerYeux(champForme(f,moyen,champReglage,visage.repos,globeVisage,morceau.bas&&(i=>globeVisage(i)?0:visage.masques[8*i+7])),moyen)}const b=assets.visages.bases.find(q=>q.id===id);return b?.melange?Float32Array.from(deplacerIdentite(b.melange)):new Float32Array(3*visage.n)})();
// Quand un pli recouvre le bord de la paupière, les cils du haut repartent du devant du pli.
// q : points des cils. e : visage en cours. avant : visage dont les cils sont déjà bien placés.
function sortirCils(q,b,e,avant){
 const p=visage.repos,saillie=(peau,i,d)=>{ // peau devant la racine i, juste au-dessus d'elle
  const x=p[3*i]+d[3*i],y=p[3*i+1]+d[3*i+1],z=p[3*i+2]+d[3*i+2];let m=0;
  for(const j of peau){const h=p[3*j+2]+d[3*j+2]-z,l=Math.abs(p[3*j]+d[3*j]-x);if(l<.0028&&h>-.0025&&h<.0022){const s=(y-p[3*j+1]-d[3*j+1])*(1-(l/.0028)**2);if(s>m)m=s}}
  return m;
 };
 for(const {cote,haut,peau} of autourYeux){
  const cils=b.brins.map((c,n)=>({...c,n,i:b.anc[c.v]})).filter(c=>Math.sign(c.x)===cote&&c.z>1000*haut),vus={};
  for(const c of cils)c.s=vus[c.i]=vus[c.i]??Math.min(.006,Math.max(0,saillie(peau,c.i,e)-saillie(peau,c.i,avant)));
  if(!cils.some(c=>c.s>.0002))continue;
  // Lissé le long de la paupière : la rangée reste une ligne.
  for(const c of cils){let s=0,t=0;for(const a of cils){const w=Math.exp(-(((a.x-c.x)/2.2)**2));s+=w*a.s;t+=w}const d=s/t;for(let k=0;k<2*c.k;k++)q[3*(c.v+k)+1]-=d}
 }
}
let versionVisage=0;
function deformerVisage(forme={},melange=null,ajout=null,morceaux=null){
 versionVisage++;
 const n=3*visage.n,p=peauVisage.getAttribute('position'),e=melange?Float32Array.from(deplacerIdentite(melange)):new Float32Array(n);traitsVisage=forme;
 // Les morceaux remplacés d'abord, les formes qui s'ajoutent ensuite.
 for(const ajoute of [false,true])for(const m of MORCEAUX){
  const id=morceaux?.[m.id],typee=id&&formeTypee(id);if(id&&!!(m.ajoute&&typee)===ajoute)poserMorceau(m,e,ecartBase(id),visage.repos,globeVisage,typee);
 }
 const avant=Object.values(forme).some(v=>v)&&e.slice();
 for(const r of REGLAGES_FINS){const v=forme[r.id];if(!v)continue;const d=champsFins[r.id]=champsFins[r.id]||champFin(r,visage.repos,globeVisage);for(let j=0;j<n;j++)e[j]+=v*d[j]}
 visage.reglages.forEach((r,i)=>{const v=forme[r.id];if(!v)return;const d=visage.deltas[i],k=v*2e-6;for(let j=0;j<n;j++)e[j]+=k*d[j]});
 if(ajout){const [d,k]=ajout;for(let j=0;j<n;j++)e[j]+=k*d[j]}
 if(avant)degagerYeux(e,avant);
 for(let j=0;j<n;j++)p.array[j]=visage.repos[j]+e[j];
 p.needsUpdate=true;peauVisage.computeVertexNormals();
 for(const [lot,b] of Object.entries(portes)){
  const q=b.g.getAttribute('position'),l=lot==='moustache'?1:poilsVisage.longueur[lot]??1,m=lot==='moustache'?raccourcir(b,poilsVisage.longueur.moustache??1):b.forme||b.repos;
  // La moustache a sa propre longueur.
  if(lot==='barbe'){
   const z=mechesPretes.barbe.poils,k=b.anc.length/(z.length/3);
   for(let i=0;i<b.anc.length;i++){const f=b.moustache?.[Math.floor(i/k)]?poilsVisage.longueur.poilMoustache:l,o=3*b.pied[i],d=3*b.anc[i];for(let j=0;j<3;j++)q.array[3*i+j]=m[o+j]+(m[3*i+j]-m[o+j])*f+e[d+j]}
   q.needsUpdate=true;continue;
  }
  if(l===1)for(let i=0;i<b.anc.length;i++)for(let k=0;k<3;k++)q.array[3*i+k]=m[3*i+k]+e[3*b.anc[i]+k];
  else for(let i=0;i<b.anc.length;i++)for(let k=0;k<3;k++){const o=m[3*b.pied[i]+k];q.array[3*i+k]=o+(m[3*i+k]-o)*l+e[3*b.anc[i]+k]}
  if(lot==='cils'&&(avant||morceaux?.yeux||cilsPoses))sortirCils(q.array,b,e,morceaux?.yeux||cilsPoses?RIEN:avant);
  assouplir(b,q.array,m,e);q.needsUpdate=true;
 }
}
deformerVisage();

// Grain de peau répétable : pente des pores (r, v), relief (b) et nuages doux (a).
const grainPeau=(()=>{
 const N=512,G=40,h=new Float32Array(N*N),nuage=new Float32Array(N*N),data=new Uint8Array(4*N*N);let s=77;
 const alea=()=>(s=s*16807%2147483647)/2147483647,px=[],py=[],pr=[];
 for(let i=0;i<G*G;i++){px.push(alea());py.push(alea());pr.push(.55+.45*alea())}
 const m=(a,b)=>((a%b)+b)%b,borne=(v,a,b)=>Math.min(b,Math.max(a,v));
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const u=x*G/N,v=y*G/N,cx=Math.floor(u),cy=Math.floor(v);let a=9,b=9,r=1;
  for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const k=m(cy+j,G)*G+m(cx+i,G),d=Math.hypot(cx+i+px[k]-u,cy+j+py[k]-v);if(d<a){b=a;a=d;r=pr[k]}else if(d<b)b=d}
  h[y*N+x]=.55*Math.min(1,(b-a)*2.2)-.95*r*Math.exp(-((a/.26)**2));
 }
 for(let o=0;o<5;o++){const g=4<<o,t=Float32Array.from({length:g*g},alea);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x*g/N,v=y*g/N,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,f=a*a*(3-2*a),q=b*b*(3-2*b),A=(i2,j2)=>t[m(j2,g)*g+m(i2,g)];
   nuage[y*N+x]+=(.5**(o+1))*((A(i,j)*(1-f)+A(i+1,j)*f)*(1-q)+(A(i,j+1)*(1-f)+A(i+1,j+1)*f)*q)}}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const i=y*N+x,dx=h[y*N+m(x+1,N)]-h[y*N+m(x-1,N)],dy=h[m(y+1,N)*N+x]-h[m(y-1,N)*N+x];
  data.set([127.5+127*borne(dx,-1,1),127.5+127*borne(dy,-1,1),borne(128+110*h[i],0,255),borne(255*nuage[i],0,255)],4*i);
 }
 const t=new T.DataTexture(data,N,N,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t;
})();
// argile : 1 pour montrer la forme seule, sans poils ni couleurs.
const couleursVisage={argile:{value:0},peau:{value:new V(.584,.223,.122)},irisA:{value:[new V(.19,.05,.02),new V(.19,.05,.02)]},irisB:{value:[new V(),new V()]},irisC:{value:[new V(),new V()]},irisM:{value:[new T.Vector4(0,.5,0,1),new T.Vector4(0,.5,0,1)]},cheveux:{value:new V(.021,.008,.019)},sourcils:{value:new V(.02,.01,.015)},barbe:{value:new V(.02,.01,.015)},levres:{value:new V(.266,.022,.048)},
 couvre:{value:new V()},rousseur:{value:0},barbeRase:{value:0},maquillage:{value:.45}};

const commun=`
uniform mat4 osTete,osBuste,versOmbre;uniform vec3 pivot;
vec3 poser(vec3 p,float w){return mix((osBuste*vec4(p+pivot,1.)).xyz,(osTete*vec4(p,1.)).xyz,w);}
vec3 tourner(vec3 d,float w){return normalize(mix(mat3(osBuste)*d,mat3(osTete)*d,w));}
`,eclairage=`
precision highp float;
uniform highp sampler2D ombre;uniform mat4 versOmbre;uniform float tailleOmbre;
const vec3 K=vec3(.4393,-.5674,.6964),F=vec3(-.8497,-.4350,.2973),B=vec3(-.5866,.7307,.3493);
const vec3 cK=vec3(1.46,1.36,1.24),cF=vec3(.30,.38,.46),cB=vec3(.52,.74,.96);
vec3 film(vec3 x){return min(vec3(1.),(x*(1.9*x+.14))/(x*(1.91*x+.59)+.22));}
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
// Ombre douce de la lumière principale, sur une carte propre à la tête.
float eclaire(vec3 p,vec3 N,float flou){
 vec4 q=versOmbre*vec4(p+N*.0016,1.);vec3 s=q.xyz*.5+.5;
 if(any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.))))return 1.;
 float a=6.283*hash(gl_FragCoord.xy),r=0.;
 for(int i=0;i<20;i++){float k=(float(i)+.5)/20.,b=a+float(i)*2.39996;vec2 d=vec2(cos(b),sin(b))*sqrt(k)*flou/tailleOmbre;r+=step(s.z-.0009,texture2D(ombre,s.xy+d).r);}
 return r/20.;
}
// Patinoire simplifiée pour les reflets : gradins sombres, glace claire, projecteurs.
vec3 decor(vec3 d,float r){
 vec3 c=mix(vec3(.42,.52,.60),vec3(.13,.19,.27),smoothstep(-.35-r,.25+r,d.z));
 float k=smoothstep(.955-.35*r,.985,dot(d,K)),f=smoothstep(.93-.35*r,.99,dot(d,F)),b=smoothstep(.93-.35*r,.99,dot(d,B));
 return c+(k*vec3(6.,5.5,5.)+f*vec3(1.7,2.1,2.6)+b*vec3(2.6,3.2,3.8))*(1.-.75*r);
}
float ggx(float nh,float r){float a=r*r*r*r,d=nh*nh*(a-1.)+1.;return a/(d*d);}
vec3 ambiance(vec3 N){return mix(vec3(.44,.47,.50),vec3(.54,.57,.63),N.z*.5+.5);}
#ifdef MIROIR
#define SORTIE(c) gl_FragColor=vec4(mix(vec3(.27,.46,.58),film(c),.6),1.);
#else
#define SORTIE(c) gl_FragColor=vec4(film(c),1.);
#endif
`;
// Le corps porte le cou à partir de la couture (corpsReel.js) : la tête n'en garde rien dessous, sinon il ressort quand elle penche.
const cacherCou=z=>`{vec2 c=r.xy+vec2(0.,${PIVOT_TETE[1]});if((length(c)<.052||c.y>-.012)&&haut+${PIVOT_TETE[2]}<${z}-.024*smoothstep(.2,.9,c.y/max(length(c),1e-4)))discard;}`;
const peauV=commun+`
attribute vec3 repos;attribute vec4 m1,m2;varying vec3 p,n,r;varying vec4 a1,a2;varying float haut;
void main(){float w=m2.w>1.5?1.:m2.y;haut=position.z;p=poser(position,w);n=tourner(normal,w);r=repos;a1=m1;a2=m2;
 vec3 q=p;
 #ifdef MIROIR
 q.z=-q.z;
 #endif
 gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`;
const peauF=eclairage+`
uniform sampler2D grain;uniform mat4 osTete;uniform vec3 peau,levres,irisA[2],irisB[2],irisC[2],cheveux,sourcils,barbe;uniform vec4 irisM[2];uniform sampler2D rides,fardC,fardM;uniform float fard;uniform vec4 grainsBeaute[16],cicatrice[3];uniform float rousseur,barbeRase,maquillage,argile,ride,tache,grisCheveux,grisBarbe;const vec3 ARGILE=vec3(.46,.38,.33);
varying vec3 p,n,r;varying vec4 a1,a2;varying float haut;
vec4 trois(vec3 q,vec3 w){return texture2D(grain,q.yz)*w.x+texture2D(grain,q.xz)*w.y+texture2D(grain,q.xy)*w.z;}
vec3 bosse(vec3 q,vec3 w){vec2 a=texture2D(grain,q.yz).xy-.5,b=texture2D(grain,q.xz).xy-.5,c=texture2D(grain,q.xy).xy-.5;return vec3(0.,a.x,a.y)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c.x,c.y,0.)*w.z;}
// Couleur de l'iris en un point : A principale, B autour de la pupille, C bord. Motifs dans l'ordre de iris.js.
vec3 melangeIris(vec3 A,vec3 B,vec3 C,vec4 M,vec2 q,float l,float a,float fib){
 float k=(l-.36)/.64,br=fib-.5,m=0.,E=M.y;
 if(M.x>4.5){float d=abs(mod(a+2.2+3.14159,6.28318)-3.14159);m=1.-smoothstep(-.10,.10,d-(.25+1.5*E)+br*.9);}
 else if(M.x>3.5)m=smoothstep(-.05,.05,texture2D(grain,q*.42+vec2(.31,.17)).a-mix(.66,.40,E))*smoothstep(.02,.12,k);
 else if(M.x>2.5)m=smoothstep(-.07,.07,texture2D(grain,vec2(a*1.1141,.27+l*.02)).a-mix(.66,.38,E))*(1.-smoothstep(.45,1.,k+br*.5));
 else if(M.x>1.5)m=1.-smoothstep(-.09,.09,k-E*.95+br*.55);
 else if(M.x>.5)m=1.-smoothstep(-.38,.38,k-E*.95+br*.25);
 return mix(mix(A,B,m),C,M.z*smoothstep(.55,.88,k+br*.25));
}
void oeil(vec3 N,vec3 V,float s){
 vec3 e=a1.yzw;mat3 H=mat3(osTete);vec3 v=V*H;v=normalize(vec3(v.x,v.z,-v.y));vec3 g=N*H;g=normalize(vec3(g.x,g.z,-g.y));
 // Œil gauche (0) ou droit (1). M : motif, étendue, présence d'un bord coloré, taille.
 bool dr=r.x<0.;vec3 iris=dr?irisA[1]:irisA[0],cB2=dr?irisB[1]:irisB[0],cC=dr?irisC[1]:irisC[0];vec4 M=dr?irisM[1]:irisM[0];
 float R=.415*M.w;float bord=length(e.xy)/R;
 vec3 d=refract(-v,g,.75);float t=(.80-e.z)/min(-.2,d.z);vec2 q=(e.xy+d.xy*max(0.,t))/R;float l=length(q),a=atan(q.y,q.x);
 // Iris : fibres rayonnantes, couronne claire autour de la pupille, anneau sombre au bord.
 vec2 cc=q/max(l,.001);
 float fib=texture2D(grain,cc*.23+l*.035).a*.6+texture2D(grain,vec2(a*1.5915,l*.13)).a*.4,fin=texture2D(grain,vec2(a*2.5465,l*.05+.4)).b;
 iris=melangeIris(iris,cB2,cC,M,q,l,a,fib);
 vec3 ci=iris*.72*(.35+1.9*smoothstep(.25,.75,fib)+.55*(fin-.45));ci=mix(ci,ci*vec3(1.5,1.2,.75)+iris*.12,exp(-pow((l-.44)/.11,2.)));
 ci*=1.-mix(.80,.50,M.z)*smoothstep(.70,1.0,l);ci*=mix(1.,.25+1.5*max(0.,.5+.5*dot(q,-vec2(.44,.70))),.45);
 ci=mix(vec3(.0035),ci,smoothstep(.33,.385,l));
 float veine=smoothstep(.60,.74,texture2D(grain,e.xy*.9+vec2(.1,.6)).a)*smoothstep(1.3,2.1,bord);
 vec3 cs=mix(vec3(.60,.555,.53),vec3(.52,.30,.26),.40*smoothstep(1.35,2.25,abs(e.x)/R)+.30*veine);
 cs*=mix(vec3(.55,.60,.68),vec3(1.),smoothstep(.96,1.2,bord));
 vec3 c=mix(ci,cs,smoothstep(.92,1.07,bord));c=mix(c,ARGILE*mix(.38,1.05,smoothstep(.92,1.07,bord))*mix(.35,1.,smoothstep(.33,.40,l)),argile);
 float ao=pow(clamp(a1.x*1.5,0.,1.),1.4)*(1.-.45*smoothstep(.10,.46,e.y));
 vec3 L=ambiance(N)*1.15*ao+(cK*s*clamp((dot(N,K)+.35)/1.35,0.,1.)+cF*clamp((dot(N,F)+.3)/1.3,0.,1.)*ao)*mix(.35,1.,ao);
 float fr=.025+.55*pow(1.-max(0.,dot(N,V)),5.);
 vec3 z=c*L+decor(reflect(-V,N),.05)*fr*mix(.35,1.,ao)*mix(.45,1.,s)*1.25;
 SORTIE(z)
}
// Pigment : l'inverse de film(), pour qu'en pleine lumière la couleur vue soit celle qui a été choisie.
vec3 pigment(vec3 h){vec3 y=min(h,vec3(1.))*.93,a=1.9-1.91*y,b=.14-.59*y;return (sqrt(b*b+.88*a*y)-b)/(3.7*a);}
float segment(vec3 q,vec3 a,vec3 b){vec3 d=b-a;return length(q-a-d*clamp(dot(q-a,d)/dot(d,d),0.,1.));}
void main(){
 ${cacherCou('.538')}
 vec3 N=normalize(n),V=normalize(cameraPosition-p);
 #ifdef MIROIR
 V=normalize(vec3(cameraPosition.xy,-cameraPosition.z)-p);
 #endif
 if(dot(N,V)<0.&&a2.w>.5)N=-N;
 float s=eclaire(p,N,.0032);
 if(a2.w>1.5){oeil(N,V,s);return;}
 float ao=a1.x,lv=smoothstep(.25,.75,a1.y),rg=a1.z,cr=a1.w,cu=a2.x*(1.-argile),ba=max(0.,a2.z),so=max(0.,-a2.z);
 vec3 w=pow(abs(N*mat3(osTete)),vec3(4.));w/=w.x+w.y+w.z;
 // Deux échelles de grain : pores, puis plis plus larges.
 vec3 g=bosse(r*42.,w)+.55*bosse(r*17.+.3,w);vec4 nu=trois(r*9.,w),nl=trois(r*2.7+.2,w),np=trois(r*42.,w);
 float force=mix(.95,.55,lv)*(.75+.5*rg);
 // Rides : pente et creux lus sur le visage de départ, chacune à partir d'un certain âge.
 vec4 pli=texture2D(rides,vec2((r.x*1000.+80.)/160.,(r.z*1000.+75.)/240.));float vu=(.40+.60*ride)*smoothstep(pli.a-.06,pli.a+.36,ride)*step(.005,ride)*(1.-smoothstep(.000,.018,r.y))*(1.-lv);
 vec3 bo=vec3((pli.r-.50196)*2.,0.,(pli.g-.50196)*2.)*vu*1.35;float creuse=pli.b*vu;
 // Peau plus fine et froissée avec l'âge.
 force*=1.+.55*ride;bo+=bosse(r*vec3(8.,8.,19.),w)*.85*ride*ride*(1.-lv*.6);
 // Grains de beauté et cicatrice, un peu en relief.
 float gb=0.,ci=0.,rug=trois(r*70.,w).a;
 for(int i=0;i<16;i++){vec4 q=grainsBeaute[i];if(q.w<=0.)continue;vec3 d=r-q.xyz;float l=length(d)/(q.w*(.85+.3*rug));if(l<1.3){gb=max(gb,1.-smoothstep(.62,1.05,l));bo+=d/q.w*.30*(1.-smoothstep(.5,1.2,l));}}
 if(cicatrice[0].w>0.){float l=min(segment(r,cicatrice[0].xyz,cicatrice[1].xyz),segment(r,cicatrice[1].xyz,cicatrice[2].xyz))+.0007*(rug-.5);ci=1.-smoothstep(.45,1.,l/cicatrice[0].w);bo+=g*ci*1.8;}
 vec3 Nd=normalize(N-mat3(osTete)*(g*force*.42*(1.-ci*.6)+bo));vec3 Nm=normalize(mix(N,Nd,.55));
 // Couleur : sang sous la peau, taches douces, cernes, lèvres.
 vec3 c=mix(vec3(dot(peau,vec3(.3,.59,.11))),peau,.80)*1.16*(1.+.42*(nu.a-.48)+.30*(nl.a-.48));
 c=mix(c,peau*vec3(1.05,.76,.72),clamp(rg*.50+.35*(nl.a-.5),0.,1.));
 c*=mix(vec3(1.),vec3(.82,.72,.78),cr*.55);c*=.90+.10*smoothstep(.25,.6,np.b);
 c=mix(c,c*vec3(.52,.40,.34),rousseur*smoothstep(.575,.66,trois(r*66.,w).a)*smoothstep(.08,.55,rg+.28*nl.a));
 // Taches brunes et teint moins uniforme avec l'âge.
 c*=1.+tache*.38*(nl.a-.5);c=mix(c,c*vec3(.60,.47,.38),tache*.50*smoothstep(.60,.70,trois(r*31.,w).a)*smoothstep(.42,.60,trois(r*4.,w).a+.08));
 c=mix(c,vec3(dot(c,vec3(.3,.59,.11)))*vec3(1.08,1.,.88),tache*.16);
 c=mix(c,peau*vec3(.20,.13,.11)+vec3(.006,.003,.002),gb*.88);c=mix(c,c*vec3(1.14,.98,.96)+vec3(.115,.075,.070),ci*.9);
 vec3 cl=mix(peau*vec3(.93,.62,.60),levres,maquillage)*(.82+.45*nu.a);c=mix(c,cl,lv*.92*(1.-.38*ride*(1.-maquillage)));
 // Maquillage : couleur et effet lus sur le visage de repos. Voir maquillage.js.
 float fa=0.;vec3 ef=vec3(0.);
 if(fard>.5&&argile<.5&&a2.w<.3){
  vec3 q=r*1000.;vec2 uv=(vec2(q.x+sign(q.x)*.9*max(0.,q.y+84.)*smoothstep(34.,52.,abs(q.x)),q.z)+vec2(120.,36.))/vec2(240.,180.);
  vec4 t=texture2D(fardC,uv);float bord=(1.-smoothstep(-8.,14.,q.y))*(1.-smoothstep(.1,.3,a2.w))*(1.-cu)*(1.-smoothstep(-66.,-48.,q.y)*(1.-smoothstep(-22.,-6.,q.z)));
  fa=t.a*bord;ef=texture2D(fardM,uv).rgb*bord;
  vec3 co=mix(sqrt(max(c,0.)),sqrt(pigment(t.rgb/max(t.a,.004)))*(.96+.08*nu.a),fa*(.90+.10*smoothstep(.2,.6,np.b)));c=co*co;
 }
 // Poils coupés à ras : ombre de la couleur de la barbe, plus marquée au creux des pores.
 c=mix(c,mix(c*vec3(.34,.37,.42),mix(barbe*1.3+.01,vec3(.34),min(1.,grisBarbe)*.8),.35),barbeRase*ba*clamp(.35+1.1*np.b,0.,1.));
 c=mix(c,mix(c*.55,sourcils*1.6+.012,.45),so*.62*(.75+.5*nu.a));
 c=mix(c,mix(cheveux*.75+vec3(.003),vec3(.26,.255,.25),min(1.,grisCheveux)*.9),smoothstep(.1,.95,cu)*.93);
 c=mix(c,ARGILE,argile);c*=1.-.62*creuse*vec3(.75,1.,1.05);
 // La lumière passe sous la peau : le rouge va plus loin que le vert et le bleu.
 vec3 W=vec3(.46,.20,.13),L=vec3(0.),S=pow(vec3(s),vec3(.62,.9,1.));
 vec3 kd=clamp((vec3(dot(N,K),dot(Nm,K),dot(Nd,K))+W)/(1.+W),0.,1.);
 vec3 fd=clamp((vec3(dot(N,F),dot(Nm,F),dot(Nd,F))+W)/(1.+W),0.,1.),bd=clamp((vec3(dot(N,B),dot(Nm,B),dot(Nd,B))+W)/(1.+W),0.,1.);
 vec3 AO=pow(vec3(ao),vec3(.80,1.15,1.25));
 L=cK*pow(kd,vec3(1.25))*S+(cF*fd+cB*bd)*AO+ambiance(N)*AO;
 // Reflets : film gras fin et reflet large, coupés par les pores.
 float ru=mix(.56,.40,lv)-.05*rg*.5+.05*(1.-np.b),nv=max(.02,dot(Nd,V)),fr=.026+.40*pow(1.-nv,5.);
 float bri=smoothstep(.10,.55,np.b)*(1.-cu*.9);
 vec3 h1=normalize(K+V),h2=normalize(F+V),h3=normalize(B+V);
 #define LOBE(h,l) (.70*ggx(max(0.,dot(Nd,h)),ru)+.30*ggx(max(0.,dot(Nd,h)),ru*.62))*(.026+.97*pow(1.-max(0.,dot(V,h)),5.))*smoothstep(0.,.25,dot(N,l))*.34
 vec3 sp=cK*s*LOBE(h1,K)+cF*ao*LOBE(h2,F)+cB*ao*LOBE(h3,B);
 sp+=decor(reflect(-V,Nd),.75)*fr*ao*ao*.8;
 // Même voile de reflet que la peau du corps, sinon le visage paraît plus foncé que les bras.
 float vo=pow(max(0.,dot(N,h1)),6.)*s+.45*pow(max(0.,dot(N,h2)),6.)*ao+.85*ao;
 vec3 z=c*L*mix(1.36,1.10,smoothstep(.08,.24,mix(dot(peau,vec3(.3,.59,.11)),.3,max(argile,fa))))+vec3(.034,.032,.029)*vo*(1.-lv*.6)*(1.-cu)+sp*bri*(1.+.9*lv)*(1.-.92*cu);
 if(ef.r+ef.g+ef.b>.004){
  // Brillant : film net. Métal : reflets teintés. Paillettes : grains orientés au hasard, qui s'allument un par un.
  vec3 Nf=normalize(mix(Nd,N,.6)),R=reflect(-V,Nf);float f0=pow(1.-max(0.,dot(Nf,V)),5.);
  #define FILM(e) (cK*s*pow(max(0.,dot(Nf,h1)),e)+cF*ao*pow(max(0.,dot(Nf,h2)),e)+cB*ao*pow(max(0.,dot(Nf,h3)),e))
  z+=ef.r*(FILM(90.)*.55+decor(R,.10)*(.045+.5*f0)*ao);
  z=mix(z,c*(L*.30+FILM(9.)*1.6+decor(R,.30)*.75*ao)+FILM(60.)*(c*1.4+.10),ef.g*.9);
  if(ef.b>.01){vec3 q=r*1500.;q/=exp2(max(0.,ceil(log2(length(fwidth(q))*.8))));vec3 k=floor(q);float g1=hash(k.xy+k.z*7.31),g2=hash(k.yz+k.x*3.17+5.),g3=hash(k.zx+k.y*5.71+9.);
   vec3 G=normalize(Nf+1.1*(vec3(g1,g2,g3)-.5));
   float e=pow(max(0.,dot(G,h1)),70.)*s+.7*pow(max(0.,dot(G,h2)),70.)+.7*pow(max(0.,dot(G,h3)),70.);
   vec3 v=fract(q)-.5;z+=ef.b*(mix(c,vec3(1.),.45)*e*5.*(1.-smoothstep(.30,.62,length(v)))+c*(.35*g2-.10));}
 }
 if(a2.w>.5)z*=.10;
 SORTIE(z)
}`;
const brinV=commun+`
attribute vec3 tangente;attribute vec4 brin;
#ifdef SOUPLE
attribute vec4 liens;uniform highp sampler2D guides;uniform vec3 elan;uniform float vivant;
vec3 parQuat(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void suivreGuide(int g,float t,vec3 x,vec3 a,vec3 b,out vec3 X,out vec3 A,out vec3 B){
 int i=int(min(floor(t),float(NOEUDS-2)));float f=t-float(i);
 vec4 q0=texelFetch(guides,ivec2(2*i,g),0),q1=texelFetch(guides,ivec2(2*i+2,g),0);
 X=mix(parQuat(q0,x)+texelFetch(guides,ivec2(2*i+1,g),0).xyz,parQuat(q1,x)+texelFetch(guides,ivec2(2*i+3,g),0).xyz,f);
 vec4 q=normalize(mix(q0,q1,f));A=parQuat(q,a);B=parQuat(q,b);
}
// Déplace un cheveu avec ses mèches guides, dans le repère de la tête. Voir physique.js.
void vivre(inout vec3 x,inout vec3 a,inout vec3 b){
 if(vivant<.5)return;
 if(liens.x>65534.){x+=elan*liens.w*1e-5;return;}
 float g2=floor(liens.x/256.),g1=liens.x-256.*g2,w=liens.y/65535.,l=liens.w/65535.;vec3 X,A,B;
 suivreGuide(int(g1+.5),liens.z/4000.,x,a,b,X,A,B);
 if(w<.995){vec3 Y,C,D;suivreGuide(int(g2+.5),liens.z/4000.,x,a,b,Y,C,D);X=mix(Y,X,w);A=mix(C,A,w);B=mix(D,B,w);}
 x=mix(x,X,l);a=normalize(mix(a,A,l)+1e-5);b=normalize(mix(b,B,l)+1e-5);
}
#endif
uniform vec3 couvre;uniform float largeur,pixel,mini,racine;varying vec3 p,n,tg;varying vec4 b;
void main(){vec3 x0=position,t0=tangente,n0=normal;
 #ifdef SOUPLE
 vivre(x0,t0,n0);
 #endif
 p=poser(x0,1.);tg=tourner(t0,1.);n=tourner(n0,1.);b=brin;
 vec3 o=cameraPosition;
 #ifdef MIROIR
 o.z=-o.z;
 #endif
 vec3 v=o-p;float d=length(v);
 #ifdef OMBRE
 v=vec3(.4393,-.5674,.6964);
 #endif
 p+=normalize(cross(tg,v))*brin.x*max(largeur*(1.-.75*brin.y*brin.y),d*pixel*mini)*mix(.12,1.,smoothstep(0.,racine,brin.y))*(couvre.z>.5&&position.z>couvre.x+couvre.y*position.y?0.:1.);
 vec3 q=p;
 #ifdef MIROIR
 q.z=-q.z;
 #endif
 gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`;
const brinF=eclairage+`
uniform vec3 teinte;uniform vec4 fardPoil[2];uniform float brillance,douceur,gris;varying vec3 p,n,tg;varying vec4 b;
void main(){
 vec3 N=normalize(n),X=normalize(tg),V=normalize(cameraPosition-p);
 #ifdef MIROIR
 V=normalize(vec3(cameraPosition.xy,-cameraPosition.z)-p);
 #endif
 float s=eclaire(p,N,.004);vec3 c=mix(mix(teinte+douceur,vec3(.16,.16,.158),.45*clamp(gris,0.,1.)),vec3(.43,.43,.42)*(.72+.5*b.w),1.-smoothstep(gris-.03,gris+.03,b.w))*(.62+.85*b.z)*(1.+.25*b.x*b.x);c=mix(c,mix(fardPoil[0].rgb,fardPoil[1].rgb,smoothstep(.25,.75,b.y))*(.8+.4*b.z),fardPoil[0].a);vec3 z=vec3(0.);float ao=.55+.45*smoothstep(0.,.25,b.y);
 #define BRIN(L,C,o) {float tl=dot(X,L),d=sqrt(max(0.,1.-tl*tl))*clamp((dot(N,L)+.35)/1.35,0.,1.);vec3 H=normalize(L+V);vec3 X1=normalize(X-N*(.10+.10*(b.z-.5))),X2=normalize(X+N*(.13+.14*(b.z-.5)));float h1=dot(X1,H),h2=dot(X2,H),v=smoothstep(-.15,.35,dot(N,L));z+=C*o*(c*d+brillance*v*(vec3(.055)*pow(max(0.,1.-h1*h1),190.)+(c*1.5+.006)*pow(max(0.,1.-h2*h2),42.)));}
 BRIN(K,cK,s) BRIN(F,cF,ao) BRIN(B,cB,ao)
 z+=c*ambiance(N)*ao;
 SORTIE(z)
}`;
// Une tête par rendu : la patinoire a la sienne, l'aperçu aussi.
function creerVisage(rendu,monde,rig,oeil,avecMiroir){
 const carte=new T.WebGLRenderTarget(1024,1024,{depthTexture:new T.DepthTexture(1024,1024,T.UnsignedIntType),minFilter:T.NearestFilter,magFilter:T.NearestFilter});
 const COTE=.36,soleil=new T.OrthographicCamera(-COTE/2,COTE/2,COTE/2,-COTE/2,.05,.75);soleil.up.set(0,0,1);
 const u={osTete:{value:new M()},osBuste:{value:new M()},pivot:{value:new V(0,-.013,.558)},versOmbre:{value:new M()},ombre:{value:carte.depthTexture},guides:{value:null},elan:{value:new V()},vivant:{value:0},tailleOmbre:{value:COTE},grain:{value:grainPeau},pixel:{value:.001},...couleursVisage};
 const nuit=new T.Scene(),jour=[],lot=(cible,defines,vert,frag,g,plus)=>{
  const o=new T.Mesh(g,new T.ShaderMaterial({defines,uniforms:{...u,...plus},vertexShader:vert,fragmentShader:frag,side:T.DoubleSide}));
  o.frustumCulled=false;o.renderOrder=defines.MIROIR?1:2;cible.add(o);return o;
 };
 const vide='void main(){gl_FragColor=vec4(1.);}';
 lot(nuit,{OMBRE:1},peauV,`varying vec3 r;varying float haut;void main(){${cacherCou('.556')}gl_FragColor=vec4(1.);}`,peauVisage,{});
 lot(nuit,{OMBRE:1},commun+'void main(){gl_Position=projectionMatrix*viewMatrix*vec4(poser(position,1.),1.);}',vide,geometrieParure,{});
 // Matières : nom, teinte, brillance, largeur minimale à l'écran, douceur, finesse du pied, reflet dans la glace.
 const brins=[['cheveux','cheveux',1.,.55,.003,.16,1],['duvet','cheveux',.5,.12,0,.12],['sourcils','sourcils',.25,.16,.016,.12],['barbe','barbe',.30,.16,.010,.10,1],['moustache','barbe',.45,.16,.008,.10,1],['cils','sombre',.2,.14,0,.001]],rien=new T.BufferGeometry(),poils=[];let vu=true;
 u.sombre={value:new V(.006,.004,.004)};
 for(const m of avecMiroir?[{},{MIROIR:1}]:[{}])jour.push(lot(monde,m,peauV,peauF,peauVisage,{}));
 const sansFard={value:[new T.Vector4(0,0,0,0),new T.Vector4(0,0,0,0)]};
 for(const [nom,teinte,brillance,mini,douceur,racine,miroir] of brins){
  const plus={gris:couleursVisage[{cheveux:'grisCheveux',duvet:'grisCheveux',sourcils:'grisSourcils',barbe:'grisBarbe',moustache:'grisBarbe'}[nom]]||{value:0},teinte:teinte==='sombre'?u.sombre:couleursVisage[teinte],fardPoil:couleursVisage['fard_'+nom]||sansFard,brillance:{value:brillance},douceur:{value:douceur},largeur:{value:.0001},mini:{value:mini},racine:{value:racine}};
  const o=avecMiroir&&miroir?[{},{MIROIR:1}]:[{}],sou=nom==='cheveux'||nom==='duvet'?{SOUPLE:1,NOEUDS}:{},l=o.map(m=>lot(monde,{...m,...sou},brinV,brinF,rien,plus));
  if(nom!=='duvet')l.push(lot(nuit,{OMBRE:1,...sou},brinV,vide,rien,{...plus,mini:{value:0}}));
  poils.push({nom,l,largeur:plus.largeur,racine:plus.racine,pied:racine});
 }
 function coiffer(){
  for(const {nom,l,largeur,racine,pied} of poils){const b=portes[nom];racine.value=b?.souples.length?pied*.06:pied;largeur.value=b?b.largeur*(poilsVisage.epaisseur[nom]??(nom==='duvet'?.5:1)):0;for(const o of l){o.geometry=b?b.g:rien;o.visible=vu&&!!b}}
 }
 const centre=new V(),k=new V(.4393,-.5674,.6964);
 const moi={coiffer,lumiere:{versOmbre:u.versOmbre,ombre:u.ombre,tailleOmbre:u.tailleOmbre},
  // e : état de cheveux.js, ou null pour la coiffure au repos.
  animer(e){u.vivant.value=e?1:0;if(e){u.guides.value=e.guides;u.elan.value.set(...e.elan)}},
  montrer(v){vu=v;if(!v)u.versOmbre.value.makeTranslation(9,9,9);for(const o of jour)o.visible=v;coiffer()},
  preparer(vue=oeil,haut=rendu.domElement.height){
   if(!jour[0].visible)return;
   u.osTete.value.copy(rig[osTete.tete]);u.osBuste.value.copy(rig[osTete.buste]);
   u.pixel.value=2*Math.tan(vue.fov*Math.PI/360)/Math.max(1,haut);
   centre.set(0,.015,.05).applyMatrix4(u.osTete.value);soleil.position.copy(centre).addScaledVector(k,.4);soleil.lookAt(centre);soleil.updateMatrixWorld();soleil.updateProjectionMatrix();
   u.versOmbre.value.multiplyMatrices(soleil.projectionMatrix,soleil.matrixWorldInverse);
   const avant=rendu.getRenderTarget();rendu.setRenderTarget(carte);rendu.clear();rendu.render(nuit,soleil);rendu.setRenderTarget(avant);
  }
 };
 tetesVisage.push(moi);coiffer();return moi;
}
