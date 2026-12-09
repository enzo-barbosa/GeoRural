# E0 — Baseline e reconciliação de métricas

- Status: planejado
- Data: a preencher
- Dados: `unet_dataset_full.zip` + `models/brazil_unet.pth`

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

## Procedimento

1. Registrar hash e data do `models/brazil_unet.pth`.
2. Carregar os tiles e aplicar o mesmo pré-processamento do treino
   (15 canais, normalização, resolução).
3. Rodar inferência com `predict_unet_proba` nos tiles de validação.
4. Calcular acurácia, Kappa, mIoU, F1 por classe e matriz de confusão.
5. Salvar `outputs/experiments/E0/metrics.json` e a matriz.
6. Repetir para o ensemble atual, se as probabilidades estiverem disponíveis.
7. Comparar com os valores de `CONTEXT.md` e `outputs/unet_metrics.json`.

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
