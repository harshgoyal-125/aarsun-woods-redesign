import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { IconHome, IconGrid, IconSearch, IconQuote, IconBag } from './Icons.jsx';

export default function MobileTabBar() {
  const { count } = useCart();
  const { pathname } = useLocation();
  const cls = ({ isActive }) => `tab ${isActive ? 'tab--active' : ''}`;

  return (
    <nav className="tabbar" aria-label="Quick links">
      <NavLink to="/" end className={cls}>
        <IconHome />
        <span>Home</span>
      </NavLink>
      <NavLink to="/shop" className={() => `tab ${pathname.startsWith('/shop') ? 'tab--active' : ''}`}>
        <IconGrid />
        <span>Shop</span>
      </NavLink>
      <NavLink to="/search" className={cls}>
        <IconSearch />
        <span>Search</span>
      </NavLink>
      <NavLink to="/quote" className={cls}>
        <IconQuote />
        <span>Quote</span>
      </NavLink>
      <NavLink to="/cart" className={() => `tab ${pathname === '/cart' ? 'tab--active' : ''}`}>
        <span className="tab-icon-wrap">
          <IconBag />
          {count > 0 && <span className="tab-count">{count}</span>}
        </span>
        <span>Cart</span>
      </NavLink>
    </nav>
  );
}
