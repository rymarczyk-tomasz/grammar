// Serwer aplikacji „Gramatyka krok po kroku”.
// - serwuje zbudowaną stronę (dist/index.html),
// - pośredniczy w rozmowie z Claude API (POST /api/coach), żeby klucz ANTHROPIC_API_KEY
//   został na serwerze i nigdy nie trafił do przeglądarki.
// Uruchomienie: npm start (konfiguracja w pliku .env w katalogu głównym repozytorium).
const fs = require("fs");
const path = require("path");
const express = require("express");
const COACH = require("../shared/coach");

const ROOT = path.join(__dirname, "..");

// Prosty odczyt pliku .env (bez dodatkowych zależności). Zmienne już ustawione w systemie mają pierwszeństwo.
function loadEnv(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!m || line.trim().startsWith("#")) continue;
    let v = m[2];
    if (/^(['"]).*\1$/.test(v)) v = v.slice(1, -1);
    if (process.env[m[1]] === undefined) process.env[m[1]] = v;
  }
}

// Limit zapytań na adres IP w oknie godzinowym (w pamięci – wystarcza dla jednej instancji).
function rateLimiter(perHour) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now(), key = req.ip || "?";
    const list = (hits.get(key) || []).filter(t => now - t < 3600e3);
    if (list.length >= perHour) {
      res.set("Retry-After", String(Math.ceil((list[0] + 3600e3 - now) / 1000)));
      return res.status(429).json({ error: "rate_limited" });
    }
    list.push(now);
    hits.set(key, list);
    if (hits.size > 5000) for (const [k, v] of hits) if (!v.some(t => now - t < 3600e3)) hits.delete(k);
    next();
  };
}

function createApp({ client, model = "claude-haiku-5-5", perHour = 60, staticDir = path.join(ROOT, "dist") } = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", "loopback");
  app.use(express.json({ limit: "8kb" }));

  app.get("/api/health", (req, res) => res.json({ ok: true, ai: !!client }));

  app.post("/api/coach", rateLimiter(perHour), async (req, res) => {
    const { kind, text } = req.body || {};
    if (typeof kind !== "string" || !Object.prototype.hasOwnProperty.call(COACH.KINDS, kind))
      return res.status(400).json({ error: "bad_kind" });
    const t = typeof text === "string" ? text.trim() : "";
    if (!t || t.length > COACH.MAX_CHARS) return res.status(400).json({ error: "bad_text", max: COACH.MAX_CHARS });
    if (!client) return res.status(503).json({ error: "no_api_key" });
    try {
      // Wymuszenie formatu: model musi „wywołać” narzędzie give_feedback z danymi zgodnymi ze schematem.
      const msg = await client.messages.create({
        model,
        max_tokens: 1024,
        system: COACH.system(kind),
        tools: [{ name: "give_feedback", description: "Return feedback on the learner's English text.", input_schema: COACH.SCHEMA }],
        tool_choice: { type: "tool", name: "give_feedback" },
        messages: [{ role: "user", content: COACH.userMessage(kind, t) }]
      });
      const block = (msg.content || []).find(b => b.type === "tool_use");
      const out = COACH.validate(block && block.input);
      if (!out) return res.status(502).json({ error: "invalid_json" });
      res.json(out);
    } catch (e) {
      const status = e && e.status;
      console.error("[coach]", status || "", e && e.message);
      if (status === 429) return res.status(429).json({ error: "rate_limited" });
      res.status(502).json({ error: "upstream_error" });
    }
  });

  app.use("/api", (req, res) => res.status(404).json({ error: "not_found" }));
  app.use(express.static(staticDir, { index: "index.html", maxAge: "5m" }));
  return app;
}

module.exports = { createApp, loadEnv };

if (require.main === module) {
  loadEnv(path.join(ROOT, ".env"));
  let client = null;
  if (process.env.ANTHROPIC_API_KEY) {
    const Anthropic = require("@anthropic-ai/sdk");
    client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  } else {
    console.warn("Brak ANTHROPIC_API_KEY – aplikacja działa, ale sprawdzanie przez Claude jest wyłączone.");
  }
  if (!fs.existsSync(path.join(ROOT, "dist", "index.html"))) console.warn("Brak dist/index.html – uruchom najpierw: npm run build");
  const port = Number(process.env.PORT) || 8787;
  const app = createApp({
    client,
    model: process.env.CLAUDE_MODEL || "claude-haiku-5-5",
    perHour: Number(process.env.RATE_LIMIT_PER_HOUR) || 60
  });
  app.listen(port, process.env.HOST || "0.0.0.0", () => console.log(`Gramatyka działa na porcie ${port}`));
}
