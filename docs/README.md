# Documentação do GeoRural

Índice da documentação. O [`README.md`](../README.md) é a porta de entrada do
projeto; aqui ficam os detalhes.

## Comece por aqui

- [`../README.md`](../README.md) — instalação, quick start e visão geral.
- [`WORKFLOW.md`](WORKFLOW.md) — doc-first, WIP = 1 e definition of done.
- [`ROADMAP.md`](ROADMAP.md) — backlog vivo e próximos passos.
- [`CONTEXT.md`](CONTEXT.md) — estado atual detalhado do projeto.
- [`../AGENTS.md`](../AGENTS.md) — regras para agentes de IA.
- [`decisions/`](decisions/README.md) — decisões de arquitetura (ADRs).

## Arquitetura e validação

- [`ARCHITECTURE.md`](ARCHITECTURE.md) — componentes, fluxos, segurança e deploy.
- [`VALIDATION.md`](VALIDATION.md) — testes, critérios de aceite e smoke test.

## Referência técnica

- [`API.md`](API.md) — endpoints, payloads e códigos de erro.
- [`AUTH.md`](AUTH.md) — sessão, cookie e configuração do JWT.
- [`METHODOLOGY.md`](METHODOLOGY.md) — dados, modelos, métricas e limitações.
- [`DATABASE.md`](DATABASE.md) — schema, migrações e testes.
- [`JOBS.md`](JOBS.md) — fila, etapas, retry e recuperação.
- [`MODELS.md`](MODELS.md) — modelos, seleção, ensemble e download.
- [`TRAINING.md`](TRAINING.md) — extração de amostras e treinamento.
- [`PERFORMANCE.md`](PERFORMANCE.md) — memória, inferência e downloads.
- [`MAINTENANCE.md`](MAINTENANCE.md) — limpeza de outputs e backup.

## Experimentos

- [`experiments/README.md`](experiments/README.md) — protocolo, splits, métricas
  e critérios de promoção.
- [`experiments/TEMPLATE.md`](experiments/TEMPLATE.md) — template de registro.
- [`experiments/E0-baseline.md`](experiments/E0-baseline.md) — baseline.
- [`experiments/E1-unet-retrain-2.md`](experiments/E1-unet-retrain-2.md) —
  retreino da U-Net.
- [`experiments/E2-ensemble.md`](experiments/E2-ensemble.md) — ensemble e TTA.
- [`experiments/E3-segment-reranking.md`](experiments/E3-segment-reranking.md) —
  reranking por segmento.

## Operação

- [`operations/GITHUB_SETUP.md`](operations/GITHUB_SETUP.md) — configuração do
  repositório, CI, rulesets e segurança.

## Acadêmico

- [`academic/PROPOSTA-TCC.md`](academic/PROPOSTA-TCC.md) — proposta do TCC.
- [`CONTEXT.md`](CONTEXT.md) — estado técnico e resultados atuais.

## Histórico

- [`archive/PLANO-DESENVOLVIMENTO.md`](archive/PLANO-DESENVOLVIMENTO.md) —
  plano de desenvolvimento original, mantido para referência.
- [`../CHANGELOG.md`](../CHANGELOG.md) — histórico de releases.
