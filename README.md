# GeoRural

[![License: MIT](https://img.shields.io/badge/license-MIT-yellow.svg)](LICENSE)
![Python](https://img.shields.io/badge/python-3.12%2B-blue)
![React](https://img.shields.io/badge/react-19-61dafb)
![PyTorch](https://img.shields.io/badge/pytorch-2.x-ee4c2c)
[![CI](https://github.com/enzo-barbosa/GeoRural/actions/workflows/ci.yml/badge.svg)](https://github.com/enzo-barbosa/GeoRural/actions/workflows/ci.yml)
[![CodeQL](https://github.com/enzo-barbosa/GeoRural/actions/workflows/codeql.yml/badge.svg)](https://github.com/enzo-barbosa/GeoRural/actions/workflows/codeql.yml)

Aplicação web para classificação do uso e cobertura do solo em propriedades
rurais com imagens Sentinel-2/Landsat 8, Google Earth Engine e aprendizado de
máquina.

![Tela inicial do GeoRural](docs/assets/screenshots/home-desktop.png)

## O que é

O GeoRural permite desenhar uma área no mapa, classificar o uso do solo em seis
classes e acompanhar o processamento em segundo plano. O resultado fica salvo
no histórico do usuário, com mapas, estatísticas, relatório PDF e exportações.

- **Brasil:** MapBiomas como fonte de rótulos.
- **Exterior:** ESA WorldCover.
- **Modelos:** Random Forest, SVM e U-Net, com ensemble por votação suave.
- **Saída:** área/perímetro, distribuição das classes, PNG, CSV e PDF.

## Funcionalidades

- Classificação com **Sentinel-2 (10 m)** e **Landsat 8 (30 m)**.
- Seis classes: Vegetação Nativa, Pastagem, Agricultura, Solo Exposto, Área
  Construída e Água.
- Modelo regional de São Paulo (`sp_ensemble`) e índices locais.
- Classificação assíncrona com progresso por etapa e reprocessamento.
- Áreas salvas, histórico e reabertura de análises.
- Relatório PDF protegido por usuário.
- Login/cadastro, perfil e exclusão de conta.
- Mapa responsivo, busca por endereço/coordenadas e ferramentas de desenho.

## Interface

| Classificação | Resultados |
|---|---|
| ![Classificar](docs/assets/screenshots/classify-desktop.png) | ![Resultados](docs/assets/screenshots/results-desktop.png) |

<p align="center">
  <img src="docs/assets/screenshots/mobile-preview.png" width="70%" alt="Telas mobile do GeoRural">
</p>

## Requisitos

- Python 3.12+ (o projeto usa 3.13 via `.python-version`; o `uv` baixa)
- [uv](https://docs.astral.sh/uv/)
- Node.js 20+
- Docker e Docker Compose (recomendado)
- Conta com acesso ao Google Earth Engine

## Quick start com Docker

```bash
git clone https://github.com/enzo-barbosa/GeoRural.git
cd GeoRural

cp .env.example .env
uv run earthengine authenticate

# baixa os modelos da release
uv run python scripts/dev.py models

# sobe Postgres, backend e frontend
uv run python scripts/dev.py up -d
uv run python scripts/dev.py migrate
```

Acesse:

- Aplicação: http://localhost:5173
- API: http://localhost:8000
- Documentação da API: http://localhost:8000/docs
- Health sem GEE: http://localhost:8000/api/health/live

O `scripts/dev.py` detecta as credenciais do GEE e tem atalhos:

```bash
uv run python scripts/dev.py up -d      # background
uv run python scripts/dev.py logs backend
uv run python scripts/dev.py test       # pytest no container
uv run python scripts/dev.py lint       # ruff no container
uv run python scripts/dev.py migrate    # alembic upgrade head
uv run python scripts/dev.py down       # derruba
```

> Os modelos e `outputs/` são volumes; a imagem Docker não os inclui. Sem a
> release de modelos, use os arquivos que já estiverem em `models/`. Detalhes em
> [`docs/MODELS.md`](docs/MODELS.md).

Para produção local, com o FastAPI servindo o build do React:

```bash
# informe o diretório de credenciais do Earth Engine
GEE_CREDENTIALS_DIR=/caminho/para/.config/earthengine \
  docker compose -f compose.prod.yml up -d --build

GEE_CREDENTIALS_DIR=/caminho/para/.config/earthengine \
  docker compose -f compose.prod.yml exec app alembic upgrade head
# http://localhost:8000
```

> O `scripts/dev.py` detecta as credenciais do GEE automaticamente. O
> `compose.prod.yml` não faz isso: sem `GEE_CREDENTIALS_DIR`, o container monta
> um diretório vazio e a inicialização do Earth Engine falha. A imagem de
> produção também não roda migrações sozinha; execute o `alembic` acima.

## Rodando localmente

```bash
uv sync --all-extras
cp .env.example .env
uv run earthengine authenticate

# banco
docker compose up -d db
uv run alembic upgrade head

# backend
uv run uvicorn backend.app.main:app --reload --port 8000

# frontend, em outro terminal
cd frontend
npm ci
npm run dev
```

O Vite roda em `http://localhost:5173` e faz proxy de `/api`, `/outputs` e
`/health` para o backend.

## Configuração

Principais variáveis do `.env`:

| Variável | Para que serve |
|---|---|
| `GEE_PROJECT_ID` | projeto do Google Cloud com Earth Engine habilitado |
| `DATABASE_URL` | Postgres; o padrão local usa `localhost:5434` |
| `JWT_SECRET_KEY` | assinatura dos cookies de sessão |
| `AUTH_COOKIE_SECURE` | `true` em HTTPS; `false` no desenvolvimento local |
| `MODELS_DIR` / `OUTPUTS_DIR` | caminhos dos modelos e artefatos |
| `GEE_MAX_ATTEMPTS` | tentativas para falhas transitórias do GEE |
| `RELEASE_MODELS_AFTER_JOB` | libera modelos da RAM ao fim de cada análise |

A lista completa está no [`.env.example`](.env.example). Detalhes de autenticação
e banco em [`docs/AUTH.md`](docs/AUTH.md) e [`docs/DATABASE.md`](docs/DATABASE.md).

## Como usar

1. Crie uma conta em `/register` ou entre em `/login`.
2. Abra **Classificar**, busque um endereço ou desenhe uma área no mapa.
3. Escolha o satélite e o modelo; opcionalmente salve a área.
4. Clique em **Classificar**. O processamento roda em segundo plano.
5. Acompanhe em **Resultados** ou no **Histórico**.
6. Baixe o relatório em PDF, CSV ou PNG.

O histórico permite reabrir uma análise, reprocessar uma falha e excluir a
análise junto com seus arquivos.

## Arquitetura

```text
React + Vite (:5173)
        |
        v
FastAPI (:8000) ---- PostgreSQL
        |
        +-- fila em processo (1 worker)
        +-- Google Earth Engine (Sentinel-2 / Landsat 8)
        +-- modelos RF/SVM/U-Net
        +-- outputs/<job_id>/ (PNGs protegidos)
```

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Leaflet, React Query.
- **Backend:** FastAPI, SQLAlchemy 2, Alembic, Postgres 17.
- **Fila:** em processo, um job por vez; progresso persistido no banco.
- **Relatório:** PDF gerado sob demanda com ReportLab.

Detalhes de componentes, fluxos e segurança em
[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md). Estratégia de testes em
[`docs/VALIDATION.md`](docs/VALIDATION.md).

## Documentação

- [`docs/README.md`](docs/README.md) — índice geral
- [`docs/WORKFLOW.md`](docs/WORKFLOW.md) — doc-first, WIP = 1 e fluxo de PR
- [`docs/ROADMAP.md`](docs/ROADMAP.md) — backlog e próximos passos
- [`docs/API.md`](docs/API.md) — endpoints e contratos
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — arquitetura e fluxos
- [`docs/VALIDATION.md`](docs/VALIDATION.md) — testes e critérios de aceite
- [`docs/experiments/README.md`](docs/experiments/README.md) — experimentos de modelo
- [`docs/AUTH.md`](docs/AUTH.md) — sessão e cookie
- [`docs/METHODOLOGY.md`](docs/METHODOLOGY.md) — dados, modelos, métricas e limitações
- [`docs/DATABASE.md`](docs/DATABASE.md) — schema e migrações
- [`docs/JOBS.md`](docs/JOBS.md) — fila e ciclos de vida
- [`docs/MODELS.md`](docs/MODELS.md) — modelos e download
- [`docs/TRAINING.md`](docs/TRAINING.md) — dados e treinamento
- [`docs/PERFORMANCE.md`](docs/PERFORMANCE.md) — memória e downloads
- [`docs/MAINTENANCE.md`](docs/MAINTENANCE.md) — limpeza e backup
- [`docs/academic/PROPOSTA-TCC.md`](docs/academic/PROPOSTA-TCC.md) — proposta do TCC

## Desenvolvimento

Antes de abrir um PR:

```bash
uv run ruff check src backend tests scripts
uv run pytest -q
cd frontend && npm run lint && npm run build
```

O fluxo é **doc-first** e **WIP = 1**: atualize a documentação antes do código,
um PR por vez, aguarde todos os checks verdes e só então faça o merge. Leia
[`CONTRIBUTING.md`](CONTRIBUTING.md) e [`AGENTS.md`](AGENTS.md).

## Status e limitações

- Fila e modelos rodam em um único processo; não há Redis/Celery.
- Job em execução não pode ser cancelado no meio; apenas jobs na fila.
- O uso depende da cota e da disponibilidade do Google Earth Engine.
- Topografia e tipo de cultivo permanecem no app Streamlit legado.
- O projeto está em desenvolvimento acadêmico (TCC).

## TCC

Trabalho de Conclusão de Curso — Centro Universitário de Fernandópolis.

**Autores:** Arthur Zocal Ribeiro da Silva, Enzo Barbosa Dourado de Almeida,
Felipe Zocal Medes e José Pedro Visotti.

## Licença

[MIT](LICENSE).
