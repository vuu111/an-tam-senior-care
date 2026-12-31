import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  HeartPulse,
  Images,
  LayoutGrid,
  Maximize2,
  Rows3,
  Search,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';
import PhotoLightbox from '../components/PhotoLightbox';
import { ScrollToTopButton, useBiDirectionalReveal } from '../components/PageTransition';
import { CATEGORY_LABEL_MAP, GALLERY_CATEGORIES, GALLERY_ITEMS } from '../data/galleryData';

export default function GalleryPage() {
  const { user } = useAuth();
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState('masonry');
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const counts = useMemo(() => {
    const map = { all: GALLERY_ITEMS.length };
    GALLERY_ITEMS.forEach((item) => {
      map[item.category] = (map[item.category] || 0) + 1;
    });
    return map;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GALLERY_ITEMS.filter((item) => {
      const matchCat = category === 'all' || item.category === category;
      if (!matchCat) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q) ||
        (CATEGORY_LABEL_MAP[item.category] || '').toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  useBiDirectionalReveal([category, viewMode, filtered.length]);

  return (
    <div className="gal-page">
      {/* Sticky Minimal Header */}
      <header className="gal-nav">
        <div className="gal-nav-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Link to="/welcome" className="btn btn-secondary btn-sm">
              <ArrowLeft size={15} /> Trang chủ
            </Link>
            <Link to="/welcome" style={{ display: 'inline-flex', alignItems: 'center', gap: 9, fontWeight: 700 }}>
              <span
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #0f766e, #248a9c)',
                  color: '#fff',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <HeartPulse size={17} />
              </span>
              <span style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 18 }}>
                An Tâm Gallery
              </span>
            </Link>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ThemeToggle />
            <Link to={user ? '/dashboard' : '/login'} className="btn btn-primary btn-sm">
              {user ? 'Bảng điều khiển' : 'Đăng nhập'} <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </header>

      {/* Editorial Hero */}
      <section className="gal-hero">
        <div className="gal-hero-inner">
          <div className="gal-hero-eyebrow">
            <Images size={14} /> Kho hình thư viện An Tâm
          </div>
          <h1>
            Lưu giữ từng <em>khoảnh khắc</em> bình yên
          </h1>
          <p>
            Bộ sưu tập {GALLERY_ITEMS.length} hình ảnh thực tế về ca chăm sóc hàng ngày, vận động
            phục hồi, niềm vui gia đình và kết nối trực tuyến của An Tâm Senior Care. Nhấn vào từng
            bức ảnh để mở trình xem toàn màn hình hoặc tải về.
          </p>
          <div className="gal-stats-inline">
            <span>
              <strong>{GALLERY_ITEMS.length}</strong> Hình ảnh HD
            </span>
            <span>
              <strong>{GALLERY_CATEGORIES.length - 1}</strong> Chủ đề chọn lọc
            </span>
            <span>
              <strong>← / →</strong> Điều hướng phím tắt
            </span>
          </div>
        </div>
      </section>

      {/* Filter Toolbar & Gallery Grid */}
      <main className="gal-body">
        <div className="gal-filter-bar" role="tablist" aria-label="Lọc theo chủ đề">
          {GALLERY_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={category === cat.id}
              className={`gal-pill ${category === cat.id ? 'active' : ''}`}
              onClick={() => {
                setCategory(cat.id);
                setLightboxIdx(null);
              }}
            >
              <span>{cat.label}</span>
              <span className="gal-pill-count">{counts[cat.id] || 0}</span>
            </button>
          ))}
        </div>

        <div className="gal-controls">
          <div className="gal-search-wrap">
            <Search size={16} />
            <input
              type="search"
              className="gal-search-input"
              placeholder="Tìm ảnh: trà sáng, công viên, gia đình, yoga..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Tìm kiếm trong thư viện ảnh"
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Đang hiển thị <strong style={{ color: 'var(--primary-dark)' }}>{filtered.length}</strong> ảnh
            </span>
            <div className="gal-view-toggle" role="group" aria-label="Chế độ hiển thị">
              <button
                type="button"
                className={`gal-view-btn ${viewMode === 'masonry' ? 'active' : ''}`}
                onClick={() => setViewMode('masonry')}
              >
                <Rows3 size={14} /> Nghệ thuật
              </button>
              <button
                type="button"
                className={`gal-view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
              >
                <LayoutGrid size={14} /> Lưới đều
              </button>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="gal-empty">
            <Sparkles size={28} style={{ color: 'var(--primary)', marginBottom: 10 }} />
            <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 6 }}>
              Không tìm thấy hình ảnh phù hợp
            </div>
            <p style={{ margin: '0 0 16px' }}>
              Thử chọn chủ đề “Tất cả” hoặc xóa từ khóa tìm kiếm để xem toàn bộ kho ảnh.
            </p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setCategory('all');
                setQuery('');
              }}
            >
              Hiển thị tất cả {GALLERY_ITEMS.length} ảnh
            </button>
          </div>
        ) : (
          <div
            key={`${category}-${viewMode}`}
            className={viewMode === 'masonry' ? 'gal-masonry' : 'gal-grid'}
          >
            {filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className={`gal-card gal-tile-anim ${item.aspect}`}
                style={{ '--d': `${Math.min(idx, 8) * 55}ms` }}
                onClick={() => setLightboxIdx(idx)}
              >
                <span className="xc-photo-badge">{CATEGORY_LABEL_MAP[item.category]}</span>
                <span className="xc-photo-zoom" aria-hidden="true">
                  <Maximize2 size={15} />
                </span>
                <img src={item.src} alt={item.title} loading="lazy" />
                <div className="gal-card-overlay">
                  <strong>{item.title}</strong>
                  <span>{item.subtitle}</span>
                  <div className="gal-card-meta">{item.tag}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </main>

      <PhotoLightbox
        items={filtered}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onSelect={setLightboxIdx}
      />

      <ScrollToTopButton />
    </div>
  );
}
