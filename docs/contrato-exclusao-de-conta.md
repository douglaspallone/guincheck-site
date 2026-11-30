# Contrato — solicitação pública de exclusão de conta (site ↔ backend GuinCheck)

Status: **DEFINITIVO — implementado no backend** (`NaoCompreCursos/guincheck-app`, PR nº 90, branch
`feat/legal-documents-backend`, commit `fd1a26a`: `functions/src/siteDeletion.ts`, `siteDeletionAdmin.ts` e as rotas em
`index.ts`; contrato do lado do backend: `docs/documentos-legais-contrato.md` §7). O cliente do site
(`lib/privacy/deletion.ts`, `components/account-deletion/*`) foi reconciliado com o código e **validado contra o backend
real no Emulator Suite** (`tests/e2e/integrated.mjs`, ver `docs/validacao-integrada.md`). O backend também executa, nos
testes dele, o **cliente real do site** (`tests/functions-privacy-deletion.test.ts`).

Sem `NEXT_PUBLIC_PRIVACY_API_BASE_URL` a página usa o caminho por e-mail e não simula recebimento nem protocolo.

## Reaproveitamento

O mecanismo de solicitações de privacidade do backend é reaproveitado integralmente (coleção `privacyRequests`, estados,
protocolo `PRV-AAAAMMDD-XXXXXX`, central do Ops). A porta de entrada pública só acrescenta os campos `siteRequestId`,
`siteEmailHash` e `verification`; **não há coleção, estado nem fluxo de exclusão novos** e o site **não** tem infraestrutura
de e-mail própria.

## Endpoints (HTTPS, `POST`, JSON, sem cookies, `Cache-Control: no-store`)

Base: `https://us-central1-checklistguincho-doug.cloudfunctions.net` (mesmo projeto do app).

### `requestSiteAccountDeletion`

Corpo: `{ email, reason?, confirmed: true, requestId, turnstileToken?, website: "" }`

| Campo | Regra no servidor |
|---|---|
| `email` | normalizado (NFC, minúsculas, ≤ 254, formato); inválido → 400 |
| `reason` | `null`/ausente ou um de `no_longer_use`, `found_other`, `price`, `technical`, `privacy`, `other`, `prefer_not`; **nunca obrigatório** |
| `confirmed` | deve ser `true` |
| `requestId` | **UUID** (o site gera v4; outro formato → 400); a mesma chave não serve a outro e-mail |
| `turnstileToken` | obrigatório **somente se** o segredo `TURNSTILE_SECRET_KEY` existir no backend |
| `website` | isca: preenchida → resposta de sucesso, nada gravado nem enviado |

Respostas e tratamento no site:

| Status | Corpo | Significado / o que o site faz |
|---|---|---|
| 200 | `{ ok: true, protocol }` | **idêntico exista ou não conta**; só então mostra "Solicitação recebida" e o protocolo |
| 400 | `{ error: "invalid_request" }` | qualquer falha de validação, sem detalhe; o site mostra texto fixo (nunca o do servidor) |
| 403 | `{ error: "forbidden" }` | `Origin` fora da lista; site: "indisponível" |
| 429 | `{ error: "rate_limited" }` | site: "Muitas tentativas" |
| 503 | `{ error: "unavailable" }` | sem segredos/e-mail configurados ou falha de envio (**nada é criado**); site: "indisponível" + caminho por e-mail |
| 5xx, sem `ok: true`, rede ou 15 s | — | site: "indisponível". **Nunca** mostra protocolo sem `ok: true` explícito |

Comportamento do servidor (fonte: contrato do backend §7):

- Mesmo trabalho com e sem conta (UID resolvido só no servidor); protocolo para toda solicitação válida; **e-mail neutro**
  e idêntico nos dois casos (não diz se há conta).
- Idempotência: mesma `requestId`, ou mesmo e-mail com exclusão aberta, devolve o protocolo existente.
- Token de confirmação: 32 bytes, **válido por 24 h**, uso único, só o SHA-256 no banco. Link:
  `https://guincheck.com.br/exclusao-de-conta/confirmar#t=<43 caracteres>` (fragmento: não vai a servidores nem a logs).
- Limites (chaves em HMAC-SHA256 com segredo): 8 pedidos/h por IP, 3/dia por e-mail, 300/h globais, 30 confirmações/h por IP.
- CORS: `https://guincheck.com.br`, `https://www.guincheck.com.br` e `SITE_PRIVACY_ALLOWED_ORIGINS`. Não é controle de abuso.
- Logs: só códigos de erro; nunca e-mail, IP, token ou corpo.

### Link expirado e reenvio

Não há endpoint de reenvio para o titular: **reenviar = repetir `requestSiteAccountDeletion` com o mesmo e-mail** (mesma
resposta pública, mesmo protocolo). O servidor só emite **novo token** (o anterior morre) e reenvia quando o token
**venceu**, com intervalo mínimo de 10 min e teto de 3 reenvios automáticos. Acima disso (ou se o primeiro envio nunca
saiu, nova tentativa após 60 s) só o Ops reenvia (`resendPrivacyRequestConfirmation`). Por isso, na tela de expirado, o
site orienta a refazer o pedido **e** a escrever ao suporte se o novo e-mail não chegar.

### `confirmSiteAccountDeletion`

`{ "token": "<43 caracteres>" }` → `200 { ok: true }` | `400 { error: "invalid_token" }` (desconhecido, formato inválido,
já usado ou pedido encerrado) | `410 { error: "expired" }` | `429` | `503`.

- Confirmar **só prova a posse do e-mail**: não exclui nada, não avança a análise e **não vincula conta**. O Ops vê
  `verification.accountAtConfirmation` (`same`, `none`, `appeared_later`, `changed`); o vínculo é do operador
  (`linkPrivacyRequestAccount`) e só é aceito se o e-mail do login do UID for **exatamente** o e-mail confirmado.
- O site só confirma **no clique** (POST): pré-visualizadores de link de e-mail não confirmam sozinhos. Remove o código
  da barra de endereço e reage a `hashchange`.

## Mapeamento no cliente (`lib/privacy/deletion.ts`)

| Resposta | Resultado no cliente |
|---|---|
| request 200 com `ok: true` | `received` (protocolo só se casar com `[A-Za-z0-9-]{6,40}`) |
| request 400 | `invalid` |
| request 429 | `rate_limited` |
| request 403/404/405/5xx/rede/timeout | `unavailable` |
| confirm 200 `ok: true` | `confirmed` |
| confirm 410 | `expired` |
| confirm 400/404 | `invalid_token` |
| confirm 429 | `rate_limited` |
| confirm 403/405/5xx/rede | `unavailable` |

## Ops

A solicitação aparece na lista "Solicitações de privacidade" (origem `site`, com o estado da verificação).
**Bloqueio no backend:** nenhuma exclusão ou conclusão como "Conta excluída" é aceita quando a identidade **não** estiver
confirmada **ou** quando não existir UID válido (as duas condições bloqueiam). Solicitações recebidas pelo caminho
alternativo (e-mail do suporte) entram no Ops por `createPrivacyRequest` com origem `email`, sem selo de identidade. A
exclusão em si segue o ciclo de vida de contas existente. Detalhes e testes: contrato do backend §8.

## E-mail e segredos

Implementado no backend com SMTP autenticado (`nodemailer`); o site **não** tem mecanismo de envio. Segredos no Secret
Manager, lidos na execução: `MAIL_SMTP_HOST/PORT/USER/PASS`, `MAIL_FROM_ADDRESS`, `MAIL_FROM_NAME`, `MAIL_REPLY_TO`,
`PRIVACY_HASH_PEPPER` (≥ 24 caracteres) e, opcional, `TURNSTILE_SECRET_KEY`. Sem eles os endpoints respondem 503 e nada é
criado. Passo a passo de ativação: `docs/ativacao-e-publicacao.md`.
