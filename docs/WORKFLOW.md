# Fluxo de trabalho

Este documento define como o GeoRural evolui. Ele complementa o
[`CONTRIBUTING.md`](../CONTRIBUTING.md) e vale para humanos e agentes.

## Princípios

1. **WIP = 1:** um PR por vez. Nada de PRs empilhados.
2. **Doc-first:** contrato e critérios de aceite antes da implementação.
3. **PRs pequenos:** uma tarefa, um assunto, commits atômicos.
4. **`main` sempre verde:** CI completo antes do merge.
5. **Backlog vivo:** ideias novas vão para o [`ROADMAP.md`](ROADMAP.md), não
   para o PR atual.

## Ciclo de uma tarefa

1. **Escolha a tarefa** no roadmap ou em uma issue.
2. **Atualize a documentação primeiro:**
   - `docs/API.md` para rotas/contratos;
   - `docs/DATABASE.md` para schema;
   - `docs/JOBS.md` para fila e ciclos de vida;
   - `docs/AUTH.md` para autenticação;
   - `docs/PERFORMANCE.md` para custo/memória;
   - `docs/README.md` para índices e links.
3. **Registre o critério de aceite** no PR: o que deve funcionar, o que não
   pode quebrar e como validar.
4. **Implemente** o código e os testes.
5. **Releia a documentação** e ajuste se a implementação mudou o contrato.
6. **Rode as verificações**:
   ```bash
   uv run ruff check src backend tests scripts
   uv run pytest -q
   cd frontend && npm run lint && npm run build
   ```
7. **Abra o PR**, aguarde todos os checks verdes e avise o dono.
8. **Após o merge**, atualize o roadmap e comece a próxima tarefa.

## Doc-first na prática

Doc-first não é burocracia. O nível de documentação acompanha o risco da
mudança:

| Mudança | Mínimo |
|---|---|
| bug pequeno sem mudança de contrato | critério de aceite no PR + doc afetado antes do merge |
| endpoint, payload ou erro novo | `docs/API.md` antes do código |
| coluna, tabela ou migration | `docs/DATABASE.md` antes do código |
| fila, status ou retry | `docs/JOBS.md` antes do código |
| autenticação, sessão ou permissões | `docs/AUTH.md` antes do código |
| decisão estrutural | ADR em `docs/decisions/` antes do código |

O primeiro commit do PR deve ser `docs:` quando houver contrato novo. O último
commit pode ser `docs:` para refletir ajustes descobertos na implementação.

## WIP = 1

- Uma branch, um PR.
- Não abra o próximo PR enquanto o atual não for mergeado.
- Se aparecer uma ideia nova, anote no roadmap com contexto suficiente para
  retomá-la depois.
- Se a tarefa atual crescer demais, pare e proponha uma divisão em PRs.

## Definition of Ready

Antes de codar:

- escopo delimitado;
- critério de aceite escrito;
- documentos afetados identificados;
- impacto em migration/dependência/compatibilidade conhecido;
- tarefa cabe em um PR pequeno.

## Definition of Done

- critério de aceite atendido;
- testes cobrindo o comportamento novo (quando aplicável);
- documentação atualizada;
- `ruff`, pytest, lint e build verdes;
- sem `.env`, modelos, dados, outputs ou credenciais no commit;
- PR com título Conventional Commits e descrição de validação.

## ADRs

Use `docs/decisions/` para decisões que serão difíceis de reverter ou que
afetam mais de uma área, por exemplo:

- troca de banco ou ORM;
- autenticação e autorização;
- fila de jobs e recuperação após restart;
- formato de relatório ou armazenamento de artefatos;
- dependência relevante.

Formato sugerido:

```text
docs/decisions/0001-titulo-curto.md
```

```markdown
# 0001 — Título

## Contexto
## Decisão
## Alternativas consideradas
## Consequências
```

## O que não fazer

- Abrir PR para “arrumar tudo”.
- Misturar refactor, feature e documentação no mesmo commit.
- Mergear o próprio PR.
- Deixar documentação para depois do merge.
- Resolver uma ideia nova no meio do PR atual.
