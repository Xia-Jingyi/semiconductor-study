export const flowCatalog = [
  { id: 'beol-damascene', title: 'BEOL 双大马士革 M1 互连' },
  { id: 'feol-junction', title: 'FEOL 浅结与接触' },
] as const

export const flowHref = (id: string) => '#/studio?mode=flow&flow=' + id
