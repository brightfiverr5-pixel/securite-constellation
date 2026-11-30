/* SÉCURITÉ CONSTELLATION — version 1 : registre sécurisé d'appareils + espace créateur. */
import {initializeApp} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {getAuth,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {getFirestore,doc,getDoc,setDoc,addDoc,collection,query,where,getDocs,updateDoc} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
document.head.insertAdjacentHTML("beforeend","<style>.map{width:100%;height:240px;border:0;border-radius:12px;margin:8px 0}.hero img.fd{display:block;width:210px;height:210px;max-width:100%;object-fit:cover;object-position:center 25%;border-radius:50%;border:4px solid #ffd966;box-shadow:0 0 40px #f5c54255;margin:6px auto 4px}</style>");
const app=initializeApp({apiKey:"AIzaSyBa3qxDUtLgcYd7xYl-hZi7YXMJ7Na_JZo",authDomain:"securite-constellation.firebaseapp.com",projectId:"securite-constellation",storageBucket:"securite-constellation.firebasestorage.app",messagingSenderId:"753396796502",appId:"1:753396796502:web:9c5adcc16f6025faf2fff7"});
const auth=getAuth(app),db=getFirestore(app),root=document.getElementById("app"),$=s=>document.querySelector(s);
let CFG={},user=null,next="find";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const PAYS=["Togo","Bénin","Ghana","Côte d’Ivoire","Sénégal","Mali","Burkina Faso","Niger","Nigeria","Cameroun","Gabon","Congo","RD Congo","Maroc","Algérie","Tunisie","France","Belgique","Suisse","Canada","États-Unis","Royaume-Uni","Allemagne","Espagne","Italie","Autre"];
const TYPES=["Téléphone","Ordinateur portable","Ordinateur fixe","Tablette","Télévision","Appareil photo","Autre appareil électrique"];
const opt=a=>a.map(x=>`<option>${esc(x)}</option>`).join("");
async function hash(s){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}
const say=m=>{const e=$("#m");if(e)e.textContent=m};
(async()=>{try{const s=await getDoc(doc(db,"config","site"));if(s.exists())CFG=s.data()}catch(e){}view("home")})();
onAuthStateChanged(auth,u=>{user=u;if(u){startTrack();if(root.dataset.v==="auth")view(next)}else stopTrack()});
function view(v,x){root.dataset.v=v;({home,auth:authV,secure,find})[v](x);if(user&&localStorage.getItem(TK))root.insertAdjacentHTML("afterbegin",'<p class="s">📍 Suivi de position actif sur cet appareil (visible par vous seul).</p>');window.scrollTo(0,0)}
const TK="sc_suivi";let watchId=null,lastSent=0;
const fmt=t=>t?new Date(t).toLocaleString("fr-FR"):"—";
function stopTrack(){if(watchId!=null&&navigator.geolocation)navigator.geolocation.clearWatch(watchId);watchId=null}
function startTrack(){const id=localStorage.getItem(TK);if(!id||!user||!navigator.geolocation)return;stopTrack();
 updateDoc(doc(db,"devices",id),{vu:new Date().toISOString()}).catch(()=>{});
 watchId=navigator.geolocation.watchPosition(p=>push(id,p),()=>{},{enableHighAccuracy:true,maximumAge:60000,timeout:30000})}
async function push(id,p){const n=Date.now();if(n-lastSent<120000)return;lastSent=n;
 const data={lat:p.coords.latitude,lng:p.coords.longitude,prec:p.coords.accuracy,posDate:new Date().toISOString(),vu:new Date().toISOString()};
 try{await updateDoc(doc(db,"devices",id),data)}catch(e){localStorage.setItem("sc_pend",JSON.stringify({id,data}))}}
window.addEventListener("online",async()=>{try{const x=JSON.parse(localStorage.getItem("sc_pend")||"null");if(x){await updateDoc(doc(db,"devices",x.id),x.data);localStorage.removeItem("sc_pend")}}catch(e){}});
function loc(d){const on=localStorage.getItem(TK)===d.id;
 let h=d.lat!=null?`<div class="msg">📍 Dernière position : ${esc(fmt(d.posDate))} (précision ±${Math.round(d.prec||0)} m)<iframe class="map" loading="lazy" src="https://www.openstreetmap.org/export/embed.html?bbox=${d.lng-.006}%2C${d.lat-.004}%2C${d.lng+.006}%2C${d.lat+.004}&amp;layer=mapnik&amp;marker=${d.lat}%2C${d.lng}"></iframe><a href="https://www.google.com/maps/dir/?api=1&destination=${d.lat},${d.lng}" target="_blank" rel="noopener">🧭 Itinéraire</a> · <button class="lk" data-a="dist" data-id="${d.id}" data-lat="${d.lat}" data-lng="${d.lng}">Distance depuis ma position</button><span id="ds${d.id}"></span></div>`:`<p class="s">Aucune position reçue pour le moment.</p>`;
 return h+`<p class="s">Dernière utilisation : ${esc(fmt(d.vu))}</p><button class="b g" data-a="track" data-id="${d.id}">${on?"📍 Suivi actif sur cet appareil : désactiver":"📍 C’est cet appareil : activer le suivi"}</button>`}
function home(){root.innerHTML=`<div class="hero"><img class="fd" src="${CFG.img1||"fondateur.jpg"}" alt="Créateur du projet"><p class="s">Créateur du projet</p><h1>SÉCURITÉ<br>CONSTELLATION</h1><p>${esc(CFG.slogan||"Protégez vos appareils. Retrouvez-les.")}</p></div>
<button class="b" data-a="secure">🔒 Sécuriser mon appareil</button><button class="b g" data-a="find">🔎 Retrouver mon appareil</button>
<p class="s">${esc(CFG.prix||"7")} € à vie, sans abonnement. Inscription gratuite pendant le lancement.</p>
${user?`<p class="s">Connecté : ${esc(user.email)} · <button class="lk" data-a="out">Se déconnecter</button></p>`:""}
<p class="s"><button class="lk" data-a="creator">Espace créateur</button></p>${matchMedia("(display-mode: standalone)").matches?"":`<button class="b g" id="inst" data-a="inst">📲 Installer l’application</button><p class="s">Si rien ne s’affiche : menu ⋮ de Chrome, puis « Ajouter à l’écran d’accueil ».</p>`}`}
function authV(){root.innerHTML=`<button class="lk" data-a="home">← Accueil</button><h2>Mon compte</h2><div class="msg">Créez votre compte une fois, puis connectez-vous depuis n’importe quel appareil pour retrouver vos informations.</div>
<input id="em" type="email" placeholder="E-mail" autocomplete="username"><input id="pw" type="password" placeholder="Mot de passe (6 caractères minimum)" autocomplete="current-password">
<select id="pa">${opt(PAYS)}</select><button class="b" data-a="signup">Créer mon compte</button><button class="b g" data-a="login">Me connecter</button><p id="m"></p>`}
function secure(){if(!user){next="secure";return view("auth")}
 root.innerHTML=`<button class="lk" data-a="home">← Accueil</button><h2>🔒 Sécuriser mon appareil</h2><select id="ty">${opt(TYPES)}</select><input id="nm" placeholder="Nom de l’appareil (ex. : mon PC du bureau)"><input id="mq" placeholder="Marque et modèle"><input id="sn" placeholder="Numéro de série ou IMEI (ex. : tapez *#06# sur un téléphone)">
<textarea id="sg" rows="2" placeholder="Signes distinctifs (autocollant, rayure, couleur…)"></textarea><input id="cd" placeholder="Code facile à retenir (4 à 12 caractères)"><button class="b" data-a="save">Enregistrer mon appareil</button><p id="m"></p>`}
async function find(){if(!user){next="find";return view("auth")}
 root.innerHTML=`<button class="lk" data-a="home">← Accueil</button><h2>🔎 Mes appareils</h2><div id="l">Chargement…</div><button class="b" data-a="secure">+ Sécuriser un autre appareil</button>
<div class="card"><strong>Si votre appareil est volé ou perdu</strong><ol><li>Touchez « Déclarer volé » sur sa fiche.</li><li>Portez plainte à la police avec le numéro de série ou IMEI.</li><li>Appelez votre opérateur pour bloquer la carte SIM et l’IMEI.</li><li>Changez les mots de passe de vos comptes.</li></ol><p class="s">Position : le suivi marche tant que l’application est ouverte sur l’appareil ; le suivi en arrière-plan viendra avec l’application Android. En cas de danger pour une personne, appelez les secours.</p></div>`;
 try{const r=await getDocs(query(collection(db,"devices"),where("ownerUid","==",user.uid)));const a=r.docs.map(d=>({id:d.id,...d.data()}));
  $("#l").innerHTML=a.length?a.map(d=>`<div class="card"><strong>${esc(d.nom)}</strong> <span class="tag ${d.statut==="volé"?"v":""}">${esc(d.statut)}</span><br>${esc(d.type)} · ${esc(d.marque)}<br><span class="s">Série : ${esc(d.serie||"—")}<br>${esc(d.signes||"")}</span>${loc(d)}
  <button class="b g" data-a="flag" data-id="${d.id}" data-s="${d.statut==="volé"?"protégé":"volé"}">${d.statut==="volé"?"Marquer comme retrouvé":"Déclarer volé ou perdu"}</button>
  <div class="row"><input id="c${d.id}" placeholder="Vérifier mon code"><button class="mic" data-a="chk" data-id="${d.id}" data-h="${d.codeHash}">OK</button></div></div>`).join(""):"<p>Aucun appareil enregistré.</p>"}catch(e){$("#l").textContent="Impossible de charger vos appareils."}}
async function creator(){
 const d=document.createElement("div");d.style.cssText="position:fixed;inset:0;z-index:200;overflow:auto;background:linear-gradient(#0a2466,#050a18 40%);padding:18px 20px 60px;max-width:600px;margin:auto";document.body.appendChild(d);
 d.innerHTML=`<button class="lk" id="x">← Retour</button><h2>Espace créateur</h2><div class="msg">Réservé au propriétaire. Connectez-vous.</div><input id="ce" type="email" placeholder="E-mail"><input id="cp" type="password" placeholder="Mot de passe"><button class="b" id="go">Entrer</button><p id="m"></p>`;
 d.querySelector("#x").onclick=()=>d.remove();
 d.querySelector("#go").onclick=async()=>{say("Connexion…");try{await signInWithEmailAndPassword(auth,d.querySelector("#ce").value.trim(),d.querySelector("#cp").value);panel(d)}catch(e){say("Connexion refusée.")}}}
const F=(id,ph)=>`<div class="row"><input id="${id}" placeholder="${ph}"><button class="mic" data-m="${id}" type="button">🎤</button></div>`;
function panel(d){const c=CFG;
 d.innerHTML=`<button class="lk" id="x">← Retour</button><h2>Espace créateur</h2><h2>Paiements</h2><select id="pay"><option value="gratuit">Paiements : période gratuite</option><option value="actif">Paiements : actifs</option></select>
<h2>Mes moyens d’encaissement</h2>${F("wa","Mon WhatsApp avec indicatif (ex : 228…)")}${F("tm","Numéro T-Money")}${F("fl","Numéro Flooz")}${F("gz","Numéro Gozem Money")}${F("sm","Lien de paiement Semoa (https://…)")}${F("pd","Lien de paiement PayDunya (https://…)")}${F("cp2","Lien de paiement CinetPay (https://…)")}
<h2>Prix et accueil</h2>${F("prix","Prix à vie en € (vide = 7)")}${F("slogan","Slogan de l’accueil (vide = standard)")}<h2>Mon image d’accueil</h2><p class="s">Utilisez une image décorée, pas votre vraie photo.</p><input id="i1" type="file" accept="image/*">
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
  try{if(a==="signup"){const c=await createUserWithEmailAndPassword(auth,em,pw);await setDoc(doc(db,"users",c.user.uid),{pays:$("#pa").value,email:em,date:new Date().toISOString()})}else await signInWithEmailAndPassword(auth,em,pw)}
  catch(err){say(err.code==="auth/email-already-in-use"?"Cet e-mail a déjà un compte : touchez Me connecter.":err.code==="auth/weak-password"?"Mot de passe trop court (6 caractères minimum).":"Impossible : vérifiez l’e-mail et le mot de passe.")}}
 else if(a==="save"){const g=i=>$("#"+i).value.trim();if(!g("nm")||g("cd").length<4)return say("Écrivez le nom de l’appareil et un code de 4 caractères minimum.");
  try{await addDoc(collection(db,"devices"),{ownerUid:user.uid,type:g("ty"),nom:g("nm"),marque:g("mq"),serie:g("sn"),signes:g("sg"),codeHash:await hash(user.uid+g("cd")),statut:"protégé",date:new Date().toISOString()});say("Appareil enregistré. Retenez bien votre code.");$("#nm").value=$("#mq").value=$("#sn").value=$("#sg").value=$("#cd").value=""}catch(err){say("Enregistrement impossible. Les règles de sécurité ne sont peut-être pas encore publiées.")}}
 else if(a==="track"){const id=b.dataset.id;if(localStorage.getItem(TK)===id){localStorage.removeItem(TK);stopTrack()}else{if(!navigator.geolocation)return alert("La position n’est pas disponible sur cet appareil.");localStorage.setItem(TK,id);startTrack();alert("Suivi activé sur cet appareil. Autorisez la localisation si Chrome la demande. Le suivi fonctionne tant que l’application est ouverte.")}find()}
 else if(a==="dist"){navigator.geolocation.getCurrentPosition(p=>{const R=6371,r=Math.PI/180,la=(+b.dataset.lat-p.coords.latitude)*r,lo=(+b.dataset.lng-p.coords.longitude)*r,x=Math.sin(la/2)**2+Math.cos(p.coords.latitude*r)*Math.cos(+b.dataset.lat*r)*Math.sin(lo/2)**2,km=2*R*Math.asin(Math.sqrt(x));$("#ds"+b.dataset.id).textContent=" "+(km<1?Math.round(km*1000)+" m":km.toFixed(1)+" km")},()=>alert("Autorisez la localisation pour calculer la distance."))}
 else if(a==="flag"){await updateDoc(doc(db,"devices",b.dataset.id),{statut:b.dataset.s,dateStatut:new Date().toISOString()});find()}
 else if(a==="chk"){const v=$("#c"+b.dataset.id).value.trim();alert(await hash(user.uid+v)===b.dataset.h?"Code correct ✓":"Code incorrect")}});
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();window.__dip=e;const b=$("#inst");if(b)b.hidden=false});
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
