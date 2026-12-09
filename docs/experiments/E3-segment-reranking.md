# E3 — Reranking por segmento

- Status: futuro
- Depende de: E0, E1 e E2

## Hipótese

Reavaliar segmentos (talhões/superpixels) com contexto espacial pode corrigir
pixels isolados e reduzir confusões entre classes vizinhas.

## Ideia

1. Gerar probabilidades por pixel com o ensemble.
2. Segmentar a imagem em superpixels ou componentes conexos.
3. Agregar probabilidades e features de contexto por segmento.
4. Treinar um segundo estágio leve para reordenar as classes candidatas.
5. Aplicar somente onde a confiança do primeiro estágio é baixa.

## Alternativas

- CRF/superpixel smoothing;
- majority filter adaptativo;
- modelo de contexto com vizinhança multi-escala;
- regras agronômicas simples, se validadas.

## Critério de aceite

- ganho mensurável no conjunto de teste reservado;
- sem apagar corpos d’água pequenos;
- tempo de inferência compatível com o app;
- avaliação por segmento e por pixel.

## Riscos

- complexidade alta para o ganho esperado;
- vazamento de contexto entre treino e validação;
- piorar bordas e áreas pequenas.

## Decisão

Só iniciar se E1/E2 estabilizarem e ainda houver ganho potencial claro.
