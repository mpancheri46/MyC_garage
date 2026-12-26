import { getCategoryIcon } from './icons/categoryIcons'
import { getProductPhoto } from './data/productPhoto'
import { ProductDialog } from './components/ProductDialog'
import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, ArrowUpRight, Check, ChevronLeft, ChevronRight, CircleHelp, MapPin, Menu, MessageCircle, Minus, Plus, Search, ShoppingBag, Sparkles, SprayCan, Trash2, X } from 'lucide-react'
import { getProducts } from './services/products'
import { createConsultationMessage, createWhatsAppUrl, getNextWhatsAppNumber } from './utils/whatsapp'
import { refreshConsultationProducts } from './utils/consultation'
import { getLocalProductImage } from './data/productImages'
import type { ConsultationItem, Product } from './types/product'
import { displayCategory, displayLabel, formatPrice } from './utils/format'

const adviceMessage = 'Hola, quería hacer una consulta sobre los productos de MyC Garage.'
const adviceLink = {
  href: createWhatsAppUrl(adviceMessage),
  onClick: (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.currentTarget.href = createWhatsAppUrl(adviceMessage, getNextWhatsAppNumber())
  },
  target: '_blank',
  rel: 'noreferrer',
}

const STORAGE_KEY = 'myc-garage-consultation'
const heroSlides = [
  '/images/toxic-shine-hero-01.png',
  '/images/toxic-shine-hero-02.png',
  '/images/toxic-shine-hero-03.png',
]

function loadConsultation(): ConsultationItem[] {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') as ConsultationItem[] } catch { return [] }
}

function ProductVisual({ product }: { product: Product }) {
  const { original, cutout } = getProductPhoto(product)
  const [failedCutout, setFailedCutout] = useState('')
  const usingCutout = Boolean(cutout && cutout !== failedCutout)
  return <div className={`product-visual${usingCutout ? ' product-visual-cutout' : ''}`}>
    {original ? <img src={usingCutout ? cutout : original} alt={product.name} loading="lazy" onError={() => { if (usingCutout) setFailedCutout(cutout) }} /> : <div className="visual-placeholder" aria-label="Imagen próximamente">
      <span className="visual-orbit orbit-one" /><span className="visual-orbit orbit-two" />
      <span className="bottle"><span className="bottle-cap" /><span className="bottle-neck" /><span className="bottle-body"><span>MyC</span><i /></span></span>
      <span className="placeholder-caption">CUIDADO AUTOMOTOR</span>
    </div>}
  </div>
}

function ProductCard({ product, onSelect, onAdd, added }: { product: Product; onSelect: () => void; onAdd: () => void; added: boolean }) {
  const [confirmAdd, setConfirmAdd] = useState(false)
  return <article className="product-card">
    <ProductVisual product={product} />
    {product.featured && <span className="image-badge"><Sparkles size={12} /> Favorito</span>}
    <div className="product-copy">
      <h3><button type="button" className="product-name" aria-label={`Ver ${product.name}`} onClick={onSelect}>{displayLabel(product.name)}</button></h3>
      <p className="product-presentation">{product.presentation}</p>
      <div className="product-bottom">
        <strong>{Number.isFinite(product.price) && product.price >= 0 ? formatPrice(product.price) : 'Precio no disponible'}</strong>
        <button type="button" className={`add-button${added ? ' is-added' : ''}`} aria-label={`Agregar ${product.name} a la consulta`} disabled={!Number.isFinite(product.price) || product.price < 0} onClick={() => { onAdd(); setConfirmAdd(true) }}>
          {added ? <Check size={20} /> : <Plus size={22} />}
        </button>
        <span className="sr-only" role="status">{confirmAdd && added ? `${product.name} agregado a la consulta` : ''}</span>
      </div>
    </div>
  </article>
}

function ConsultationDrawer({ items, onClose, onChange, onClear }: { items: ConsultationItem[]; onClose: () => void; onChange: (id: string, delta: number) => void; onClear: () => void }) {
  useEffect(() => { const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }; window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey) }, [onClose])
  const message = createConsultationMessage(items)
  const whatsappUrl = createWhatsAppUrl(message)
  return <div className="overlay drawer-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><aside className="consultation-drawer" role="dialog" aria-modal="true" aria-label="Tu consulta">
    <div className="drawer-header"><div><span className="eyebrow">MYC GARAGE</span><h2>Tu consulta <span>{items.reduce((sum, item) => sum + item.quantity, 0)}</span></h2></div><button className="icon-button" onClick={onClose} aria-label="Cerrar consulta"><X size={20} /></button></div>
    {items.length === 0 ? <div className="consultation-empty"><span className="empty-icon"><ShoppingBag size={23} /></span><h3>Tu consulta está vacía</h3><p>Sumá los productos que te interesan y escribinos por WhatsApp.</p><button className="text-button" onClick={onClose}>Explorar catálogo <ArrowRight size={15} /></button></div> : <>
      <div className="consultation-list">{items.map(({ product, quantity }) => <div className="consultation-row" key={product.id}><ProductVisual product={product} /><div className="consultation-info"><span>{product.category}</span><strong>{product.name}</strong><small>{product.presentation}</small><b>{formatPrice(product.price)}</b><div className="quantity-control"><button onClick={() => onChange(product.id, -1)} aria-label={`Disminuir ${product.name}`}><Minus size={13} /></button><span>{quantity}</span><button onClick={() => onChange(product.id, 1)} aria-label={`Aumentar ${product.name}`}><Plus size={13} /></button></div></div><button className="remove-button" onClick={() => onChange(product.id, -quantity)} aria-label={`Eliminar ${product.name}`}><Trash2 size={16} /></button></div>)}</div>
      <div className="drawer-footer"><div className="consultation-total"><span>Total de la consulta</span><strong>{formatPrice(items.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0))}</strong></div><button className="clear-button" onClick={onClear}>Vaciar consulta</button><a className="whatsapp-button" href={whatsappUrl} onClick={(event) => { event.currentTarget.href = createWhatsAppUrl(message, getNextWhatsAppNumber()) }} target="_blank" rel="noreferrer">Consultar por WhatsApp <ArrowUpRight size={17} /></a><p>La consulta no implica una compra.</p></div>
    </>}
  </aside></div>
}

export default function App() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('Todos')
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [consultation, setConsultation] = useState<ConsultationItem[]>(loadConsultation)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeHeroSlide, setActiveHeroSlide] = useState(0)

  const loadProducts = async (initialLoad = true) => {
    if (initialLoad) {
      setLoading(true)
      setError('')
    }
    try {
      const currentProducts = await getProducts()
      const catalogProducts = currentProducts.filter((product) => {
        const isAromatizante = product.category.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es') === 'aromatizantes'
        const hasImage = Boolean(product.image || getLocalProductImage(product.category, product.name))
        return !isAromatizante || hasImage
      })
      setProducts(catalogProducts)
      setConsultation((current) => refreshConsultationProducts(current, catalogProducts))
      setError('')
    } catch (cause) {
      if (initialLoad) setError(cause instanceof Error ? cause.message : 'No pudimos cargar el catálogo. Intentá de nuevo.')
    } finally {
      if (initialLoad) setLoading(false)
    }
  }
  useEffect(() => {
    void loadProducts()
    let lastBackgroundRefresh = Date.now()
    const refreshInBackground = () => {
      const now = Date.now()
      if (document.visibilityState !== 'visible' || now - lastBackgroundRefresh < 30_000) return
      lastBackgroundRefresh = now
      void loadProducts(false)
    }
    const intervalId = window.setInterval(refreshInBackground, 120_000)
    document.addEventListener('visibilitychange', refreshInBackground)
    window.addEventListener('focus', refreshInBackground)
    return () => {
      window.clearInterval(intervalId)
      document.removeEventListener('visibilitychange', refreshInBackground)
      window.removeEventListener('focus', refreshInBackground)
    }
  }, [])
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const intervalId = window.setInterval(() => {
      setActiveHeroSlide((current) => (current + 1) % heroSlides.length)
    }, 7000)
    return () => window.clearInterval(intervalId)
  }, [])
  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(consultation)) }, [consultation])

  const categories = useMemo(() => ['Todos', ...Array.from(new Set(products.map((product) => product.category)))], [products])
  const normalizedQuery = query.trim().toLocaleLowerCase('es')
  const filtered = useMemo(() => products.filter((product) => (activeCategory === 'Todos' || product.category === activeCategory) && (!normalizedQuery || [product.name, product.category, product.presentation].some((field) => field.toLocaleLowerCase('es').includes(normalizedQuery)))), [products, activeCategory, normalizedQuery])
  const featured = products.filter((product) => product.featured)
  const selectedIds = new Set(consultation.map((item) => item.product.id))
  const itemCount = consultation.reduce((sum, item) => sum + item.quantity, 0)

  const addProduct = (product: Product, quantity = 1) => {
    if (!Number.isFinite(product.price) || product.price < 0) return
    setConsultation((current) => {
      const found = current.some((item) => item.product.id === product.id)
      return found
        ? current.map((item) => item.product.id === product.id ? { ...item, quantity: item.quantity + quantity } : item)
        : [...current, { product, quantity }]
    })
  }
  const changeQuantity = (id: string, delta: number) => setConsultation((current) => current.map((item) => item.product.id === id ? { ...item, quantity: item.quantity + delta } : item).filter((item) => item.quantity > 0))
  const goToCatalog = () => { document.getElementById('productos')?.scrollIntoView({ behavior: 'smooth' }); setMobileMenuOpen(false) }

  return <div className="site-shell">
    <div className="top-note"><span>Productos para cuidar cada detalle.</span><span className="top-note-dot" /><span>Atención directa por WhatsApp</span><ArrowUpRight size={12} /></div>
    <header className="site-header"><a className="brand header-brand" href="#inicio" aria-label="MyC Garage, inicio"><img className="header-logo" src="/images/myc-garage-logo.png" alt="MyC Garage" width="1600" height="592" /></a>
      <nav className={`main-nav${mobileMenuOpen ? ' nav-open' : ''}`}><a href="#productos" onClick={() => setMobileMenuOpen(false)}>Productos</a><a href="#categorias" onClick={() => setMobileMenuOpen(false)}>Categorías</a><a href="#nosotros" onClick={() => setMobileMenuOpen(false)}>Nosotros</a></nav>
      <div className="header-actions"><button className="consultation-trigger" onClick={() => setDrawerOpen(true)}><ShoppingBag size={17} aria-hidden="true" /><span>Mi consulta</span><b>{itemCount}</b></button><button className="mobile-menu-button" onClick={() => setMobileMenuOpen((open) => !open)} aria-label="Abrir menú">{mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}</button></div>
    </header>

    <main id="inicio"><section className="hero"><div className="hero-text"><h1>TODO PARA EL<br /><em>CUIDADO DE TU AUTO.</em></h1><p>Encontrá productos <strong className="hero-line-name">Toxic Shine</strong> para limpieza, brillo, protección y detailing.</p><button className="hero-button" onClick={goToCatalog}>Explorar productos <ArrowRight size={16} /></button>
        <div className="hero-benefits" aria-label="Información de MyC Garage">
          <details
            className="hero-pickup"
            onPointerLeave={(event) => delete event.currentTarget.dataset.hoverDismissed}
            onKeyDown={(event) => {
              if (event.key !== 'Escape') return
              const pickup = event.currentTarget
              pickup.open = false
              pickup.dataset.hoverDismissed = 'true'
              pickup.querySelector('summary')?.focus()
            }}
          >
            <summary className="hero-benefit hero-pickup-trigger" onClick={(event) => {
              const pickup = event.currentTarget.closest('details')
              if (pickup?.open) pickup.dataset.hoverDismissed = 'true'
            }}><MapPin size={18} aria-hidden="true" /><span><strong>RETIRO EN MUNRO Y GENERAL RODRÍGUEZ</strong><small>Ver zonas de retiro</small></span></summary>
            <div className="hero-pickup-map">
              <svg className="pickup-map-canvas" viewBox="0 0 512 256" role="img" aria-label="Mapa del Gran Buenos Aires. General Rodríguez al oeste y Munro al noreste.">
                <g className="pickup-map-tiles">
                  <image href="https://tile.openstreetmap.org/10/344/616.png" x="0" y="-128" width="256" height="256" />
                  <image href="https://tile.openstreetmap.org/10/345/616.png" x="256" y="-128" width="256" height="256" />
                  <image href="https://tile.openstreetmap.org/10/344/617.png" x="0" y="128" width="256" height="256" />
                  <image href="https://tile.openstreetmap.org/10/345/617.png" x="256" y="128" width="256" height="256" />
                </g>
                <g className="pickup-map-marker" transform="translate(80 138)">
                  <circle r="8" /><text x="0" y="29" dx="43">General Rodríguez</text>
                </g>
                <g className="pickup-map-marker" transform="translate(394 68)">
                  <circle r="8" /><text x="0" y="-16">Munro</text>
                </g>
              </svg>
              <small>Zonas de retiro. Consultanos por la dirección exacta.</small>
              <a className="pickup-map-credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a>
            </div>
          </details>
          <a className="hero-benefit hero-advice-link" {...adviceLink}><MessageCircle size={18} aria-hidden="true" /><span><strong>ASESORAMIENTO PARA TU AUTO</strong><small>Hablemos por WhatsApp</small></span><ArrowUpRight size={15} aria-hidden="true" /></a>
        </div>
      </div>
      <div className="hero-visual" aria-hidden="true">{heroSlides.map((src, index) => <img key={src} className={index === activeHeroSlide ? 'is-active' : ''} src={src} alt="" loading={index === 0 ? 'eager' : 'lazy'} fetchPriority={index === 0 ? 'high' : 'low'} />)}</div>
    </section>

    {!loading && !error && featured.length > 0 && <section className="featured-section content-section"><div className="section-heading"><div><span className="eyebrow">UNA BUENA ELECCIÓN</span><h2>Los que más brillan<span>.</span></h2></div><button className="section-link" onClick={goToCatalog}>Ver catálogo completo <ArrowRight size={15} /></button></div><div className="featured-grid">{featured.slice(0, 3).map((product, index) => <button className={`featured-tile featured-tile-${index + 1}`} key={product.id} onClick={() => setSelectedProduct(product)}><ProductVisual product={product} /><div className="featured-tile-meta"><span>{product.category}</span><b>{product.name}</b></div><span className="featured-arrow"><ArrowUpRight size={18} /></span></button>)}</div></section>}

    <section className="catalog-section" id="productos" aria-labelledby="catalog-title">
      <div className="catalog-workbench content-section">
        <div className="catalog-toolbar">
          <h2 id="catalog-title">Productos</h2>
          <div className="catalog-search">
            <label className="search-box"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar producto..." aria-label="Buscar productos" />{query && <button onClick={() => setQuery('')} aria-label="Limpiar búsqueda"><X size={14} /></button>}</label>
            <span className="catalog-count" role="status">{loading ? 'Cargando…' : `${filtered.length} ${filtered.length === 1 ? 'producto' : 'productos'}`}</span>
          </div>
        </div>
        <section className="catalog-categories" id="categorias" aria-labelledby="category-title">
          <h3 className="sr-only" id="category-title">Por categoría</h3>
          <div className="category-row">
            {categories.map((category) => {
              const CategoryIcon = getCategoryIcon(category)
              return <button type="button" key={category} aria-pressed={activeCategory === category} className={`category-chip${activeCategory === category ? ' category-chip-active' : ''}`} onClick={() => { setActiveCategory(category); if (window.matchMedia('(max-width: 599px)').matches) document.getElementById('resultados')?.scrollIntoView({ behavior: 'smooth' }) }}>
                <CategoryIcon className="category-icon" size={18} aria-hidden="true" />
                <span className="category-name">{displayCategory(category)}</span>
              </button>
            })}
          </div>
        </section>
      </div>
      <div className="catalog-results content-section" id="resultados">
      {loading ? <div className="catalog-message"><span className="loader" /><p>Preparando el catálogo...</p></div> : error ? <div className="catalog-message error-message"><span className="error-icon"><CircleHelp size={20} /></span><h3>No pudimos cargar los productos</h3><p>{error}</p><button className="outline-button" onClick={() => void loadProducts()}>Intentar de nuevo <ChevronRight size={15} /></button></div> : filtered.length === 0 ? <div className="catalog-message"><span className="error-icon"><Search size={19} /></span><h3>No encontramos productos</h3><p>Probá con otra búsqueda o categoría.</p><button className="text-button" onClick={() => { setQuery(''); setActiveCategory('Todos') }}>Limpiar filtros</button></div> : <div className="product-grid">{filtered.map((product) => <ProductCard key={product.id} product={product} onSelect={() => setSelectedProduct(product)} onAdd={() => addProduct(product)} added={selectedIds.has(product.id)} />)}</div>}
      </div>
    </section>

    <section className="contact-strip" id="nosotros"><span className="contact-mark"><SprayCan size={23} /></span><div><span className="eyebrow">MYC GARAGE · CAR CARE</span><h2>Tu próximo detalle empieza acá.</h2></div><p>¿Tenés dudas? Armá tu consulta y te ayudamos a elegir.</p><a className="contact-whatsapp-link" {...adviceLink}>Hablemos <ArrowRight size={16} /></a></section>
    </main>

    <footer className="site-footer"><a className="brand footer-brand" href="#inicio"><span className="brand-name">MyC <b>GARAGE</b></span></a><span className="footer-tagline">Cuidado que se nota.</span><span className="footer-copy">© {new Date().getFullYear()} MyC Garage</span><a className="back-top" href="#inicio">Volver arriba <ChevronLeft size={14} className="back-top-icon" /></a></footer>

    {selectedProduct && <ProductDialog key={selectedProduct.id} product={selectedProduct} onClose={() => setSelectedProduct(null)} onAdd={(quantity) => addProduct(selectedProduct, quantity)} />}
    {drawerOpen && <ConsultationDrawer items={consultation} onClose={() => setDrawerOpen(false)} onChange={changeQuantity} onClear={() => setConsultation([])} />}
  </div>
}
