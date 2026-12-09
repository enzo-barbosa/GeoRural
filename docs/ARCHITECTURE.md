# Arquitetura

Visão técnica do GeoRural: componentes, fluxo de uma classificação, limites de
segurança e mapa do código.

## Visão geral

```mermaid
flowchart LR
    U[Usuário] --> FE[React + Vite]
    FE -->|/api e /outputs| API[FastAPI]
    API --> DB[(PostgreSQL)]
    API --> Q[JobQueue<br/>1 worker em processo]
    Q --> GEE[Google Earth Engine]
    Q --> M[Modelos RF/SVM/U-Net]
    Q --> OUT[outputs/job_id]
    OUT --> API
    API --> PDF[ReportLab]
```

O sistema tem três processos principais:

- frontend React servido pelo Vite em desenvolvimento ou pelo FastAPI no build
  de produção;
- API FastAPI;
- PostgreSQL.

A fila, os modelos e o GEE rodam dentro do processo da API. Não há Redis,
Celery ou worker separado.

## Componentes

### Frontend

- React 19 + TypeScript + Vite.
- Tailwind CSS v4, Radix UI e Lucide.
- Leaflet + Geoman para mapa e desenho de polígonos.
- React Query para cache e polling das análises.
- Axios com cookie de sessão.

Rotas principais:

| Rota | Acesso | Função |
|---|---|---|
| `/` | público | landing page |
| `/methodology` | público | metodologia e limitações |
| `/login`, `/register` | público | autenticação |
| `/classify` | autenticado | desenho, configuração e envio |
| `/results?job_id=...` | autenticado | resultado de uma análise |
| `/analyses` | autenticado | histórico |
| `/areas` | autenticado | áreas salvas |
| `/profile` | autenticado | perfil, senha e exclusão |

O Vite faz proxy de `/api`, `/outputs` e `/health` para a API em
desenvolvimento.

### API

FastAPI com routers separados:

- `auth`: cadastro, login, logout, perfil e exclusão de conta;
- `areas`: CRUD de polígonos salvos;
- `classify`: enfileiramento, cobertura, modelos e contagem de imagens;
- `analyses`: histórico, detalhe, PDF, retry e exclusão;
- `outputs`: PNGs protegidos por dono;
- `geocode`: proxy do Nominatim;
- `health`: healthcheck e memória.

Detalhes de contrato em [`API.md`](API.md).

### Banco

PostgreSQL 17 com SQLAlchemy 2 e Alembic.

- `users`: conta e hash Argon2.
- `areas`: polígonos salvos e área calculada.
- `analyses`: job, parâmetros, status, progresso, resultado e snapshot do
  polígono.

`user_id` e `area_id` usam `ON DELETE SET NULL` para preservar histórico.
Detalhes em [`DATABASE.md`](DATABASE.md).

### Autenticação

- Senha com Argon2.
- JWT assinado com `JWT_SECRET_KEY`.
- Cookie httpOnly, SameSite=Lax.
- Rotas de dados filtram por `user_id`.
- Imagens em `/outputs/...` exigem sessão e pertencem ao dono da análise.

Detalhes em [`AUTH.md`](AUTH.md).

## Fluxo de uma classificação

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant API as FastAPI
    participant DB as PostgreSQL
    participant Q as JobQueue
    participant GEE as GEE
    participant M as Modelos

    FE->>API: POST /api/classify
    API->>DB: cria analysis queued
    API->>Q: submit(job_id)
    API-->>FE: 202 job_id
    FE->>API: GET /api/analyses/{job_id}
    Q->>DB: status running + progresso
    Q->>GEE: busca, mosaico e download
    Q->>M: inferência e pós-processamento
    Q->>DB: completed/failed + resultado
    FE->>API: polling até completed
```

Etapas registradas no banco:

```text
queued -> running -> completed
                  \-> failed
```

No restart, jobs `queued`/`running` são marcados como interrompidos. Detalhes em
[`JOBS.md`](JOBS.md).

## Pipeline de classificação

1. Validação de geometria, datas e limite de pixels.
2. Detecção de cobertura (Brasil/global).
3. Busca de imagens e mosaico mediano.
4. Pré-processamento e extração de features.
5. Escolha de modelo/ensemble.
6. Inferência em chunks para controlar memória.
7. Pós-processamento por maioria 3×3.
8. Métricas, camadas e PNGs.
9. Persistência do resultado e liberação dos modelos.

Os modelos são carregados sob demanda e liberados ao fim do job quando
`RELEASE_MODELS_AFTER_JOB=true`.

## Armazenamento

- `outputs/<job_id>/` guarda `classification.png` e `rgb.png`.
- A resolução de arquivos usa allowlist de nomes e checagem de path traversal.
- A exclusão de uma análise remove a linha e os arquivos.
- `scripts/cleanup_outputs.py` remove diretórios órfãos.

Detalhes em [`MAINTENANCE.md`](MAINTENANCE.md).

## PDF

O relatório é gerado sob demanda com ReportLab:

- resumo da análise;
- mapa de classificação;
- distribuição das classes;
- áreas ociosas;
- metadados e limitações.

O PDF não é armazenado; é gerado em memória e enviado ao dono.

## Deploy

Desenvolvimento:

```bash
uv run python scripts/dev.py up -d
uv run python scripts/dev.py migrate
```

Produção local:

```bash
GEE_CREDENTIALS_DIR=/caminho/para/.config/earthengine \
  docker compose -f compose.prod.yml up -d --build
GEE_CREDENTIALS_DIR=/caminho/para/.config/earthengine \
  docker compose -f compose.prod.yml exec app alembic upgrade head
```

Volumes importantes:

- `models/`: modelos treinados;
- `outputs/`: PNGs das análises;
- `pgdata`: banco;
- credenciais do GEE.

## Limites conhecidos

- Um worker por processo; um job pesado por vez.
- Não há cancelamento cooperativo de job em execução.
- A fila não sobrevive a restart; jobs interrompidos precisam de retry.
- O GEE pode limitar cota e disponibilidade.
- A classificação é estimativa, não laudo.

## Mapa de código

```text
backend/app/
  main.py              # app, lifespan, SPA
  routers/             # endpoints
  db/                  # modelos, repositórios, sessão
  schemas/             # contratos Pydantic
  services/            # fila, classificação, PDF, outputs, conta
  dependencies/        # auth, GEE, modelos
frontend/src/
  pages/               # telas
  components/          # UI, layout e mapa
  hooks/               # React Query
  services/            # cliente HTTP
  types/               # tipos da API
src/
  gee/                 # integração Earth Engine
  classifiers/         # RF, SVM, U-Net, ensemble
  processing/          # features
  geo/                 # métricas, raster, overlay
tests/unit/            # testes
```
