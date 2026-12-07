# Frontend — GeoRural

Interface web em React 19, TypeScript, Vite, Tailwind CSS v4, Leaflet e
React Query.

A visão geral do projeto, requisitos e instalação completa estão no
[`README.md`](../README.md). A documentação funcional fica em
[`docs/`](../docs/README.md).

## Desenvolvimento

Com o backend rodando em `http://localhost:8000`:

```bash
cd frontend
npm ci
npm run dev
```

Acesse `http://localhost:5173`. O Vite faz proxy de `/api`, `/outputs` e
`/health` para o backend; é isso que mantém o cookie de sessão funcionando no
desenvolvimento.

Dentro do Docker, o proxy usa `VITE_PROXY_TARGET=http://backend:8000`.

## Scripts

```bash
npm run dev      # servidor de desenvolvimento
npm run lint     # oxlint
npm run build    # tsc + build para ../backend/frontend/dist
npm run preview  # pré-visualização do build
```

## Estrutura

```text
src/
  components/    # UI, layout e mapa
  contexts/      # autenticação
  hooks/         # React Query e API
  lib/           # datas, erros, formatação e utilidades
  pages/         # Home, Classify, Results, Areas, Analyses, Profile, Login...
  services/      # cliente HTTP
  types/         # tipos da API
```

## Documentos relacionados

- [`../docs/API.md`](../docs/API.md) — endpoints e contratos.
- [`../docs/AUTH.md`](../docs/AUTH.md) — sessão e cookie.
- [`../docs/WORKFLOW.md`](../docs/WORKFLOW.md) — fluxo de contribuição.
