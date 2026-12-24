# 🧱 Block Editor — workspace por blocos

Workspace colaborativo inspirado no Notion, construído como projeto de
portfólio: páginas, databases e views nascem de **um único modelo de
dados — tudo é um bloco**.

> Projeto de estudo/portfólio, sem afiliação com a Notion Labs. Nome,
> identidade e interface próprios.

## A ideia

Parágrafo, imagem, página e linha de database são o mesmo registro:
`id`, `type`, `properties`, filhos ordenados e um pai usado para
herança de permissões. Databases adicionam schema (propriedades),
relations, rollups, formulas e views (tabela, board, calendário...)
sobre esse mesmo modelo.

A análise completa que originou o projeto está em
[`docs/analise-notion.md`](docs/analise-notion.md), as decisões de
arquitetura em [`docs/arquitetura.md`](docs/arquitetura.md) e o modelo
de dados aprovado em [`docs/modelo-de-dados.md`](docs/modelo-de-dados.md).

## Stack

- **Next.js 16 + TypeScript + React 19** — app e API (App Router)
- **Tailwind CSS 4** — estilos
- **Postgres + Drizzle ORM** — blocos com `properties jsonb`, busca FTS
- **Editor de blocos** (TipTap/ProseMirror, schema próprio) — Fase 1
- **Better Auth** — autenticação e workspaces — Fase 0
- **WebSocket** — tempo real por invalidação no MVP (CRDT/Yjs como evolução)
- **Redis** — presença, filas e automações
- **R2/S3/MinIO** — arquivos
- **pnpm** — gerenciador de pacotes; devcontainer pronto para Codespaces

## Como rodar

```bash
cp .env.example .env.local
docker compose up -d        # Postgres, Redis e MinIO locais
pnpm install
pnpm db:generate            # gera as migrations a partir do schema
pnpm db:migrate
pnpm dev                    # http://localhost:3000
```

Verificações: `pnpm check` (lint + typecheck) e `pnpm build`.

## Roadmap

- [ ] **Fase 0 — Fundação:** auth, workspaces, membros, sidebar em árvore, lixeira
- [ ] **Fase 1 — Editor de blocos:** menu `/`, arrastar/aninhar, atalhos Markdown
- [ ] **Fase 2 — Databases:** propriedades, tabela/board, filtros, relation, rollup, formula
- [ ] **Fase 3 — Colaboração:** comentários, menções, presença, permissões por página
- [ ] **Fase 4 — Acabamento:** busca global, import/export Markdown e CSV, demo pública

Fora do MVP, de propósito: offline completo, CRDT, automações,
formulários, gráficos, timeline, API pública e agentes de IA.

## Estrutura

```text
src/
  app/          rotas e páginas (App Router)
  components/   componentes de UI e do editor
  contexts/     estado global (React Context)
  hooks/        hooks reutilizáveis
  db/           schema Drizzle e conexão
  libs/         modelo de blocos e utilitários
  types/        tipos compartilhados
docs/           análise, arquitetura e modelo de dados
```
