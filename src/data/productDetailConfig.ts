const categoryAccents: Record<string, string> = {
  ceras: '#6b4228',
  'lava autos': '#244c66',
  limpiadores: '#315644',
  exteriores: '#394962',
  tratamientos: '#4d3f69',
  vidrios: '#265560',
  carroceria: '#633844',
  ruedas: '#3e4753',
  plasticos: '#49522f',
  'acondicionador de interior': '#654b32',
  tapizados: '#59435b',
  herramientas: '#465056',
  galones: '#344e74',
  perfumes: '#58395f',
}

export const catalogBrand = 'Toxic Shine'
const defaultAccent = '#503945'

export function getDetailAccent(category: string, override?: string) {
  if (override && /^#[0-9a-f]{6}$/i.test(override)) return override
  const key = category.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase()
  return categoryAccents[key] ?? defaultAccent
}
