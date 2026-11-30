// Validação INTEGRADA: site real (build estático) + navegador real + backend REAL no Emulator Suite
// (Functions, Auth, Firestore). Nenhum dado real: contas e e-mails fictícios; o e-mail do backend sai para
// `emulatorMailSink` (nunca pela rede). Nenhuma exclusão real.
//
// Pré-requisitos:
//  - checkout do backend (guincheck-app, branch feat/legal-documents-backend) com `functions` compilado;
//  - JDK 21+ no PATH do processo (os emuladores atuais exigem);
//  - build do site apontando para o emulador:
//      NEXT_PUBLIC_PRIVACY_API_BASE_URL=http://127.0.0.1:5001/demo-guincheck/us-central1
//      NEXT_PUBLIC_LEGAL_API_BASE_URL=http://127.0.0.1:5001/demo-guincheck/us-central1
//  - Playwright (PLAYWRIGHT_MODULE) e SITE_DIR com esse build.
//
// Uso (na raiz do backend):
//   firebase emulators:exec --only auth,firestore,functions --project demo-guincheck \
//     "node <site>/tests/e2e/integrated.mjs"
import assert from "node:assert/strict"
import { createHash } from "node:crypto"
import { createServer } from "node:http"
import { createRequire } from "node:module"
import { existsSync, readFileSync, statSync } from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"

const require = createRequire(import.meta.url)
const pw = require(process.env.PLAYWRIGHT_MODULE || "playwright")
const ENGINE = process.env.BROWSER === "webkit" ? "webkit" : "chromium"
const SITE_DIR = path.resolve(process.env.SITE_DIR)
const SITE_ROOT = process.env.SITE_ROOT || path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\//, "")), "../..")
const PROJECT_ID = process.env.GCLOUD_PROJECT || "demo-guincheck"
const [FS_HOST, FS_PORT] = (process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8080").split(":")
const REST = `http://${FS_HOST}:${FS_PORT}/v1/projects/${PROJECT_ID}/databases/(default)/documents`
const FUNCTIONS_PORT = process.env.FUNCTIONS_PORT || "5001"
const FUNCTIONS = `http://127.0.0.1:${FUNCTIONS_PORT}/${PROJECT_ID}/us-central1`
const AUTH = `http://${process.env.FIREBASE_AUTH_EMULATOR_HOST || "127.0.0.1:9099"}/identitytoolkit.googleapis.com/v1`
const owner = { Authorization: "Bearer owner", "Content-Type": "application/json" }
const TAG = `site${Date.now()}`

const client = await import(pathToFileURL(path.join(SITE_ROOT, "lib/privacy/deletion.ts")).href)

// ---- Firestore / Auth / Functions do emulador ------------------------------------------------------------------------
const enc = (v) => {
  if (v === null) return { nullValue: null }
  if (v instanceof Date) return { timestampValue: v.toISOString() }
  if (typeof v === "string") return { stringValue: v }
  if (typeof v === "boolean") return { booleanValue: v }
  if (typeof v === "number") return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }
  if (Array.isArray(v)) return { arrayValue: { values: v.map(enc) } }
  return { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)])) } }
}
const dec = (v) => {
  if ("stringValue" in v) return v.stringValue
  if ("integerValue" in v) return Number(v.integerValue)
  if ("doubleValue" in v) return v.doubleValue
  if ("booleanValue" in v) return v.booleanValue
  if ("timestampValue" in v) return v.timestampValue
  if ("nullValue" in v) return null
  if ("mapValue" in v) return Object.fromEntries(Object.entries(v.mapValue.fields ?? {}).map(([k, x]) => [k, dec(x)]))
  if ("arrayValue" in v) return (v.arrayValue.values ?? []).map(dec)
}
const put = async (p, data) => {
  const r = await fetch(`${REST}/${p}`, { method: "PATCH", headers: owner, body: JSON.stringify({ fields: enc(data).mapValue.fields }) })
  assert.equal(r.status, 200, await r.text())
}
const list = async (col) => {
  const r = await fetch(`${REST}/${col}?pageSize=300`, { headers: owner })
  const b = await r.json()
  return (b.documents ?? []).map((d) => ({ __id: d.name.split("/").pop(), ...Object.fromEntries(Object.entries(d.fields ?? {}).map(([k, x]) => [k, dec(x)])) }))
}
const remove = (p) => fetch(`${REST}/${p}`, { method: "DELETE", headers: owner })
const patch = async (p, fields) => {
  const body = {}
  for (const [key, value] of Object.entries(fields)) {
    let cursor = body
    key.split(".").forEach((part, i, all) => {
      if (i === all.length - 1) cursor[part] = enc(value)
      else cursor = (cursor[part] ??= { mapValue: { fields: {} } }).mapValue.fields
    })
  }
  const mask = Object.keys(fields).map((k) => `updateMask.fieldPaths=${encodeURIComponent(k)}`).join("&")
  const r = await fetch(`${REST}/${p}?${mask}`, { method: "PATCH", headers: owner, body: JSON.stringify({ fields: body }) })
  assert.equal(r.status, 200, await r.text())
}
const createLogin = async (email) => {
  const r = await fetch(`${AUTH}/accounts:signUp?key=fake`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password: "senha-de-teste-123", returnSecureToken: true }) })
  return (await r.json()).localId
}
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url")
const fakeToken = (uid, claims = {}) => {
  const now = Math.floor(Date.now() / 1000)
  return `${b64({ alg: "none", typ: "JWT" })}.${b64({ iss: `https://securetoken.google.com/${PROJECT_ID}`, aud: PROJECT_ID, auth_time: now, iat: now, exp: now + 3600, sub: uid, user_id: uid, firebase: { sign_in_provider: "custom", identities: {} }, ...claims })}.`
}
const MASTER = `${TAG}-master`
const master = async (name, data = {}) => {
  const r = await fetch(`${FUNCTIONS}/${name}`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${fakeToken(MASTER, { opsRole: "master-dev" })}` }, body: JSON.stringify({ data }) })
  const b = await r.json()
  return { status: b.error?.status ?? "OK", message: b.error?.message, result: b.result }
}

// ---- Estado inicial: documento integrado antigo + documentos separados publicados pelo Ops --------------------------
const legacyHash = (version, title, summary, sections) => createHash("sha256").update(JSON.stringify({ version, title, summary, sections })).digest("hex")
const LEGACY = { version: "2026-04-22.2", title: "Termos integrados fictícios", summary: "Resumo integrado fictício.", sections: [{ title: "Seção legada", content: "Texto legado fictício." }] }
const REASON = "publicação de teste integrado no emulador"
const ANCHORS = [["inteligencia-artificial", "Uso de inteligência artificial"], ["whatsapp", "WhatsApp"], ["retencao", "Retenção"], ["exclusao-de-dados", "Exclusão de dados"], ["direitos-dos-titulares", "Direitos dos titulares"]]
const draft = (type, version, sections) => ({
  type, version,
  title: type === "terms" ? "Termos de Uso (fictício)" : "Política de Privacidade (fictícia)",
  summary: `Resumo fictício ${version}.`,
  effectiveAt: new Date(Date.now() - 60_000).toISOString(),
  changeReason: "Texto fictício para teste integrado",
  sections,
})
const termsSections = [{ id: "objeto", title: "Objeto", content: "Conteúdo fictício dos Termos.\n\n- item um\n- [link](https://guincheck.com.br)" }]
const privacySections = (tag) => ANCHORS.map(([id, title]) => ({ id, title, content: `Texto fictício (${tag}) da seção ${title}.\n\n- ponto A\n- ponto B` }))

async function seedAndPublish() {
  for (const parent of ["legalDocuments/terms", "legalDocuments/privacy", "legalDocuments/currentTerms"]) {
    for (const sub of ["versions", "drafts"]) for (const d of await list(`${parent}/${sub}`)) await remove(`${parent}/${sub}/${d.__id}`)
    await remove(parent)
  }
  await put(`adminUsers/${MASTER}`, { active: true, role: "master-dev", email: "master@ops.test" })
  const at = { effectiveAt: new Date("2026-04-22T03:00:00Z"), publishedAt: new Date("2026-04-22T03:00:00Z"), status: "published" }
  const h = legacyHash(LEGACY.version, LEGACY.title, LEGACY.summary, LEGACY.sections)
  await put("legalDocuments/currentTerms", { ...LEGACY, hash: h, ...at })
  await put(`legalDocuments/currentTerms/versions/${LEGACY.version}`, { ...LEGACY, hash: h, ...at })
}
async function publish(items) {
  const saved = {}
  for (const [type, version, sections] of items) {
    const s = await master("saveLegalDocumentDraft", { type, baseRevision: 0, draft: draft(type, version, sections) })
    assert.equal(s.status, "OK", s.message)
    saved[type] = s.result.revision
  }
  return saved
}

// ---- Servidor estático (imita o GitHub Pages) -----------------------------------------------------------------------
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml", ".json": "application/json", ".txt": "text/plain" }
const srv = createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname)
  for (const c of [p, `${p}.html`, path.join(p, "index.html")]) {
    const f = path.join(SITE_DIR, c)
    if (f.startsWith(SITE_DIR) && existsSync(f) && statSync(f).isFile()) {
      res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" })
      return res.end(readFileSync(f))
    }
  }
  res.writeHead(404, { "Content-Type": "text/html" })
  res.end(readFileSync(path.join(SITE_DIR, "404.html")))
})
await new Promise((r) => srv.listen(0, "127.0.0.1", r))
const BASE = `http://127.0.0.1:${srv.address().port}`

const results = []
async function check(name, fn) {
  try { await fn(); results.push(true); console.log(`  ✔ ${name}`) }
  catch (e) { results.push(false); console.log(`  ✘ ${name}\n      ${String(e.message).split("\n").slice(0, 5).join("\n      ")}`) }
}
const browser = await pw[ENGINE].launch()
console.log(`Motor: ${ENGINE} ${browser.version()}  |  site: ${BASE}  |  backend: ${FUNCTIONS}`)
const desktop = { viewport: { width: 1280, height: 900 }, locale: "pt-BR", timezoneId: "America/Sao_Paulo" }
const open = async (opts = desktop) => { const context = await browser.newContext(opts); return { context, page: await context.newPage() } }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// =====================================================================================================================
console.log("\nDocumentos legais reais (getPublicLegalDocument)")
await seedAndPublish()
const drafts = await publish([["terms", "T-INT-1", termsSections], ["privacy", "P-INT-1", privacySections("v1")]])

await check("antes da publicação o endpoint não expõe documento e o site cai no legado/atualização", async () => {
  const r = await fetch(`${FUNCTIONS}/getPublicLegalDocument?type=privacy`)
  assert.equal(r.status, 404)
  const { context, page } = await open()
  await page.goto(`${BASE}/privacidade`)
  await page.waitForTimeout(1500)
  assert.match(await page.locator("dl").first().innerText(), /Sem numeração/)
  await page.goto(`${BASE}/termos`)
  await page.waitForTimeout(1500)
  assert.ok(await page.getByText("Documento em atualização").isVisible())
  await context.close()
})

const joint = await master("publishLegalDocuments", { items: [{ type: "terms", draftRevision: drafts.terms, expectedCurrentHash: null }, { type: "privacy", draftRevision: drafts.privacy, expectedCurrentHash: null }], reason: REASON })
assert.equal(joint.status, "OK", joint.message)

await check("documentos publicados: versão, hash conferido no navegador, vigência e sumário reais", async () => {
  const body = await (await fetch(`${FUNCTIONS}/getPublicLegalDocument?type=privacy`)).json()
  const { context, page } = await open()
  await page.goto(`${BASE}/privacidade`)
  await page.getByText("P-INT-1", { exact: true }).waitFor()
  const meta = await page.locator("dl").first().innerText()
  assert.match(meta, new RegExp(body.document.hash.slice(0, 12)), "hash exibido = hash do backend")
  assert.equal(await page.locator('nav[aria-label="Sumário"] li').count(), 5)
  assert.equal(Object.keys(body.document).sort().join(","), "effectiveAt,hash,publishedAt,sections,summary,title,type,version", "só campos públicos")
  assert.equal(JSON.stringify(body).includes("uid"), false)
  await page.goto(`${BASE}/termos`)
  await page.getByText("T-INT-1", { exact: true }).waitFor()
  assert.ok(await page.getByText("Conteúdo fictício dos Termos.").isVisible())
  await context.close()
})
for (const [id] of ANCHORS) {
  await check(`link direto /privacidade#${id} (backend real)`, async () => {
    const { context, page } = await open()
    await page.goto(`${BASE}/privacidade#${id}`)
    await page.getByText("P-INT-1", { exact: true }).waitFor()
    await page.waitForTimeout(1300)
    const top = await page.evaluate((h) => document.getElementById(h).getBoundingClientRect().top, id)
    assert.ok(top >= -2 && top < 300, `top=${top}`)
    await context.close()
  })
}
await check("atualização independente: nova versão só da Política não altera os Termos", async () => {
  const s = await master("saveLegalDocumentDraft", { type: "privacy", baseRevision: 0, draft: draft("privacy", "P-INT-2", privacySections("v2")) })
  assert.equal(s.status, "OK", s.message)
  const cur = await (await fetch(`${FUNCTIONS}/getPublicLegalDocument?type=privacy`)).json()
  const p = await master("publishLegalDocuments", { items: [{ type: "privacy", draftRevision: s.result.revision, expectedCurrentHash: cur.document.hash }], reason: REASON })
  assert.equal(p.status, "OK", p.message)
  const { context, page } = await open()
  await page.goto(`${BASE}/privacidade`)
  await page.getByText("P-INT-2", { exact: true }).waitFor()
  assert.ok(await page.getByText("(v2)").first().isVisible())
  await page.goto(`${BASE}/termos`)
  await page.getByText("T-INT-1", { exact: true }).waitFor()
  await context.close()
})
await check("backend indisponível (requisição bloqueada): a página não quebra e mantém o texto de origem", async () => {
  const { context, page } = await open()
  await page.route(`${FUNCTIONS}/**`, (r) => r.abort("failed"))
  await page.goto(`${BASE}/privacidade`)
  await page.waitForTimeout(1500)
  assert.equal(await page.locator("h1").innerText(), "Política de Privacidade")
  assert.equal(await page.locator('nav[aria-label="Sumário"] li').count(), 12, "volta ao texto legado de origem")
  await context.close()
})

// =====================================================================================================================
console.log("\nSolicitação pública de exclusão (backend real)")
const EXISTING = `${TAG}-existe@teste.local`
const UNKNOWN = `${TAG}-nao-existe@teste.local`
const EXISTING_UID = await createLogin(EXISTING)
const sink = async () => (await list("emulatorMailSink")).sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)))
const tokenOf = (mail) => /#t=([A-Za-z0-9_-]{43})/.exec(mail.text)?.[1]
const submitInBrowser = async (email) => {
  const { context, page } = await open()
  await page.goto(`${BASE}/exclusao-de-conta`)
  await page.getByLabel(/E-mail cadastrado/).fill(email)
  await page.getByLabel(/Motivo da exclusão/).selectOption("price")
  await page.getByLabel("Confirmo que desejo solicitar").check()
  await page.getByRole("button", { name: "Solicitar exclusão da conta" }).and(page.locator(":enabled")).click()
  await page.getByRole("heading", { name: "Solicitação recebida" }).waitFor()
  const text = await page.locator("main").innerText()
  await context.close()
  return text
}
let screenExisting, screenUnknown
await check("e-mail COM conta e SEM conta: mesma tela, protocolo no mesmo formato, e-mail neutro idêntico", async () => {
  screenExisting = await submitInBrowser(EXISTING)
  screenUnknown = await submitInBrowser(UNKNOWN)
  const mask = (t) => t.replace(/PRV-\d{8}-[A-Z0-9]{6}/g, "PRV-X")
  assert.equal(mask(screenExisting), mask(screenUnknown))
  assert.match(screenExisting, /PRV-\d{8}-[A-Z2-9]{6}/)
  const mails = (await sink()).filter((m) => [EXISTING, UNKNOWN].includes(m.to))
  assert.equal(mails.length, 2, "um e-mail para cada solicitação")
  const norm = (m) => m.text.replace(/PRV-\d{8}-[A-Z0-9]{6}/g, "PRV-X").replace(/#t=[A-Za-z0-9_-]{43}/, "#t=TOKEN")
  assert.equal(norm(mails[0]), norm(mails[1]), "texto do e-mail não revela conta")
  assert.equal(mails[0].subject, mails[1].subject)
  assert.match(mails[0].text, /^[\s\S]*https:\/\/guincheck\.com\.br\/exclusao-de-conta\/confirmar#t=/m)
  assert.doesNotMatch(mails[0].text, /conta (existe|não existe|encontrada)/i)
})
await check("Ops vê as duas solicitações (origem site); só uma tem UID; nada foi excluído", async () => {
  const mine = (await list("privacyRequests")).filter((r) => [EXISTING, UNKNOWN].includes(r.requester?.email))
  assert.equal(mine.length, 2)
  assert.ok(mine.every((r) => r.origin === "site" && r.type === "deletion" && r.status === "received" && r.verification.status === "pending"))
  assert.equal(mine.find((r) => r.requester.email === EXISTING).uid, EXISTING_UID)
  assert.equal(mine.find((r) => r.requester.email === UNKNOWN).uid, null)
  assert.equal(JSON.stringify(mine).includes("tokenHash") && JSON.stringify(mine).match(/#t=/) !== null, false)
  const listed = await master("listPrivacyRequests", {})
  assert.equal(listed.status, "OK", listed.message)
  assert.equal((await list("deletedAccounts")).filter((d) => d.__id === EXISTING_UID).length, 0, "nenhuma conta excluída")
})
await check("repetir o pedido (mesmo e-mail) devolve o mesmo protocolo e não reenvia enquanto o token vale", async () => {
  const before = (await sink()).filter((m) => m.to === EXISTING).length
  const ids = client.newRequestId()
  const a = await client.submitDeletionRequest(FUNCTIONS, { email: EXISTING, reason: null, requestId: ids })
  const b = await client.submitDeletionRequest(FUNCTIONS, { email: EXISTING, reason: null, requestId: client.newRequestId() })
  assert.equal(a.kind, "received")
  assert.equal(a.protocol, b.protocol)
  assert.equal((await sink()).filter((m) => m.to === EXISTING).length, before)
})

console.log("\nConfirmação de identidade (backend real)")
await check("link do e-mail: abrir não confirma; clicar confirma a posse e NÃO exclui nada", async () => {
  const mail = (await sink()).find((m) => m.to === EXISTING)
  const token = tokenOf(mail)
  const { context, page } = await open()
  await page.goto(`${BASE}/exclusao-de-conta/confirmar#t=${token}`)
  await page.getByRole("button", { name: "Confirmar meu e-mail" }).and(page.locator(":enabled")).waitFor()
  let req = (await list("privacyRequests")).find((r) => r.requester?.email === EXISTING)
  assert.equal(req.verification.status, "pending", "abrir a página não confirma")
  assert.equal(new URL(page.url()).hash, "")
  await page.getByRole("button", { name: "Confirmar meu e-mail" }).click()
  await page.getByRole("heading", { name: "E-mail confirmado" }).waitFor()
  req = (await list("privacyRequests")).find((r) => r.requester?.email === EXISTING)
  assert.equal(req.verification.status, "verified")
  assert.equal(req.status, "received", "continua aguardando análise")
  assert.equal((await list("deletedAccounts")).filter((d) => d.__id === EXISTING_UID).length, 0)
  // uso único: o mesmo link de novo é inválido
  await page.goto(`${BASE}/exclusao-de-conta/confirmar#t=${token}`)
  await page.getByRole("button", { name: "Confirmar meu e-mail" }).and(page.locator(":enabled")).click()
  await page.getByText(/não é mais válido/).waitFor()
  await context.close()
})
await check("token expirado (410): tela de prazo; refazer o pedido reenvia com NOVO token e o antigo morre", async () => {
  const mail = (await sink()).find((m) => m.to === UNKNOWN)
  const oldToken = tokenOf(mail)
  const req = (await list("privacyRequests")).find((r) => r.requester?.email === UNKNOWN)
  const past = new Date(Date.now() - 3600_000)
  await patch(`privacyRequests/${req.__id}`, { "verification.expiresAt": past, "verification.sentAt": new Date(Date.now() - 3 * 3600_000) })
  const { context, page } = await open()
  await page.goto(`${BASE}/exclusao-de-conta/confirmar#t=${oldToken}`)
  await page.getByRole("button", { name: "Confirmar meu e-mail" }).and(page.locator(":enabled")).click()
  await page.getByRole("heading", { name: "O prazo deste link terminou" }).waitFor()
  assert.match(await page.locator("main").innerText(), /24 horas/)
  await page.getByRole("link", { name: "Pedir um novo link" }).click()
  await page.waitForURL(/\/exclusao-de-conta$/)
  await page.getByLabel(/E-mail cadastrado/).fill(UNKNOWN)
  await page.getByLabel("Confirmo que desejo solicitar").check()
  await page.getByRole("button", { name: "Solicitar exclusão da conta" }).and(page.locator(":enabled")).click()
  await page.getByRole("heading", { name: "Solicitação recebida" }).waitFor()
  const mails = (await sink()).filter((m) => m.to === UNKNOWN)
  assert.equal(mails.length, 2, "novo e-mail enviado")
  const newToken = tokenOf(mails[1])
  assert.notEqual(newToken, oldToken)
  const after = (await list("privacyRequests")).find((r) => r.requester?.email === UNKNOWN)
  assert.equal(after.protocol, req.protocol, "mesmo protocolo")
  // token antigo morreu (400, não 410)
  await page.goto(`${BASE}/exclusao-de-conta/confirmar#t=${oldToken}`)
  await page.getByRole("button", { name: "Confirmar meu e-mail" }).and(page.locator(":enabled")).click()
  await page.getByText(/não é mais válido/).waitFor()
  // token novo confirma
  await page.goto(`${BASE}/exclusao-de-conta/confirmar#t=${newToken}`)
  await page.getByRole("button", { name: "Confirmar meu e-mail" }).and(page.locator(":enabled")).click()
  await page.getByRole("heading", { name: "E-mail confirmado" }).waitFor()
  const done = (await list("privacyRequests")).find((r) => r.requester?.email === UNKNOWN)
  assert.equal(done.verification.status, "verified")
  assert.equal(done.uid, null, "sem conta: nada vinculado (o Ops só vincula se o e-mail do login for idêntico)")
  await context.close()
})
await check("códigos inventados e fora do formato: 400 sem detalhes", async () => {
  for (const token of ["A".repeat(43), "curto", "<script>"]) {
    const r = await fetch(`${FUNCTIONS}/confirmSiteAccountDeletion`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) })
    assert.equal(r.status, 400)
    assert.deepEqual(await r.json(), { error: "invalid_token" })
  }
})

console.log("\nValidação e proteção contra abuso (backend real)")
await check("400 genérico (sem dizer o que faltou) e honeypot responde como sucesso sem gravar nada", async () => {
  const bad = await fetch(`${FUNCTIONS}/requestSiteAccountDeletion`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: "x", confirmed: true, requestId: client.newRequestId() }) })
  assert.equal(bad.status, 400)
  assert.deepEqual(await bad.json(), { error: "invalid_request" })
  const noConfirm = await client.submitDeletionRequest(FUNCTIONS, { email: `${TAG}-bot@teste.local`, reason: null, requestId: client.newRequestId(), honeypot: "http://spam" })
  assert.equal(noConfirm.kind, "received")
  assert.equal((await list("privacyRequests")).filter((r) => r.requester?.email === `${TAG}-bot@teste.local`).length, 0)
  assert.equal((await sink()).filter((m) => m.to === `${TAG}-bot@teste.local`).length, 0)
})
await check("requestId que não é UUID é recusado (o cliente do site sempre gera UUID)", async () => {
  const r = await fetch(`${FUNCTIONS}/requestSiteAccountDeletion`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: `${TAG}-u@teste.local`, confirmed: true, requestId: "nao-e-uuid" }) })
  assert.equal(r.status, 400)
})
await check("limite por IP: o formulário real mostra 'Muitas tentativas' depois de vários pedidos", async () => {
  let limited = false
  for (let i = 0; i < 12 && !limited; i += 1) {
    const r = await client.submitDeletionRequest(FUNCTIONS, { email: `${TAG}-rl${i}@teste.local`, reason: null, requestId: client.newRequestId() })
    limited = r.kind === "rate_limited"
  }
  assert.ok(limited, "nenhum 429 após 12 pedidos do mesmo IP")
  const { context, page } = await open()
  await page.goto(`${BASE}/exclusao-de-conta`)
  await page.getByLabel(/E-mail cadastrado/).fill(`${TAG}-rl-final@teste.local`)
  await page.getByLabel("Confirmo que desejo solicitar").check()
  await page.getByRole("button", { name: "Solicitar exclusão da conta" }).and(page.locator(":enabled")).click()
  await page.getByRole("alert").filter({ hasText: "Muitas tentativas" }).waitFor()
  assert.equal(await page.getByRole("heading", { name: "Solicitação recebida" }).count(), 0)
  await context.close()
})
await check("CORS: origem do site permitida (emulador aceita qualquer origem); método GET recusado", async () => {
  const g = await fetch(`${FUNCTIONS}/requestSiteAccountDeletion`)
  assert.equal(g.status, 405)
  const pre = await fetch(`${FUNCTIONS}/requestSiteAccountDeletion`, { method: "OPTIONS", headers: { Origin: "https://guincheck.com.br", "Access-Control-Request-Method": "POST" } })
  assert.equal(pre.status, 204)
  assert.equal(pre.headers.get("access-control-allow-origin"), "https://guincheck.com.br")
})

await browser.close()
srv.close()
const failed = results.filter((ok) => !ok).length
console.log(`\n${results.length - failed}/${results.length} verificações passaram`)
process.exit(failed ? 1 : 0)
