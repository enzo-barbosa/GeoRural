# Roadmap e backlog

Este é o lugar para estacionar ideias. O PR atual não deve crescer para
resolver itens novos: anote aqui e retome depois.

Regra: **WIP = 1** — uma tarefa em andamento por vez. Veja
[`WORKFLOW.md`](WORKFLOW.md).

## Em andamento

- **PR D7 — documentação sem plataforma**
  - remover menções a sistemas operacionais e notas pessoais dos docs ativos;
  - padronizar Docker + `uv`;
  - atualizar contexto e changelog manual.

## Próximo

- **PR D8 — arquitetura, validação e experimentos**
  - `docs/ARCHITECTURE.md`;
  - `docs/VALIDATION.md`;
  - `docs/experiments/` com protocolo e template;
  - atualizar índice, README e modelos.

## Depois do D8: modelos e acurácia

- **E0 — auditoria do baseline**
  - reconciliar `docs/CONTEXT.md` com `outputs/unet_metrics.json`;
  - métricas oficiais nos tiles de validação;
  - registrar em `docs/experiments/E0-baseline.md`.
- **E1 — retreino #2 da U-Net**
  - usar `unet_dataset_full.zip` no Colab;
  - metas: Solo ≥ 0,40; Urbano ≥ 0,35; Água ≥ 0,80; dominantes ≥ 0,75;
  - promover apenas se não derrubar as classes dominantes.
- **E2 — ensemble e TTA**
  - otimizar pesos do ensemble;
  - testar stacking leve com probabilidades OOF;
  - testar TTA na U-Net.
- **E3 — reranking por segmento**
  - superpixels/talhões + segundo estágio;
  - só se E1/E2 estabilizarem.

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

- Manter consistência visual e evitar mudanças de estilo fora de um PR dedicado.
- Revisar acessibilidade do drawer, modais e mapa.
- Testar fluxo completo em tela pequena e com teclado.

### Operação e qualidade

- Adicionar verificação de links relativos em Markdown no CI.
- Criar ADRs para decisões já tomadas: PostgreSQL, autenticação por cookie,
  fila em processo, PDF sob demanda, liberação de modelos.

## Concluído recentemente

- Fluxo doc-first, WIP = 1, `AGENTS.md` e template de PR.
- Reorganização da documentação em `docs/`.
- README como porta de entrada e screenshots demo.
- Página de metodologia e padronização de labels.
- Robustez da conta, testes de perfil e exclusão de conta.
- Remoção das notas de plataforma da documentação ativa.
- Validação funcional no Docker: classificação real, PDF, outputs protegidos,
  exclusão de análise/conta e backup/restauração do Postgres.
- Persistência de análises, áreas e histórico por usuário.
- Autenticação, rotas protegidas e isolamento de outputs.
- Classificação assíncrona com progresso e reprocessamento.
- Relatório PDF por análise.
- Validação de geometria, datas e limites.
- Exclusão de análises, cancelamento de jobs na fila e limpeza de órfãos.
- Liberação de modelos ao fim de cada job.
- Retry, streaming e pré-alocação nos downloads do GEE.
- Redesign do frontend, perfil do usuário e novo fluxo de resultados.

## Fora de escopo por enquanto

- Redis/Celery ou fila distribuída.
- Cancelamento cooperativo de job em execução.
- Múltiplos workers Uvicorn.
- App mobile nativo.
