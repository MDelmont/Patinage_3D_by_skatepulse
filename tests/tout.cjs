// Toute la suite, répartie sur plusieurs processus. Usage : node tests/tout.cjs
const {spawn}=require('child_process'),path=require('path'),os=require('os'),fs=require('fs');
const root=path.resolve(__dirname,'..');
const home=process.env.BLENDER_HOME||'C:/Program Files/Blender Foundation/Blender 5.1';
const python=path.join(home,'5.1/python/bin/python.exe'),blender=path.join(home,'blender.exe');
for(const f of [python,blender])if(!fs.existsSync(f)){console.error('Introuvable : '+f+'. Indiquer le dossier avec BLENDER_HOME.');process.exit(1)}
const parts=Math.max(1,Math.min(8,Math.floor(os.cpus().length/2)));
const tasks=[['catalogue et animations',python,['tests/verifier.py']],
 ['indépendance des sauts',blender,['-b','--factory-startup','--python-exit-code','1','-P','tests/independance.py']]];
tasks.push(['tête et personnage',process.execPath,['tests/tete.cjs']],['tête réaliste',process.execPath,['tests/visage.cjs']],['physique des cheveux',process.execPath,['tests/physique.cjs']],['accessoires',process.execPath,['tests/accessoires.cjs']]);
for(const i of [1,2,3,4])tasks.push(['corps '+i,process.execPath,['tests/morphologie.cjs',i+'/4']]);
for(let i=1;i<=parts;i++)tasks.push(['enchaînements '+i+'/'+parts,process.execPath,['tests/enchainements.cjs',i+'/'+parts]]);
for(const i of [1,2,3,4,5,6,7,8])tasks.push(['tissus '+i,process.execPath,['tests/tissu.cjs',i+'/8']]);
tasks.push(['tenues',process.execPath,['tests/tenue.cjs']]);
const begin=Date.now();
Promise.all(tasks.map(([name,cmd,args])=>new Promise(done=>{
 const p=spawn(cmd,args,{cwd:root,env:{...process.env,PYTHONIOENCODING:'utf-8'}});let out='';
 p.stdout.on('data',d=>out+=d);p.stderr.on('data',d=>out+=d);
 p.on('error',e=>{out+=e;done(false)});
 p.on('close',code=>{
  console.log((code?'ÉCHEC ':'OK ')+name);
  console.log((code?out:out.split('\n').filter(l=>/^(OK|Partie)/.test(l)).join('\n')).trim());
  done(code===0);
 });
}))).then(r=>{
 console.log(r.filter(Boolean).length+'/'+r.length+' groupes réussis en '+Math.round((Date.now()-begin)/1000)+' s');
 process.exitCode=r.every(Boolean)?0:1;
});
