# Gramatyka krok po kroku

Aplikacja do nauki gramatyki angielskiej dla Polaków, poziom A1–B1: 12 tygodni z krokami (krótkie wyjaśnienie i od razu ćwiczenia), testy modułów, powtórki błędów, fiszki ze słówkami i czasownikami nieregularnymi, notatki (przewodnik po czasach, przyimki, zaimki, notatki z lekcji) oraz **Myśl po angielsku** – mini-dziennik, w którym Claude poprawia 2–3 zdania o Twoim dniu i wyjaśnia błędy po polsku.

Front: czysty HTML, CSS i JavaScript, bez frameworka. Serwer: Node.js + Express + `@anthropic-ai/sdk`.

## Jak działa Claude (adapter)

`src/js/ai.js` wybiera drogę automatycznie:

| Gdzie otwarta jest aplikacja | Jak pyta Claude | Klucz API |
| --- | --- | --- |
| claude.ai (artefakt) | funkcja `sample` strony, w ramach konta użytkownika | niepotrzebny |
| własny serwer (np. Mikrus) | `POST /api/coach` → serwer → Claude API | tylko w `.env` na serwerze |
| plik otwarty z dysku | brak – dziennik działa bez sprawdzania | – |

Prompt, schemat odpowiedzi i walidacja są w jednym miejscu: `shared/coach.js` (używa go i przeglądarka, i serwer). Serwer wymusza format JSON przez tool use (`tool_choice`), a wynik zawsze przechodzi przez `COACH.validate`.

Odpowiedź ma kształt:

```json
{ "corrected_text": "...", "praise": "...",
  "mistakes": [{ "wrong": "...", "fixed": "...", "explanation": "..." }],
  "new_chunks": [{ "en": "...", "pl": "..." }] }
```

## Budowanie

```bash
npm run build
```

Powstają `dist/artifact.html` (do opublikowania na claude.ai) i `dist/index.html` (pełna strona dla serwera).

## Serwer

```bash
cp .env.example .env        # wpisz ANTHROPIC_API_KEY
npm run build
cd server && npm ci && npm test && npm start
```

Zmienne w `.env`:

- `ANTHROPIC_API_KEY` – klucz z console.anthropic.com (nigdy nie trafia do przeglądarki ani do repo),
- `CLAUDE_MODEL` – domyślnie `claude-haiku-5-5` (szybki i tani),
- `PORT` – domyślnie `8787`,
- `RATE_LIMIT_PER_HOUR` – limit sprawdzeń na adres IP, domyślnie 60.

Endpointy: `GET /api/health` → `{ ok, ai }`, `POST /api/coach` z `{ kind: "journal", text }` (do 600 znaków). Wszystko inne to statyczne pliki z `dist/`.

### Wdrożenie na Mikrusie

```bash
git clone https://github.com/rymarczyk-tomasz/grammar.git && cd grammar
cp .env.example .env && nano .env          # klucz API; PORT = jeden z portów przydzielonych w panelu Mikrusa
npm run build
cd server && npm ci --omit=dev
npm i -g pm2 && pm2 start index.js --name gramatyka && pm2 save && pm2 startup
```

Mikrus wystawia aplikację po HTTPS przez subdomenę z panelu (np. `bob192-<port>.wykr.es`) albo przez Cloudflare/własną domenę. Aktualizacja: `git pull && npm run build && pm2 restart gramatyka`.

## Struktura

```text
src/
  head.html, body.html, styles.css   szkielet strony i style
  data/                               treść: tygodnie, kroki, testy, notatki, słówka
  js/engine.js                        logika aplikacji
  js/ai.js                            adapter Claude (claude.ai albo własny serwer)
  js/journal.js                       zakładka „Myśl”: dziennik z poprawą
shared/coach.js                       prompt, schemat JSON i walidacja (front + serwer)
server/                               Express: proxy do Claude API + hosting dist/
tools/build.js                        składa wszystko w jeden plik
```

Skrypty są sklejane w kolejności z listy `SCRIPTS` w `tools/build.js`: najpierw dane, potem silnik, potem moduły.
