export const inr = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(n) || 0);

export const plainInr = (n) => new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Number(n) || 0);

export const discount = (price, was) => {
  if (!was || !price || was <= price) return 0;
  return Math.round(((was - price) / was) * 100);
};

export const categoryLabel = (slug) =>
  ({
    mandir: 'Mandirs & Temples',
    sofas: 'Sofa Sets',
    swings: 'Swings & Jhulas',
    beds: 'Beds',
    dining: 'Dining',
    doors: 'Doors',
    partitions: 'Partitions & Dividers',
    chairs: 'Chairs',
    storage: 'Storage & Dressers',
    tables: 'Tables & Decor'
  }[slug] || slug);

export const modelLabel = (model) => (model === 'buy' ? 'Add to cart' : 'Price on enquiry');
