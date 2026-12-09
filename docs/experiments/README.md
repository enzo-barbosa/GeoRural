# Experimentos de modelo

Registro das tentativas de melhorar a acurácia do GeoRural. Cada experimento
começa pela hipótese e pelo critério de aceite, antes de qualquer treino.

## Regras

1. **Doc-first:** a hipótese e o critério são escritos neste diretório antes do
   experimento.
2. **WIP = 1:** um experimento por vez.
3. **Sem vazamento espacial:** tiles de teste não entram em treino, early
   stopping ou escolha de hiperparâmetros.
4. **Resultado negativo também é registrado.**
5. **Nenhum modelo é promovido por um único tile.**
6. Métricas, comandos e artefatos ficam no documento do experimento.

## Dados e splits

O dataset de treinamento é o `unet_dataset_full.zip` (38 tiles), mantido fora do
Git. O notebook do Colab baixa o zip do Drive.

Tiles de validação usados atualmente:

- `unet_piracicaba_t0`
- `unet_caatinga_t2`
- `unet_rio_verde_t2`
- `unet_cerrado_t0`
- `unet_solo_quadrilatero`

Recomendação para o E0: reservar **1 ou 2 tiles adicionais como teste final**,
nunca usados em treino ou early stopping. O E1 deve ser avaliado nesse conjunto
reservado, não apenas nos tiles de validação.

## Métricas

- acurácia geral;
- Kappa;
- mIoU;
- F1 por classe;
- matriz de confusão;
- tempo de inferência;
- pico de RAM.

Sempre reportar média e dispersão quando houver mais de um tile. Comparações
devem usar os mesmos splits e o mesmo pré-processamento.

## Baseline

O baseline oficial é o E0, calculado com o modelo atual e os cinco tiles de
validação:

| Métrica | Valor |
|---|---:|
| Acurácia | 0,8627 |
| Kappa | 0,8078 |
| mIoU | 0,6696 |
| Macro F1 | 0,7933 |
| F1 Água | 0,5724 |

`outputs/unet_metrics.json` tem números parecidos, mas não idênticos, e
`docs/CONTEXT.md` tem métricas de uma execução anterior. Ambos ficam como
histórico; a referência passa a ser o
[`E0-baseline.md`](E0-baseline.md).

## Critérios de promoção

Um novo modelo só substitui o atual se:

- melhorar o baseline oficial de forma consistente;
- não derrubar as classes dominantes (Vegetação, Pastagem, Agricultura);
- manter Água e Solo dentro dos limites aceitáveis;
- tiver custo de inferência compatível com o app;
- passar em todos os testes e no smoke test.

Metas do retreino U-Net:

- F1 Solo ≥ 0,40;
- F1 Urbano ≥ 0,35;
- F1 Água ≥ 0,80;
- Veg/Past/Agri ≥ 0,75;
- acurácia ≥ 0,80;
- mIoU ≥ 0,55.

## Status

| ID | Experimento | Status |
|---|---|---|
| E0 | Baseline e reconciliação de métricas | concluído |
| E1 | Retreino #2 da U-Net | preparação |
| E2 | Ensemble, stacking e TTA | planejado |
| E3 | Reranking por segmento | futuro |

## Como rodar no Colab

1. Envie `georural.zip` e `unet_dataset_full.zip` para `MyDrive/georural/`.
2. Ative a GPU T4.
3. Abra `notebooks/04-unet-training-colab.ipynb`.
4. Rode as células em ordem.
5. Baixe `brazil_unet.pth` e `unet_metrics.json`.
6. Registre os resultados no documento do experimento.
7. Não substitua `models/brazil_unet.pth` antes da avaliação e aprovação.

## Documentos

- [`E0-baseline.md`](E0-baseline.md)
- [`E1-unet-retrain-2.md`](E1-unet-retrain-2.md)
- [`E2-ensemble.md`](E2-ensemble.md)
- [`E3-segment-reranking.md`](E3-segment-reranking.md)
- [`TEMPLATE.md`](TEMPLATE.md)
