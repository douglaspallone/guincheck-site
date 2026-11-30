# Entrega — páginas legais, exclusão de conta e rodapé

## 1. Diagnóstico

- Site institucional: **Next.js 16 (App Router) com `output: 'export'`**, Tailwind 4 + componentes shadcn, pnpm.
- Publicação: GitHub Pages por Actions (`.github/workflows/deploy.yml`), a cada push em `main`; artefato `./out`;
  domínio `guincheck.com.br` via `public/CNAME` (não alterado). Repositório: `douglaspallone/Site_Guincheck`.
- Já existia `/privacidade` em produção (`origin/main`, commit `ce3d9df`, texto fixo no código; a `main` local estava
  10 commits atrás e não foi tocada). Não havia Termos nem exclusão de conta. O Pages serve `/rota` a partir de `rota.html`.
- Sem backend no repositório. O backend jurídico está em desenvolvimento em `guincheck-legal-docs`
  (`feat/legal-documents-backend`, ainda sem commit/deploy): já define leitura pública e solicitações de privacidade.

## 2. Arquivos

Novos: `app/termos`, `app/exclusao-de-conta` (+ `/confirmar`), `components/legal/*`, `components/account-deletion/*`,
`components/conditional-analytics.tsx`, `lib/institutional.ts`, `lib/legal/*`, `lib/privacy/deletion.ts`,
`content/legal/{legacy,synced}`, `scripts/sync-legal.ts`, `public/{termos,privacidade,exclusao-de-conta}/index.html`
(redirecionam a variante com barra final, preservando `#âncora`), `tests/*`, `docs/*`.
Alterados: `app/privacidade/page.tsx` (mesmo texto, nova estrutura), `components/footer.tsx` (Informações legais),
`app/layout.tsx` (analytics condicional, `metadataBase`), `package.json` (scripts), `tsconfig.json`
(`allowImportingTsExtensions`), `deploy.yml` (Node 22, testes, variáveis públicas).
**Home e blocos comerciais não foram modificados** (só o rodapé, que ganhou a área legal).

## 3. Estrutura das páginas

`/termos` e `/privacidade`: título, versão, data de publicação/atualização, início da vigência, código de integridade,
sumário (lateral fixo no desktop; recolhível no celular), texto integral, botão de impressão (a impressão oculta menus),
links cruzados, identificação e canais. `/privacidade` tem chamada visível para "Excluir minha conta".
`/exclusao-de-conta`: título e descrição pedidos, identificação do app (GuinCheck, `com.ncc.checklistguincho`) e do
desenvolvedor, formulário, avisos, checkbox desmarcado, botão amarelo com estado de carregamento.
Sem login, sem cookies, sem analytics (o `Analytics` global é suprimido nestas rotas), sem dados em URL.

## 4. Testes

- `npm test`: 25 testes (hash cruzado com o código real do backend, validação estrita, adulteração, vigência,
  precedência, âncoras, datas, leitura ao vivo, e-mail, formulário, rede/timeout/5xx/429, token no fragmento).
- `tests/e2e/smoke.mjs` (Chromium **e WebKit**/Playwright, backend simulado, **sem contas reais**): 43 verificações — rotas diretas
  e variante com barra, texto legado preservado, âncoras, impressão, sem cookies/armazenamento/terceiros, backend
  indisponível/adulterado/futuro/novo, celular 390 px, teclado, erros associados, caminho por e-mail sem simular
  recebimento, envio válido, clique duplo (1 requisição), 500/rede/429 com nova tentativa, confirmação por fragmento, rodapé.
- Resultado: 25/25, 43/43 em cada motor e, **contra o backend real no emulador**, 19/19 (`tests/e2e/integrated.mjs`). Validação integrada (estado, Safari/iOS, execução do que falta): `docs/validacao-integrada.md`. Não cobertos (dependem de infraestrutura ainda inexistente): envio real de e-mail,
  Turnstile real, enumeração de contas, registro no Ops, iOS/Safari físico (usado Chromium; layout sem recursos
  específicos), DNS/HTTPS reais. Evidências: `docs/evidencias/*.jpg`.

## 4.1 Rodada de integração final (27/11/2026)

- Contrato de exclusão atualizado (`contrato-exclusao-de-conta.md`): bloqueio no backend quando a identidade não está confirmada **ou** não há UID válido; link expirado (`410`); reenvio = repetir a solicitação com o mesmo e-mail (novo token, mesma resposta pública). O contrato definitivo do backend ainda não existe: a reconciliação é pontual em `lib/privacy/deletion.ts`.
- Formulário: o site nunca exibe texto de erro vindo do servidor; confirmação expirada com "Pedir um novo link"; campos não controlados e botão desabilitado até carregar (corrige perda de texto e envio nativo antes da hidratação, achado no WebKit).
- `/termos` e `/privacidade` sem documento vigente ganham `noindex`; `/termos` segue em "em atualização" (nenhum texto incompleto é publicado como oficial); texto legado de privacidade inalterado.
- Âncoras: os cinco ids testados com documento gerado pelo backend real (`tests/fixtures/server-document-anchors.json`). O backend commitado só reserva `inteligencia-artificial`: **pendência para o Ops** reservar também `whatsapp`, `retencao`, `exclusao-de-dados`, `direitos-dos-titulares`.
- Novo `scripts/check-backend.ts` para validar o backend real de teste quando existir.

## 5. Consolidação final (30/11/2026)

- **Contrato definitivo reconciliado** com o backend (PR nº 90, `fd1a26a`): `requestId` em UUID v4 (inclusive no
  fallback sem `crypto.randomUUID`), 400 genérico, 403/404/405/5xx tratados como indisponível, 410 = expirado
  (24 h), 400 = inválido ou usado, 503 quando o backend está sem segredos. Âncoras reservadas no backend. Ver
  `contrato-exclusao-de-conta.md` e `contrato-documentos-legais.md`.
- **Validação integrada:** ver `validacao-integrada.md` (inclui o JDK 21 isolado, sem alterar o Java da máquina).
- **Merge:** PR nº 2 `MERGEABLE/CLEAN`, sem conflitos e sem atraso em relação à `main`.
- **Ativação e publicação:** ver `ativacao-e-publicacao.md` (variáveis do site, segredos do backend, ordem, rollback).
- Sem merge, sem deploy, sem alteração no Play Console. Texto legado de privacidade preservado.

## 6. Pendências restantes

1. Segredos/DNS do remetente e Turnstile (backend) e teste de e-mail **real**; só então definir a variável do site.
2. Aprovação jurídica e publicação conjunta dos Termos e da Política pelo Ops (hoje: legado + "em atualização").
3. Dados jurídicos definitivos (empresa/responsável): o bloco "Identificação e contato" usa rótulos neutros e o texto
   legado de privacidade (que cita "4C Solutions") **não foi alterado**.
4. Aparelhos físicos (iPhone/Android, leitor de tela, e-mail real no celular).
5. Play Console: URLs e declaração de Segurança dos dados (manual, depois da ativação real).

## 7. URLs para a Google Play

- Política de Privacidade: `https://guincheck.com.br/privacidade`
- Exclusão de conta e dados: `https://guincheck.com.br/exclusao-de-conta`
- (Termos: `https://guincheck.com.br/termos`; confirmação por e-mail: `https://guincheck.com.br/exclusao-de-conta/confirmar#t=<token>`)
