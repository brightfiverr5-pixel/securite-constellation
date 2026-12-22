(function(){try{if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js')}catch(e){}
var ev=null,std=false;try{std=matchMedia('(display-mode: standalone)').matches||navigator.standalone}catch(e){}
if(std)return;
var inApp=/FBAN|FBAV|Instagram|TikTok|musical_ly|WhatsApp|Snapchat|Telegram|; wv\)/i.test(navigator.userAgent);
var bar=document.createElement('div');
bar.style.cssText='position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:9999;background:#0b1a4a;color:#fff;border:1.5px solid #ffd966;border-radius:16px;padding:12px;display:none;font:15px/1.4 system-ui,sans-serif;box-shadow:0 8px 30px #0008';
bar.innerHTML='<div id="ins-t" style="margin-bottom:8px"></div><div style="display:flex;gap:8px"><button id="ins-b" style="flex:1;padding:12px;border:0;border-radius:12px;background:#ffd966;color:#150f00;font-weight:800;font-size:16px"></button><button id="ins-x" aria-label="Fermer" style="padding:12px 16px;border:1px solid #ffd966;border-radius:12px;background:none;color:#fff;font-size:16px">✕</button></div>';
function $(i){return bar.querySelector('#'+i)}
function show(t,b,f){$('ins-t').textContent=t;if(b){$('ins-b').textContent=b;$('ins-b').onclick=f;$('ins-b').style.display=''}else $('ins-b').style.display='none';bar.style.display='block'}
function hide(){bar.style.display='none';try{sessionStorage.setItem('ins-x','1')}catch(e){}}
function ready(){document.body.appendChild(bar);$('ins-x').onclick=hide;
 try{if(sessionStorage.getItem('ins-x'))return}catch(e){}
 if(inApp){show('Pour installer l’application, ouvre ce lien dans Chrome.','Copier le lien',function(){try{navigator.clipboard.writeText(location.href);$('ins-t').textContent='Lien copié. Colle-le dans Chrome.'}catch(e){}});return}
 setTimeout(function(){if(!ev&&bar.style.display==='none')show('Pour installer : menu ⋮ de Chrome, puis « Installer l’application » ou « Ajouter à l’écran d’accueil ».')},4000)}
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();ev=e;try{if(sessionStorage.getItem('ins-x'))return}catch(x){}
 if(!bar.parentNode)document.body.appendChild(bar);$('ins-x').onclick=hide;
 show('Installe l’application sur ton téléphone, en un seul geste.','📲 Installer l’application',function(){ev.prompt();ev.userChoice.then(function(){hide();ev=null})})});
window.addEventListener('appinstalled',hide);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready);else ready();
})();
