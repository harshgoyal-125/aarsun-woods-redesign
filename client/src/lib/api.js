const json = async (res) => {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
};

export const api = {
  categories: () => fetch('/api/categories').then(json),
  products: (params) => {
    const qs = new URLSearchParams();
    Object.entries(params || {}).forEach(([k, v]) => {
      if (v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)) return;
      qs.set(k, Array.isArray(v) ? v.join(',') : String(v));
    });
    return fetch(`/api/products?${qs.toString()}`).then(json);
  },
  product: (slug) => fetch(`/api/products/${encodeURIComponent(slug)}`).then(json),
  suggest: (q) => fetch(`/api/suggest?q=${encodeURIComponent(q)}`).then(json),
  quote: (body) =>
    fetch('/api/quotes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(json),
  order: (body) =>
    fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(json)
};
