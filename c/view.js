(function(){var r=document.documentElement;function set(m){if(m)r.dataset.theme=m}
try{set(localStorage.getItem('theme'))}catch(e){}
addEventListener('message',function(e){if(e.data&&e.data.theme)set(e.data.theme)});
try{parent.postMessage({ask:'theme'},'*')}catch(e){}})();
(function(){
function unclip(){[].forEach.call(document.querySelectorAll('.pf .in'),function(el){
  var w=el.firstElementChild;
  if(!w||!w.classList.contains('zw')){w=document.createElement('div');w.className='zw';while(el.firstChild)w.appendChild(el.firstChild);el.appendChild(w)}
  w.style.zoom='';var c=el.clientHeight,i=0;
  while(el.scrollHeight>c+1&&i<8){w.style.zoom=(parseFloat(w.style.zoom)||1)*Math.max(.85,(c-2)/el.scrollHeight);i++}
})}
var pc=document.getElementById('page-container'),pfs=[].slice.call(document.querySelectorAll('.pf'));
/* mode livre : deux pages côte à côte, on tourne de droite à gauche */
var BK=0,PGS=2,SP=[],cur=0,G=18,PAD=12,tFin=0,base='',drag=null,st=document.createElement('style');
st.textContent='body.bk{overflow:hidden;margin:0;touch-action:pan-y pinch-zoom}body.bk #page-container{display:flex;align-items:flex-start;gap:'+G+'px;width:auto!important}body.bk .pf{margin:0;flex:none;box-shadow:0 3px 18px rgba(0,0,0,.42)}';
document.head.appendChild(st);
function vw(){return document.documentElement.clientWidth||innerWidth}
function vh(){return document.documentElement.clientHeight||innerHeight}
function spreads(){SP=[];if(PGS===1){pfs.forEach(function(p,i){SP.push([i])});return}
  for(var i=0;i<pfs.length;i+=2)SP.push(pfs[i+1]?[i,i+1]:[i])}
var zG,zD;
function zones(){
  if(!zG){var f=function(d){var z=document.createElement('div');
      z.style.cssText='position:fixed;top:0;bottom:0;width:17%;z-index:9;background:transparent;cursor:pointer;-webkit-tap-highlight-color:transparent;'+(d>0?'right:0':'left:0');
      z.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();turn(d)});
      document.body.appendChild(z);return z};
    zG=f(-1);zD=f(1)}
  zG.style.display=zD.style.display=BK?'block':'none'}
function where(n){for(var i=0;i<SP.length;i++)if(SP[i].indexOf(n-1)>=0)return i;return 0}
function masque(){pfs.forEach(function(p,i){var o=SP[cur].indexOf(i)<0;p.style.opacity=o?'0':'';p.style.pointerEvents=o?'none':''})}
function blayout(anim){
  if(!SP.length)return;
  if(cur>=SP.length)cur=SP.length-1;if(cur<0)cur=0;
  var W=vw(),H=vh(),w=pfs[SP[cur][0]].offsetWidth||595,k=SP[cur].length,h=0;
  SP[cur].forEach(function(i){h=Math.max(h,pfs[i].offsetHeight)});
  /* une seule page (téléphone) : on cale sur la largeur et on lit en faisant défiler ; deux pages : tout tient à l'écran */
  var un=k===1&&W<760,
      s=un?(W-2*PAD)/w:Math.min((W-2*PAD)/(w*k+G*(k-1)),(H-2*PAD)/h,1.8),
      x=SP[cur][0]*(w+G),sw=(w*k+G*(k-1))*s,sh=h*s;
  base='translate('+Math.max(0,(W-sw)/2).toFixed(1)+'px,'+(un?PAD:Math.max(0,(H-sh)/2)).toFixed(1)+'px) scale('+s.toFixed(4)+') translateX('+(-x)+'px)';
  pc.style.transformOrigin='0 0';
  pc.style.transform=base;
  document.body.style.height=(un?Math.ceil(sh+2*PAD):H)+'px';
  document.body.style.overflowY=un?'auto':'hidden';
  if(un)scrollTo(0,0);
  /* le glissement : on montre tout le temps du mouvement, puis on remasque les voisines */
  if(anim){pfs.forEach(function(p){p.style.opacity='';p.style.pointerEvents=''});
    pc.style.transition='transform .34s cubic-bezier(.22,.61,.36,1)';
    clearTimeout(tFin);tFin=setTimeout(function(){pc.style.transition='';masque()},380)}
  else{pc.style.transition='';clearTimeout(tFin);masque()}
  parent.postMessage({bpage:SP[cur][0]+1,bi:cur+1,bn:SP.length,bk:SP[cur].length},'*');
}
var dern=0;
function turn(d){var t=Date.now();if(t-dern<380)return;var n=cur+d;if(n<0||n>=SP.length){revient();return}dern=t;cur=n;blayout(1)}
function fit(){unclip();
  if(BK){var p0=SP.length?SP[cur][0]+1:1;spreads();cur=where(p0);blayout();return}
  var w=0;pfs.forEach(function(p){w=Math.max(w,p.offsetWidth)});w=w||800;
  pc.style.width=w+'px';
  var W=document.documentElement.clientWidth||innerWidth,z=Math.min(1.5,W/w);
  pc.style.transform='scale('+z+')';pc.style.webkitTransform='scale('+z+')';
  var h=Math.ceil(pc.offsetHeight*z);document.body.style.height=h+'px';
  parent.postMessage({fh:h,pg:pfs.map(function(p){return [Math.round(p.offsetTop*z),Math.round(p.offsetHeight*z)]})},'*');
}
var t;function later(){clearTimeout(t);t=setTimeout(fit,60)}
addEventListener('resize',later);addEventListener('load',fit);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
fit();
addEventListener('message',function(e){var d=e.data;if(!d)return;
  if('book' in d){BK=d.book?1:0;PGS=d.pages===1?1:2;document.body.classList.toggle('bk',!!BK);zones();
    if(BK){pc.style.width='auto';spreads();cur=where(d.page||1);blayout()}
    else{pc.style.transform='';document.body.style.height='';pfs.forEach(function(p){p.style.opacity='';p.style.pointerEvents=''});fit()}
    return}
  if(!BK)return;
  if(d.bgo){spreads();cur=where(d.bgo);blayout()}
  else if(d.bnav)turn(d.bnav)});
addEventListener('keydown',function(e){if(!BK||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='ArrowRight'||e.key==='PageDown'||e.key===' '){turn(1);e.preventDefault()}
  else if(e.key==='ArrowLeft'||e.key==='PageUp'){turn(-1);e.preventDefault()}});
var TC=0;try{Object.defineProperty(window,'__touch',{get:function(){return TC}})}catch(e){}
addEventListener('touchstart',function(){TC++},{passive:true});
/* le glissement : la page suit le doigt (ou la souris), puis se cale sur la voisine */
function montreTout(){pfs.forEach(function(p){p.style.opacity='';p.style.pointerEvents=''})}
function revient(){pc.style.transition='transform .22s ease-out';pc.style.transform=base;
  clearTimeout(tFin);tFin=setTimeout(function(){pc.style.transition='';masque()},260)}
addEventListener('pointerdown',function(e){if(BK&&e.isPrimary&&!String(getSelection()||''))drag={x:e.clientX,y:e.clientY,dx:0,on:0}});
addEventListener('pointermove',function(e){if(!drag||!BK)return;
  var dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.on){ if(Math.abs(dx)<8)return;
    if(Math.abs(dx)<=Math.abs(dy)){drag=null;return}
    drag.on=1;clearTimeout(tFin);pc.style.transition='';montreTout()}
  if((cur===0&&dx>0)||(cur===SP.length-1&&dx<0))dx*=.28;   // résistance aux deux bouts
  drag.dx=dx;pc.style.transform='translateX('+dx.toFixed(1)+'px) '+base});
function lache(){if(!drag)return;var d=drag;drag=null;if(!d.on)return;
  var seuil=Math.min(90,vw()*.13);
  if(Math.abs(d.dx)>seuil)turn(d.dx<0?1:-1);else revient()}
addEventListener('pointerup',lache);addEventListener('pointercancel',lache);
try{Object.defineProperty(window,'__touch',{get:function(){return TC}})}catch(e){}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href');
 if(h.charAt(0)==='#'){e.preventDefault();var el=document.getElementById(h.slice(1));var i=pfs.indexOf(el&&el.closest?el.closest('.pf'):null);if(i>=0)parent.postMessage({go:i+1},'*');return}
 var m=h.match(/claude\.ai\/artifact\/([A-Za-z0-9]+)/);if(m){e.preventDefault();parent.postMessage({qcm:m[1]},'*');return}
 a.target='_blank';a.rel='noopener'},true);
})();
