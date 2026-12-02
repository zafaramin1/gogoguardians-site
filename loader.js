/* Gogo waiting screen: Gogo's phone glowing, an emerald circling it, and a short changing line.
   GGLoad.show(['Line one...','Line two...']) and GGLoad.hide(). Motion is off for Reduce Motion. */
(function(){
var RM=false;try{RM=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
var LINES=['Waking up Gogo...','Finding your book...','Polishing the emerald...','Turning the first page...'];
var css='#ggload{position:fixed;inset:0;z-index:2147483600;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:#08080b radial-gradient(ellipse at 50% 40%,#0f2a20 0%,#0c0d10 55%,#08080b 100%);color:#d7dce4;font:700 18px/1.4 system-ui,sans-serif;text-align:center;padding:16px;transition:opacity .45s}'+
'#ggload.out{opacity:0;pointer-events:none}#ggload svg{width:150px;height:150px;overflow:visible}'+
'#ggload .gl-line{min-height:1.4em;transition:opacity .3s}#ggload .gl-line.fade{opacity:0}'+
'#ggload .gl-orbit{transform-origin:75px 75px;animation:glspin 2.2s linear infinite}'+
'#ggload .gl-glow{animation:glpulse 1.6s ease-in-out infinite alternate}'+
'#ggload .gl-gem{transform-box:fill-box;transform-origin:50% 50%;animation:glgem 1.1s ease-in-out infinite alternate}'+
'@keyframes glspin{to{transform:rotate(360deg)}}@keyframes glpulse{from{opacity:.45}to{opacity:1}}@keyframes glgem{from{transform:scale(.85)}to{transform:scale(1.15)}}'+
'@media (prefers-reduced-motion:reduce){#ggload .gl-orbit,#ggload .gl-glow,#ggload .gl-gem{animation:none}}';
var svg='<svg viewBox="0 0 150 150" aria-hidden="true"><defs>'+
'<radialGradient id="glG" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#7dffc4" stop-opacity=".75"/><stop offset=".55" stop-color="#1fbf7a" stop-opacity=".25"/><stop offset="1" stop-color="#1fbf7a" stop-opacity="0"/></radialGradient>'+
'<linearGradient id="glB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1c2"/><stop offset=".5" stop-color="#d9a441"/><stop offset="1" stop-color="#7a4b0e"/></linearGradient>'+
'<radialGradient id="glS" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#d9fff0"/><stop offset=".45" stop-color="#3ee09a"/><stop offset="1" stop-color="#0b5c3c"/></radialGradient>'+
'<linearGradient id="glE" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b6ffdd"/><stop offset=".5" stop-color="#18b46f"/><stop offset="1" stop-color="#05502f"/></linearGradient></defs>'+
'<circle class="gl-glow" cx="75" cy="75" r="62" fill="url(#glG)"/>'+
'<rect x="53" y="38" width="44" height="74" rx="9" fill="url(#glB)"/>'+
'<rect class="gl-glow" x="57" y="45" width="36" height="58" rx="5" fill="url(#glS)"/>'+
'<circle cx="75" cy="107" r="2.2" fill="#5a3a0a"/>'+
'<path d="M75 62 l4 8 l8 1 l-6 6 l2 8 l-8 -4 l-8 4 l2 -8 l-6 -6 l8 -1 z" fill="#fff" opacity=".85"/>'+
'<g class="gl-orbit"><g transform="translate(75 13)"><polygon class="gl-gem" points="0,-9 7,-2 0,10 -7,-2" fill="url(#glE)" stroke="#e6fff3" stroke-width=".8"/></g>'+
'<circle cx="62" cy="15" r="1.6" fill="#7dffc4" opacity=".7"/><circle cx="52" cy="19" r="1.1" fill="#7dffc4" opacity=".45"/><circle cx="44" cy="24" r=".8" fill="#7dffc4" opacity=".25"/></g></svg>';
var el=null,timer=null;
function build(){if(el)return el;var s=document.createElement('style');s.textContent=css;document.head.appendChild(s);
 el=document.createElement('div');el.id='ggload';el.setAttribute('role','status');el.setAttribute('aria-live','polite');
 el.innerHTML=svg+'<div class="gl-line"></div>';(document.body||document.documentElement).appendChild(el);return el}
window.GGLoad={
 show:function(lines){var e=build(),L=(lines&&lines.length)?lines:LINES,i=0,t=e.querySelector('.gl-line');
  e.classList.remove('out');e.style.display='';t.textContent=L[0];clearInterval(timer);
  if(!RM&&L.length>1)timer=setInterval(function(){t.classList.add('fade');setTimeout(function(){i=(i+1)%L.length;t.textContent=L[i];t.classList.remove('fade')},300)},1700)},
 hide:function(){if(!el)return;clearInterval(timer);el.classList.add('out');var e=el;setTimeout(function(){if(e.classList.contains('out'))e.style.display='none'},460)}
};
})();
