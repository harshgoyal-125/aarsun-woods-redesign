import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../lib/api.js';
import ProductCard from '../components/ProductCard.jsx';
import Filters from '../components/Filters.jsx';
import Toast from '../components/Toast.jsx';
import { CATEGORIES } from '../lib/nav.js';
import { categoryLabel } from '../lib/format.js';
import { IconClose } from '../components/Icons.jsx';
import { useCountUp } from '../lib/motion.js';

const SORTS = [
  { key: 'featured', label: 'Featured' },
  { key: 'price-asc', label: 'Price: low to high' },
  { key: 'price-desc', label: 'Price: high to low' },
  { key: 'name', label: 'Name: A to Z' }
];

const list = (v) => (v ? v.split(',').filter(Boolean) : []);

export default function Shop({ searchMode = false }) {
  const { category } = useParams();
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [suggestions, setSuggestions] = useState(null);

  const q = params.get('q') || '';
  const sort = params.get('sort') || 'featured';
  const page = Number(params.get('page') || 1);
  const value = useMemo(
    () => ({
      material: list(params.get('material')),
      size: list(params.get('size')),
      model: list(params.get('model')),
      availability: list(params.get('availability')),
      min: params.get('min') || '',
      max: params.get('max') || ''
    }),
    [params]
  );

  const activeCount =
    value.material.length + value.size.length + value.model.length + value.availability.length + (value.min ? 1 : 0) + (value.max ? 1 : 0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    api
      .products({
        category: category || '',
        q,
        sort,
        page,
        perPage: 12,
        material: value.material,
        size: value.size,
        model: value.model,
        availability: value.availability,
        min: value.min,
        max: value.max
      })
      .then((d) => {
        if (!cancelled) {
          setData(d);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Products could not be loaded. Check your connection and try again.');
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [category, q, sort, page, params]);

  useEffect(() => {
    if (!q || !data || data.total > 0) {
      setSuggestions(null);
      return;
    }
    api.suggest(q).then(setSuggestions).catch(() => setSuggestions({ products: [], categories: [] }));
  }, [q, data]);

  useEffect(() => {
    document.body.classList.toggle('no-scroll', sheetOpen);
    return () => document.body.classList.remove('no-scroll');
  }, [sheetOpen]);

  const update = (changes, { resetPage = true } = {}) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => {
      const val = Array.isArray(v) ? v.join(',') : v;
      if (val === '' || val === null || val === undefined || (Array.isArray(v) && !v.length)) next.delete(k);
      else next.set(k, val);
    });
    if (resetPage) next.delete('page');
    setParams(next, { replace: false });
  };

  const toggle = (key, item) => {
    const current = value[key];
    const next = current.includes(item) ? current.filter((x) => x !== item) : [...current, item];
    update({ [key]: next });
  };

  const onPrice = (min, max) => update({ min: min === 0 ? '' : min, max: max === '' ? '' : max });

  const clear = () => {
    const next = new URLSearchParams();
    if (q) next.set('q', q);
    setParams(next);
  };

  const title = searchMode ? 'Search' : category ? categoryLabel(category) : 'All products';
  const total = data?.total ?? 0;
  const countedTotal = useCountUp(total, 420);

  return (
    <>
      <div className="page-head">
        <nav aria-label="Breadcrumb" className="crumbs">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          {searchMode ? (
            <span aria-current="page">Search</span>
          ) : category ? (
            <>
              <Link to="/shop">Shop</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{categoryLabel(category)}</span>
            </>
          ) : (
            <span aria-current="page">Shop</span>
          )}
        </nav>
        <h1>{searchMode ? (q ? `Search results for “${q}”` : 'Search the collection') : title}</h1>
        {!searchMode && (
          <p className="page-sub">
            {category
              ? `Hand-carved ${categoryLabel(category).toLowerCase()} made to order in Saharanpur.`
              : 'Fifty hand-carved pieces across mandirs, sofas, beds, dining, swings, doors, partitions, chairs, storage and tables.'}
          </p>
        )}
      </div>

      {searchMode && (
        <form
          className="search-bar"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            const term = e.currentTarget.elements.q.value.trim();
            update({ q: term });
          }}
        >
          <label htmlFor="search-page-input">Search products</label>
          <div className="search-bar-row">
            <input id="search-page-input" name="q" type="search" defaultValue={q} placeholder="e.g. teak mandir, poster bed, jhula" />
            <button type="submit" className="btn btn-primary">
              Search
            </button>
          </div>
        </form>
      )}

      <div className={`listing ${!loading && total === 0 ? 'listing--empty' : ''}`}>
        <aside className="listing-sidebar" aria-label="Filters">
          <Filters
            facets={data?.facets || { materials: [], sizes: [], models: [], availability: [], price: {} }}
            value={value}
            onToggle={toggle}
            onPrice={onPrice}
            onClear={clear}
            activeCount={activeCount}
          />
        </aside>

        <div className="listing-main">
          <div className="listing-toolbar">
            <p className="result-count" aria-live="polite">
              {loading ? 'Loading products…' : `${countedTotal} product${total === 1 ? '' : 's'}`}
            </p>
            <div className="toolbar-actions">
              {total > 0 && (
                <button type="button" className="btn btn-outline btn-sm filter-toggle" onClick={() => setSheetOpen(true)}>
                  Filters{activeCount ? ` (${activeCount})` : ''}
                </button>
              )}
              <label className="sort-label">
                <span>Sort</span>
                <select value={sort} onChange={(e) => update({ sort: e.target.value })}>
                  {SORTS.map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {activeCount > 0 && (
            <ul className="active-filters">
              {[...value.material, ...value.size, ...value.model.map((m) => (m === 'buy' ? 'Add to cart' : 'Enquire only')), ...value.availability, value.min || value.max ? `Price ${value.min || 0} – ${value.max || 'any'}` : '']
                .filter(Boolean)
                .map((chip, i) => (
                  <li key={`${chip}-${i}`}>{chip}</li>
                ))}
              <li>
                <button type="button" className="link-btn" onClick={clear}>
                  Clear all
                </button>
              </li>
            </ul>
          )}

          {error && <p className="notice notice--error">{error}</p>}

          {!loading && !error && total === 0 && (
            <div className="empty">
              <h2>{q ? `No results for “${q}”` : 'No products match these filters'}</h2>
              <p>
                {q
                  ? 'Nothing in the collection matches that search. Try a different word, browse a category, or ask us to make the piece you have in mind.'
                  : 'Try removing a filter or widening the price range.'}
              </p>

              {q && suggestions?.products?.length > 0 && (
                <div className="empty-block">
                  <h3>Did you mean</h3>
                  <ul className="link-list">
                    {suggestions.products.map((p) => (
                      <li key={p.slug}>
                        <Link to={`/product/${p.slug}`}>{p.name}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="empty-block">
                <h3>Browse a category</h3>
                <ul className="chip-list">
                  {CATEGORIES.map((c) => (
                    <li key={c.slug}>
                      <Link className="chip" to={`/shop/${c.slug}`}>
                        {c.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="empty-actions">
                {!q && (
                  <button type="button" className="btn btn-outline" onClick={clear}>
                    Clear filters
                  </button>
                )}
                <Link to="/quote" className="btn btn-primary">
                  Ask for a custom piece
                </Link>
              </div>
            </div>
          )}

          {!error && loading && (
            <div className="product-grid" aria-hidden="true">
              {Array.from({ length: 8 }).map((_, i) => (
                <div className="card card--skeleton" key={i}>
                  <div className="skeleton skeleton-media" />
                  <div className="card-body">
                    <div className="skeleton skeleton-line skeleton-line--short" />
                    <div className="skeleton skeleton-line" />
                    <div className="skeleton skeleton-line skeleton-line--mid" />
                    <div className="skeleton skeleton-btn" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!error && !loading && total > 0 && (
            <>
              <div className="product-grid">
                {(data?.items || []).map((p, i) => (
                  <ProductCard key={p.slug} index={i} product={p} onAdded={(item) => setToast(`${item.name} added to cart`)} />
                ))}
              </div>

              {data && data.pages > 1 && (
                <nav className="pagination" aria-label="Pagination">
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    disabled={page <= 1}
                    onClick={() => update({ page: page - 1 }, { resetPage: false })}
                  >
                    Previous
                  </button>
                  <span>
                    Page {data.page} of {data.pages}
                  </span>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    disabled={page >= data.pages}
                    onClick={() => update({ page: page + 1 }, { resetPage: false })}
                  >
                    Next
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>

      {sheetOpen && (
        <div className="sheet" role="dialog" aria-modal="true" aria-label="Filters">
          <button type="button" className="sheet-backdrop" aria-label="Close filters" onClick={() => setSheetOpen(false)} />
          <div className="sheet-panel">
            <div className="sheet-head">
              <h2>Filters</h2>
              <button type="button" className="icon-btn" onClick={() => setSheetOpen(false)} aria-label="Close filters">
                <IconClose />
              </button>
            </div>
            <div className="sheet-body">
              <Filters
                facets={data?.facets || { materials: [], sizes: [], models: [], availability: [], price: {} }}
                value={value}
                onToggle={toggle}
                onPrice={onPrice}
                onClear={clear}
                activeCount={activeCount}
              />
            </div>
            <div className="sheet-foot">
              <button type="button" className="btn btn-outline" onClick={clear}>
                Clear all
              </button>
              <button type="button" className="btn btn-primary" onClick={() => setSheetOpen(false)}>
                Show {total} product{total === 1 ? '' : 's'}
              </button>
            </div>
          </div>
        </div>
      )}

      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
