# Validação

Como o GeoRural é testado, o que o CI cobre e quais critérios uma mudança deve
atender antes do merge.

## Camadas

### Testes unitários e de integração

- `tests/unit/` com SQLite em memória para banco e TestClient do FastAPI.
- Dependências externas (GEE, modelos) são mockadas nos testes.
- Cobrem:
  - autenticação, perfil e exclusão de conta;
  - CRUD de áreas e isolamento entre usuários;
  - histórico, detalhe, PDF e retry;
  - classificação persistida, falha e jobs interrompidos;
  - outputs protegidos e path traversal;
  - validação de geometria e parâmetros;
  - fila, cancelamento e recuperação;
  - calibração, medições, features e pós-processamento.

Comando:

```bash
uv run pytest -q
```

### CI

O workflow `.github/workflows/ci.yml` roda:

- `lint`: `ruff check src backend tests scripts`;
- `test`: Postgres 17 real, `alembic upgrade head` e pytest;
- `frontend`: `npm ci`, `npm run lint` e `npm run build`;
- `conventional-title`: título do PR em Conventional Commits.

O CodeQL roda em workflow separado.

### Migrações

Antes de mergear uma mudança de banco:

```bash
uv run alembic upgrade head
uv run alembic check
```

No CI, a migração roda contra um Postgres limpo antes do pytest.

### Frontend

```bash
cd frontend
npm run lint
npm run build
```

O build gera `backend/frontend/dist`, usado pelo FastAPI em produção.

## Critérios de aceite

### Classificação

- `POST /api/classify` responde 202 e cria uma análise `queued`.
- O worker atualiza `stage` e `progress`.
- Sucesso termina em `completed` com `result`.
- Falha termina em `failed` com `error`.
- Uma área de outro usuário retorna 404.
- Entradas inválidas retornam 422 sem criar job.

### Persistência

- Análises e áreas são isoladas por usuário.
- Excluir uma análise remove a linha, os arquivos e o PDF deixa de existir.
- Excluir uma conta remove usuário, áreas, análises e outputs.
- Exclusão de conta com job ativo retorna 409.

### Segurança

- `/outputs/...` sem sessão retorna 401.
- Outputs de outra conta retornam 404.
- Path traversal e nomes fora da allowlist retornam 404.
- Senhas nunca aparecem em respostas.

### Interface

- Rotas protegidas redirecionam para login.
- Build de produção abre em `/`.
- Deep links (`/results?job_id=...`, `/methodology`) funcionam no FastAPI.

## Smoke test manual

Com Docker:

```bash
uv run python scripts/dev.py up -d
uv run python scripts/dev.py migrate
curl http://localhost:8000/api/health/live
```

Roteiro:

1. Criar conta e entrar.
2. Desenhar ou carregar uma área.
3. Classificar uma área pequena.
4. Acompanhar `queued → running → completed`.
5. Abrir o PDF.
6. Testar `/outputs` sem sessão (`401`) e com outra conta (`404`).
7. Excluir a análise e confirmar que os arquivos somem.
8. Excluir a conta e confirmar que o cookie é limpo.

Produção local:

```bash
GEE_CREDENTIALS_DIR=/caminho/para/.config/earthengine \
  docker compose -f compose.prod.yml up -d --build
GEE_CREDENTIALS_DIR=/caminho/para/.config/earthengine \
  docker compose -f compose.prod.yml exec app alembic upgrade head
```

Conferir `/`, `/methodology`, `/docs` e `/api/health/live`.

## Banco

Backup e restauração:

```bash
docker compose exec -T db pg_dump -U georural georural > backup.sql
# criar um banco temporário e restaurar
docker compose exec -T db psql -U georural -d postgres \
  -c "CREATE DATABASE georural_restore_test;"
docker compose exec -T db psql -U georural -d georural_restore_test < backup.sql
```

Comparar contagens de `users`, `areas` e `analyses`; remover o banco temporário
depois.

## Registro de validação

Validação funcional realizada em ambiente Docker:

- **184 testes** passando;
- classificação real de 91,23 ha com GEE;
- status `queued → running → completed`;
- PDF gerado;
- output do dono 200, sem sessão 401, outra conta 404;
- exclusão de análise e conta;
- backup/restauração com contagens idênticas;
- build de produção e migrações 0001/0002.

A validação de acurácia dos modelos é separada e registrada em
[`experiments/`](experiments/README.md).

## O que não é coberto pelo CI

- Chamadas reais ao Google Earth Engine.
- Classificação completa com todos os modelos em todos os PRs.
- Testes de carga e múltiplos workers.
- Compatibilidade com navegadores antigos.

Esses pontos entram no smoke test manual e nos experimentos.
