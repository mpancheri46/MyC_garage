import { PriceOdometer } from './PriceOdometer'
import { useEffect, useRef, useState } from 'react'
import { Check, ImageOff, Minus, Plus, X } from 'lucide-react'
import { catalogBrand } from '../data/productDetailConfig'
import { getProductPhoto } from '../data/productPhoto'
import type { Product } from '../types/product'
import { displayCategory, displayLabel, formatPrice } from '../utils/format'

export function ProductDialog({ product, onClose, onAdd }: {
  product: Product
  onClose: () => void
  onAdd: (quantity: number) => void
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [{ quantity, pricePlaces }, setSelection] = useState(() => ({ quantity: 1, pricePlaces: formatPrice(product.price).replace(/[^0-9]/g, '').length }))
  const [addedQuantity, setAddedQuantity] = useState(0)
  const [imageFailed, setImageFailed] = useState(false)
  const [cutoutFailed, setCutoutFailed] = useState(false)
  const { original, cutout } = getProductPhoto(product)
  const image = cutout && !cutoutFailed ? cutout : original
  const hasPrice = Number.isFinite(product.price) && product.price >= 0
  const presentation = product.presentation.split(/\s*\+\s*/).filter(Boolean)
  const pills = presentation.map((part) => {
    if (/^pico$/i.test(part)) return 'Incluye pico'
    if (/^gatillos?$/i.test(part)) return `Incluye ${part.toLowerCase()}`
    return part.replace(/(\d)\s*(ml|l|g|kg)\b/gi, (_, digit: string, unit: string) => `${digit} ${unit.toLowerCase()}`)
  })
  if (product.includesNozzle && !pills.includes('Incluye pico')) pills.push('Incluye pico')

  function changeQuantity(delta: 1 | -1) {
    setSelection((current) => {
      const next = Math.max(1, current.quantity + delta)
      const places = formatPrice(product.price * next).replace(/[^0-9]/g, '').length
      return { quantity: next, pricePlaces: Math.max(current.pricePlaces, places) }
    })
    setAddedQuantity(0)
  }

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialog.showModal()
    return () => {
      dialog.close()
      document.body.style.overflow = previousOverflow
    }
  }, [])

  return <dialog
    ref={dialogRef}
    className="detail-dialog"
    aria-labelledby="detail-title"
    onCancel={(event) => { event.preventDefault(); onClose() }}
    onClick={(event) => { if (event.target === event.currentTarget) onClose() }}
  >
    <div className="detail-layout">
      <div className="detail-photo">
        {image && !imageFailed
          ? <img src={image} alt={product.name} onError={() => { if (cutout && !cutoutFailed) setCutoutFailed(true); else setImageFailed(true) }} />
          : <div className="detail-no-image"><ImageOff size={27} aria-hidden="true" /> Imagen no disponible</div>}
      </div>
      <button type="button" className="icon-button detail-close" onClick={onClose} aria-label="Cerrar detalle" autoFocus><X size={24} /></button>
      <div className="detail-info">
        <div className="detail-copy" tabIndex={0} aria-label="Información del producto">
          <div className="detail-meta">{displayCategory(product.category)} · {product.brand || catalogBrand}</div>
          <h2 id="detail-title">{displayLabel(product.name)}</h2>
          {product.description && <p>{product.description}</p>}
          {product.usage && <section><h3>Cómo se usa</h3><p>{product.usage}</p></section>}
          {pills.length > 0 && <ul className="detail-pills" aria-label="Presentación">{pills.map((pill, index) => <li key={index}>{pill}</li>)}</ul>}
        </div>
        <footer className="detail-footer">
          <PriceOdometer total={hasPrice ? product.price * quantity : null} places={pricePlaces} />
          <div className="detail-order">
            <div className="detail-quantity" role="group" aria-label="Cantidad">
              <button type="button" aria-label="Disminuir cantidad" disabled={!hasPrice || quantity === 1} onClick={() => changeQuantity(-1)}><Minus size={17} /></button>
              <output aria-label="Cantidad seleccionada">{quantity}</output>
              <button type="button" aria-label="Aumentar cantidad" disabled={!hasPrice} onClick={() => changeQuantity(1)}><Plus size={17} /></button>
            </div>
            <button type="button" className="primary-button detail-add" disabled={!hasPrice} onClick={() => {
            onAdd(quantity)
            setAddedQuantity((current) => current + quantity)
            }}>
              {addedQuantity ? <Check size={19} aria-hidden="true" /> : <Plus size={19} aria-hidden="true" />}
              {addedQuantity ? 'Agregado a la consulta' : 'Agregar a consulta'}
            </button>
          </div>
          <div className="detail-status" role="status">{addedQuantity > 0 && `${addedQuantity} ${addedQuantity === 1 ? 'unidad agregada' : 'unidades agregadas'} a la consulta`}</div>
        </footer>
      </div>
    </div>
  </dialog>
}
