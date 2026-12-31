import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Price from './Price.jsx';
import { useCart } from '../context/CartContext.jsx';
import { categoryLabel } from '../lib/format.js';

export default function ProductCard({ product, onAdded, index = 0 }) {
  const { add } = useCart();
  const navigate = useNavigate();

  return (
    <article className="card reveal" style={{ '--i': Math.min(index, 7) }}>
      <Link to={`/product/${product.slug}`} className="card-media" tabIndex={-1} aria-hidden="true">
        <img src={product.images[0]?.src} alt="" width="1000" height="1000" loading="lazy" decoding="async" />
        {product.model === 'enquiry' && <span className="badge badge--enquiry">Enquire</span>}
        {product.onSale && <span className="badge badge--sale">Sale</span>}
      </Link>
      <div className="card-body">
        <p className="eyebrow">
          {categoryLabel(product.category)} <span className="dot">·</span> {product.code}
        </p>
        <h3 className="card-title">
          <Link to={`/product/${product.slug}`}>{product.name}</Link>
        </h3>
        <Price product={product} size="sm" />
        <div className="card-actions">
          {product.model === 'buy' ? (
            <button
              type="button"
              className="btn btn-primary btn-block"
              onClick={() => {
                add(product, 1);
                onAdded?.(product);
              }}
            >
              Add to cart
            </button>
          ) : (
            <button type="button" className="btn btn-outline btn-block" onClick={() => navigate(`/quote?product=${product.slug}`)}>
              Request quote
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
