const C=window.CFG||{},$=i=>document.getElementById(i);
if(!C.url||/YOUR/.test(C.url)){$("app").innerHTML='<div class="card"><h2>Setup needed</h2><p class="mu">Open config.js, paste your Supabase URL and anon key, then reload.</p></div>';throw new Error("config")}
const sb=supabase.createClient(C.url,C.key);
const P=["Fajr","Dhuhr","Asr","Maghrib","Isha"],XPV={jamaat:30,on_time:20,late:10},LBL={jamaat:"With Jamaat",on_time:"On time",late:"Late (Qaza)"};
let T={Fajr:"05:12",Dhuhr:"12:20",Asr:"15:35",Maghrib:"17:48",Isha:"19:10"},HJ=new Intl.DateTimeFormat("en-u-ca-islamic-umalqura",{day:"numeric",month:"long",year:"numeric"}).format(new Date());
let U=null,A=null,CH,TY,TL,TE=0,joined=0,S={tab:"home",pick:null,chat:null,grp:null,mode:"in",theme:localStorage.th||"dark",res:[],typ:null},D={logs:[],fr:[],gr:[],msgs:[]};
const day=(d=new Date())=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"),yday=()=>day(new Date(Date.now()-864e5));
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const lvl=x=>Math.floor(x/150)+1,ttl=l=>l>=20?"Guardian of Salah":l>=10?"Steadfast":l>=5?"Consistent":"Seeker";
const isOn=p=>p&&p.is_online&&Date.now()-new Date(p.last_seen)<12e4;
const seen=p=>{if(!p.show_last_seen)return"Offline";const m=(Date.now()-new Date(p.last_seen))/6e4|0;if(m<60)return`Last seen ${m}m ago`;const d=new Date(p.last_seen),t=d.toLocaleTimeString([],{hour:"numeric",minute:"2-digit"});return day(d)==day()?`Last seen today at ${t}`:day(d)==yday()?"Last seen yesterday":`Last seen ${d.toLocaleDateString()}`};
const ini=n=>String(n||"?").split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase();
const av=(n,o)=>`<div class="av">${esc(ini(n))}${o?'<span class="dot pulse"></span>':""}</div>`;
const dots=a=>`<div class="dots">${a.map(x=>`<i class="${x?"f":""}"></i>`).join("")}</div>`;
const empty=t=>`<div class="card mu" style="text-align:center">${t}</div>`;
const MO=()=>{try{return JSON.parse(localStorage.mt||"{}")}catch(e){return{}}},tm=p=>MO()[p]||T[p];
const mm=s=>{const[h,m]=tm(s).split(":");return h*60+ +m};
const f12=t=>{const[h,m]=t.split(":");return`${h%12||12}:${m} ${h<12?"AM":"PM"}`};
const curP=()=>{const d=new Date(),n=d.getHours()*60+d.getMinutes();return[...P].reverse().find(p=>mm(p)<=n)};
function nextP(){const d=new Date(),n=d.getHours()*60+d.getMinutes();for(const p of P)if(mm(p)>n)return[p,(mm(p)-n)*60-d.getSeconds()];return["Fajr",(1440-n+mm("Fajr"))*60-d.getSeconds()]}
const fmt=s=>`${Math.floor(s/3600)}h ${String(Math.floor(s%3600/60)).padStart(2,"0")}m ${String(s%60).padStart(2,"0")}s`;
function toast(t){const e=document.createElement("div");e.className="pill";e.style.cssText="position:fixed;top:calc(14px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:20;background:var(--bg2);padding:10px 16px";e.textContent=t;document.body.append(e);setTimeout(()=>e.remove(),2400)}
const MT={pakistan:[1,1],india:[1,1],bangladesh:[1,1],afghanistan:[1,1],"saudi arabia":[4],uae:[16],"united arab emirates":[16],qatar:[10],kuwait:[9],turkey:[13],"türkiye":[13],iran:[7],egypt:[5],malaysia:[17],singapore:[11],indonesia:[20],morocco:[21],algeria:[19],tunisia:[18],jordan:[23],france:[12],russia:[14],usa:[2],"united states":[2],canada:[2],"united kingdom":[15],uk:[15]};
const asrS=()=>String(localStorage.asr??((MT[(U.country||"").trim().toLowerCase()]||[])[1]||0));
async function times(){const c=(U.country||"").trim().toLowerCase(),m=(MT[c]||[3])[0],sc=asrS(),L=JSON.parse(localStorage.loc||"null"),k="tm"+day()+(L?L.a+","+L.o:U.city+c)+m+sc;
try{const x=JSON.parse(localStorage[k]);T=x.T;HJ=x.H;TE=0;return}catch(e){}
try{const u=L?`https://api.aladhan.com/v1/timings/${new Date().toLocaleDateString("en-GB").replace(/\//g,"-")}?latitude=${L.a}&longitude=${L.o}&method=${m}&school=${sc}`:`https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(U.city)}&country=${encodeURIComponent(U.country||"")}&method=${m}&school=${sc}`;
const r=await(await fetch(u)).json(),t=r.data.timings,h=r.data.date.hijri;P.forEach(p=>T[p]=t[p].slice(0,5));HJ=`${h.day} ${h.month.en} ${h.year}`;TE=0;localStorage[k]=JSON.stringify({T,H:HJ})}catch(e){TE=1}}
async function gps(){if(!navigator.geolocation)return toast("Location not supported");toast("Finding your location...");navigator.geolocation.getCurrentPosition(async p=>{localStorage.loc=JSON.stringify({a:+p.coords.latitude.toFixed(4),o:+p.coords.longitude.toFixed(4)});await times();R();toast(TE?"Could not load times":"Prayer times updated")},()=>toast("Location permission denied"),{timeout:15000})}
function saveM(){const O={};P.forEach(p=>{const v=$("mt_"+p).value;if(v&&v!=T[p])O[p]=v});localStorage.mt=JSON.stringify(O);R();toast("Masjid times saved")}
const resetM=()=>{localStorage.removeItem("mt");R();toast("Using calculated times")};
async function saveP(){const n=$("pn").value.trim(),u=$("pu").value.trim().replace("@","").toLowerCase();if(!n)return toast("Please enter your name");if(!/^[a-z0-9._]{3,20}$/.test(u))return toast("Username: 3-20 letters, numbers, . or _");const{error}=await sb.from("profiles").update({full_name:n,username:u}).eq("id",A.user.id);if(error)return toast(/duplicate|unique/i.test(error.message)?"Username already taken":"Could not save: "+error.message);U.full_name=n;U.username=u;R();toast("Profile updated")}
const setAsr=async v=>{localStorage.asr=v;await times();R()};
async function saveC(){const c=$("pc").value.trim(),y=$("py").value.trim();if(!c)return;await sb.from("profiles").update({city:c,country:y}).eq("id",A.user.id);U.city=c;U.country=y;localStorage.removeItem("loc");await times();R();toast(TE?"City not found. Try Use my exact location":"City saved")}
const ping=o=>A&&sb.from("profiles").update({is_online:o,last_seen:new Date().toISOString()}).eq("id",A.user.id).then(()=>{});
async function load(){
const id=A.user.id,d=day();
const{data:p}=await sb.from("profiles").select("*").eq("id",id).maybeSingle();
if(!p){U=null;R();return}
U=p;
if(U.last_completed_date&&U.last_completed_date<yday()&&U.personal_streak){U.personal_streak=0;await sb.from("profiles").update({personal_streak:0}).eq("id",id)}
const[l,f,g]=await Promise.all([sb.from("prayer_logs").select("*").eq("user_id",id).eq("prayer_date",d),sb.from("friendships").select("*").or(`requester_id.eq.${id},addressee_id.eq.${id}`),sb.from("group_members").select("groups(*)").eq("user_id",id)]);
D.logs=l.data||[];
const fr=f.data||[],oid=fr.map(x=>x.requester_id==id?x.addressee_id:x.requester_id),gs=(g.data||[]).map(x=>x.groups).filter(Boolean);
const[pp,gm]=await Promise.all([oid.length?sb.from("profiles").select("*").in("id",oid):{data:[]},gs.length?sb.from("group_members").select("group_id,user_id,profiles(*)").in("group_id",gs.map(x=>x.id)):{data:[]}]);
const ids=[...new Set([...oid,...(gm.data||[]).map(x=>x.user_id)])];
const lg=ids.length?await sb.from("prayer_logs").select("user_id,prayer_name").eq("prayer_date",d).in("user_id",ids):{data:[]};
const cnt={};(lg.data||[]).forEach(x=>(cnt[x.user_id]=cnt[x.user_id]||{})[x.prayer_name]=1);
const pm=Object.fromEntries((pp.data||[]).map(x=>[x.id,x]));
D.fr=fr.map(x=>{const o=x.requester_id==id?x.addressee_id:x.requester_id;return{...x,o:pm[o],dn:cnt[o]||{},inc:x.addressee_id==id}}).filter(x=>x.o);
D.gr=gs.map(x=>({...x,M:(gm.data||[]).filter(m=>m.group_id==x.id&&m.profiles).map(m=>({p:m.profiles,dn:cnt[m.user_id]||{}}))}));
for(const x of D.fr)if(x.status=="accepted"){
if(x.shared_streak&&x.shared_last&&x.shared_last<yday()){x.shared_streak=0;await sb.from("friendships").update({shared_streak:0}).eq("id",x.id)}
if(D.logs.length==5&&Object.keys(x.dn).length==5&&x.shared_last!=d){x.shared_streak=(x.shared_last==yday()?x.shared_streak:0)+1;x.shared_last=d;await sb.from("friendships").update({shared_streak:x.shared_streak,shared_last:d}).eq("id",x.id)}}
const m=await sb.from("messages").select("*").order("created_at",{ascending:false}).limit(300);
D.msgs=(m.data||[]).reverse();
await times();ping(true);sub();R();if(pushIsOn())pushOn(1);
const j=new URLSearchParams(location.search).get("join");
if(j&&!joined){joined=1;history.replaceState(0,"",location.pathname);const{error}=await sb.rpc("join_group",{code:j});toast(error?"Invalid invite link":"Joined group");load()}}
function addM(m){if(!D.msgs.some(x=>x.id==m.id))D.msgs.push(m)}
const inChat=m=>{const c=S.chat,me=A.user.id;return c.g?m.group_id==c.id:!m.group_id&&((m.sender_id==c.id&&m.receiver_id==me)||(m.sender_id==me&&m.receiver_id==c.id))};
function sub(){if(CH)return;CH=sb.channel("app")
.on("postgres_changes",{event:"INSERT",schema:"public",table:"messages"},e=>{addM(e.new);if(S.chat&&inChat(e.new)&&e.new.sender_id!=A.user.id)read();if(U)R()})
.on("postgres_changes",{event:"UPDATE",schema:"public",table:"messages"},e=>{const i=D.msgs.findIndex(x=>x.id==e.new.id);if(i>=0){D.msgs[i]=e.new;if(S.chat)R()}})
.on("broadcast",{event:"typing"},e=>{if(e.payload.to==A.user.id){S.typ=e.payload.from;clearTimeout(TY);TY=setTimeout(()=>{S.typ=null;S.chat&&R()},3000);S.chat&&R()}})
.subscribe()}
function read(){const c=S.chat;if(!c||c.g)return;const u=D.msgs.filter(m=>m.sender_id==c.id&&m.receiver_id==A.user.id&&!m.is_read);if(!u.length)return;u.forEach(m=>m.is_read=true);sb.from("messages").update({is_read:true}).eq("sender_id",c.id).eq("receiver_id",A.user.id).eq("is_read",false).then(()=>{})}
function tp(){if(Date.now()-TL<2e3)return;TL=Date.now();const c=S.chat;if(c&&!c.g&&CH)CH.send({type:"broadcast",event:"typing",payload:{from:A.user.id,to:c.id}})}
async function post(r,t){const{data}=await sb.from("messages").insert({sender_id:A.user.id,content:t,...r}).select().single();if(data){addM(data);R()}return data}
function send(t){t=t.trim();if(!t)return;const i=$("ci");if(i)i.value="";const c=S.chat;post(c.g?{group_id:c.id}:{receiver_id:c.id},t)}
async function log(p,s){S.pick=null;const xp=XPV[s],d=day();
const{error}=await sb.from("prayer_logs").insert({user_id:A.user.id,prayer_date:d,prayer_name:p,status:s,xp_earned:xp});
if(error){toast(error.code=="23505"?"Already logged":"Could not save: "+error.message);return}
const a=lvl(U.xp);U.xp+=xp;D.logs.push({prayer_name:p,status:s});
const v={xp:U.xp,level:lvl(U.xp)};
if(D.logs.length==5&&U.last_completed_date!=d){U.personal_streak=(U.last_completed_date==yday()?U.personal_streak:0)+1;U.last_completed_date=d;v.personal_streak=U.personal_streak;v.last_completed_date=d}
await sb.from("profiles").update(v).eq("id",A.user.id);R();
if(lvl(U.xp)>a)$("md").innerHTML=`<div class="modal" onclick="this.remove()"><div class="card"><div class="big">🌙</div><h2 class="gold">Level ${lvl(U.xp)}</h2><h3>${ttl(lvl(U.xp))}</h3><p class="mu">Mashallah! Your consistency is bearing fruit.</p><button class="btn">Continue</button></div></div>`;
load()}
async function find(q){q=q.trim().replace("@","");if(!q)return;const{data}=await sb.from("profiles").select("id,username,full_name").ilike("username",q+"%").neq("id",A.user.id).limit(5);S.res=data||[];if(!S.res.length)toast("No users found");R()}
async function add(id){const{error}=await sb.from("friendships").insert({requester_id:A.user.id,addressee_id:id});toast(error?"Request already exists":"Request sent");S.res=[];load()}
async function accept(id){await sb.from("friendships").update({status:"accepted"}).eq("id",id);load()}
async function nudge(id){const x=D.fr.find(f=>f.o.id==id),c=curP();if(!c)return toast("Fajr hasn't started yet");if(x.dn[c])return toast(`${x.o.full_name.split(" ")[0]} already prayed ${c} 🤲`);await post({receiver_id:id},`🤲 Gentle reminder: it's time for ${c}. Don't miss it!`);toast("Reminder sent")}
async function remG(id){const c=curP();if(!c)return toast("Fajr hasn't started yet");await post({group_id:id},`🤲 Gentle reminder to the circle: ${c} time. Let's pray together!`);toast("Group reminded")}
function share(text,url){const l=url||location.origin+location.pathname;navigator.share?navigator.share({title:"SalahStreak",text,url:l}).catch(()=>{}):(navigator.clipboard&&navigator.clipboard.writeText(text+" "+l),toast("Link copied"))}
const inv=()=>share("Join me on SalahStreak and let's keep our prayer streak going 🌙");
async function mkG(){const n=$("gn").value.trim();if(!n)return;const{data,error}=await sb.from("groups").insert({name:n,created_by:A.user.id}).select().single();if(error)return toast(error.message);await sb.from("group_members").insert({group_id:data.id,user_id:A.user.id,role:"owner"});load()}
async function joinG(){const{error}=await sb.rpc("join_group",{code:$("gc").value.trim()});error?toast("Invalid code"):load()}
async function seenT(){U.show_last_seen=!U.show_last_seen;await sb.from("profiles").update({show_last_seen:U.show_last_seen}).eq("id",A.user.id);R()}
async function mk(){const g=i=>$(i).value.trim(),u=g("ou").replace("@","").toLowerCase();if(!u||!g("on")||!g("oc"))return toast("Please fill name, username and city");if(!/^[a-z0-9._]{3,20}$/.test(u))return toast("Username: 3-20 letters, numbers, . or _");const{error}=await sb.from("profiles").insert({id:A.user.id,username:u,full_name:g("on"),city:g("oc"),country:g("oy"),timezone:Intl.DateTimeFormat().resolvedOptions().timeZone});if(error)return toast(/duplicate|unique/i.test(error.message)?"Username already taken":error.message);load()}
async function auth(){const e=$("em").value.trim(),p=$("pw").value,{error,data}=await(S.mode=="in"?sb.auth.signInWithPassword({email:e,password:p}):sb.auth.signUp({email:e,password:p}));if(error)return toast(error.message);if(S.mode=="up"&&!data.session)toast("Check your email to confirm your account")}
const google=()=>sb.auth.signInWithOAuth({provider:"google",options:{redirectTo:location.origin}});
const VAPID="BHtYcLob4GTnXgBBoIJY87Xn17wJZsBFt7gketUmyQpVIF_Gr5n3M0t5qQO2H-lxXNBApCwISf2cv9T1r4e7gaM";
const u8=b=>{b=b.replace(/-/g,"+").replace(/_/g,"/");return Uint8Array.from(atob(b+"=".repeat((4-b.length%4)%4)),c=>c.charCodeAt(0))};
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent),standalone=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone,canPush=()=>"serviceWorker"in navigator&&"PushManager"in window&&"Notification"in window;
const pushIsOn=()=>canPush()&&Notification.permission=="granted"&&localStorage.pushOn=="1";
async function pushOn(silent){try{if(!silent){const p=await Notification.requestPermission();if(p!="granted"){toast("Notifications are blocked in your phone settings");return R()}}const reg=await navigator.serviceWorker.ready;let s=await reg.pushManager.getSubscription();if(!s)s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(VAPID)});const j=s.toJSON(),{error}=await sb.rpc("save_push",{e:j.endpoint,p:j.keys.p256dh,a:j.keys.auth});if(error)throw error;localStorage.pushOn="1";if(!silent)toast("Notifications are on");R()}catch(e){if(!silent)toast("Could not turn on: "+(e.message||e))}}
async function unsub(full){try{const reg=await navigator.serviceWorker.ready,s=await reg.pushManager.getSubscription();if(s){await sb.rpc("drop_push",{e:s.endpoint});if(full)await s.unsubscribe()}}catch(e){}}
async function pushOff(){await unsub(1);localStorage.pushOn="0";R();toast("Notifications are off")}
const pushCard=()=>{if(localStorage.pushHide)return"";if(canPush()&&Notification.permission=="default")return`<div class="card"><h3>🔔 Turn on notifications</h3><div class="mu" style="margin:6px 0 12px">Get messages, friend requests and reminders even when the app is closed.</div><div class="row"><button class="btn g1" onclick="pushOn()">Turn on</button><button class="btn o g1" onclick="localStorage.pushHide=1;R()">Later</button></div></div>`;if(isIOS&&!standalone())return`<div class="card"><h3>🔔 Get notifications on iPhone</h3><div class="mu" style="margin:6px 0 12px">In Safari tap Share, then Add to Home Screen. Open the app from the Home Screen icon to turn on notifications.</div><button class="btn o" style="width:100%" onclick="localStorage.pushHide=1;R()">Got it</button></div>`;return""};
const go=k=>{S.tab=k;S.chat=null;S.grp=null;S.sub=null;S.res=[];R()};
const openC=(id,g)=>{S.tab="chat";S.chat={id,g:!!g};read();R()};
function authV(){return`<div style="min-height:85vh;display:grid;align-content:center;gap:12px;text-align:center"><div style="font-size:52px">🌙</div><h1>SalahStreak</h1><p class="mu">Build your prayer habit, together.</p><input id="em" type="email" placeholder="Email"><input id="pw" type="password" placeholder="Password (6+ characters)"><button class="btn" onclick="auth()">${S.mode=="in"?"Sign in":"Create account"}</button><div class="mu" style="cursor:pointer" onclick="S.mode=S.mode=='in'?'up':'in';R()">${S.mode=="in"?"New here? Create an account":"Have an account? Sign in"}</div></div>`}
function onb(){const z=(Intl.DateTimeFormat().resolvedOptions().timeZone.split("/")[1]||"").replace(/_/g," ");return`<div style="min-height:85vh;display:grid;align-content:center;gap:12px"><h1>Set up your profile</h1><p class="mu">A few details so we can show your prayer times.</p><input id="on" placeholder="Full name"><input id="ou" placeholder="@username"><input id="oc" placeholder="City (e.g. Karachi)" value="${esc(z)}"><input id="oy" placeholder="Country (e.g. Pakistan)"><button class="btn" onclick="mk()">Continue</button></div>`}
function home(){const L=D.logs.length,lv=lvl(U.xp),[np]=nextP(),M=Object.fromEntries(D.logs.map(x=>[x.prayer_name,x.status]));
return`${pushCard()}${TE?`<div class="card mu">⚠️ Prayer times for your city could not load, so sample times are shown. Open Profile and tap Use my exact location.</div>`:""}
<svg class="crescent" viewBox="0 0 48 48"><path d="M30 6a18 18 0 1 0 0 36 14 14 0 1 1 0-36z" fill="#D4AF37"/><circle cx="36" cy="13" r="1.6" fill="#f6e19a"/></svg>
<h1 class="brand">Salah Streak</h1>
<div class="mu" style="text-align:center">Assalamu Alaikum, ${esc(U.full_name.split(" ")[0])} · ${esc(HJ)}</div>
<div class="hero"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="rgba(212,175,55,.18)" stroke-width="3"/><circle cx="50" cy="50" r="44" fill="none" stroke="#E7C65A" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="276.5" stroke-dashoffset="${276.5-276.5*L/5}" transform="rotate(-90 50 50)"/></svg><div><div class="hl">CURRENT STREAK</div><div class="hn">${U.personal_streak}</div><div class="b gold">${U.personal_streak==1?"DAY":"DAYS"} 🔥</div><div class="mu" style="margin-top:6px">${L}/5 prayed today</div></div></div>
<div class="card row sp" style="padding:14px 18px"><div><div class="mu">Next prayer</div><h3>${np} · ${f12(tm(np))}</h3></div><div class="gold b" id="cd" style="font-size:20px"></div></div>
<div class="g2">${P.map(p=>{const s=M[p];return`<button class="tile${p==np&&!s?" nx":""}" ${s?"":`onclick="S.pick='${p}';R()"`}><h3>${p}</h3><div class="tt">${f12(tm(p))}</div>${s?`<div class="st">✓ ${LBL[s]}</div>`:`<div class="lg">Tap to log</div>`}</button>`}).join("")}</div>
<div class="card" style="margin-top:16px"><div class="row sp"><div><div class="mu">Level ${lv}</div><h3 class="gold">${ttl(lv)}</h3></div><div class="b">${U.xp} XP</div></div><div class="bar" style="margin-top:12px"><i style="width:${U.xp%150/150*100}%"></i></div><div class="mu" style="margin-top:6px">${150-U.xp%150} XP to Level ${lv+1}</div></div>`}
function friends(){const ac=D.fr.filter(x=>x.status=="accepted"),inc=D.fr.filter(x=>x.status=="pending"&&x.inc),out=D.fr.filter(x=>x.status=="pending"&&!x.inc);
return`<h1>Friends</h1><div class="mu" style="margin:4px 0 12px">Pray every day together to grow your shared streak 🔥</div>
<div class="card"><input id="q" placeholder="Find a friend by @username" onkeydown="if(event.key==='Enter')find(this.value)"><button class="btn o" style="margin-top:10px;width:100%" onclick="inv()">🔗 Invite a friend by link</button></div>
${S.res.map(r=>`<div class="card row"><div class="g1"><h3>${esc(r.full_name)}</h3><div class="mu">@${esc(r.username)}</div></div><button class="btn" onclick="add('${r.id}')">Add</button></div>`).join("")}
${inc.length?'<h3 style="margin:18px 4px 4px">Requests</h3>':""}
${inc.map(x=>`<div class="card row">${av(x.o.full_name)}<div class="g1"><h3>${esc(x.o.full_name)}</h3><div class="mu">wants to be your friend</div></div><button class="btn" onclick="accept('${x.id}')">Accept</button></div>`).join("")}
${ac.length?'<h3 style="margin:18px 4px 4px">Your friends</h3>':""}
${ac.map(x=>{const o=x.o,n=Object.keys(x.dn).length;return`<div class="card"><div class="row" onclick="openC('${o.id}',0)" style="cursor:pointer">${av(o.full_name,isOn(o))}<div class="g1"><h3 style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(o.full_name)}</h3><div class="mu">@${esc(o.username)}</div><div class="mu" style="color:${isOn(o)?"var(--em)":"var(--mu)"}">${isOn(o)?"● Online":seen(o)}</div></div></div><div class="row sp" style="margin-top:14px;padding-top:14px;border-top:1px solid var(--bd)"><div><div class="b">🔥 ${x.shared_streak} day streak together</div><div class="mu">${n}/5 prayed today</div></div><div class="row"><button class="btn o" onclick="nudge('${o.id}')">🔔 Remind</button><button class="btn" onclick="openC('${o.id}',0)">Chat</button></div></div></div>`}).join("")||(out.length||inc.length?"":empty("Invite a friend to start your first shared streak"))}
${out.length?`<div class="mu" style="margin:8px 4px">${out.length} request(s) sent</div>`:""}`}
function groups(){const g=S.grp&&D.gr.find(x=>x.id==S.grp);
if(g){const c=curP(),n=c?g.M.filter(m=>m.dn[c]).length:0;
return`<button class="btn o" onclick="S.grp=null;R()">‹ Back</button><h1 style="margin-top:12px">${esc(g.name)}</h1><div class="mu">${g.M.filter(m=>isOn(m.p)).length} online · ${g.M.length} members</div>
<div class="card"><div class="row sp"><h3>${c||"Today"}</h3><span class="mu">${n} of ${g.M.length} members prayed</span></div><div class="bar" style="margin-top:10px"><i style="width:${n/g.M.length*100}%"></i></div></div>
<div class="row"><button class="btn o g1" onclick="share('Join my prayer circle on SalahStreak 🌙 Code: ${g.invite_code}',location.origin+location.pathname+'?join=${g.invite_code}')">📋 ${g.invite_code}</button><button class="btn g1" onclick="remG('${g.id}')">Remind Group</button></div>
${g.M.map(m=>`<div class="card row" style="margin:8px 0">${av(m.p.full_name,isOn(m.p))}<div class="g1"><h3>${esc(m.p.full_name)}</h3>${dots(P.map(p=>m.dn[p]))}</div><div class="pill">Lv ${m.p.level}</div><div class="pill">🔥 ${m.p.personal_streak}</div></div>`).join("")}<button class="btn o" style="width:100%" onclick="openC('${g.id}',1)">Open group chat</button>`}
return`<h1>Groups</h1>${D.gr.map(g=>`<div class="card" onclick="S.grp='${g.id}';R()" style="cursor:pointer"><div class="row sp"><h3>${esc(g.name)}</h3><span class="pill">${g.is_public?"Public":"Private"}</span></div><div class="mu">${g.M.length} members · ${g.M.filter(m=>isOn(m.p)).length} online</div></div>`).join("")||empty("Create a circle or join one with a code")}
<div class="card"><input id="gn" placeholder="New group name"><button class="btn" style="margin-top:10px;width:100%" onclick="mkG()">Create group</button></div>
<div class="card"><input id="gc" placeholder="Invite code"><button class="btn o" style="margin-top:10px;width:100%" onclick="joinG()">Join group</button></div>`}
function chats(){const me=A.user.id,cs=[...D.fr.filter(x=>x.status=="accepted").map(x=>({id:x.o.id,g:0,n:x.o.full_name,o:isOn(x.o)})),...D.gr.map(x=>({id:x.id,g:1,n:x.name,o:0}))];
return`<h1>Chat</h1>`+(cs.length?cs.map(c=>{const ms=D.msgs.filter(m=>c.g?m.group_id==c.id:!m.group_id&&(m.sender_id==c.id||m.receiver_id==c.id)),l=ms[ms.length-1],un=ms.some(m=>m.receiver_id==me&&!m.is_read);return`<div class="card row" onclick="openC('${c.id}',${c.g})" style="cursor:pointer">${av(c.n,c.o)}<div class="g1"><h3>${esc(c.n)}</h3><div class="${un?"b":"mu"}" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${l?esc(l.content):"Say Assalamu Alaikum"}</div></div></div>`}).join(""):empty("Add a friend or join a group to start chatting"))}
function room(){const c=S.chat,me=A.user.id,mem={};let h;
if(c.g){const g=D.gr.find(x=>x.id==c.id);g.M.forEach(m=>mem[m.p.id]=m.p.full_name.split(" ")[0]);h={n:g.name,s:`${g.M.filter(m=>isOn(m.p)).length} online`,o:0}}
else{const x=D.fr.find(f=>f.o.id==c.id),o=x.o;h={n:o.full_name,s:`@${esc(o.username)} · ${isOn(o)?'<span style="color:var(--em)">● Online</span>':seen(o)}`,o:isOn(o),st:x.shared_streak}}
let last="";
const body=D.msgs.filter(inChat).map(m=>{const mine=m.sender_id==me,t=new Date(m.created_at),d=day(t),dd=d==day()?"Today":d==yday()?"Yesterday":t.toLocaleDateString();let o="";if(d!=last){o=`<div class="dv">${dd}</div>`;last=d}
return o+`<div class="m ${mine?"me":"th"}">${c.g&&!mine?`<div class="mu b" style="font-size:11px">${esc(mem[m.sender_id]||"")}</div>`:""}${esc(m.content)}<small>${t.toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})}${mine?` <span class="${m.is_read?"tk":""}">${c.g?"✓":"✓✓"}</span>`:""}</small></div>`}).join("");
return`<div class="card row" style="position:sticky;top:6px;z-index:3"><button class="btn o" onclick="S.chat=null;R()">‹</button>${av(h.n,h.o)}<div class="g1"><h3>${esc(h.n)}</h3><div class="mu">${S.typ==c.id?"typing…":h.s}</div></div>${h.st!=null?`<div class="pill">🔥 ${h.st}</div>`:""}</div>
<div class="msgs" id="msgs">${body}</div>
<div class="chips">${["Assalamu Alaikum 🌙","Heading to Masjid 🕌","Prayed Alhamdulillah ✅","Don't miss Asr!"].map(q=>`<button class="btn o" onclick="send(this.textContent)">${q}</button>`).join("")}</div>
<div class="row"><input id="ci" placeholder="Message" oninput="tp()" onkeydown="if(event.key==='Enter')send($('ci').value)"><button class="btn" onclick="send($('ci').value)">Send</button></div>`}
function prof(){const l=lvl(U.xp),L=localStorage.loc?" · exact location":"";
const back=t=>`<button class="btn o" onclick="S.sub=null;R()">‹ Back</button><h1 style="margin:14px 0 4px">${t}</h1>`,lb=t=>`<div class="mu" style="margin:12px 0 6px">${t}</div>`;
const row=(k,t,d)=>`<div class="card row sp" onclick="S.sub='${k}';R()" style="cursor:pointer;padding:16px 18px;margin:10px 0"><div><h3>${t}</h3><div class="mu">${d}</div></div><span class="gold" style="font-size:24px">›</span></div>`;
if(S.sub=="edit")return back("Edit profile")+`<div class="card">${lb("Full name")}<input id="pn" placeholder="Full name" value="${esc(U.full_name)}">${lb("Username (friends find you with this)")}<div class="row"><span class="mu">@</span><input id="pu" placeholder="username" value="${esc(U.username)}" autocapitalize="none" autocorrect="off"></div><button class="btn" style="margin-top:16px;width:100%" onclick="saveP()">Save</button></div>`;
if(S.sub=="masjid")return back("Masjid times")+`<div class="mu">Enter the time your local masjid prays each salah. Anything you leave unchanged uses the calculated time.</div><div class="card">${P.map(p=>`<div class="row sp" style="margin:10px 0"><span class="b">${p}</span><input id="mt_${p}" type="time" value="${tm(p)}" style="width:150px"></div>`).join("")}<div class="row" style="margin-top:16px"><button class="btn g1" onclick="saveM()">Save</button><button class="btn o g1" onclick="resetM()">Reset</button></div></div>`;
if(S.sub=="loc")return back("Location & calculation")+`<div class="card"><h3>Your city</h3><div class="mu">Used to calculate prayer times.</div>${lb("City")}<input id="pc" placeholder="City" value="${esc(U.city)}">${lb("Country")}<input id="py" placeholder="Country" value="${esc(U.country||"")}"><button class="btn" style="margin-top:14px;width:100%" onclick="saveC()">Save city</button></div><div class="card"><h3>Exact location</h3><div class="mu">Most accurate for your area${L}.</div><button class="btn o" style="margin-top:12px;width:100%" onclick="gps()">📍 Use my exact location</button></div><div class="card"><h3>Asr calculation</h3><div class="mu">Hanafi is common in Pakistan, India and Bangladesh.</div><div class="row" style="margin-top:12px"><button class="btn g1 ${asrS()=="1"?"":"o"}" onclick="setAsr(1)">Hanafi</button><button class="btn g1 ${asrS()=="0"?"":"o"}" onclick="setAsr(0)">Standard</button></div></div>`;
if(S.sub=="look")return back("Appearance")+`<div class="card"><div class="row"><button class="btn g1 ${S.theme=="dark"?"":"o"}" onclick="S.theme='dark';localStorage.th='dark';R()">Dark</button><button class="btn g1 ${S.theme=="light"?"":"o"}" onclick="S.theme='light';localStorage.th='light';R()">Light</button></div></div>`;
if(S.sub=="notif"){const on=pushIsOn(),den=canPush()&&Notification.permission=="denied",msg=!canPush()?(isIOS&&!standalone()?"On iPhone, notifications work only after you add SalahStreak to your Home Screen. In Safari tap Share, then Add to Home Screen. Open the app from its icon and come back here.":"This browser does not support notifications. Try Chrome on Android or Safari on iPhone."):den?"Notifications are blocked. Allow them for SalahStreak in your phone settings.":on?"You will get new messages, friend requests and reminders, even when the app is closed.":"Get messages, friend requests and prayer reminders from your friends, even when the app is closed.";return back("Notifications")+`<div class="card"><h3>${on?"Notifications are on":"Get notified"}</h3><div class="mu" style="margin:6px 0 14px">${msg}</div>${!canPush()||den?"":on?'<button class="btn o" style="width:100%" onclick="pushOff()">Turn off</button>':'<button class="btn" style="width:100%" onclick="pushOn()">Turn on notifications</button>'}</div>`}
if(S.sub=="priv")return back("Privacy")+`<div class="card"><div class="row sp"><div><h3>Show last seen</h3><div class="mu">Friends can see when you were last online</div></div><div class="sw ${U.show_last_seen?"on":""}" onclick="seenT()"></div></div></div>`;
return`<h1>Profile</h1><div class="card"><div class="row">${av(U.full_name,1)}<div class="g1"><h2>${esc(U.full_name)}</h2><div class="mu">@${esc(U.username)}</div></div></div><div class="row sp" style="margin-top:16px;text-align:center"><div class="g1"><div class="b gold" style="font-size:22px">${l}</div><div class="mu">Level</div></div><div class="g1"><div class="b gold" style="font-size:22px">${U.xp}</div><div class="mu">XP</div></div><div class="g1"><div class="b gold" style="font-size:22px">${U.personal_streak}</div><div class="mu">Streak</div></div></div><div class="mu" style="margin-top:12px;text-align:center">${ttl(l)}</div></div>
${row("edit","Edit profile","Name and @"+esc(U.username))}${row("masjid","Masjid times","Set your local masjid's prayer times")}${row("loc","Location & calculation",esc(U.city)+L)}${row("look","Appearance",S.theme=="light"?"Light":"Dark")}${row("notif","Notifications",pushIsOn()?"On":"Off")}${row("priv","Privacy","Last seen: "+(U.show_last_seen?"visible":"hidden"))}
<button class="btn o" style="width:100%;margin-top:14px" onclick="unsub().then(()=>{ping(false);sb.auth.signOut()})">Sign out</button>`}
const ic=d=>`<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const sheet=()=>`<div class="sheet" onclick="if(event.target===this){S.pick=null;R()}"><div><h2>Log ${S.pick}</h2><div class="mu">How did you pray?</div>${Object.keys(XPV).map(k=>`<button class="btn${k=="jamaat"?"":" o"}" onclick="log('${S.pick}','${k}')">${LBL[k]} · +${XPV[k]} XP</button>`).join("")}<button class="btn o" onclick="S.pick=null;R()">Cancel</button></div></div>`;
const dock=()=>{const un=D.msgs.some(m=>m.receiver_id==A.user.id&&!m.is_read);return`<nav class="dock">${[["home",ic('<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),"Home"],["friends",ic('<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M19 8v6M16 11h6"/>'),"Friends"],["groups",ic('<circle cx="9" cy="8" r="3.5"/><circle cx="17" cy="9" r="2.5"/><path d="M2 20a7 7 0 0 1 14 0M16 14a5 5 0 0 1 6 5"/>'),"Groups"],["chat",ic('<path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-5.4A8 8 0 1 1 21 12z"/>'),"Chat"],["profile",ic('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),"Profile"]].map(([k,i,l])=>`<button class="${S.tab==k?"on":""}" onclick="go('${k}')"><span>${i}</span>${l}${k=="chat"&&un?" •":""}</button>`).join("")}</nav>`};
function R(){document.documentElement.dataset.theme=S.theme;const ks=["ci","q","gn","gc","pc","py","pn","pu",...P.map(p=>"mt_"+p)],sv={};ks.forEach(k=>{const e=$(k);if(e)sv[k]=[e.value,document.activeElement==e]});
const h=!A?authV():!U?onb():{home,friends,groups,chat:()=>S.chat?room():chats(),profile:prof}[S.tab]()+dock();
$("app").innerHTML=h+(A&&U&&S.pick?sheet():"");
ks.forEach(k=>{const e=$(k);if(e&&sv[k]){e.value=sv[k][0];sv[k][1]&&e.focus()}});
const m=$("msgs");if(m){m.scrollTop=1e9;scrollTo(0,document.body.scrollHeight)}}
sb.auth.onAuthStateChange((e,s)=>{if(e=="TOKEN_REFRESHED")return;A=s;if(s)setTimeout(load,0);else{U=null;D={logs:[],fr:[],gr:[],msgs:[]};R()}});
setInterval(()=>{const c=$("cd");if(c)c.textContent=fmt(nextP()[1])},1000);
setInterval(()=>{ping(!document.hidden);if(U&&!S.chat&&document.activeElement.tagName!="INPUT")load()},9e4);
document.addEventListener("visibilitychange",()=>ping(!document.hidden));
addEventListener("pagehide",()=>ping(false));
if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
