## O que mudou

<!-- Descreva o problema e a solução em 2-5 linhas. -->

## Tipo de mudança

- [ ] `feat`: nova funcionalidade
- [ ] `fix`: correção de bug
- [ ] `perf`: desempenho
- [ ] `refactor`: reorganização sem mudar comportamento
- [ ] `docs`: documentação
- [ ] `test`: testes
- [ ] `chore`: infraestrutura/configuração

## Documentação (doc-first)

<!-- Link para os documentos atualizados ou explique por que não há mudança de contrato. -->

- Docs afetados:

## Como testar

<!-- Passos objetivos para reproduzir/validar. -->

1.
2.

## Checklist

- [ ] Título do PR segue Conventional Commits
- [ ] Documentação atualizada **antes** do código (ou justificativa acima)
- [ ] Escopo único: sem mudanças não relacionadas (WIP = 1)
- [ ] Ideias novas fora do escopo registradas em `docs/ROADMAP.md`
- [ ] `uv run ruff check src backend tests scripts` passou
- [ ] `uv run pytest -q` passou
- [ ] `cd frontend && npm run lint && npm run build` passou
- [ ] Não inclui `.env`, credenciais, modelos, dados ou `outputs/`
- [ ] Screenshots anexados (quando houver mudança de interface)

## Issue relacionada

<!-- Ex.: Closes #12 -->
