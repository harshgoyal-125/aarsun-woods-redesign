import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { api } from '../lib/api.js';
import { inr } from '../lib/format.js';
import Field from '../components/Field.jsx';

const COUNTRIES = ['India', 'United States', 'United Kingdom', 'United Arab Emirates', 'Canada', 'Australia', 'Singapore', 'Germany', 'France', 'Saudi Arabia', 'Other'];

export default function Cart() {
  const { items, setQuantity, remove, clear, subtotal } = useCart();
  const [form, setForm] = useState({ name: '', email: '', phone: '', country: '', notes: '' });
  const [status, setStatus] = useState('idle');
  const [result, setResult] = useState(null);
  const [errors, setErrors] = useState([]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    setErrors([]);
    try {
      const res = await api.order({
        items: items.map((i) => ({ slug: i.slug, quantity: i.quantity })),
        name: form.name,
        email: form.email,
        phone: form.phone,
        country: form.country,
        notes: form.notes
      });
      setResult(res);
      setStatus('done');
      clear();
    } catch (err) {
      setStatus('error');
      setErrors(err.data?.fields || []);
    }
  };

  if (status === 'done' && result) {
    return (
      <div className="confirm">
        <p className="eyebrow">Order request</p>
        <h1>Request received</h1>
        <p>
          Your reference is <strong>{result.reference}</strong>. Total {inr(result.total)} before freight. We confirm the
          invoice, freight and duties by email before anything is built.
        </p>
        <p className="muted">Concept build: no payment is taken and no order reaches Aarsun Woods.</p>
        <div className="confirm-actions">
          <Link className="btn btn-primary" to="/shop">
            Continue shopping
          </Link>
        </div>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="empty empty--page">
        <h1>Your cart is empty</h1>
        <p>Browse the collection, or send us the piece you have in mind.</p>
        <div className="empty-actions">
          <Link className="btn btn-primary" to="/shop">
            Shop all products
          </Link>
          <Link className="btn btn-outline" to="/quote">
            Get a quote
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="page-head">
        <p className="eyebrow">Cart</p>
        <h1>Request this order</h1>
        <p className="page-sub">
          This concept store does not take online payment. Send the request and we come back with the invoice, freight and
          duties.
        </p>
      </div>

      <div className="cart-layout">
        <ul className="cart-list">
          {items.map((i) => (
            <li key={i.slug} className="cart-line">
              <img src={i.image} alt="" width="120" height="120" loading="lazy" />
              <div className="cart-line-main">
                <Link to={`/product/${i.slug}`} className="cart-line-title">
                  {i.name}
                </Link>
                <p className="muted small">{i.code}</p>
                <div className="cart-line-actions">
                  <div className="qty-controls">
                    <button type="button" onClick={() => setQuantity(i.slug, i.quantity - 1)} aria-label={`Decrease quantity of ${i.name}`}>
                      –
                    </button>
                    <input
                      type="number"
                      min="1"
                      max="20"
                      value={i.quantity}
                      onChange={(e) => setQuantity(i.slug, e.target.value)}
                      aria-label={`Quantity of ${i.name}`}
                    />
                    <button type="button" onClick={() => setQuantity(i.slug, i.quantity + 1)} aria-label={`Increase quantity of ${i.name}`}>
                      +
                    </button>
                  </div>
                  <button type="button" className="link-btn" onClick={() => remove(i.slug)}>
                    Remove
                  </button>
                </div>
              </div>
              <p className="cart-line-price">{inr(i.price * i.quantity)}</p>
            </li>
          ))}
        </ul>

        <form className="form-card form-card--compact" onSubmit={submit} noValidate>
          <h2>Your details</h2>
          <Field label="Name" id="order-name" required>
            <input id="order-name" type="text" value={form.name} onChange={set('name')} autoComplete="name" required />
          </Field>
          <Field label="Email" id="order-email" required>
            <input id="order-email" type="email" value={form.email} onChange={set('email')} autoComplete="email" required />
          </Field>
          <Field label="Phone" id="order-phone" hint="Optional, with country code.">
            <input id="order-phone" type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" />
          </Field>
          <Field label="Delivery country" id="order-country" required>
            <select id="order-country" value={form.country} onChange={set('country')} required>
              <option value="">Select a country</option>
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Notes" id="order-notes">
            <textarea id="order-notes" rows="3" value={form.notes} onChange={set('notes')} placeholder="Delivery city, floor, timing…" />
          </Field>

          <div className="cart-total">
            <span>Subtotal</span>
            <strong>{inr(subtotal)}</strong>
          </div>
          <p className="muted small">Includes GST. Freight, insurance and duties are quoted separately.</p>

          {status === 'error' && (
            <p className="notice notice--error" role="alert">
              Some details are missing or invalid{errors.length ? `: ${errors.join(', ')}` : ''}.
            </p>
          )}

          <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={status === 'sending'}>
            {status === 'sending' ? 'Sending…' : 'Request order'}
          </button>
        </form>
      </div>
    </>
  );
}
