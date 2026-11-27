/* ===== Trener AI: wspólne prompty, schemat odpowiedzi i walidacja =====
   Ten plik działa w dwóch miejscach:
   - w przeglądarce (dołączany przez tools/build.js) – dla wersji na claude.ai,
   - na serwerze (require("../shared/coach")) – dla wersji z własnym kluczem API.
   Dzięki temu prompt i format odpowiedzi są zawsze takie same. */
(function (root) {
  const MAX_CHARS = 600;

  // Format odpowiedzi. Serwer wymusza go przez narzędzie (tool use) z tym schematem,
  // a wersja na claude.ai dostaje go opisanego w prompcie.
  const SCHEMA = {
    type: "object",
    properties: {
      corrected_text: { type: "string", description: "Naturalnie poprawiona wersja całego tekstu ucznia." },
      praise: { type: "string", description: "Krótka, konkretna pochwała po polsku." },
      mistakes: {
        type: "array",
        maxItems: 5,
        items: {
          type: "object",
          properties: {
            wrong: { type: "string", description: "Błędny fragment skopiowany dokładnie z tekstu ucznia." },
            fixed: { type: "string", description: "Poprawiony fragment." },
            explanation: { type: "string", description: "Jedno krótkie zdanie po polsku z wyjaśnieniem zasady." }
          },
          required: ["wrong", "fixed", "explanation"]
        }
      },
      new_chunks: {
        type: "array",
        maxItems: 4,
        items: {
          type: "object",
          properties: {
            en: { type: "string", description: "Przydatny angielski zwrot (kilka słów)." },
            pl: { type: "string", description: "Polskie znaczenie." }
          },
          required: ["en", "pl"]
        }
      }
    },
    required: ["corrected_text", "praise", "mistakes", "new_chunks"]
  };

  const COMMON = `You are a warm, encouraging English coach for an adult Polish speaker at CEFR level A2 (sometimes B1).

How to answer:
1. corrected_text: rewrite the learner's text in natural, correct English at A2-B1 level. Keep their meaning, ideas and roughly their length. Fix only real errors and clearly unnatural phrasing, such as Polish calques. Do not make it fancier than needed. If the text is already correct, return it unchanged.
2. praise: one or two short sentences in Polish praising something concrete that is correct (a tense used well, a good phrase). Be sincere, not generic.
3. mistakes: at most 5 of the most important errors, most important first. "wrong" is the exact fragment copied from the learner's text, "fixed" is the corrected fragment, "explanation" is one short sentence in Polish (at most 25 words) that names the rule in plain words, for example: czas przeszły po "yesterday", przyimek ("at night", nie "in night"), przedimek, kolejność słów, forma czasownika nieregularnego, kalka z polskiego ("home office" → "work from home"). Ignore capital letters and small punctuation issues unless they change the meaning. Never invent mistakes; if there are none, return an empty list.
4. new_chunks: 2 to 4 useful, natural English chunks (short multi-word phrases, not single words) connected to what the learner wrote, that would help them say it more naturally next time, each with its Polish meaning.

Pay special attention to tenses (past simple for finished actions, present continuous for now, going to or will for plans), prepositions and irregular verbs. Correct only the language, never the learner's opinions or content. If the text is not in English, translate the idea into simple English in corrected_text, return no mistakes, and say in praise (in Polish) that next time they should try writing in English.`;

  const KINDS = {
    journal: {
      label: "Dziennik dnia",
      task: "The learner wrote 2-3 short sentences about their day: what they did, what they are doing now and what they plan to do."
    }
  };

  function system(kind) {
    const k = KINDS[kind];
    if (!k) throw new Error("Unknown kind: " + kind);
    return `${COMMON}\n\nTask: ${k.task}`;
  }

  function userMessage(kind, text) {
    return `Learner's text:\n"""\n${text}\n"""`;
  }

  // Jeden prompt dla claude.ai (tam strona nie ustawia promptu systemowego, więc wszystko idzie w jednym tekście).
  function prompt(kind, text) {
    return `${system(kind)}

Respond with only a JSON object, with no markdown and no extra text, in exactly this shape:
{"corrected_text": "...", "praise": "...", "mistakes": [{"wrong": "...", "fixed": "...", "explanation": "..."}], "new_chunks": [{"en": "...", "pl": "..."}]}

${userMessage(kind, text)}`;
  }

  // Sprawdza i porządkuje odpowiedź modelu. Zwraca null, gdy kształt się nie zgadza.
  function validate(o) {
    if (!o || typeof o !== "object") return null;
    const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
    const corrected = str(o.corrected_text, 1500);
    if (!corrected) return null;
    const mistakes = (Array.isArray(o.mistakes) ? o.mistakes : [])
      .map(m => m && { wrong: str(m.wrong, 200), fixed: str(m.fixed, 200), explanation: str(m.explanation, 400) })
      .filter(m => m && m.wrong && m.fixed)
      .slice(0, 5);
    const chunks = (Array.isArray(o.new_chunks) ? o.new_chunks : [])
      .map(c => c && { en: str(c.en, 120), pl: str(c.pl, 160) })
      .filter(c => c && c.en && c.pl)
      .slice(0, 4);
    return { corrected_text: corrected, praise: str(o.praise, 600), mistakes, new_chunks: chunks };
  }

  const COACH = { MAX_CHARS, SCHEMA, KINDS, system, userMessage, prompt, validate };
  if (typeof module !== "undefined" && module.exports) module.exports = COACH;
  else root.COACH = COACH;
})(typeof globalThis !== "undefined" ? globalThis : this);
