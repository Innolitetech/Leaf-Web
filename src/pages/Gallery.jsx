import { useState } from 'react'
import Lightbox from '../components/Lightbox.jsx'
import { usePageMotion } from '../motion/reveal.jsx'
import { Eyebrow, useSeo } from '../components/ui.jsx'
import { brand, galleryFilters, galleryItems } from '../data/site.js'

export default function Gallery() {
  useSeo({
    title: 'Gallery',
    description: 'A visual journal of hair, makeup, bridal, groom, skin & spa and training moments at Leaf Professional Salon & Spa.',
    path: '/gallery',
  })
  const [filter, setFilter] = useState('All')
  const [open, setOpen] = useState(null)
  const page = usePageMotion([filter])
  const shown = filter === 'All' ? galleryItems : galleryItems.filter((g) => g.category === filter)

  return (
    <div ref={page} className="page page--gallery section--forest">
      <section className="page-hero page-hero--forest page-hero--compact">
        <div className="container split-head">
          <div>
            <Eyebrow light>Visual journal</Eyebrow>
            <h1 className="display display--xl display--light" data-split>
              Inside the Leaf studio.
            </h1>
          </div>
          <div data-reveal>
            <p className="lede lede--light">
              A look at the atmosphere, styling craft and calm rituals across hair, bridal, groom and spa care. Follow our Instagram for recent work.
            </p>
            <a className="arrow-link arrow-link--light" href={brand.instagram} target="_blank" rel="noreferrer">
              Instagram {brand.instagramHandle} <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </section>
      <section className="section section--forest gallery">
        <div className="container">
          <div className="filters filters--dark" role="tablist" aria-label="Filter gallery">
            {galleryFilters.map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={filter === f}
                className={`filter ${filter === f ? 'is-active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
          <ul className="masonry">
            {shown.map((g, i) => (
              <li key={g.id} className={`masonry__item masonry__item--${i % 5}`} data-reveal>
                <button type="button" onClick={() => setOpen(i)} aria-label={`Open ${g.title}`}>
                  <img src={g.image} alt={g.title} loading="lazy" decoding="async" />
                  <span className="masonry__cap">
                    <small>{g.category}</small>
                    {g.title}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>
      {open != null && <Lightbox items={shown} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </div>
  )
}
