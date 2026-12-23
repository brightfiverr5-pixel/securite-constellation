/* SÉCURITÉ CONSTELLATION — version 1 : registre sécurisé d'appareils + espace créateur. */
import {initializeApp} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {getAuth,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {getFirestore,doc,getDoc,setDoc,addDoc,collection,query,where,getDocs,updateDoc,onSnapshot} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
document.head.insertAdjacentHTML("beforeend","<style>summary{cursor:pointer;color:#ffd966}details li{margin:6px 0}.map{width:100%;height:240px;border:0;border-radius:12px;margin:8px 0}.hero img.fd{display:block;width:210px;height:210px;max-width:100%;object-fit:cover;object-position:center 25%;border-radius:50%;border:4px solid #ffd966;box-shadow:0 0 40px #f5c54255;margin:6px auto 4px}</style>");
const app=initializeApp({apiKey:"AIzaSyBa3qxDUtLgcYd7xYl-hZi7YXMJ7Na_JZo",authDomain:"securite-constellation.firebaseapp.com",projectId:"securite-constellation",storageBucket:"securite-constellation.firebasestorage.app",messagingSenderId:"753396796502",appId:"1:753396796502:web:9c5adcc16f6025faf2fff7"});
const auth=getAuth(app),db=getFirestore(app),root=document.getElementById("app"),$=s=>document.querySelector(s);
let CFG={},user=null,next="find",DEV={},PROFILE=null;
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const PAYS=["Togo","Bénin","Ghana","Côte d’Ivoire","Sénégal","Mali","Burkina Faso","Niger","Nigeria","Cameroun","Gabon","Congo","RD Congo","Maroc","Algérie","Tunisie","France","Belgique","Suisse","Canada","États-Unis","Royaume-Uni","Allemagne","Espagne","Italie","Autre"];
const TYPES=["Téléphone","Ordinateur portable","Ordinateur fixe","Tablette","Télévision","Appareil photo","Autre appareil électrique"];
const CUR={"Togo":"XOF","Bénin":"XOF","Côte d’Ivoire":"XOF","Sénégal":"XOF","Mali":"XOF","Burkina Faso":"XOF","Niger":"XOF","Ghana":"GHS","Nigeria":"NGN","Cameroun":"XAF","Gabon":"XAF","Congo":"XAF","RD Congo":"CDF","Maroc":"MAD","Algérie":"DZD","Tunisie":"TND","France":"EUR","Belgique":"EUR","Suisse":"CHF","Canada":"CAD","États-Unis":"USD","Royaume-Uni":"GBP","Allemagne":"EUR","Espagne":"EUR","Italie":"EUR"};
const TZ={"Africa/Lome":"Togo","Africa/Porto-Novo":"Bénin","Africa/Accra":"Ghana","Africa/Abidjan":"Côte d’Ivoire","Africa/Dakar":"Sénégal","Africa/Bamako":"Mali","Africa/Ouagadougou":"Burkina Faso","Africa/Niamey":"Niger","Africa/Lagos":"Nigeria","Africa/Douala":"Cameroun","Africa/Libreville":"Gabon","Africa/Brazzaville":"Congo","Africa/Kinshasa":"RD Congo","Africa/Casablanca":"Maroc","Africa/Algiers":"Algérie","Africa/Tunis":"Tunisie","Europe/Paris":"France","Europe/Brussels":"Belgique","Europe/Zurich":"Suisse","America/Toronto":"Canada","America/New_York":"États-Unis","Europe/London":"Royaume-Uni","Europe/Berlin":"Allemagne","Europe/Madrid":"Espagne","Europe/Rome":"Italie"};
let RATES=null;try{RATES=JSON.parse(localStorage.getItem("sc_rates")||"null")}catch(e){}
const country=()=>(PROFILE&&PROFILE.pays)||TZ[Intl.DateTimeFormat().resolvedOptions().timeZone]||null;
function eqText(eur){const c=CUR[country()];if(!c||c==="EUR")return"";const r=c==="XOF"||c==="XAF"?655.957:RATES&&RATES.r&&RATES.r[c];if(!r)return"";return new Intl.NumberFormat("fr-FR",{style:"currency",currency:c,maximumFractionDigits:c==="XOF"||c==="XAF"?0:2}).format(eur*r)}
const MSGP="Essai terminé. Cet appareil demande l’abonnement annuel.";
const monAb=()=>!!(PROFILE&&PROFILE.abonneJusqua&&new Date(PROFILE.abonneJusqua)>new Date());
const devOk=d=>CFG.pay!=="actif"||monAb()||(d&&d.abonneJusqua&&new Date(d.abonneJusqua)>new Date())||(essaiLeft()||0)>0;
function devStatus(d){if(monAb())return"✅ Abonnement actif jusqu’au "+fmt(PROFILE.abonneJusqua).split(" ")[0];if(d.abonneJusqua&&new Date(d.abonneJusqua)>new Date())return"✅ Abonnement actif jusqu’au "+fmt(d.abonneJusqua).split(" ")[0];const l=essaiLeft();return l!=null&&l>0?"🎁 Essai gratuit : "+l+" jour"+(l>1?"s":"")+" restant"+(l>1?"s":""):"Essai terminé : "+prixAn()+" € par an pour tous vos appareils."}
const prixAn=()=>+(CFG.prix||15)||15;
function pxText(){const e=eqText(prixAn());return `7 jours gratuits pour tester, puis ${prixAn()} € par an pour tous vos appareils${e?` (environ ${esc(e)} dans votre pays)`:" (prix équivalent dans la monnaie de votre pays)"}.`}
async function loadRates(){try{if(RATES&&Date.now()-RATES.t<864e5)return;const r=await(await fetch("https://open.er-api.com/v6/latest/EUR")).json();if(r.rates){RATES={t:Date.now(),r:r.rates};localStorage.setItem("sc_rates",JSON.stringify(RATES));const e=$("#px");if(e)e.textContent=pxText()}}catch(e){}}
function essaiLeft(){if(!PROFILE)return null;const st=new Date(PROFILE.essai||PROFILE.date||Date.now()).getTime();return 7-Math.floor((Date.now()-st)/864e5)}
function locked(){const l=essaiLeft();return CFG.pay==="actif"&&l!=null&&l<=0&&!(PROFILE.abonneJusqua&&new Date(PROFILE.abonneJusqua)>new Date())}
function trialMsg(){const l=essaiLeft();if(l==null)return"";return l>0?`<p class="msg">🎁 Essai gratuit : il vous reste ${l} jour${l>1?"s":""}.</p>`:`<p class="msg">Votre essai gratuit de 7 jours est terminé. Abonnement : ${prixAn()} € par an pour tous vos appareils.${CFG.pay==="actif"?"":" Pendant le lancement, l’accès reste offert."}</p>`}
const opt=a=>a.map(x=>`<option>${esc(x)}</option>`).join("");
async function hash(s){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}
const say=m=>{const e=$("#m");if(e)e.textContent=m};
(async()=>{try{const s=await getDoc(doc(db,"config","site"));if(s.exists())CFG=s.data()}catch(e){}view("home")})();
onAuthStateChanged(auth,async u=>{user=u;PROFILE=null;if(u){try{const s=await getDoc(doc(db,"users",u.uid));if(s.exists())PROFILE=s.data()}catch(e){}startTrack();if(root.dataset.v==="auth")view(next);else if(root.dataset.v==="home")view("home")}else stopTrack()});
function view(v,x){root.dataset.v=v;({home,auth:authV,secure,find})[v](x);if(user&&localStorage.getItem(TK))root.insertAdjacentHTML("afterbegin",'<p class="s">📍 Suivi de position actif sur cet appareil (visible par vous seul).</p>');if(v==="home")loadRates();window.scrollTo(0,0)}
const TK="sc_suivi";let watchId=null,lastSent=0;
const fmt=t=>t?new Date(t).toLocaleString("fr-FR"):"—";
let ctx=null,ringUnsub=null,ringStart=Date.now();
const unlock=()=>{try{ctx=ctx||new(window.AudioContext||window.webkitAudioContext)();ctx.resume()}catch(e){}};document.addEventListener("click",unlock,{passive:true});
function listenRing(id){if(ringUnsub)ringUnsub();ringStart=Date.now();ringUnsub=onSnapshot(doc(db,"devices",id),s=>{const r=s.data()&&s.data().ring;if(r&&r>ringStart-5000&&Date.now()-r<60000)alarm()},()=>{})}
function alarm(){unlock();if(document.getElementById("al"))return;const o=document.createElement("div");o.id="al";o.style.cssText="position:fixed;inset:0;z-index:500;background:#b3261e;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:26px;text-align:center;padding:20px";o.innerHTML='🔔<br>Cet appareil est recherché<br><button class="b" id="alx" style="max-width:300px">Arrêter</button>';document.body.append(o);
 const t=setInterval(()=>{if(ctx){const os=ctx.createOscillator(),g=ctx.createGain();os.frequency.value=880;g.gain.value=.4;os.connect(g);g.connect(ctx.destination);os.start();os.stop(ctx.currentTime+.4)}if(navigator.vibrate)navigator.vibrate(300)},700);const stop=()=>{clearInterval(t);o.remove()};setTimeout(stop,60000);o.querySelector("#alx").onclick=stop}
const hav=(a,b,c,d)=>{const r=Math.PI/180,x=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return 12742000*Math.asin(Math.sqrt(x))};
function leaflet(){return new Promise(ok=>{if(window.L)return ok();const c=document.createElement("link");c.rel="stylesheet";c.href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";document.head.append(c);const s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";s.onload=ok;s.onerror=()=>ok();document.head.append(s)})}
function guide(d){if(!d||d.lat==null||!navigator.geolocation)return alert("Position indisponible.");
 const o=document.createElement("div");o.style.cssText="position:fixed;inset:0;z-index:400;background:#060d24;color:#fff;text-align:center;padding:48px 16px 20px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;overflow:auto;gap:10px";
 o.innerHTML='<button class="lk" id="gx" style="position:absolute;top:14px;left:16px">✕ Fermer</button><h2>Me guider vers « '+esc(d.nom)+' »</h2><div id="gm" style="width:100%;height:40vh;border-radius:14px;background:#0b1a4a"></div><div id="ar" style="font-size:60px;transition:transform .2s">⬆️</div><div id="dd" style="font-size:38px;font-weight:800;color:#ffd966">…</div><div style="width:80%;height:12px;background:#1b2a63;border-radius:6px;overflow:hidden"><div id="rp" style="height:100%;width:100%;background:#ffd966;transition:width .4s"></div></div><p class="s" id="gi">Suivez la ligne dorée : c’est la corde. Elle se raccourcit quand vous avancez.</p><button class="b" id="gr" style="max-width:320px">🔔 Faire sonner l’appareil</button>';document.body.append(o);
 let me=null,tg={lat:d.lat,lng:d.lng,prec:d.prec||20},hd=null,d0=null,map=null,mL=null,mD=null,mC=null,line=null,fitted=false;const q=s=>o.querySelector(s);
 leaflet().then(()=>{if(!window.L)return;map=L.map(q("#gm"),{zoomControl:false}).setView([tg.lat,tg.lng],18);L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap"}).addTo(map);mC=L.circle([tg.lat,tg.lng],{radius:tg.prec,color:"#e8483a",weight:1,fillOpacity:.15}).addTo(map);line=L.polyline([],{color:"#ffd966",weight:6,opacity:.95}).addTo(map);mD=L.circleMarker([tg.lat,tg.lng],{radius:9,color:"#fff",weight:2,fillColor:"#e8483a",fillOpacity:1}).addTo(map);mL=L.circleMarker([tg.lat,tg.lng],{radius:8,color:"#fff",weight:2,fillColor:"#2a7bff",fillOpacity:1}).addTo(map);setTimeout(()=>{map.invalidateSize();upd()},250)});
 const brg=(a,b)=>{const r=Math.PI/180,y=Math.sin((b.lng-a.lng)*r)*Math.cos(b.lat*r),x=Math.cos(a.lat*r)*Math.sin(b.lat*r)-Math.sin(a.lat*r)*Math.cos(b.lat*r)*Math.cos((b.lng-a.lng)*r);return(Math.atan2(y,x)/r+360)%360};
 function upd(){if(!me)return;const m=hav(me.lat,me.lng,tg.lat,tg.lng),b=brg(me,tg);if(d0==null)d0=Math.max(m,1);
  q("#dd").textContent=m<1000?Math.round(m)+" m":(m/1000).toFixed(1)+" km";q("#rp").style.width=Math.min(100,m/d0*100)+"%";
  q("#ar").style.transform=hd==null?"none":"rotate("+(b-hd)+"deg)";
  if(map&&mL){mL.setLatLng([me.lat,me.lng]);mD.setLatLng([tg.lat,tg.lng]);mC.setLatLng([tg.lat,tg.lng]);mC.setRadius(tg.prec);line.setLatLngs([[me.lat,me.lng],[tg.lat,tg.lng]]);if(!fitted){map.fitBounds(L.latLngBounds([[me.lat,me.lng],[tg.lat,tg.lng]]).pad(.4),{maxZoom:19});fitted=true}}
  const z=Math.max(tg.prec,me.prec,15);q("#gi").textContent=m<=z?"Vous êtes dans le cercle rouge : l’appareil est ici, à ±"+Math.round(z)+" m. Touchez « Faire sonner » et écoutez, pièce par pièce.":hd==null?"Boussole indisponible. Direction : "+Math.round(b)+"° (0 = nord).":"Marchez : la flèche pointe vers l’appareil. Précision GPS : ±"+Math.round(z)+" m."}
 const unsub=onSnapshot(doc(db,"devices",d.id),s=>{const x=s.data();if(x&&x.lat!=null){tg={lat:x.lat,lng:x.lng,prec:x.prec||20};upd()}},()=>{});
 const oh=e=>{const h=e.webkitCompassHeading!=null?e.webkitCompassHeading:(e.absolute&&e.alpha!=null?360-e.alpha:null);if(h!=null){hd=h;upd()}};
 addEventListener("deviceorientationabsolute",oh,true);addEventListener("deviceorientation",oh,true);
 const wid=navigator.geolocation.watchPosition(p=>{me={lat:p.coords.latitude,lng:p.coords.longitude,prec:p.coords.accuracy};upd()},()=>{q("#gi").textContent="Autorisez la localisation pour être guidé."},{enableHighAccuracy:true,maximumAge:2000});
 q("#gr").onclick=async()=>{try{await updateDoc(doc(db,"devices",d.id),{ring:Date.now()});alert("Signal envoyé. L’appareil sonne s’il est connecté et que l’application y est ouverte.")}catch(e){alert("Envoi impossible.")}};
 q("#gx").onclick=()=>{navigator.geolocation.clearWatch(wid);removeEventListener("deviceorientationabsolute",oh,true);removeEventListener("deviceorientation",oh,true);unsub();o.remove()}}
function stopTrack(){if(watchId!=null&&navigator.geolocation)navigator.geolocation.clearWatch(watchId);watchId=null;if(ringUnsub){ringUnsub();ringUnsub=null}}
function startTrack(){const id=localStorage.getItem(TK);if(!id||!user||!navigator.geolocation)return;stopTrack();listenRing(id);
 updateDoc(doc(db,"devices",id),{vu:new Date().toISOString()}).catch(()=>{});
 watchId=navigator.geolocation.watchPosition(p=>push(id,p),()=>{},{enableHighAccuracy:true,maximumAge:60000,timeout:30000})}
async function push(id,p){const n=Date.now();if(n-lastSent<120000)return;lastSent=n;
 const data={lat:p.coords.latitude,lng:p.coords.longitude,prec:p.coords.accuracy,posDate:new Date().toISOString(),vu:new Date().toISOString()};
 try{await updateDoc(doc(db,"devices",id),data)}catch(e){localStorage.setItem("sc_pend",JSON.stringify({id,data}))}}
window.addEventListener("online",async()=>{try{const x=JSON.parse(localStorage.getItem("sc_pend")||"null");if(x){await updateDoc(doc(db,"devices",x.id),x.data);localStorage.removeItem("sc_pend")}}catch(e){}});
function loc(d){const on=localStorage.getItem(TK)===d.id;
 let h=d.lat!=null?`<div class="msg">📍 Dernière position : ${esc(fmt(d.posDate))} (précision ±${Math.round(d.prec||0)} m)<iframe class="map" loading="lazy" src="https://www.openstreetmap.org/export/embed.html?bbox=${d.lng-.006}%2C${d.lat-.004}%2C${d.lng+.006}%2C${d.lat+.004}&amp;layer=mapnik&amp;marker=${d.lat}%2C${d.lng}"></iframe><a href="https://www.google.com/maps/dir/?api=1&destination=${d.lat},${d.lng}" target="_blank" rel="noopener">🧭 Itinéraire</a> · <button class="lk" data-a="dist" data-id="${d.id}" data-lat="${d.lat}" data-lng="${d.lng}">Distance depuis ma position</button><span id="ds${d.id}"></span><br><button class="b" data-a="guide" data-id="${d.id}">🧭 Me guider (flèche et distance)</button><button class="b g" data-a="ring" data-id="${d.id}">🔔 Faire sonner l’appareil</button><span class="s">Précision GPS : 5 à 30 m environ, moins précise dans un bâtiment.</span></div>`:`<p class="s">Aucune position reçue pour le moment.</p>`;
 return h+`<p class="s">${devStatus(d)}</p><p class="s">Dernière utilisation : ${esc(fmt(d.vu))}</p><button class="b g" data-a="track" data-id="${d.id}">${on?"📍 Suivi actif sur cet appareil : désactiver":"📍 C’est cet appareil : activer le suivi"}</button>`}
function home(){root.innerHTML=`<div class="hero"><img class="fd" src="${CFG.img1||"fondateur.jpg"}" alt="Créateur du projet"><p class="s">Créateur du projet</p><h1>SÉCURITÉ<br>CONSTELLATION</h1><p>${esc(CFG.slogan||"Protégez vos appareils. Retrouvez-les.")}</p></div>
<button class="b" data-a="secure">🔒 Sécuriser mon appareil</button><button class="b g" data-a="find">🔎 Retrouver mon appareil</button>
<p class="s" id="px">${pxText()}</p>${trialMsg()}
<details class="card"><summary><strong>❓ Comment ça marche ?</strong></summary><ol><li><strong>Créez votre compte</strong> (7 jours gratuits pour tester).</li><li><strong>Sécuriser mon appareil</strong> : vous enregistrez son identité (nom, numéro de série, signes) et un code secret. Après l’essai, ${prixAn()} € par an couvrent tous vos appareils.</li><li><strong>Activer le suivi</strong> : sur l’appareil lui-même, ouvrez « Retrouver mon appareil » et touchez « C’est cet appareil : activer le suivi ».</li><li><strong>Si l’appareil est volé ou perdu</strong> : depuis un autre appareil, connectez-vous, touchez « Retrouver mon appareil », puis « Déclarer volé ». Touchez « Me guider » : une ligne dorée vous mène vers lui. Touchez « Faire sonner » pour finir.</li></ol><p class="s">Le suivi marche quand l’application est ouverte sur l’appareil, avec internet et la localisation. La position est précise à quelques mètres, pas à la pièce près.</p></details>
${user?`<p class="s">Connecté : ${esc(user.email)} · <button class="lk" data-a="out">Se déconnecter</button></p>`:""}
<p class="s"><button class="lk" data-a="creator">Espace créateur</button></p>${matchMedia("(display-mode: standalone)").matches?"":`<button class="b g" id="inst" data-a="inst">📲 Installer l’application</button><p class="s">Si rien ne s’affiche : menu ⋮ de Chrome, puis « Ajouter à l’écran d’accueil ».</p>`}`}
function authV(){root.innerHTML=`<button class="lk" data-a="home">← Accueil</button><h2>Mon compte</h2><div class="msg">Créez votre compte une fois, puis connectez-vous depuis n’importe quel appareil pour retrouver vos informations.</div>
<input id="em" type="email" placeholder="E-mail" autocomplete="username"><input id="pw" type="password" placeholder="Mot de passe (6 caractères minimum)" autocomplete="current-password">
<select id="pa">${opt(PAYS)}</select><button class="b" data-a="signup">Créer mon compte</button><button class="b g" data-a="login">Me connecter</button><p id="m"></p>`}
function secure(){if(!user){next="secure";return view("auth")}
 if(locked())return root.innerHTML=`<button class="lk" data-a="home">← Accueil</button><h2>Essai terminé</h2><div class="msg">Votre essai gratuit de 7 jours est terminé. Abonnement : ${prixAn()} € par an pour tous vos appareils (${esc(eqText(prixAn())||"prix équivalent dans votre monnaie")}). Le paiement sera disponible très bientôt.</div>`;
 root.innerHTML=`<button class="lk" data-a="home">← Accueil</button><h2>🔒 Sécuriser mon appareil</h2><select id="ty">${opt(TYPES)}</select><p class="s">Le genre d’appareil à protéger.</p><input id="nm" placeholder="Nom de l’appareil (ex. : mon PC du bureau)"><p class="s">Le nom qui vous permet de le reconnaître dans votre liste. Ex. : Mon téléphone.</p><input id="mq" placeholder="Marque et modèle"><p class="s">Ex. : Samsung Galaxy A14. Sur un téléphone : Paramètres, puis À propos du téléphone.</p><input id="sn" placeholder="Numéro de série ou IMEI (ex. : tapez *#06# sur un téléphone)"><p class="s">C’est le numéro d’identité unique de l’appareil. Téléphone : tapez *#06# dans l’application Téléphone. Ordinateur : regardez l’étiquette sous l’appareil. La police et votre opérateur le demandent en cas de vol.</p>
<textarea id="sg" rows="2" placeholder="Signes distinctifs (autocollant, rayure, couleur…)"></textarea><p class="s">Ce qui prouve qu’il est à vous : coque, rayure, autocollant, couleur…</p><input id="cd" placeholder="Code facile à retenir (4 à 12 caractères)"><p class="s">Votre code secret pour cet appareil. Il prouve que vous en êtes le propriétaire. Il n’est pas enregistré en clair. Évitez votre date de naissance.</p><button class="b" data-a="save">Enregistrer mon appareil</button><p class="s">7 jours gratuits, puis ${prixAn()} € par an pour tous vos appareils.</p><p id="m"></p>`}
async function find(){if(!user){next="find";return view("auth")}
 root.innerHTML=`<button class="lk" data-a="home">← Accueil</button><h2>🔎 Mes appareils</h2><details class="card"><summary><strong>❓ À quoi servent les boutons ?</strong></summary><ul><li><strong>Déclarer volé</strong> : marque l’appareil comme volé ou perdu.</li><li><strong>Activer le suivi</strong> : à faire sur l’appareil lui-même, pour qu’il envoie sa position.</li><li><strong>Me guider</strong> : la carte et la ligne dorée vers l’appareil.</li><li><strong>Faire sonner</strong> : l’appareil sonne et vibre, si l’application y est ouverte.</li><li><strong>Vérifier mon code</strong> : prouve que vous êtes le propriétaire.</li></ul></details><input id="q" type="search" placeholder="🔍 Rechercher : nom, marque, numéro de série…"><div id="l">Chargement…</div><button class="b" data-a="secure">+ Sécuriser un autre appareil</button>
<div class="card"><strong>Si votre appareil est volé ou perdu</strong><ol><li>Touchez « Déclarer volé » sur sa fiche.</li><li>Portez plainte à la police avec le numéro de série ou IMEI.</li><li>Appelez votre opérateur pour bloquer la carte SIM et l’IMEI.</li><li>Changez les mots de passe de vos comptes.</li></ol><p class="s">Position : le suivi marche tant que l’application est ouverte sur l’appareil ; le suivi en arrière-plan viendra avec l’application Android. En cas de danger pour une personne, appelez les secours.</p></div>`;
 try{const r=await getDocs(query(collection(db,"devices"),where("ownerUid","==",user.uid)));const a=r.docs.map(d=>({id:d.id,...d.data()}));DEV=Object.fromEntries(a.map(x=>[x.id,x]));
  const CARD=d=>`<div class="card"><strong>${esc(d.nom)}</strong> <span class="tag ${d.statut==="volé"?"v":""}">${esc(d.statut)}</span><br>${esc(d.type)} · ${esc(d.marque)}<br><span class="s">Série : ${esc(d.serie||"—")}<br>${esc(d.signes||"")}</span>${loc(d)}
  <button class="b g" data-a="flag" data-id="${d.id}" data-s="${d.statut==="volé"?"protégé":"volé"}">${d.statut==="volé"?"Marquer comme retrouvé":"Déclarer volé ou perdu"}</button>
  <div class="row"><input id="c${d.id}" placeholder="Vérifier mon code"><button class="mic" data-a="chk" data-id="${d.id}" data-h="${d.codeHash}">OK</button></div></div>`;const draw=f=>{const t=f.trim().toLowerCase(),r=a.filter(d=>[d.nom,d.marque,d.type,d.serie,d.signes,d.statut].join(" ").toLowerCase().includes(t));$("#l").innerHTML=r.length?r.map(CARD).join(""):"<p>Aucun résultat.</p>"};if(!a.length)$("#l").innerHTML="<p>Aucun appareil enregistré.</p>";else{draw("");$("#q").oninput=e=>draw(e.target.value)}}catch(e){$("#l").textContent="Impossible de charger vos appareils."}}
async function creator(){
 const d=document.createElement("div");d.style.cssText="position:fixed;inset:0;z-index:200;overflow:auto;background:linear-gradient(#0a2466,#050a18 40%);padding:18px 20px 60px;max-width:600px;margin:auto";document.body.appendChild(d);
 d.innerHTML=`<button class="lk" id="x">← Retour</button><h2>Espace créateur</h2><div class="msg">Réservé au propriétaire. Connectez-vous.</div><input id="ce" type="email" placeholder="E-mail"><input id="cp" type="password" placeholder="Mot de passe"><button class="b" id="go">Entrer</button><p id="m"></p>`;
 d.querySelector("#x").onclick=()=>d.remove();
 d.querySelector("#go").onclick=async()=>{say("Connexion…");try{await signInWithEmailAndPassword(auth,d.querySelector("#ce").value.trim(),d.querySelector("#cp").value);panel(d)}catch(e){say("Connexion refusée.")}}}
const F=(id,ph)=>`<div class="row"><input id="${id}" placeholder="${ph}"><button class="mic" data-m="${id}" type="button">🎤</button></div>`;
function panel(d){const c=CFG;
 d.innerHTML=`<button class="lk" id="x">← Retour</button><h2>Espace créateur</h2><h2>Paiements</h2><select id="pay"><option value="gratuit">Paiements : période gratuite</option><option value="actif">Paiements : actifs</option></select>
<h2>Mes moyens d’encaissement</h2>${F("wa","Mon WhatsApp avec indicatif (ex : 228…)")}${F("tm","Numéro T-Money")}${F("fl","Numéro Flooz")}${F("gz","Numéro Gozem Money")}${F("sm","Lien de paiement Semoa (https://…)")}${F("pd","Lien de paiement PayDunya (https://…)")}${F("cp2","Lien de paiement CinetPay (https://…)")}
<h2>Prix et accueil</h2>${F("prix","Prix par an pour tous vos appareils en € (vide = 15)")}${F("slogan","Slogan de l’accueil (vide = standard)")}<h2>Mon image d’accueil</h2><p class="s">Utilisez une image décorée, pas votre vraie photo.</p><input id="i1" type="file" accept="image/*">
<button class="b" id="sv">Enregistrer pour tout le monde</button><p id="m"></p><h2>Codes d’activation</h2><select id="cu"><option>À vie</option><option>1 mois</option><option>12 mois</option></select><button class="b" id="cc">Créer un code</button><div id="co"></div>
<button class="b g" id="ca">Ma carte professionnelle — Ouvrir ›</button><button class="b g" id="lo">Se déconnecter</button>`;
 const set=(i,v)=>{if(v!=null)d.querySelector("#"+i).value=v};set("pay",c.pay||"gratuit");[["wa","wa"],["tm","tm"],["fl","fl"],["gz","gz"],["sm","sm"],["pd","pd"],["cp2","cp"],["prix","prix"],["slogan","slogan"]].forEach(([i,k])=>set(i,c[k]));
 d.querySelector("#x").onclick=()=>d.remove();
 d.addEventListener("click",e=>{const m=e.target.dataset.m;if(m){const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)return alert("Dictée indisponible.");const r=new R();r.lang="fr-FR";r.onresult=ev=>{const i=d.querySelector("#"+m);i.value=(i.value+" "+ev.results[0][0].transcript).trim()};r.start()}});
 d.querySelector("#i1").onchange=e=>{const f=e.target.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,640/Math.max(im.width,im.height)),cv=document.createElement("canvas");cv.width=im.width*k;cv.height=im.height*k;cv.getContext("2d").drawImage(im,0,0,cv.width,cv.height);CFG.img1=cv.toDataURL("image/jpeg",.8);say("Image prête. Touchez Enregistrer.")};im.src=rd.result};rd.readAsDataURL(f)};
 d.querySelector("#sv").onclick=async()=>{const g=i=>d.querySelector("#"+i).value.trim();Object.assign(CFG,{pay:g("pay"),wa:g("wa"),tm:g("tm"),fl:g("fl"),gz:g("gz"),sm:g("sm"),pd:g("pd"),cp:g("cp2"),prix:g("prix"),slogan:g("slogan")});
  try{await setDoc(doc(db,"config","site"),CFG);say("Enregistré pour tout le monde.")}catch(e){say("Accès refusé : ce compte n’est pas le propriétaire, ou les règles Firestore ne sont pas publiées.")}};
 d.querySelector("#cc").onclick=async()=>{const A="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",k=Array.from(crypto.getRandomValues(new Uint8Array(10)),b=>A[b%A.length]).join("").replace(/(.{5})(.{5})/,"$1-$2");
  try{await setDoc(doc(db,"codes",k),{duree:d.querySelector("#cu").value,date:new Date().toISOString(),utilise:false});d.querySelector("#co").innerHTML=`<div class="msg">Code : <b>${k}</b><br>${esc(d.querySelector("#cu").value)}</div>`}catch(e){say("Accès refusé : code non créé.")}};
 d.querySelector("#ca").onclick=()=>{const k=document.createElement("div");k.style.cssText="position:fixed;inset:0;z-index:300;background:#050a18e6;display:flex;align-items:center;justify-content:center;padding:20px";k.innerHTML=`<div class="card" style="text-align:center;border:2px solid #ffd966"><h2>SÉCURITÉ CONSTELLATION</h2><p>Sécurisez et retrouvez vos appareils.</p><p>${c.wa?"WhatsApp : "+esc(c.wa):""}</p><button class="b" id="kx">Fermer</button></div>`;document.body.appendChild(k);k.querySelector("#kx").onclick=()=>k.remove()};
 d.querySelector("#lo").onclick=async()=>{await signOut(auth);d.remove()}}
root.addEventListener("click",async e=>{const b=e.target.closest("[data-a]");if(!b)return;const a=b.dataset.a;
 if(a==="home"||a==="secure"||a==="find"){view(a)}
 else if(a==="creator")creator();
 else if(a==="out"){await signOut(auth);view("home")}
 else if(a==="inst"){if(window.__dip){window.__dip.prompt()}else alert("Pour installer : touchez le menu ⋮ de Chrome (en haut à droite), puis « Ajouter à l’écran d’accueil » ou « Installer l’application ».")}
 else if(a==="signup"||a==="login"){const em=$("#em").value.trim(),pw=$("#pw").value;say("Un instant…");
  try{if(a==="signup"){const c=await createUserWithEmailAndPassword(auth,em,pw);{const dt=new Date().toISOString();PROFILE={pays:$("#pa").value,email:em,date:dt,essai:dt};await setDoc(doc(db,"users",c.user.uid),PROFILE)}}else await signInWithEmailAndPassword(auth,em,pw)}
  catch(err){say(err.code==="auth/email-already-in-use"?"Cet e-mail a déjà un compte : touchez Me connecter.":err.code==="auth/weak-password"?"Mot de passe trop court (6 caractères minimum).":"Impossible : vérifiez l’e-mail et le mot de passe.")}}
 else if(a==="save"){const g=i=>$("#"+i).value.trim();if(!g("nm")||g("cd").length<4)return say("Écrivez le nom de l’appareil et un code de 4 caractères minimum.");
  try{await addDoc(collection(db,"devices"),{ownerUid:user.uid,type:g("ty"),nom:g("nm"),marque:g("mq"),serie:g("sn"),signes:g("sg"),codeHash:await hash(user.uid+g("cd")),statut:"protégé",date:new Date().toISOString()});say("Appareil enregistré. Retenez bien votre code.");$("#nm").value=$("#mq").value=$("#sn").value=$("#sg").value=$("#cd").value=""}catch(err){say("Enregistrement impossible. Les règles de sécurité ne sont peut-être pas encore publiées.")}}
 else if(a==="track"){if(!devOk(DEV[b.dataset.id]))return alert(MSGP);const id=b.dataset.id;if(localStorage.getItem(TK)===id){localStorage.removeItem(TK);stopTrack()}else{if(!navigator.geolocation)return alert("La position n’est pas disponible sur cet appareil.");localStorage.setItem(TK,id);startTrack();alert("Suivi activé sur cet appareil. Autorisez la localisation si Chrome la demande. Le suivi fonctionne tant que l’application est ouverte.")}find()}
 else if(a==="dist"){navigator.geolocation.getCurrentPosition(p=>{const R=6371,r=Math.PI/180,la=(+b.dataset.lat-p.coords.latitude)*r,lo=(+b.dataset.lng-p.coords.longitude)*r,x=Math.sin(la/2)**2+Math.cos(p.coords.latitude*r)*Math.cos(+b.dataset.lat*r)*Math.sin(lo/2)**2,km=2*R*Math.asin(Math.sqrt(x));$("#ds"+b.dataset.id).textContent=" "+(km<1?Math.round(km*1000)+" m":km.toFixed(1)+" km")},()=>alert("Autorisez la localisation pour calculer la distance."))}
 else if(a==="guide"){if(!devOk(DEV[b.dataset.id]))return alert(MSGP);guide(DEV[b.dataset.id])}
 else if(a==="ring"){if(!devOk(DEV[b.dataset.id]))return alert(MSGP);try{await updateDoc(doc(db,"devices",b.dataset.id),{ring:Date.now()});alert("Signal envoyé. L’appareil sonne s’il est connecté et que l’application y est ouverte.")}catch(e){alert("Envoi impossible.")}}
 else if(a==="flag"){await updateDoc(doc(db,"devices",b.dataset.id),{statut:b.dataset.s,dateStatut:new Date().toISOString()});find()}
 else if(a==="chk"){const v=$("#c"+b.dataset.id).value.trim();alert(await hash(user.uid+v)===b.dataset.h?"Code correct ✓":"Code incorrect")}});
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();window.__dip=e;const b=$("#inst");if(b)b.hidden=false});
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});/* CHARIOW v2 */
;(()=>{
  const LIEN="https://jvrkqpuj.mychariow.com/prd_hjwv113n";
  const lien=()=>/^https:\/\//.test(CFG.chariow||"")?CFG.chariow:LIEN;
  const bouton=()=>`<a class="b" id="pc" href="${esc(lien())}" target="_blank" rel="noopener" style="text-align:center;text-decoration:none">💳 Payer avec Chariow</a><a class="b g" href="activer-securite.html" style="text-align:center;text-decoration:none">🔑 Entrer mon code</a>`;
  const avant=window.alert.bind(window);
  window.alert=m=>{
    if(!String(m).includes("abonnement annuel"))return avant(m);
    if(document.getElementById("pay"))return;
    const o=document.createElement("div");
    o.id="pay";
    o.style.cssText="position:fixed;inset:0;z-index:600;background:#060d24;padding:60px 20px;text-align:center;overflow:auto";
    o.innerHTML=`<h2>Essai terminé</h2><p>${esc(m)}</p>${bouton()}<button class="b g">Fermer</button>`;
    o.querySelector("button").onclick=()=>o.remove();
    document.body.append(o);
  };
  const maj=()=>{
    const px=root.querySelector("#px");
    if(px&&!root.querySelector("#pc"))px.insertAdjacentHTML("afterend",bouton());
    const h=root.querySelector("h2");
    if(h&&h.textContent==="Essai terminé"&&!root.querySelector("#pc"))root.insertAdjacentHTML("beforeend",bouton());
    const semoa=document.querySelector('input[placeholder*="Semoa"]');
    if(semoa&&!document.getElementById("chz")){
      const b=document.createElement("div");
      b.className="card";
      b.innerHTML=`<strong>Lien de paiement Chariow</strong><input id="chz" value="${esc(lien())}"><button type="button" class="b" id="chzs">Enregistrer le lien Chariow</button><p id="chzm"></p>`;
      (semoa.closest(".row")||semoa).before(b);
      b.querySelector("#chzs").onclick=async()=>{
        const v=b.querySelector("#chz").value.trim(),msg=b.querySelector("#chzm");
        if(!v.startsWith("https://")){msg.textContent="Le lien doit commencer par https://";return}
        try{await setDoc(doc(db,"config","site"),{chariow:v},{merge:true});CFG.chariow=v;msg.textContent="✅ Lien Chariow enregistré."}
        catch(e){msg.textContent="❌ Échec de l’enregistrement."}
      };
    }
  };
  new MutationObserver(maj).observe(document.body,{childList:true,subtree:true});
  maj();
})();
