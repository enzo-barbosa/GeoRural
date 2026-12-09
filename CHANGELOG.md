# Changelog

Mudanças relevantes do GeoRural. O histórico detalhado de commits e releases
fica no GitHub.

## Unreleased

### Added

- Autenticação por cookie httpOnly, cadastro/login e perfil do usuário.
- Áreas salvas, histórico de análises e reabertura de resultados.
- Classificação em segundo plano com progresso por etapa e reprocessamento.
- Relatório PDF por análise e exportações CSV/PNG.
- Página pública de metodologia.
- Exclusão de conta com remoção de análises, áreas e arquivos.
- Limpeza de outputs órfãos.

### Changed

- Frontend redesenhado com layout responsivo e mapa revisado.
- Documentação reorganizada em `docs/`.
- Fluxo de trabalho doc-first e WIP = 1 documentado.

### Fixed

- Path traversal no serving de imagens.
- Validação de geometria, datas e limites de classificação.
- Vazamento de memória entre análises.
- Retry e limpeza de downloads do GEE.
- Exclusão de conta com job ativo.

## 0.2.0 — 2026-11-24

- Modelos full de Brasil, global, São Paulo e cultivo.
- Pipeline de amostras e treinamento reproduzível.
- U-Net com validação multi-tile e suporte a classes raras.
- Publicação de modelos via GitHub Releases.
