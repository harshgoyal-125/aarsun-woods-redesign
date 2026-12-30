import React, { useState } from 'react';

export default function Gallery({ images, name }) {
  const [active, setActive] = useState(0);
  const current = images[active] || images[0];

  return (
    <div className="gallery">
      <div className="gallery-main">
        <img src={current.src} alt={current.alt || name} width="1000" height="1000" decoding="async" />
      </div>
      {images.length > 1 && (
        <ul className="gallery-thumbs">
          {images.map((img, i) => (
            <li key={img.src}>
              <button
                type="button"
                className={`thumb ${i === active ? 'thumb--active' : ''}`}
                onClick={() => setActive(i)}
                aria-label={`Show photo ${i + 1} of ${images.length}`}
                aria-pressed={i === active}
              >
                <img src={img.src} alt="" width="200" height="200" loading="lazy" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
