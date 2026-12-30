const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  id: Number,
  slug: { type: String, index: true, unique: true },
  name: String,
  code: String,
  category: String,
  room: String,
  price: Number,
  regularPrice: Number,
  onSale: Boolean,
  model: String,
  availability: String,
  sizeClass: String,
  material: String,
  finish: String,
  dimensions: String,
  weight: String,
  leadTime: String,
  shipping: String,
  taxNote: String,
  description: String,
  blurb: String,
  craft: [String],
  customisation: [String],
  images: [{ src: String, alt: String }],
  sourceUrl: String
}, { strict: false, minimize: false });

const QuoteSchema = new mongoose.Schema({
  reference: { type: String, index: true },
  productSlug: String,
  productName: String,
  productLink: String,
  size: String,
  wood: String,
  finish: String,
  quantity: Number,
  country: String,
  budget: String,
  timeline: String,
  name: String,
  email: String,
  phone: String,
  notes: String,
  createdAt: { type: Date, default: Date.now }
});

const OrderSchema = new mongoose.Schema({
  reference: { type: String, index: true },
  items: [{ slug: String, name: String, price: Number, quantity: Number }],
  total: Number,
  name: String,
  email: String,
  phone: String,
  country: String,
  notes: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = {
  Product: mongoose.model('Product', ProductSchema),
  Quote: mongoose.model('Quote', QuoteSchema),
  Order: mongoose.model('Order', OrderSchema)
};
