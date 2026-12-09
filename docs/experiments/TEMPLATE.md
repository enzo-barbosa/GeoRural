# E? — Título do experimento

- Status: planejado | em andamento | concluído | rejeitado
- Data: AAAA-MM-DD
- Responsável: quem executou
- Dados: `unet_dataset_full.zip` ou outro conjunto

## Hipótese

O que deve melhorar e por quê. Exemplo: “reduzir a confusão Solo × Água com
amostragem de patches raros”.

## Dados e splits

- Tiles de treino:
- Tiles de validação:
- Tiles de teste (nunca usados no treino):
- Sementes:
- Pré-processamento:

## Mudanças

Descreva exatamente o que mudou em relação ao baseline:

- modelo/arquitetura;
- loss;
- sampler;
- augmentation;
- hiperparâmetros;
- pós-processamento.

## Métricas

| Métrica | Baseline | Candidato | Δ |
|---|---:|---:|---:|
| Acurácia | | | |
| Kappa | | | |
| mIoU | | | |
| Macro F1 | | | |
| F1 Solo | | | |
| F1 Urbano | | | |
| F1 Água | | | |

Inclua matriz de confusão e tempo de inferência quando aplicável.

## Critério de aceite

O que precisa acontecer para o experimento ser aceito. Exemplo: “Solo ≥ 0,40 e
Água ≥ 0,80 sem queda nas classes dominantes”.

## Resultado

Resumo dos números e observações. Inclua o caminho dos artefatos:

- `outputs/experiments/<id>/metrics.json`;
- modelo/checkpoint;
- gráficos.

## Decisão

- [ ] Promover para produção
- [ ] Repetir com ajuste
- [ ] Rejeitar e registrar aprendizado

Justificativa:

## Comandos e artefatos

```bash
# comandos relevantes
```

## Próximo passo

O que fazer depois deste resultado.
