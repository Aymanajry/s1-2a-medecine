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
function fit(){unclip();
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
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href');
 if(h.charAt(0)==='#'){e.preventDefault();var el=document.getElementById(h.slice(1));var i=pfs.indexOf(el&&el.closest?el.closest('.pf'):null);if(i>=0)parent.postMessage({go:i+1},'*');return}
 var m=h.match(/claude\.ai\/artifact\/([A-Za-z0-9]+)/);if(m){e.preventDefault();parent.postMessage({qcm:m[1]},'*');return}
 a.target='_blank';a.rel='noopener'},true);
})();
