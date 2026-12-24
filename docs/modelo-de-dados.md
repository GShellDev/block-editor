# Modelo de dados — Block Editor (workspace por blocos)

**Status:** aprovado em 23/12/2026, com o conjunto recomendado da seção 5 (EAV/JSONB, TipTap com schema próprio, Better Auth e tempo real por invalidação via WebSocket no MVP).
**Data:** 23/12/2026
**Banco:** Postgres (JSONB, índices GIN, FTS). ORM: Drizzle.

## 1. Princípios

1. **Tudo é um bloco.** Página, parágrafo, to-do, imagem, database e linha de database são o mesmo registro em `blocks`.
2. **Dois ponteiros:** `parent_id` (árvore + herança de permissão) e `position` (fractional index, ordem entre irmãos).
3. **IDs estáveis, nunca nomes como chave.** Renomear propriedade/página não quebra nada.
4. **Schema flexível com integridade onde importa:** JSONB para o que varia por tipo; colunas e FKs para o que é estrutural.
5. **Soft-delete em tudo que o usuário vê** (lixeira + restauração), hard-delete só por job de retenção.
6. **Toda linha pertence a um workspace** (direta ou via bloco), para permissão e futura fragmentação.

## 2. Diagrama (visão geral)

```mermaid
erDiagram
    users ||--o{ workspace_members : participa
    workspaces ||--o{ workspace_members : tem
    workspaces ||--o{ blocks : contem
    blocks ||--o{ blocks : "pai de"
    blocks ||--o| data_sources : "database tem"
    data_sources ||--o{ properties : define
    data_sources ||--o{ records : contem
    blocks ||--o| records : "registro e pagina"
    records ||--o{ property_values : tem
    properties ||--o{ property_values : tipa
    properties ||--o{ relations : liga
    records ||--o{ relations : "de/para"
    data_sources ||--o{ views : exibe
    blocks ||--o{ page_permissions : protege
    blocks ||--o{ comments : recebe
    blocks ||--o{ block_versions : historico
    workspaces ||--o{ files : armazena
    workspaces ||--o{ activity_log : audita
```

## 3. Tabelas

### 3.1 Identidade e workspaces

```sql
users (
  id uuid PK,
  name text NOT NULL,
  email citext NOT NULL UNIQUE,
  image text,
  created_at timestamptz NOT NULL DEFAULT now()
)

workspaces (
  id uuid PK,
  name text NOT NULL,
  icon text,
  created_at timestamptz NOT NULL DEFAULT now()
)

workspace_members (
  workspace_id uuid FK workspaces ON DELETE CASCADE,
  user_id uuid FK users ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('admin','member','guest')),
  PRIMARY KEY (workspace_id, user_id)
)
```

### 3.2 O bloco universal

```sql
blocks (
  id uuid PK,                        -- gerado no cliente (UUID v4): criação otimista/offline
  workspace_id uuid FK workspaces ON DELETE CASCADE,
  parent_id uuid FK blocks,          -- NULL = página raiz do workspace
  type text NOT NULL,                -- page, paragraph, heading_1, to_do, database, ...
  properties jsonb NOT NULL DEFAULT '{}',
  position text NOT NULL,            -- fractional index entre irmãos
  version int NOT NULL DEFAULT 1,    -- concorrência otimista
  created_by uuid FK users,
  last_edited_by uuid FK users,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz             -- lixeira
)
INDEX (workspace_id, parent_id, position)
INDEX GIN (properties)
```

**`properties` por tipo (exemplos):**

```jsonc
// page
{ "title": [{"text":"Projetos"}], "icon":"🗂️", "cover": {"file_id":"..."} }
// paragraph / heading / quote / callout
{ "title": [{"text":"Texto ", }, {"text":"rico","marks":[{"type":"bold"}]}] }
// to_do
{ "title": [{"text":"Revisar proposta"}], "checked": false }
// code
{ "title": [{"text":"const x = 1"}], "language": "typescript" }
// image / file
{ "file_id": "...", "caption": [{"text":"Diagrama"}] }
// database
{ "title": [{"text":"Tarefas"}], "data_source_ids": ["..."] }
// synced_block (referência ao original)
{ "synced_from_block_id": "..." }
```

Rich text é sempre lista de segmentos `{text, marks[]}`; marcas: `bold`, `italic`, `underline`, `strikethrough`, `code`, `link{href}`, `mention{blockId}`, `date{start,end}`.

**Regras de integridade (validadas no servidor):**
- `parent_id` precisa estar no mesmo workspace; ciclo na árvore é proibido (checar ancestrais ao mover).
- Mover bloco = trocar `parent_id` + `position` numa transação, incrementando `version`.
- Apagar página marca `deleted_at` nela e nos descendentes (mesma transação); restaurar reverte o lote pelo `deleted_at` comum.

### 3.3 Databases: data sources, propriedades, registros

```sql
data_sources (
  id uuid PK,
  database_block_id uuid FK blocks ON DELETE CASCADE,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
)

properties (
  id uuid PK,
  data_source_id uuid FK data_sources ON DELETE CASCADE,
  name text NOT NULL,
  type text NOT NULL,   -- ver 3.4
  config jsonb NOT NULL DEFAULT '{}',
  position text NOT NULL,
  deleted_at timestamptz
)
INDEX (data_source_id, position)

records (
  page_block_id uuid PK FK blocks ON DELETE CASCADE,
  data_source_id uuid FK data_sources ON DELETE CASCADE
)
INDEX (data_source_id)

property_values (
  record_page_id uuid FK records ON DELETE CASCADE,
  property_id uuid FK properties ON DELETE CASCADE,
  value jsonb,          -- formato por tipo, ver 3.4
  PRIMARY KEY (record_page_id, property_id)
)
INDEX GIN (value)
```

O título do registro é o `properties.title` do bloco-página; a propriedade do tipo `title` aponta para ele (não duplica valor em `property_values`).

### 3.4 Tipos de propriedade: `config` e `value`

| Tipo | `config` | `value` (JSONB) |
|---|---|---|
| `title` | — | (no bloco) |
| `rich_text` | — | `[{"text":"..."}]` |
| `number` | `{"format":"currency","currency":"BRL"}` | `1234.56` |
| `select` / `status` | `{"options":[{"id","name","color","group"}]}` | `"option_id"` |
| `multi_select` | idem | `["option_id", ...]` |
| `date` | `{"include_time":false}` | `{"start":"2026-12-23","end":null}` |
| `person` | — | `["user_id", ...]` |
| `files` | — | `["file_id", ...]` |
| `checkbox` | — | `true` |
| `url` / `email` / `phone` | — | `"texto"` |
| `relation` | `{"target_data_source_id","inverse_property_id","limit"}` | (tabela `relations`) |
| `rollup` | `{"relation_property_id","target_property_id","aggregation":"sum"}` | calculado na leitura |
| `formula` | `{"expression":"...","ast":{...}}` | calculado na leitura |
| `created_time` / `last_edited_time` / `created_by` / `last_edited_by` | — | derivado do bloco |
| `unique_id` | `{"prefix":"TAR"}` | sequencial por data source |

### 3.5 Relations, rollups e formulas

```sql
relations (
  property_id uuid FK properties ON DELETE CASCADE,
  from_record_page_id uuid FK records ON DELETE CASCADE,
  to_record_page_id uuid FK records ON DELETE CASCADE,
  PRIMARY KEY (property_id, from_record_page_id, to_record_page_id)
)
INDEX (to_record_page_id)
```

- **Relation inversa:** ao criar a propriedade, cria-se a inversa na data source alvo; escrever de um lado escreve o espelho na mesma transação.
- **Rollup:** agregação calculada na leitura (`count`, `sum`, `avg`, `min`, `max`, `percent_checked`, `earliest_date`, `latest_date`, `show_unique`). Cache curto só se a medição pedir.
- **Formula:** expressão do usuário compilada para AST na gravação (parser próprio, sem `eval`); avaliação no servidor sobre os valores do registro; dependências extraídas da AST para detectar ciclo entre formulas.

### 3.6 Views

```sql
views (
  id uuid PK,
  data_source_id uuid FK data_sources ON DELETE CASCADE,
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('table','board','calendar','gallery','list')),
  config jsonb NOT NULL DEFAULT '{}',
  position text NOT NULL
)
```

`config` guarda filtro (AST), ordenação, agrupamento e propriedades visíveis:

```jsonc
{
  "filter": {"and": [
    {"property_id":"...","operator":"equals","value":"em_andamento"},
    {"property_id":"...","operator":"date_before","value":"next_week"}
  ]},
  "sorts": [{"property_id":"...","direction":"asc"}],
  "group_by_property_id": "...",
  "visible_property_ids": ["...", "..."]
}
```

O motor de consulta traduz a AST para SQL parametrizado sobre `property_values` (operadores por tipo validados contra o schema). View vinculada = bloco `database` apontando para a mesma data source com `view_id` próprio nas `properties`.

### 3.7 Permissões

```sql
page_permissions (
  block_id uuid FK blocks ON DELETE CASCADE,
  subject_type text NOT NULL,  -- user | group | public_link
  subject_id text NOT NULL,    -- user_id ou token do link
  level text NOT NULL CHECK (level IN ('view','comment','edit','full')),
  expires_at timestamptz,
  PRIMARY KEY (block_id, subject_type, subject_id)
)
```

Resolução: papel no workspace como base; sobe a árvore de `parent_id` até a regra explícita mais próxima; regra mais restritiva vence para convidados. Cache curto por `(user_id, block_id)`. Link público é um sujeito com token e nível máximo `comment`.

### 3.8 Colaboração, histórico e arquivos

```sql
comments (
  id uuid PK,
  block_id uuid FK blocks ON DELETE CASCADE,
  author_id uuid FK users,
  body jsonb NOT NULL,          -- rich text
  resolved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
)

block_versions (                -- histórico/restauração
  block_id uuid FK blocks ON DELETE CASCADE,
  version int NOT NULL,
  properties jsonb NOT NULL,
  edited_by uuid FK users,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (block_id, version)
)

files (
  id uuid PK,
  workspace_id uuid FK workspaces ON DELETE CASCADE,
  storage_key text NOT NULL,    -- objeto no R2/S3/MinIO
  name text NOT NULL,
  mime_type text NOT NULL,
  size_bytes bigint NOT NULL,
  uploaded_by uuid FK users,
  created_at timestamptz NOT NULL DEFAULT now()
)

activity_log (
  id uuid PK,
  workspace_id uuid FK workspaces ON DELETE CASCADE,
  actor_id uuid FK users,
  action text NOT NULL,         -- block.created, property.updated, ...
  block_id uuid,
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
)
INDEX (workspace_id, created_at DESC)
```

### 3.9 Busca

```sql
search_index (
  block_id uuid PK FK blocks ON DELETE CASCADE,
  workspace_id uuid NOT NULL,
  title text NOT NULL DEFAULT '',
  body text NOT NULL DEFAULT '',
  tsv tsvector GENERATED ALWAYS AS (
    setweight(to_tsvector('portuguese', title), 'A') ||
    setweight(to_tsvector('portuguese', body), 'B')
  ) STORED
)
INDEX GIN (tsv)
```

Atualizado por job assíncrono a cada escrita de bloco. A consulta filtra por workspace e ACL **antes** de retornar — busca nunca vaza título de página sem permissão. V2: `pgvector` para busca semântica.

## 4. Consultas representativas

**Filhos de uma página, na ordem:**
```sql
SELECT * FROM blocks
WHERE parent_id = $1 AND deleted_at IS NULL
ORDER BY position;
```

**Registros de uma data source com valores (view tabela):**
```sql
SELECT r.page_block_id, b.properties->'title' AS title,
       jsonb_object_agg(pv.property_id, pv.value) AS values
FROM records r
JOIN blocks b ON b.id = r.page_block_id AND b.deleted_at IS NULL
LEFT JOIN property_values pv ON pv.record_page_id = r.page_block_id
WHERE r.data_source_id = $1
GROUP BY r.page_block_id, b.properties;
```

**Rollup: % de tarefas concluídas por projeto (relation tarefa→projeto):**
```sql
SELECT rel.to_record_page_id AS project_id,
       count(*) AS total,
       count(*) FILTER (WHERE pv.value = 'true'::jsonb) AS done
FROM relations rel
LEFT JOIN property_values pv
  ON pv.record_page_id = rel.from_record_page_id
 AND pv.property_id = $done_property_id
WHERE rel.property_id = $relation_property_id
GROUP BY rel.to_record_page_id;
```

**Salvamento com concorrência otimista:**
```sql
UPDATE blocks
SET properties = $2, version = version + 1, updated_at = now()
WHERE id = $1 AND version = $3;
-- 0 linhas = conflito: cliente recarrega o bloco
```

## 5. Decisões em aberto para sua avaliação

1. **Valores de database em EAV/JSONB** (proposto) vs. um JSONB único por registro vs. colunas dinâmicas. EAV facilita filtro/índice por propriedade e evolução de schema; JSONB único simplifica leitura da linha inteira.
2. **Editor:** TipTap/ProseMirror com schema próprio (mais arquitetura para mostrar) vs. BlockNote (entrega mais rápido, menos controle do modelo).
3. **Auth:** Better Auth (organizações/workspaces nativos) vs. Auth.js.
4. **Nome e visibilidade do repositório:** decidido em 23/12/2026 — `Frotas/block-editor`, privado por enquanto (nome e visibilidade mantidos como criados).
5. **Tempo real no MVP:** invalidação via WebSocket (proposto) vs. já entrar com Yjs/CRDT na Fase 3.

## 6. O que fica fora do modelo inicial

Automações, formulários, gráficos, timeline, API pública, agentes de IA, offline completo e apps mobile. As tabelas acima não bloqueiam nenhum deles: automação vira `automations` + fila; formulário vira bloco que escreve em `records`; API pública lê as mesmas tabelas com token por workspace.
