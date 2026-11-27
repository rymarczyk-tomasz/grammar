// Składa aplikację z plików w src/ w dwa pliki:
//   dist/artifact.html – wersja do opublikowania na claude.ai (claude.ai sam dokłada <!doctype> i <head>)
//   dist/index.html    – pełna strona do własnego hostingu (np. serwer z folderu server/)
// Użycie: node tools/build.js
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const read = f => fs.readFileSync(path.join(root, f), "utf8");

// Kolejność ma znaczenie: dane muszą być załadowane przed silnikiem, a moduły korzystające z silnika po nim.
const SCRIPTS = [
  "src/data/base.js",
  "src/data/steps-1-2.js",
  "src/data/weeks-7-12.js",
  "src/data/extra.js",
  "src/data/lessons-nov.js",
  "src/data/prepositions.js",
  "src/data/pronouns.js",
  "src/data/steps-3-4-6.js",
  "src/data/steps-7-9.js",
  "src/data/steps-10-12.js",
  "src/js/engine.js",
  "shared/coach.js",
  "src/js/ai.js",
  "src/js/journal.js"
];

// Ten sam drobny reset, który claude.ai dokłada do opublikowanej strony.
const RESET = ":root{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}" +
  "body{margin:0;font:14px system-ui,-apple-system,'Segoe UI',sans-serif}img{max-width:100%}[hidden]{display:none!important}";

function bundle() {
  const head = read("src/head.html").trim();
  const css = read("src/styles.css").trim();
  const body = read("src/body.html").trim();
  const js = SCRIPTS.filter(f => fs.existsSync(path.join(root, f))).map(read).join("\n");
  const page = `${head}\n<style>${css}\n</style>\n\n${body}\n\n<script>\n${js}</script>\n`;
  const standalone = `<!doctype html>\n<html lang="pl">\n<head>\n<meta charset="utf-8">\n` +
    `<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n<style>${RESET}</style>\n` +
    `${head}\n<style>${css}\n</style>\n</head>\n<body>\n${body}\n\n<script>\n${js}</script>\n</body>\n</html>\n`;
  return { page, standalone, js };
}

module.exports = { bundle, SCRIPTS };

if (require.main === module) {
  const { page, standalone } = bundle();
  fs.mkdirSync(path.join(root, "dist"), { recursive: true });
  fs.writeFileSync(path.join(root, "dist", "artifact.html"), page);
  fs.writeFileSync(path.join(root, "dist", "index.html"), standalone);
  console.log(`dist/artifact.html – ${Math.round(page.length / 1024)} KB`);
  console.log(`dist/index.html    – ${Math.round(standalone.length / 1024)} KB`);
}
