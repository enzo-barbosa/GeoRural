import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  MapPin,
  AlertCircle,
  CheckCircle,
  Loader2,
  AlertTriangle,
  Satellite,
  Globe2,
  CalendarDays,
  Image as ImageIcon,
  Save,
  Trash2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, type SelectOption } from '@/components/ui/select'
import { MapView, type MapFocus } from '@/components/map/MapView'
import {
  LocationSearch,
  type LocationSelection,
} from '@/components/map/LocationSearch'
import {
  useArea,
  useAreas,
  useClassify,
  useCreateArea,
  useModelsStatus,
} from '@/hooks/useApi'
import { classifyApi } from '@/services/api'
import { apiErrorMessage } from '@/lib/errors'
import {
  DATE_PRESETS,
  calendarYearOptions,
  formatPeriodDate,
  resolvePresetDates,
  toISODate,
  type DatePreset,
} from '@/lib/dates'
import type {
  ClassifierName,
  ClassifyRequest,
  ImageAvailabilityResponse,
} from '@/types/api'

const CLASSIFIER_OPTIONS = [
  { value: 'ensemble', label: 'Ensemble (RF + SVM + U-Net)' },
  { value: 'random_forest', label: 'Random Forest' },
  { value: 'svm', label: 'SVM' },
  { value: 'unet_cnn', label: 'U-Net (Brasil, Sentinel-2)' },
] as const

export function Classify() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const areaParam = searchParams.get('area_id')
  const requestedAreaId = areaParam && Number.isFinite(Number(areaParam))
    ? Number(areaParam)
    : null

  const [polygon, setPolygon] = useState<number[][][] | null>(null)
  const [focus, setFocus] = useState<MapFocus | null>(null)
  const [satellite, setSatellite] = useState<'sentinel2' | 'landsat8'>('sentinel2')
  const [classifier, setClassifier] = useState<ClassifierName>('ensemble')
  const [coverage, setCoverage] = useState<'brazil' | 'global' | null>(null)
  const [datePreset, setDatePreset] = useState<DatePreset>('last_12_months')
  const [calendarYear, setCalendarYear] = useState(
    () => new Date().getFullYear()
  )
  const [dateRange, setDateRange] = useState(
    () =>
      resolvePresetDates('last_12_months') ?? {
        startDate: '',
        endDate: '',
      }
  )
  const { startDate, endDate } = dateRange
  const [availability, setAvailability] =
    useState<ImageAvailabilityResponse | null>(null)
  const [availabilityLoading, setAvailabilityLoading] = useState(false)
  const [availabilityError, setAvailabilityError] = useState<string | null>(
    null
  )
  const [error, setError] = useState<string | null>(null)

  const [activeAreaId, setActiveAreaId] = useState<number | null>(null)
  const [activeAreaName, setActiveAreaName] = useState<string | null>(null)
  const [areaNameInput, setAreaNameInput] = useState('')
  const [areaDescriptionInput, setAreaDescriptionInput] = useState('')
  const [areaMessage, setAreaMessage] = useState<string | null>(null)
  const [analysisName, setAnalysisName] = useState('')
  const [mapKey, setMapKey] = useState(0)

  const { data: modelsStatus } = useModelsStatus()
  const { data: areas = [] } = useAreas()
  const { data: requestedArea } = useArea(requestedAreaId)
  const classifyMutation = useClassify()
  const createArea = useCreateArea()

  const yearOptions = calendarYearOptions()

  const handlePresetChange = (value: string) => {
    const preset = value as DatePreset
    setDatePreset(preset)
    const range = resolvePresetDates(preset, { year: calendarYear })
    if (range) setDateRange(range)
  }

  const handleCalendarYearChange = (value: string) => {
    const year = Number(value)
    if (!Number.isFinite(year)) return
    setCalendarYear(year)
    if (datePreset === 'calendar_year') {
      const range = resolvePresetDates('calendar_year', { year })
      if (range) setDateRange(range)
    }
  }

  const updateStartDate = (value: string) =>
    setDateRange((current) => ({ ...current, startDate: value }))

  const updateEndDate = (value: string) =>
    setDateRange((current) => ({ ...current, endDate: value }))

  useEffect(() => {
    if (!polygon) {
      // oxlint-disable-next-line react/set-state-in-effect
      setAvailability(null)
      // oxlint-disable-next-line react/set-state-in-effect
      setAvailabilityError(null)
      // oxlint-disable-next-line react/set-state-in-effect
      setAvailabilityLoading(false)
      return
    }
    if (!startDate || !endDate || startDate > endDate) {
      // oxlint-disable-next-line react/set-state-in-effect
      setAvailability(null)
      // oxlint-disable-next-line react/set-state-in-effect
      setAvailabilityError(null)
      // oxlint-disable-next-line react/set-state-in-effect
      setAvailabilityLoading(false)
      return
    }

    let cancelled = false
    // oxlint-disable-next-line react/set-state-in-effect
    setAvailabilityLoading(true)
    // oxlint-disable-next-line react/set-state-in-effect
    setAvailabilityError(null)
    const timer = window.setTimeout(async () => {
      try {
        const result = await classifyApi.getImageAvailability({
          polygon: { type: 'Polygon', coordinates: polygon },
          satellite,
          start_date: startDate,
          end_date: endDate,
          max_cloud: 80,
        })
        if (!cancelled) setAvailability(result)
      } catch (err) {
        if (!cancelled) {
          setAvailability(null)
          setAvailabilityError(
            apiErrorMessage(
              err,
              'Não foi possível consultar as imagens do período.'
            )
          )
        }
      } finally {
        if (!cancelled) setAvailabilityLoading(false)
      }
    }, 700)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [polygon, satellite, startDate, endDate])

  useEffect(() => {
    if (!requestedArea) return
    // oxlint-disable-next-line react/set-state-in-effect
    setPolygon(requestedArea.geojson.coordinates)
    // oxlint-disable-next-line react/set-state-in-effect
    setActiveAreaId(requestedArea.id)
    // oxlint-disable-next-line react/set-state-in-effect
    setActiveAreaName(requestedArea.name)
    // oxlint-disable-next-line react/set-state-in-effect
    setMapKey((key) => key + 1)
  }, [requestedArea])

  const updateCoverage = useCallback(async (coordinates: number[][][]) => {
    setCoverage(null)
    try {
      const result = await classifyApi.getCoverage({
        polygon: { type: 'Polygon', coordinates },
      })
      setCoverage(result.coverage)
      if (result.coverage === 'global') {
        setClassifier((current) =>
          current === 'unet_cnn' ? 'ensemble' : current
        )
      }
    } catch {
      // A cobertura é apenas informativa; a classificação continua disponível.
    }
  }, [])

  const handlePolygonDraw = useCallback(
    async (coordinates: number[][][]) => {
      setPolygon(coordinates)
      setActiveAreaId(null)
      setActiveAreaName(null)
      setAreaMessage(null)
      setError(null)
      setSearchParams({}, { replace: true })
      await updateCoverage(coordinates)
    },
    [setSearchParams, updateCoverage]
  )

  const handlePolygonRemove = useCallback(() => {
    setPolygon(null)
    setCoverage(null)
    setActiveAreaId(null)
    setActiveAreaName(null)
    setSearchParams({}, { replace: true })
  }, [setSearchParams])

  const handleLoadArea = useCallback(
    (value: string) => {
      const area = areas.find((item) => String(item.id) === value)
      if (!area) return

      setPolygon(area.geojson.coordinates)
      setActiveAreaId(area.id)
      setActiveAreaName(area.name)
      setAreaMessage(null)
      setError(null)
      setMapKey((key) => key + 1)
      void updateCoverage(area.geojson.coordinates)
    },
    [areas, updateCoverage]
  )

  const handleUnlinkArea = useCallback(() => {
    setActiveAreaId(null)
    setActiveAreaName(null)
    setAreaMessage(null)
    setSearchParams({}, { replace: true })
  }, [setSearchParams])

  const handleSaveArea = async () => {
    if (!polygon) return
    const name = areaNameInput.trim()
    if (!name) {
      setAreaMessage('Informe um nome para salvar a área.')
      return
    }

    setAreaMessage(null)
    try {
      const description = areaDescriptionInput.trim()
      const area = await createArea.mutateAsync({
        name,
        description: description || null,
        polygon: { type: 'Polygon', coordinates: polygon },
      })
      setActiveAreaId(area.id)
      setActiveAreaName(area.name)
      setAreaNameInput('')
      setAreaDescriptionInput('')
      setAreaMessage('Área salva em Minhas áreas.')
      setSearchParams({ area_id: String(area.id) }, { replace: true })
    } catch (err) {
      setAreaMessage(
        apiErrorMessage(err, 'Não foi possível salvar a área.')
      )
    }
  }

  const handleLocationSelect = useCallback(
    (selection: LocationSelection) => {
      setFocus({
        lat: selection.lat,
        lon: selection.lon,
        bbox: selection.bbox ?? null,
        zoom: selection.bbox ? undefined : 14,
        id: Date.now(),
      })
      // Ao buscar um novo local, começa uma área nova.
      handlePolygonRemove()
    },
    [handlePolygonRemove]
  )

  const hasModels =
    modelsStatus?.brazil_rf ||
    modelsStatus?.brazil_svm ||
    modelsStatus?.brazil_unet ||
    modelsStatus?.global_rf ||
    modelsStatus?.global_svm ||
    modelsStatus?.sp_rf ||
    modelsStatus?.sp_svm

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!polygon) {
      setError('Desenhe uma área no mapa')
      return
    }

    if (!startDate || !endDate) {
      setError('Informe a data inicial e a data final.')
      return
    }

    if (startDate > endDate) {
      setError('A data inicial não pode ser posterior à data final.')
      return
    }

    if (endDate > toISODate(new Date())) {
      setError('A data final não pode estar no futuro.')
      return
    }

    const request: ClassifyRequest = {
      polygon: { type: 'Polygon', coordinates: polygon },
      satellite,
      classifier,
      start_date: startDate,
      end_date: endDate,
      max_cloud: 80,
      area_id: activeAreaId,
      name: analysisName.trim() || null,
    }

    try {
      const result = await classifyMutation.mutateAsync(request)
      navigate(`/results?job_id=${result.job_id}`)
    } catch (err) {
      setError(apiErrorMessage(err, 'Erro ao classificar'))
    }
  }

  return (
    <div className="bg-canvas">
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-ink">
            Classificação de Uso do Solo
          </h1>
          <p className="mt-2 text-muted">
            Desenhe uma área no mapa e selecione as configurações para
            classificar
          </p>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Defina a Área de Interesse
                </CardTitle>
              </CardHeader>
              <CardContent>
                <LocationSearch onSelect={handleLocationSelect} />
                <MapView
                  key={mapKey}
                  onDraw={handlePolygonDraw}
                  onRemove={handlePolygonRemove}
                  initialPolygon={polygon}
                  disabled={classifyMutation.isPending}
                  focus={focus}
                />
                {polygon ? (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-green-50 p-3 text-green-700">
                    <span className="flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 flex-shrink-0" />
                      Área definida! Ajuste as configurações ao lado.
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handlePolygonRemove}
                      className="gap-1.5 text-green-800 hover:bg-green-100"
                    >
                      <Trash2 className="h-4 w-4" />
                      Limpar seleção
                    </Button>
                  </div>
                ) : (
                  <div className="mt-4 flex items-start gap-2 rounded-lg bg-yellow-50 p-3 text-yellow-800">
                    <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0" />
                    <span>
                      Use as ferramentas no canto superior esquerdo do mapa para
                      desenhar um polígono, retângulo ou círculo.
                    </span>
                  </div>
                )}
                <p className="mt-2 text-xs text-muted">
                  Durante o desenho, use o botão de remover último vértice para
                  voltar um ponto. As ferramentas de edição e remoção também
                  ficam no mapa.
                </p>
                {coverage && (
                  <div className="mt-3 flex items-center gap-2 text-sm text-blue-700 bg-blue-50 p-3 rounded-lg">
                    <Globe2 className="h-4 w-4" />
                    <span>
                      Cobertura: {coverage === 'brazil'
                        ? 'Brasil (MapBiomas, detalhado)'
                        : 'Global (ESA WorldCover)'}
                    </span>
                  </div>
                )}

                <div className="mt-4 border-t pt-4 space-y-3">
                  <div>
                    <Label>Área salva</Label>
                    <Select
                      value={activeAreaId ? String(activeAreaId) : ''}
                      onValueChange={handleLoadArea}
                      options={areas.map((area) => ({
                        value: String(area.id),
                        label: area.area_ha
                          ? `${area.name} (${area.area_ha.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} ha)`
                          : area.name,
                      }))}
                      placeholder={
                        areas.length > 0
                          ? 'Carregar uma área salva'
                          : 'Nenhuma área salva ainda'
                      }
                      disabled={areas.length === 0}
                      className="mt-2"
                    />
                  </div>

                  {activeAreaName ? (
                    <div className="flex items-center justify-between gap-2 text-sm bg-emerald-50 text-emerald-800 p-3 rounded-lg">
                      <span>
                        Área selecionada: <strong>{activeAreaName}</strong>
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleUnlinkArea}
                      >
                        Desvincular
                      </Button>
                    </div>
                  ) : polygon ? (
                    <div className="space-y-2">
                      <input
                        value={areaNameInput}
                        onChange={(event) => setAreaNameInput(event.target.value)}
                        placeholder="Nome da área (ex.: Fazenda Boa Vista)"
                        className="h-10 w-full rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                      />
                      <textarea
                        value={areaDescriptionInput}
                        onChange={(event) =>
                          setAreaDescriptionInput(event.target.value)
                        }
                        placeholder="Descrição da área (opcional)"
                        rows={2}
                        className="w-full resize-none rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          void handleSaveArea()
                        }}
                        disabled={createArea.isPending}
                        className="w-full gap-1.5"
                      >
                        <Save className="h-4 w-4" />
                        {createArea.isPending ? 'Salvando...' : 'Salvar área'}
                      </Button>
                    </div>
                  ) : null}

                  {areaMessage && (
                    <p className="text-xs text-gray-600">{areaMessage}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Satellite className="h-5 w-5" />
                  Configurações
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <Label htmlFor="satellite">Satélite</Label>
                    <Select
                      value={satellite}
                      onValueChange={(v: string) => {
                        const next = v as 'sentinel2' | 'landsat8'
                        setSatellite(next)
                        if (
                          next !== 'sentinel2' &&
                          classifier === 'unet_cnn'
                        ) {
                          setClassifier('ensemble')
                        }
                      }}
                      options={[
                        { value: 'sentinel2', label: 'Sentinel-2 (10m)' },
                        { value: 'landsat8', label: 'Landsat 8 (30m)' },
                      ] as SelectOption[]}
                      placeholder="Selecione o satélite"
                      className="mt-2"
                    />
                  </div>

                  <div>
                    <Label htmlFor="classifier">Modelo</Label>
                    <Select
                      value={classifier}
                      onValueChange={(v: string) =>
                        setClassifier(v as ClassifierName)
                      }
                      options={CLASSIFIER_OPTIONS.map((opt) => {
                        const unetDisabled =
                          opt.value === 'unet_cnn' &&
                          (!modelsStatus?.brazil_unet ||
                            satellite !== 'sentinel2' ||
                            coverage === 'global')
                        return {
                          value: opt.value,
                          label: unetDisabled
                            ? `${opt.label} (indisponível)`
                            : opt.label,
                          disabled: unetDisabled,
                        }
                      })}
                      placeholder="Selecione o modelo"
                      className="mt-2"
                    />
                    <p className="mt-1 text-xs text-muted">
                      A U-Net exige Sentinel-2 e uma área no Brasil.
                    </p>
                    {!hasModels && (
                      <p className="mt-2 text-sm text-yellow-600">
                        Nenhum modelo treinado encontrado. Treine antes de
                        classificar.
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="date_preset">Período</Label>
                    <Select
                      value={datePreset}
                      onValueChange={handlePresetChange}
                      options={DATE_PRESETS as SelectOption[]}
                      className="mt-2"
                    />

                    {datePreset === 'calendar_year' && (
                      <div className="mt-3">
                        <Label htmlFor="calendar_year">Ano</Label>
                        <Select
                          value={String(calendarYear)}
                          onValueChange={handleCalendarYearChange}
                          options={yearOptions.map((year) => ({
                            value: String(year),
                            label: String(year),
                          }))}
                          className="mt-2"
                        />
                      </div>
                    )}
                  </div>

                  {datePreset === 'custom' ? (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="start_date">Data Inicial</Label>
                        <input
                          id="start_date"
                          type="date"
                          value={startDate}
                          onChange={(e) => updateStartDate(e.target.value)}
                          className="mt-2 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                        />
                      </div>
                      <div>
                        <Label htmlFor="end_date">Data Final</Label>
                        <input
                          id="end_date"
                          type="date"
                          value={endDate}
                          onChange={(e) => updateEndDate(e.target.value)}
                          className="mt-2 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 rounded-lg bg-secondary/60 p-3 text-sm text-ink">
                      <CalendarDays className="h-4 w-4 flex-shrink-0 text-primary" />
                      <span>
                        <strong>{formatPeriodDate(startDate)}</strong> a{' '}
                        <strong>{formatPeriodDate(endDate)}</strong>
                      </span>
                    </div>
                  )}

                  {startDate > endDate && (
                    <p className="text-xs text-red-600">
                      A data inicial não pode ser posterior à data final.
                    </p>
                  )}

                  <p className="text-xs text-muted">
                    As datas definem o período do mosaico mediano. Não é uma
                    imagem de um único dia.
                  </p>

                  {polygon &&
                    (availabilityLoading ||
                      availabilityError ||
                      availability) && (
                      <div
                        className={`flex items-start gap-2 rounded-lg p-3 text-sm ${
                          availabilityError
                            ? 'bg-red-50 text-red-700'
                            : availability && availability.num_images === 0
                              ? 'bg-red-50 text-red-700'
                              : availability && availability.num_images < 5
                                ? 'bg-yellow-50 text-yellow-800'
                                : 'bg-blue-50 text-blue-700'
                        }`}
                      >
                        {availabilityLoading ? (
                          <>
                            <Loader2 className="mt-0.5 h-4 w-4 flex-shrink-0 animate-spin" />
                            <span>Consultando imagens do período...</span>
                          </>
                        ) : availabilityError ? (
                          <>
                            <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
                            <span>{availabilityError}</span>
                          </>
                        ) : availability &&
                          availability.num_images === 0 ? (
                          <>
                            <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
                            <span>
                              Nenhuma imagem encontrada com os filtros atuais.
                              Ajuste o período ou o satélite.
                            </span>
                          </>
                        ) : availability && availability.num_images < 5 ? (
                          <>
                            <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" />
                            <span>
                              {availability.num_images === 1
                                ? 'Apenas 1 imagem encontrada.'
                                : `Poucas imagens (${availability.num_images}).`}{' '}
                              O mosaico pode ficar ruidoso; considere ampliar o
                              período.
                            </span>
                          </>
                        ) : availability ? (
                          <>
                            <ImageIcon className="mt-0.5 h-4 w-4 flex-shrink-0" />
                            <span>
                              {availability.num_images}{' '}
                              {availability.num_images === 1
                                ? 'imagem encontrada'
                                : 'imagens encontradas'}{' '}
                              no período.
                            </span>
                          </>
                        ) : null}
                      </div>
                    )}

                  <div className="border-t pt-6">
                    <Label htmlFor="analysis_name">Nome da análise (opcional)</Label>
                    <input
                      id="analysis_name"
                      type="text"
                      value={analysisName}
                      onChange={(event) => setAnalysisName(event.target.value)}
                      placeholder="Ex.: Safra 2023 — Fazenda Boa Vista"
                      className="mt-2 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    size="lg"
                    disabled={!polygon || classifyMutation.isPending}
                  >
                    {classifyMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Enviando...
                      </>
                    ) : (
                      'Classificar'
                    )}
                  </Button>
                  <p className="mt-2 text-center text-xs text-gray-500">
                    A classificação roda em segundo plano; você pode acompanhar
                    pelo histórico ou sair desta página.
                  </p>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}