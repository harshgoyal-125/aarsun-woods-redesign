import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="empty empty--page">
      <p className="eyebrow">404</p>
      <h1>That page has moved</h1>
      <p>The link you followed does not exist in this concept store.</p>
      <div className="empty-actions">
        <Link className="btn btn-primary" to="/shop">
          Shop all products
        </Link>
        <Link className="btn btn-outline" to="/">
          Home
        </Link>
      </div>
    </div>
  );
}
