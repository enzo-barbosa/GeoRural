# E1 — Retreino #2 da U-Net

- Status: planejado
- Data: a preencher
- Dados: `unet_dataset_full.zip`
- Notebook: `notebooks/04-unet-training-colab.ipynb`

## Hipótese

O ajuste de amostragem e a correção do conjunto de treino podem recuperar o F1
de Solo/Urbano sem derrubar Água e as classes dominantes.

## Contexto

Baseline oficial do E0 (cinco tiles de validação):

| Métrica | Valor |
|---|---:|
| Acurácia | 0,8627 |
| Kappa | 0,8078 |
| mIoU | 0,6696 |
| Macro F1 | 0,7933 |
| F1 Água | 0,5724 |

O retreino #1 melhorou Solo e Urbano, mas derrubou Água:

- F1 Solo subiu de 0,062 para 0,672;
- F1 Urbano subiu de 0,007 para 0,731;
- F1 Água caiu de 0,738 para 0,240;
- acurácia ficou em 0,742.

A causa provável é a confusão entre mineração escura (Paracatu) e água, além
das dunas/lagoas de Lençóis.

## Dados e splits

Treino: os 38 tiles menos:

- os cinco tiles de validação do E0;
- `unet_solo_lencois` (excluído);
- o holdout `unet_agua_itaipu` e `unet_urbano_goiania`.

O holdout não entra em treino, early stopping ou escolha de hiperparâmetros.
Ele é avaliado uma única vez no final.

## Mudanças já preparadas

- excluir `unet_solo_lencois` do treino;
- mover `unet_solo_paracatu` para o treino;
- validar em `unet_solo_quadrilatero`;
- `rare_patches_per_class=100`;
- `focal_gamma=1.5`;
- validação multi-tile.

## Configuração

```text
epochs=100
batch_size=16
learning_rate=0.001
optimizer=Adam
loss=FocalLoss(gamma=1.5) / CrossEntropy
sampler=WeightedRandomSampler com patches vazios = 0
checkpoint a cada 5 épocas
early stopping patience=20
```

## Critério de aceite

- F1 Solo ≥ 0,40;
- F1 Urbano ≥ 0,35;
- F1 Água ≥ 0,80;
- Veg/Past/Agri ≥ 0,75;
- acurácia ≥ 0,80;
- mIoU ≥ 0,55;
- sem queda relevante nas classes dominantes.

Se Água continuar baixa, rejeitar e registrar o aprendizado.

## Avaliação

- mesmos tiles de validação do baseline;
- teste final reservado, sem uso em early stopping;
- matriz de confusão por tile;
- tempo de inferência e pico de RAM.

## Artefatos

- `brazil_unet.pth` no Drive/Colab;
- `unet_metrics.json`;
- curvas de treino;
- este documento preenchido.

## Riscos

- a cota do GEE não afeta o treino, mas o zip precisa estar disponível;
- overfitting em um único tile;
- melhorar raras e piorar dominantes;
- sessão do Colab cair; usar `resume=True` e checkpoints.

## Decisão

A preencher após a execução.
