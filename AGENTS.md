# GeoRural — instruções para agentes

Este arquivo vale para qualquer agente de IA que trabalhe neste repositório.
Leia antes de alterar código:

1. [`README.md`](README.md)
2. [`CONTRIBUTING.md`](CONTRIBUTING.md)
3. [`docs/WORKFLOW.md`](docs/WORKFLOW.md)
4. [`docs/ROADMAP.md`](docs/ROADMAP.md)
5. O documento da área afetada (`docs/API.md`, `docs/DATABASE.md`, `docs/JOBS.md` etc.)

## Regra principal: WIP = 1

- **Um PR por vez.** Não abra o próximo PR antes do anterior ser mergeado.
- Antes de começar, confirme que a `main` está atualizada e que não há PR seu aberto.
- **Não empilhe PRs.** Se uma tarefa depende de outra, espere o merge.
- Se descobrir trabalho extra no meio do caminho, registre em
  [`docs/ROADMAP.md`](docs/ROADMAP.md). Não amplie o PR atual.
- Não crie uma branch nova enquanto o PR atual estiver aberto.

## Documentação primeiro (doc-first)

- Antes de implementar uma mudança de comportamento, API, banco, fila ou
  arquitetura, atualize a documentação e os critérios de aceite.
- O primeiro commit do PR deve ser `docs:` quando a mudança exigir contrato
  novo.
- Para correções pequenas, o mínimo é registrar o critério de aceite no PR e
  atualizar o documento afetado antes do merge.
- Mudanças de comportamento sem doc atualizado não estão prontas.
- Decisões estruturais (banco, autenticação, fila, dependência relevante)
  devem ser registradas em `docs/decisions/` no formato ADR.

## PRs e merge

- Título do PR em Conventional Commits; o squash usa o título.
- Commits atômicos: um assunto por commit; não misture refactor, feature e
  formatação.
- PRs pequenos. Se ficar grande demais, pare e proponha a divisão.
- **Nunca mergeie um PR.** O dono do repositório faz o squash merge.
- Aguarde **todos** os checks verdes e avise o usuário.
- Se o CI falhar, corrija no mesmo PR.

## Escopo

- Não faça refatorações amplas, troque dependências ou altere migrations sem
  confirmar antes.
- Não “aproveite” o PR para arrumar estilos, renomear arquivos ou resolver
  backlog.
- Preserve o comportamento existente quando o objetivo não for mudá-lo.
- Se precisar alterar um contrato público, documente impacto e compatibilidade.

## Verificação obrigatória

Antes de abrir ou atualizar um PR:

```bash
uv run ruff check src backend tests scripts
uv run pytest -q
cd frontend && npm run lint && npm run build
```

Quando houver migration, valide também:

```bash
uv run alembic upgrade head
uv run alembic check
```

Atualize o roadmap e os documentos afetados depois que o comportamento final
estiver estável.

## Segurança e dados

Nunca commite:

- `.env`, credenciais ou tokens;
- `models/`, `data/`, `outputs/` e arquivos `.pkl`, `.pth`, `.tif`;
- `.venv/`, `node_modules/` ou caches;
- dados de usuários ou logs com informação sensível.

Rotas de análise, áreas, imagens e PDF são isoladas por usuário. Preserve esse
isolamento em qualquer mudança.

## Modo de trabalho

- **Plan mode:** apenas leia, investigue e discuta. Não edite arquivos.
- **Build mode:** implemente somente depois de o usuário pedir explicitamente.
- Em caso de dúvida sobre escopo, pergunte antes de codar.
