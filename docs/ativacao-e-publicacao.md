# Ativação e plano final de publicação

Regra de ouro: **o merge do PR nº 2 dispara o deploy do site** (workflow em `push` na `main`). Por isso o merge só
acontece na publicação coordenada, depois dos itens "antes do merge" abaixo. Este PR, mesmo mergeado, **não ativa o
formulário**: sem a variável do repositório o site usa o caminho por e-mail.

## 1. Configurações necessárias

### Site (GitHub → Settings → Secrets and variables → Actions → **Variables**; todas são públicas)

| Variável | Valor | Efeito |
|---|---|---|
| `NEXT_PUBLIC_PRIVACY_API_BASE_URL` | `https://us-central1-checklistguincho-doug.cloudfunctions.net` | **liga** o formulário integrado. Vazia = caminho por e-mail |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | chave pública do Turnstile | exibe o widget; **só junto** com o segredo do backend (ver abaixo) |
| `NEXT_PUBLIC_LEGAL_API_BASE_URL` | opcional (mesmo valor acima é o padrão) | origem da leitura dos documentos |

### Backend (Secret Manager do projeto `checklistguincho-doug`; responsabilidade da frente Ops/backend)

`PRIVACY_HASH_PEPPER` (≥ 24 caracteres), `MAIL_SMTP_HOST`, `MAIL_SMTP_PORT`, `MAIL_SMTP_USER`, `MAIL_SMTP_PASS`,
`MAIL_FROM_ADDRESS`, `MAIL_FROM_NAME`, `MAIL_REPLY_TO` e, opcional, `TURNSTILE_SECRET_KEY`. Sem eles os endpoints
respondem 503 e **nada é criado** (o site cai para o caminho por e-mail). DNS do remetente (SPF/DKIM/DMARC): ver
`docs/email-transacional-privacidade.md` do backend.

**Acoplamento do Turnstile:** se `TURNSTILE_SECRET_KEY` existir no backend, o token passa a ser obrigatório e todo envio
sem ele vira 400. Portanto o segredo do backend e `NEXT_PUBLIC_TURNSTILE_SITE_KEY` no site devem ser ativados **na mesma
janela** (a chave do site precisa estar cadastrada para o domínio `guincheck.com.br` no Cloudflare).

### Documentos legais

Nenhuma configuração: a página lê `getPublicLegalDocument` ao abrir. Para ter também a cópia confirmada no repositório,
depois que o Ops publicar: `npm run legal:sync`, conferir o diff de `content/legal/synced/*.json` e commitar.

## 2. Estado do PR nº 2 (merge)

Verificado em 30/11/2026: `mergeable: MERGEABLE`, `mergeStateStatus: CLEAN`, **0 commits** da `origin/main` fora da branch
(a base do PR, `cfbdf2b`, é o topo atual da `main`), `git merge-tree` sem conflitos e a `main` sem proteção de branch que
bloqueie. Não foi necessário atualizar a branch nem resolver conflito; **sem force push**. A indicação de "não mergeável"
vista antes não se reproduz: o GitHub calcula esse estado de forma assíncrona e pode devolver `UNKNOWN`/desatualizado logo
depois de um push. Se voltar a aparecer, rodar `git fetch && git merge origin/main` na branch (nunca rebase forçado na `main`).

## 3. Plano final de publicação (ordem)

Antes do merge (nada disso é feito por este PR):

1. Backend: segredos e DNS do remetente (e-mail de teste entregue em caixas de provedores diferentes).
2. Backend: deploy das Functions do PR nº 90 (rotas novas ficam sem efeito visível até haver documento publicado).
3. Backend: homologar com `node scripts/check-backend.ts` e `--submit` (e-mails de teste), e o fluxo manual com e-mail
   real controlado (pedido → e-mail → clicar → Ops com selo de identidade → bloqueio da exclusão sem identidade/UID).
4. Ops (PR nº 17): publicar o Hosting; conferir a central de solicitações com origem `site`.
5. Textos jurídicos **aprovados**: o Ops publica Termos e Política em conjunto. Até lá, `/privacidade` mostra o texto
   legado e `/termos` fica "em atualização" (sem indexação).
6. Aparelhos físicos (lista em `docs/validacao-integrada.md`).

Publicação coordenada:

7. Definir as variáveis do site (tabela acima). Turnstile junto com o segredo, se for usado.
8. Merge do PR nº 2 → deploy automático. Conferir em aba anônima: `/termos`, `/privacidade` (com âncoras),
   `/exclusao-de-conta`, `/exclusao-de-conta/confirmar#t=…` e os links do rodapé.
9. Google Play (manual, fora deste PR): privacidade `https://guincheck.com.br/privacidade`, exclusão
   `https://guincheck.com.br/exclusao-de-conta`; revisar a declaração de Segurança dos dados.

## 4. Rollback

| Situação | Ação |
|---|---|
| Formulário com problema | esvaziar `NEXT_PUBLIC_PRIVACY_API_BASE_URL` e reexecutar o workflow (`workflow_dispatch`): volta ao caminho por e-mail em minutos, sem mexer em código |
| Documento publicado com erro | o Ops publica nova versão (a página atualiza sozinha); se a cópia `synced` estiver errada, reverter o commit do arquivo |
| Problema geral no site | `git revert` do merge do PR nº 2 em nova PR (sem force push) ou reexecutar o workflow no commit anterior; o domínio e o `CNAME` não são tocados |
| Backend | reverter Functions/Hosting para a release anterior (backend: contrato §10); o site continua funcionando com o legado e o caminho por e-mail |

## 5. O que permanece como contingência

O caminho por e-mail continua funcional e testado: sem backend configurado, ou quando o backend responde 503/5xx, o
formulário e as mensagens de erro oferecem `suporte@guincheck.com.br` e o WhatsApp; nada é simulado como recebido.
Solicitações recebidas por e-mail entram no Ops por `createPrivacyRequest` (origem `email`).
