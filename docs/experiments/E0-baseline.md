# E0 — Baseline e reconciliação de métricas

- Status: em andamento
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

| Métrica | Valor oficial |
|---|---:|
| Acurácia | |
| Kappa | |
| mIoU | |
| Macro F1 | |
| F1 Vegetação | |
| F1 Pastagem | |
| F1 Agricultura | |
| F1 Solo Exposto | |
| F1 Área Construída | |
| F1 Água | |

## Critério de decisão

- Identificar a origem da divergência.
- Fixar o baseline que os próximos experimentos devem superar.
- Registrar o comando e o artefato usado.

## Riscos

- Avaliar no mesmo tile usado para early stopping e chamar de teste.
- Comparar métricas de tiles diferentes.
- Promover um modelo com base em um único recorte.

## Próximo passo

Com o baseline fixado, executar o E1.
