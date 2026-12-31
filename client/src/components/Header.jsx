import React, { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { CATEGORIES } from '../lib/nav.js';
import { useCart } from '../context/CartContext.jsx';
import { IconSearch } from './Icons.jsx';

export default function Header() {
  const [q, setQ] = useState('');
  const [stuck, setStuck] = useState(false);
  const navigate = useNavigate();
  const { count } = useCart();

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const submit = (e) => {
    e.preventDefault();
    const term = q.trim();
    if (!term) return;
    navigate(`/search?q=${encodeURIComponent(term)}`);
  };

  return (
    <header className={stuck ? 'site-header is-stuck' : 'site-header'}>
      <div className="strip">
        <p>Hand-carved in Saharanpur, India · Shipping to 57+ countries</p>
      </div>
      <div className="header-main">
        <Link to="/" className="brand" aria-label="Aarsun Woods concept home">
          <span className="brand-name">Aarsun Woods</span>
          <span className="brand-sub">Redesign concept</span>
        </Link>

        <form className="header-search" role="search" onSubmit={submit}>
          <label htmlFor="header-search-input" className="sr-only">
            Search products
          </label>
          <input
            id="header-search-input"
            type="search"
            name="q"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search mandirs, beds, sofas…"
            autoComplete="off"
          />
          <button type="submit" className="icon-btn" aria-label="Search">
            <IconSearch />
          </button>
        </form>

        <div className="header-links">
          <Link to="/quote" className="link-quiet">
            Get a quote
          </Link>
          <Link to="/cart" className="cart-link" aria-label={`Cart, ${count} item${count === 1 ? '' : 's'}`}>
            Cart<span className="cart-count" aria-hidden="true">{count}</span>
          </Link>
        </div>
      </div>

      <nav className="nav-row" aria-label="Shop categories">
        <NavLink to="/shop" end className="nav-link">
          Shop all
        </NavLink>
        {CATEGORIES.map((c) => (
          <NavLink key={c.slug} to={`/shop/${c.slug}`} className="nav-link">
            {c.name}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
