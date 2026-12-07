# Decisões de arquitetura (ADRs)

Registre aqui decisões estruturais que serão difíceis de reverter ou que
afetam mais de uma área: banco, autenticação, fila, dependências relevantes,
formato de relatório e armazenamento de artefatos.

## Convenção

```text
docs/decisions/0001-titulo-curto.md
```

- numeração sequencial, começando em `0001`;
- título curto em kebab-case;
- uma decisão por arquivo;
- use [`TEMPLATE.md`](TEMPLATE.md) como base;
- não edite uma decisão antiga para mudar o passado: crie outra e referencie a
  anterior.

## Quando criar

- antes de implementar a mudança estrutural (doc-first);
- quando houver alternativas relevantes;
- quando a decisão tiver consequências de manutenção, custo ou segurança.

## Índice

Ainda não há ADRs registradas. As primeiras candidatas são:

- PostgreSQL + SQLAlchemy + Alembic;
- autenticação por cookie httpOnly com JWT;
- fila em processo com um worker;
- relatório PDF gerado sob demanda;
- liberação de modelos ao fim de cada job.
