// Testy serwera z udawanym klientem Claude (bez sieci i bez klucza). Uruchomienie: npm test
const test = require("node:test");
const assert = require("node:assert");
const { createApp } = require("./index");

const GOOD = {
  corrected_text: "Yesterday I went to work.",
  praise: "Dobrze użyty czas przeszły.",
  mistakes: [{ wrong: "goed", fixed: "went", explanation: "go jest nieregularne: go – went – gone." }],
  new_chunks: [{ en: "go to work", pl: "iść do pracy" }]
};

function fakeClient(reply) {
  const calls = [];
  return {
    calls,
    messages: { create: async p => { calls.push(p); if (reply instanceof Error) throw reply; return reply; } }
  };
}

async function withServer(opts, fn) {
  const srv = createApp(opts).listen(0);
  await new Promise(r => srv.once("listening", r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  try { await fn(base); } finally { srv.close(); }
}
const post = (base, body) => fetch(base + "/api/coach", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

test("health", async () => {
  await withServer({ client: null }, async b => {
    assert.deepStrictEqual(await (await fetch(b + "/api/health")).json(), { ok: true, ai: false });
  });
});

test("coach: wymusza narzędzie i zwraca poprawiony wynik", async () => {
  const c = fakeClient({ content: [{ type: "tool_use", name: "give_feedback", input: GOOD }] });
  await withServer({ client: c, model: "m-test" }, async b => {
    const r = await post(b, { kind: "journal", text: "Yesterday I goed to work." });
    assert.strictEqual(r.status, 200);
    assert.deepStrictEqual(await r.json(), GOOD);
    const p = c.calls[0];
    assert.strictEqual(p.model, "m-test");
    assert.deepStrictEqual(p.tool_choice, { type: "tool", name: "give_feedback" });
    assert.match(p.messages[0].content, /goed/);
  });
});

test("coach: walidacja wejścia", async () => {
  await withServer({ client: fakeClient({}) }, async b => {
    assert.strictEqual((await post(b, { kind: "x", text: "hi" })).status, 400);
    assert.strictEqual((await post(b, { kind: "journal", text: "   " })).status, 400);
    assert.strictEqual((await post(b, { kind: "journal", text: "a".repeat(601) })).status, 400);
    assert.strictEqual((await post(b, { kind: "__proto__", text: "hi" })).status, 400);
  });
});

test("coach: brak klucza, zły format, błąd API, limit", async () => {
  await withServer({ client: null }, async b => {
    assert.strictEqual((await post(b, { kind: "journal", text: "hi" })).status, 503);
  });
  await withServer({ client: fakeClient({ content: [{ type: "text", text: "oops" }] }) }, async b => {
    assert.deepStrictEqual(await (await post(b, { kind: "journal", text: "hi" })).json(), { error: "invalid_json" });
  });
  await withServer({ client: fakeClient(Object.assign(new Error("boom"), { status: 500 })) }, async b => {
    assert.strictEqual((await post(b, { kind: "journal", text: "hi" })).status, 502);
  });
  const c = fakeClient({ content: [{ type: "tool_use", input: GOOD }] });
  await withServer({ client: c, perHour: 2 }, async b => {
    await post(b, { kind: "journal", text: "hi" });
    await post(b, { kind: "journal", text: "hi" });
    assert.strictEqual((await post(b, { kind: "journal", text: "hi" })).status, 429);
  });
});
