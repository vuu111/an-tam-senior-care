import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Download, X } from 'lucide-react';
import { CATEGORY_LABEL_MAP } from '../data/galleryData';

export default function PhotoLightbox({ items, activeIndex, onClose, onSelect }) {
  const thumbRowRef = useRef(null);
  const isOpen = activeIndex !== null && activeIndex >= 0 && items[activeIndex];
  const photo = isOpen ? items[activeIndex] : null;

  const goPrev = () => {
    if (!items.length) return;
    onSelect((activeIndex - 1 + items.length) % items.length);
  };

  const goNext = () => {
    if (!items.length) return;
    onSelect((activeIndex + 1) % items.length);
  };

  useEffect(() => {
    if (!isOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, activeIndex, items.length]);

  useEffect(() => {
    if (!isOpen || !thumbRowRef.current) return;
    const activeThumb = thumbRowRef.current.querySelector('.lb-thumb.active');
    if (activeThumb) {
      activeThumb.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [isOpen, activeIndex]);

  if (!isOpen || !photo) return null;

  const counterText = `${String(activeIndex + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
  const catLabel = CATEGORY_LABEL_MAP[photo.category] || 'Thư viện';

  return (
    <div className="lb-backdrop" role="dialog" aria-modal="true" aria-label={photo.title} onClick={onClose}>
      <div className="lb-topbar" onClick={(e) => e.stopPropagation()}>
        <div className="lb-counter">
          <span>{counterText}</span>
          <span className="lb-cat-badge">{catLabel}</span>
        </div>

        <div className="lb-actions">
          <a
            href={photo.src}
            download={`${photo.id || 'an-tam-photo'}.jpg`}
            className="lb-icon-btn"
            aria-label="Tải ảnh xuống"
            title="Tải ảnh xuống"
          >
            <Download size={17} />
          </a>
          <button type="button" className="lb-icon-btn" onClick={onClose} aria-label="Đóng ảnh" title="Đóng (Esc)">
            <X size={19} />
          </button>
        </div>
      </div>

      <div className="lb-stage" onClick={(e) => e.stopPropagation()}>
        {items.length > 1 && (
          <button
            type="button"
            className="lb-nav-btn prev"
            onClick={goPrev}
            aria-label="Ảnh trước"
            title="Ảnh trước (←)"
          >
            <ChevronLeft size={24} />
          </button>
        )}

        <figure className="lb-figure">
          <img key={photo.src} src={photo.src} alt={photo.title} className="lb-img" />
          <figcaption className="lb-caption">
            <h3>{photo.title}</h3>
            <p>{photo.story || photo.subtitle}</p>
          </figcaption>
        </figure>

        {items.length > 1 && (
          <button
            type="button"
            className="lb-nav-btn next"
            onClick={goNext}
            aria-label="Ảnh tiếp theo"
            title="Ảnh tiếp (→)"
          >
            <ChevronRight size={24} />
          </button>
        )}
      </div>

      {items.length > 1 && (
        <div className="lb-thumbs" ref={thumbRowRef} onClick={(e) => e.stopPropagation()}>
          {items.map((item, idx) => (
            <button
              key={item.id || item.src}
              type="button"
              className={`lb-thumb ${idx === activeIndex ? 'active' : ''}`}
              onClick={() => onSelect(idx)}
              aria-label={`Xem ${item.title}`}
            >
              <img src={item.src} alt={item.title} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
