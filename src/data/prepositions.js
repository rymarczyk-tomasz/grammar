/* ===== przyimki: kroki tygodnia 5 i ściąga ===== */
STEPS[4]=[
 {t:"Czas: at, on, in",sub:"godzina, dzień, miesiąc",
  txt:["Myśl o lejku: <b>in</b> dla dużych okresów, <b>on</b> dla jednego dnia, <b>at</b> dla punktu na zegarze.",
       "<b>in</b>: miesiące, lata, pory roku i pory dnia: <i>in July, in 2026, in winter, in the morning, in the evening</i>.",
       "<b>on</b>: dni tygodnia i daty: <i>on Monday, on 13 August, on my birthday</i>. Gdy łączysz dzień z porą dnia, wygrywa dzień: <i>on Monday morning</i>.",
       "<b>at</b>: godziny i konkretne momenty: <i>at 7 o'clock, at noon, at night, at the weekend, at Christmas</i>.",
       "Bez przyimka przed <b>this, next, last, every</b> oraz przy <b>today, tomorrow, yesterday</b>: <i>next week, every day, this morning</i>."],
  f:[["•",[S("in","a"),S("July · 2026 · winter · the morning","r")],"duży okres"],["•",[S("on","a"),S("Monday · 13 August · my birthday","r")],"jeden dzień"],["•",[S("at","a"),S("7 o'clock · night · the weekend","r")],"punkt w czasie"]],
  ex:[["I start work at 8 o'clock.","Zaczynam pracę o 8."],["We have English on Tuesdays.","Mamy angielski we wtorki."],["My birthday is in July.","Mam urodziny w lipcu."]],
  q:[
   {k:"c",s:"I get up ___ 6:30.",o:["at","on","in"],why:"Godzina → at.",pl:"Wstaję o 6:30.",wn:["On łączy się z dniami.","In łączy się z dłuższymi okresami."]},
   {k:"c",s:"The meeting is ___ Thursday.",o:["on","in","at"],why:"Dzień tygodnia → on.",pl:"Spotkanie jest w czwartek.",wn:["In łączy się z miesiącami i latami.","At łączy się z godzinami."]},
   {k:"c",s:"It's very cold here ___ January.",o:["in","on","at"],why:"Miesiąc → in.",pl:"Tu w styczniu jest bardzo zimno.",wn:["On byłoby z pełną datą: on 5 January.","At łączy się z godziną."]},
   {k:"c",s:"I never drink coffee ___ night.",o:["at","in","on"],why:"Wyjątek: at night.",pl:"Nigdy nie piję kawy w nocy.",wn:["In the night mówi się rzadko, o jednej konkretnej nocy. Ogólnie: at night.","On łączy się z dniami."]},
   {k:"c",s:"We visit my parents ___ Sunday morning.",o:["on","in","at"],why:"Dzień + pora dnia → on.",pl:"W niedzielę rano odwiedzamy moich rodziców.",wn:["Samo „the morning” to in, ale z dniem tygodnia wygrywa on.","At łączy się z godziną."]},
   {k:"err",s:"I have a lesson in Monday.",w:"in",c:"I have a lesson on Monday.",why:"Dni tygodnia z on.",pl:"Mam lekcję w poniedziałek."},
   {k:"err",s:"See you on next week!",w:"on",c:"See you next week!",why:"Przed next / last / this / every bez przyimka.",pl:"Do zobaczenia w przyszłym tygodniu!"},
   {k:"pl",pl:"Mam urodziny w sierpniu.",a:["My birthday is in August.","I have my birthday in August."],why:"Miesiąc → in."}]},
 {t:"Miejsce: in, on, at",sub:"w środku, na powierzchni, w punkcie",
  txt:["Ta sama logika co z czasem: <b>in</b> = wewnątrz czegoś albo w obszarze, <b>on</b> = na powierzchni, <b>at</b> = punkt, konkretne miejsce.",
       "<b>in</b>: <i>in the kitchen, in the box, in the car, in Elbląg, in Poland</i>.",
       "<b>on</b>: <i>on the table, on the wall, on the floor, on the second floor</i> (piętro).",
       "<b>at</b>: <i>at the bus stop, at the door, at the station</i> i miejsca, w których coś robisz: <i>at work, at home, at school, at a party</i>.",
       "Polskie „na” to nie zawsze on: na przystanku = <i>at</i> the bus stop, na imprezie = <i>at</i> a party. A polskie „w” to nie zawsze in: w pracy = <i>at</i> work, w domu = <i>at</i> home."],
  f:[["•",[S("in","a"),S("the kitchen · the car · Poland","r")],"w środku, obszar"],["•",[S("on","a"),S("the table · the wall · the 2nd floor","r")],"na powierzchni"],["•",[S("at","a"),S("the bus stop · work · home","r")],"punkt, miejsce czynności"]],
  ex:[["My phone is on the desk.","Mój telefon jest na biurku."],["I'm at work until five.","Jestem w pracy do piątej."],["She lives in a small flat in Gdańsk.","Mieszka w małym mieszkaniu w Gdańsku."]],
  q:[
   {k:"c",s:"The milk is ___ the fridge.",o:["in","on","at"],why:"Wewnątrz → in.",pl:"Mleko jest w lodówce.",wn:["On the fridge = na lodówce.","At the fridge = przy lodówce."]},
   {k:"c",s:"There's a picture ___ the wall.",o:["on","in","at"],why:"Na ścianie (powierzchnia) → on.",pl:"Na ścianie wisi obraz.",wn:["In the wall znaczyłoby „wewnątrz ściany”.","At the wall = przy ścianie."]},
   {k:"c",s:"I'm ___ work now. Can I call you later?",o:["at","in","on"],why:"W pracy → at work.",pl:"Jestem teraz w pracy. Mogę oddzwonić później?",wn:["Mówimy at work, nie in work.","On work nie istnieje."]},
   {k:"c",s:"I'll wait for you ___ the bus stop.",o:["at","on","in"],why:"Przystanek to punkt → at.",pl:"Poczekam na ciebie na przystanku.",wn:["Po polsku „na”, ale przystanek to punkt → at.","In oznaczałoby „wewnątrz przystanku”."]},
   {k:"c",s:"My parents live ___ a small village.",o:["in","at","on"],why:"Wieś, miasto, kraj → in.",pl:"Moi rodzice mieszkają w małej wsi.",wn:["Miejsce zamieszkania to obszar, więc in.","On oznacza powierzchnię."]},
   {k:"err",s:"We live in the third floor.",w:"in",c:"We live on the third floor.",why:"Piętro → on.",pl:"Mieszkamy na trzecim piętrze."},
   {k:"err",s:"She is in home today.",w:"in",c:"She is at home today.",why:"W domu = at home.",pl:"Ona jest dziś w domu."},
   {k:"pl",pl:"Klucze są na stole w kuchni.",a:["The keys are on the table in the kitchen.","The keys are on the kitchen table.","My keys are on the table in the kitchen.","My keys are on the kitchen table.","Keys are on the table in the kitchen."],why:"Na stole → on, w kuchni → in."}]},
 {t:"Ruch i transport",sub:"to, home, into, by car, on foot",
  txt:["Gdy jest ruch w jakimś kierunku, używasz <b>to</b>: <i>go to work, drive to Gdańsk, fly to Spain</i>. <b>From</b> = skąd: <i>I'm from Elbląg</i>.",
       "Wyjątek: <b>home</b> bez to: <i>go home, come home</i>. Bez ruchu: <i>at home</i>.",
       "<b>Into</b> = do środka: <i>Come into the room.</i> <b>Out of</b> = ze środka: <i>Get out of the car.</i>",
       "Sposób podróży: <b>by</b> car / bus / train / plane / bike, ale <b>on foot</b> (pieszo). Gdy mówisz, gdzie jesteś: <b>in</b> a car / a taxi, ale <b>on</b> a bus / a train / a plane (w większych pojazdach, w których da się chodzić).",
       "<b>Arrive</b> nigdy z to: arrive <b>in</b> + miasto lub kraj, arrive <b>at</b> + budynek: <i>arrive in Warsaw, arrive at the airport</i>."],
  f:[["•",[S("go","v"),S("to","a"),S("work","r")],"ruch w kierunku"],["•",[S("go","v"),S("home","r")],"home bez to"],["•",[S("by","a"),S("car · bus · train","r")],"sposób podróży; ale on foot"]],
  ex:[["I go to work by car.","Jeżdżę do pracy samochodem."],["We walk to the shop. We go on foot.","Idziemy do sklepu. Idziemy pieszo."],["I'm on the train now.","Jestem teraz w pociągu."]],
  q:[
   {k:"c",s:"I usually go ___ work by bus.",o:["to","at","in"],why:"Ruch w kierunku → to.",pl:"Zwykle jeżdżę do pracy autobusem.",wn:["At work = w pracy, bez ruchu.","In nie wyraża kierunku."]},
   {k:"c",s:"After work I go ___ .",o:["home","to home","at home"],why:"Go home bez to.",pl:"Po pracy idę do domu.",wn:["Home po czasownikach ruchu nie ma to.","At home = w domu, bez ruchu."]},
   {k:"c",s:"She goes to school ___ foot.",o:["on","by","with"],why:"Pieszo = on foot.",pl:"Ona chodzi do szkoły pieszo.",wn:["By łączy się z pojazdami: by car, by bus.","With foot nie istnieje."]},
   {k:"c",s:"Sorry, I can't talk. I'm ___ the bus.",o:["on","in","by"],why:"Autobus, pociąg, samolot → on.",pl:"Przepraszam, nie mogę rozmawiać. Jestem w autobusie.",wn:["In łączy się z samochodem i taksówką.","By bus mówi o sposobie podróży, nie o tym, gdzie jesteś."]},
   {k:"c",s:"What time do we arrive ___ Warsaw?",o:["in","to","at"],why:"Arrive in + miasto.",pl:"O której przyjeżdżamy do Warszawy?",wn:["Po arrive nigdy to.","At łączy się z budynkiem: at the airport."]},
   {k:"err",s:"I go to work with car.",w:"with",c:"I go to work by car.",why:"Sposób podróży → by.",pl:"Jeżdżę do pracy samochodem."},
   {k:"err",s:"The train arrives to Gdańsk at ten.",w:"to",c:"The train arrives in Gdańsk at ten.",why:"Arrive in + miasto. Po arrive nigdy to.",pl:"Pociąg przyjeżdża do Gdańska o dziesiątej."},
   {k:"pl",pl:"Jeżdżę do pracy rowerem.",a:["I go to work by bike.","I go to work by bicycle.","I ride to work.","I ride my bike to work.","I ride a bike to work.","I cycle to work."],why:"Sposób podróży: by bike (albo czasownik cycle / ride)."}]},
 {t:"Czasowniki i przymiotniki z przyimkiem",sub:"listen to, wait for, good at",
  txt:["Wiele czasowników i przymiotników ma „swój” przyimek. Po polsku bywa inny albo nie ma go wcale, więc ucz się ich w parach, jak jednego słowa.",
       "<b>listen to</b> (słuchać), <b>wait for</b> (czekać na), <b>look at</b> (patrzeć na), <b>look for</b> (szukać), <b>depend on</b> (zależeć od), <b>talk to</b> (rozmawiać z), <b>talk about</b> (rozmawiać o), <b>good at</b> (dobry w), <b>interested in</b> (zainteresowany czymś), <b>afraid of</b> (bać się czegoś).",
       "W pytaniu przyimek zostaje na końcu: <i>Who are you waiting for? What are you looking at?</i>"],
  f:[["•",[S("listen","v"),S("to","a"),S("music","r")],"słuchać czegoś"],["•",[S("wait","v"),S("for","a"),S("the bus","r")],"czekać na"],["•",[S("good","r"),S("at","a"),S("maths","r")],"dobry w"]],
  ex:[["I listen to podcasts in the car.","Słucham podcastów w samochodzie."],["It depends on the weather.","To zależy od pogody."],["What are you looking for?","Czego szukasz?"]],
  q:[
   {k:"c",s:"I often listen ___ music when I run.",o:["to","on","at"],why:"listen to = słuchać.",pl:"Często słucham muzyki, kiedy biegam.",wn:["Listen on nie istnieje.","At nie łączy się z listen."]},
   {k:"c",s:"We're waiting ___ the train.",o:["for","on","to"],why:"wait for = czekać na.",pl:"Czekamy na pociąg.",wn:["Po polsku „na”, ale wait łączy się z for.","Wait to znaczyłoby „czekać, żeby…”, a tu jest rzeczownik."]},
   {k:"c",s:"It depends ___ the price.",o:["on","from","of"],why:"depend on = zależeć od.",pl:"To zależy od ceny.",wn:["Po polsku „od”, ale po angielsku depend on.","Of nie łączy się z depend."]},
   {k:"c",s:"She is very good ___ maths.",o:["at","in","on"],why:"good at = dobry w czymś.",pl:"Ona jest bardzo dobra z matematyki.",wn:["Po polsku „w”, ale good łączy się z at.","On nie łączy się z good w tym znaczeniu."]},
   {k:"c",s:"I'm interested ___ history.",o:["in","on","at"],why:"interested in = interesować się czymś.",pl:"Interesuję się historią.",wn:["On nie łączy się z interested.","At nie łączy się z interested."]},
   {k:"err",s:"Look on this photo!",w:"on",c:"Look at this photo!",why:"Patrzeć na = look at.",pl:"Spójrz na to zdjęcie!"},
   {k:"err",s:"My son is afraid from dogs.",w:"from",c:"My son is afraid of dogs.",why:"Bać się czegoś = be afraid of.",pl:"Mój syn boi się psów."},
   {k:"tr",from:"You are looking for something.",task:"Zamień na pytanie z What",a:["What are you looking for?"],why:"Przyimek zostaje na końcu pytania.",pl:"Czego szukasz?"}]}
];

const PREP_FUNNEL=[
 ["in","największe",["lata, miesiące, pory roku: in 2026, in July, in winter","pory dnia: in the morning, in the evening","za ile czasu: in ten minutes"],["kraje, miasta: in Poland, in Elbląg","wnętrza: in the kitchen, in the car, in the box"]],
 ["on","średnie",["dni i daty: on Monday, on 13 August","dzień + pora dnia: on Monday morning","on my birthday, on holiday"],["powierzchnie: on the table, on the wall","piętra: on the second floor","duże pojazdy: on the bus, on the train"]],
 ["at","najmniejsze",["godziny: at 7 o'clock, at noon","wyjątki: at night, at the weekend, at Christmas"],["punkty: at the bus stop, at the door","miejsca czynności: at work, at home, at school, at a party"]]
];
const PREP_PL=[
 ["w poniedziałek","on Monday"],["w lipcu","in July"],["w nocy","at night"],["w weekend","at the weekend"],["o piątej","at five"],["za 10 minut","in 10 minutes"],
 ["w pracy","at work"],["w domu","at home"],["w szkole (na lekcjach)","at school"],["w kuchni","in the kitchen"],["w Polsce, w Elblągu","in Poland, in Elbląg"],
 ["w samochodzie","in the car"],["w autobusie, w pociągu","on the bus, on the train"],["w telewizji, w radiu","on TV, on the radio"],["w internecie","on the internet"],["na zdjęciu","in the photo"],
 ["na stole, na ścianie","on the table, on the wall"],["na piętrze","on the … floor"],["na przystanku, na dworcu","at the bus stop, at the station"],["na lotnisku","at the airport"],
 ["na imprezie, na koncercie","at a party, at a concert"],["na wakacjach","on holiday"],["na ulicy","in the street (UK), on the street (US)"],["pieszo","on foot"],["samochodem, autobusem","by car, by bus"]
];
const PREP_TIME=[
 ["for","przez (ile czasu)","I've lived here for five years."],["since","od (kiedy)","I've lived here since 2020."],["during","podczas","Don't talk during the film."],
 ["until","aż do (trwa do momentu)","I work until five."],["by","najpóźniej do","Send it by Friday."],["in","za (ile czasu)","I'll be back in ten minutes."],["… ago","temu (stoi po)","I came two hours ago."]
];
const PREP_VERBS=[
 ["listen to","słuchać"],["wait for","czekać na"],["look at","patrzeć na"],["look for","szukać"],["depend on","zależeć od"],["talk to / with","rozmawiać z"],
 ["talk about","rozmawiać o"],["think about","myśleć o"],["ask for","prosić o"],["pay for","płacić za"],["agree with","zgadzać się z"],["arrive in / at","przyjechać do"],
 ["good at","dobry w"],["interested in","zainteresowany czymś"],["afraid of","bać się czegoś"],["married to","żonaty z"],["proud of","dumny z"],["different from","inny niż"]
];
function renderPrep(){
  const el=$("prep");if(!el)return;
  const t=(head,rows)=>`<div class="tablewrap"><table><thead><tr>${head.map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>`;
  el.innerHTML=`
   <p>Polskie „w” i „na” nie przekładają się jeden do jednego na in, on, at. Zamiast tłumaczyć przyimek, zapytaj: jak duże jest to miejsce albo ten czas?</p>
   <div class="btnrow"><button class="btn primary" data-step="4:0">Ćwicz przyimki: tydzień 5, krok 1</button></div>
   <section class="gsec"><h2>Lejek: in → on → at</h2><p class="hint">Od największego do najmniejszego. Ta sama zasada działa dla czasu i dla miejsca.</p>
     <div class="funnel">${PREP_FUNNEL.map((f,i)=>`<div class="fz fz${i}"><div class="fzh"><b>${f[0]}</b><small>${f[1]}</small></div>
       <div class="fzc"><div><span class="label">Czas</span><ul>${f[2].map(x=>`<li>${x}</li>`).join("")}</ul></div><div><span class="label">Miejsce</span><ul>${f[3].map(x=>`<li>${x}</li>`).join("")}</ul></div></div></div>`).join("")}</div></section>
   <section class="gsec"><h2>Polskie „w” i „na” po angielsku</h2><p class="hint">Najczęstsze wyrażenia, w których polski przyimek prowadzi na manowce.</p>
     ${t(["Po polsku","Po angielsku"],PREP_PL.map(r=>`<tr><td>${r[0]}</td><td><b>${r[1]}</b> ${sayMini(r[1].replace(/\s*\(.*?\)/g,"").replace("…","third"))}</td></tr>`).join(""))}</section>
   <section class="gsec"><h2>Bez przyimka</h2><ul class="rules">
     <li>Przed <b>this, next, last, every</b>: this morning, next week, last year, every day.</li>
     <li>Przy <b>today, tomorrow, yesterday, tonight</b>.</li>
     <li><b>go home, come home</b>: home po czasowniku ruchu bez to.</li></ul></section>
   <section class="gsec"><h2>Inne przyimki czasu</h2>${t(["Przyimek","Znaczy","Przykład"],PREP_TIME.map(r=>`<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]} ${sayMini(r[2])}</td></tr>`).join(""))}
     <p class="hint">until kontra by: <i>I work until five</i> (pracuję aż do piątej), <i>Finish it by five</i> (skończ najpóźniej o piątej).</p></section>
   <section class="gsec"><h2>Czasowniki i przymiotniki z przyimkiem</h2><p class="hint">Ucz się ich w parach, jak jednego słowa. W pytaniu przyimek zostaje na końcu: Who are you waiting for?</p>
     ${t(["Po angielsku","Po polsku"],PREP_VERBS.map(r=>`<tr><td><b>${r[0]}</b> ${sayMini(r[0].split(" / ")[0])}</td><td>${r[1]}</td></tr>`).join(""))}</section>`;
}
