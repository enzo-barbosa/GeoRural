# E0 — Baseline e reconciliação de métricas

- Status: concluído
- Data: 2026-12-09
- Dados: `unet_dataset_full.zip`
- Dataset SHA-256: `acd99739aa719d4bb43aae96d170237f951e03062269944ff894e4ca077974df`
- Modelo: `models/brazil_unet.pth`
- Modelo SHA-256: `1b9c7b8e9ee40337ffdde598dd02e04a3a961d0d7da1939127f06c579aa2f7e8`

## Objetivo

Definir o baseline oficial da U-Net antes de qualquer retreino ou mudança de
ensemble.

## Problema

Há dois conjuntos de métricas diferentes:

- `docs/CONTEXT.md`: acurácia 0,8315, mIoU 0,4487, macro F1 0,5908;
- `outputs/unet_metrics.json`: acurácia 0,8537, mIoU 0,6396, macro F1 0,7675.

É preciso descobrir qual tile/conjunto gerou cada número e qual corresponde ao
`models/brazil_unet.pth` atual.

## Dados e splits

Tiles de validação atuais:

- `unet_piracicaba_t0`
- `unet_caatinga_t2`
- `unet_rio_verde_t2`
- `unet_cerrado_t0`
- `unet_solo_quadrilatero`

Recomendação: reservar 1–2 tiles adicionais como teste final, sem uso em
early stopping.

Holdout proposto para o E1:

- `unet_agua_itaipu` — água e áreas alagadas;
- `unet_urbano_goiania` — área construída.

Esses tiles estão no dataset atual, mas o modelo atual já os viu no treino; por
isso o E0 **não** os usa como teste. Eles serão excluídos do treino do E1 e
avaliados uma única vez no final.

## Procedimento

1. Registrar hash e data do `models/brazil_unet.pth`.
2. Carregar os tiles e aplicar o mesmo pré-processamento do treino
   (15 canais, normalização, resolução).
3. Rodar inferência com `predict_unet_proba` nos tiles de validação.
4. Calcular acurácia, Kappa, mIoU, F1 por classe e matriz de confusão.
5. Salvar `outputs/experiments/E0/metrics.json` e a matriz.
6. Repetir para o ensemble atual, se as probabilidades estiverem disponíveis.
7. Comparar com os valores de `CONTEXT.md` e `outputs/unet_metrics.json`.

Comando previsto:

```bash
uv run python scripts/evaluate_unet.py \
  --data-dir data/processed/unet_full \
  --model models/brazil_unet.pth \
  --tiles unet_piracicaba_t0 unet_caatinga_t2 unet_rio_verde_t2 \
    unet_cerrado_t0 unet_solo_quadrilatero \
  --output outputs/experiments/E0/metrics.json
```

## Métricas

### Agregado — 5 tiles de validação

| Métrica | Valor oficial |
|---|---:|
| Acurácia | 0,8627 |
| Kappa | 0,8078 |
| mIoU | 0,6696 |
| Macro F1 | 0,7933 |
| F1 Vegetação | 0,8463 |
| F1 Pastagem | 0,8877 |
| F1 Agricultura | 0,8824 |
| F1 Solo Exposto | 0,7552 |
| F1 Área Construída | 0,8158 |
| F1 Água | 0,5724 |

### Por tile

| Tile | Acurácia | Kappa | mIoU | Macro F1 |
|---|---:|---:|---:|---:|
| `unet_piracicaba_t0` | 0,9107 | 0,8385 | 0,5836 | 0,6775 |
| `unet_caatinga_t2` | 0,8903 | 0,6896 | 0,2937 | 0,3398 |
| `unet_rio_verde_t2` | 0,8805 | 0,7482 | 0,5324 | 0,6521 |
| `unet_cerrado_t0` | 0,8545 | 0,7175 | 0,4426 | 0,5296 |
| `unet_solo_quadrilatero` | 0,7306 | 0,5791 | 0,3436 | 0,4451 |

O agregado é calculado sobre todos os pixels válidos dos cinco tiles, não pela
média simples das tabelas.

### Reconciliação

- O resultado novo é compatível em magnitude com
  `outputs/unet_metrics.json`, mas não é idêntico:
  - E0: 0,8627 / Kappa 0,8078 / mIoU 0,6696 / macro F1 0,7933;
  - arquivo antigo: 0,8537 / 0,6396 / 0,7675.
- As métricas de `docs/CONTEXT.md` (0,8315 / 0,4487 / 0,5908) são de uma
  execução anterior e não correspondem ao modelo/dataset atuais.
- Conclusão: o baseline oficial passa a ser o E0, com os cinco tiles e o hash
  registrados acima. O arquivo antigo fica como histórico, não como verdade.

### Observações

- Água é a classe mais fraca no agregado (F1 0,5724), coerente com a confusão
  histórica entre mineração, sombra e água.
- Solo e Urbano melhoraram em relação ao histórico, mas `unet_solo_quadrilatero`
  ainda é o tile mais difícil.
- O holdout `unet_agua_itaipu` + `unet_urbano_goiania` não foi avaliado agora
  porque o modelo atual já viu esses tiles no treino.

## Decisão

- Baseline oficial: E0, cinco tiles de validação, métricas agregadas acima.
- `outputs/unet_metrics.json` e as métricas antigas de `CONTEXT` não serão mais
  usados como referência principal.
- Holdout do E1: `unet_agua_itaipu` e `unet_urbano_goiania`.
- Próximo experimento: E1.
- Artefato: `outputs/experiments/E0/metrics.json` (ignorado pelo Git).

## Riscos

- Avaliar no mesmo tile usado para early stopping e chamar de teste.
- Comparar métricas de tiles diferentes.
- Promover um modelo com base em um único recorte.

## Próximo passo

Com o baseline fixado, executar o E1.
