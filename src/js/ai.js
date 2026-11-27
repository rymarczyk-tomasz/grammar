/* ===== Adapter AI =====
   Na claude.ai strona korzysta z funkcji „sample” (bez klucza API, w ramach konta użytkownika).
   Poza claude.ai (własny hosting) pyta własnego serwera: POST api/coach, gdzie klucz jest w .env.
   Klucz API nigdy nie trafia do przeglądarki. */
const AI={mode:"checking",sample:null,ready:null};
function aiErr(code){const e=new Error(code);e.code=code;return e;}
async function initAI(){
  if(window.claude&&typeof window.claude.use==="function"){
    try{AI.sample=await window.claude.use("sample");}catch(e){AI.sample=null;}
    if(AI.sample){AI.mode="claude";return AI.mode;}
  }
  try{
    const r=await fetch("api/health",{cache:"no-store"});
    const j=r.ok?await r.json():null;
    AI.mode=j&&j.ai?"server":"none";
  }catch(e){AI.mode="none";}
  return AI.mode;
}
AI.ready=initAI().then(m=>{if(typeof onAIReady==="function")onAIReady(m);return m;});

// Zwraca obiekt {corrected_text, praise, mistakes, new_chunks} albo rzuca błąd z polem code.
async function coachCheck(kind,text,signal){
  await AI.ready;
  let raw;
  if(AI.mode==="claude"){
    try{
      const stop=new Promise((_,rej)=>{if(signal){if(signal.aborted)rej(aiErr("cancelled"));signal.addEventListener("abort",()=>rej(aiErr("cancelled")),{once:true});}});
      raw=await Promise.race([AI.sample.json(COACH.prompt(kind,text),{modelTier:"quick",cache:false,signal}),stop]);
    }
    catch(e){
      const code=(e&&(e.code||e.name))||"upstream_error";
      if(code==="AbortError")throw aiErr("cancelled");
      if(["not_granted","sampling_disabled","not_declared","capability_disabled","capability_removed"].includes(code)){AI.mode="none";}
      throw aiErr(code);
    }
  }else if(AI.mode==="server"){
    let r;
    try{r=await fetch("api/coach",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({kind,text}),signal});}
    catch(e){throw aiErr(e&&e.name==="AbortError"?"cancelled":"network");}
    const j=await r.json().catch(()=>null);
    if(!r.ok)throw aiErr((j&&j.error)||"upstream_error");
    raw=j;
  }else throw aiErr("unavailable");
  const out=COACH.validate(raw);
  if(!out)throw aiErr("invalid_json");
  return out;
}
const AI_MSG={
  cancelled:"Zatrzymano sprawdzanie.",
  rate_limited:"Za dużo sprawdzeń w krótkim czasie. Spróbuj ponownie za kilka minut.",
  invalid_json:"Claude odpowiedział w nieoczekiwanym formacie. Spróbuj jeszcze raz.",
  network:"Brak połączenia z serwerem. Sprawdź internet i spróbuj ponownie.",
  no_api_key:"Serwer nie ma ustawionego klucza API, więc sprawdzanie jest wyłączone.",
  not_granted:"Sprawdzanie wymaga zgody na korzystanie z Claude w tej stronie. Odśwież stronę i zezwól.",
  sampling_disabled:"Korzystanie z Claude jest wyłączone dla tego konta lub organizacji.",
  unavailable:"Sprawdzanie przez Claude nie jest dostępne w tym miejscu.",
  bad_text:"Tekst jest pusty albo za długi (maksymalnie 600 znaków)."
};
const aiMsg=code=>AI_MSG[code]||"Nie udało się sprawdzić tekstu. Spróbuj ponownie za chwilę.";
