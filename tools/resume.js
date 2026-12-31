// appelé par resume.py : répartit les blocs dans des pages de 1016 px, sans titre orphelin ; listes et tableaux longs coupés entre deux lignes
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const [R,J]=process.argv.slice(2),{css,job}=JSON.parse(fs.readFileSync(J));const b=await chromium.launch();
const out=await Promise.all(job.map(async o=>{const p=await b.newPage({viewport:{width:900,height:1200}});await p.goto('file://'+R+'/c/view.css');
fs.writeFileSync(R+'/c/.tmp-'+o.id+'.html','<!DOCTYPE html><meta charset=utf-8><style>'+css+'</style><link rel=stylesheet href=view.css><div id=pc></div><div id=src hidden>'+o.h+'</div>');
await p.goto('file://'+R+'/c/.tmp-'+o.id+'.html');await p.evaluate(()=>Promise.all([...document.fonts].map(f=>f.load())));
const r=await p.evaluate(()=>{const H=1016,pc=document.getElementById('pc'),q=[...document.getElementById('src').children];let cur;const P=[];
const np=()=>{const f=document.createElement('div');f.className='pf';f.innerHTML='<div class=in></div>';pc.append(f);cur=f.firstChild;P.push(cur)};np();
const over=()=>cur.scrollHeight>H+1,tit=e=>e&&/^H[23]$/.test(e.tagName);
while(q.length){const e=q.shift();cur.append(e);if(!over())continue;
 let L=e.matches('ul')?e:e.matches('.def')?e.querySelector('ul'):e.matches('table')?e.tBodies[0]:null,rest=[];
 if(L){const min=e.matches('table')?3:2;while(over()&&L.children.length>min){rest.unshift(L.lastElementChild);L.lastElementChild.remove()}
  if(!over()&&rest.length){if(rest.length<2&&L.children.length>min){rest.unshift(L.lastElementChild);L.lastElementChild.remove()}
   const c=e.cloneNode(true),T=c.matches('ul')?c:c.matches('.def')?c.querySelector('ul'):c.tBodies[0];const h=e.matches('table')?T.firstElementChild:null;T.replaceChildren(...(h?[h]:[]),...rest);np();q.unshift(c);continue}
  L.append(...rest)}
 e.remove();const back=[e];while(tit(cur.lastElementChild)){back.unshift(cur.lastElementChild);cur.lastElementChild.remove()}
 if(!cur.children.length)throw Error('bloc trop haut');np();q.unshift(...back)}
const l=P[P.length-1];return{p:P.map(x=>x.innerHTML),last:Math.round((l.lastElementChild.getBoundingClientRect().bottom-l.getBoundingClientRect().top)/H*100),large:P.some(x=>x.scrollWidth>x.clientWidth+1)}});
fs.unlinkSync(R+'/c/.tmp-'+o.id+'.html');if(r.large)console.error('débordement horizontal',o.id);return{id:o.id,...r}}));console.log(JSON.stringify(out));await b.close()})()
