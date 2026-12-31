import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../lib/api.js';
import Gallery from '../components/Gallery.jsx';
import Price from '../components/Price.jsx';
import ProductCard from '../components/ProductCard.jsx';
import StickyBuyBar from '../components/StickyBuyBar.jsx';
import Toast from '../components/Toast.jsx';
import { useCart } from '../context/CartContext.jsx';
import { categoryLabel } from '../lib/format.js';
import { useOnScreen } from '../lib/motion.js';

export default function Product() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);
  const [toast, setToast] = useState('');
  const { add } = useCart();
  const [priceEl, setPriceEl] = useState(null);
  const priceOnScreen = useOnScreen(priceEl);

  useEffect(() => {
    let cancelled = false;
    setData(null);
    setError('');
    setQty(1);
    api
      .product(slug)
      .then((d) => !cancelled && setData(d))
      .catch(() => !cancelled && setError('This product could not be found.'));
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (error) {
    return (
      <div className="empty empty--page">
        <h1>{error}</h1>
        <p>The link may be out of date. Browse the collection instead.</p>
        <Link to="/shop" className="btn btn-primary">
          Shop all products
        </Link>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="product product--skeleton" aria-live="polite" aria-busy="true">
        <div className="skeleton skeleton-gallery" />
        <div className="product-info">
          <div className="skeleton skeleton-line skeleton-line--short" />
          <div className="skeleton skeleton-line skeleton-line--title" />
          <div className="skeleton skeleton-line skeleton-line--mid" />
          <div className="skeleton skeleton-btn" />
        </div>
      </div>
    );
  }

  const { product, related } = data;
  const isBuy = product.model === 'buy';

  const onAdd = () => {
    add(product, qty);
    setToast(`${product.name} added to cart`);
  };

  return (
    <>
      <nav aria-label="Breadcrumb" className="crumbs crumbs--product">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/shop/${product.category}`}>{categoryLabel(product.category)}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{product.name}</span>
      </nav>

      <div className="product">
        <Gallery images={product.images} name={product.name} />

        <div className="product-info">
          <p className="eyebrow">
            {categoryLabel(product.category)} <span className="dot">·</span> {product.code}
          </p>
          <h1>{product.name}</h1>
          <div ref={setPriceEl}>
            <Price product={product} size="lg" showTax />
          </div>

          <p className="stock-line">
            <span className={`stock ${isBuy ? 'stock--in' : 'stock--order'}`}>{product.availability}</span>
            <span className="dot">·</span> Lead time {product.leadTime}
          </p>

          {isBuy ? (
            <div className="buy-row">
              <div className="qty">
                <label htmlFor="qty">Quantity</label>
                <div className="qty-controls">
                  <button type="button" onClick={() => setQty((n) => Math.max(1, n - 1))} aria-label="Decrease quantity">
                    –
                  </button>
                  <input
                    id="qty"
                    type="number"
                    min="1"
                    max="20"
                    value={qty}
                    onChange={(e) => setQty(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                  />
                  <button type="button" onClick={() => setQty((n) => Math.min(20, n + 1))} aria-label="Increase quantity">
                    +
                  </button>
                </div>
              </div>
              <button type="button" className="btn btn-primary btn-lg" onClick={onAdd}>
                Add to cart
              </button>
            </div>
          ) : (
            <div className="buy-row buy-row--enquiry">
              <p className="enquiry-note">
                This piece is made to order and priced per size, wood and finish. Send the details and you get a written quote.
              </p>
              <Link to={`/quote?product=${product.slug}`} className="btn btn-primary btn-lg">
                Request a quote
              </Link>
            </div>
          )}

          <dl className="specs">
            <div>
              <dt>Dimensions</dt>
              <dd>{product.dimensions}</dd>
            </div>
            <div>
              <dt>Wood</dt>
              <dd>{product.material}</dd>
            </div>
            <div>
              <dt>Finish</dt>
              <dd>{product.finish}</dd>
            </div>
            <div>
              <dt>Weight</dt>
              <dd>{product.weight}</dd>
            </div>
            <div>
              <dt>Lead time</dt>
              <dd>{product.leadTime}, then freight</dd>
            </div>
            <div>
              <dt>Shipping &amp; duties</dt>
              <dd>{product.shipping}</dd>
            </div>
            <div>
              <dt>Can be customised</dt>
              <dd>
                <ul className="tag-list">
                  {product.customisation.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </dd>
            </div>
            <div>
              <dt>Product code</dt>
              <dd>{product.code}</dd>
            </div>
          </dl>

          <div className="product-links">
            <Link to={`/quote?product=${product.slug}`} className="link-quiet">
              Ask for this in a different size
            </Link>
          </div>
        </div>
      </div>

      <div className="product-body">
        <section aria-labelledby="about-piece">
          <h2 id="about-piece">About this piece</h2>
          <p>{product.description}</p>
        </section>
        <section aria-labelledby="craft-notes">
          <h2 id="craft-notes">Craft notes</h2>
          <ul className="bullets">
            {product.craft.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="delivery-notes">
          <h2 id="delivery-notes">Delivery &amp; duties</h2>
          <p>{product.shipping}</p>
          <p>
            Prices are in INR and include GST. Freight, insurance and import duties are quoted separately once we know the
            delivery country and postcode.
          </p>
        </section>
      </div>

      {related.length > 0 && (
        <section className="section">
          <div className="section-head">
            <h2>More in {categoryLabel(product.category)}</h2>
            <Link to={`/shop/${product.category}`} className="link-more">
              See all
            </Link>
          </div>
          <div className="product-grid">
            {related.map((p, i) => (
              <ProductCard key={p.slug} index={i} product={p} onAdded={(item) => setToast(`${item.name} added to cart`)} />
            ))}
          </div>
        </section>
      )}

      <StickyBuyBar product={product} visible={!priceOnScreen} onAdded={(item) => setToast(`${item.name} added to cart`)} />
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
