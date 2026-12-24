// Tenues : chaque forme couvre ce qu'il faut, chaque kit se relit à l'identique, une sauvegarde abîmée est réparée ou refusée.
const fs=require('fs'),path=require('path');
let t=fs.readFileSync(path.join(__dirname,'morphologie.cjs'),'utf8');t=t.slice(0,t.indexOf('const test=async')).replace("'corpsReel'].map(source)","'corpsReel','physique','tissu','tenue','ornements','tenues','generateur'].map(source)");
const test=async()=>{
 const c=await lireCorpsReel(assets.corps),{P}=reposTenue(c),egal=(a,b)=>JSON.stringify(a)===JSON.stringify(b),dit=(v,m)=>{if(!v)throw Error(m)};
 // Le buste est toujours couvert, quelles que soient les pièces choisies. Seule exception : la pointe étroite du col en V, au milieu.
 const buste=[];for(let v=0;v<c.total;v++)if(c.partie[v]===0&&P[3*v+2]>0&&P[3*v+2]<.33&&!(P[3*v+1]>0)&&!(P[3*v+2]>.295&&Math.abs(P[3*v])<.012))buste.push(v);let formes=0,pierres=0;
 for(const h of FORMES_TENUE.haut)for(const [k] of PARTIES_TENUE)for(const f of k==='haut'?[h]:FORMES_TENUE[k])for(const cote of ['deux','droite']){
  const u=lireTenue({pieces:{haut:{forme:h.id,cote,illusion:true},[k]:{forme:f.id,cote,longueur:cote==='deux'?1:0,ampleur:1}}});dit(u.pieces[k].forme===f.id,'forme perdue '+f.id);const B=bordsTenue(c,u);formes++;
  for(const v of buste)dit(pieceEn(B,v)>=0||h.id==='ajoure'&&Math.abs(P[3*v])>.075&&P[3*v+2]<.225,'buste nu : '+h.id+' '+f.id);dit(B.every(Number.isFinite),'bord invalide '+f.id);
  if(!['haut','jupe','voile','col','relief'].includes(k)){let n=0;for(let v=0;v<c.total;v++)if(B[PEINTES*v+RANGS_TENUE[k]]>0)n++;dit(n>40,'pièce vide '+k+' '+f.id)}
 }
 const corps=formeReelle(c,{hauteur:200,corpulence:1,ventre:1});
 for(const [m] of STRASS_TENUE.slice(1))for(const densite of [0,1]){const u=lireTenue({pieces:{haut:{forme:'rond',strass:{motif:m,densite}},manches:{forme:'longues',strass:{motif:m}},bas:{forme:'pantalon'}}}),s=taillerStrass(c,u,bordsTenue(c,u));dit(s.n>60&&s.n<=STRASS_MAX,'strass '+m+' '+s.n);const p=new Float32Array(3*s.m),n=new Float32Array(3*s.m);s.placer(corps,p,n);dit(p.every(Number.isFinite),'strass invalide '+m);pierres=Math.max(pierres,s.n)}
 let kits=0;for(const u of TENUES){dit(egal(lireTenue(JSON.parse(JSON.stringify(u))).pieces,u.pieces),'tenue '+u.id);dit(u.pieces.haut,'haut '+u.id);kits++}dit(new Set(TENUES.map(u=>u.id)).size===TENUES.length,'identifiant en double');
 for(const [k] of PARTIES_TENUE)for(const q of KITS_TENUE[k]){dit(q.piece&&egal(lirePieceTenue(k,q.piece),q.piece),'kit '+q.nom);kits++}
 for(const o of [null,3,'x',{},{pieces:4},[]])dit(lireTenue(o)===null,'sauvegarde acceptée');
 const abime=lireTenue({pieces:{haut:{forme:'zzz',a:'javascript:1'},bas:{forme:'droit',a:'#ABCDEF',b:'rouge',longueur:1e9,ampleur:NaN,motif:'<b>',strass:{motif:'pluie',couleur:'x',taille:-4}},autre:{forme:'droit'}}});
 dit(abime.pieces.haut.forme==='rond'&&abime.pieces.bas.a==='#abcdef'&&!abime.pieces.bas.b&&abime.pieces.bas.longueur===1&&abime.pieces.bas.strass.taille===0&&!abime.pieces.autre,'réparation');
 dit(egal(lireTenue(abime),abime),'relecture');for(const u of TENUES){const q=nombresTenue(u);dit(q.A.length===Object.keys(RANGS_TENUE).length&&q.H.length===q.A.length&&q.M.flat().every(Number.isFinite),'nombres '+u.id)}
 // Ornements : chaque col et chaque relief en volume tient sur tous les gabarits.
 let points=0;for(const k of ['col','relief'])for(const f of FORMES_TENUE[k].filter(f=>f.orne)){const u=lireTenue({pieces:{haut:{forme:'rond'},veste:{forme:'gilet'},[k]:{forme:f.id}}}),a=taillerOrnes(c,u);dit(a.m>30&&a.m<60000,'ornement '+f.id+' '+a.m);points=Math.max(points,a.m);const p=new Float32Array(3*a.m),n=p.slice(),q=p.slice();for(const g of [corps,formeReelle(c,{hauteur:125,corpulence:-1})]){a.placer(g,p,n);a.teindre(nombresTenue(u),q);dit([p,n,q].every(l=>l.every(Number.isFinite)),'ornement invalide '+f.id)}}
 console.log('OK ornements : au plus',points,'points');
 // Générateur : des milliers de tirages, tous valides, couverts, lisibles et sans tissus qui se croisent.
 let graine=11;const tirer=()=>(graine=graine*16807%2147483647)/2147483647,vues={},clair=['voile','resille'];let tirages=0;const differents=new Set();
 for(const [ambiance] of AMBIANCES_TENUE)for(const [coupe] of COUPES_TENUE)for(const [eclat] of ECLATS_TENUE)for(let i=0;i<80;i++){
  const {pieces:q,ambiance:nom}=genererTenue({ambiance,coupe,eclat},tirer),ou=[ambiance,coupe,eclat,JSON.stringify(q)].join(' '),A=k=>q[k]&&formeTenue(k,q[k].forme).ample;tirages++;differents.add(JSON.stringify(q));
  dit(GOUTS_TENUE[nom]&&(!ambiance||nom===ambiance),'ambiance '+ou);dit(egal(lireTenue({pieces:q}).pieces,q),'tirage abîmé '+ou);dit(q.haut&&q.bas,'tirage incomplet '+ou);dit(!clair.includes(q.haut.matiere)&&!clair.includes(q.bas.matiere),'tirage transparent '+ou);
  dit(!(q.jupe&&A('bas'))&&!(q.voile&&(A('haut')||A('manches')))&&!(q.voile?.forme==='traine'&&(q.jupe||A('bas'))),'tissus croisés '+ou);const n=Object.keys(q).filter(A).length,s=Object.values(q).filter(p=>p.strass).length;
  for(const k in q)dit(formePortee({pieces:q},k)?.id===q[k].forme,'pièce déformée '+k+' '+ou);
  dit(coupe==='ajustee'?n===0:coupe==='ample'?n>=2:true,'coupe '+n+' '+ou);dit(eclat==='aucun'?s===0:eclat==='peu'?s===1:s>1,'strass '+s+' '+ou);
  for(const [k,p] of Object.entries(q)){(vues[k]=vues[k]||new Set()).add(p.forme);if(p.motif)dit(ecartTeintes(p.c,p.a)>=1.4,'motif illisible '+ou)}
 }
 for(const [k] of PARTIES_TENUE)for(const f of FORMES_TENUE[k])dit(vues[k].has(f.id)||f.id==='echarpe','forme jamais tirée '+f.id);dit(differents.size>.99*tirages,'tirages répétés');
 const garde=TENUES[0].pieces;for(let i=0;i<200;i++){const q=genererTenue({garder:{haut:garde.haut,jupe:garde.jupe,gants:null},couleurs:['#112233','#ddeeff']},tirer).pieces;dit(egal(q.haut,garde.haut)&&egal(q.jupe,garde.jupe)&&!q.gants,'pièce gardée');dit(['#112233','#ddeeff'].includes(q.bas.a),'couleurs gardées')}
 for(const [k] of PARTIES_TENUE)for(const u of TENUES){const garder=Object.fromEntries(PARTIES_TENUE.filter(([q])=>q!==k).map(([q])=>[q,u.pieces[q]||null])),q=genererTenue({seule:k,garder},tirer).pieces;dit(q[k],'partie seule '+k);for(const [e] of PARTIES_TENUE)if(e!==k&&e!=='haut')dit(egal(q[e]||null,u.pieces[e]||null),'partie changée '+e)}
 for(const forme of ['cape','traine'])for(const [coupe] of COUPES_TENUE)for(let i=0;i<150;i++){const q=genererTenue({coupe,garder:{voile:lirePieceTenue('voile',{forme}),jupe:null}},tirer).pieces;dit(!['haut','manches',...(forme==='traine'?['bas']:[])].some(k=>q[k]&&formeTenue(k,q[k].forme).ample),'tissus croisés sous '+forme)}
 dit(new Set(proposerTenues(8,{},tirer).map(t=>['haut','manches','bas','jupe'].map(k=>t.pieces[k]?.forme).join())).size===8,'propositions trop proches');
 console.log('OK générateur :',tirages,'tirages');
 console.log('OK tenues :',formes,'mélanges couvrants,',kits,'kits relus à l’identique, jusqu’à',pierres,'strass');
};
new Function('require','process','module','__dirname',t+`
vm.runInNewContext('(async()=>{const Math=globalThis.Math;'+code+'\\n('+${JSON.stringify(test.toString())}+')();})()',{atob,Blob,Response,DecompressionStream,Uint8Array,Uint16Array,Uint32Array,Int16Array,Int32Array,Float32Array,Float64Array,assert,console,performance,process,assets,info,library:lib,decode,part,parts});
process.on('unhandledRejection',e=>{console.error(e);process.exit(1)});`)(require,process,module,__dirname);
