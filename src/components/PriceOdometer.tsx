import { Fragment } from 'react'
import { formatPrice } from '../utils/format'

const reel = Array.from({ length: 10 }, (_, index) => index)

export function PriceOdometer({ total, places }: { total: number | null; places: number }) {
  const label = total === null ? 'Precio no disponible' : formatPrice(total)
  const digits = total === null ? [] : label.replace(/[^0-9]/g, '').split('').reverse()

  return <strong className="detail-total" role="status" aria-atomic="true" aria-label={label}>
    <span aria-hidden="true" className="price-odometer">
      {total === null ? label : <>
        <span className="price-currency">$</span>
        {Array.from({ length: Math.max(places, digits.length) }, (_, index) => {
          const place = Math.max(places, digits.length) - 1 - index
          const digit = digits[place]
          const visible = digit !== undefined
          return <Fragment key={place}>
            <span className="price-digit" data-visible={visible}>
              <span className="price-reel" style={{ transform: `translateY(-${Number(digit ?? 0) * 10}%)` }}>
                {reel.map((number) => <span key={number}>{number}</span>)}
              </span>
            </span>
            {place > 0 && place % 3 === 0 && <span className="price-separator" data-visible={visible}>.</span>}
          </Fragment>
        })}
      </>}
    </span>
  </strong>
}
