import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Download,
  HeartPulse,
  Menu,
  Play,
  Smartphone,
  X,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';
import api from '../api/client';
import VideoShowcase from '../components/VideoShowcase';
import { APP_CONFIG } from '../config/appLinks';
import '../styles/landing.css';

const FEATURES = [
  {
    id: 'shifts',
    num: '01',
    tabTitle: 'Ca hỗ trợ & Checklist',
    headline: 'Điều phối rõ ràng, xác nhận từng công việc.',
    desc: 'Phân ca sáng, chiều, tối, đêm theo từng người cao tuổi. Người chăm sóc nhận ca trên điện thoại hoặc web, tích hoàn thành từng đầu việc và ghi chú bàn giao cuối ca.',
    image: '/images/shift-care.jpg',
    overlayLabel: 'Ca sáng · Cụ Nguyễn Văn An',
    overlayMetric: '5 / 5 việc hoàn thành',
    bullets: [
      'Tự động tính tỷ lệ hoàn thành theo ca và theo tuần',
      'Xác nhận giờ nhận ca, bắt đầu và bàn giao rõ ràng',
      'Đồng bộ tức thì giữa Web quản trị và App Android',
    ],
  },
  {
    id: 'logs',
    num: '02',
    tabTitle: 'Nhật ký sinh hiệu',
    headline: 'Mọi chỉ số sức khỏe được lưu giữ cẩn trọng.',
    desc: 'Ghi nhận huyết áp, nhịp tim, nhiệt độ, đường huyết, SpO2, bữa ăn, lượng nước và giấc ngủ sau mỗi ca. Gắn cờ đỏ tự động với các nhật ký cần theo dõi thêm.',
    image: '/images/vitals-journal.jpg',
    overlayLabel: 'Chỉ số gần nhất · 10:30 hôm nay',
    overlayMetric: '122 / 78 mmHg · 98% SpO2',
    bullets: [
      'Theo dõi tuân thủ uống thuốc hàng ngày',
      'Ghi chú tâm trạng và thói quen ăn uống chi tiết',
      'Gia đình bấm xác nhận đã xem và gửi lời nhắn cảm ơn',
    ],
  },
  {
    id: 'requests',
    num: '03',
    tabTitle: 'Yêu cầu gia đình',
    headline: 'Lắng nghe từng lời dặn dò từ người thân.',
    desc: 'Gia đình gửi trực tiếp yêu cầu về chế độ ăn, thuốc men, vận động hoặc gọi video với mức độ ưu tiên. Điều dưỡng tiếp nhận và phản hồi minh bạch ngay trên hệ thống.',
    image: '/images/family-connect.jpg',
    overlayLabel: 'Yêu cầu · Theo dõi đường huyết',
    overlayMetric: 'Đã tiếp nhận · Đang xử lý',
    bullets: [
      'Phân loại ưu tiên: Thấp, Trung bình, Cao, Khẩn cấp',
      'Lịch sử phản hồi lưu giữ đầy đủ giữa gia đình & điều dưỡng',
      'Giảm thất lạc tin nhắn qua nhiều nhóm chat rời rạc',
    ],
  },
  {
    id: 'reports',
    num: '04',
    tabTitle: 'Báo cáo sức khỏe',
    headline: 'Góc nhìn toàn diện trong từng báo cáo.',
    desc: 'Hệ thống tổng hợp biểu đồ xu hướng 7–30 ngày về huyết áp, nhịp tim, tỷ lệ hoàn thành ca và tuân thủ thuốc. Sẵn sàng in báo cáo chuyên nghiệp gửi gia đình hoặc bác sĩ.',
    image: '/images/hero-care.jpg',
    overlayLabel: 'Báo cáo 14 ngày · An Tâm Care',
    overlayMetric: '91% ca hoàn thành · 100% đúng thuốc',
    bullets: [
      'Phân quyền chặt chẽ: gia đình chỉ xem hồ sơ người thân',
      'Biểu đồ huyết áp, nhịp tim, tâm trạng trực quan',
      'Hỗ trợ in báo cáo sạch đẹp trực tiếp từ trình duyệt',
    ],
  },
];

function CountUp({ end, suffix = '', pad = 0 }) {
  const [val, setVal] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = document.getElementById(`cnt-${end}-${suffix}`);
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setStarted(true);
          io.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [end, suffix]);

  useEffect(() => {
    if (!started) return;
    const duration = 1100;
    const start = performance.now();
    let raf;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setVal(Math.round(end * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [started, end]);

  const formatted = pad > 0 ? String(val).padStart(pad, '0') : String(val);
  return (
    <span id={`cnt-${end}-${suffix}`}>
      {formatted}
      {suffix}
    </span>
  );
}

export default function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [apkModalOpen, setApkModalOpen] = useState(false);
  const [remoteApkUrl, setRemoteApkUrl] = useState(APP_CONFIG.apkUrl);

  useEffect(() => {
    let rafId = null;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 48);
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setScrollPct(max > 0 ? Math.min(100, Math.round((y / max) * 100)) : 0);
        // Subtle parallax shift for hero backdrop
        const py = Math.min(y * 0.24, 140);
        document.documentElement.style.setProperty('--hero-py', `${py.toFixed(1)}px`);
        rafId = null;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const els = document.querySelectorAll('.sq-reveal, [data-anim]');
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in-view'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
          } else if (entry.boundingClientRect.top > window.innerHeight * 0.98) {
            // Reset only when scrolled completely back above so scrolling down replays smoothly
            entry.target.classList.remove('in-view');
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [activeTab]);

  useEffect(() => {
    api
      .get('/app/info')
      .then((res) => {
        if (res.data?.data?.apkUrl) setRemoteApkUrl(res.data.data.apkUrl);
      })
      .catch(() => {});
  }, []);

  const resolvedApkUrl = remoteApkUrl || '';
  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : APP_CONFIG.webUrl;
  const qrValue = resolvedApkUrl
    ? resolvedApkUrl.startsWith('http')
      ? resolvedApkUrl
      : `${currentOrigin}${resolvedApkUrl}`
    : `${currentOrigin}/welcome#tai-app`;

  const currentFeature = FEATURES[activeTab];

  const handleDownloadClick = () => {
    if (resolvedApkUrl) {
      window.open(resolvedApkUrl, '_blank', 'noopener,noreferrer');
    } else {
      setApkModalOpen(true);
    }
  };

  return (
    <div className="sq-root">
      <div className="sq-scroll-bar" style={{ width: `${scrollPct}%` }} />
      {/* Top Navbar */}
      <header className={`sq-nav ${scrolled ? 'scrolled' : ''}`}>
        <a href="#top" className="sq-brand">
          <span className="sq-brand-mark">
            <HeartPulse size={15} />
          </span>
          <span>AN TÂM</span>
        </a>

        <nav className="sq-nav-links">
          <a href="#gioi-thieu" className="sq-nav-link">
            Giới thiệu
          </a>
          <a href="#tinh-nang" className="sq-nav-link">
            Tính năng
          </a>
          <a href="#video" className="sq-nav-link">
            Video
          </a>
          <a href="#tai-app" className="sq-nav-link">
            Tải APK
          </a>
          <a href="#vai-tro" className="sq-nav-link">
            Vai trò
          </a>
        </nav>

        <div className="sq-nav-actions">
          <ThemeToggle variant="landing" />
          {user ? (
            <Link
              to="/dashboard"
              className={`sq-btn sq-btn-sm ${scrolled ? 'sq-btn-dark' : 'sq-btn-light'}`}
            >
              Vào bảng điều khiển <ArrowRight size={14} />
            </Link>
          ) : (
            <>
              <Link to="/login" className="sq-nav-link">
                Đăng nhập
              </Link>
              <Link
                to="/login"
                className={`sq-btn sq-btn-sm ${scrolled ? 'sq-btn-dark' : 'sq-btn-light'}`}
              >
                Bắt đầu ngay
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="sq-nav-mobile-btn"
          onClick={() => setMenuOpen(true)}
          aria-label="Mở menu"
        >
          <Menu size={24} />
        </button>
      </header>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="sq-mobile-drawer">
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="sq-brand">
                <span className="sq-brand-mark">
                  <HeartPulse size={15} />
                </span>
                AN TÂM
              </span>
              <button
                type="button"
                className="sq-icon-circle"
                onClick={() => setMenuOpen(false)}
                aria-label="Đóng menu"
              >
                <X size={20} />
              </button>
            </div>
            <div className="sq-mobile-drawer-links">
              <a href="#gioi-thieu" onClick={() => setMenuOpen(false)}>
                Giới thiệu
              </a>
              <a href="#tinh-nang" onClick={() => setMenuOpen(false)}>
                Tính năng
              </a>
              <a href="#video" onClick={() => setMenuOpen(false)}>
                Phim giới thiệu
              </a>
              <a href="#tai-app" onClick={() => setMenuOpen(false)}>
                Tải APK Android
              </a>
              <a href="#vai-tro" onClick={() => setMenuOpen(false)}>
                Vai trò sử dụng
              </a>
            </div>
          </div>
          <div style={{ display: 'grid', gap: 12 }}>
            <ThemeToggle variant="landing" showLabel />
            <Link
              to={user ? '/dashboard' : '/login'}
              className="sq-btn sq-btn-light"
              onClick={() => setMenuOpen(false)}
            >
              {user ? 'Vào bảng điều khiển' : 'Đăng nhập hệ thống'}
            </Link>
            <button
              type="button"
              className="sq-btn sq-btn-outline-light"
              onClick={() => {
                setMenuOpen(false);
                handleDownloadClick();
              }}
            >
              <Download size={15} /> Tải app Android APK
            </button>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section id="top" className="sq-hero">
        <div className="sq-hero-parallax">
          <img
            src="/images/hero-care.jpg"
            alt="Điều dưỡng chăm sóc người cao tuổi trong không gian ngập nắng"
            className="sq-hero-bg"
          />
        </div>
        <div className="sq-hero-scrim" />

        <div className="sq-container sq-hero-inner">
          <div className="sq-hero-stagger">
            <div className="sq-eyebrow">An Tâm Senior Care · Web & Android</div>
            <h1 className="sq-hero-title">
              Chăm sóc tận tâm,
              <br />
              <em>hiện diện</em> từng khoảnh khắc.
            </h1>
            <p className="sq-hero-sub">
              Nền tảng quản lý ca hỗ trợ sinh hoạt, điều dưỡng phụ trách, nhật ký sinh hiệu và kết nối
              gia đình — được thiết kế tối giản, rõ ràng và đồng bộ trực tiếp giữa Website và ứng
              dụng Android.
            </p>
            <div className="sq-hero-cta">
              <Link to={user ? '/dashboard' : '/login'} className="sq-btn sq-btn-light">
                {user ? 'Mở bảng điều khiển' : 'Vào hệ thống web'} <ArrowRight size={15} />
              </Link>
              <a href="#tai-app" className="sq-btn sq-btn-outline-light">
                <Download size={15} /> Tải APK Android
              </a>
              <a href="#video" className="sq-btn sq-btn-outline-light">
                <Play size={14} /> Xem phim giới thiệu
              </a>
            </div>
          </div>

          <div className="sq-hero-meta">
            <div className="sq-hero-meta-item">
              <strong>24/7</strong>
              <span>Nhật ký & theo dõi</span>
            </div>
            <div className="sq-hero-meta-item">
              <strong>03 Vai trò</strong>
              <span>Quản lý · Điều dưỡng · Gia đình</span>
            </div>
            <div className="sq-hero-meta-item">
              <strong>v{APP_CONFIG.version}</strong>
              <span>React Native Android</span>
            </div>
          </div>
        </div>
        <a href="#gioi-thieu" className="sq-scroll-cue" aria-label="Cuộn xuống">
          <span>Khám phá</span>
          <ArrowDown size={14} />
        </a>
      </section>

      {/* Editorial Manifesto */}
      <section id="gioi-thieu" className="sq-section sq-reveal">
        <div className="sq-container">
          <div className="sq-manifesto-grid">
            <div data-anim="left">
              <div className="sq-eyebrow" style={{ color: 'var(--sq-muted)' }}>
                Triết lý thiết kế
              </div>
              <h2 className="sq-display">
                Mọi sự <em>an tâm</em> đều bắt đầu từ tính minh bạch.
              </h2>
            </div>
            <div data-anim="right" style={{ '--d': '140ms' }}>
              <p className="sq-lead">
                Chăm sóc người thân lớn tuổi không nên bị phân mảnh trong những cuốn sổ tay rời rạc
                hay các tin nhắn trôi mất mỗi ngày. <strong>An Tâm Senior Care</strong> gom trọn
                lịch phân ca, checklist công việc, chỉ số sinh hiệu và lời dặn của gia đình vào một
                không gian tinh gọn, dễ đọc và tức thì.
              </p>
              <p className="sq-lead" style={{ marginBottom: 32 }}>
                Dữ liệu từ ứng dụng di động Android của điều dưỡng và cổng thông tin Website của gia
                đình cùng kết nối về một máy chủ REST API (Node.js · Express · MongoDB Atlas), đảm
                bảo mọi cập nhật đều chính xác theo thời gian thực.
              </p>
              <Link to={user ? '/dashboard' : '/login'} className="sq-btn sq-btn-dark">
                Trải nghiệm ngay <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>

          <div className="sq-stats-strip">
            <div data-anim="up" style={{ '--d': '0ms' }}>
              <div className="sq-stat-num"><CountUp end={5} pad={2} /></div>
              <div className="sq-stat-label">Phân hệ quản trị đồng bộ</div>
            </div>
            <div data-anim="up" style={{ '--d': '110ms' }}>
              <div className="sq-stat-num"><CountUp end={14} suffix="+" /></div>
              <div className="sq-stat-label">Ngày dữ liệu mẫu thực tế</div>
            </div>
            <div data-anim="up" style={{ '--d': '220ms' }}>
              <div className="sq-stat-num"><CountUp end={100} suffix="%" /></div>
              <div className="sq-stat-label">Phân quyền JWT theo vai trò</div>
            </div>
            <div data-anim="up" style={{ '--d': '330ms' }}>
              <div className="sq-stat-num">Web + App</div>
              <div className="sq-stat-label">Cùng một RESTful API</div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Feature Showcase */}
      <section id="tinh-nang" className="sq-section sq-section-stone sq-reveal">
        <div className="sq-container">
          <div className="sq-showcase-header" data-anim="up">
            <div>
              <div className="sq-eyebrow" style={{ color: 'var(--sq-muted)' }}>
                Tính năng cốt lõi
              </div>
              <h2 className="sq-display">
                Một hệ thống, <em>trọn vẹn</em> chu trình chăm sóc.
              </h2>
            </div>
            <Link to={user ? '/shifts' : '/login'} className="sq-btn sq-btn-outline-dark">
              Xem demo trực tiếp <ArrowRight size={14} />
            </Link>
          </div>

          <div className="sq-tab-list" role="tablist" data-anim="up" style={{ '--d': '100ms' }}>
            {FEATURES.map((f, idx) => (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={activeTab === idx}
                className={`sq-tab ${activeTab === idx ? 'active' : ''}`}
                onClick={() => setActiveTab(idx)}
              >
                <span className="sq-tab-num">{f.num}</span>
                <span className="sq-tab-title">{f.tabTitle}</span>
              </button>
            ))}
          </div>

          <div className="sq-feature-panel sq-panel-animate" key={currentFeature.id}>
            <div className="sq-feature-media" data-anim="clip">
              <img src={currentFeature.image} alt={currentFeature.tabTitle} />
              <div className="sq-media-overlay-card">
                <div>
                  <div style={{ fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.72 }}>
                    {currentFeature.overlayLabel}
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 600, marginTop: 4 }}>
                    {currentFeature.overlayMetric}
                  </div>
                </div>
                <span
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    background: '#2dd4bf',
                    color: '#0d0d0d',
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Check size={18} />
                </span>
              </div>
            </div>

            <div className="sq-feature-copy" data-anim="right" style={{ '--d': '150ms' }}>
              <div className="sq-eyebrow" style={{ color: 'var(--sq-muted)' }}>
                {currentFeature.num} / {currentFeature.tabTitle}
              </div>
              <h3>{currentFeature.headline}</h3>
              <p>{currentFeature.desc}</p>
              <ul className="sq-bullet-list">
                {currentFeature.bullets.map((b) => (
                  <li key={b}>
                    <Check size={16} color="#0f766e" style={{ flexShrink: 0 }} />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
              <Link to={user ? '/dashboard' : '/login'} className="sq-btn sq-btn-dark">
                Khám phá phân hệ <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Dark Cinematic Video Reel Showcase */}
      <section id="video" className="sq-section sq-section-dark sq-reveal">
        <div className="sq-container">
          <div className="sq-video-head" data-anim="up">
            <div>
              <div className="sq-eyebrow" style={{ color: '#5eead4' }}>
                Phim giới thiệu
              </div>
              <h2 className="sq-display">
                Một ngày chăm sóc <em>cùng An Tâm</em>.
              </h2>
            </div>
            <p style={{ maxWidth: 420, margin: 0, fontSize: 14.5, color: 'rgba(255,255,255,0.72)' }}>
              Thước phim tương tác mô phỏng toàn bộ hành trình từ ca sáng, xác nhận checklist, ghi
              nhận sinh hiệu cho đến khoảnh khắc gia đình an tâm xem báo cáo.
            </p>
          </div>

          <div data-anim="scale" style={{ '--d': '160ms' }}>
            <VideoShowcase />
          </div>
        </div>
      </section>

      {/* Dedicated Android APK Download Hub */}
      <section id="tai-app" className="sq-section sq-reveal">
        <div className="sq-container">
          <div className="sq-apk-grid">
            <div className="sq-apk-visual" data-anim="clip">
              <img
                src="/images/mobile-showcase.jpg"
                alt="Ứng dụng di động An Tâm Senior Care trên Android"
              />
              <div className="sq-apk-float-badge">
                <Smartphone size={14} />
                Android · React Native Expo
              </div>
            </div>

            <div data-anim="right" style={{ '--d': '140ms' }}>
              <div className="sq-eyebrow" style={{ color: 'var(--sq-muted)' }}>
                Ứng dụng di động
              </div>
              <h2 className="sq-display">
                Mang theo <em>An Tâm</em> trên mọi chiếc điện thoại Android.
              </h2>
              <p className="sq-lead" style={{ marginTop: 18, marginBottom: 0 }}>
                Thiết kế dành riêng cho người chăm sóc và gia đình khi di chuyển: xác nhận ca chỉ
                bằng một chạm, cập nhật nhật ký sinh hiệu nhanh và theo dõi báo cáo 14 ngày ngay
                trong tầm tay.
              </p>

              <div className="sq-apk-specs">
                <div className="sq-apk-spec">
                  <strong>v{APP_CONFIG.version}</strong>
                  <span>Phiên bản</span>
                </div>
                <div className="sq-apk-spec">
                  <strong>{APP_CONFIG.androidMinVersion}</strong>
                  <span>Hệ điều hành</span>
                </div>
                <div className="sq-apk-spec">
                  <strong>APK / Expo</strong>
                  <span>Cài đặt nhanh</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <button type="button" className="sq-btn sq-btn-dark" onClick={handleDownloadClick}>
                  <Download size={16} />
                  {resolvedApkUrl ? 'Tải file APK trực tiếp' : 'Tải APK & Hướng dẫn cài đặt'}
                </button>
                <a
                  href={APP_CONFIG.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sq-btn sq-btn-outline-dark"
                >
                  Mã nguồn GitHub <ExternalLink size={14} />
                </a>
              </div>

              <div className="sq-qr-box">
                <div
                  style={{
                    padding: 10,
                    background: '#fff',
                    border: '1px solid rgba(13,13,13,0.1)',
                    flexShrink: 0,
                  }}
                >
                  <QRCodeSVG value={qrValue} size={108} level="M" fgColor="#0d0d0d" />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>
                    {resolvedApkUrl
                      ? 'Quét mã QR để tải file APK'
                      : 'Quét mã QR để mở trang tải trên điện thoại'}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--sq-muted)', lineHeight: 1.55 }}>
                    {resolvedApkUrl ? (
                      'Hướng camera điện thoại Android vào mã QR để tải trực tiếp file cài đặt An Tâm Senior Care.'
                    ) : (
                      <>
                        Bấm nút <strong>Tải APK & Hướng dẫn cài đặt</strong> để xem lệnh xuất file{' '}
                        <code>.apk</code> miễn phí bằng Expo EAS Build và cách gắn link tải tự động
                        lên website này.
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="sq-install-steps">
                <div className="sq-install-step">
                  <span className="sq-step-idx">1</span>
                  <span>Tải file cài đặt <strong>an-tam-senior-care.apk</strong> (hoặc mở qua ứng dụng Expo Go).</span>
                </div>
                <div className="sq-install-step">
                  <span className="sq-step-idx">2</span>
                  <span>Cho phép <em>“Cài đặt ứng dụng từ nguồn này”</em> khi Android hỏi xác nhận.</span>
                </div>
                <div className="sq-install-step">
                  <span className="sq-step-idx">3</span>
                  <span>Đăng nhập bằng tài khoản Điều dưỡng, Gia đình hoặc Quản lý — dữ liệu tự đồng bộ với Website.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Gallery & Stories */}
      <section className="sq-section sq-section-stone sq-reveal">
        <div className="sq-container">
          <div className="sq-eyebrow" style={{ color: 'var(--sq-muted)' }}>
            Không gian kết nối
          </div>
          <h2 className="sq-display" style={{ maxWidth: 720 }}>
            Được xây dựng cho cả <em>người chăm sóc</em> lẫn <em>gia đình</em>.
          </h2>

          <div className="sq-gallery-grid">
            <div className="sq-story-card sq-story-wide" data-anim="left">
              <img src="/images/family-connect.jpg" alt="Gia đình trò chuyện video cùng người cao tuổi" />
              <div className="sq-story-overlay">
                <span style={{ fontSize: 11, letterSpacing: '0.16em', textTransform: 'uppercase', opacity: 0.8, marginBottom: 6 }}>
                  Kết nối mỗi ngày
                </span>
                <h4>Khoảng cách không còn là rào cản</h4>
                <p style={{ margin: 0, fontSize: 14, opacity: 0.86, maxWidth: 500 }}>
                  Từ nơi làm việc xa nhà, con cháu vẫn nắm rõ bữa ăn, giấc ngủ, chỉ số huyết áp và
                  những nụ cười bình yên của ông bà mỗi ngày.
                </p>
              </div>
            </div>

            <div className="sq-story-card sq-story-tall" data-anim="right" style={{ '--d': '160ms' }}>
              <img src="/images/vitals-journal.jpg" alt="Kiểm tra huyết áp và ghi nhật ký sinh hiệu" />
              <div className="sq-story-overlay">
                <span style={{ fontSize: 11, letterSpacing: '0.16em', textTransform: 'uppercase', opacity: 0.8, marginBottom: 6 }}>
                  Chính xác từng chỉ số
                </span>
                <h4>Nhật ký gọn gàng trong 30 giây</h4>
                <p style={{ margin: 0, fontSize: 14, opacity: 0.86 }}>
                  Tối ưu thao tác nhập liệu để điều dưỡng dành nhiều thời gian hơn cho việc lắng nghe
                  và chăm sóc thực tế.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Roles Quick Entry */}
      <section id="vai-tro" className="sq-section sq-reveal">
        <div className="sq-container">
          <div className="sq-eyebrow" style={{ color: 'var(--sq-muted)' }}>
            Dành cho 3 vai trò
          </div>
          <h2 className="sq-display">
            Chọn vai trò để <em>bắt đầu</em> trải nghiệm.
          </h2>

          <div className="sq-roles-grid">
            <div className="sq-role-card" data-anim="up" style={{ '--d': '0ms' }}>
              <span style={{ fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--sq-muted)' }}>
                01 / Quản trị viên
              </span>
              <h3>Quản lý điều phối</h3>
              <p>
                Quản lý hồ sơ người cao tuổi, nhân sự điều dưỡng, phân ca hỗ trợ sinh hoạt, giám sát
                yêu cầu gia đình và đánh giá hiệu suất toàn hệ thống.
              </p>
              <button
                type="button"
                className="sq-btn sq-btn-outline-dark sq-btn-sm"
                onClick={() => navigate('/login?demo=admin@antam.vn')}
              >
                Vào vai trò Quản lý <ArrowRight size={13} />
              </button>
            </div>

            <div className="sq-role-card" data-anim="up" style={{ '--d': '140ms' }}>
              <span style={{ fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--sq-muted)' }}>
                02 / Nhân sự trực ca
              </span>
              <h3>Người chăm sóc</h3>
              <p>
                Xem lịch ca được phân công, xác nhận nhận ca, tích checklist công việc theo thời
                gian thực, ghi nhật ký sinh hiệu và phản hồi dặn dò của gia đình.
              </p>
              <button
                type="button"
                className="sq-btn sq-btn-outline-dark sq-btn-sm"
                onClick={() => navigate('/login?demo=mai.care@antam.vn')}
              >
                Vào vai trò Điều dưỡng <ArrowRight size={13} />
              </button>
            </div>

            <div className="sq-role-card" data-anim="up" style={{ '--d': '280ms' }}>
              <span style={{ fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--sq-muted)' }}>
                03 / Người thân
              </span>
              <h3>Gia đình</h3>
              <p>
                Theo dõi báo cáo sức khỏe trực quan, biểu đồ huyết áp và tuân thủ thuốc, xác nhận
                đã xem nhật ký và gửi yêu cầu chăm sóc bất cứ lúc nào.
              </p>
              <button
                type="button"
                className="sq-btn sq-btn-outline-dark sq-btn-sm"
                onClick={() => navigate('/login?demo=ha.family@antam.vn')}
              >
                Vào vai trò Gia đình <ArrowRight size={13} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Footer */}
      <footer className="sq-footer">
        <div className="sq-container">
          <div className="sq-footer-top">
            <div>
              <h3 className="sq-footer-wordmark">An Tâm Senior Care</h3>
              <p style={{ color: 'rgba(255,255,255,0.68)', maxWidth: 380, fontSize: 14, lineHeight: 1.7 }}>
                Đề tài 20: Senior Care — Hệ thống chăm sóc người cao tuổi đa nền tảng gồm Website
                React, ứng dụng Android React Native (Expo) và Backend Node.js + Express + MongoDB.
              </p>
            </div>

            <div>
              <h5>Điều hướng</h5>
              <ul>
                <li><a href="#gioi-thieu">Giới thiệu</a></li>
                <li><a href="#tinh-nang">Tính năng cốt lõi</a></li>
                <li><a href="#video">Phim giới thiệu</a></li>
                <li><a href="#tai-app">Tải ứng dụng Android</a></li>
              </ul>
            </div>

            <div>
              <h5>Hệ thống</h5>
              <ul>
                <li><Link to="/login">Đăng nhập</Link></li>
                <li><Link to="/dashboard">Bảng điều khiển</Link></li>
                <li><Link to="/reports">Báo cáo sức khỏe</Link></li>
                <li>
                  <button type="button" onClick={handleDownloadClick}>
                    Tải file APK v{APP_CONFIG.version}
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h5>Liên kết</h5>
              <ul>
                <li>
                  <a href={APP_CONFIG.githubUrl} target="_blank" rel="noopener noreferrer">
                    GitHub Repository
                  </a>
                </li>
                <li>
                  <a href={`${APP_CONFIG.apiBaseUrl}/health`} target="_blank" rel="noopener noreferrer">
                    Kiểm tra API Health
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="sq-footer-bottom">
            <span>© {new Date().getFullYear()} An Tâm Senior Care. Đề tài 20 – NodeJS & React Native.</span>
            <span>Package: {APP_CONFIG.packageName} · v{APP_CONFIG.version}</span>
          </div>
        </div>
      </footer>

      {/* APK Build / Download Guide Modal (only shown if VITE_APK_URL is not yet configured) */}
      {apkModalOpen && (
        <div className="sq-modal-backdrop" onClick={() => setApkModalOpen(false)}>
          <div className="sq-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div>
                <div className="sq-eyebrow" style={{ color: 'var(--sq-muted)', marginBottom: 8 }}>
                  Xuất file Android APK
                </div>
                <h3 style={{ fontFamily: 'var(--sq-serif)', fontSize: 30, fontWeight: 400, margin: 0 }}>
                  Tạo link tải APK miễn phí
                </h3>
              </div>
              <button
                type="button"
                className="sq-btn sq-btn-outline-dark sq-btn-sm"
                onClick={() => setApkModalOpen(false)}
                aria-label="Đóng"
              >
                <X size={16} />
              </button>
            </div>

            <p style={{ fontSize: 14, color: 'var(--sq-ink-soft)', marginTop: 14, lineHeight: 1.65 }}>
              Cấu hình <code>mobile/eas.json</code> (profile <code>preview</code> xuất thẳng file{' '}
              <strong>.apk</strong>) đã được chuẩn bị sẵn trong dự án. Máy hiện tại chưa cài Android
              SDK nên bạn có thể build APK miễn phí trên cloud Expo bằng 1 lệnh PowerShell:
            </p>

            <div className="sq-code-box">
              cd "C:\vũ bài thi\mobile"{'\n'}
              powershell -ExecutionPolicy Bypass -File .\build-apk.ps1
            </div>

            <p style={{ fontSize: 13.5, color: 'var(--sq-ink-soft)', lineHeight: 1.65 }}>
              Sau khi Expo trả về đường dẫn tải file <code>.apk</code>:
            </p>
            <ul style={{ fontSize: 13.5, color: 'var(--sq-ink-soft)', paddingLeft: 18, lineHeight: 1.7 }}>
              <li>
                <strong>Cách 1 (Khuyên dùng):</strong> Dán link đó vào biến môi trường{' '}
                <code>VITE_APK_URL</code> trên Vercel — nút <strong>Tải APK</strong> và{' '}
                <strong>mã QR</strong> trên trang này sẽ tự động kích hoạt link tải trực tiếp.
              </li>
              <li>
                <strong>Cách 2:</strong> Tải file <code>.apk</code> về đặt tại{' '}
                <code>web/public/downloads/an-tam-senior-care.apk</code> rồi push lại lên GitHub.
              </li>
              <li>
                <strong>Dùng thử nhanh ngay:</strong> Mở app <strong>Expo Go</strong> trên Android,
                chạy <code>npx expo start</code> trong thư mục <code>mobile</code> và quét mã QR.
              </li>
            </ul>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 22 }}>
              <a
                href={APP_CONFIG.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="sq-btn sq-btn-outline-dark sq-btn-sm"
              >
                Mở repo GitHub
              </a>
              <button type="button" className="sq-btn sq-btn-dark sq-btn-sm" onClick={() => setApkModalOpen(false)}>
                Đã hiểu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
