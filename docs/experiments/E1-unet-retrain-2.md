# E1 — Retreino #2 da U-Net

- Status: preparação
- Data: 2026-12-09
- Dados: `unet_dataset_full.zip`
- Notebook: `notebooks/04-unet-training-colab.ipynb`
- Modelo candidato: `models/brazil_unet_candidate.pth` (não substituir o atual)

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

Comparado ao E0:

- **Água**: ganho de pelo menos +5 pp no F1 (ideal ≥ 0,80);
- **Solo Exposto** ≥ 0,70;
- **Área Construída** ≥ 0,75;
- classes dominantes (Vegetação, Pastagem, Agricultura) sem queda relevante
  (tolerância máxima de ~2 pp);
- acurácia, mIoU e macro F1 não podem piorar;
- holdout `unet_agua_itaipu` + `unet_urbano_goiania` reportado separadamente;
- custo de inferência compatível com o app.

Se Água continuar baixa, rejeitar e registrar o aprendizado.

## Execução

1. Atualizar o `georural.zip` no Drive com esta branch/commit.
2. Rodar o notebook no Colab com GPU T4.
3. Baixar o modelo treinado como `brazil_unet_candidate.pth` (não sobrescrever
   `models/brazil_unet.pth`).
4. Avaliar localmente nos cinco tiles de validação:

```bash
uv run python scripts/evaluate_unet.py \
  --model models/brazil_unet_candidate.pth \
  --tiles unet_piracicaba_t0 unet_caatinga_t2 unet_rio_verde_t2 \
    unet_cerrado_t0 unet_solo_quadrilatero \
  --output outputs/experiments/E1/validation.json
```

5. Avaliar o holdout uma única vez:

```bash
uv run python scripts/evaluate_unet.py \
  --model models/brazil_unet_candidate.pth \
  --tiles unet_agua_itaipu unet_urbano_goiania \
  --output outputs/experiments/E1/holdout.json
```

6. Comparar com o E0 e preencher este documento.

## Retomada no Colab

O setup do notebook:

- extrai o repositório para um diretório limpo (`/content/georural_run`);
- detecta automaticamente a pasta que contém `src`;
- confere que os 38 tiles foram extraídos.

A célula de treino:

- detecta `brazil_unet_last.pth` no Drive;
- se existir, retoma automaticamente;
- se não existir, começa do zero.

Se a sessão cair, basta reabrir o notebook, rodar o setup e a célula de treino
novamente. Não é necessário alternar `resume` manualmente.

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
