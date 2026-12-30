import React from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES } from '../lib/nav.js';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <p className="footer-wordmark">Aarsun Woods</p>
          <p className="footer-note">
            Hand-carved wooden furniture from Saharanpur, India: mandirs, sofas, swings, beds, doors and partitions, made to
            order and shipped worldwide.
          </p>
          <p className="footer-concept">Unofficial redesign concept</p>
        </div>

        <div>
          <h2 className="footer-heading">Shop</h2>
          <ul className="footer-list">
            <li>
              <Link to="/shop">All products</Link>
            </li>
            {CATEGORIES.map((c) => (
              <li key={c.slug}>
                <Link to={`/shop/${c.slug}`}>{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="footer-heading">Help</h2>
          <ul className="footer-list">
            <li>
              <Link to="/quote">Get a quote</Link>
            </li>
            <li>
              <Link to="/cart">Request an order</Link>
            </li>
            <li>
              <a href="#shipping">Shipping &amp; duties</a>
            </li>
            <li>
              <a href="#care">Care &amp; finishes</a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="footer-heading">Contact</h2>
          <ul className="footer-list">
            <li>
              <a href="mailto:studio@aarsun-concept.example">studio@aarsun-concept.example</a>
            </li>
            <li>
              <a href="https://aarsunwoods.com/" target="_blank" rel="noreferrer noopener">
                Original site: aarsunwoods.com
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <p>
          Unofficial redesign concept, not affiliated with or operated by Aarsun Woods Private Limited. Product names and
          photography belong to Aarsun Woods.
        </p>
        <p id="shipping">
          Made to order in Saharanpur, India. Freight and import duties are quoted per order; this concept build does not take
          online payment.
        </p>
        <p id="care">
          Care: dust with a dry cloth, keep out of direct sun, and re-polish once a year with a wax-free furniture polish.
        </p>
      </div>
    </footer>
  );
}
