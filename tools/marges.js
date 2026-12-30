// node tools/marges.js $PWD [id...] : marges vides de chaque cours, mesurées sur les pages dessinées → data/marges.json {id:[gauche, haut, droite, bas]} en px
// À relancer après toute modification de c/<id>.html : le lecteur rogne ces marges en mode livre et page simple.
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const [R,...only]=process.argv.slice(2),F=R+'/data/marges.json';
const old=fs.existsSync(F)?JSON.parse(fs.readFileSync(F)):{},out={...old};const ids=only.length?only:fs.readdirSync(R+'/c').filter(f=>/\.html$/.test(f)).map(f=>f.slice(0,-5));
const b=await chromium.launch(),AIR=9;const q=ids.slice();
const work=async()=>{const lab=await b.newPage();while(q.length){const id=q.shift();const p=await b.newPage({viewport:{width:900,height:1000}});
await p.addInitScript(()=>localStorage.setItem('theme','light'));await p.goto('file://'+R+'/c/'+id+'.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);
await p.evaluate(()=>{document.querySelectorAll('.pf').forEach(e=>{e.style.boxShadow='none';e.style.setProperty('border-radius','0','important')});const c=document.getElementById('page-container');c.style.cssText+=';transform:none!important';const s=document.createElement('style');s.textContent='#page-container{transform:none!important}';document.head.append(s)});
const pf=await p.$$('.pf');let m=null;const det=[];for(let i=0;i<pf.length;i++){const png=(await pf[i].screenshot({animations:'disabled'})).toString('base64');
const r=await lab.evaluate(async s=>{const im=new Image();im.src='data:image/png;base64,'+s;await im.decode();const w=im.width,h=im.height,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const d=x.getImageData(0,0,w,h).data;
const o=(4*w+4)*4,R=d[o],G=d[o+1],B=d[o+2];let L=w,T=h,Q=0,Z=0;for(let y=2;y<h-2;y++)for(let X=2;X<w-2;X++){const k=(y*w+X)*4;if(Math.abs(d[k]-R)+Math.abs(d[k+1]-G)+Math.abs(d[k+2]-B)>24){if(X<L)L=X;if(X>Q)Q=X;if(y<T)T=y;if(y>Z)Z=y}}
return Q?[L,T,w-1-Q,h-1-Z]:null},png);if(!r)continue;det.push([i+1,...r]);m=m?m.map((v,k)=>Math.min(v,r[k])):r}
out[id]=m?m.map(v=>Math.max(0,v-AIR)):[0,0,0,0];if(process.env.DETAIL)console.log(id,JSON.stringify(m),JSON.stringify([1,2,3,4].map(k=>det.slice().sort((a,b)=>a[k]-b[k]).slice(0,3).map(d=>d[0]+':'+d[k]))));await p.close()}};
await Promise.all([work(),work(),work(),work()]);const t={};Object.keys(out).sort().forEach(k=>t[k]=out[k]);fs.writeFileSync(F,JSON.stringify(t));console.log(Object.keys(t).length,'cours');await b.close()})()
