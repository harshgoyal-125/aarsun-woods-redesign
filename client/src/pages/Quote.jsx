import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../lib/api.js';
import Field from '../components/Field.jsx';

const WOODS = ['Teak', 'Sheesham', 'Mango', 'Rosewood', 'Not sure yet'];
const FINISHES = ['Natural', 'Gold', 'White', 'Dark polish', 'Antique', 'Not sure yet'];
const TIMELINES = ['As soon as possible', '4-6 weeks', '6-8 weeks', '8-12 weeks', 'No fixed date'];
const BUDGETS = ['Under ₹25,000', '₹25,000 – ₹1,00,000', '₹1,00,000 – ₹2,00,000', '₹2,00,000 – ₹5,00,000', 'Above ₹5,00,000', 'Open'];
const COUNTRIES = ['India', 'United States', 'United Kingdom', 'United Arab Emirates', 'Canada', 'Australia', 'Singapore', 'Germany', 'France', 'Saudi Arabia', 'Other'];

export default function Quote() {
  const [params] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState('idle');
  const [reference, setReference] = useState('');
  const [errors, setErrors] = useState([]);
  const [form, setForm] = useState({
    productSlug: params.get('product') || '',
    productLink: '',
    piece: '',
    size: '',
    wood: '',
    finish: '',
    quantity: '1',
    country: '',
    budget: '',
    timeline: '',
    name: '',
    email: '',
    phone: '',
    notes: ''
  });

  useEffect(() => {
    Promise.all([api.products({ perPage: 48, page: 1 }), api.products({ perPage: 48, page: 2 })])
      .then(([a, b]) => setProducts([...a.items, ...b.items]))
      .catch(() => setProducts([]));
  }, []);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setStatus('sending');
    const chosen = products.find((p) => p.slug === form.productSlug);
    try {
      const res = await api.quote({
        productSlug: form.productSlug,
        productName: chosen ? chosen.name : '',
        productLink: form.productLink,
        piece: form.piece,
        size: form.size,
        wood: form.wood,
        finish: form.finish,
        quantity: Number(form.quantity),
        country: form.country,
        budget: form.budget,
        timeline: form.timeline,
        name: form.name,
        email: form.email,
        phone: form.phone,
        notes: form.notes
      });
      setReference(res.reference);
      setStatus('done');
      window.scrollTo({ top: 0 });
    } catch (err) {
      setStatus('error');
      setErrors(err.data?.fields || []);
    }
  };

  if (status === 'done') {
    return (
      <div className="confirm">
        <p className="eyebrow">Quote request</p>
        <h1>Request received</h1>
        <p>
          Your reference is <strong>{reference}</strong>. A written quote covering price, lead time, freight and duties follows
          by email.
        </p>
        <p className="muted">
          This is a concept build: the request is saved to this demo's database and is not sent to Aarsun Woods.
        </p>
        <div className="confirm-actions">
          <a className="btn btn-primary" href="/shop">
            Continue shopping
          </a>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="page-head">
        <p className="eyebrow">Made to order</p>
        <h1>Get a quote</h1>
        <p className="page-sub">
          Tell us the piece, the size, the wood and where it is going. We reply with price, lead time, freight and duties in
          writing.
        </p>
      </div>

      <form className="form-card" onSubmit={submit} noValidate>
        <fieldset>
          <legend>The piece</legend>
          <div className="form-grid">
            <Field label="Product" id="productSlug" hint="Pick a piece from the collection, or paste a link below.">
              <select id="productSlug" value={form.productSlug} onChange={set('productSlug')}>
                <option value="">Not listed / custom piece</option>
                {products.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Piece you need" id="piece" hint="If it is not in the list, describe it here, e.g. 'teak mandir, 5ft wide'.">
              <input id="piece" type="text" value={form.piece} onChange={set('piece')} placeholder="Teak mandir, 5ft wide" />
            </Field>
            <Field label="Product link" id="productLink" hint="Optional: a link to a product page or a reference photo.">
              <input id="productLink" type="url" value={form.productLink} onChange={set('productLink')} placeholder="https://" />
            </Field>
            <Field label="Size" id="size" hint="Width × depth × height, or the size of the space it has to fit.">
              <input id="size" type="text" value={form.size} onChange={set('size')} placeholder="e.g. 72 × 36 × 84 inches" />
            </Field>
            <Field label="Quantity" id="quantity" required>
              <input id="quantity" type="number" min="1" max="50" value={form.quantity} onChange={set('quantity')} required />
            </Field>
            <Field label="Wood" id="wood">
              <select id="wood" value={form.wood} onChange={set('wood')}>
                <option value="">Select a wood</option>
                {WOODS.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Finish" id="finish">
              <select id="finish" value={form.finish} onChange={set('finish')}>
                <option value="">Select a finish</option>
                {FINISHES.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </fieldset>

        <fieldset>
          <legend>Delivery</legend>
          <div className="form-grid">
            <Field label="Delivery country" id="country" required>
              <select id="country" value={form.country} onChange={set('country')} required>
                <option value="">Select a country</option>
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Budget" id="budget">
              <select id="budget" value={form.budget} onChange={set('budget')}>
                <option value="">Select a range</option>
                {BUDGETS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Timeline" id="timeline">
              <select id="timeline" value={form.timeline} onChange={set('timeline')}>
                <option value="">Select a timeline</option>
                {TIMELINES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </fieldset>

        <fieldset>
          <legend>Your details</legend>
          <div className="form-grid">
            <Field label="Name" id="name" required>
              <input id="name" type="text" value={form.name} onChange={set('name')} autoComplete="name" required />
            </Field>
            <Field label="Email" id="email" required>
              <input id="email" type="email" value={form.email} onChange={set('email')} autoComplete="email" required />
            </Field>
            <Field label="Phone" id="phone" hint="Optional, with country code.">
              <input id="phone" type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" />
            </Field>
          </div>
          <Field label="Anything else" id="notes">
            <textarea id="notes" rows="4" value={form.notes} onChange={set('notes')} placeholder="Motif, fabric, deadline, site access…" />
          </Field>
        </fieldset>

        {status === 'error' && (
          <p className="notice notice--error" role="alert">
            Some details are missing or invalid{errors.length ? `: ${errors.join(', ')}` : ''}. Check the required fields and try
            again.
          </p>
        )}

        <div className="form-actions">
          <button type="submit" className="btn btn-primary btn-lg" disabled={status === 'sending'}>
            {status === 'sending' ? 'Sending…' : 'Request quote'}
          </button>
          <p className="muted small">
            Concept build: requests are saved to this demo's database, not sent to Aarsun Woods.
          </p>
        </div>
      </form>
    </>
  );
}
