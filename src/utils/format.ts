export const formatPrice = (price: number) => `$ ${new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(price)}`

// Keep mixed-case labels from the sheet and soften labels entered in all caps.
export function displayLabel(value: string) {
  if (value !== value.toLocaleUpperCase('es')) return value
  return value.toLocaleLowerCase('es').replace(/(^|\s)(\p{L}[\p{L}\d]*)/gu, (_, space: string, word: string) =>
    space + (word.length <= 3 && /\d/.test(word) ? word.toUpperCase() : word.charAt(0).toLocaleUpperCase('es') + word.slice(1)))
}

export function displayCategory(value: string) {
  return value === value.toLocaleUpperCase('es')
    ? value.charAt(0) + value.slice(1).toLocaleLowerCase('es')
    : value
}
