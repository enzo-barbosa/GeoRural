# Modelos

Os modelos treinados **não ficam no Git** (são ~3,8 GB). Eles são distribuídos
como assets de uma GitHub Release e baixados por
`scripts/download_models.py`, que valida tamanho e SHA-256.

## Arquivos

| Arquivo | Uso |
|---|---|
| `brazil_rf.pkl` | Random Forest Brasil (ensemble) |
| `brazil_svm.pkl` | SVM Brasil (ensemble) |
| `brazil_unet.pth` | U-Net Brasil (6 classes, 15 canais) |
| `global_rf.pkl` | Random Forest fora do Brasil |
| `global_svm.pkl` | SVM fora do Brasil |
| `sp_rf.pkl` | Random Forest regional de SP |
| `sp_svm.pkl` | SVM regional de SP |
| `crop_classifier.pkl` | Classificador de cultivo (Brasil) |

O manifesto `models.lock.json` define a release (`models-v1`), o `base_url`, o
tamanho e o SHA-256 de cada arquivo.

## Seleção de modelo

| Opção no app | Comportamento |
|---|---|
| `auto` / `ensemble` | RF + SVM do domínio; U-Net no Brasil com Sentinel-2 |
| `random_forest` | RF do domínio (Brasil ou global) |
| `svm` | SVM do domínio |
| `unet_cnn` | U-Net Brasil, apenas Sentinel-2 |
| `sp_ensemble` | RF + SVM regionais de SP + U-Net, apenas Sentinel-2 |

Fora do Brasil, o fluxo usa RF/SVM globais e não oferece U-Net nem cultivo.
A escolha e as restrições também aparecem em [`METHODOLOGY.md`](METHODOLOGY.md).

## Features e ensemble

- A U-Net usa 15 canais: 6 bandas, NDVI e 2 texturas GLCM, mais índices locais
  (NDWI, MNDWI, SAVI, EVI, NBR e brilho).
- RF/SVM usam o conjunto de features alinhado ao domínio.
- O ensemble combina probabilidades por votação suave.
- Pesos atuais do ensemble Brasil/SP: U-Net 0,60 · RF 0,20 · SVM 0,20.
- Os pesos podem ser recalculados a partir de `outputs/ensemble_weights.json`,
  `outputs/ensemble_sp_weights.json` e métricas de validação.
- O classificador de cultivo é separado e usa 24 features NDVI/EVI mensais.

## Métricas e calibração

- O baseline oficial da U-Net é o E0: acurácia 0,8627, Kappa 0,8078, mIoU
  0,6696 e macro F1 0,7933 nos cinco tiles de validação.
- Detalhes e reconciliação de métricas antigas em
  [`experiments/E0-baseline.md`](experiments/E0-baseline.md).
- A confiança exibida pelo modelo **não é calibrada**; use-a como indicador
  relativo, não como probabilidade exata de acerto.
- Relatórios de ECE/Brier/NLL e reliability diagrams ficam em
  `outputs/v2/calibration/`.
- A validação espacial é mais importante que um número de um único tile.

## Memória e desempenho

O RF Brasil tem ~1,77 GB em disco e ocupa vários GB quando carregado. A aplicação
libera os modelos ao fim de cada job (`RELEASE_MODELS_AFTER_JOB`), e a próxima
classificação paga o custo de recarga. Detalhes em
[`PERFORMANCE.md`](PERFORMANCE.md).

## Baixar

```bash
# via Docker (não exige Python instalado)
docker compose --profile tools run --rm download-models

# ou com o ambiente uv
uv run python scripts/download_models.py
uv run python scripts/download_models.py --check
```

Downloads interrompidos são retomados a partir de um `.part`.

## Publicar uma nova versão

1. Treine no Google Colab (`notebooks/04-unet-training-colab.ipynb`) e baixe o
   `brazil_unet.pth`.
2. Coloque os arquivos em `models/`.
3. Atualize `release` e `base_url` no `models.lock.json` (ex.: `models-v2`).
4. Publique:

```bash
uv run python scripts/publish_models.py --dry-run
uv run python scripts/publish_models.py --upload --update-manifest
```

5. Faça commit do `models.lock.json` atualizado e abra um PR.

## Compatibilidade

Os `.pkl` são sensíveis às versões de `scikit-learn`/`numpy`. Use o `uv.lock`
e a imagem Docker do projeto para garantir o mesmo ambiente do treino. Se o
modelo for treinado com outra versão, registre isso no PR e teste o carregamento
com `scripts/check_unet_tile.py`/testes antes de promover.

## Limitações

- Solo Exposto e Área Construída ainda têm F1 baixo no tile de validação da
  U-Net; o ensemble RF/SVM ajuda a compensar.
- A release é pública; não coloque credenciais ou dados privados nela.
