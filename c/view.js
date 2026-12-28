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
var BK=0,PGS=2,SP=[],cur=0,G=18,PAD=12,st=document.createElement('style');
st.textContent='body.bk{overflow:hidden;margin:0}body.bk #page-container{display:flex;align-items:flex-start;gap:'+G+'px;width:auto!important}body.bk .pf{margin:0;flex:none;box-shadow:0 3px 18px rgba(0,0,0,.42)}';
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
function blayout(){
  if(!SP.length)return;
  if(cur>=SP.length)cur=SP.length-1;if(cur<0)cur=0;
  var W=vw(),H=vh(),w=pfs[SP[cur][0]].offsetWidth||595,k=SP[cur].length,h=0;
  SP[cur].forEach(function(i){h=Math.max(h,pfs[i].offsetHeight)});
  /* une seule page (téléphone) : on cale sur la largeur et on lit en faisant défiler ; deux pages : tout tient à l'écran */
  var un=k===1&&W<760,
      s=un?(W-2*PAD)/w:Math.min((W-2*PAD)/(w*k+G*(k-1)),(H-2*PAD)/h,1.8),
      x=SP[cur][0]*(w+G),sw=(w*k+G*(k-1))*s,sh=h*s;
  pc.style.transformOrigin='0 0';
  pc.style.transform='translate('+Math.max(0,(W-sw)/2).toFixed(1)+'px,'+(un?PAD:Math.max(0,(H-sh)/2)).toFixed(1)+'px) scale('+s.toFixed(4)+') translateX('+(-x)+'px)';
  document.body.style.height=(un?Math.ceil(sh+2*PAD):H)+'px';
  document.body.style.overflowY=un?'auto':'hidden';
  if(un)scrollTo(0,0);
  pfs.forEach(function(p,i){var o=SP[cur].indexOf(i)<0;p.style.opacity=o?'0':'';p.style.pointerEvents=o?'none':''});
  parent.postMessage({bpage:SP[cur][0]+1,bi:cur+1,bn:SP.length,bk:SP[cur].length},'*');
}
var dern=0;
function turn(d){var t=Date.now();if(t-dern<350)return;var n=cur+d;if(n<0||n>=SP.length)return;dern=t;cur=n;blayout()}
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
var x0=null,y0=0,dx=0,dy=0,TC=0;
function suit(t){dx=t.clientX-x0;dy=t.clientY-y0}
addEventListener('touchstart',function(e){if(BK&&e.touches.length===1){x0=e.touches[0].clientX;y0=e.touches[0].clientY;dx=dy=0;TC++}},{passive:true});
addEventListener('touchmove',function(e){if(x0!==null&&e.touches.length===1)suit(e.touches[0])},{passive:true});
function fini(e){if(!BK||x0===null)return;if(e&&e.changedTouches&&e.changedTouches[0])suit(e.changedTouches[0]);x0=null;
  if(Math.abs(dx)>30&&Math.abs(dx)>Math.abs(dy))turn(dx<0?1:-1)}
addEventListener('touchend',fini,{passive:true});
addEventListener('touchcancel',fini,{passive:true});
/* le pointeur couvre le doigt, le stylet et la souris */
var px=null,py=0;
addEventListener('pointerdown',function(e){if(BK&&e.isPrimary){px=e.clientX;py=e.clientY}});
addEventListener('pointerup',function(e){if(!BK||px===null)return;var ax=e.clientX-px,ay=e.clientY-py;px=null;
  if(Math.abs(ax)>30&&Math.abs(ax)>Math.abs(ay)&&!String(getSelection()||''))turn(ax<0?1:-1)});
addEventListener('pointercancel',function(){px=null});
try{Object.defineProperty(window,'__touch',{get:function(){return TC}})}catch(e){}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href');
 if(h.charAt(0)==='#'){e.preventDefault();var el=document.getElementById(h.slice(1));var i=pfs.indexOf(el&&el.closest?el.closest('.pf'):null);if(i>=0)parent.postMessage({go:i+1},'*');return}
 var m=h.match(/claude\.ai\/artifact\/([A-Za-z0-9]+)/);if(m){e.preventDefault();parent.postMessage({qcm:m[1]},'*');return}
 a.target='_blank';a.rel='noopener'},true);
})();
