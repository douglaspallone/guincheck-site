# Contrato — documentos legais públicos (Ops → site)

Fonte única: o backend do GuinCheck (PR nº 90 de `NaoCompreCursos/guincheck-app`, `functions/src/legalDocuments*.ts`). O site **não** cria
outro esquema de versionamento: lê, valida e desenha. Referência no backend (ainda não publicado em produção, em
desenvolvimento na branch `feat/legal-documents-backend`).

## Leitura pública

`GET {LEGAL_API_BASE_URL}/getPublicLegalDocument?type=terms|privacy`
(padrão `https://us-central1-checklistguincho-doug.cloudfunctions.net`, CORS `*`, sem credenciais)

`200 { "document": PublicDocument }`, `404` enquanto nada foi publicado separadamente. `PublicDocument`
(`lib/legal/types.ts`): `type`, `version`, `hash`, `title`, `summary`, `effectiveAt`, `publishedAt`,
`sections[{ id, title, content, blocks }]`.

O site não recebe nem exibe: rascunhos, histórico, aceites, usuários, operadores, auditoria. O parser
(`parsePublicDocument`) descarta qualquer campo fora do contrato.

## Regras de exibição (`lib/legal/document.ts`)

1. Forma estrita (tipo esperado, versão, hash hex de 64, ids de seção `[a-z0-9-]`, blocos conhecidos, links só
   `https:`/`mailto:`). Texto sempre entra como nó de texto do React; nunca HTML.
2. **Hash conferido no navegador** com o mesmo algoritmo do servidor (JSON canônico + SHA-256). Verificado contra um
   vetor gerado pelo código real do backend (`tests/fixtures/server-document.json`). Não confere → ignorado.
3. Vigência futura (o backend ainda não suporta) nunca é exibida como atual.
4. Falha/404/adulteração → permanece a fonte local; nada é inventado.

## Fontes e precedência

1. **Ao vivo** (leitura pública nesta visita, íntegra e vigente);
2. **Cópia confirmada** `content/legal/synced/<tipo>.json` (`npm run legal:sync`, também no `prebuild`; só grava
   documento íntegro e vigente; mostra aviso "última versão confirmada" se o ao vivo falhar);
3. **Legado** `content/legal/legacy/privacy.json`: o texto que o site **já publicava** em `/privacidade`
   (commit `ce3d9df`), convertido em dados pelo AST do TSX, sem alteração de redação. Sem versão, hash ou vigência
   declarados (a página diz "Sem numeração" / "Não informado nesta versão").

Termos de Uso não existiam no site: sem fonte, `/termos` mostra "Documento em atualização" com os canais de contato.

## Âncoras

Os ids vêm do documento publicado. **As cinco âncoras da Política estão reservadas no backend** (contrato §7,
`RESERVED_SECTION_IDS`): `inteligencia-artificial`, `whatsapp`, `retencao`, `exclusao-de-dados`,
`direitos-dos-titulares`. Só a Política as usa (nos Termos são recusadas). A ausência de uma delas não bloqueia a
publicação (o Ops avisa) e o link abre o documento no início. Verificado com o backend real: `tests/e2e/integrated.mjs`
abre cada `/privacidade#<id>` com carga fria (conteúdo chega depois do HTML).

Enquanto a Política publicada não tiver as cinco, o site mantém **aliases** para o texto legado (`ANCHOR_ALIASES`):
`#retencao` e `#exclusao-de-dados` → "Retenção e exclusão"; `#direitos-dos-titulares` → "Direitos do usuário". Um id real
igual ao alias sempre prevalece (com a Política nova os aliases deixam de ser usados). O texto legado **não tem** seções
de IA nem de WhatsApp: `#inteligencia-artificial` e `#whatsapp` só funcionam depois da publicação pelo Ops.

Antes do deploy das Functions o endereço de leitura responde 404 **sem CORS** (o navegador vê erro de rede): o site trata
"404 ou erro de rede" como "documento ainda não disponível" e segue com a fonte local.
