# Roadmap e backlog

Este é o lugar para estacionar ideias. O PR atual não deve crescer para
resolver itens novos: anote aqui e retome depois.

Regra: **WIP = 1** — uma tarefa em andamento por vez. Veja
[`WORKFLOW.md`](WORKFLOW.md).

## Em andamento

- **PR D6 — atualizar screenshots**
  - recriar demo temporária;
  - recapturar Classificar e Resultados desktop + prévia mobile;
  - aprovar e remover a demo.

## Próximo

- **Validação final do TCC**
  - Docker completo no Linux e Windows;
  - fluxo completo: cadastro, área, classificação, PDF, exclusão;
  - backup/restauração do Postgres;
  - checklist de entrega.

## Backlog

### Conta e autenticação

- Avaliar rate limiting simples no login e nas rotas de conta.

### Classificação e GEE

- Usar o retry de GEE em `POST /api/classify/images`.
- Avaliar cache de mosaicos/imagens por área + período + satélite.
- Revisar se topografia/cultivo voltam como opção avançada ou ficam só no
  Streamlit legado.
- Adicionar teste de regressão real de GEE para o fluxo de contagem de imagens.

### Frontend / produto

- Dono atual: amigo do autor. Evitar PRs de estilo no backend.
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

- Fluxo doc-first, WIP = 1, `AGENTS.md` e template de PR.
- Reorganização da documentação em `docs/` (D2).
- README como porta de entrada e screenshots demo (D3).
- Página de metodologia e padronização de labels (D4).
- Robustez da conta, testes de perfil e exclusão de conta (D5).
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
