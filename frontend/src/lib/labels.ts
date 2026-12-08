const SATELLITE_LABELS: Record<string, string> = {
  sentinel2: 'Sentinel-2',
  landsat8: 'Landsat 8',
}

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

export function satelliteLabel(value: string | null | undefined): string {
  if (!value) return '—'
  return SATELLITE_LABELS[value.toLowerCase()] ?? value
}

export function classifierLabel(value: string | null | undefined): string {
  if (!value) return '—'
  return CLASSIFIER_LABELS[value] ?? value.replace(/_/g, ' ')
}
