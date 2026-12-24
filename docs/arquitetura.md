# Decisões de arquitetura

Resumo das decisões que guiam o Block Editor. A análise completa do Notion
está em [`analise-notion.md`](analise-notion.md).

## Princípios

1. **Tudo é um bloco.** Tabela única `blocks` com `type` e
   `properties jsonb`. Página, parágrafo, to-do e linha de database
   são o mesmo registro; tipos novos não exigem migração.
2. **Dois ponteiros por bloco.** `parent_id` para árvore e herança de
   permissões; `position` (fractional index) para ordem entre irmãos
   sem renumerar a página ao arrastar.
3. **Database = bloco + schema.** Cada data source tem propriedades
   com IDs estáveis (nunca o nome como chave). Valores em
   `property_values` (EAV com JSONB e índice GIN), não colunas
   dinâmicas.
4. **Relation é junção; rollup é agregação na leitura.** Formula é
   parser para AST com avaliação segura no servidor — nunca `eval`.
5. **View guarda só configuração.** Filtro como AST JSON traduzido
   para SQL parametrizado pelo motor de consulta.
6. **Cliente otimista, servidor árbitro.** Salvamento por bloco com
   `version`; conflito recarrega o bloco. Tempo real por invalidação
   via WebSocket no MVP; CRDT (Yjs) é v2.
7. **Permissão checada no servidor em tudo** — inclusive busca, que
   filtra por workspace e ACL antes de retornar qualquer resultado.

## Fora do MVP

Offline completo, CRDT, automações, formulários, gráficos, timeline,
API pública, agentes de IA e apps mobile. Cada item é uma v2
documentada, não uma promessa vaga.
