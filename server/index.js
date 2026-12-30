require('dotenv').config();
const path = require('path');
const express = require('express');
const compression = require('compression');
const mongoose = require('mongoose');
const catalogue = require('./data/catalogue.json');
const models = require('./models');

const app = express();
const PORT = process.env.PORT || 8080;
const CLIENT_DIR = path.join(__dirname, '..', 'client', 'dist');

app.disable('x-powered-by');
app.use(compression());
app.use(express.json({ limit: '120kb' }));

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
  next();
});

// ---------- state ----------
const state = {
  db: 'memory',
  products: catalogue.products.slice(),
  categories: catalogue.categories.slice(),
  quotes: [],
  orders: []
};

const categoryName = (slug) => (state.categories.find((c) => c.slug === slug) || {}).name || slug;

async function connectDb() {
  const uri = process.env.MONGO_URI || buildUri();
  if (!uri) {
    console.warn('[db] no MongoDB configuration found - serving the bundled catalogue from memory');
    return;
  }
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 9000 });
    state.db = 'mongo';
    console.log('[db] connected to MongoDB');
    // keep the database in step with the bundled catalogue: upsert every product, drop the rest
    const ops = catalogue.products.map((p) => ({
      updateOne: { filter: { slug: p.slug }, update: { $set: p }, upsert: true }
    }));
    await models.Product.bulkWrite(ops);
    const slugs = catalogue.products.map((p) => p.slug);
    const stale = await models.Product.deleteMany({ slug: { $nin: slugs } });
    console.log('[db] catalogue synced: %d products, %d stale removed', catalogue.products.length, stale.deletedCount || 0);
    const docs = await models.Product.find({}).lean();
    if (docs.length) state.products = docs.map(({ _id, __v, ...rest }) => rest);
    console.log('[db] loaded %d products', state.products.length);
  } catch (err) {
    console.error('[db] connection failed:', err.message);
    state.db = 'memory-fallback';
  }
}

function buildUri() {
  const { MONGO_USER, MONGO_PASS, MONGO_HOST, MONGO_DB } = process.env;
  if (!MONGO_USER || !MONGO_PASS || !MONGO_HOST) return null;
  const host = MONGO_HOST.replace(/^mongodb\+srv:\/\//, '').replace(/\/.*$/, '');
  return `mongodb+srv://${encodeURIComponent(MONGO_USER)}:${encodeURIComponent(MONGO_PASS)}@${host}/${MONGO_DB || 'aarsunwoods'}?retryWrites=true&w=majority`;
}

// ---------- helpers ----------
const money = (n) => Number(n) || 0;

function matchesQuery(p, q) {
  if (!q) return true;
  const hay = [p.name, p.description, p.material, p.finish, p.code, categoryName(p.category), p.room].join(' ').toLowerCase();
  return q.toLowerCase().split(/\s+/).filter(Boolean).every((term) => hay.includes(term));
}

function applyFilters(products, f) {
  return products.filter((p) => {
    if (f.category && p.category !== f.category) return false;
    if (f.q && !matchesQuery(p, f.q)) return false;
    if (f.material && !f.material.includes(p.material)) return false;
    if (f.size && !f.size.includes(p.sizeClass)) return false;
    if (f.model && !f.model.includes(p.model)) return false;
    if (f.availability && !f.availability.includes(p.availability)) return false;
    if (f.min != null && money(p.price) < f.min) return false;
    if (f.max != null && money(p.price) > f.max) return false;
    return true;
  });
}

function sortProducts(list, sort) {
  const arr = list.slice();
  if (sort === 'price-asc') arr.sort((a, b) => (a.price || Infinity) - (b.price || Infinity));
  else if (sort === 'price-desc') arr.sort((a, b) => (b.price || -1) - (a.price || -1));
  else if (sort === 'name') arr.sort((a, b) => a.name.localeCompare(b.name));
  else arr.sort((a, b) => (a.model === 'buy' ? 0 : 1) - (b.model === 'buy' ? 0 : 1) || (b.price || 0) - (a.price || 0));
  return arr;
}

function parseList(v) {
  if (!v) return null;
  return String(v).split(',').map((s) => s.trim()).filter(Boolean);
}

function reference(prefix) {
  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefix}-${stamp}-${rand}`;
}

const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(String(v || '').trim());

// ---------- API ----------
app.get('/api/health', (req, res) => {
  res.json({ ok: true, db: state.db, products: state.products.length, uptime: Math.round(process.uptime()) });
});

app.get('/api/categories', (req, res) => {
  const categories = state.categories.map((c) => {
    const items = state.products.filter((p) => p.category === c.slug);
    return { ...c, count: items.length, image: (items[0] && items[0].images[0]) || null };
  });
  res.json({ categories });
});

app.get('/api/products', (req, res) => {
  const f = {
    category: req.query.category || null,
    q: (req.query.q || '').trim() || null,
    material: parseList(req.query.material),
    size: parseList(req.query.size),
    model: parseList(req.query.model),
    availability: parseList(req.query.availability),
    min: req.query.min !== undefined && req.query.min !== '' ? Number(req.query.min) : null,
    max: req.query.max !== undefined && req.query.max !== '' ? Number(req.query.max) : null
  };
  const facetBase = state.products.filter((p) => (!f.category || p.category === f.category) && (!f.q || matchesQuery(p, f.q)));
  const filtered = sortProducts(applyFilters(state.products, f), req.query.sort || 'featured');
  const perPage = Math.min(Math.max(Number(req.query.perPage) || 12, 1), 48);
  const page = Math.max(Number(req.query.page) || 1, 1);
  const start = (page - 1) * perPage;
  const count = (key) => [...new Set(facetBase.map((p) => p[key]))].sort();
  const priced = facetBase.filter((p) => p.model === 'buy').map((p) => p.price);
  res.json({
    items: filtered.slice(start, start + perPage),
    total: filtered.length,
    page,
    pages: Math.max(Math.ceil(filtered.length / perPage), 1),
    perPage,
    query: f.q,
    category: f.category ? { slug: f.category, name: categoryName(f.category) } : null,
    facets: {
      categories: state.categories.map((c) => ({ slug: c.slug, name: c.name, count: facetBase.filter((p) => p.category === c.slug).length })),
      materials: count('material'),
      sizes: ['Compact', 'Standard', 'Grand'].filter((s) => facetBase.some((p) => p.sizeClass === s)),
      models: ['buy', 'enquiry'].filter((m) => facetBase.some((p) => p.model === m)),
      availability: count('availability'),
      price: { min: priced.length ? Math.min(...priced) : 0, max: priced.length ? Math.max(...priced) : 0 }
    }
  });
});

app.get('/api/products/:slug', (req, res) => {
  const product = state.products.find((p) => p.slug === req.params.slug);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  const related = state.products.filter((p) => p.category === product.category && p.slug !== product.slug).slice(0, 4);
  res.json({ product, related });
});

app.get('/api/suggest', (req, res) => {
  const q = (req.query.q || '').trim().toLowerCase();
  if (!q) return res.json({ products: [], categories: [] });
  const products = state.products.filter((p) => matchesQuery(p, q)).slice(0, 5).map((p) => ({ slug: p.slug, name: p.name }));
  const categories = state.categories.filter((c) => c.name.toLowerCase().includes(q)).slice(0, 3);
  res.json({ products, categories });
});

app.post('/api/quotes', async (req, res) => {
  const b = req.body || {};
  const missing = [];
  if (!String(b.name || '').trim()) missing.push('name');
  if (!isEmail(b.email)) missing.push('email');
  if (!String(b.country || '').trim()) missing.push('country');
  if (!Number(b.quantity) || Number(b.quantity) < 1) missing.push('quantity');
  if (!String(b.productName || b.productSlug || b.productLink || b.piece || '').trim()) missing.push('piece');
  if (missing.length) return res.status(400).json({ error: 'Some required details are missing', fields: missing });

  const quote = {
    reference: reference('Q'),
    productSlug: b.productSlug || '',
    productName: b.productName || b.piece || '',
    productLink: b.productLink || '',
    size: b.size || '',
    wood: b.wood || '',
    finish: b.finish || '',
    quantity: Number(b.quantity),
    country: b.country,
    budget: b.budget || '',
    timeline: b.timeline || '',
    name: b.name.trim(),
    email: b.email.trim(),
    phone: b.phone || '',
    notes: b.notes || '',
    createdAt: new Date()
  };
  state.quotes.push(quote);
  if (state.db === 'mongo') {
    try { await models.Quote.create(quote); } catch (e) { console.error('[quote] save failed', e.message); }
  }
  res.status(201).json({ ok: true, reference: quote.reference });
});

app.post('/api/orders', async (req, res) => {
  const b = req.body || {};
  const items = Array.isArray(b.items) ? b.items : [];
  const missing = [];
  if (!items.length) missing.push('items');
  if (!String(b.name || '').trim()) missing.push('name');
  if (!isEmail(b.email)) missing.push('email');
  if (!String(b.country || '').trim()) missing.push('country');
  if (missing.length) return res.status(400).json({ error: 'Some required details are missing', fields: missing });

  const priced = [];
  for (const line of items) {
    const p = state.products.find((x) => x.slug === line.slug);
    if (!p || p.model !== 'buy') continue;
    const quantity = Math.min(Math.max(Number(line.quantity) || 1, 1), 20);
    priced.push({ slug: p.slug, name: p.name, price: p.price, quantity });
  }
  if (!priced.length) return res.status(400).json({ error: 'No orderable items in the cart', fields: ['items'] });
  const total = priced.reduce((sum, l) => sum + l.price * l.quantity, 0);
  const order = {
    reference: reference('ORD'),
    items: priced,
    total,
    name: b.name.trim(),
    email: b.email.trim(),
    phone: b.phone || '',
    country: b.country,
    notes: b.notes || '',
    createdAt: new Date()
  };
  state.orders.push(order);
  if (state.db === 'mongo') {
    try { await models.Order.create(order); } catch (e) { console.error('[order] save failed', e.message); }
  }
  res.status(201).json({ ok: true, reference: order.reference, total, items: priced });
});

app.get('/api/quotes/:reference', async (req, res) => {
  const reference = String(req.params.reference || '').toUpperCase();
  let quote = state.quotes.find((q) => q.reference === reference);
  if (!quote && state.db === 'mongo') {
    try { quote = await models.Quote.findOne({ reference }).lean(); } catch (e) { quote = null; }
  }
  if (!quote) return res.status(404).json({ error: 'No quote request with that reference' });
  res.json({
    reference: quote.reference,
    createdAt: quote.createdAt,
    productSlug: quote.productSlug || '',
    productName: quote.productName || '',
    quantity: quote.quantity,
    country: quote.country,
    status: 'received'
  });
});

app.get('/api/orders/:reference', async (req, res) => {
  const reference = String(req.params.reference || '').toUpperCase();
  let order = state.orders.find((o) => o.reference === reference);
  if (!order && state.db === 'mongo') {
    try { order = await models.Order.findOne({ reference }).lean(); } catch (e) { order = null; }
  }
  if (!order) return res.status(404).json({ error: 'No order request with that reference' });
  res.json({
    reference: order.reference,
    createdAt: order.createdAt,
    total: order.total,
    items: (order.items || []).map((i) => ({ slug: i.slug, name: i.name, quantity: i.quantity })),
    status: 'received'
  });
});

// one-off maintenance: drop the verification records created while testing this build
app.post('/api/maintenance/purge-test-data', async (req, res) => {
  const emails = ['test@example.com', 'tester@example.com'];
  const before = { quotes: state.quotes.length, orders: state.orders.length };
  state.quotes = state.quotes.filter((q) => !emails.includes(q.email));
  state.orders = state.orders.filter((o) => !emails.includes(o.email));
  let removed = { quotes: before.quotes - state.quotes.length, orders: before.orders - state.orders.length };
  if (state.db === 'mongo') {
    const q = await models.Quote.deleteMany({ email: { $in: emails } });
    const o = await models.Order.deleteMany({ email: { $in: emails } });
    removed = { quotes: q.deletedCount || 0, orders: o.deletedCount || 0 };
  }
  res.json({ ok: true, removed });
});

// ---------- static client ----------
app.use('/img', express.static(path.join(CLIENT_DIR, 'img'), { maxAge: '30d', immutable: true }));
app.use('/fonts', express.static(path.join(CLIENT_DIR, 'fonts'), { maxAge: '30d', immutable: true }));
app.use(express.static(CLIENT_DIR, { maxAge: '1h', index: false }));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(CLIENT_DIR, 'index.html'), (err) => { if (err) next(err); });
});

connectDb().finally(() => {
  app.listen(PORT, () => console.log('[server] listening on %d (db: %s)', PORT, state.db));
});
