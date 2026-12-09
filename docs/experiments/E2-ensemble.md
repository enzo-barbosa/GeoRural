# E2 — Ensemble, stacking e TTA

- Status: planejado
- Depende de: E0 e E1

## Hipótese

Ajustar os pesos do ensemble e testar TTA pode melhorar a acurácia sem
retreinar a U-Net.

## Métodos candidatos

### 1. Pesos do ensemble

- grid search / coordinate descent nos pesos U-Net, RF e SVM;
- pesos por classe;
- avaliar em tiles de validação, não em um único tile;
- comparar com os pesos atuais `U-Net 0.60 · RF 0.20 · SVM 0.20`.

### 2. Stacking leve

- usar probabilidades out-of-fold (OOF) dos modelos;
- treinar um meta-classificador simples (regressão logística) por pixel ou
  segmento;
- validar com split espacial, sem vazamento.

### 3. Test-time augmentation

- flips horizontais/verticais e rotações de 90°;
- média das probabilidades;
- medir ganho versus custo de inferência.

## Critério de aceite

- ganho consistente sobre o baseline;
- sem queda nas classes dominantes;
- custo de inferência aceitável no backend;
- se o ganho for inferior ao ruído entre tiles, rejeitar.

## O que registrar

- pesos testados;
- métricas por classe;
- tempo de inferência;
- RAM;
- decisão.

## Riscos

- overfitting nos tiles de validação;
- stacking com vazamento espacial;
- TTA deixar a inferência lenta demais para uso no app.
