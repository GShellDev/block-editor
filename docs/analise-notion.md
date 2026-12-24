# Análise do Notion para um projeto de portfólio

**Objetivo:** entender a arquitetura e as funcionalidades do Notion para desenvolver um produto similar — com identidade própria, sem copiar marca, textos, ícones ou interface pixel a pixel — e com escopo viável para portfólio.

**Data da análise:** 23/12/2026

## 1. A ideia central: tudo é um bloco

O Notion não é, no fundo, um editor de documentos com um banco de dados acoplado. É um único modelo de dados repetido bilhões de vezes:

- Parágrafo, título, to-do, imagem, página e linha de database são **blocos**.
- Cada bloco tem `id` (UUID), `type`, `properties` (um mapa de atributos), `content` (lista ordenada de IDs dos blocos filhos) e `parent` (ponteiro para cima, usado para herança de permissões).
- Uma **página** é um bloco cujo conteúdo é a árvore de blocos abaixo dela.
- Um **database** é um bloco especial: uma coleção com schema (propriedades), em que cada linha é uma página completa, com corpo próprio.
- **Colunas, toggles e listas aninhadas** não são recursos separados: são blocos contendo blocos. Indentar um item é movê-lo para dentro do `content` do bloco anterior.

Essa uniformidade explica quase tudo no produto: arrastar qualquer coisa para qualquer lugar, transformar um parágrafo em página, uma página em linha de database, sincronizar um bloco em várias páginas, comentar em qualquer nível.

### Consequência para o seu projeto

Se você modelar "documentos" e "tabelas" como coisas separadas, vai reconstruir um Google Docs + Airtable colados. Se modelar **um único tipo de registro (bloco) com tipos e filhos**, o comportamento "Notion" emerge naturalmente — e é isso que impressiona numa análise de portfólio.

## 2. Mapa de funcionalidades

### 2.1 Organização
- **Workspaces** e **teamspaces**: contêineres de permissão e navegação.
- **Páginas aninhadas** sem limite prático, com ícone, capa, favoritos e recentes.
- **Lixeira, histórico de versões** e restauração.
- **Busca global** com filtros por workspace, pessoa, data e tipo.

### 2.2 Editor de blocos
- Texto rico inline (negrito, links, menções, datas, equações).
- Blocos: parágrafo, títulos, listas, to-do, toggle, citação, callout, código, divisor, tabela simples, colunas, imagem/vídeo/arquivo, embed, bookmark, equação, sumário, breadcrumb.
- Comandos com `/`, arrastar e soltar, seleção múltipla, atalhos de Markdown.
- **Blocos sincronizados**: o mesmo conteúdo editável em várias páginas.
- **Botões e templates**: gerar estrutura repetida com um clique.

### 2.3 Databases (o coração)
- **Propriedades**: título, texto, número, select, multi-select, status, data, pessoa, arquivos, checkbox, URL, e-mail, telefone, criado/editado por/em, ID único.
- **Relation**: liga registros de um database a outro (ou a si mesmo), com relação inversa opcional.
- **Rollup**: agrega valores através de uma relation (contagem, soma, média, percentual, datas extremas).
- **Formula**: campo calculado com linguagem própria sobre as outras propriedades.
- **Views**: tabela, board (kanban), calendário, timeline, galeria, lista e gráficos — mesma base, filtros/ordenação/agrupamento diferentes por view.
- **Views vinculadas**: uma view de um database exibida dentro de outra página, com filtro próprio.
- **Templates de database**: novos registros nascem com propriedades e corpo pré-preenchidos.
- **Sub-itens e dependências** para gestão de projetos.
- Desde a API 2025-09-03, um database é um contêiner de uma ou mais **data sources**, cada uma com seu schema — evolução importante do modelo.

### 2.4 Colaboração e permissões
- Edição simultânea com presença (cursores/avatares), comentários em bloco ou página, menções e notificações.
- Permissões por página herdadas da árvore: ver, comentar, editar, acesso total; compartilhamento público por link; convidados.
- Histórico de alterações e restauração de versões.

### 2.5 Automação, API e IA
- **Automações de database**: gatilhos (registro criado/editado, propriedade muda) e ações (editar propriedade, notificar, enviar e-mail/webhook).
- **Formulários** que alimentam databases.
- **API pública REST** (páginas, blocos, databases/data sources, busca, comentários) e servidor MCP.
- **IA/agentes**: escrita assistida, busca semântica no workspace, agentes que executam tarefas em páginas e databases.
- **Importação/exportação** (Markdown, CSV, HTML, PDF) e integrações (Slack, GitHub, Google Drive etc.).

### 2.6 Clientes
- Web, desktop e mobile com cache local; modo offline com sincronização posterior.

## 3. Arquitetura conhecida do Notion (fontes públicas)

Pelo que o próprio Notion publicou em posts de engenharia e pelo que a API expõe:

- **Cliente React otimista**: a edição é aplicada localmente na hora, vira operações pequenas agrupadas em transações, guardadas numa fila local até o servidor aceitar. Cache de registros em SQLite (apps nativos) e IndexedDB/WASM-SQLite (web).
- **Servidor como árbitro**: recebe a transação, carrega os blocos envolvidos, aplica as operações numa cópia, valida permissões e coerência (antes/depois) e só então grava.
- **Postgres fragmentado por workspace**: cada bloco pertence a exatamente um workspace, então o particionamento é por `workspace_id`, com centenas de shards lógicos. Uma página e todos os seus blocos vivem no mesmo shard — sem consultas entre shards no caminho quente.
- **Tempo real por invalidação**: um serviço de mensagens (MessageStore) avisa via WebSocket que um registro mudou; os clientes buscam a versão nova.
- **Texto colaborativo**: historicamente last-write-wins por bloco; posts recentes descrevem a migração para CRDT no texto dentro dos blocos.
- **Data lake separado**: mudanças do Postgres são espelhadas (CDC/Kafka/S3) para busca, analytics e IA, sem pesar no banco transacional.
- **Arquivos e mídia** fora do banco, servidos por CDN.

### O que isso ensina para um projeto menor

Você não precisa de shards, data lake nem CRDT próprio para o portfólio. Precisa demonstrar que entendeu os **princípios**: modelo de blocos uniforme, cliente otimista, servidor validando permissões, sincronização por operações/invalidação e busca desacoplada da escrita.

## 4. Arquitetura proposta para o seu clone de portfólio

### 4.1 Stack sugerida (alinhada ao que você já usa)

| Camada | Escolha | Por quê |
|---|---|---|
| App | Next.js + TypeScript + React | Você já tem projetos nesse ecossistema; SSR ajuda páginas públicas |
| Editor | TipTap/ProseMirror com schema próprio de blocos, ou BlockNote | TipTap demonstra mais arquitetura; BlockNote entrega mais rápido |
| Drag and drop | dnd-kit | Reordenar blocos e cards do board |
| Banco | Postgres (Neon) + Drizzle | JSONB para propriedades flexíveis, FTS para busca |
| Auth | Better Auth ou Auth.js | Sessões, OAuth, organizações/workspaces |
| Tempo real | WebSocket próprio (ou Yjs + Hocuspocus na v2) | Invalidação primeiro; CRDT depois |
| Arquivos | Cloudflare R2 ou S3 | Upload com URL assinada |
| Busca | Postgres FTS (`tsvector`) no MVP | Sem serviço extra; Typesense/Meilisearch se precisar |
| Cache/filas | Redis (Upstash) | Presença, rate limit, jobs de automação |
| Deploy | Vercel + Neon + R2 | Custo zero/baixo para portfólio |

### 4.2 Modelo de dados

```text
users
workspaces
workspace_members        (user_id, workspace_id, role)

blocks                   -- o registro universal
  id uuid pk
  workspace_id
  parent_id              -- herança de permissão e árvore
  type                   -- page, paragraph, heading, to_do, database, ...
  properties jsonb       -- título/rich text e atributos do tipo
  position               -- fractional index para ordem entre irmãos
  version int            -- controle otimista de concorrência
  created_by, created_at, updated_at, deleted_at

databases                -- bloco + metadados
data_sources             -- schema de um database
properties               -- definição: nome, tipo, opções, ordem
records                  -- page_id (bloco) + data_source_id
property_values          -- record_id, property_id, value jsonb
relations                -- from_record, property_id, to_record
views                    -- data_source_id, tipo, config jsonb (filtro, sort, grupo)

page_permissions         -- block_id, subject (user/grupo/link), nível
comments                 -- block_id, autor, corpo, resolvido
files                    -- metadados do objeto no R2/S3
activity_log             -- auditoria e histórico
search_index             -- tsvector de título + texto extraído dos blocos
```

Decisões importantes:

1. **Blocos em tabela única com `properties jsonb`.** É o coração do modelo. Tipos novos não exigem migração.
2. **Ordem por fractional indexing** (`position` textual/decimal entre vizinhos), para arrastar sem renumerar a página inteira.
3. **Valores de database em `property_values` (EAV com JSONB)**, não colunas dinâmicas. Simples de evoluir; consultas de view viram joins/JSONB com índices GIN. Para portfólio, EAV bem indexado é suficiente e muito mais fácil de explicar.
4. **Relation como tabela de junção**, com inversa gerada. **Rollup** calculado na leitura (query agregada), com cache curto se doer.
5. **Formula com parser próprio para AST** e avaliação segura no servidor — nunca `eval`. Dependências entre propriedades detectadas na AST.
6. **Views guardam só configuração** (filtro como AST JSON, ordenação, agrupamento, propriedades visíveis). O motor de consulta traduz a AST para SQL parametrizado.

### 4.3 Sincronização e colaboração

- **MVP**: edição otimista no cliente, salvamento por bloco com `version` (se a versão mudou, o servidor responde conflito e o cliente recarrega o bloco), WebSocket avisando "bloco X mudou" para os outros clientes buscarem a versão nova. Presença simples por sala de página.
- **V2**: Yjs por página para texto colaborativo de verdade, com persistência do estado CRDT e snapshot periódico para os blocos. É o salto que separa "clone bonito" de "clone sério" — deixe para depois do MVP funcionando.

### 4.4 Permissões

- Papel no workspace (admin/membro/convidado) + ACL por página com herança pela árvore de `parent_id`.
- Resolução: sobe a árvore até achar uma regra explícita; cache curto por (usuário, página).
- Link público com token, nível somente leitura/comentário e expiração opcional.
- **Toda** leitura/escrita passa pela checagem no servidor — inclusive busca, que filtra por workspace e ACL antes de retornar.

### 4.5 Busca

- Extrair texto puro de título e blocos para `search_index` a cada escrita (job assíncrono).
- `tsvector` + ranking, destaque de trecho, filtros por tipo/workspace/autor.
- V2: embeddings (`pgvector`) para busca semântica e "pergunte ao workspace".

## 5. Escopo em fases

### Fase 0 — Fundação (semana 1)
Auth, workspaces, membros, layout com sidebar em árvore, páginas CRUD, lixeira.

### Fase 1 — Editor de blocos (semanas 2–3) ← o coração
Blocos de texto/título/lista/to-do/toggle/citação/callout/código/divisor, menu `/`, arrastar para reordenar e aninhar, atalhos Markdown, ícone/capa, páginas dentro de páginas.

### Fase 2 — Databases (semanas 3–5) ← o diferencial
Schema de propriedades, views tabela e board, filtros/ordenação, relation, rollup básico, formula simples, templates de registro, view vinculada em página.

### Fase 3 — Colaboração (semana 5–6)
Comentários e menções, presença, invalidação em tempo real, compartilhamento por link, permissões por página, histórico de versões (snapshot por página).

### Fase 4 — Acabamento de portfólio
Busca global, import/export Markdown e CSV, seed demo (wiki + projetos/tarefas + CRM simples), página pública de demonstração, README com diagramas e decisões, testes das partes críticas (permissões, formula, motor de filtros).

### Fora do MVP (de propósito)
Offline completo, CRDT, automações, formulários, gráficos, timeline, API pública, agentes de IA, apps mobile. Cada um vira uma "v2" documentada no roadmap — mostrar que você sabe o que **não** fazer é parte do portfólio.

## 6. Diferenciais para não ser "só um clone"

- **Templates em pt-BR** voltados a gestão/ERP (sua área): projetos, tarefas, clientes, financeiro simples.
- **Importador de Markdown** e exportação limpa — resolve uma dor real de quem sai do Notion.
- **API pública simples** com token por workspace, documentada com exemplos.
- **Auto-hospedável** com Docker Compose (app + Postgres + Redis + MinIO).
- **Acessibilidade e teclado** de primeira classe no editor.
- **IA opcional e transparente**: resumir página e gerar tarefas a partir de notas, com a chave do próprio usuário.

## 7. Riscos e armadilhas

1. **Escopo**: Notion tem uma década e centenas de engenheiros. Congele o MVP nas fases acima.
2. **Editor**: é onde projetos assim morrem. Use uma base madura (TipTap/BlockNote) e invista seu tempo no modelo de blocos e databases.
3. **Permissões vazando pela busca ou por relation**: teste com dois usuários desde cedo.
4. **Performance de página grande**: carregar blocos em lote, virtualizar listas longas, evitar N+1 ao montar a árvore.
5. **Schema evoluindo**: propriedades renomeadas/excluídas precisam de estratégia (soft-delete e IDs estáveis, nunca nome como chave).
6. **Marca**: nome, logo e visual próprios. "Inspirado no Notion" no README, nunca "clone do Notion" como produto.

## 8. Critérios de aceite do MVP

- Criar workspace, página e subpágina; editar blocos com `/`, arrastar e aninhar; recarregar e tudo persistir.
- Criar database de tarefas com status, responsável e prazo; ver em tabela e board; filtrar "minhas tarefas vencendo esta semana".
- Relacionar tarefas a projetos e ver no projeto o rollup de % concluído.
- Compartilhar uma página por link somente leitura e confirmar que um segundo usuário não edita nem vê o resto do workspace.
- Buscar um termo e achar página e registro de database, sem vazar conteúdo sem permissão.
- Demo pública com dados de exemplo em menos de 1 clique, sem cadastro.

## 9. Próximos passos sugeridos

1. Escolher nome e identidade do projeto.
2. Decidir editor: TipTap (mais arquitetura) ou BlockNote (mais velocidade).
3. Criar o repositório novo (os atuais estão arquivados) com monorepo, CI e seed demo desde o primeiro commit.
4. Implementar a Fase 0 e o modelo de blocos antes de qualquer tela bonita.
