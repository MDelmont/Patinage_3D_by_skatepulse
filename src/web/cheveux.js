// Branche la physique des cheveux sur la lecture : mêmes images pour un même instant, même en reculant dans le temps.
const osCheveux=[osTete.tete,osTete.buste,...['Bras.G','Bras.D','Avant-bras.G','Avant-bras.D'].map(boneIndex)];
const cheveuxVivants=(()=>{
 let source=null,version=-1,parcours=null,corpsVu=null,etat=null,n=0,souplesse=1,guides=null,liaison=null,data=null,reperes=new Map();const elan=creerElan(),bloc=()=>osCheveux.map(()=>new M()),os=bloc();
 // Le calcul se fait à l'échelle de la tête : un petit et un grand gabarit gardent la même coiffure.
 let repos=null,mesure='';
 let volumesCorps=null,volumes=null;
 function mesurer(){
  if(corpsVu===actor.geometry&&mesure===cleGabarit)return;corpsVu=actor.geometry;mesure=cleGabarit;const a=actor.geometry.getAttribute('position').data.array,b=[],bras3=gabarit.forme.bras;
  {const l=osDebout(info.names.map(()=>new M()),gabarit,false);repos=osCheveux.map(j=>l[j].elements)}
  for(let i=0;i<a.length;i+=15)if((a[i+12]===osTete.buste&&a[i+14]>.5||a[i+13]===osTete.buste&&a[i+14]<=.5)&&a[i+2]>.02&&a[i+2]<.50)b.push(a[i],a[i+1],a[i+2]);
  const bras=(x,z,t)=>({a:[x,0,z],b:[x,0,t]});
  volumesCorps=[{type:'tranches',os:1,forme:tranches(b,.03,.49)},...[[2,.175,.447,.159,.050+.8*bras3[1][1]],[3,-.175,.447,.159,.050+.8*bras3[1][1]],[4,.175,.159,-.091,.040+bras3[3][1]],[5,-.175,.159,-.091,.040+bras3[3][1]]].map(([o,x,z,t,r])=>({type:'segment',os:o,forme:bras(x,z,t),rayon:r}))];
  version=-1;
 }
 function preparer(){
  mesurer();const b=portes.cheveux;
  if(b!==source){
   source=b;version=-1;liaison=null;
   if(b){liaison=b.liaison=b.liaison||relier(b,visage.repos,portes.duvet);
    if(!b.g.getAttribute('liens')){b.g.setAttribute('liens',new T.BufferAttribute(liaison.liens,4));if(portes.duvet)portes.duvet.g.setAttribute('liens',new T.BufferAttribute(liaison.liensFin,4))}}
  }
  if(!liaison||version===versionVisage)return;version=versionVisage;
  // Les guides suivent la forme du visage, comme les cheveux.
  const q=b.g.getAttribute('position').array,base=liaison.base.slice();liaison.sources.forEach((v,i)=>{for(let k=0;k<3;k++)base[3*i+k]+=q[3*v+k]-b.repos[3*v+k]});
  const p=peauVisage.getAttribute('position').array,t=[];for(let i=0;i<visage.n;i++)if(p[3*i+1]>-.095&&visage.masques[8*i+7]<.5&&!oreilleVisage.has(i))t.push(p[3*i],p[3*i+1],p[3*i+2]);
  let haut=0;for(let i=2;i<t.length;i+=3)haut=Math.max(haut,t[i]);
  volumes=[{type:'tranches',os:0,forme:tranches(t,-.05,haut-.006)},...volumesCorps];guides=base.length?creerGuides(base,liaison.libre,liaison.rayon,volumes,repos):null;
  if(guides){const d=new Float32Array(8*NOEUDS*guides.G);data?.dispose();data=new T.DataTexture(d,2*NOEUDS,guides.G,T.RGBAFormat,T.FloatType);data.needsUpdate=true}
  parcours=null;
 }
 // Un repère toutes les demi-secondes : en revenant en arrière, on revoit exactement le même mouvement.
 const REPERE=60;
 // Avant le début du programme, le personnage arrive déjà lancé, à la même vitesse.
 const va=new V(),vb=new V(),mv=new M();
 const lireOs=t=>{osCheveux.forEach((j,i)=>osAu(t,j,os[i]));if(t<0){va.setFromMatrixPosition(os[1]);vb.setFromMatrixPosition(osAu(.05,osTete.buste,mv)).sub(va).multiplyScalar(t/.05);for(const m of os){m.elements[12]+=vb.x;m.elements[13]+=vb.y}}const e=1/gabarit.tete;if(e!==1)for(const m of os)for(let i=0;i<15;i++)m.elements[i]*=e;return os.map(m=>m.elements)};
 return {
  regler(v){if(v!==souplesse)parcours=null;souplesse=v},
  // Amène les cheveux à l'instant t du programme. Après un saut dans le temps, on repart du dernier repère, ou on rejoue la seconde d'avant.
  avancer(t){
   preparer();if(!liaison||souplesse<.02)return null;
   const but=Math.ceil(t/PAS_CHEVEUX-1e-6);
   if(parcours!==run){parcours=run;reperes.clear();n=1e9}
   if(but<n||but>n+REPERE){
    const k=Math.floor(but/REPERE)*REPERE,r=reperes.get(k);
    if(r){n=k;guides?.reprendre(r[0]);elan.reprendre(r[1])}
    else if(but<n||but>n+120){n=but-120;elan.remettre();const o=lireOs(n*PAS_CHEVEUX);guides?.placer(o);elan.avancer(o[0],souplesse)}
   }
   while(n<but){n++;const o=lireOs(n*PAS_CHEVEUX);guides?.avancer(o,souplesse);elan.avancer(o[0],souplesse);if(n%REPERE===0)reperes.set(n,[guides?.noter(),elan.noter()])}
   const a=Math.max(0,Math.min(1,t/PAS_CHEVEUX-(n-1)));
   if(guides){guides.ecrire(data.image.data,a);data.needsUpdate=true}
   return {guides:data,elan:elan.lire(lireOs(t)[0],a)};
  },
  get guides(){return guides},get volumes(){return volumes},get data(){return data}
 };
})();
