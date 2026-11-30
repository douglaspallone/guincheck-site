# Validação integrada — 30/11/2026

Versões validadas: site = branch `feat/paginas-legais-exclusao-conta` (PR nº 2); backend = `NaoCompreCursos/guincheck-app`
PR nº 90, `feat/legal-documents-backend` @ `fd1a26a`; Ops = `douglaspallone/guincheck-ops-center` PR nº 17 (aberto,
mergeável; não foi executado aqui, a validação cobre o backend que ele consome).

## Resultado

| Suíte | Onde | Resultado |
|---|---|---|
| Unitários do site (`npm test`) | Node | **25/25** |
| Site com backend simulado (`tests/e2e/smoke.mjs`) | Chromium 156 e WebKit 27.2 (iPhone 13) | **43/43** em cada |
| **Site + backend REAL no emulador** (`tests/e2e/integrated.mjs`) | Chromium e WebKit | **19/19** em cada |
| Backend: `test:privacy-deletion` (inclui o teste que executa o **cliente real do site**) | Emulator Suite, JDK 21 | **20/20** |
| Backend: `test:legal` | Emulator Suite, JDK 21 | **14/14** |
| Typecheck do projeto | tsc | sem erros nos arquivos do site |

O que o `integrated.mjs` exercita no backend real (Functions + Auth + Firestore, e-mail em `emulatorMailSink`):

- **Documentos reais:** 404 antes da publicação (site cai no legado / "em atualização"); publicação conjunta pelo Ops
  (callables reais); versão, vigência e **hash conferido no navegador**; só campos públicos na resposta; as **cinco
  âncoras** com carga fria; **atualização independente** (nova Política sem alterar os Termos); backend bloqueado → página
  mantém o texto de origem.
- **Exclusão:** e-mail **com** conta e **sem** conta → **mesma tela**, protocolo no mesmo formato e **e-mail idêntico**
  (neutro); Ops enxerga as duas (origem `site`, uma com UID, outra sem; nada excluído); repetir o pedido devolve o mesmo
  protocolo e não reenvia; abrir o link **não** confirma, clicar confirma a posse e **não** exclui; uso único; **expirado
  (410)** → tela de prazo → "Pedir um novo link" → novo token, mesmo protocolo, **token antigo morre**, novo confirma;
  códigos inventados → 400 genérico; honeypot responde sucesso sem gravar nem enviar; `requestId` fora de UUID → 400;
  **limite por IP** → 429 no formulário real; CORS e método.

Reaproveitadas as evidências do backend (testes dele): bloqueio da exclusão sem identidade confirmada **ou** sem UID,
chaves HMAC de limites, e-mail neutro, vínculo de conta só com e-mail idêntico, lápide, migração.

## Ambiente Java (isolado)

Os emuladores atuais exigem JDK 21+; a máquina tem Java 1.8 (usado no Android) e **não foi alterada**. Foi baixado um
Temurin 21 numa pasta temporária e usado **só no ambiente de cada processo** (`JAVA_HOME`/`PATH` definidos no próprio
comando do PowerShell). Conferido ao final: `java -version` do sistema continua 1.8 e `JAVA_HOME` continua indefinido.
Para repetir: criar um checkout do backend (`git archive`), `npm ci` em `functions/`, apontar `guincheck-site` ao lado
(o teste do backend importa `../../guincheck-site/lib/privacy/deletion.ts`) e rodar o `integrated.mjs` dentro de
`firebase emulators:exec` (portas próprias, `--config`, para não colidir com outras execuções).

## Não validável aqui (precisa de ambiente real ou aparelho)

| Item | Motivo | Quando/como |
|---|---|---|
| Envio **real** de e-mail (entrega, spam, SPF/DKIM/DMARC) | emulador usa sink | antes de ativar: pedido real com e-mail controlado (backend: `email-transacional-privacidade.md` §5) |
| **Turnstile** real (widget + `siteverify`) | sem chave/segredo Cloudflare e fora do emulador | ao ativar: `NEXT_PUBLIC_TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY` juntos |
| `X-Forwarded-For`, CORS de produção e 503 sem segredos | só no Cloud Functions real | `node scripts/check-backend.ts` (e `--submit` em homologação) |
| Leitura dos documentos **definitivos** | textos ainda não aprovados/publicados | após a publicação conjunta |
| Ops (interface) recebendo a solicitação | PR nº 17 não foi executado aqui | conferir em homologação o selo de identidade e o vínculo de conta |
| **Aparelho físico** (iPhone/Android) | só motores de navegador | lista abaixo |

### Pendências em aparelho físico

1. iPhone (Safari): foco/zoom ao tocar nos campos (usam 16 px), teclado de e-mail, rolagem do sumário recolhível, impressão/
   PDF da Política, abertura do `mailto:` no app Mail e botão flutuante do WhatsApp sobre o conteúdo.
2. Android (Chrome): o mesmo, mais o link `https://guincheck.com.br/exclusao-de-conta` aberto a partir da Google Play.
3. Leitor de tela (VoiceOver/TalkBack): leitura dos erros do formulário e da tela "Solicitação recebida".
4. Receber o e-mail real no aparelho e abrir o link de confirmação a partir do app de e-mail (navegador embutido).

Observação sobre Safari: o Tab não passa por links por padrão (Option+Tab); o teste automatizado considera isso.
