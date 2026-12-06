export type DatePreset =
  | 'last_12_months'
  | 'last_6_months'
  | 'last_month'
  | 'calendar_year'
  | 'custom'

export const DATE_PRESETS: { value: DatePreset; label: string }[] = [
  { value: 'last_12_months', label: 'Últimos 12 meses' },
  { value: 'last_6_months', label: 'Últimos 6 meses' },
  { value: 'last_month', label: 'Último mês' },
  { value: 'calendar_year', label: 'Ano civil' },
  { value: 'custom', label: 'Personalizado' },
]

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

/** Data local no formato aceito pela API (YYYY-MM-DD). */
export function toISODate(value: Date): string {
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`
}

function addMonths(date: Date, months: number): Date {
  const result = new Date(date)
  const day = result.getDate()
  result.setMonth(result.getMonth() + months)
  // Em meses mais curtos, o dia "transborda" (ex.: 31/03 - 1 mês). Volta para
  // o último dia do mês anterior em vez de cair no mês seguinte.
  if (result.getDate() !== day) {
    result.setDate(0)
  }
  return result
}

/**
 * Resolve um preset em datas exatas. "Personalizado" retorna ``null`` porque
 * as datas são controladas pelo usuário.
 */
export function resolvePresetDates(
  preset: DatePreset,
  options?: { year?: number; today?: Date }
): { startDate: string; endDate: string } | null {
  const today = options?.today ?? new Date()
  const endDate = toISODate(today)

  switch (preset) {
    case 'last_12_months':
      return { startDate: toISODate(addMonths(today, -12)), endDate }
    case 'last_6_months':
      return { startDate: toISODate(addMonths(today, -6)), endDate }
    case 'last_month':
      return { startDate: toISODate(addMonths(today, -1)), endDate }
    case 'calendar_year': {
      const year = options?.year ?? today.getFullYear()
      const isCurrentYear = year === today.getFullYear()
      return {
        startDate: toISODate(new Date(year, 0, 1)),
        endDate: isCurrentYear ? endDate : toISODate(new Date(year, 11, 31)),
      }
    }
    default:
      return null
  }
}

/** Anos civis oferecidos no seletor, do mais recente para o mais antigo. */
export function calendarYearOptions(today = new Date()): number[] {
  const current = today.getFullYear()
  return Array.from({ length: 12 }, (_, index) => current - index)
}

/** Formata uma data ISO (YYYY-MM-DD) como DD/MM/AAAA sem converter fuso. */
export function formatPeriodDate(value: string | null | undefined): string {
  if (!value) return '—'
  const [year, month, day] = value.split('-')
  if (!year || !month || !day) return value
  return `${day}/${month}/${year}`
}
