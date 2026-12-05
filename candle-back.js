/* "Back to your Candle": when a book page is opened from a CandleMe Candle, the page's back link returns to that Candle.
   The Candle is known from ?candle=<https://candlemenow.com/...> or from the referrer, and kept for the visit (sessionStorage).
   Any link with data-candle-back="label" becomes a link back to the Candle with that label. Dec 5, 2026. */
(function(){
var OK=/^https:\/\/([a-z0-9-]+\.)*candlemenow\.com\//i,KEY='gg_candle',u=null;
try{var q=new URLSearchParams(location.search).get('candle');if(q&&OK.test(q))u=q}catch(e){}
try{if(!u&&document.referrer&&OK.test(document.referrer))u=document.referrer}catch(e){}
try{if(u)sessionStorage.setItem(KEY,u);else{var s=sessionStorage.getItem(KEY);if(s&&OK.test(s))u=s}}catch(e){}
if(!u)return;
window.GG_CANDLE=u;
function apply(){var a=document.querySelectorAll('[data-candle-back]');for(var i=0;i<a.length;i++){a[i].href=u;a[i].textContent=a[i].getAttribute('data-candle-back');a[i].removeAttribute('data-candle-back')}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply);else apply();
})();
