/* Approved parent and teacher ratings, from our own sheet (only rows Zafar marked "yes").
   Put <div id="ggratings"></div> where they should show. Nothing shows until at least one rating is approved. */
(function(){
var GS='https://script.google.com/macros/s/AKfycbwqA1VJG6I0bxBLmsr0cd_okIm-n9G5QW_BHgnLbP3xryLFGm_Zb5sAnifrgrNFGIWGjg/exec';
function esc(s){return String(s||'').replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function run(){var el=document.getElementById('ggratings');if(!el)return;
 fetch(GS+'?ratings=1').then(function(r){return r.json()}).then(function(j){
  var list=(j&&j.ratings||[]).filter(function(r){return r.stars>0&&r.words.indexOf('[private')<0});if(!list.length)return;
  var avg=list.reduce(function(a,r){return a+r.stars},0)/list.length;
  var css='#ggratings{margin:16px 0 0;font:15px/1.5 system-ui,sans-serif}#ggratings .gr-top{color:#f6d27a;font-weight:700}#ggratings .gr-top span{color:#c9b98f;font-weight:400}'+
   '#ggratings .gr-list{display:flex;gap:10px;overflow-x:auto;padding:8px 0 4px;scroll-snap-type:x mandatory}'+
   '#ggratings .gr-c{flex:0 0 min(280px,85%);scroll-snap-align:start;background:rgba(255,255,255,.04);border:1px solid rgba(230,189,98,.35);border-radius:12px;padding:10px 12px;color:#e8dcc0}'+
   '#ggratings .gr-s{color:#f6d27a;letter-spacing:2px}#ggratings .gr-w{margin:4px 0}#ggratings .gr-n{color:#b9ad8c;font-size:13px}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  var stars=function(n){return '★★★★★'.slice(0,n)+'<span style="opacity:.3">'+'★★★★★'.slice(0,5-n)+'</span>'};
  el.innerHTML='<div class="gr-top">'+stars(Math.round(avg))+' '+avg.toFixed(1)+' <span>from '+list.length+' '+(list.length>1?'families and teachers':'family')+'</span></div>'+
   '<div class="gr-list">'+list.slice(0,8).filter(function(r){return r.words}).map(function(r){return '<div class="gr-c"><div class="gr-s">'+stars(r.stars)+'</div><div class="gr-w">“'+esc(r.words)+'”</div><div class="gr-n">'+esc(r.name||'A '+r.who.toLowerCase())+(r.city?', '+esc(r.city):'')+(r.who&&r.name?' · '+esc(r.who):'')+'</div></div>'}).join('')+'</div>';
 }).catch(function(){})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();
