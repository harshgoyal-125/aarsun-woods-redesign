import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { inr } from '../lib/format.js';

export default function StickyBuyBar({ product, onAdded, visible = false }) {
  const { add } = useCart();
  const navigate = useNavigate();
  return (
    <div className={visible ? 'buybar is-in' : 'buybar'} aria-hidden={!visible}>
      <div className="buybar-price">
        {product.model === 'buy' ? (
          <>
            <strong>{inr(product.price)}</strong>
            <span>{product.leadTime} lead time</span>
          </>
        ) : (
          <>
            <strong>On enquiry</strong>
            <span>Quoted per size</span>
          </>
        )}
      </div>
      {product.model === 'buy' ? (
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            add(product, 1);
            onAdded?.(product);
          }}
        >
          Add to cart
        </button>
      ) : (
        <button type="button" className="btn btn-primary" onClick={() => navigate(`/quote?product=${product.slug}`)}>
          Request quote
        </button>
      )}
    </div>
  );
}
