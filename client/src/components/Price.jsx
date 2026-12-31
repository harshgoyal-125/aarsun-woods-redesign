import React from 'react';
import { inr, discount } from '../lib/format.js';
import { useCountUp } from '../lib/motion.js';

export default function Price({ product, size = 'md', showTax = false }) {
  const counted = useCountUp(product.model === 'buy' ? product.price : 0, 520);
  if (product.model === 'enquiry') {
    return (
      <div className={`price price--${size}`}>
        <span className="price-now price-now--enquiry">Price on enquiry</span>
        <span className="price-note">Made to size, quoted per order</span>
      </div>
    );
  }
  const off = discount(product.price, product.regularPrice);
  return (
    <div className={`price price--${size}`}>
      <span className="price-now">{inr(size === 'lg' ? counted : product.price)}</span>
      {off > 0 && <span className="price-was">{inr(product.regularPrice)}</span>}
      {off > 0 && <span className="price-off">-{off}%</span>}
      {showTax && <span className="price-note">{product.taxNote || 'Inclusive of GST. Freight quoted separately.'}</span>}
    </div>
  );
}
