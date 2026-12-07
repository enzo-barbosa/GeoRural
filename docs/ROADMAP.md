# Roadmap e backlog

Este é o lugar para estacionar ideias. O PR atual não deve crescer para
resolver itens novos: anote aqui e retome depois.

Regra: **WIP = 1** — uma tarefa em andamento por vez. Veja
[`WORKFLOW.md`](WORKFLOW.md).

## Em andamento

- **PR D1 — fluxo de trabalho e WIP = 1**
  - `AGENTS.md`
  - `docs/WORKFLOW.md`
  - este roadmap
  - atualização de `CONTRIBUTING.md` e do template de PR

## Próximo

- **PR D2 — reorganização da documentação**
  - mover `CONTEXTO.md` para `docs/CONTEXT.md`;
  - mover `00-proposta-tcc.md` para `docs/academic/`;
  - mover `01-plano-desenvolvimento.md` para `docs/archive/`;
  - mover `docs/GITHUB_SETUP.md` para `docs/operations/`;
  - criar `docs/README.md` como índice;
  - atualizar todos os links internos;
  - substituir o boilerplate de `frontend/README.md`.
- **PR D3 — README como porta de entrada**
  - quick start curto;
  - arquitetura em poucas linhas;
  - índice de documentação;
  - screenshots do visual novo;
  - testar todos os links.

## Backlog

### Conta e autenticação

- Adicionar testes para `PATCH /api/auth/me` e `DELETE /api/auth/me`.
- Bloquear exclusão de conta enquanto houver análise `queued`/`running`
  (ou cancelar jobs pendentes de forma explícita).
- Rejeitar nome de perfil só com espaços.
- Avaliar rate limiting simples no login e nas rotas de conta.

### Classificação e GEE

- Usar o retry de GEE em `POST /api/classify/images`.
- Avaliar cache de mosaicos/imagens por área + período + satélite.
- Revisar se topografia/cultivo voltam como opção avançada ou ficam só no
  Streamlit legado.
- Adicionar teste de regressão real de GEE para o fluxo de contagem de imagens.

### Frontend / produto

- Dono atual: amigo do autor. Evitar PRs de estilo no backend.
- Adicionar screenshots atualizados ao README depois do PR D3.
- Revisar acessibilidade do drawer, modais e mapa.
- Testar fluxo completo em tela pequena e com teclado.

### Operação e qualidade

- Adicionar verificação de links relativos em Markdown no CI.
- Decidir o destino do `CHANGELOG.md` (manual ou remover).
- Criar ADRs para decisões já tomadas: PostgreSQL, autenticação por cookie,
  fila em processo, PDF sob demanda, liberação de modelos.
- Validar o Docker completo no Windows do amigo (modelos, GEE, classificação,
  PDF, exclusão de conta).
- Testar restauração de backup do Postgres em ambiente limpo.

## Concluído recentemente

- Persistência de análises, áreas e histórico por usuário.
- Autenticação, rotas protegidas e isolamento de outputs.
- Classificação assíncrona com progresso e reprocessamento.
- Relatório PDF por análise.
- Validação de geometria, datas e limites.
- Exclusão de análises, cancelamento de jobs na fila e limpeza de órfãos.
- Liberação de modelos ao fim de cada job.
- Retry, streaming e pré-alocação nos downloads do GEE.
- Redesign do frontend, perfil do usuário e novo fluxo de resultados
  (contribuição do amigo).

## Fora de escopo por enquanto

- Redis/Celery ou fila distribuída.
- Cancelamento cooperativo de job em execução.
- Múltiplos workers Uvicorn.
- App mobile nativo.
