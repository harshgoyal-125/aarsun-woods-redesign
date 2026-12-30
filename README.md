# Aarsun Woods — redesign concept (MERN)

An unofficial redesign concept for [aarsunwoods.com](https://aarsunwoods.com/), the Saharanpur workshop that makes
hand-carved mandirs, sofas, swings, beds, dining sets, doors and partitions.

This is a concept piece: it is not affiliated with, operated by, or endorsed by Aarsun Woods Private Limited. Product
names and photography belong to Aarsun Woods.

## Stack

- **Frontend:** React 18 + Vite, client-side routing, self-hosted Cormorant Garamond and Inter woff2 fonts.
- **Backend:** Node.js + Express, MongoDB via Mongoose (single Render web service serves the built client and the API).
- **Data:** 50 products sampled from the live catalogue across 10 categories, seeded into MongoDB on first boot from
  `server/data/catalogue.json`. If MongoDB is not configured the API serves the same catalogue from memory.

## What it fixes (against the original store's teardown list)

1. One contact affordance (header link + mobile tab), one z-index plan, space reserved for the mobile bottom bar.
2. Search with a real no-results state ("No results for X", suggestions, category links); the URL is never rewritten.
3. A Get Quote form that saves a quote request: product/link, size, wood, finish, quantity, country, budget, timeline.
4. One listing template everywhere, with price/size/material/availability filters, sort, price and add-to-cart on the card.
5. One price component (`Price.jsx`): now, was, discount, tax note, identical on listing and product page.
6. One purchase model per product: priced with add-to-cart, or clearly marked enquiry-only, and filterable as such.
7. Product pages with a written description and a real specs block: dimensions, wood, finish, weight, lead time,
   shipping and duties, customisation, product code.
8. Mobile product page: price and a sticky add-to-cart / enquire bar within the first screen.
9. No global review block; no invented reviews. Per-product craft notes instead.
10. Footer with real links (mailto, original site) and no payment marks, because no payment is taken.
11. Brand-styled buttons and links throughout.
12. Accessible basics: real labels, 16px body text, 44px tap targets, visible focus states, skip link.
13. Homepage: one label per tile, rows that fill, product cards with prices in the body.
14. One nav row, Shop all first.
15. No added watermark; the source photography's own small corner mark is left as it is.

## Local development

```bash
npm install
npm --prefix client install
npm run build
MONGO_URI="mongodb+srv://..." npm start      # http://localhost:8080
```

Environment variables: `MONGO_URI`, or `MONGO_USER` + `MONGO_PASS` + `MONGO_HOST` + `MONGO_DB` (the app composes the
Atlas URI), and `PORT`.

## API

- `GET /api/health`
- `GET /api/categories`
- `GET /api/products?category=&q=&material=&size=&model=&availability=&min=&max=&sort=&page=&perPage=`
- `GET /api/products/:slug`
- `GET /api/suggest?q=`
- `POST /api/quotes`, `POST /api/orders`
