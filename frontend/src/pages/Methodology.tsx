import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Brain,
  Database,
  Layers,
  Satellite,
  ShieldCheck,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const CLASSES = [
  {
    name: 'Vegetação Nativa',
    description: 'Mata, cerrado, floresta e áreas úmidas.',
    color: '#1a5276',
  },
  {
    name: 'Pastagem',
    description: 'Pasto manejado e vegetação herbácea.',
    color: '#0E6B3D',
  },
  {
    name: 'Agricultura',
    description: 'Lavouras, silvicultura e cultivos.',
    color: '#2ecc71',
  },
  {
    name: 'Solo Exposto',
    description: 'Terra sem cobertura, mineração e dunas.',
    color: '#f39c12',
  },
  {
    name: 'Área Construída',
    description: 'Edificações, estradas e áreas urbanas.',
    color: '#e74c3c',
  },
  {
    name: 'Água',
    description: 'Rios, represas, lagos e reservatórios.',
    color: '#2e86de',
  },
]

const MODELS = [
  {
    title: 'Random Forest e SVM',
    description:
      'Modelos por domínio, treinados com amostras do Brasil e do exterior.',
  },
  {
    title: 'U-Net',
    description:
      'Rede neural para Sentinel-2 no Brasil, usando patches e índices locais.',
  },
  {
    title: 'Ensemble',
    description:
      'Combinação por votação suave, com pesos definidos na validação.',
  },
  {
    title: 'Pós-processamento',
    description:
      'Filtro de maioria 3×3 para reduzir ruído pixel a pixel.',
  },
]

const METRICS = [
  {
    domain: 'Brasil · hold-out por bioma',
    model: 'Ensemble RF+SVM',
    accuracy: '0,634',
    kappa: '0,561',
  },
  {
    domain: 'Brasil · leave-one-bioma-out',
    model: 'RF',
    accuracy: '0,538 ± 0,097',
    kappa: '0,447 ± 0,116',
  },
  {
    domain: 'Brasil · leave-one-bioma-out',
    model: 'SVM',
    accuracy: '0,535 ± 0,109',
    kappa: '0,443 ± 0,131',
  },
  {
    domain: 'Global · leave-one-região-out',
    model: 'RF',
    accuracy: '0,654 ± 0,051',
    kappa: '0,584 ± 0,061',
  },
  {
    domain: 'Global · leave-one-região-out',
    model: 'SVM',
    accuracy: '0,669 ± 0,068',
    kappa: '0,603 ± 0,082',
  },
  {
    domain: 'SP · hold-out espacial',
    model: 'Ensemble',
    accuracy: '0,816',
    kappa: '0,779',
  },
]

const LIMITATIONS = [
  'Resolução de 10 m ou 30 m: pixels mistos e elementos pequenos podem desaparecer.',
  'Nuvens, sombras e o período escolhido afetam o mosaico.',
  'A confiança do modelo não é calibrada e não deve ser lida como probabilidade exata.',
  'Solo Exposto e Área Construída têm poucos pixels em alguns recortes; o F1 é instável.',
  'Pastagem no cenário global pode incluir campo natural.',
  'A cota do Google Earth Engine pode limitar novas classificações.',
]

export function Methodology() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar ao início
      </Link>

      <header className="mt-8 max-w-3xl">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-primary">
          Metodologia
        </p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
          Sobre o método
        </h1>
        <p className="mt-4 text-lg leading-8 text-muted">
          O GeoRural combina imagens de satélite, dados de referência e
          aprendizado de máquina para estimar uso e cobertura do solo. O
          resultado é apoio à decisão, não um laudo de campo.
        </p>
      </header>

      <section className="mt-10 grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Satellite className="h-5 w-5 text-primary" />
              Dados de entrada
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-6 text-muted">
            <p>
              <strong className="text-ink">Sentinel-2</strong> com resolução de
              10 m; <strong className="text-ink">Landsat 8</strong> com 30 m.
              O mosaico é mediano e usa o período selecionado.
            </p>
            <p>
              <strong className="text-ink">Brasil:</strong> rótulos MapBiomas.
              <br />
              <strong className="text-ink">Fora do Brasil:</strong> ESA
              WorldCover 2021.
            </p>
            <p>
              O período é uma janela de observação, não uma única imagem. Isso
              reduz nuvens, mas pode misturar condições de datas diferentes.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Layers className="h-5 w-5 text-primary" />
              Seis classes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-line">
              {CLASSES.map((item) => (
                <li
                  key={item.name}
                  className="flex items-start gap-3 py-2.5 first:pt-0 last:pb-0"
                >
                  <span
                    className="mt-1.5 h-3 w-3 flex-shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      {item.name}
                    </p>
                    <p className="text-xs leading-5 text-muted">
                      {item.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </section>

      <section className="mt-12">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-extrabold tracking-tight text-ink">
            Como a classificação funciona
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            O modelo escolhido depende da cobertura e do satélite. A U-Net exige
            Sentinel-2 e área no Brasil; fora do país, o fluxo usa RF/SVM
            globais.
          </p>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MODELS.map((item) => (
            <Card key={item.title}>
              <CardHeader>
                <Brain className="h-5 w-5 text-primary" />
                <CardTitle className="text-base">{item.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-6 text-muted">
                  {item.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <div className="max-w-3xl">
          <h2 className="text-2xl font-extrabold tracking-tight text-ink">
            Validação
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Os números são experimentais e variam com o recorte, o período e a
            qualidade dos rótulos. Validações por bioma/região são mais honestas
            que uma divisão aleatória de pixels.
          </p>
        </div>
        <Card className="mt-6 overflow-hidden">
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="bg-secondary/60">
                <tr className="border-b border-line">
                  <th className="px-4 py-3 text-left font-medium text-ink-soft">
                    Avaliação
                  </th>
                  <th className="px-4 py-3 text-left font-medium text-ink-soft">
                    Modelo
                  </th>
                  <th className="px-4 py-3 text-right font-medium text-ink-soft">
                    Acurácia
                  </th>
                  <th className="px-4 py-3 text-right font-medium text-ink-soft">
                    Kappa
                  </th>
                </tr>
              </thead>
              <tbody>
                {METRICS.map((item) => (
                  <tr
                    key={`${item.domain}-${item.model}`}
                    className="border-b border-line last:border-0"
                  >
                    <td className="px-4 py-3 text-muted">{item.domain}</td>
                    <td className="px-4 py-3 text-ink">{item.model}</td>
                    <td className="px-4 py-3 text-right text-ink">
                      {item.accuracy}
                    </td>
                    <td className="px-4 py-3 text-right text-ink">
                      {item.kappa}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
        <p className="mt-4 max-w-3xl text-xs leading-5 text-muted">
          A U-Net no tile de Piracicaba alcançou 0,8315 de acurácia, Kappa
          0,7078 e mIoU 0,4487. O ensemble U-Net+RF+SVM com maioria 3×3 chegou
          a 0,8431 / 0,7278 nesse tile. O resultado SP de 0,8703 / 0,7737 é de
          um tile e ainda não é leave-one-tile-out.
        </p>
      </section>

      <section className="mt-12 grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              Limitações
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm leading-6 text-muted">
              {LIMITATIONS.map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-amber-500" />
                  {item}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-primary" />
              Como usar com segurança
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-6 text-muted">
            <p>
              Use o mapa como triagem e apoio. Para decisões de campo, valide
              com visita técnica ou fonte oficial.
            </p>
            <p>
              Confira o período e a cobertura de nuvens antes de interpretar.
              Em áreas pequenas, prefira recortes maiores que ~41 ha quando usar
              U-Net.
            </p>
            <p>
              “Áreas ociosas” são um indício, não uma recomendação automática de
              arrendamento ou recuperação.
            </p>
            <p className="flex items-center gap-2 text-xs text-muted">
              <Database className="h-4 w-4" />
              Cada usuário acessa apenas suas áreas, análises e imagens.
            </p>
          </CardContent>
        </Card>
      </section>

      <div className="mt-12 flex flex-wrap items-center gap-3 border-t border-line pt-6">
        <Link to="/classify">
          <Button className="gap-2">
            Classificar uma área
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
        <a
          href="https://github.com/enzo-barbosa/GeoRural/blob/main/docs/METHODOLOGY.md"
          target="_blank"
          rel="noreferrer"
          className="text-sm font-medium text-muted hover:text-ink"
        >
          Detalhes técnicos completos
        </a>
      </div>
    </main>
  )
}
