# Gramatyka krok po kroku

Aplikacja do nauki gramatyki angielskiej dla Polaków, poziom A1–B1: 12 tygodni z krokami (krótkie wyjaśnienie i od razu ćwiczenia), testy modułów, powtórki błędów, fiszki ze słówkami i czasownikami nieregularnymi oraz notatki (przewodnik po czasach, przyimki, zaimki, notatki z lekcji).

Czysty HTML, CSS i JavaScript, bez frameworka i bez zależności.

## Budowanie

```bash
npm run build
```

Powstają dwa pliki:

- `dist/artifact.html` – wersja do opublikowania na claude.ai,
- `dist/index.html` – pełna strona do otwarcia z dysku albo do własnego hostingu.

## Struktura

```text
src/
  head.html, body.html, styles.css   szkielet strony i style
  data/                               treść: tygodnie, kroki, testy, notatki, słówka
  js/engine.js                        logika aplikacji
tools/build.js                        składa wszystko w jeden plik
```

Skrypty są sklejane w kolejności z listy `SCRIPTS` w `tools/build.js`: najpierw dane, potem silnik.
