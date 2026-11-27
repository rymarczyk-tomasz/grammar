/* ===== zaimki: kroki 5–6 w tygodniu 1 i ściąga ===== */
WEEKS[0].title="Zaimki i czasownik „być”";
WEEKS[0].sub="I, me, my · am / is / are";
WEEKS[0].tasks.push("Naucz się tabeli zaimków (Notatki → Zaimki) i powiedz na głos każdy wiersz");
STEPS[0].push(
 {t:"Kto i komu: I czy me?",sub:"zaimki w roli podmiotu i dopełnienia",
  txt:["Po angielsku każde zdanie musi mieć podmiot, nawet gdy po polsku go pomijamy: <i>Pracuję</i> → <b>I</b> work. <i>Pada</i> → <b>It</b>'s raining.",
       "Zaimek zmienia formę, gdy jest dopełnieniem, czyli stoi po czasowniku albo po przyimku: I → <b>me</b>, he → <b>him</b>, she → <b>her</b>, we → <b>us</b>, they → <b>them</b>. You i it się nie zmieniają.",
       "To działa jak polskie ja → mnie: <i>I like her</i> (lubię ją), <i>She likes me</i> (ona lubi mnie), <i>with them</i> (z nimi).",
       "<b>it</b> = rzeczy i zwierzęta. <b>you</b> = ty, wy, a także Pan / Pani."],
  f:[["•",[S("I","s"),S("like","v"),S("her","r")],"podmiot przed czasownikiem"],["•",[S("She","s"),S("likes","v"),S("me","r")],"po czasowniku: me, him, her, us, them"],["•",[S("for","a"),S("them","r")],"po przyimku też me, him, her…"]],
  ex:[["Call me tomorrow.","Zadzwoń do mnie jutro."],["I see him every day.","Widuję go codziennie."],["This is for you and her.","To dla ciebie i dla niej."]],
  q:[
   {k:"c",s:"Can you help ___ ?",o:["me","I","my"],why:"Po czasowniku dopełnienie: me.",pl:"Możesz mi pomóc?",wn:["I to podmiot, stoi przed czasownikiem.","My stoi przed rzeczownikiem: my car."]},
   {k:"c",s:"I don't know ___ . Who is she?",o:["her","she","hers"],why:"Po know dopełnienie: her.",pl:"Nie znam jej. Kim ona jest?",wn:["She to podmiot.","Hers = jej, bez rzeczownika: This bag is hers."]},
   {k:"c",s:"My parents are great. I visit ___ every Sunday.",o:["them","they","their"],why:"Po czasowniku: them.",pl:"Moi rodzice są super. Odwiedzam ich w każdą niedzielę.",wn:["They to podmiot.","Their stoi przed rzeczownikiem: their house."]},
   {k:"c",s:"___ is raining again.",o:["It","She","(bez zaimka)"],why:"Podmiot musi być. Przy pogodzie: it.",pl:"Znowu pada.",wn:["She to osoba.","Po angielsku zdanie zawsze ma podmiot."]},
   {k:"c",s:"This present is for you and ___ .",o:["him","he","his"],why:"Po przyimku (for) dopełnienie: him.",pl:"Ten prezent jest dla ciebie i dla niego.",wn:["He to podmiot.","His = jego (czyj)."]},
   {k:"err",s:"My wife and me are from Elbląg.",w:"me",c:"My wife and I are from Elbląg.",why:"To podmiot zdania, więc I. Siebie stawiamy na końcu.",pl:"Moja żona i ja jesteśmy z Elbląga."},
   {k:"err",s:"Tell they about it.",w:"they",c:"Tell them about it.",why:"Po czasowniku dopełnienie: them.",pl:"Powiedz im o tym."},
   {k:"pl",pl:"Lubię go, ale on mnie nie lubi.",a:["I like him, but he doesn't like me."],why:"Go = him (dopełnienie), on = he (podmiot), mnie = me."}]},
 {t:"Czyje? my, mine i its",sub:"zaimki dzierżawcze i polskie „swój”",
  txt:["<b>my, your, his, her, its, our, their</b> stoją przed rzeczownikiem: <i>my car, her phone, our flat</i>. Nigdy z the: <i>my car</i>, nie „the my car”.",
       "<b>mine, yours, his, hers, ours, theirs</b> stoją same, gdy rzeczownik już padł: <i>This car is mine. Is this phone yours?</i>",
       "Polskie <b>swój</b> zmienia się zależnie od osoby: <i>Ona kocha swojego psa</i> → She loves <b>her</b> dog. <i>Sprzedaliśmy swój samochód</i> → We sold <b>our</b> car.",
       "<b>its</b> (bez apostrofu) = jego / jej dla rzeczy i zwierząt. <b>it's</b> = it is. To częsta pomyłka, nawet u native'ów.",
       "Pytanie „czyj?” to <b>whose</b>: <i>Whose phone is this?</i>"],
  f:[["•",[S("my","a"),S("car","r")],"przed rzeczownikiem"],["•",[S("This car is","r"),S("mine","a")],"sam, bez rzeczownika"],["•",[S("She loves","r"),S("her","a"),S("dog","r")],"polskie „swój” → my / your / her…"]],
  ex:[["Is this your phone? – Yes, it's mine.","Czy to twój telefon? – Tak, mój."],["They love their cats.","Oni kochają swoje koty."],["The tree is losing its leaves.","Drzewo traci liście."]],
  q:[
   {k:"c",s:"This is ___ wife, Anna.",o:["my","mine","me"],why:"Przed rzeczownikiem: my.",pl:"To moja żona, Anna.",wn:["Mine stoi bez rzeczownika.","Me = mnie, nie „mój”."]},
   {k:"c",s:"– Is this pen yours? – Yes, it's ___ .",o:["mine","my","me"],why:"Bez rzeczownika: mine.",pl:"– Czy ten długopis jest twój? – Tak, mój.",wn:["My musi stać przed rzeczownikiem.","Me = mnie."]},
   {k:"c",s:"Tom loves ___ job.",o:["his","her","its"],why:"Właściciel to Tom (he) → his.",pl:"Tom kocha swoją pracę.",wn:["Her dotyczy kobiety.","Its dotyczy rzeczy i zwierząt."]},
   {k:"c",s:"My sister lives with ___ husband in Gdańsk.",o:["her","his","she"],why:"Polskie „swój” → właścicielka to ona → her.",pl:"Moja siostra mieszka ze swoim mężem w Gdańsku.",wn:["His dotyczy mężczyzny.","She to podmiot."]},
   {k:"c",s:"The tree is losing ___ leaves.",o:["its","it's","his"],why:"Rzecz lub zwierzę: its, bez apostrofu.",pl:"Drzewo traci liście.",wn:["It's = it is.","Drzewo to rzecz, więc its."]},
   {k:"err",s:"Whose phone is this? Is it your?",w:"your",c:"Whose phone is this? Is it yours?",why:"Bez rzeczownika: yours.",pl:"Czyj to telefon? Twój?"},
   {k:"err",s:"This is the my car.",w:"the",c:"This is my car.",why:"Przed my, your, our itd. nie ma the.",pl:"To mój samochód."},
   {k:"pl",pl:"Ona kocha swojego psa.",a:["She loves her dog."],why:"Swój → her, bo właścicielką jest ona."}]}
);
POOL_ADD[0].e.push({k:"pl",pl:"Zadzwoń do mnie.",a:["Call me.","Give me a call.","Phone me."],why:"Po czasowniku dopełnienie: me."});
POOL_ADD[0].m.push({k:"c",s:"Is this your bag or ___ ?",o:["hers","her","she"],why:"Bez rzeczownika: hers.",pl:"Czy to twoja torba, czy jej?",wn:["Her musi stać przed rzeczownikiem: her bag.","She to podmiot."]});
POOL_ADD[0].h.push({k:"err",s:"Its a good idea.",w:"Its",c:"It's a good idea.",why:"It's = it is. Its = jego / jej dla rzeczy.",pl:"To dobry pomysł."});

const PRON_TABLE=[
 ["I","me","my","mine","myself","ja · mnie · mój · mój · siebie"],
 ["you","you","your","yours","yourself","ty · ciebie · twój · twój · siebie"],
 ["he","him","his","his","himself","on · jego, go · jego · jego · siebie"],
 ["she","her","her","hers","herself","ona · ją, jej · jej · jej · siebie"],
 ["it","it","its","–","itself","ono, to · je · jego, jej · – · siebie"],
 ["we","us","our","ours","ourselves","my · nas · nasz · nasz · siebie"],
 ["you","you","your","yours","yourselves","wy · was · wasz · wasz · siebie"],
 ["they","them","their","theirs","themselves","oni · ich · ich · ich · siebie"]
];
const PRON_SECS=[
 {t:"1. Kto? Podmiot: I, you, he…",p:["Stoi przed czasownikiem i mówi, kto coś robi. Po angielsku nie można go pominąć: <i>Pracuję</i> → <b>I</b> work, <i>Pada</i> → <b>It</b>'s raining.","<b>I</b> zawsze piszesz wielką literą. <b>you</b> to ty, wy, a także Pan / Pani. <b>it</b> to rzeczy i zwierzęta (o własnym zwierzaku często he / she). <b>they</b> mówi się też o jednej osobie, gdy nie wiesz albo nie chcesz mówić, czy to on, czy ona."],
  ex:[["I work in IT.","Pracuję w IT."],["It's cold today.","Dziś jest zimno."]]},
 {t:"2. Kogo? Komu? Dopełnienie: me, him, her…",p:["Stoi po czasowniku albo po przyimku: <i>Call <b>me</b>. I like <b>her</b>. with <b>them</b>, for <b>us</b></i>.","Uważaj, gdy łączysz siebie z kimś: podmiot to <i>My brother and <b>I</b> are…</i>, a dopełnienie to <i>for my brother and <b>me</b></i>. Siebie stawiasz na końcu."],
  ex:[["Can you help me?","Możesz mi pomóc?"],["I'll go with them.","Pójdę z nimi."]]},
 {t:"3. Czyj? Przed rzeczownikiem: my, your, his…",p:["Zawsze przed rzeczownikiem i nigdy z the: <i><b>my</b> car</i>, nie „the my car”.","his czy her zależy od właściciela: <i>Tom and <b>his</b> wife, Anna and <b>her</b> husband</i>.","Polskie <b>swój</b> zmienia się zależnie od osoby: <i>She loves <b>her</b> dog. We sold <b>our</b> car.</i>","<b>its</b> = jego / jej dla rzeczy, bez apostrofu. <b>it's</b> = it is."],
  ex:[["This is my wife.","To moja żona."],["They love their cats.","Kochają swoje koty."]]},
 {t:"4. Czyj? Sam, bez rzeczownika: mine, yours…",p:["Gdy rzeczownik już padł albo jest oczywisty: <i>This car is <b>mine</b>. Is this phone <b>yours</b>?</i>","<i>a friend of <b>mine</b></i> = jeden z moich przyjaciół."],
  ex:[["– Whose bag is this? – It's hers.","– Czyja to torba? – Jej."]]},
 {t:"5. Sam siebie: myself, yourself…",p:["Gdy robisz coś sobie samemu: <i>I cut <b>myself</b></i> (skaleczyłem się). Też w znaczeniu „sam”: <i>I did it <b>myself</b></i> (zrobiłem to sam).","Polskie „się” nie zawsze oznacza myself: <i>Spotykamy się</i> → We meet. <i>Czuję się dobrze</i> → I feel good. <i>Myję się</i> → I wash. Siebie nawzajem to <b>each other</b>: <i>We love each other</i>.","<i>Enjoy yourself!</i> = Dobrej zabawy!"],
  ex:[["I made it myself.","Zrobiłem to sam."],["They help each other.","Pomagają sobie nawzajem."]]},
 {t:"6. Ten, tamten: this, that, these, those",p:["<b>this</b> (ten, blisko) i <b>that</b> (tamten, dalej) dla liczby pojedynczej. <b>these</b> i <b>those</b> to ich liczba mnoga.","<b>that</b> odnosi się też do tego, co ktoś przed chwilą powiedział: <i>That's a good idea.</i>"],
  ex:[["This coffee is great.","Ta kawa jest świetna."],["Look at those cars!","Spójrz na tamte samochody!"]]},
 {t:"7. Ktoś, nikt, wszyscy: someone, anyone, everyone, no one",p:["<b>some-</b> w zdaniach twierdzących: <i>someone</i> (ktoś), <i>something</i> (coś), <i>somewhere</i> (gdzieś).","<b>any-</b> w pytaniach i przeczeniach: <i>Is anyone here? I don't know anything.</i> (tak jak some / any w tygodniu 3)","<b>every-</b> = wszyscy, wszystko: <i>everyone, everything</i>. Czasownik stoi w liczbie pojedynczej: <i>Everyone <b>knows</b></i>.","<b>no one / nobody, nothing</b> są już przeczeniem, więc bez not: <i>Nobody knows</i>, nie „nobody doesn't know”."],
  ex:[["Someone is at the door.","Ktoś jest przy drzwiach."],["Everybody likes pizza.","Wszyscy lubią pizzę."],["I have nothing to say.","Nie mam nic do powiedzenia."]]},
 {t:"8. Pytające: who, what, which, whose",p:["<b>who</b> = kto, <b>what</b> = co, <b>which</b> = który (wybór z kilku), <b>whose</b> = czyj. Więcej w tygodniu 8.","<b>one / ones</b> zastępuje rzeczownik, żeby go nie powtarzać: <i>I need a new phone. This one is old.</i> (z lekcji 25 listopada)"],
  ex:[["Whose car is this?","Czyj to samochód?"],["Which one do you want?","Który chcesz?"]]}
];
function renderPron(){
  const el=$("pron");if(!el)return;
  el.innerHTML=`
   <p><b>Zaimek</b> to słowo, które zastępuje rzeczownik, żeby go nie powtarzać: <i>Tomek</i> → he, <i>mój samochód</i> → it. Po polsku zaimek zmienia się przez przypadki (ja, mnie, mój). Po angielsku ma pięć form, zależnie od tego, jaką rolę pełni w zdaniu.</p>
   <div class="btnrow"><button class="btn primary" data-step="0:4">Ćwicz zaimki: tydzień 1, krok 5</button></div>
   <section class="gsec"><h2>Wszystkie zaimki osobowe</h2><p class="hint">Każdy wiersz to jedna osoba. Kolumny: <b>Kto?</b> podmiot · <b>Kogo?</b> po czasowniku i przyimku · <b>Czyj +</b> przed rzeczownikiem · <b>Czyj</b> sam, bez rzeczownika · <b>Siebie</b> sam siebie. Przycisk czyta cały wiersz.</p>
     <div class="tablewrap"><table class="prontable"><thead><tr><th>Kto?</th><th>Kogo?</th><th>Czyj +</th><th>Czyj</th><th>Siebie</th><th></th></tr></thead>
     <tbody>${PRON_TABLE.map(r=>`<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td><td>${sayMini(r.slice(0,5).filter(x=>x!=="–").join(", "))}</td></tr><tr class="plrow"><td colspan="6">${r[5]}</td></tr>`).join("")}</tbody></table></div>
     <div class="sent" style="margin-top:4px"><span class="chip k-s">I like her.</span><span class="chip k-s">She likes me.</span><span class="chip k-s">This is my car. It's mine.</span><span class="chip k-s">I did it myself.</span></div></section>
   ${PRON_SECS.map(s=>`<section class="gsec"><h2>${s.t}</h2>${s.p.map(x=>`<p>${x}</p>`).join("")}${s.ex.map(x=>`<div class="ex"><b>${x[0]} ${sayMini(x[0])}</b><span>${x[1]}</span></div>`).join("")}</section>`).join("")}`;
}
