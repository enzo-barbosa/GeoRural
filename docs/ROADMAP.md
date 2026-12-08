# Roadmap e backlog

Este é o lugar para estacionar ideias. O PR atual não deve crescer para
resolver itens novos: anote aqui e retome depois.

Regra: **WIP = 1** — uma tarefa em andamento por vez. Veja
[`WORKFLOW.md`](WORKFLOW.md).

## Em andamento

- **PR D4 — copy + metodologia**
  - criar `docs/METHODOLOGY.md`;
  - adicionar a página pública “Sobre o método”;
  - corrigir textos de satélite e de confiança;
  - atualizar índice e README.

## Próximo

- **PR D5 — robustez da conta**
  - testes de `PATCH/DELETE /api/auth/me`;
  - bloquear exclusão com job `queued`/`running`;
  - nome de perfil só com espaços;
  - corrigir o teste de data futura para usar UTC;
  - avaliar retry do GEE em `/api/classify/images`.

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

- Corrigir `test_classify_rejects_future_end_date` para usar a mesma referência
  UTC do validador (o teste falha localmente após 21h em UTC-3).
- Adicionar verificação de links relativos em Markdown no CI.
- Decidir o destino do `CHANGELOG.md` (manual ou remover).
- Criar ADRs para decisões já tomadas: PostgreSQL, autenticação por cookie,
  fila em processo, PDF sob demanda, liberação de modelos.
- Validar o Docker completo no Windows do amigo (modelos, GEE, classificação,
  PDF, exclusão de conta).
- Testar restauração de backup do Postgres em ambiente limpo.

## Concluído recentemente

- Fluxo doc-first, WIP = 1, `AGENTS.md` e template de PR.
- Reorganização da documentação em `docs/` (D2).
- README como porta de entrada e screenshots demo (D3).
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
