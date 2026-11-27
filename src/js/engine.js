/* ===== merge data ===== */
const $=id=>document.getElementById(id);
const LESSON_SET=QUIZ.pop(),LESSON_WN=WHYNOT.pop();
const stripPre=r=>r.replace(/^[^:]+:\s*/,"");
function attach(set,wn){["e","m","h"].forEach(l=>set[l].forEach((q,k)=>{q[4]=((wn&&wn[l]&&wn[l][k])||[]).map(stripPre);}));}
QUIZ.forEach((s,i)=>attach(s,WHYNOT[i]));attach(LESSON_SET,LESSON_WN);
EXTRA.forEach((x,i)=>["e","m","h"].forEach(l=>QUIZ[i][l].push(...x[l])));
WEEKS.push(...WEEKS2);QUIZ.push(...QUIZ2);
/* nowa kolejność: nowy numer → dawny indeks */
const PERM=[0,1,7,2,9,3,4,6,8,5,10,11];
[WEEKS,QUIZ,ORDER].forEach(a=>{const c=PERM.map(i=>a[i]);a.splice(0,a.length,...c);});
const NW=WEEKS.length,PASS=80;
const LV=[...LVL,["o","Układanie"]];
const LVN={e:"Łatwe",m:"Średnie",h:"Trudne",o:"Układanie"};
const SETS=QUIZ.map((q,i)=>({id:String(i),name:"Tydzień "+(i+1),q,o:ORDER[i]||[]}));
SETS.push({id:"L",name:"Z lekcji",q:LESSON_SET,o:ORDER_L});
const ALL=new Map();
function mkItem(set,lvl,q,pre){
  if(Array.isArray(q))return {id:pre+q[0]+"|"+q[1][0],set,lvl,type:"c",q};
  if(q.k==="c")return {id:pre+q.s+"|"+q.o[0],set,lvl,type:"c",q:[q.s,q.o,q.why,q.pl,q.wn||[]]};
  return {id:pre+q.k+"|"+(q.s||q.from||q.pl),set,lvl,type:q.k,q};
}
SETS.forEach(s=>{
  s.items={};
  ["e","m","h"].forEach(l=>{const add=((typeof POOL_ADD!=="undefined"&&POOL_ADD[s.id])||{})[l]||[];
    s.items[l]=[...s.q[l],...add].map(q=>{const it=mkItem(s,l,q,s.id+"|"+l+"|");ALL.set(it.id,it);return it;});});
  s.items.o=s.o.map(q=>{const it={id:s.id+"|o|"+q[0],set:s,lvl:"o",type:"o",q};ALL.set(it.id,it);return it;});
});
const setById=id=>SETS.find(s=>s.id===id);
const STEP_ITEMS={};
Object.keys(STEPS).forEach(sid=>{STEP_ITEMS[sid]=STEPS[sid].map((st,k)=>st.q.map(q=>{const it=mkItem(SETS[sid],"s",q,sid+"|s"+k+"|");ALL.set(it.id,it);return it;}));});
const stepKey=(sid,k)=>sid+"_"+k;
const stepDone=(sid,k)=>(state.steps[stepKey(sid,k)]||0)>=PASS;
const stepsDone=sid=>STEPS[sid]?STEPS[sid].filter((_,k)=>stepDone(sid,k)).length:0;
const nextStep=sid=>STEPS[sid]?STEPS[sid].findIndex((_,k)=>!stepDone(sid,k)):-1;

/* ===== helpers ===== */
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function esc(t){return String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));}
function norm(s){
  s=String(s).toLowerCase().replace(/[’‘`]/g,"'").replace(/ł/g,"l").normalize("NFD").replace(/[̀-ͯ]/g,"");
  s=s.replace(/\bwon't\b/g,"will not").replace(/\bcan't\b/g,"cannot").replace(/n't\b/g," not").replace(/'ve\b/g," have").replace(/'m\b/g," am").replace(/'re\b/g," are").replace(/'ll\b/g," will").replace(/'d\b/g," would");
  return s.replace(/\.\.\./g," ").replace(/[.,!?…;:"()\/–—-]/g," ").replace(/\s+/g," ").trim();
}
function normS(s){return norm(String(s).replace(/\b(he|she|it|that|there|what|where|who|here)'s\b/gi,"$1 is"));}
function lev(a,b){if(Math.abs(a.length-b.length)>1)return 2;const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1);}return d[a.length][b.length];}
const dstr=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const today=()=>dstr(new Date());
const yesterday=()=>dstr(new Date(Date.now()-864e5));
const sent=parts=>`<span class="sent">${parts.map(p=>`<span class="chip k-${p.k}">${p.t}</span>`).join("")}</span>`;
/* odsłuch: głos Claude'a (tts), a gdy go nie ma, synteza mowy przeglądarki */
const hasSynth=(()=>{try{return "speechSynthesis" in window&&typeof SpeechSynthesisUtterance==="function";}catch(e){return false;}})();
let tts=null,ttsChecked=false,canSay=hasSynth,lastSay="",lastSayT=0;
function synthSay(t){if(!hasSynth)return;try{const u=new SpeechSynthesisUtterance(t);u.lang="en-GB";u.rate=.85;speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}}
let sayId=0;
function speak(t){
  if(!t||(t===lastSay&&Date.now()-lastSayT<500))return;lastSay=t;lastSayT=Date.now();
  const id=++sayId;
  if(hasSynth){try{speechSynthesis.cancel();}catch(e){}}
  if(!tts){synthSay(t);return;}
  /* jeden głos naraz: głos przeglądarki włącza się tylko wtedy, gdy głos Claude'a jest tu na stałe niedostępny */
  let p;try{p=tts.speak(t,{language:"en-GB",rate:.9});}catch(e){p=Promise.reject(e);}
  Promise.resolve(p).catch(err=>{const c=err&&err.code;
    if(c==="not_granted"||c==="capability_disabled"||c==="capability_removed"){tts=null;if(id===sayId)synthSay(t);}});
}
const sayBtn=(t,label)=>canSay?`<button class="say" type="button" data-say="${esc(t)}">${label||"posłuchaj"}</button>`:"";
const sayMini=t=>canSay?`<button class="say mini" type="button" data-say="${esc(t)}" aria-label="Posłuchaj"></button>`:"";
const sayText=s=>String(s).replace(/<[^>]+>/g,"").replace(/\s*[–—]\s*/g,", ").replace(/^, /,"");
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-say]");if(b)speak(b.dataset.say);});
async function initTts(){
  try{if(window.claude&&typeof window.claude.use==="function")tts=await window.claude.use("tts");}catch(e){tts=null;}
  ttsChecked=true;const had=canSay;canSay=hasSynth||!!tts;
  if(canSay!==had&&!touched){renderPlan();renderNotes();vRender();verbDeck.render($("verbdeck"));renderVerbStats();}
  renderToday();
}

/* ===== state and saving ===== */
const KEY="gramatyka-v1";
const blank=()=>({steps:{},wrev:{},tasks:{},best:{},srs:{},srsMode:{},srsDay:{},miss:{},seen:{},day:{},streak:{n:0,last:""},qtype:"choice",ver:0,t:0,known:[],vknown:[],journal:[],customVocab:[]});
let state=blank(),touched=false;
try{const raw=localStorage.getItem(KEY);if(raw)state=Object.assign(blank(),JSON.parse(raw));}catch(e){}
function migrate(){
  ["steps","wrev","tasks","best","srs","srsMode","srsDay","miss","seen","day"].forEach(k=>{if(!state[k]||typeof state[k]!=="object")state[k]={};});
  ["journal","customVocab"].forEach(k=>{if(!Array.isArray(state[k]))state[k]=[];});
  if(!state.streak||typeof state.streak!=="object")state.streak={n:0,last:""};
  if((state.ver||0)<2){["e","m","h"].forEach(l=>{if(state.best["6_"+l]!=null){state.best["L_"+l]=state.best["6_"+l];delete state.best["6_"+l];}});state.ver=2;}
  if(state.ver<4){state=blank();state.ver=4;state.t=Date.now();}
  Object.keys(state.miss).forEach(id=>{if(typeof state.miss[id]!=="object"||!state.miss[id])state.miss[id]={s:0,due:0};});
}
migrate();
const cloud={ref:null,status:"local",busy:false,dirty:false,timer:null};
function localSave(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}}
function save(bump){
  if(bump!==false){state.t=Date.now();touched=true;if(cloud.ref){cloud.dirty=true;clearTimeout(cloud.timer);cloud.timer=setTimeout(push,2500);}}
  localSave();
}
async function push(){
  if(!cloud.ref||cloud.busy||!cloud.dirty)return;
  cloud.busy=true;cloud.dirty=false;
  try{await cloud.ref.set({v:2,t:state.t,json:JSON.stringify(state)});setSync("cloud");}
  catch(e){if(e&&e.code==="unavailable")cloud.dirty=true;else{cloud.ref=null;setSync("local");}}
  cloud.busy=false;
  if(cloud.dirty&&cloud.ref){clearTimeout(cloud.timer);cloud.timer=setTimeout(push,4000);}
}
const syncText=()=>cloud.status==="cloud"?"Postęp zapisuje się na Twoim koncie, więc zobaczysz go na każdym urządzeniu.":"Postęp zapisuje się na razie tylko w tej przeglądarce.";
function setSync(s){cloud.status=s;const el=$("sync");if(el)el.textContent=syncText();}
async function initCloud(){
  try{
    if(!window.claude||typeof window.claude.use!=="function")return;
    const [user,db]=await Promise.all([window.claude.use("user"),window.claude.use("db")]);
    if(!user||!db)return;
    const uid=await user.id();if(!uid)return;
    const ref=db.doc("data/users/"+uid+"/progress");
    const snap=await Promise.race([ref.get(),new Promise((_,rej)=>setTimeout(()=>rej({code:"timeout"}),10000))]);
    cloud.ref=ref;
    if(snap.exists){
      const d=snap.data()||{};let remote=null;try{remote=JSON.parse(d.json);}catch(e){}
      if(remote&&(remote.t||0)>(state.t||0)&&!touched){state=Object.assign(blank(),remote);migrate();localSave();boot();}
      else if((state.t||0)>(d.t||0)){cloud.dirty=true;push();}
    }else if(state.t){cloud.dirty=true;push();}
    setSync("cloud");
  }catch(e){setSync("local");}
}

/* ===== progress ===== */
const passed=(sid,l)=>(state.best[sid+"_"+l]||0)>=PASS;
const lvDone=sid=>LV.filter(l=>passed(sid,l[0])).length;
const curWeek=()=>{for(let i=0;i<NW;i++)if(lvDone(String(i))<LV.length)return i;return NW-1;};
const nextLvl=sid=>(LV.find(l=>!passed(sid,l[0]))||LV[0])[0];
/* utrwalanie: po zaliczeniu tygodnia wraca on na powtórkę po 2, 7 i 21 dniach */
const WSTEP=[2,7,21];
const midnight=()=>new Date().setHours(0,0,0,0);
function ensureWrev(){let ch=false;for(let i=0;i<NW;i++){const sid=String(i);if(lvDone(sid)===LV.length&&!state.wrev[sid]){state.wrev[sid]={s:0,due:midnight()+WSTEP[0]*864e5};ch=true;}}return ch;}
const wrevDue=sid=>{const r=state.wrev[sid];return !!r&&!r.done&&r.due<=Date.now();};
const pickLeast=(items,n)=>shuffle(items).sort((a,b)=>(state.seen[a.id]||0)-(state.seen[b.id]||0)).slice(0,n);

/* ===== plan ===== */
const more=(t,inner)=>`<details class="more"><summary>${t}</summary><div class="inner">${inner}</div></details>`;
function weekHtml(w,i){return `
 <details class="week" id="w${i}">
  <summary><span class="wnum">${i+1}</span><span class="wtitle"><h3>${w.title}</h3><small>${w.sub}</small></span><span class="wstat" id="ws${i}"></span></summary>
  <div class="wbody">
    <p>${w.intro}</p>
    ${STEPS[i]?`<div class="box"><span class="label">Kroki · ucz się po kolei</span><div class="steps">${STEPS[i].map((st,k)=>{const b=state.steps[stepKey(String(i),k)];
      return `<div class="steprow ${stepDone(String(i),k)?"done":""}"><span class="stepn">${stepDone(String(i),k)?"✓":k+1}</span><span class="stept"><b>${st.t}</b><small>${st.sub}${b!=null?` · najlepszy wynik ${b}%`:""}</small></span><button class="btn ${!stepDone(String(i),k)&&k===nextStep(String(i))?"primary":""}" data-step="${i}:${k}">${b!=null?"Powtórz":"Zacznij"}</button></div>`;}).join("")}</div>
      <span class="hint">Każdy krok to krótkie wyjaśnienie i od razu ok. 8 ćwiczeń. Po wszystkich krokach zrób test modułu poniżej.</span></div>`:""}
    <div class="box"><span class="label">${STEPS[i]?"Podsumowanie: kiedy używamy":"Kiedy używamy"}</span><div class="uses">
      ${w.uses.map(u=>`<div class="use"><h4>${u[0]}</h4>${u[1]?`<p>${u[1]}</p>`:""}<span class="en">${u[2]} ${sayMini(u[2])}</span><span class="tr">${u[3]}</span></div>`).join("")}
    </div></div>
    <div class="box"><span class="label">Wzór</span><div class="formula">
      ${w.formula.map(f=>`<div class="frow"><span class="sign">${f[0]}</span><div style="display:flex;flex-direction:column;gap:3px;min-width:0">${sent(f[1])}<span class="pl">${f[2]}</span></div></div>`).join("")}
    </div></div>
    <div class="box"><span class="label">Dlaczego tak</span><div class="why">${w.why.map(p=>`<p>${p}</p>`).join("")}</div></div>
    <div class="morewrap">
      ${more("Zasady i szczegóły",`<ul class="rules">${w.rules.map(r=>`<li>${r}</li>`).join("")}</ul>`)}
      ${more("Typowe błędy",`<div class="mist">${w.mistakes.map(m=>`<div class="mrow"><span class="bad">${m[0]}</span><span class="good">${m[1]}</span><span class="note">${m[2]}</span></div>`).join("")}</div>`)}
      ${more("Więcej przykładów",w.examples.map(e=>`<div class="ex"><b>${e[0]} ${sayMini(e[0])}</b><span>${e[1]}</span></div>`).join(""))}
    </div>
    <div class="box"><span class="label">Zadania na ten tydzień</span><ul class="tasks">
      ${w.tasks.map((t,j)=>`<li><label><input type="checkbox" id="t${i}_${j}" data-w="${i}" data-j="${j}" ${state.tasks[i+"_"+j]?"checked":""}><span>${t}</span></label></li>`).join("")}
    </ul></div>
    <div class="tip"><b>Na lekcję z native speakerem:</b> ${w.native}</div>
    <div class="btnrow"><button class="btn primary" data-go="${i}">${STEPS[i]?"Test modułu":"Ćwiczenia z tygodnia "+(i+1)}</button>${TENSE_BY_WEEK[i]?`<button class="btn" data-guide="${TENSE_BY_WEEK[i]}">Porównaj z innymi czasami</button>`:""}${i===4?`<button class="btn" data-prepguide="1">Ściąga: przyimki</button>`:""}${i===0?`<button class="btn" data-pronguide="1">Ściąga: zaimki</button>`:""}</div>
  </div>
 </details>`;}
function renderPlan(){
  const grp=(t,a,b)=>`<span class="grouph">${t} · tygodnie ${a+1}–${b}</span>`+WEEKS.slice(a,b).map((w,i)=>weekHtml(w,i+a)).join("");
  $("weeks").innerHTML=grp("Teraźniejszość",0,5)+grp("Przeszłość, pytania i czasowniki modalne",5,9)+grp("Przyszłość, porównania i Present Perfect",9,NW);
  $("w"+curWeek()).open=true;
  updateProgress();
}
function updateProgress(){
  let done=0;
  WEEKS.forEach((w,i)=>{
    const d=w.tasks.filter((t,j)=>state.tasks[i+"_"+j]).length,p=lvDone(String(i));done+=p;
    const el=$("ws"+i);if(!el)return;
    const wr=state.wrev[String(i)];
    el.textContent=(STEPS[i]?`kroki ${stepsDone(String(i))}/${STEPS[i].length} · `:"")+`zadania ${d}/${w.tasks.length} · poziomy ${p}/${LV.length}`+(wr?(wr.done?" · utrwalony":` · powtórki ${wr.s}/${WSTEP.length}`):"");
    el.classList.toggle("done",p===LV.length);
  });
  const pct=Math.round(done/(NW*LV.length)*100);
  $("totalLabel").textContent=pct+"%";$("totalBar").style.width=pct+"%";
}
$("weeks").addEventListener("change",e=>{const c=e.target;if(!c.dataset.w)return;state.tasks[c.dataset.w+"_"+c.dataset.j]=c.checked;save();updateProgress();});
$("weeks").addEventListener("click",e=>{const sb=e.target.closest("[data-step]");if(sb){const [w,k]=sb.dataset.step.split(":");startStep(w,+k);show("quiz");return;}
  const b=e.target.closest("[data-go]");if(!b)return;const sid=b.dataset.go;startLevel(sid,nextLvl(sid));show("quiz");});

/* ===== exercises ===== */
let run=null;
function prep(it){
  if(it.type==="info"||it.type==="tr"||it.type==="pl")return {it};
  if(it.type==="err"){const toks=it.q.s.split(" ");return {it,toks,bad:toks.findIndex(t=>t.replace(/[.,!?]/g,"")===it.q.w),pick:-1};}
  if(it.type==="c")return {it,opts:shuffle(it.q[1].map((o,k)=>({o,ok:k===0,r:k?((it.q[4]||[])[k-1]||""):""})))};
  const en=it.q[0],m=en.match(/[.?!]$/),end=m?m[0]:"",toks=(end?en.slice(0,-1):en).split(" ");
  let pool=shuffle(toks.map((t,i)=>i));if(toks.length>1&&pool.every((v,i)=>v===i))pool.reverse();
  return {it,toks,end,pool,ans:[]};
}
function startRun(mode,items,title,meta){run=Object.assign({mode,title,cards:items.map(prep),i:0,score:0,pending:null,finished:false},meta||{});renderPick();renderRun();}
function startLevel(sid,l){const s=setById(sid);if(!s)return;const items=l==="o"?shuffle(s.items.o):shuffle(pickLeast(s.items[l],8));startRun("level",items,s.name+" · "+LVN[l],{sid,lvl:l});}
function startStep(sid,k){const st=STEPS[sid]&&STEPS[sid][k];if(!st)return;
  startRun("step",[{id:"info",type:"info",step:st,k,n:STEPS[sid].length,set:SETS[sid]},...STEP_ITEMS[sid][k]],"Tydzień "+(+sid+1)+" · krok "+(k+1),{sid,step:k});}
function startMixed(){const cw=curWeek();let pool=[];for(let i=0;i<=cw;i++){const s=SETS[i];pool.push(...s.items.e,...s.items.m,...s.items.h,...s.items.o);}
  startRun("mixed",shuffle(pool).slice(0,15),"Test mieszany · "+(cw?"tygodnie 1–"+(cw+1):"tydzień 1"),{});}
function dailyItems(){
  const cw=curWeek(),s=SETS[cw],ids=new Set(),out=[];
  const add=a=>{let n=0;a.forEach(it=>{if(!ids.has(it.id)){ids.add(it.id);out.push(it);n++;}});return n;};
  const miss=shuffle(missDue().map(id=>ALL.get(id))).slice(0,8);
  const lv=["e","m","h"].find(l=>!passed(s.id,l));
  const cur=pickLeast(lv?s.items[lv]:[...s.items.e,...s.items.m,...s.items.h],6);
  let old=[];for(let i=0;i<cw;i++)old.push(...SETS[i].items.e,...SETS[i].items.m,...SETS[i].items.h);
  const nMiss=add(miss),nCur=add(shuffle([...cur,...pickLeast(s.items.o,2)])),nOld=add(pickLeast(old,5));
  return {items:out,miss:nMiss,cur:nCur,old:nOld};
}
function startDaily(){const d=dailyItems();startRun("daily",d.items,"Dzisiejsza sesja",{});}
function startWeekReview(sid){const s=setById(sid);if(!s)return;
  startRun("wrev",shuffle([...pickLeast([...s.items.e,...s.items.m,...s.items.h],8),...pickLeast(s.items.o,2)]),"Powtórka · tydzień "+(+sid+1),{sid});}
function startMiss(){const items=shuffle(missDue().map(id=>ALL.get(id))).slice(0,12);if(items.length)startRun("miss",items,"Powtórka błędów",{});}
/* błędy wracają w odstępach: tego samego dnia, po 1, 3 i 7 dniach; pomyłka zaczyna od nowa */
const MSTEP=[0,1,3,7];
const missIds=()=>Object.keys(state.miss).filter(id=>ALL.has(id));
const missDue=()=>missIds().filter(id=>state.miss[id].due<=Date.now());
function record(it,ok){const id=it.id,m=state.miss[id];
  if(ok){state.seen[id]=(state.seen[id]||0)+1;
    if(m&&m.due<=Date.now()){m.s++;if(m.s>=MSTEP.length)delete state.miss[id];else m.due=new Date().setHours(0,0,0,0)+MSTEP[m.s]*864e5;}}
  else state.miss[id]={s:0,due:0};
  save();}
function renderPick(){
  const dot='<span class="dot" aria-label="zaliczone"></span>';
  const sid=run&&(run.mode==="level"||run.mode==="step")?run.sid:run&&run.mode==="mixed"?"M":"";
  $("weekpick").innerHTML=SETS.filter(s=>s.id!=="L").map((s,i)=>`<button data-s="${s.id}" aria-pressed="${s.id===sid}" aria-label="Tydzień ${i+1}">${i+1}${lvDone(s.id)===LV.length?dot:""}</button>`).join("")+
    `<button data-s="L" aria-pressed="${sid==="L"}">Z lekcji</button><button data-s="M" aria-pressed="${sid==="M"}">Mieszany</button>`;
  const lw=$("lvlwrap");lw.hidden=!(run&&run.mode==="level");
  if(run&&run.mode==="level")$("lvlpick").innerHTML=LV.map(l=>{const b=state.best[run.sid+"_"+l[0]];
    return `<button data-l="${l[0]}" aria-pressed="${l[0]===run.lvl}">${l[1]}${b!=null?` · ${b}%`:""}${passed(run.sid,l[0])?dot:""}</button>`;}).join("");
  $("qtype").innerHTML=`<button data-q="choice" aria-pressed="${state.qtype!=="type"}">Wybieram odpowiedź</button><button data-q="type" aria-pressed="${state.qtype==="type"}">Wpisuję (trudniej)</button>`;
}
$("weekpick").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const s=b.dataset.s;if(s==="M")startMixed();else startLevel(s,nextLvl(s));});
$("lvlpick").addEventListener("click",e=>{const b=e.target.closest("button");if(!b||!run)return;startLevel(run.sid,b.dataset.l);});
$("qtype").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;state.qtype=b.dataset.q;save();renderPick();if(run&&!run.pending&&!run.finished)renderRun();});

const isTyped=q=>state.qtype==="type"&&/___/.test(q[0])&&!q[1].some(o=>o.includes("("));
function renderRun(){
  const box=$("quizbox");if(!run){box.innerHTML="";return;}
  if(run.i>=run.cards.length)return renderResult();
  const c=run.cards[run.i];run.pending=null;
  const head=headFor();
  if(c.it.type==="info")return renderInfo(c);
  if(c.it.type==="o"){c.ans=[];return renderOrder(c,head);}
  if(c.it.type==="tr"||c.it.type==="pl")return renderWrite(c,head);
  if(c.it.type==="err")return renderErr(c,head);
  const q=c.it.q,typed=isTyped(q);let n=0;
  const qt=typed?esc(q[0]).replace(/___/g,()=>`<input class="gapin" id="gap${n}" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="luka ${++n}">`)
               :esc(q[0]).replace(/___/g,'<span class="gap">?</span>');
  const pl=q[3]==="—"?"":typed?`<div class="hint" id="pl">${q[3]}</div>`:`<div><button class="linkbtn" id="plbtn">Pokaż tłumaczenie</button><div class="hint" id="pl" hidden>${q[3]}</div></div>`;
  box.innerHTML=`<div class="card">${head}<div class="qtext">${qt}</div>${pl}`+
    (typed?`<div class="btnrow" id="typebtns"><button class="btn" id="qdunno">Nie wiem</button><button class="btn primary" id="qcheck">Sprawdź</button></div>`
          :`<div class="opts">${c.opts.map((o,k)=>`<button class="opt" data-k="${k}">${esc(o.o)}</button>`).join("")}</div>`)+
    `<div id="fb" class="fbwrap"></div></div>`;
  if(typed&&run.touched){const f=$("gap0");try{f&&f.focus();}catch(e){}}
}
const realCards=()=>run.cards.filter(c=>c.it.type!=="info");
function headFor(){const n=realCards().length,i=run.cards.slice(0,run.i+1).filter(c=>c.it.type!=="info").length;
  return `<div class="qmeta"><span>${run.title} · ${i}/${n}</span><span>Punkty: ${run.score}</span></div>`;}
function renderInfo(c){const st=c.it.step;
  $("quizbox").innerHTML=`<div class="card stepcard"><span class="label">Krok ${c.it.k+1} z ${c.it.n}</span><h2>${st.t}</h2>
    ${st.txt.map(p=>`<p>${p}</p>`).join("")}
    <div class="box"><span class="label">Wzór</span><div class="formula">${st.f.map(f=>`<div class="frow"><span class="sign">${f[0]}</span><div style="display:flex;flex-direction:column;gap:3px;min-width:0">${sent(f[1])}<span class="pl">${f[2]}</span></div></div>`).join("")}</div></div>
    <div class="box"><span class="label">Przykłady</span>${st.ex.map(x=>`<div class="ex"><b>${x[0]} ${sayMini(x[0])}</b><span>${x[1]}</span></div>`).join("")}</div>
    <div class="btnrow nextrow"><button class="btn primary" id="infonext">Ćwiczenia do tego kroku (${STEP_ITEMS[c.it.set.id][c.it.k].length})</button></div></div>`;
}
function renderWrite(c,head){const q=c.it.q,tr=c.it.type==="tr";
  $("quizbox").innerHTML=`<div class="card">${head}<span class="label">${tr?q.task:"Przetłumacz na angielski"}</span>
    <div class="qtext">${esc(tr?q.from:q.pl)}</div>${tr?`<div class="hint">${q.pl}</div>`:""}
    <input class="wrin" id="tin" type="text" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Twoja odpowiedź" placeholder="Wpisz całe zdanie">
    <div class="btnrow" id="typebtns"><button class="btn" id="tdunno">Nie wiem</button><button class="btn primary" id="tcheck">Sprawdź</button></div>
    <div id="fb" class="fbwrap"></div></div>`;
  if(run.touched){const f=$("tin");try{f&&f.focus();}catch(e){}}
}
function checkWrite(giveUp){
  const c=run.cards[run.i];if(run.pending)return;run.touched=true;
  const q=c.it.q,inp=$("tin"),val=giveUp?"":inp.value.trim(),nv=normS(val);
  const ok=!!nv&&q.a.some(a=>normS(a)===nv),typo=!ok&&!!nv&&q.a.some(a=>lev(normS(a),nv)<=1);
  inp.disabled=true;inp.classList.add(ok?"ok":"no");$("typebtns").hidden=true;
  run.pending={ok};
  let h="";
  if(!ok)h+=`<div class="fb no"><b>Twoja odpowiedź: ${val?esc(val):"brak"}</b>${typo?"<p>Prawie, to literówka albo brakujący znak.</p>":""}</div>`;
  h+=`<div class="fb"><b>${ok?"Dobrze.":"Poprawnie: "+esc(q.a[0])}</b> ${q.why}</div>`;
  const raw=s=>String(s).toLowerCase().replace(/[’‘`]/g,"'").replace(/[.,!?]/g,"").replace(/\s+/g," ").trim();
  if(ok&&raw(q.a[0])!==raw(val))h+=`<div class="hint">Też poprawnie: ${esc(q.a[0])}${normS(q.a[0])===nv&&/'/.test(val+q.a[0])?" To samo zdanie, tylko inaczej skrócone.":""}</div>`;
  h+=`<div>${sayBtn(q.a[0],"posłuchaj zdania")}</div>`+ruleBtn(c.it)+nextBtns(ok,!giveUp);
  $("fb").innerHTML=h;try{$("nextq").focus({preventScroll:true});}catch(e){}toCard();
}
function renderErr(c,head){const q=c.it.q,done=c.pick>=0;
  $("quizbox").innerHTML=`<div class="card">${head}<span class="label">Znajdź błąd: dotknij złego słowa</span>
    <div class="errline">${c.toks.map((t,i)=>`<button class="tok ${done&&i===c.bad?"good":""} ${done&&i===c.pick&&i!==c.bad?"badpick":""}" data-e="${i}" ${done?"disabled":""}>${esc(t)}</button>`).join("")}</div>
    <div class="hint">${q.pl}</div><div id="fb" class="fbwrap"></div></div>`;
}
function answerErr(i){
  const c=run.cards[run.i];if(run.pending)return;run.touched=true;c.pick=i;const q=c.it.q,ok=i===c.bad;
  renderErr(c,headFor());run.pending={ok};
  let h="";
  if(!ok)h+=`<div class="fb no"><b>To słowo jest dobrze.</b><p>Błąd jest w słowie: ${esc(q.w)}</p></div>`;
  h+=`<div class="fb"><b>${ok?"Dobrze.":"Poprawnie:"}</b> ${ok?"":esc(q.c)+(/[.?!]$/.test(q.c)?" ":". ")}${q.why}</div>${ok?`<div class="hint">Poprawne zdanie: ${esc(q.c)}</div>`:""}`;
  h+=`<div>${sayBtn(q.c.replace(/\s*\([^)]*\)/g,""),"posłuchaj zdania")}</div>`+ruleBtn(c.it)+nextBtns(ok,false);
  $("fb").innerHTML=h;try{$("nextq").focus({preventScroll:true});}catch(e){}toCard();
}
function ruleBtn(it){const sid=it.set.id;return `<div><button class="linkbtn" id="rulebtn" data-sid="${sid}">${sid==="L"?"Wyjaśnienie w notatkach z lekcji":"Zasada w planie: tydzień "+(+sid+1)}</button></div>`;}
function nextBtns(ok,canOverride){const last=run.i+1>=run.cards.length;
  return `<div class="btnrow nextrow"><button class="btn primary" id="nextq">${last?"Zobacz wynik":"Dalej"}</button>${!ok&&canOverride?'<button class="btn" id="countok">Policz jako dobrze</button>':""}</div>`;}
function showFeedback(c,ok,pickOpt,given,canOverride){
  run.pending={ok};
  const q=c.it.q,right=c.opts.find(o=>o.ok).o;
  const p=$("pl"),pb=$("plbtn");if(p)p.hidden=false;if(pb)pb.hidden=true;
  const gaps=$("quizbox").querySelectorAll(".gap"),parts=right.split(" / ");
  if(gaps.length&&gaps.length===parts.length)gaps.forEach((g,i)=>g.textContent=parts[i].startsWith("(")?"—":parts[i]);
  let h="";
  if(!ok)h+=`<div class="fb no"><b>Twoja odpowiedź: ${given?esc(given):"brak"}</b>${pickOpt&&pickOpt.r?`<p>${pickOpt.r}</p>`:""}</div>`;
  h+=`<div class="fb"><b>${ok?"Dobrze.":"Poprawnie: "+esc(right)+"."}</b> ${q[2]}</div>`;
  const others=c.opts.filter(o=>!o.ok&&o!==pickOpt&&o.r);
  if(others.length)h+=`<div class="whynot"><span class="label">${ok?"Dlaczego nie inne odpowiedzi":"A dlaczego nie"}</span>${others.map(o=>`<div><b>${esc(o.o)}</b>: ${o.r}</div>`).join("")}</div>`;
  const st=q[0].includes("___")?q[0].split("___").map((s,i)=>s+(i<parts.length&&!parts[i].startsWith("(")?parts[i]:"")).join(""):q[0].startsWith("Które zdanie")&&!/[ąćęłńóśźż]/i.test(right)?right:"";
  if(st&&!/[ąćęłńóśźż„]/i.test(st))h+=`<div>${sayBtn(sayText(st),"posłuchaj zdania")}</div>`;
  h+=ruleBtn(c.it)+nextBtns(ok,canOverride);
  $("fb").innerHTML=h;
  try{$("nextq").focus({preventScroll:true});}catch(e){}
  toCard();
}
function answerChoice(k){
  const c=run.cards[run.i];if(run.pending||!c.opts)return;const pick=c.opts[k];
  $("quizbox").querySelectorAll(".opt").forEach((x,i)=>{x.disabled=true;if(c.opts[i].ok)x.classList.add("right");else if(i===k)x.classList.add("wrong");});
  showFeedback(c,pick.ok,pick,pick.o,false);
}
function toCard(){const card=$("quizbox").querySelector(".card");if(card)setTimeout(()=>{try{card.scrollIntoView({block:"start",behavior:"smooth"});}catch(e){}},60);}
function answerTyped(giveUp){
  const c=run.cards[run.i];if(run.pending)return;run.touched=true;
  const ins=[...$("quizbox").querySelectorAll(".gapin")],parts=c.opts.find(o=>o.ok).o.split(" / ");
  const vals=ins.map(i=>giveUp?"":i.value.trim());
  let ok=!giveUp&&ins.length===parts.length;
  ins.forEach((inp,i)=>{const good=!giveUp&&norm(vals[i])===norm(parts[i]||"")&&norm(vals[i])!=="";inp.disabled=true;inp.classList.add(good?"ok":"no");if(!good)ok=false;});
  const given=vals.join(" / "),pickOpt=c.opts.find(o=>!o.ok&&norm(o.o)===norm(given));
  const tb=$("typebtns");if(tb)tb.hidden=true;
  showFeedback(c,ok,pickOpt,vals.some(v=>v)?given:"",!giveUp);
}
function renderOrder(c,head){
  const done=!!run.pending;
  const line=c.ans.length?c.ans.map((ti,i)=>`<button class="tok" data-a="${i}" ${done?"disabled":""}>${esc(c.toks[ti])}</button>`).join("")+(c.end?`<span class="endp">${c.end}</span>`:"")
                         :'<span class="hint">Dotykaj słów poniżej w odpowiedniej kolejności</span>';
  let fb="";
  if(done){const ok=run.pending.ok;
    fb=(ok?"":`<div class="fb no"><b>Poprawnie:</b> ${esc(c.it.q[0])}</div>`)+`<div class="fb"><b>${ok?"Dobrze.":"Wskazówka:"}</b> ${c.it.q[2]||""}</div><div>${sayBtn(c.it.q[0],"posłuchaj zdania")}</div>`+ruleBtn(c.it)+nextBtns(ok,false);}
  $("quizbox").innerHTML=`<div class="card">${head}<span class="label">Ułóż zdanie po angielsku</span><div class="qtext">${c.it.q[1]}</div>
    <div class="ansline ${done?(run.pending.ok?"ok":"no"):""}">${line}</div>
    <div class="tokpool">${c.pool.map(ti=>{const u=c.ans.includes(ti);return `<button class="tok ${u?"used":""}" data-p="${ti}" ${done||u?"disabled":""}>${esc(c.toks[ti])}</button>`;}).join("")}</div>
    ${done?"":`<div class="btnrow"><button class="btn" id="oclear">Wyczyść</button><button class="btn primary" id="ocheck" ${c.ans.length<c.toks.length?"disabled":""}>Sprawdź</button></div>`}
    <div id="fb" class="fbwrap">${fb}</div></div>`;
}
function commit(ok){
  const c=run.cards[run.i];if(!run.pending)return;
  if(ok)run.score++;record(c.it,ok);run.pending=null;run.i++;run.touched=true;renderRun();
}
function renderResult(){
  const n=realCards().length,pct=n?Math.round(run.score/n*100):0;let msg="",btns="",label=run.title+" · wynik";
  if(!run.finished){
    run.finished=true;
    if(run.mode==="level"){const k=run.sid+"_"+run.lvl;if(state.best[k]==null||pct>state.best[k])state.best[k]=pct;run.newWeek=ensureWrev();}
    if(run.mode==="wrev"){const r=state.wrev[run.sid]||(state.wrev[run.sid]={s:0,due:0});
      if(pct>=PASS){r.s++;if(r.s>=WSTEP.length)r.done=true;else r.due=midnight()+WSTEP[r.s]*864e5;}else r.due=midnight()+864e5;}
    if(run.mode==="step"){const k=stepKey(run.sid,run.step);if(state.steps[k]==null||pct>state.steps[k])state.steps[k]=pct;}
    if(run.mode==="mixed"){if(state.best.M==null||pct>state.best.M)state.best.M=pct;}
    if(run.mode==="daily"&&!(state.day.d===today()&&state.day.done)){
      state.streak={n:state.streak.last===yesterday()?state.streak.n+1:state.streak.last===today()?state.streak.n:1,last:today()};
      state.day={d:today(),done:true};
    }
    save();
  }
  if(run.mode==="level"){
    const ok=pct>=PASS,nl=LV.find(l=>!passed(run.sid,l[0]));
    msg=pct===100?"Wszystko dobrze.":ok?"Zaliczone. Możesz iść dalej albo powtórzyć, żeby dojść do 100%.":"Jeszcze nie zaliczone (potrzeba 80%). Wróć do wyjaśnienia w planie i spróbuj ponownie. Błędne pytania wrócą w dzisiejszej sesji.";
    if(run.newWeek)msg+=" Cały tydzień jest zaliczony. Za 2 dni na ekranie „Dziś” pojawi się jego powtórka, żeby sprawdzić, czy materiał został w głowie.";
    btns=`<button class="btn primary" data-r="retry">Jeszcze raz</button>`;
    if(ok&&nl)btns+=`<button class="btn" data-r="lvl:${nl[0]}">Poziom: ${nl[1]}</button>`;
    else if(ok&&run.sid!=="L"&&+run.sid+1<NW)btns+=`<button class="btn" data-r="week:${+run.sid+1}">Tydzień ${+run.sid+2}</button>`;
  }else if(run.mode==="step"){
    const st=STEPS[run.sid],k=run.step,ok=pct>=PASS;
    msg=pct===100?"Wszystko dobrze. Krok zaliczony.":ok?"Krok zaliczony. Błędne zadania wrócą w powtórkach.":"Poniżej 80%. Przeczytaj jeszcze raz wyjaśnienie i powtórz krok. Błędne zadania wrócą też w powtórkach.";
    btns=`<button class="btn ${ok?"":"primary"}" data-r="step:${k}">Powtórz krok</button>`;
    if(ok&&k+1<st.length)btns=`<button class="btn primary" data-r="step:${k+1}">Krok ${k+2}: ${st[k+1].t}</button>`+btns;
    else if(ok)btns=`<button class="btn primary" data-r="lvl:${nextLvl(run.sid)}">Test modułu: ${LVN[nextLvl(run.sid)]}</button>`+btns;
  }else if(run.mode==="daily"){
    const f=vocabDeck.todo()+verbDeck.todo();
    msg="Sesja zrobiona."+(missIds().length?" Pytania z błędami wrócą w kolejnych dniach.":"");
    btns=(f?`<button class="btn primary" data-r="cards">Teraz fiszki (${f})</button>`:"")+`<button class="btn" data-r="today">Wróć do „Dziś”</button>`;
  }else if(run.mode==="wrev"){
    const r=state.wrev[run.sid];
    msg=pct<PASS?"Poniżej 80%, czyli ten temat jeszcze się nie utrwalił. Przeczytaj ponownie wyjaśnienie w planie. Powtórka wróci jutro."
       :r.done?"Trzecia powtórka zaliczona. Ten tydzień jest utrwalony."
       :`Powtórka zaliczona (${r.s} z ${WSTEP.length}). Następna za ${WSTEP[r.s]} dni.`;
    btns=`<button class="btn primary" data-r="today">Wróć do „Dziś”</button>`;
  }else if(run.mode==="miss"){
    const left=missIds().length,due=missDue().length;
    msg=left?`W kolejce powtórek: ${left}${due?`, z tego na dziś jeszcze ${due}`:""}. Pytanie wraca po 1, 3 i 7 dniach i znika po czterech poprawnych odpowiedziach w osobne dni.`:"Wszystkie błędy poprawione.";
    btns=`<button class="btn primary" data-r="today">Wróć do „Dziś”</button>`;
  }else{
    msg=pct>=PASS?"Dobrze sobie radzisz z mieszaniem tematów.":"Sprawdź w planie tematy, z których były błędy.";
    btns=`<button class="btn primary" data-r="mixed">Nowy test mieszany</button><button class="btn" data-r="today">Wróć do „Dziś”</button>`;
  }
  $("quizbox").innerHTML=`<div class="card"><span class="label">${label}</span><span class="score">${run.score}/${n}</span><p>${msg}</p><div class="btnrow">${btns}</div></div>`;
  renderPick();updateProgress();renderToday();
}
$("quizbox").addEventListener("click",e=>{
  const t=e.target;if(!run)return;
  if(t.id==="plbtn"){$("pl").hidden=false;t.hidden=true;return;}
  const o=t.closest(".opt");if(o&&!o.disabled){run.touched=true;answerChoice(+o.dataset.k);return;}
  if(t.id==="qcheck"){answerTyped(false);return;}
  if(t.id==="infonext"){run.i++;run.touched=true;renderRun();window.scrollTo(0,0);return;}
  if(t.id==="tcheck"){checkWrite(false);return;}
  if(t.id==="tdunno"){checkWrite(true);return;}
  const eb=t.closest("[data-e]");if(eb&&!eb.disabled){answerErr(+eb.dataset.e);return;}
  if(t.id==="qdunno"){answerTyped(true);return;}
  if(t.id==="nextq"){commit(run.pending&&run.pending.ok);return;}
  if(t.id==="countok"){commit(true);return;}
  if(t.id==="rulebtn"){const sid=t.dataset.sid;
    if(sid==="L"){show("notes");setNotes("l");}else{show("plan");const d=$("w"+sid);d.open=true;d.scrollIntoView({block:"start"});}return;}
  const c=run.cards[run.i],head=c&&c.it.type==="o"?headFor():"";
  const p=t.closest("[data-p]");if(p&&c&&!run.pending){c.ans.push(+p.dataset.p);renderOrder(c,head);return;}
  const a=t.closest("[data-a]");if(a&&c&&!run.pending){c.ans.splice(+a.dataset.a,1);renderOrder(c,head);return;}
  if(t.id==="oclear"){c.ans=[];renderOrder(c,head);return;}
  if(t.id==="ocheck"){const got=c.ans.map(i=>c.toks[i]).join(" ");run.pending={ok:got===c.toks.join(" ")||(c.it.q[3]||[]).includes(got)};renderOrder(c,head);
    try{$("nextq").focus({preventScroll:true});}catch(e){}return;}
  const r=t.closest("[data-r]");if(r){const k=r.dataset.r;
    if(k==="retry")startLevel(run.sid,run.lvl);
    else if(k.startsWith("lvl:"))startLevel(run.sid,k.slice(4));
    else if(k.startsWith("step:"))startStep(run.sid,+k.slice(5));
    else if(k.startsWith("week:")){const s=k.slice(5);startLevel(s,nextLvl(s));}
    else if(k==="mixed")startMixed();
    else if(k==="cards")show("cards");
    else if(k==="today")show("today");}
});
$("quizbox").addEventListener("keydown",e=>{
  if(e.key==="Enter"&&e.target.id==="tin"){e.preventDefault();checkWrite(false);return;}
  if(e.key!=="Enter"||!e.target.classList.contains("gapin"))return;e.preventDefault();
  const ins=[...$("quizbox").querySelectorAll(".gapin")],i=ins.indexOf(e.target);
  if(i<ins.length-1)ins[i+1].focus();else answerTyped(false);
});

/* ===== flashcards: spaced repetition ===== */
const DAY=864e5,INT=[3,7,21,60],NEED=3,NEWMAX=10;
const fmtDate=t=>{const days=Math.ceil((t-Date.now())/DAY);return days<=1?"jutro":new Date(t).toLocaleDateString("pl-PL",{day:"numeric",month:"long"})+` (za ${days} dni)`;};
class Deck{
  constructor(o){Object.assign(this,o);this.m=state.srs[o.key]||(state.srs[o.key]={});this.extra=false;this.touched=false;
    (o.legacy||[]).forEach(id=>{if(!this.m[id])this.m[id]={l:NEED,step:0,due:Date.now()};});this.build();}
  rec(it){return this.m[this.id(it)];}
  learned(it){const r=this.rec(it);return !!r&&r.l>=NEED;}
  dayRec(){let d=state.srsDay[this.key];if(!d||d.d!==today())d=state.srsDay[this.key]={d:today(),n:0};return d;}
  groups(){const now=Date.now(),g={rev:[],prog:[],fresh:[],known:[]};
    this.items.forEach(it=>{const r=this.rec(it);if(!r)g.fresh.push(it);else if(r.l<NEED)g.prog.push(it);else if(r.due<=now)g.rev.push(it);else g.known.push(it);});return g;}
  introduce(n){const take=this.groups().fresh.slice(0,n);take.forEach(it=>{this.m[this.id(it)]={l:0,step:0,due:0};});this.dayRec().n+=take.length;return take;}
  build(){this.extra=false;this.introduce(Math.max(0,NEWMAX-this.dayRec().n));const g=this.groups();this.q=[...shuffle(g.rev),...shuffle(g.prog)];this.rev=false;save(false);}
  more(){this.extra=false;this.q.push(...this.introduce(NEWMAX));save(false);}
  buildExtra(){this.extra=true;this.q=shuffle(this.items.filter(it=>this.rec(it)));this.rev=false;}
  todo(){const g=this.groups();return g.rev.length+g.prog.length;}
  learnedCount(){return this.items.filter(it=>this.learned(it)).length;}
  nextDue(){let t=Infinity;Object.values(this.m).forEach(r=>{if(r.l>=NEED&&r.due<t)t=r.due;});return t;}
  answer(ok){
    const it=this.q.shift(),id=this.id(it);
    if(this.extra){if(!ok)this.q.splice(Math.min(3,this.q.length),0,it);}
    else{
      const r=this.m[id]||(this.m[id]={l:0,step:0,due:0});
      if(!ok){r.l=0;r.step=0;r.due=0;this.q.splice(Math.min(3,this.q.length),0,it);}
      else if(r.l>=NEED){r.step=Math.min((r.step||0)+1,INT.length-1);r.due=Date.now()+INT[r.step]*DAY;}
      else{r.l++;if(r.l>=NEED){r.step=0;r.due=Date.now()+INT[0]*DAY;}else this.q.splice(Math.min(6,this.q.length),0,it);}
      save();
    }
    this.rev=false;if(this.onChange)this.onChange();
  }
  get typing(){return (state.srsMode||{})[this.key]!=="self";}
  set typing(v){state.srsMode[this.key]=v?"type":"self";save();}
  check(it,vals){
    const fields=this.fields(it).map((x,i)=>{const g=vals[i]||"",ng=norm(g),acc=x.accept.map(norm);
      const ok=!!ng&&acc.includes(ng),typo=!ok&&!!ng&&acc.some(a=>a.length>=4&&lev(a,ng)<=1);
      return {label:x.label,given:g,ok,typo,correct:x.show,all:x.all||"Pełna odpowiedź"};});
    return {ok:fields.every(x=>x.ok),fields};
  }
  render(el){
    this.el=el;const g=this.groups(),typing=this.typing;
    const foot=`<div class="pick"><button data-a="m-type" aria-pressed="${typing}">Wpisywanie</button><button data-a="m-self" aria-pressed="${!typing}">Samoocena</button></div>`;
    const info=`<div class="srsinfo"><span>W nauce <b>${g.prog.length}</b></span><span>Powtórki dziś <b>${g.rev.length}</b></span><span>Nauczone <b>${g.known.length+g.rev.length}</b></span><span>Czekają <b>${g.fresh.length}</b></span></div>`;
    let h="";
    if(this.extra)h+=`<span class="hint">Runda dodatkowa: odpowiedzi nie zmieniają postępu.</span>`;
    if(!this.q.length){
      const nd=this.nextDue();
      h+=`<div class="flash"><span class="base" style="font-size:1.8rem">${this.extra?"Koniec rundy":"Na dziś wszystko"}</span><span class="pl">${this.extra?"":nd<Infinity?"Następna powtórka: "+fmtDate(nd):"Jutro dojdą kolejne karty."}</span></div>
        <div class="btnrow deckbtns">${g.fresh.length?`<button class="btn" data-a="more">Dodaj ${Math.min(NEWMAX,g.fresh.length)} nowych kart</button>`:""}<button class="btn" data-a="extra">Runda dodatkowa</button>${this.extra?'<button class="btn" data-a="normal">Wróć do nauki</button>':""}</div>`;
    }else{
      const it=this.q[0],r=this.rec(it),review=!this.extra&&r&&r.l>=NEED,lv=r&&r.l<NEED?r.l:0;
      const tag=this.extra?"":review?`<span class="tagrev">powtórka</span>`:`<span class="dots" aria-label="${lv} z ${NEED} poprawnych">${[0,1,2].map(i=>`<i class="${i<lv?"on":""}"></i>`).join("")}</span>`;
      if(!typing){
        h+=`<div class="flash" data-a="flip" tabindex="0" role="button" aria-label="Odkryj kartę">${tag}${this.front(it)}${this.rev?this.back(it):'<span class="hint">Przypomnij sobie odpowiedź, potem dotknij karty</span>'}</div>`;
        h+=this.rev?`<div class="btnrow deckbtns"><button class="btn" data-a="no">Nie pamiętałem</button><button class="btn primary" data-a="yes">Pamiętałem</button></div>`
                   :`<div class="btnrow deckbtns"><button class="btn primary" data-a="flip">Pokaż odpowiedź</button></div>`;
      }else{
        const f=this.fields(it);
        h+=`<div class="flash typecard">${tag}${this.front(it)}`;
        if(!this.rev){
          h+=`<form class="typeform">${f.map((x,i)=>`<label class="tf" for="${this.key}-a${i}"><span>${x.label}</span><input id="${this.key}-a${i}" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="${i<f.length-1?"next":"done"}"></label>`).join("")}
            <div class="btnrow" style="justify-content:center"><button class="btn" type="button" data-a="dunno">Nie wiem</button><button class="btn primary" type="submit">Sprawdź</button></div></form>`;
        }else{
          h+=`<div class="tres">${this.result.fields.map(x=>`<div class="trow ${x.ok?"ok":"no"}"><small>${x.label}</small><span>${x.ok?"✓ ":"✗ "}${x.given?esc(x.given):"<i>brak odpowiedzi</i>"}</span>${x.ok?(norm(x.correct)!==norm(x.given)?`<span class="allm">${x.all}: <b>${x.correct}</b></span>`:""):`<span>Poprawnie: <b>${x.correct}</b></span>${x.typo?'<span class="hint">Prawie, to literówka.</span>':""}`}</div>`).join("")}</div>${this.extraBack(it)}`;
        }
        h+=`</div>`;
        if(this.rev)h+=this.result.ok?`<div class="btnrow deckbtns"><button class="btn primary" data-a="yes" data-next="1">Dalej</button></div>`
          :`<div class="btnrow deckbtns"><button class="btn primary" data-a="no" data-next="1">Dalej</button><button class="btn" data-a="yes">Policz jako dobrze</button></div>`;
      }
    }
    el.innerHTML=h+info+foot;
    if(this.touched){const inp=el.querySelector("input"),nx=el.querySelector("[data-next]"),card=el.querySelector(".flash");
      const up=()=>{try{card&&card.scrollIntoView({block:"start",behavior:"smooth"});}catch(e){}};
      try{if(inp)inp.focus();else{if(nx)nx.focus({preventScroll:true});setTimeout(up,60);setTimeout(up,450);}}catch(e){}}
    el.onclick=e=>{
      const sb=e.target.closest("[data-say]");if(sb){speak(sb.dataset.say);return;}
      const a=e.target.closest("[data-a]");if(!a)return;
      const k=a.dataset.a;this.touched=true;
      if(k==="m-type"||k==="m-self"){this.typing=k==="m-type";this.rev=false;this.render(el);return;}
      if(k==="flip"){if(!this.rev){this.rev=true;this.render(el);}return;}
      if(k==="dunno"){this.result=this.check(this.q[0],[]);this.rev=true;this.render(el);return;}
      if(k==="yes"||k==="no"){this.answer(k==="yes");this.render(el);return;}
      if(k==="more"){this.more();this.render(el);return;}
      if(k==="extra"){this.buildExtra();this.render(el);return;}
      if(k==="normal"){this.build();this.render(el);}
    };
    el.onsubmit=e=>{e.preventDefault();this.touched=true;
      this.result=this.check(this.q[0],[...el.querySelectorAll(".typeform input")].map(i=>i.value));this.rev=true;this.render(el);};
    el.onkeydown=e=>{
      if(e.target.tagName==="INPUT"&&e.key==="Enter"){const ins=[...el.querySelectorAll(".typeform input")],i=ins.indexOf(e.target);if(i<ins.length-1){e.preventDefault();ins[i+1].focus();}return;}
      if(e.target.dataset&&e.target.dataset.a==="flip"&&(e.key==="Enter"||e.key===" ")){e.preventDefault();if(!this.rev){this.rev=true;this.render(el);}}
    };
  }
}
const srsHint=`Codziennie dochodzi do ${NEWMAX} nowych kart. Karta jest nauczona po ${NEED} poprawnych odpowiedziach z rzędu, potem wraca na powtórkę po 3, 7, 21 i 60 dniach. Pomyłka cofa ją do nauki.`;
const VACC={"Have you ever…?":["czy kiedykolwiek","czy zdarzyło ci się kiedyś","czy kiedyś"],"I don't know if…":["nie wiem czy"],"I've been to Germany.":["byłem w Niemczech","byłam w Niemczech"],
  "Copilot hasn't been supported for two years.":["Copilot nie jest wspierany od dwóch lat","Copilot nie jest wspierany od 2 lat"],"me neither":["ja też nie","ja również nie"],"slowly but surely":["powoli ale pewnie","powoli ale skutecznie"]};
Object.assign(VACC,VACC2);
const VPRIO="be have do go get make say see come take know think give find tell buy eat drink write read leave feel put bring begin keep hear run pay meet sit stand lose speak send spend sleep forget understand".split(" ");
const VERBS_ORD=VERBS.slice().sort((a,b)=>{const x=VPRIO.indexOf(a[0]),y=VPRIO.indexOf(b[0]);return (x<0?99:x)-(y<0?99:y);});
const v3=v=>`${v[0]}, ${v[1].replace(" / ",", ")}, ${v[2]}`;
let vocabDeck,verbDeck,vMode="cards",vDir="en",vt=null;
function vStats(){const n=vocabDeck.learnedCount();$("vLabel").textContent=`${n} / ${VOCAB.length}`;$("vBar").style.width=(n/VOCAB.length*100)+"%";}
function vRender(){
  document.querySelectorAll("#vmode button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.m===vMode));
  const box=$("vbox");
  if(vMode==="cards"){
    box.innerHTML=`<div id="vdeck" class="stack" style="gap:12px"></div><div class="pick" id="vdir"><button data-d="en" aria-pressed="${vDir==="en"}">angielski → polski</button><button data-d="pl" aria-pressed="${vDir==="pl"}">polski → angielski</button></div><p class="hint">${srsHint}</p>`;
    vocabDeck.render($("vdeck"));
  }else if(vMode==="test"){
    if(!vt){const qs=shuffle(VOCAB).slice(0,10).map(v=>({v,opts:shuffle([v,...shuffle(VOCAB.filter(x=>x!==v)).slice(0,2)])}));vt={qs,i:0,score:0};}
    if(vt.i>=vt.qs.length){box.innerHTML=`<div class="card"><span class="label">Test słówek · wynik</span><span class="score">${vt.score}/${vt.qs.length}</span><p>${vt.score===vt.qs.length?"Wszystko dobrze.":"Słówka, z którymi miałeś problem, powtórz w fiszkach."}</p><div class="btnrow"><button class="btn primary" id="vretry">Nowy test</button></div></div>`;return;}
    const q=vt.qs[vt.i];
    box.innerHTML=`<div class="card"><div class="qmeta"><span>Słówko ${vt.i+1}/${vt.qs.length}</span><span>Punkty: ${vt.score}</span></div>
      <div class="qtext">${q.v[0]}</div><span class="hint">Wybierz tłumaczenie</span>
      <div class="opts">${q.opts.map((o,k)=>`<button class="opt" data-k="${k}">${o[1]}</button>`).join("")}</div><div id="vfb"></div></div>`;
  }else{
    box.innerHTML=`<div class="vlist">${VOCAB.map(v=>{const r=vocabDeck.rec(v);const tag=vocabDeck.learned(v)?'<span class="known-tag">nauczone</span>':r&&r.l?`<span class="hint">${r.l}/${NEED}</span>`:"";
      return `<div class="vrow"><div class="top"><b>${v[0]}</b>${tag}</div><span>${v[1]}</span><div class="vex"><span>${v[2]}</span><i>${v[3]}</i></div>${v[4]?`<span class="vnote">${v[4]}</span>`:""}${canSay?`<div class="says">${sayBtn(v[0])}${sayBtn(v[2],"przykład")}</div>`:""}</div>`;}).join("")}</div>`;
  }
}
$("vmode").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;vMode=b.dataset.m;if(vMode==="test")vt=null;if(vMode==="cards"&&!vocabDeck.extra)vocabDeck.build();vRender();});
$("vbox").addEventListener("click",e=>{
  const t=e.target;
  if(vMode!=="cards"){const sb=t.closest("[data-say]");if(sb){speak(sb.dataset.say);return;}}
  const d=t.closest("#vdir [data-d]");if(d){vDir=d.dataset.d;vocabDeck.rev=false;vRender();return;}
  if(t.id==="vretry"){vt=null;vRender();return;}
  const o=t.closest(".opt");
  if(o&&!o.disabled&&vMode==="test"){
    const q=vt.qs[vt.i],pick=q.opts[+o.dataset.k],ok=pick===q.v;
    document.querySelectorAll("#vbox .opt").forEach((x,k)=>{x.disabled=true;if(q.opts[k]===q.v)x.classList.add("right");});
    if(!ok)o.classList.add("wrong");else vt.score++;
    $("vfb").innerHTML=`<div class="fb ${ok?"":"no"}"><b>${ok?"Dobrze.":"Poprawnie: "+q.v[1]+"."}</b> ${q.v[2]} <span class="hint">(${q.v[3]})</span></div><div class="btnrow" style="margin-top:12px"><button class="btn primary" id="vnext">${vt.i+1<vt.qs.length?"Dalej":"Zobacz wynik"}</button></div>`;
    const n=$("vnext");n.onclick=()=>{vt.i++;vRender();};try{n.focus({preventScroll:true});}catch(e){}
  }
});
function renderVerbStats(){
  const n=verbDeck.learnedCount();
  $("verbLabel").textContent=`${n} / ${VERBS.length}`;$("verbBar").style.width=(n/VERBS.length*100)+"%";
  document.querySelector("#verbtable tbody").innerHTML=VERBS.map(v=>`<tr><td class="${verbDeck.learned(v)?"known":""}">${sayMini(v3(v))} ${v[0]}</td><td>${v[1]}</td><td>${v[2]}</td><td>${v[3]}</td></tr>`).join("");
}
function setCards(c){document.querySelectorAll("#cardset button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.c===c));$("cards-v").hidden=c!=="v";$("cards-c").hidden=c!=="c";
  if(c==="v"){if(vMode==="cards"&&!vocabDeck.extra)vocabDeck.build();vRender();}else{if(!verbDeck.extra)verbDeck.build();verbDeck.render($("verbdeck"));}}
$("cardset").addEventListener("click",e=>{const b=e.target.closest("button");if(b)setCards(b.dataset.c);});

/* ===== notes ===== */
function renderNotes(){
  $("lessons").innerHTML=LESSONS.map(L=>`<div class="lesson"><span class="ldate">Lekcja ${L.date}</span>
   ${L.items.map(it=>`<div class="card" style="gap:12px"><h3>${it.t}</h3>
     <div class="box" style="gap:6px"><span class="label">Na tablicy</span><div class="board">${it.board}</div></div>
     <div class="lbody">${it.body.map(p=>`<p>${p}</p>`).join("")}</div>
     ${it.ex?`<div class="box" style="gap:8px"><span class="label">Przykłady</span>${it.ex.map(e=>`<div class="ex"><b>${e[0]}</b><span>${e[1]}</span></div>`).join("")}</div>`:""}
     ${it.mis?`<div class="box" style="gap:4px"><span class="label">Typowe błędy</span><div class="mist">${it.mis.map(m=>`<div class="mrow"><span class="bad">${m[0]}</span><span class="good">${m[1]}</span><span class="note">${m[2]}</span></div>`).join("")}</div></div>`:""}
     ${it.say&&canSay?`<div class="box" style="gap:8px"><span class="label">Posłuchaj</span><div class="says">${it.say.map(w=>`<button class="say" data-say="${esc(w)}">${w}</button>`).join("")}</div></div>`:""}
   </div>`).join("")}</div>`).join("");
  $("formcards").innerHTML=FORMS.map(f=>`<div class="formcard">
    <div class="formhead"><span class="big">${f[0]}.</span><h3>${f[1]}</h3><span class="chip k-v">${f[2]}</span></div>
    <span class="label">Kiedy jej używamy</span><ul>${f[3].map(x=>`<li>${x}</li>`).join("")}</ul>
    <span class="${f[0]==="1"?"hint":"never"}">${f[4]}</span></div>`).join("");
  $("decide").innerHTML=DECIDE.map(d=>`<tr><td>${d[0]}</td><td><span class="chip k-v">${d[1]}</span></td><td>${d[2]}</td></tr>`).join("");
  $("gloss").innerHTML=GLOSS.map(g=>`<div class="vrow"><b>${g[0]}</b><span>${g[1]}</span><span class="hint">${g[2]}</span></div>`).join("");
  if($("mapTenses"))$("mapTenses").innerHTML=MAP.map(m=>`<div class="box" style="gap:6px"><span class="label">${m[0]} · ${m[1]}</span><div class="frow"><span class="sign">+</span>${sent(m[2])}</div><div class="frow"><span class="sign">?</span>${sent(m[3])}</div></div>`).join("");
}
function setNotes(n){document.querySelectorAll("#noteset button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.n===n));$("notes-l").hidden=n!=="l";$("notes-f").hidden=n!=="f";$("notes-t").hidden=n!=="t";$("notes-p").hidden=n!=="p";$("notes-r").hidden=n!=="r";$("notes-z").hidden=n!=="z";if(n==="t")renderGuide();if(n==="r")renderPrep();if(n==="z")renderPron();}
$("noteset").addEventListener("click",e=>{const b=e.target.closest("button");if(b)setNotes(b.dataset.n);});
$("lessons").addEventListener("click",e=>{const b=e.target.closest("[data-say]");if(b)speak(b.dataset.say);});
$("lessonQuiz").onclick=()=>{startLevel("L",nextLvl("L"));show("quiz");};

/* ===== przewodnik po czasach ===== */
/* oś czasu: kind = habit | now | past | pastprog | perfect | future */
const TENSES=[
 {id:"ps",name:"Present Simple",short:"zwyczaj, fakt",week:1,kind:"habit",
  po:"Mówi, jak jest zwykle albo zawsze. To zdjęcie całego Twojego życia, a nie jednej chwili.",
  when:["Zwyczaje i rutyna: I run three times a week.","Fakty i rzeczy stałe: My brother lives in Kraków.","Czasowniki stanu (like, know, want, need), nawet gdy chodzi o teraz: I know the answer.","Rozkłady jazdy i program: The train leaves at 8."],
  f:[["+",[S("She","s"),S("works","v")]],["−",[S("She","s"),S("doesn't","a"),S("work","v")]],["?",[S("Does","a"),S("she","s"),S("work?","v")]]],
  why:"Nie mówi, co dzieje się w tej chwili. Mówi, co jest prawdą ogólnie. Dlatego „I work in IT” to zawód, a nie to, co robisz teraz.",
  err:["He work in IT.","He works in IT.","Przy he / she / it zawsze -s."]},
 {id:"pc",name:"Present Continuous",short:"teraz, tymczasowo",week:3,kind:"now",
  po:"Mówi o czymś, co jest w trakcie: teraz albo w tym okresie. To kadr z filmu, który ma początek i koniec.",
  when:["Dzieje się w tej chwili: I'm cooking. Can I call you back?","Sytuacja tymczasowa: I'm working from home this week.","Zmiana, trend: Prices are going up.","Umówione plany na przyszłość (tydzień 10): I'm meeting Anna tomorrow."],
  f:[["+",[S("She","s"),S("is","a"),S("working","v")]],["−",[S("She","s"),S("isn't","a"),S("working","v")]],["?",[S("Is","a"),S("she","s"),S("working?","v")]]],
  why:"Polskie „pracuję” ma dwa znaczenia: w ogóle i teraz. Angielski je rozdziela, a Continuous to to drugie.",
  err:["I am knowing it.","I know it.","Czasowniki stanu nie biorą -ing."]},
 {id:"pas",name:"Past Simple",short:"skończona przeszłość",week:5,kind:"past",
  po:"Mówi o czymś, co się wydarzyło i skończyło. To zamknięta szuflada: sprawa odcięta od teraz.",
  when:["Skończone zdarzenie, zwykle wiadomo kiedy: I called him yesterday.","Opowieść krok po kroku: I opened the door and smiled.","Dawny stan lub zwyczaj: When I was a child, I played football."],
  f:[["+",[S("She","s"),S("worked","v")]],["−",[S("She","s"),S("didn't","a"),S("work","v")]],["?",[S("Did","a"),S("she","s"),S("work?","v")]]],
  why:"Słowa yesterday, last week, ago, in 2020 zamykają szufladę. Jeśli takie słowo jest w zdaniu, to prawie zawsze Past Simple.",
  err:["Did you went?","Did you go?","Po did zawsze 1. forma."]},
 {id:"pac",name:"Past Continuous",short:"w trakcie, w przeszłości",week:null,kind:"pastprog",
  po:"Mówi o czymś, co trwało w danym momencie w przeszłości. Najczęściej jako tło, które przerywa krótkie zdarzenie.",
  when:["Tło opowieści przerwane zdarzeniem: I was cooking when you called.","Co robiłeś o konkretnej godzinie: At 8 pm I was watching TV.","Dwie rzeczy trwające równocześnie: She was reading while I was working."],
  f:[["+",[S("She","s"),S("was","a"),S("working","v")]],["−",[S("She","s"),S("wasn't","a"),S("working","v")]],["?",[S("Was","a"),S("she","s"),S("working?","v")]]],
  why:"To Present Continuous przesunięty w przeszłość: was / were zamiast am / is / are. Długa czynność w tle to Continuous, krótka, która ją przerwała, to Past Simple.",
  err:["When you called, I cooked.","When you called, I was cooking.","Czynność w trakcie → was / were + -ing."]},
 {id:"pp",name:"Present Perfect",short:"most: przeszłość → teraz",week:11,kind:"perfect",
  po:"Łączy przeszłość z teraz. Nie mówisz kiedy, bo liczy się doświadczenie albo skutek, który widać teraz.",
  when:["Doświadczenie życiowe: I've been to Germany. Have you ever…?","Skutek widoczny teraz: I've lost my keys (i nie mam ich).","Coś trwa do teraz: I've lived here for ten years.","Okres, który jeszcze trwa: I've had three coffees today."],
  f:[["+",[S("She","s"),S("has","a"),S("worked","v")]],["−",[S("She","s"),S("hasn't","a"),S("worked","v")]],["?",[S("Has","a"),S("she","s"),S("worked?","v")]]],
  why:"W polskim nie ma takiego czasu. Tłumaczymy go czasem przeszłym („byłem”) albo teraźniejszym („mieszkam tu od…”), i stąd biorą się błędy.",
  err:["I have seen him yesterday.","I saw him yesterday.","Podany moment w przeszłości → Past Simple."]},
 {id:"fut",name:"will / going to",short:"przyszłość",week:9,kind:"future",
  po:"Angielski nie ma jednego czasu przyszłego. Wybór zależy od tego, kiedy podjąłeś decyzję.",
  when:["will: decyzja w tej chwili, obietnica, opinia: I'll answer it. I think it will rain.","going to: plan podjęty wcześniej: I'm going to buy a car.","going to: widać dowód: Look at the clouds! It's going to rain.","Present Continuous: umówione spotkanie: I'm seeing the dentist on Friday."],
  f:[["+",[S("She","s"),S("will","a"),S("work","v")]],["+",[S("She","s"),S("is going to","a"),S("work","v")]],["?",[S("Will","a"),S("she","s"),S("work?","v")]]],
  why:"Pytanie kontrolne: decyduję teraz (will) czy to już mój plan (going to)? Po obu zawsze 1. forma czasownika.",
  err:["When I will finish, I'll call you.","When I finish, I'll call you.","Po when i if w znaczeniu przyszłym → Present Simple."]}
];
const TENSE_BY_WEEK={1:"ps",3:"pc",5:"pas",6:"pas",9:"fut",11:"pp"};

const ONE=[
 ["ps","I work in IT.","Pracuję w IT (to mój zawód, tak jest zawsze)."],
 ["pc","I'm working now. Can I call you later?","Pracuję teraz (w tej chwili). Mogę oddzwonić później?"],
 ["pc","I'm working from home this week.","W tym tygodniu pracuję z domu (tymczasowo)."],
 ["pas","I worked late yesterday.","Wczoraj pracowałem do późna (zamknięta sprawa, wiadomo kiedy)."],
 ["pac","I was working when you called.","Pracowałem, kiedy zadzwoniłeś (byłem w trakcie, telefon to przerwał)."],
 ["pp","I've worked here for six years.","Pracuję tu od sześciu lat (zaczęło się dawno i trwa do teraz)."],
 ["pp","I've worked in three companies.","Pracowałem w trzech firmach (doświadczenie, bez podawania kiedy)."],
 ["fut","I'll work on Saturday if you need me.","Popracuję w sobotę, jeśli mnie potrzebujesz (decyzja teraz)."],
 ["fut","I'm going to work less next year.","W przyszłym roku zamierzam mniej pracować (plan)."]
];

const PAIRS=[
 {t:"Present Simple czy Present Continuous?",q:"Czy to jest zwykle i zawsze, czy w trakcie i tymczasowo?",
  a:["ps","I live in Elbląg.","Mieszkam w Elblągu (na stałe)."],b:["pc","I'm living with my parents this month.","W tym miesiącu mieszkam u rodziców (tymczasowo)."]},
 {t:"Past Simple czy Present Perfect?",q:"Czy podajesz kiedy (yesterday, in 2020)? Jeśli tak, Past Simple. Jeśli nie, a liczy się doświadczenie lub skutek teraz, Present Perfect.",
  a:["pas","I lost my keys yesterday.","Zgubiłem klucze wczoraj (opowiadam, co się stało)."],b:["pp","I've lost my keys.","Zgubiłem klucze (i teraz ich nie mam, pomóż mi szukać)."]},
 {t:"Past Simple czy Past Continuous?",q:"Czy to krótkie zdarzenie, czy coś, co trwało w tle?",
  a:["pas","I cooked dinner and watched a film.","Ugotowałem obiad i obejrzałem film (jedno po drugim)."],b:["pac","I was cooking dinner when the phone rang.","Gotowałem obiad, kiedy zadzwonił telefon (gotowanie trwało, telefon je przerwał)."]},
 {t:"will czy going to?",q:"Czy decydujesz teraz, czy to już Twój plan?",
  a:["fut","The phone is ringing. I'll answer it.","Telefon dzwoni. Odbiorę (decyduję teraz)."],b:["fut","I'm going to answer all emails tomorrow.","Jutro zamierzam odpisać na wszystkie maile (plan)."]},
 {t:"Present Simple czy Present Perfect przy „od kiedy”?",q:"Coś zaczęło się w przeszłości i trwa do teraz? Po polsku czas teraźniejszy, po angielsku Present Perfect.",
  a:["ps","I live here.","Mieszkam tu (fakt, bez „od kiedy”)."],b:["pp","I've lived here since 2019.","Mieszkam tu od 2019 (trwa do teraz)."]}
];

const SIGNALS=[
 ["every day, usually, often, always, never, on Mondays","ps"],
 ["now, right now, at the moment, Look!, Listen!","pc"],
 ["this week, these days, today (tymczasowo)","pc"],
 ["yesterday, last week, ago, in 2020, when I was a child","pas"],
 ["when + krótkie zdarzenie, while, at 8 pm yesterday","pac"],
 ["ever, never (całe życie), just, already, yet","pp"],
 ["for + okres, since + moment, How long…?","pp"],
 ["I think…, probably, I promise","fut"],
 ["tomorrow, next week, soon","fut"]
];

const TREE={
 start:{q:"Kiedy dzieje się to, o czym mówisz?",o:[["Ogólnie albo teraz","now"],["W przeszłości","past"],["Zaczęło się wcześniej i trwa albo ma skutek teraz","pp"],["W przyszłości","fut"]]},
 now:{q:"Co dokładnie chcesz powiedzieć?",o:[["Zwyczaj, fakt, coś stałego","=ps"],["Dzieje się w tej chwili albo tymczasowo","=pc"],["Wiem, lubię, chcę, potrzebuję (stan)","=ps:stan"]]},
 past:{q:"Jak to wyglądało?",o:[["Skończone zdarzenie i wiadomo albo ważne kiedy","=pas"],["Trwało w tle, gdy coś się wydarzyło","=pac"],["Nie mówię kiedy, liczy się doświadczenie albo skutek teraz","=pp"]]},
 pp:{q:"Co chcesz podkreślić?",o:[["Jak długo to trwa (for, since)","=pp"],["Że coś się stało i widać skutek teraz","=pp"],["Że coś robiłem kiedyś w życiu","=pp"]]},
 fut:{q:"Na jakiej podstawie mówisz o przyszłości?",o:[["Decyduję teraz, obiecuję, przypuszczam","=fut:will"],["To mój plan albo widzę dowód","=fut:going"],["Umówione spotkanie z godziną lub datą","=pc:plan"],["Rozkład jazdy, program","=ps:plan"]]}
};
const TREE_NOTE={stan:"Czasowniki stanu (know, like, want, need) zostają w Present Simple, nawet gdy chodzi o teraz.",
 will:"Użyj will: I'll call you tonight.",going:"Użyj going to: I'm going to buy a car.",
 plan:"Present Continuous dla umówionych spotkań: I'm meeting Anna at six.",
 "ps:plan":"Present Simple dla rozkładów: The train leaves at 8."};

function tline(kind){
  const now=150,L=`<line x1="10" y1="22" x2="290" y2="22" stroke="var(--line)" stroke-width="2"/><line x1="${now}" y1="12" x2="${now}" y2="32" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="3 3"/>`
   +`<text x="${now}" y="44" text-anchor="middle" font-size="10" fill="var(--muted)">teraz</text><text x="12" y="44" font-size="10" fill="var(--muted)">przeszłość</text><text x="288" y="44" text-anchor="end" font-size="10" fill="var(--muted)">przyszłość</text>`;
  const a="var(--accent)";let m="";
  if(kind==="habit")[30,70,110,150,190,230,270].forEach(x=>m+=`<circle cx="${x}" cy="22" r="4.5" fill="${a}"/>`);
  if(kind==="now")m=`<rect x="122" y="16" width="56" height="12" rx="6" fill="${a}"/>`;
  if(kind==="past")m=`<circle cx="70" cy="22" r="6" fill="${a}"/>`;
  if(kind==="pastprog")m=`<rect x="40" y="16" width="70" height="12" rx="6" fill="${a}" opacity=".45"/><line x1="82" y1="8" x2="82" y2="36" stroke="var(--bad)" stroke-width="2.5"/>`;
  if(kind==="perfect")m=`<line x1="60" y1="22" x2="${now-6}" y2="22" stroke="${a}" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="22" r="5" fill="${a}"/><path d="M ${now-10} 15 L ${now} 22 L ${now-10} 29 Z" fill="${a}"/>`;
  if(kind==="future")m=`<circle cx="230" cy="22" r="6" fill="${a}"/>`;
  return `<svg class="tl" viewBox="0 0 300 48" role="img" aria-label="oś czasu">${L}${m}</svg>`;
}
const tById=id=>TENSES.find(t=>t.id===id);
function weekTag(t){
  if(t.week==null)return `<span class="wtag later">poza planem, na później</span>`;
  const cw=curWeek();
  return `<button class="wtag ${t.week>cw?"later":""}" data-gw="${t.week}">tydzień ${t.week+1}${t.week>cw?" · przed Tobą":""}</button>`;
}
let treeAt="start",treePath=[];
function renderTree(){
  const el=$("gtree");if(!el)return;
  if(treeAt.startsWith("=")){
    const [id,note]=treeAt.slice(1).split(":"),t=tById(id);
    el.innerHTML=`<div class="tres2"><span class="label">Twój czas</span><b class="tname">${t.name}</b>${tline(t.kind)}<p>${t.po}</p>${note&&TREE_NOTE[note==="plan"&&id==="ps"?"ps:plan":note]?`<p class="hint">${TREE_NOTE[note==="plan"&&id==="ps"?"ps:plan":note]}</p>`:""}
      <div class="btnrow"><button class="btn primary" data-gt="#g-${t.id}">Zobacz kartę czasu</button><button class="btn" data-tree="reset">Od nowa</button></div></div>`;
    return;
  }
  const n=TREE[treeAt];
  el.innerHTML=`<span class="label">Krok ${treePath.length+1}</span><b class="tq">${n.q}</b><div class="opts">${n.o.map(o=>`<button class="opt" data-tree="${o[1]}">${o[0]}</button>`).join("")}</div>
    ${treePath.length?'<div><button class="linkbtn" data-tree="back">Wstecz</button></div>':""}`;
}
function renderGuide(){
  const el=$("guide");if(!el)return;
  const ex=(id,en,pl)=>{const t=tById(id);return `<div class="gex"><span class="gtag">${t.name}</span><b>${en} ${sayMini(en)}</b><span>${pl}</span></div>`;};
  el.innerHTML=`
   <p>Każdy tydzień w planie tłumaczy jeden czas osobno. Tutaj widzisz je wszystkie obok siebie: po co jest każdy, czym różnią się te, które łatwo pomylić, i jak wybrać właściwy.</p>
   <section class="gsec"><h2>Mapa czasów</h2><p class="hint">Gdzie na osi czasu leży to, o czym mówi każdy czas. Dotknij nazwy, żeby przejść do jego karty.</p>
     <div class="gmap">${TENSES.map(t=>`<button class="gmaprow" data-gt="#g-${t.id}"><span class="gmn"><b>${t.name}</b><small>${t.short}</small></span>${tline(t.kind)}</button>`).join("")}</div></section>
   <section class="gsec"><h2>Który czas wybrać?</h2><p class="hint">Odpowiedz na dwa pytania o to, co chcesz powiedzieć.</p><div class="card" id="gtree" style="gap:12px"></div></section>
   <section class="gsec"><h2>Jeden czasownik, różne czasy</h2><p class="hint">Ten sam czasownik <i>work</i>, a za każdym razem zdanie znaczy coś innego.</p>
     <div class="gone">${ONE.map(o=>ex(o[0],o[1],o[2])).join("")}</div></section>
   <section class="gsec"><h2>Pary, które się mylą</h2>
     ${PAIRS.map(p=>`<div class="card gpair"><h3>${p.t}</h3><p class="hint">${p.q}</p><div class="gpairs">${ex(...p.a)}${ex(...p.b)}</div></div>`).join("")}</section>
   <section class="gsec"><h2>Słowa-sygnały</h2><p class="hint">Te słowa zwykle podpowiadają czas. To wskazówka, a nie żelazna reguła.</p>
     <div class="tablewrap"><table><thead><tr><th>Słowa w zdaniu</th><th>Zwykle</th></tr></thead><tbody>${SIGNALS.map(s=>`<tr><td>${s[0]}</td><td><span class="chip k-a">${tById(s[1]).name}</span></td></tr>`).join("")}</tbody></table></div></section>
   <section class="gsec"><h2>Karty czasów</h2>
     ${TENSES.map(t=>`<div class="card gcard" id="g-${t.id}"><div class="ghead"><h3>${t.name}</h3>${weekTag(t)}</div>${tline(t.kind)}
       <p><b>Po co:</b> ${t.po}</p>
       <div class="box" style="gap:6px"><span class="label">Kiedy używamy</span><ul class="rules">${t.when.map(w=>`<li>${w}</li>`).join("")}</ul></div>
       <div class="box" style="gap:8px"><span class="label">Budowa</span><div class="formula">${t.f.map(f=>`<div class="frow"><span class="sign">${f[0]}</span>${sent(f[1])}</div>`).join("")}</div></div>
       <div class="box" style="gap:6px"><span class="label">Dlaczego tak</span><p>${t.why}</p></div>
       <div class="box" style="gap:4px"><span class="label">Typowy błąd</span><div class="mrow"><span class="bad">${t.err[0]}</span><span class="good">${t.err[1]}</span><span class="note">${t.err[2]}</span></div></div>
     </div>`).join("")}</section>`;
  renderTree();
}
document.addEventListener("click",e=>{if(!e.target.closest)return;
  const g=e.target.closest("[data-gloss]");if(g){show("notes");setNotes("p");return;}
  const pg=e.target.closest("[data-prepguide]");if(pg){show("notes");setNotes("r");return;}
  const zg=e.target.closest("[data-pronguide]");if(zg){show("notes");setNotes("z");return;}
  const sb=e.target.closest("[data-step]");if(sb&&!sb.closest("#weeks")){const [w,k]=sb.dataset.step.split(":");startStep(w,+k);show("quiz");}});
function goGuide(anchor){show("notes");setNotes("t");if(anchor)setTimeout(()=>{const a=document.querySelector(anchor);if(a)try{a.scrollIntoView({block:"start"});}catch(e){}},80);}
document.addEventListener("click",e=>{
  const t=e.target.closest&&e.target.closest("[data-tree],[data-gt],[data-gw],[data-guide]");if(!t)return;
  if(t.dataset.tree){const v=t.dataset.tree;
    if(v==="reset"){treeAt="start";treePath=[];}else if(v==="back"){treeAt=treePath.pop()||"start";}else{treePath.push(treeAt);treeAt=v;}
    renderTree();return;}
  if(t.dataset.gt){const a=document.querySelector(t.dataset.gt);if(a)try{a.scrollIntoView({block:"start"});}catch(e){}return;}
  if(t.dataset.gw){const w=t.dataset.gw;show("plan");const d=$("w"+w);if(d){d.open=true;d.scrollIntoView({block:"start"});}return;}
  if(t.dataset.guide){goGuide("#g-"+t.dataset.guide);}
});

/* ===== today ===== */
function renderToday(){
  if(!vocabDeck)return;
  const cw=curWeek(),w=WEEKS[cw],sid=String(cw),d=dailyItems(),done=state.day.d===today()&&state.day.done,all=lvDone(sid)===LV.length,ns=nextStep(sid);
  const st=state.streak,live=st.n>0&&(st.last===today()||st.last===yesterday());
  $("today").innerHTML=`
   ${live?`<div class="streakrow"><span class="streak">${st.n}</span><span class="hint">${st.n===1?"dzień":"dni"} nauki z rzędu</span></div>`:""}
   <div class="tcard now"><span class="label">Teraz przerabiasz</span><h2>Tydzień ${cw+1}: ${w.title}</h2><span class="hint">${w.sub}</span>
     ${STEPS[sid]?`<div class="trowline"><span>Zaliczone kroki</span><b>${stepsDone(sid)} / ${STEPS[sid].length}</b></div>`:""}
     <div class="trowline"><span>Test modułu: zaliczone poziomy</span><b>${lvDone(sid)} / ${LV.length}</b></div>
     <div class="btnrow"><button class="btn" data-t="read">Czytaj wyjaśnienie</button>${ns>=0?`<button class="btn primary" data-t="step:${ns}">Krok ${ns+1}: ${STEPS[sid][ns].t}</button>`:all?"":`<button class="btn primary" data-t="level">Test modułu: ${LVN[nextLvl(sid)]}</button>`}</div></div>
   <div class="tcard"><span class="label">Dzisiejsza sesja</span>
     <div class="trowline"><span>Powtórka Twoich błędów</span><b>${d.miss}</b></div>
     <div class="trowline"><span>Zadania z tygodnia ${cw+1}</span><b>${d.cur}</b></div>
     <div class="trowline"><span>Powtórka wcześniejszych tygodni</span><b>${d.old}</b></div>
     <div class="btnrow"><button class="btn primary" data-t="session">${done?"Zrób jeszcze jedną sesję":"Zacznij sesję"}</button>${done?'<span class="donetag">Dzisiejsza sesja zrobiona</span>':""}</div></div>
   <div class="tcard"><span class="label">Fiszki na dziś</span>
     <div class="trowline"><span>Słówka z lekcji</span><b>${vocabDeck.todo()}</b></div>
     <div class="trowline"><span>Czasowniki nieregularne</span><b>${verbDeck.todo()}</b></div>
     <div class="btnrow"><button class="btn" data-t="cv">Słówka</button><button class="btn" data-t="cc">Czasowniki</button></div></div>
   ${Object.keys(state.wrev).length?`<div class="tcard"><span class="label">Utrwalanie zaliczonych tygodni</span>
     ${Object.keys(state.wrev).sort((a,b)=>a-b).map(s=>{const r=state.wrev[s],days=Math.ceil((r.due-Date.now())/864e5);
       return `<div class="trowline"><span>Tydzień ${+s+1}: ${WEEKS[s].title}</span><b>${r.done?"utrwalony":wrevDue(s)?"dziś":days<=1?"jutro":"za "+days+" dni"}</b></div>`+(wrevDue(s)?`<div class="btnrow"><button class="btn primary" data-t="wrev:${s}">Powtórka tygodnia ${+s+1} (${r.s+1} z ${WSTEP.length})</button></div>`:"");}).join("")}
     <span class="hint">Zaliczony tydzień wraca na krótki test po 2, 7 i 21 dniach. Dopiero po trzech zaliczonych powtórkach jest utrwalony.</span></div>`:""}
   ${missIds().length?`<div class="tcard"><span class="label">Twoje błędy</span>
     <div class="trowline"><span>Do powtórki dziś</span><b>${missDue().length}</b></div>
     <div class="trowline"><span>Czekają na kolejny termin</span><b>${missIds().length-missDue().length}</b></div>
     <span class="hint">Pytanie z błędem wraca tego samego dnia, a potem po 1, 3 i 7 dniach. Znika po czterech poprawnych odpowiedziach.</span>
     ${missDue().length?'<div class="btnrow"><button class="btn" data-t="miss">Powtórz dzisiejsze błędy</button></div>':""}</div>`:""}
   ${typeof journalTodayCard==="function"?journalTodayCard():""}
   <p class="hint" id="sync">${syncText()}</p>
   ${ttsChecked&&!canSay?'<p class="hint">Odsłuch wymowy nie jest dostępny w tym widoku. Powinien działać po otwarciu tej strony w przeglądarce Chrome.</p>':""}`;
}
$("today").addEventListener("click",e=>{const b=e.target.closest("[data-t]");if(!b)return;const k=b.dataset.t,cw=curWeek(),sid=String(cw);
  if(k==="read"){show("plan");const d=$("w"+cw);d.open=true;d.scrollIntoView({block:"start"});}
  else if(k==="level"){startLevel(sid,nextLvl(sid));show("quiz");}
  else if(k.startsWith("step:")){startStep(sid,+k.slice(5));show("quiz");}
  else if(k==="session"){startDaily();show("quiz");}
  else if(k==="miss"){startMiss();show("quiz");}
  else if(k.startsWith("wrev:")){startWeekReview(k.slice(5));show("quiz");}
  else if(k==="cv"){show("cards");setCards("v");}
  else if(k==="cc"){show("cards");setCards("c");}
  else if(k==="think")show("think");
});

/* ===== keep the active input visible above the on-screen keyboard ===== */
function revealInput(t){if(!t||!((t.tagName==="INPUT"&&t.type==="text")||t.tagName==="TEXTAREA"))return;try{t.scrollIntoView({block:"center",behavior:"smooth"});}catch(e){}}
document.addEventListener("focusin",e=>{const t=e.target;setTimeout(()=>revealInput(t),250);setTimeout(()=>revealInput(document.activeElement===t?t:null),700);});
if(window.visualViewport)window.visualViewport.addEventListener("resize",()=>revealInput(document.activeElement));

/* ===== tabs and boot ===== */
const TABS=["today","think","plan","quiz","cards","notes"];
let curTab="today";
function show(name){
  curTab=name;
  document.querySelectorAll("[data-tab]").forEach(b=>b.setAttribute("aria-selected",b.dataset.tab===name));
  TABS.forEach(n=>$("view-"+n).hidden=n!==name);
  $("top").hidden=name==="quiz"||name==="cards"||name==="think";
  if(name==="today")renderToday();
  if(name==="think"&&typeof renderThink==="function")renderThink();
  if(name==="notes"&&!$("notes-t").hidden)renderGuide();
  if(name==="cards")setCards($("cards-c").hidden?"v":"c");
  window.scrollTo(0,0);
}
document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>show(b.dataset.tab));
function boot(){
  (state.customVocab||[]).forEach(v=>{if(Array.isArray(v)&&v[0]&&!VOCAB.some(x=>x[0]===v[0]))VOCAB.push(v);});
  vocabDeck=new Deck({key:"vocab",items:VOCAB,id:v=>v[0],legacy:state.vknown||[],
    front:v=>`<span class="vfront">${vDir==="en"?v[0]:v[1]}</span>`,
    back:v=>`<span class="vback">${vDir==="en"?v[1]:v[0]}</span><div class="vex"><span>${v[2]}</span><i>${v[3]}</i></div>${v[4]?`<span class="vnote">${v[4]}</span>`:""}<div class="says">${sayBtn(v[0])}${sayBtn(v[2],"przykład")}</div>`,
    fields:v=>vDir==="en"?[{label:"Po polsku",accept:VACC[v[0]]||v[1].split(/[,;]/),show:v[1],all:"Wszystkie znaczenia"}]:[{label:"Po angielsku",accept:[v[0]],show:v[0]}],
    extraBack:v=>`<div class="vex"><span>${v[2]}</span><i>${v[3]}</i></div>${v[4]?`<span class="vnote">${v[4]}</span>`:""}<div class="says">${sayBtn(v[0])}${sayBtn(v[2],"przykład")}</div>`,
    onChange:()=>vStats()});
  verbDeck=new Deck({key:"verbs",items:VERBS_ORD,id:v=>v[0],legacy:state.known||[],
    front:v=>`<span class="pl">${v[3]}</span><span class="base">${v[0]}</span>`,
    back:v=>`<div class="forms3"><div><small>2. forma</small><span class="chip k-v">${v[1]}</span></div><div><small>3. forma</small><span class="chip k-v">${v[2]}</span></div></div>${sayBtn(v3(v),"posłuchaj 3 form")}`,
    fields:v=>[{label:"2. forma",accept:[...v[1].split(" / "),v[1]],show:v[1]},{label:"3. forma",accept:[v[2]],show:v[2]}],
    extraBack:v=>sayBtn(v3(v),"posłuchaj 3 form"),
    onChange:()=>renderVerbStats()});
  state.known=[];state.vknown=[];localSave();
  $("verbhint").textContent="Powiedz na głos 2. i 3. formę, dopiero potem odkryj kartę. "+srsHint;
  if(ensureWrev())localSave();
  renderPlan();renderNotes();vStats();renderVerbStats();vRender();verbDeck.render($("verbdeck"));
  const sid=String(curWeek());startLevel(sid,nextLvl(sid));
  renderToday();
}
boot();
initCloud();
initTts();
