# Metodologia

Este documento explica como o GeoRural classifica o uso e cobertura do solo,
quais dados são usados e quais são os limites dos resultados. Ele é a fonte de
verdade para a página “Sobre o método” do site.

## Resumo

O GeoRural combina imagens de satélite, dados de referência e modelos de
aprendizado de máquina para produzir um mapa de seis classes, áreas por classe,
medidas reais e um relatório em PDF.

O resultado é uma **estimativa de apoio à decisão**, não um laudo agronômico,
ambiental ou fundiário.

## Dados de entrada

- **Sentinel-2** (`COPERNICUS/S2_SR_HARMONIZED`), resolução de 10 m.
- **Landsat 8** (`LANDSAT/LC08/C02/T1_L2`), resolução de 30 m.
- Mosaico mediano do período selecionado, com filtro de nuvens.
- **Brasil:** rótulos do MapBiomas.
- **Fora do Brasil:** rótulos do ESA WorldCover 2021.

O período é uma janela de observação, não uma imagem única. O mosaico mediano
reduz nuvens e ruído, mas pode misturar condições de datas diferentes.

## Classes

| Classe | Inclui, de forma geral |
|---|---|
| Vegetação Nativa | mata, cerrado, floresta e áreas úmidas |
| Pastagem | pasto manejado e vegetação herbácea |
| Agricultura | lavouras, silvicultura e cultivos |
| Solo Exposto | terra sem cobertura, mineração e dunas |
| Área Construída | edificações, estradas e áreas urbanas |
| Água | rios, represas, lagos e reservatórios |

A nomenclatura é uma simplificação. Pastagem e vegetação herbácea, por exemplo,
podem se confundir em regiões e anos específicos.

## Modelos

- **Random Forest (RF)** e **SVM** por domínio (Brasil/global), com validação
  espacial.
- **U-Net** para Brasil com Sentinel-2, usando patches e índices locais.
- **Ensemble** por votação suave, com pesos derivados de validação.
- **Modelo regional SP** (`sp_ensemble`) treinado em três polos do interior de
  São Paulo; é experimental e não generaliza para todo o estado.
- **Pós-processamento** opcional por maioria 3×3, fixo no backend atual.

No app, o classificador “Automático” escolhe o conjunto adequado à cobertura.
A U-Net exige Sentinel-2 e área no Brasil. Fora do Brasil, o fluxo usa RF/SVM
globais.

## Validação

Os números abaixo são experimentais e dependem do recorte, do período e da
qualidade dos rótulos. Eles não devem ser lidos como acurácia garantida para
qualquer área.

| Domínio / avaliação | Modelo | Acurácia | Kappa |
|---|---|---:|---:|
| Brasil, hold-out por bioma | Ensemble RF+SVM | 0,634 | 0,561 |
| Brasil, leave-one-bioma-out | RF | 0,538 ± 0,097 | 0,447 ± 0,116 |
| Brasil, leave-one-bioma-out | SVM | 0,535 ± 0,109 | 0,443 ± 0,131 |
| Global, leave-one-região-out | RF | 0,654 ± 0,051 | 0,584 ± 0,061 |
| Global, leave-one-região-out | SVM | 0,669 ± 0,068 | 0,603 ± 0,082 |
| SP, hold-out espacial | Ensemble | 0,816 | 0,779 |

Para a U-Net no tile de Piracicaba:

| Métrica | Valor |
|---|---:|
| Acurácia | 0,8315 |
| Kappa | 0,7078 |
| mIoU | 0,4487 |
| Macro F1 | 0,5908 |

Com o ensemble U-Net + RF + SVM e maioria 3×3, o mesmo tile chegou a **0,8431**
de acurácia e **0,7278** de Kappa. O ensemble SP chegou a **0,8703 / 0,7737**
em um tile; isso é uma avaliação pontual, não leave-one-tile-out.

### O que esses números significam

- **Hold-out por bioma/região** é uma avaliação espacialmente mais honesta do
  que dividir pixels aleatoriamente.
- **Um tile** não representa todos os biomas, estados ou anos.
- **Solo Exposto** e **Área Construída** têm poucos pixels em alguns recortes;
  o F1 dessas classes é instável.
- A **confiança média** do modelo não é calibrada: não a interprete como
  probabilidade exata de acerto.
- O modelo global usa rótulos de 2021; classificar outros anos envolve
  mudança de domínio.

## Limitações

- Resolução de 10 m/30 m: pixels mistos e elementos pequenos podem desaparecer.
- Nuvens, sombras e o período escolhido afetam o mosaico.
- Pastagem no cenário global pode incluir campo natural.
- O modelo regional SP cobre apenas os polos amostrados.
- Pequenos corpos d’água podem ser removidos pelo filtro 3×3.
- A cota do Google Earth Engine pode limitar novas classificações.
- Topografia e tipo de cultivo permanecem no app Streamlit legado, fora do
  fluxo web atual.

## Recomendações de uso

1. Use o mapa como triagem e apoio, não como laudo.
2. Confira o período e a cobertura de nuvens antes de interpretar.
3. Para decisões de campo, valide com visita técnica ou fonte oficial.
4. Em áreas pequenas, prefira recortes maiores que ~41 ha quando usar U-Net.
5. Trate “áreas ociosas” como indício, não como recomendação automática.

## Privacidade e armazenamento

- Cada usuário acessa apenas suas áreas, análises e imagens.
- Os PNGs ficam em `outputs/<job_id>` e são servidos somente ao dono.
- O PDF é gerado sob demanda.
- A exclusão de uma análise remove a linha e os arquivos correspondentes.

## Documentos relacionados

- [`API.md`](API.md) — endpoints e contratos.
- [`JOBS.md`](JOBS.md) — processamento assíncrono.
- [`MODELS.md`](MODELS.md) — versões e download dos modelos.
- [`TRAINING.md`](TRAINING.md) — reprodução do treinamento.
- [`PERFORMANCE.md`](PERFORMANCE.md) — memória e downloads.
