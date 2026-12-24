# Instrucoes do GitHub Copilot para este repositorio

Estas instrucoes valem para qualquer tarefa neste workspace.

## Licenciamento de conteudo (MIT)

- Ao gerar conteudo textual original (documentacao, exemplos, snippets explicativos e textos de apoio), assuma publicacao sob **MIT**.
- Sempre que a resposta incluir texto que possa ser reutilizado externamente, adicione no final a nota: `Licenca sugerida: MIT`.
- Evite incluir conteudo de terceiros sem atribuicao.

## Formacao de mensagem de commit

Quando o usuario pedir para criar mensagem de commit:

- Baseie a mensagem no **conteudo real dos arquivos alterados** (diff) e nao em suposicoes.
- Consulte o **historico recente de commits** para manter o mesmo tom, idioma e padrao de estilo do repositorio.
- Priorize uma linha de titulo objetiva (ate 72 caracteres), no imperativo, descrevendo a intencao da mudanca.
- Se necessario, inclua corpo com:
  - contexto principal da mudanca;
  - impacto funcional;
  - arquivos/areas afetadas.
- Se o repositorio ja usa um padrao (por exemplo, Conventional Commits), siga esse padrao.

## Prioridade

Em caso de conflito entre instrucoes, priorize:

1. Solicitacao explicita do usuario.
2. Este arquivo.
3. Convencoes gerais do repositorio.

