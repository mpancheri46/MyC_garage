import { Brush, Car, createLucideIcon, LayoutGrid, Package, ShieldCheck } from 'lucide-react'

function lineIcon(name: string, ...paths: string[]) {
  return createLucideIcon(name, paths.map((d) => ['path', { d, key: d }]))
}

const Wax = lineIcon('CategoryWax',
  'M3 17h18l-2 4H5z',
  'M10 3a4 4 0 0 0 4 4 4 4 0 0 0-4 4 4 4 0 0 0-4-4 4 4 0 0 0 4-4Z',
  'M18 10v4m-2-2h4')
const CarWash = lineIcon('CategoryCarWash',
  'M4 15l2-4h12l2 4v5H4zM4 20v1m16-1v1M4 15h16m-13 2h1m8 0h1',
  'M8 3c-1 1.4-2 2.3-2 3.2a2 2 0 0 0 4 0C10 5.3 9 4.4 8 3Zm8 1c-.8.9-1.5 1.7-1.5 2.5a1.5 1.5 0 0 0 3 0C17.5 5.7 16.8 4.9 16 4Z')
const TriggerSpray = lineIcon('CategoryTriggerSpray',
  'M8 6V3h7l2 1v2H8Zm3 0v4l-3 4v7h9v-7l-3-4V6m1 1 2 3M8 16h9',
  'm20 3 1-1m-1 4h2m-2 3 1 1')
const Windshield = lineIcon('CategoryWindshield',
  'M5 6h14l3 12H2zM8 10l-2 4m7-5-3 5')
const DoorPanel = lineIcon('CategoryDoorPanel',
  'M3 11 10 4h8l3 7v9H3zM3 11h18m-8-7v7m2 3h3')
const Tire = lineIcon('CategoryTire',
  'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18Z',
  'M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 5V7m0 5 4 3m-4-3-4 3')
const Bumper = lineIcon('CategoryBumper',
  'M3 6v3l3 1h12l3-1V6l1 2v7l-3 3H5l-3-3V8zM7 13h10l-1 2H8zM5 13h.1m13.9 0h.1')
const Interior = lineIcon('CategoryInterior',
  'M5 4h4l2 10h5a3 3 0 0 1 3 3v2H6L4 7a3 3 0 0 1 1-3Zm3 15v2m9-2v2',
  'M17 3a3 3 0 0 0 3 3 3 3 0 0 0-3 3 3 3 0 0 0-3-3 3 3 0 0 0 3-3Z')
const Upholstery = lineIcon('CategoryUpholstery',
  'M6 4h12l1 10 2 3v3H3v-3l2-3zM5 14h14M9 7l-.5 4m3.5-4v4m3-4 .5 4M7 17h10')
const Jug = lineIcon('CategoryJug',
  'M5 8V4h5v2h6l4 5v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V10zM6 8h4m2 1h3l2 3h-5z')
const Perfume = lineIcon('CategoryPerfume',
  'M7 11h10l2 3v6a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-6zM9 11V7h6v4m-5 5h4',
  'M10 4c0-1 1-1 1-2m3 2c0-1 1-1 1-2m3 3c0-1 1-1 1-2')

const categoryIcons = new Map([
  ['todos', LayoutGrid],
  ['ceras', Wax],
  ['lava autos', CarWash],
  ['limpiadores', TriggerSpray],
  ['exteriores', Car],
  ['tratamientos', ShieldCheck],
  ['vidrios', Windshield],
  ['carroceria', DoorPanel],
  ['ruedas', Tire],
  ['plasticos', Bumper],
  ['acondicionador de interior', Interior],
  ['tapizados', Upholstery],
  ['herramientas', Brush],
  ['galones', Jug],
  ['perfumes', Perfume],
])

export function getCategoryIcon(category: string) {
  const name = category.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLocaleLowerCase('es')
  return categoryIcons.get(name) ?? Package
}
