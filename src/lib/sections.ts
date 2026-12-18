export const SECTIONS = [
  { id: 'resumen', label: 'Resumen' },
  { id: 'marte', label: 'Marte' },
  { id: 'asteroides', label: 'Asteroides' },
] as const

export type SectionId = (typeof SECTIONS)[number]['id']
