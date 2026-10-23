export const STAGES = [
  { value: 'idea', label: 'Solo una idea' },
  { value: 'prototipo', label: 'Prototipo o MVP' },
  { value: 'primeros_clientes', label: 'Primeros clientes' },
  { value: 'operando', label: 'Ya operando' },
] as const

export type Stage = (typeof STAGES)[number]['value']
