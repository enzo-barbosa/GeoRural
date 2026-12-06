import { useState, type ComponentType } from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Brain,
  CalendarDays,
  Download,
  FileText,
  History,
  Image as ImageIcon,
  Layers,
  Loader2,
  RotateCcw,
  Ruler,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ResultMap } from '@/components/map/ResultMap'
import { useAnalysis, useRetryAnalysis } from '@/hooks/useApi'
import { analysesApi } from '@/services/api'
import { formatPeriodDate } from '@/lib/dates'
import { jobStageLabel } from '@/lib/jobs'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'

const CLASS_COLORS: Record<string, string> = {
  'Vegetação Nativa': '#1a5276',
  'Pastagem': '#0E6B3D',
  'Pastagem / Veg. Herbácea': '#0E6B3D',
  'Agricultura': '#2ecc71',
  'Solo Exposto': '#f39c12',
  'Área Construída': '#e74c3c',
  'Água': '#2e86de',
}

const CLASS_LEGEND = [
  { label: 'Vegetação Nativa', color: '#1a5276' },
  { label: 'Pastagem', color: '#0E6B3D' },
  { label: 'Agricultura', color: '#2ecc71' },
  { label: 'Solo Exposto', color: '#f39c12' },
  { label: 'Área Construída', color: '#e74c3c' },
  { label: 'Água', color: '#2e86de' },
]

const OCIOUS_CLASSES: { label: string; names: string[] }[] = [
  { label: 'Solo Exposto', names: ['Solo Exposto'] },
  { label: 'Pastagem', names: ['Pastagem', 'Pastagem / Veg. Herbácea'] },
]

const CLASSIFIER_LABELS: Record<string, string> = {
  auto: 'Automático',
  ensemble: 'Ensemble',
  random_forest: 'Random Forest',
  svm: 'SVM',
  unet_cnn: 'U-Net',
  brazil_rf: 'Random Forest (Brasil)',
  brazil_svm: 'SVM (Brasil)',
  brazil_unet: 'U-Net (Brasil)',
  global_rf: 'Random Forest (Global)',
  global_svm: 'SVM (Global)',
  sp_rf: 'Random Forest (SP)',
  sp_svm: 'SVM (SP)',
  sp_ensemble: 'Ensemble regional SP',
}

function SummaryCard({
  icon: Icon,
  label,
  value,
  sub,
  accent,
}: {
  icon: ComponentType<{ className?: string }>
  label: string
  value: string
  sub?: string
  accent: string
}) {
  return (
    <Card>
      <CardContent className="py-4">
        <div className="flex items-center gap-3">
          <div className={`rounded-lg p-2 ${accent}`}>
            <Icon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm text-gray-500">{label}</p>
            <p className="truncate font-semibold text-gray-900">{value}</p>
            {sub && (
              <p className="truncate text-xs text-gray-500">{sub}</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function Results() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const jobId = searchParams.get('job_id')

  const { data: analysis, isLoading, isError } = useAnalysis(jobId)
  const retryMutation = useRetryAnalysis()
  const [retryError, setRetryError] = useState<string | null>(null)
  const [isReportLoading, setIsReportLoading] = useState(false)
  const [reportError, setReportError] = useState<string | null>(null)
  const [activeMap, setActiveMap] = useState<'classification' | 'original'>(
    'classification'
  )
  const result = analysis?.result ?? null

  if (isLoading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-canvas">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="mt-4 text-muted">Carregando resultados...</p>
        </div>
      </div>
    )
  }

  if (isError || !analysis) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-canvas px-4">
        <Card className="w-full max-w-md">
          <CardContent className="py-12 text-center">
            <AlertCircle className="mx-auto mb-4 h-12 w-12 text-red-500" />
            <h2 className="text-xl font-bold text-gray-900">
              Resultado não encontrado
            </h2>
            <p className="mt-2 text-gray-600">
              {jobId
                ? 'Esta análise não existe ou não pertence à sua conta.'
                : 'Nenhum job_id fornecido.'}
            </p>
            <Button onClick={() => navigate('/classify')} className="mt-6">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Voltar para Classificar
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (analysis.status === 'failed') {
    const handleRetry = async () => {
      setRetryError(null)
      try {
        const pending = await retryMutation.mutateAsync(analysis.id)
        navigate(`/results?job_id=${pending.job_id}`)
      } catch {
        setRetryError('Não foi possível reprocessar esta análise.')
      }
    }

    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-canvas px-4">
        <Card className="w-full max-w-md">
          <CardContent className="py-12 text-center">
            <AlertCircle className="mx-auto mb-4 h-12 w-12 text-red-500" />
            <h2 className="text-xl font-bold text-gray-900">Análise falhou</h2>
            <p className="mt-2 text-gray-600">
              {analysis.error ?? 'Erro desconhecido na classificação.'}
            </p>
            {retryError && (
              <p className="mt-2 text-sm text-red-600">{retryError}</p>
            )}
            <div className="mt-6 flex flex-col gap-3">
              <Button
                onClick={handleRetry}
                disabled={retryMutation.isPending}
                className="gap-2"
              >
                <RotateCcw className="h-4 w-4" />
                {retryMutation.isPending
                  ? 'Reprocessando...'
                  : 'Reprocessar análise'}
              </Button>
              <div className="flex justify-center gap-4 text-sm">
                <Button
                  variant="outline"
                  onClick={() => navigate('/classify')}
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Classificar de novo
                </Button>
                <Link
                  to="/analyses"
                  className="inline-flex items-center gap-1 text-gray-600 hover:text-gray-900"
                >
                  <History className="h-4 w-4" />
                  Resultados
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (analysis.status !== 'completed' || !result) {
    const progress = Math.max(0, Math.min(100, analysis.progress ?? 0))
    const queued = analysis.status === 'queued'

    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-canvas px-4">
        <Card className="w-full max-w-md">
          <CardContent className="py-12 text-center">
            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            <h2 className="mt-4 text-xl font-bold text-gray-900">
              {queued ? 'Análise na fila' : 'Processando análise'}
            </h2>
            <p className="mt-2 text-gray-600">
              {jobStageLabel(analysis.stage)}
            </p>
            <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-gray-200">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-2 text-sm text-gray-500">{progress}%</p>
            <p className="mt-5 text-sm text-gray-500">
              A classificação roda em segundo plano. Você pode sair desta
              página e voltar depois pela página Resultados.
            </p>
            <div className="mt-6 flex justify-center gap-4 text-sm">
              <Button
                variant="outline"
                onClick={() => navigate('/classify')}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar para Classificar
              </Button>
              <Link
                to="/analyses"
                className="inline-flex items-center gap-1 text-gray-600 hover:text-gray-900"
              >
                <History className="h-4 w-4" />
                Resultados
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const classAreas = result.class_areas ?? []
  const layers = result.layers ?? []
  const stats = result.stats ?? []
  const classificationLayer = layers.find(
    (layer) => layer.name === 'classification'
  ) ?? {
    name: 'classification',
    label: 'Uso e Cobertura do Solo',
    image_url: result.classification_image_url,
    legend: [],
  }
  const barColors = stats.map(
    (item) => CLASS_COLORS[item.class_name] ?? '#888888'
  )
  const classifierLabel =
    CLASSIFIER_LABELS[result.classifier] ??
    result.classifier.replace(/_/g, ' ')

  const polygonRing =
    analysis.geojson?.coordinates?.[0] ??
    (result.bounds
      ? [
          [result.bounds[0][1], result.bounds[0][0]],
          [result.bounds[1][1], result.bounds[0][0]],
          [result.bounds[1][1], result.bounds[1][0]],
          [result.bounds[0][1], result.bounds[1][0]],
          [result.bounds[0][1], result.bounds[0][0]],
        ]
      : null)

  const handleDownloadCSV = () => {
    const headers = ['Classe', 'Area (ha)', 'Pixels', 'Proporcao (%)']
    const rows = classAreas.map((item) => [
      item.class_name,
      item.area_ha.toFixed(4),
      item.pixels.toString(),
      item.percent.toFixed(2),
    ])
    const csv = [headers, ...rows].map((row) => row.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `resultado_classificacao_${result.job_id}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleDownloadReport = async () => {
    setIsReportLoading(true)
    setReportError(null)
    try {
      const blob = await analysesApi.report(result.job_id)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `relatorio_${result.job_id}.pdf`
      document.body.appendChild(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch {
      setReportError('Não foi possível gerar o relatório PDF.')
    } finally {
      setIsReportLoading(false)
    }
  }

  const handleDownloadPNG = (imageUrl: string, filename: string) => {
    const link = document.createElement('a')
    link.href = imageUrl
    link.download = filename
    link.click()
  }

  return (
    <div className="bg-canvas">
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mb-6 flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/classify')}
            aria-label="Voltar para classificar"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="min-w-0 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            {analysis.name ?? 'Resultados da Classificação'}
          </h1>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <SummaryCard
            icon={ImageIcon}
            label="Satélite"
            value={result.satellite.toUpperCase()}
            accent="bg-blue-100 text-blue-600"
          />
          <SummaryCard
            icon={Brain}
            label="Classificador"
            value={classifierLabel}
            sub={
              result.models_used?.length
                ? result.models_used
                    .map(
                      (name) =>
                        CLASSIFIER_LABELS[name] ??
                        name.replace(/_/g, ' ')
                    )
                    .join(' + ')
                : undefined
            }
            accent="bg-green-100 text-green-600"
          />
          <SummaryCard
            icon={Layers}
            label="Cobertura"
            value={result.coverage === 'global' ? 'Global' : 'Brasil'}
            sub={result.label_source ?? undefined}
            accent="bg-sky-100 text-sky-600"
          />
        </div>

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SummaryCard
            icon={CalendarDays}
            label="Período analisado"
            value={`${formatPeriodDate(result.start_date)} a ${formatPeriodDate(
              result.end_date
            )}`}
            sub="Datas exatas usadas no mosaico"
            accent="bg-indigo-100 text-indigo-600"
          />
          <SummaryCard
            icon={ImageIcon}
            label="Imagens no período"
            value={`${(result.num_images ?? 0).toLocaleString('pt-BR')} ${
              result.num_images === 1 ? 'imagem' : 'imagens'
            }`}
            sub="Cenas válidas após o filtro de nuvens"
            accent="bg-amber-100 text-amber-600"
          />
        </div>

        {result.measurements && (
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <SummaryCard
              icon={Ruler}
              label="Área total"
              value={`${result.measurements.total_area_ha.toLocaleString('pt-BR')} ha`}
              accent="bg-emerald-100 text-emerald-600"
            />
            <SummaryCard
              icon={Ruler}
              label="Perímetro"
              value={`${result.measurements.perimeter_m.toLocaleString('pt-BR')} m`}
              accent="bg-sky-100 text-sky-600"
            />
            <SummaryCard
              icon={ImageIcon}
              label="Pixels analisados"
              value={result.measurements.total_pixels.toLocaleString('pt-BR')}
              accent="bg-slate-100 text-slate-600"
            />
          </div>
        )}

        {result.bounds && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Mapa de Classificação</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs
                value={activeMap}
                onValueChange={(value: string) =>
                  setActiveMap(value as 'classification' | 'original')
                }
                className="w-full"
              >
                <TabsList className="mb-4 grid w-full grid-cols-2">
                  <TabsTrigger value="classification">
                    <Layers className="mr-2 h-4 w-4" />
                    Classificação
                  </TabsTrigger>
                  <TabsTrigger value="original">
                    <ImageIcon className="mr-2 h-4 w-4" />
                    Imagem real
                  </TabsTrigger>
                </TabsList>

                <ResultMap
                  bounds={result.bounds}
                  layers={
                    activeMap === 'classification'
                      ? [classificationLayer]
                      : []
                  }
                  polygon={activeMap === 'original' ? polygonRing : null}
                  className="h-[360px] sm:h-[460px] lg:h-[560px]"
                  layerOpacity={1}
                  showLayersControl={false}
                />
              </Tabs>

              <p className="mt-2 text-xs text-muted">
                {activeMap === 'classification'
                  ? 'Cada pixel é exibido com a classe identificada pelo modelo.'
                  : 'Mapa de satélite real com o contorno da área analisada, sem classificação sobreposta.'}
              </p>

              {CLASS_LEGEND.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted">
                  {CLASS_LEGEND.map((item) => (
                    <span
                      key={item.label}
                      className="flex items-center gap-1.5"
                    >
                      <span
                        className="inline-block h-3 w-3 rounded"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.label}
                    </span>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Distribuição das Classes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" domain={[0, 'dataMax + 10']} />
                    <YAxis dataKey="class_name" type="category" width={120} />
                    <Tooltip
                      formatter={(value: unknown) => [
                        typeof value === 'number'
                          ? value.toFixed(2)
                          : '0.00',
                        'Proporção (%)',
                      ]}
                    />
                    <Bar dataKey="percent" radius={[0, 4, 4, 0]}>
                      {stats.map((item, index) => (
                        <Cell
                          key={`cell-${item.class_name}`}
                          fill={barColors[index]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Detalhamento</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="py-2 text-left font-medium text-gray-500">
                        Classe
                      </th>
                      <th className="py-2 text-right font-medium text-gray-500">
                        Área (ha)
                      </th>
                      <th className="py-2 text-right font-medium text-gray-500">
                        %
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {classAreas.map((item) => (
                      <tr
                        key={item.class_name}
                        className="border-b border-gray-100"
                      >
                        <td className="flex items-center gap-2 py-3">
                          <span
                            className="h-3 w-3 rounded"
                            style={{
                              backgroundColor:
                                CLASS_COLORS[item.class_name] ?? '#888',
                            }}
                          />
                          <span className="text-gray-900">
                            {item.class_name}
                          </span>
                        </td>
                        <td className="py-3 text-right text-gray-600">
                          {item.area_ha.toLocaleString('pt-BR', {
                            maximumFractionDigits: 2,
                          })}
                        </td>
                        <td className="py-3 text-right font-medium text-gray-900">
                          {item.percent.toFixed(2)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Áreas Ociosas</CardTitle>
            <p className="text-sm text-muted">
              Classes com potencial para arrendamento ou recuperação.
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {OCIOUS_CLASSES.map(({ label, names }) => {
                const item = stats.find((entry) =>
                  names.includes(entry.class_name)
                )
                return (
                  <div
                    key={label}
                    className="rounded-lg border border-line bg-secondary/60 p-5"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded"
                        style={{
                          backgroundColor: CLASS_COLORS[label] ?? '#888',
                        }}
                      />
                      <p className="font-medium text-ink">{label}</p>
                    </div>
                    <p className="mt-3 text-3xl font-extrabold text-primary">
                      {item ? item.percent.toFixed(1) : '0.0'}%
                    </p>
                    <p className="text-sm text-muted">
                      {item
                        ? `${item.pixels.toLocaleString('pt-BR')} pixels`
                        : '0 pixels'}
                    </p>
                  </div>
                )
              })}
            </div>
            <p className="mt-4 text-xs text-muted">
              Percentuais calculados sobre a área total analisada.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Exportar Resultados</CardTitle>
            <p className="text-sm text-muted">
              Baixe o relatório completo ou os arquivos individuais.
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Button
                onClick={handleDownloadReport}
                disabled={isReportLoading}
                className="gap-2"
              >
                {isReportLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <FileText className="h-4 w-4" />
                )}
                {isReportLoading ? 'Gerando PDF...' : 'Relatório (PDF)'}
              </Button>
              <Button
                variant="outline"
                onClick={handleDownloadCSV}
                className="gap-2"
              >
                <Download className="h-4 w-4" />
                Dados (CSV)
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  handleDownloadPNG(
                    result.classification_image_url,
                    `mapa_classificacao_${result.job_id}.png`
                  )
                }
                className="gap-2"
              >
                <Download className="h-4 w-4" />
                Mapa (PNG)
              </Button>
            </div>
            {reportError && (
              <p className="mt-3 text-sm text-red-600">{reportError}</p>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
