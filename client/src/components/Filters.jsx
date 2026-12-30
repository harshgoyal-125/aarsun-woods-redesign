import React from 'react';

const SIZES = [
  { key: 'Compact', label: 'Compact' },
  { key: 'Standard', label: 'Standard' },
  { key: 'Grand', label: 'Grand' }
];
const MODELS = [
  { key: 'buy', label: 'Add to cart' },
  { key: 'enquiry', label: 'Enquire only' }
];
const PRICE_RANGES = [
  { label: 'Under ₹25,000', min: 0, max: 25000 },
  { label: '₹25,000 – ₹1,00,000', min: 25000, max: 100000 },
  { label: '₹1,00,000 – ₹2,00,000', min: 100000, max: 200000 },
  { label: 'Above ₹2,00,000', min: 200000, max: '' }
];

function Group({ legend, children }) {
  return (
    <fieldset className="filter-group">
      <legend>{legend}</legend>
      <div className="filter-options">{children}</div>
    </fieldset>
  );
}

function Check({ checked, onChange, label, count }) {
  return (
    <label className="check">
      <input type="checkbox" checked={checked} onChange={onChange} />
      <span>{label}</span>
      {count !== undefined && <span className="check-count">{count}</span>}
    </label>
  );
}

export default function Filters({ facets, value, onToggle, onPrice, onClear, activeCount }) {
  const priceActive = (min, max) => String(value.min ?? '') === String(min) && String(value.max ?? '') === String(max);

  return (
    <div className="filters">
      <div className="filters-head">
        <h2>Filters</h2>
        {activeCount > 0 && (
          <button type="button" className="link-btn" onClick={onClear}>
            Clear all ({activeCount})
          </button>
        )}
      </div>

      <Group legend="Price">
        <div className="price-range">
          {PRICE_RANGES.map((r) => (
            <button
              key={r.label}
              type="button"
              className={`chip ${priceActive(r.min, r.max) ? 'chip--active' : ''}`}
              aria-pressed={priceActive(r.min, r.max)}
              onClick={() => onPrice(r.min, r.max)}
            >
              {r.label}
            </button>
          ))}
        </div>
        <div className="range-inputs">
          <label>
            <span className="sr-only">Minimum price in rupees</span>
            <input
              type="number"
              inputMode="numeric"
              min="0"
              placeholder="Min ₹"
              value={value.min ?? ''}
              onChange={(e) => onPrice(e.target.value, value.max ?? '')}
            />
          </label>
          <span aria-hidden="true">–</span>
          <label>
            <span className="sr-only">Maximum price in rupees</span>
            <input
              type="number"
              inputMode="numeric"
              min="0"
              placeholder="Max ₹"
              value={value.max ?? ''}
              onChange={(e) => onPrice(value.min ?? '', e.target.value)}
            />
          </label>
        </div>
      </Group>

      {facets.models.length > 0 && (
        <Group legend="Purchase">
          {MODELS.filter((m) => facets.models.includes(m.key)).map((m) => (
            <Check key={m.key} label={m.label} checked={value.model.includes(m.key)} onChange={() => onToggle('model', m.key)} />
          ))}
        </Group>
      )}

      <Group legend="Size">
        {SIZES.filter((s) => facets.sizes.includes(s.key)).map((s) => (
          <Check key={s.key} label={s.label} checked={value.size.includes(s.key)} onChange={() => onToggle('size', s.key)} />
        ))}
      </Group>

      <Group legend="Material">
        {facets.materials.map((m) => (
          <Check key={m} label={m} checked={value.material.includes(m)} onChange={() => onToggle('material', m)} />
        ))}
      </Group>

      <Group legend="Availability">
        {facets.availability.map((a) => (
          <Check
            key={a}
            label={a}
            checked={value.availability.includes(a)}
            onChange={() => onToggle('availability', a)}
          />
        ))}
      </Group>
    </div>
  );
}
