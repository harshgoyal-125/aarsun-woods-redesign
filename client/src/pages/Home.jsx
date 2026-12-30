import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import ProductCard from '../components/ProductCard.jsx';
import Toast from '../components/Toast.jsx';

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.categories().then((d) => setCategories(d.categories)).catch(() => setError('The catalogue could not be loaded.'));
    api
      .products({ perPage: 8, sort: 'featured' })
      .then((d) => setFeatured(d.items))
      .catch(() => setError('The catalogue could not be loaded.'));
  }, []);

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Saharanpur, India · Hand-carved to order</p>
          <h1>Hand-carved wooden furniture, made to order</h1>
          <p className="hero-sub">
            Mandirs, sofas, swings, beds, doors and partitions, carved from teak and sheesham by hand and shipped to 57+
            countries.
          </p>
          <div className="hero-actions">
            <Link to="/shop" className="btn btn-primary">
              Shop all products
            </Link>
            <Link to="/quote" className="btn btn-outline">
              Get a quote
            </Link>
          </div>
        </div>
        <div className="hero-media">
          <img
            src="/img/luxury-teak-sofa-set-3-seater-couch-3.webp"
            alt="Hand-carved teak sofa with gold detailing in a carved wooden interior"
            width="1000"
            height="634"
          />
        </div>
      </section>

      <section className="trust-strip" aria-label="Why buy here">
        <div>
          <h2>Carved by hand</h2>
          <p>Every motif is cut by hand in the Saharanpur workshop, not pressed or printed.</p>
        </div>
        <div>
          <h2>Made to your size</h2>
          <p>Send the size, wood and finish; the piece is built for your room, not pulled off a shelf.</p>
        </div>
        <div>
          <h2>Ships worldwide</h2>
          <p>Export packing from India, with duties and freight confirmed before you commit.</p>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Shop by category</h2>
          <Link to="/shop" className="link-more">
            All products
          </Link>
        </div>
        <ul className="category-grid">
          {categories.map((c) => (
            <li key={c.slug}>
              <Link to={`/shop/${c.slug}`} className="category-tile">
                <span className="tile-media">
                  {c.image && <img src={c.image.src} alt="" width="600" height="450" loading="lazy" />}
                </span>
                <span className="tile-label">{c.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Featured pieces</h2>
          <Link to="/shop" className="link-more">
            See all 50
          </Link>
        </div>
        {error && <p className="notice notice--error">{error}</p>}
        <div className="product-grid">
          {featured.map((p) => (
            <ProductCard key={p.slug} product={p} onAdded={(item) => setToast(`${item.name} added to cart`)} />
          ))}
        </div>
      </section>

      <section className="craft-band">
        <div className="craft-media">
          <img src="/img/designer-wood-temple-1.webp" alt="Carved teak temple with domed roof and gold highlights" width="1000" height="1000" loading="lazy" />
        </div>
        <div className="craft-copy">
          <h2>One workshop, one set of hands</h2>
          <p>
            Aarsun's pieces start as seasoned teak or sheesham, are carved panel by panel, then assembled and polished. That is
            why a mandir or a bed takes six to ten weeks: nothing is rushed, and nothing is a copy of a catalogue photo.
          </p>
          <p>
            Tell us the size of the wall, the height of the ceiling or the wood you want, and the workshop builds to that.
          </p>
          <Link to="/quote" className="btn btn-outline">
            Start a custom piece
          </Link>
        </div>
      </section>

      <section className="quote-band">
        <div>
          <h2>Have a size, a wood or a motif in mind?</h2>
          <p>Send the details and we come back with a written quote: price, lead time, freight and duties.</p>
        </div>
        <Link to="/quote" className="btn btn-primary">
          Request a quote
        </Link>
      </section>

      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
