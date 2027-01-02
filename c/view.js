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
var BK=0,PGS=2,SP=[],cur=0,G=8,PAD=4,tFin=0,base='',drag=null,st=document.createElement('style');
st.textContent='body.bk{overflow:hidden;margin:0;touch-action:pan-y pinch-zoom}body.bk #page-container{display:flex;align-items:flex-start;gap:'+G+'px;width:auto!important}body.bk .pf{margin:0;flex:none;box-shadow:0 3px 18px rgba(0,0,0,.42)}';
document.head.appendChild(st);
function vw(){return document.documentElement.clientWidth||innerWidth}
function vh(){return document.documentElement.clientHeight||innerHeight}
function spreads(){SP=[];if(PGS===1){pfs.forEach(function(p,i){SP.push([i])});return}
  for(var i=0;i<pfs.length;i+=2)SP.push(pfs[i+1]?[i,i+1]:[i])}
/* marges vides rognées en lecture (data/marges.json, mesurées par tools/marges.js) : gauche, haut, droite, bas */
var CR=[0,0,0,0];
/* encadrés placés entre deux pages (.addx) : en lecture, ils suivent le contenu de leur page */
var AX=[];
function encadres(on){
  AX.forEach(function(a){a.p.style.removeProperty('height');a.l.slice().reverse().forEach(function(e){e.style.cssText=e.dataset.css||'';a.p.after(e)})});AX=[];if(!on)return;
  pfs.forEach(function(p){var l=[],e=p.nextElementSibling;while(e&&e.classList.contains('addx')){l.push(e);e=e.nextElementSibling}
    if(!l.length)return;var h=p.offsetHeight,y=h-CR[3];
    l.forEach(function(x){x.dataset.css=x.style.cssText;p.appendChild(x);x.style.cssText+=';position:absolute!important;margin:0!important;box-sizing:border-box!important;top:'+y+'px!important;left:'+CR[0]+'px!important;width:calc(100% - '+(CR[0]+CR[2])+'px)!important';y+=x.offsetHeight+8});
    p.style.setProperty('height',(y+CR[3])+'px','important');AX.push({p:p,l:l})})}
function rogne(on){encadres(on);pfs.forEach(function(p){if(on){p.style.setProperty('margin',-CR[1]+'px '+-CR[2]+'px '+-CR[3]+'px '+-CR[0]+'px','important');p.style.clipPath='inset('+CR[1]+'px '+CR[2]+'px '+CR[3]+'px '+CR[0]+'px)'}else{p.style.removeProperty('margin');p.style.clipPath=''}})}
function ph(p){return p.offsetHeight-CR[1]-CR[3]}
var ZM=1; /* agrandissement choisi par le lecteur : 1 = page entière à l'écran */
var zG,zD;
function zones(){
  if(!zG){var f=function(d){var z=document.createElement('div');
      z.style.cssText='position:fixed;top:0;bottom:0;width:17%;z-index:9;background:transparent;cursor:pointer;-webkit-tap-highlight-color:transparent;'+(d>0?'right:0':'left:0');
      z.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();turn(d)});
      document.body.appendChild(z);return z};
    zG=f(-1);zD=f(1)}
  zG.style.display=zD.style.display=BK&&ZM===1?'block':'none'}
function where(n){for(var i=0;i<SP.length;i++)if(SP[i].indexOf(n-1)>=0)return i;return 0}
function masque(){pfs.forEach(function(p,i){var o=SP[cur].indexOf(i)<0;p.style.display=o&&ZM>1?'none':'';p.style.opacity=o?'0':'';p.style.pointerEvents=o?'none':''})}
function blayout(anim){
  if(!SP.length)return;
  if(cur>=SP.length)cur=SP.length-1;if(cur<0)cur=0;
  pfs.forEach(function(p){p.style.display=''});if(ZM>1)anim=0;
  var W=vw(),H=vh(),e0=+((getComputedStyle(pc).transform.match(/\(([^,]+)/)||[])[1])||1, /* échelle en cours : les largeurs ne sont pas entières (595,27 px) */
      w=(pfs[SP[cur][0]].getBoundingClientRect().width/e0||595)-CR[0]-CR[2],k=SP[cur].length,h=0;
  SP[cur].forEach(function(i){h=Math.max(h,ph(pfs[i]))});
  /* une seule page (téléphone) : on cale sur la largeur et on lit en faisant défiler ; deux pages : tout tient à l'écran */
  var un=PGS===1&&(W<760||W>H),   /* une page, écran large : on la grossit et on lit en défilant */
      s=un?Math.min((W-2*PAD)/w,Math.max(1,990/w)):Math.min((W-2*PAD)/(w*k+G*(k-1)),(H-2*PAD)/Math.min(h,w*1.55),2.4);   /* page très haute : on garde une taille lisible et on défile */
  s*=ZM;if(!un&&h*s>H-2*PAD+1)un=1;var z=ZM>1,
      x=z?0:(pfs[SP[cur][0]].getBoundingClientRect().left-pfs[0].getBoundingClientRect().left)/e0,sw=(w*k+G*(k-1))*s,sh=h*s;
  base='translate('+Math.max(z?PAD:0,(W-sw)/2).toFixed(1)+'px,'+(un?PAD:Math.max(z?PAD:0,(H-sh)/2)).toFixed(1)+'px) scale('+s.toFixed(4)+') translateX('+(-x)+'px)';
  pc.style.setProperty('height',h+'px','important');pc.style.setProperty('overflow-x','visible','important');pc.style.setProperty('overflow-y','clip','important');   /* sinon la page la plus haute du cours allonge le défilement de toutes les autres */
  pc.style.transformOrigin='0 0';
  pc.style.transform=base;
  document.body.style.height=(un||z?Math.max(z?H:0,Math.ceil(sh+2*PAD+(sh>H-64?64:0))):H)+'px';   /* 64 px de marge : le bas de page passe au-dessus des boutons de taille */
  document.body.style.width=z?Math.max(W,Math.ceil(sw+2*PAD))+'px':'';
  var R=document.documentElement.style;R.overflowX=z?'auto':'hidden';R.overflowY=un||z?'auto':'hidden';   /* c'est <html> qui défile : bloqué par view.css, une page plus haute que l'écran restait coupée au doigt */
  document.body.style.touchAction=z?'auto':'';document.body.style.cursor=z?'grab':'';
  document.body.style.overflow=un||z?'visible':'hidden';
  if(un&&!z)scrollTo(0,0);
  /* le glissement : on montre tout le temps du mouvement, puis on remasque les voisines */
  if(anim){pfs.forEach(function(p){p.style.opacity='';p.style.pointerEvents=''});
    pc.style.transition='transform .34s cubic-bezier(.22,.61,.36,1)';
    clearTimeout(tFin);tFin=setTimeout(function(){pc.style.transition='';masque()},380)}
  else{pc.style.transition='';clearTimeout(tFin);masque()}
  parent.postMessage({bpage:SP[cur][0]+1,bi:cur+1,bn:SP.length,bk:SP[cur].length},'*');
}
var dern=0;
function turn(d){var t=Date.now();if(t-dern<380)return;var n=cur+d;if(n<0||n>=SP.length){revient();return}dern=t;cur=n;blayout(1);if(ZM>1)scrollTo(PGS===2?0:scrollX,0)}
/* on agrandit autour du centre de ce qui est affiché */
function zoome(v){v=Math.max(1,Math.min(4,+v||1));if(!BK){ZM=v;return}
  var W=vw(),H=vh(),r=pfs[SP[cur][0]].getBoundingClientRect(),k=v/ZM,cx=(W/2-r.left)*k,cy=(ZM===1&&r.top>=0?0:(H/2-r.top)*k-H/2);
  ZM=v;zones();blayout();r=pfs[SP[cur][0]].getBoundingClientRect();
  if(v>1)scrollTo(Math.max(0,scrollX+r.left+cx-W/2),Math.max(0,cy));else scrollTo(0,0)}
function fit(){pfs.forEach(function(p){p.style.display=''});unclip();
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
  if('book' in d){BK=d.book?1:0;PGS=d.pages===1?1:2;if(d.z)ZM=Math.max(1,Math.min(4,d.z));if(d.crop)CR=d.crop;rogne(BK);document.body.classList.toggle('bk',!!BK);zones();
    if(BK){pc.style.width='auto';spreads();cur=where(d.page||1);blayout()}
    else{pc.style.transform='';['height','overflow-x','overflow-y'].forEach(function(k){pc.style.removeProperty(k)});document.body.style.height='';document.body.style.width='';document.body.style.overflow='';document.documentElement.style.overflow='';pfs.forEach(function(p){p.style.display='';p.style.opacity='';p.style.pointerEvents=''});fit()}
    return}
  if(!BK)return;
  if(d.bz)zoome(d.bz);
  else if(d.bgo){spreads();cur=where(d.bgo);blayout()}
  else if(d.bnav)turn(d.bnav)});
addEventListener('keydown',function(e){if(!BK||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='ArrowRight'||e.key==='PageDown'||e.key===' '){turn(1);e.preventDefault()}
  else if(e.key==='ArrowLeft'||e.key==='PageUp'){turn(-1);e.preventDefault()}
  else if('+=-0'.indexOf(e.key)>=0||e.key==='Escape')parent.postMessage({bkey:e.key},'*')});
var TC=0;try{Object.defineProperty(window,'__touch',{get:function(){return TC}})}catch(e){}
addEventListener('touchstart',function(){TC++},{passive:true});
/* le glissement : la page suit le doigt (ou la souris), puis se cale sur la voisine */
function montreTout(){pfs.forEach(function(p){p.style.opacity='';p.style.pointerEvents=''})}
function revient(){pc.style.transition='transform .22s ease-out';pc.style.transform=base;
  clearTimeout(tFin);tFin=setTimeout(function(){pc.style.transition='';masque()},260)}
addEventListener('pointerdown',function(e){if(BK&&ZM>1){if(e.pointerType==='mouse'&&!e.button&&!(e.target.closest&&e.target.closest('a')))pan={x:e.clientX+scrollX,y:e.clientY+scrollY};return}if(BK&&e.isPrimary&&!String(getSelection()||''))drag={x:e.clientX,y:e.clientY,dx:0,on:0}});
var pan=null;addEventListener('dragstart',function(e){if(pan)e.preventDefault()});addEventListener('selectstart',function(e){if(pan)e.preventDefault()});
addEventListener('pointermove',function(e){if(pan){if(!e.buttons){pan=null;return}scrollTo(pan.x-e.clientX,pan.y-e.clientY);return}if(!drag||!BK)return;
  var dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.on){ if(Math.abs(dx)<8)return;
    if(Math.abs(dx)<=Math.abs(dy)){drag=null;return}
    drag.on=1;clearTimeout(tFin);pc.style.transition='';montreTout()}
  if((cur===0&&dx>0)||(cur===SP.length-1&&dx<0))dx*=.28;   // résistance aux deux bouts
  drag.dx=dx;pc.style.transform='translateX('+dx.toFixed(1)+'px) '+base});
function lache(){pan=null;if(!drag)return;var d=drag;drag=null;if(!d.on)return;
  var seuil=Math.min(90,vw()*.13);
  if(Math.abs(d.dx)>seuil)turn(d.dx<0?1:-1);else revient()}
addEventListener('pointerup',lache);addEventListener('pointercancel',lache);
try{Object.defineProperty(window,'__touch',{get:function(){return TC}})}catch(e){}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href');
 if(h.charAt(0)==='#'){e.preventDefault();var el=document.getElementById(h.slice(1));var i=pfs.indexOf(el&&el.closest?el.closest('.pf'):null);if(i>=0)parent.postMessage({go:i+1},'*');return}
 var m=h.match(/claude\.ai\/artifact\/([A-Za-z0-9]+)/);if(m){e.preventDefault();parent.postMessage({qcm:m[1]},'*');return}
 a.target='_blank';a.rel='noopener'},true);
})();
