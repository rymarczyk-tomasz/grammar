/* ===== Myśl po angielsku: mini-dziennik z poprawą przez Claude (Daily Thought Check) ===== */
const J_STARTS=[["Today I ","co zrobiłeś – Past Simple"],["Right now I'm ","co robisz teraz – Present Continuous"],["Later I'm going to ","plan – going to"],["Yesterday I ","wczoraj – Past Simple"],["Tomorrow I will ","jutro – will"]];
const J_KEEP=30;
let jDraft="",jBusy=null,jView=null,jErr="";
function jList(){if(!Array.isArray(state.journal))state.journal=[];return state.journal;}
function jToday(){return jList().filter(e=>e.d===today());}
function jHasChunk(en){return VOCAB.some(v=>v[0].toLowerCase()===en.toLowerCase());}
function jFmtDate(d){const [y,m,dd]=d.split("-");return `${+dd}.${m}.${y}`;}

function journalTodayCard(){
  const n=jToday().length;
  return `<div class="tcard"><span class="label">Myśl po angielsku</span>
    <div class="trowline"><span>Wpisy w dzienniku dziś</span><b>${n}</b></div>
    <span class="hint">2–3 zdania o Twoim dniu. Claude poprawi tekst i wyjaśni błędy po polsku.</span>
    <div class="btnrow"><button class="btn${n?"":" primary"}" data-t="think">${n?"Napisz kolejny wpis":"Napisz 2–3 zdania"}</button></div></div>`;
}

function aiStatusLine(){
  if(AI.mode==="checking")return '<p class="hint">Sprawdzam, czy Claude jest dostępny…</p>';
  if(AI.mode==="none")return '<p class="jnote">Sprawdzanie przez Claude działa w aplikacji otwartej na claude.ai albo na Twoim serwerze z kluczem API. Tutaj możesz pisać, ale tekst nie zostanie sprawdzony.</p>';
  return "";
}

function markFixed(text,mistakes){
  let h=esc(text);
  mistakes.map(m=>esc(m.fixed)).filter(f=>f.length>1).sort((a,b)=>b.length-a.length).forEach(f=>{
    const i=h.indexOf(f);if(i>=0&&!/<mark>[^<]*$/.test(h.slice(0,i)))h=h.slice(0,i)+"<mark>"+f+"</mark>"+h.slice(i+f.length);
  });
  return h;
}

function jRenderResult(e){
  const r=e.res;
  return `<div class="jres">
    <div class="tcard jcard ok"><span class="label">Poprawiona wersja</span>
      <p class="jtext">${markFixed(r.corrected_text,r.mistakes)}</p>
      <div class="says">${sayBtn(r.corrected_text,"posłuchaj")}</div>
      <details class="jorig"><summary>Twoja wersja</summary><p>${esc(e.text)}</p></details></div>
    ${r.praise?`<div class="tcard jcard"><span class="label">Co wyszło dobrze</span><p>${esc(r.praise)}</p></div>`:""}
    <div class="tcard jcard"><span class="label">Do poprawy</span>
      ${r.mistakes.length?`<ul class="jmist">${r.mistakes.map(m=>`<li><div class="jfix"><s>${esc(m.wrong)}</s><span aria-hidden="true">→</span><b>${esc(m.fixed)}</b></div>${m.explanation?`<span class="hint">${esc(m.explanation)}</span>`:""}</li>`).join("")}</ul>`
        :'<p>Nie ma tu błędów do poprawienia. Świetnie!</p>'}</div>
    ${r.new_chunks.length?`<div class="tcard jcard"><span class="label">Nowe zwroty</span>
      <ul class="jchunks">${r.new_chunks.map((c,i)=>`<li><div><b>${esc(c.en)}</b><span class="hint">${esc(c.pl)}</span></div><div class="jcbtns">${sayBtn(c.en,"posłuchaj")}${jHasChunk(c.en)?'<span class="donetag">w fiszkach</span>':`<button class="btn" data-j="chunk:${i}">Do fiszek</button>`}</div></li>`).join("")}</ul></div>`:""}
  </div>`;
}

function renderThink(){
  const box=$("think");if(!box)return;
  const busy=!!jBusy,can=AI.mode==="claude"||AI.mode==="server",len=jDraft.length;
  const hist=jList().slice().reverse();
  box.innerHTML=`
   <div class="tcard"><span class="label">Myśl po angielsku</span><h2>Dziennik dnia</h2>
     <span class="hint">Napisz 2–3 krótkie zdania: co dziś zrobiłeś, co robisz teraz i co planujesz. Nie tłumacz z polskiego słowo w słowo – pisz prosto, tak jak mówisz.</span>
     <div class="jstarts">${J_STARTS.map(([s,h],i)=>`<button class="jstart" type="button" data-j="start:${i}" title="${h}">${s.trim()}…</button>`).join("")}</div>
     <textarea id="jtext" maxlength="${COACH.MAX_CHARS}" rows="5" placeholder="Today I worked from home. Right now I'm drinking tea. Later I'm going to call my friend." ${busy?"disabled":""}>${esc(jDraft)}</textarea>
     <div class="jmeta"><span class="hint" id="jcount">${len} / ${COACH.MAX_CHARS}</span></div>
     ${aiStatusLine()}
     ${jErr?`<p class="jerr" role="alert">${esc(jErr)}</p>`:""}
     <div class="btnrow">${busy?'<button class="btn primary" disabled>Sprawdzam…</button><button class="btn" data-j="stop">Zatrzymaj</button>'
       :`<button class="btn primary" data-j="check" ${can&&jDraft.trim()?"":"disabled"}>Sprawdź z Claude</button>`}</div></div>
   <div id="jout">${jView?jRenderResult(jView):""}</div>
   ${hist.length?`<details class="tcard jhist"${jView?"":" open"}><summary class="label">Twoje wpisy (${hist.length})</summary>
     <ul>${hist.map(e=>`<li><button class="jentry${jView&&jView.t===e.t?" on":""}" data-j="view:${e.t}"><span class="hint">${jFmtDate(e.d)}</span><span>${esc(e.text.length>70?e.text.slice(0,70)+"…":e.text)}</span><b>${e.res.mistakes.length?e.res.mistakes.length+" do poprawy":"bez błędów"}</b></button></li>`).join("")}</ul></details>`:""}`;
}

function jUpdateBtn(){
  const c=$("jcount");if(c)c.textContent=`${jDraft.length} / ${COACH.MAX_CHARS}`;
  const b=document.querySelector('[data-j="check"]');if(b)b.disabled=!((AI.mode==="claude"||AI.mode==="server")&&jDraft.trim());
}

async function jCheck(){
  const text=jDraft.trim();if(!text||jBusy)return;
  jErr="";jBusy=new AbortController();renderThink();
  try{
    const res=await coachCheck("journal",text,jBusy.signal);
    const e={t:Date.now(),d:today(),text,res};
    const list=jList();list.push(e);if(list.length>J_KEEP)list.splice(0,list.length-J_KEEP);
    save();jView=e;jDraft="";
  }catch(err){jErr=aiMsg(err&&err.code);}
  jBusy=null;renderThink();
  const out=$("jout");if(jView&&out&&out.firstChild)out.scrollIntoView({block:"start"});
}

function jAddChunk(i){
  if(!jView)return;const c=jView.res.new_chunks[i];if(!c||jHasChunk(c.en))return;
  const lc=c.en.toLowerCase();
  const sent=(jView.res.corrected_text.match(/[^.!?]+[.!?]?/g)||[]).map(s=>s.trim()).find(s=>s.toLowerCase().includes(lc))||"";
  const v=[c.en,c.pl,sent,"","Z Twojego dziennika"];
  if(!Array.isArray(state.customVocab))state.customVocab=[];
  state.customVocab.push(v);VOCAB.push(v);save();
  try{vStats();vRender();}catch(e){}
  renderThink();
}

document.addEventListener("input",e=>{if(e.target&&e.target.id==="jtext"){jDraft=e.target.value;jUpdateBtn();}});
document.addEventListener("click",e=>{
  const b=e.target.closest&&e.target.closest("[data-j]");if(!b)return;
  const k=b.dataset.j;
  if(k==="check")jCheck();
  else if(k==="stop"){if(jBusy)jBusy.abort();}
  else if(k.startsWith("start:")){
    const s=J_STARTS[+k.slice(6)][0],ta=$("jtext");if(!ta)return;
    const sep=jDraft&&!/\s$/.test(jDraft)?" ":"";
    if((jDraft+sep+s).length>COACH.MAX_CHARS)return;
    jDraft=jDraft+sep+s;ta.value=jDraft;ta.focus();ta.setSelectionRange(jDraft.length,jDraft.length);jUpdateBtn();
  }
  else if(k.startsWith("view:")){const t=+k.slice(5);jView=jList().find(x=>x.t===t)||null;renderThink();const o=$("jout");if(o)o.scrollIntoView({block:"start"});}
  else if(k.startsWith("chunk:"))jAddChunk(+k.slice(6));
});
function onAIReady(){if(curTab==="think")renderThink();}
if(AI.mode!=="checking")onAIReady();
