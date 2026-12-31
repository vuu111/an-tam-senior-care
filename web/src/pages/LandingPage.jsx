import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowRight,
  BarChart3,
  CalendarClock,
  Check,
  ChevronDown,
  Clock,
  Copy,
  Download,
  ExternalLink,
  HeartPulse,
  Images,
  Mail,
  MapPin,
  Maximize2,
  Menu,
  MessageSquareHeart,
  NotebookPen,
  Phone,
  Play,
  ShieldCheck,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';
import VideoShowcase from '../components/VideoShowcase';
import Scrollytelling3D from '../components/Scrollytelling3D';
import Tilt3D from '../components/Tilt3D';
import PhotoLightbox from '../components/PhotoLightbox';
import { ScrollToTopButton, useBiDirectionalReveal } from '../components/PageTransition';
import { CATEGORY_LABEL_MAP, GALLERY_CATEGORIES, GALLERY_ITEMS } from '../data/galleryData';
import api from '../api/client';
import { APP_CONFIG } from '../config/appLinks';
import '../styles/landing.css';

const SERVICES = [
  {
    icon: CalendarClock,
    title: 'Hỗ trợ sinh hoạt theo ca',
    desc: 'Phân ca sáng, chiều, tối rõ ràng với checklist từng đầu việc và xác nhận trực tiếp trên điện thoại.',
  },
  {
    icon: NotebookPen,
    title: 'Nhật ký sinh hiệu mỗi ngày',
    desc: 'Theo dõi huyết áp, nhịp tim, nhiệt độ, đường huyết, bữa ăn, giấc ngủ và lượng nước uống hàng ngày.',
  },
  {
    icon: MessageSquareHeart,
    title: 'Tiếp nhận yêu cầu gia đình',
    desc: 'Người thân gửi dặn dò chế độ ăn, thuốc men, vận động kèm mức ưu tiên và nhận phản hồi minh bạch.',
  },
  {
    icon: BarChart3,
    title: 'Báo cáo sức khỏe trực quan',
    desc: 'Biểu đồ xu hướng 7–30 ngày, tỷ lệ tuân thủ thuốc và khả năng in báo cáo PDF gửi bác sĩ.',
  },
];

const FEATURED_GALLERY = GALLERY_ITEMS.filter((i) => i.featured);

const TESTIMONIALS = [
  {
    quote:
      '“Đi công tác xa vẫn xem rõ bố ăn gì, huyết áp bao nhiêu và đã uống thuốc đúng giờ chưa. Giao diện rất ấm áp, dễ nhìn cho cả gia đình.”',
    name: 'Nguyễn Thu Hà',
    role: 'Thành viên gia đình · Hà Nội',
  },
  {
    quote:
      '“Bản cài đặt Android APK dùng rất mượt. Nhận ca, tích checklist và ghi nhật ký sinh hiệu chưa tới 30 giây, không bỏ sót bất kỳ dặn dò nào.”',
    name: 'Phạm Thị Mai',
    role: 'Điều dưỡng lão khoa · An Tâm Care',
  },
  {
    quote:
      '“Báo cáo 14 ngày tổng hợp rõ ràng huyết áp, giấc ngủ và lượng nước uống giúp gia đình dễ dàng trao đổi với bác sĩ khi đưa mẹ tái khám.”',
    name: 'Trần Đức Huy',
    role: 'Thành viên gia đình · TP.HCM',
  },
];

const FAQS = [
  {
    q: 'File APK Android có sẵn để tải về cài đặt thật chưa?',
    a: 'Có. File cài đặt gốc an-tam-senior-care.apk (58.9 MB, v1.0.0) đã được GitHub Actions biên dịch sẵn trên GitHub Releases và kết nối trực tiếp với Backend Render + MongoDB Atlas.',
  },
  {
    q: 'Người dùng iPhone (iOS) có sử dụng được như app không?',
    a: 'Có. Website hỗ trợ chuẩn Progressive Web App (PWA) kèm icon An Tâm. Trên Safari iPhone, chọn Chia sẻ → Thêm vào Màn hình chính để mở toàn màn hình như ứng dụng gốc.',
  },
  {
    q: 'Tài khoản Gia đình có thể tự thêm hồ sơ người thân không?',
    a: 'Có. Sau khi đăng nhập vai trò Gia đình, bạn vào "Hồ sơ người cao tuổi" và bấm "+ Thêm người cao tuổi" — hồ sơ sẽ tự động liên kết vào tài khoản của bạn.',
  },
  {
    q: 'Thông tin sức khỏe có được phân quyền bảo mật không?',
    a: 'Mật khẩu mã hóa bcryptjs, xác thực bằng JWT Bearer token và kiểm soát quyền truy cập (admin, caregiver, family) trực tiếp ở backend Express.',
  },
];

export default function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [galleryCat, setGalleryCat] = useState('all');
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [apkModalOpen, setApkModalOpen] = useState(false);
  const [remoteApkUrl, setRemoteApkUrl] = useState(APP_CONFIG.apkUrl);
  const [copied, setCopied] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [pwaInstalled, setPwaInstalled] = useState(false);
  const rootRef = useRef(null);
  const aboutRef = useRef(null);

  const visibleGallery = useMemo(() => {
    if (galleryCat === 'all') return FEATURED_GALLERY;
    return GALLERY_ITEMS.filter((p) => p.category === galleryCat);
  }, [galleryCat]);

  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onAppInstalled = () => {
      setPwaInstalled(true);
      setDeferredPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  useEffect(() => {
    let rafId = null;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 60);
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setScrollPct(max > 0 ? Math.min(100, Math.round((y / max) * 100)) : 0);

        if (rootRef.current) {
          const heroP = Math.max(0, Math.min(1.2, y / Math.max(window.innerHeight, 640)));
          rootRef.current.style.setProperty('--hero-p', heroP.toFixed(3));
        }
        if (aboutRef.current) {
          const rect = aboutRef.current.getBoundingClientRect();
          const vh = window.innerHeight || 800;
          const aboutP = Math.max(-0.5, Math.min(1, (vh - rect.top) / (vh + rect.height)));
          aboutRef.current.style.setProperty('--about-p', aboutP.toFixed(3));
        }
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

  useBiDirectionalReveal([galleryCat]);

  useEffect(() => {
    if (!import.meta.env.VITE_API_URL && typeof window !== 'undefined' && window.location.hostname === 'localhost') {
      return;
    }
    api
      .get('/app/info')
      .then((res) => {
        if (res.data?.data?.apkUrl) setRemoteApkUrl(res.data.data.apkUrl);
      })
      .catch(() => {});
  }, []);

  const resolvedApkUrl = remoteApkUrl || APP_CONFIG.apkUrl;

  const handleInstallPwa = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') setPwaInstalled(true);
      setDeferredPrompt(null);
    } else {
      setApkModalOpen(true);
    }
  };

  const handleCopyApiUrl = async () => {
    try {
      await navigator.clipboard.writeText('https://an-tam-senior-care.onrender.com/api');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div className="xc-root" ref={rootRef}>
      <div className="xc-scroll-bar" style={{ width: `${scrollPct}%` }} />

      {/* Top Contact / Trust Bar (Xtra Elderly Care signature) */}
      <div className="xc-topbar">
        <div className="xc-container xc-topbar-inner">
          <div className="xc-topbar-items">
            <span className="xc-topbar-item">
              <Phone size={13} /> Hỗ trợ 24/7: 0966 495 260
            </span>
            <span className="xc-topbar-item">
              <Mail size={13} /> admin@antam.vn
            </span>
            <span className="xc-topbar-item">
              <Clock size={13} /> Trực tuyến · MongoDB Atlas & Render Cloud
            </span>
          </div>
          <span className="xc-topbar-item">
            <MapPin size={13} /> Thực hiện bởi Trần Huỳnh Vũ · v{APP_CONFIG.version}
          </span>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className={`xc-nav ${scrolled ? 'scrolled' : ''}`}>
        <div className="xc-container xc-nav-inner">
          <a href="#top" className="xc-brand">
            <span className="xc-brand-mark">
              <HeartPulse size={20} />
            </span>
            <span>
              An Tâm
              <span className="xc-brand-sub">Senior Care</span>
            </span>
          </a>

          <nav className="xc-nav-links">
            <a href="#dich-vu" className="xc-nav-link">Dịch vụ</a>
            <a href="#3d-story" className="xc-nav-link">3D Story</a>
            <a href="#cau-chuyen" className="xc-nav-link">Câu chuyện</a>
            <a href="#video" className="xc-nav-link">Video</a>
            <Link to="/gallery" className="xc-nav-link">Thư viện ảnh</Link>
            <a href="#tai-app" className="xc-nav-link">Tải APK</a>
            <a href="#faq" className="xc-nav-link">Hỏi đáp</a>
          </nav>

          <div className="xc-nav-actions">
            <ThemeToggle variant="landing" />
            {user ? (
              <Link to="/dashboard" className="xc-btn xc-btn-peach xc-btn-sm">
                Bảng điều khiển <ArrowRight size={14} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="xc-nav-link">Đăng nhập</Link>
                <Link to="/login" className="xc-btn xc-btn-dark xc-btn-sm">
                  Bắt đầu ngay
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="xc-nav-mobile-btn"
            onClick={() => setMenuOpen(true)}
            aria-label="Mở menu"
          >
            <Menu size={20} />
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="xc-drawer">
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="xc-brand" style={{ color: '#fff' }}>
                <span className="xc-brand-mark"><HeartPulse size={20} /></span>
                An Tâm
              </span>
              <button type="button" className="sq-icon-circle" onClick={() => setMenuOpen(false)} aria-label="Đóng">
                <X size={20} />
              </button>
            </div>
            <div className="xc-drawer-links">
              <a href="#dich-vu" onClick={() => setMenuOpen(false)}>Dịch vụ chăm sóc</a>
              <a href="#3d-story" onClick={() => setMenuOpen(false)}>3D Scrollytelling</a>
              <a href="#cau-chuyen" onClick={() => setMenuOpen(false)}>Câu chuyện Trần Huỳnh Vũ</a>
              <a href="#video" onClick={() => setMenuOpen(false)}>Video thực tế</a>
              <Link to="/gallery" onClick={() => setMenuOpen(false)}>Thư viện ảnh ({GALLERY_ITEMS.length})</Link>
              <a href="#tai-app" onClick={() => setMenuOpen(false)}>Tải APK Android</a>
              <a href="#faq" onClick={() => setMenuOpen(false)}>Câu hỏi thường gặp</a>
            </div>
          </div>
          <div style={{ display: 'grid', gap: 10 }}>
            <ThemeToggle variant="landing" showLabel />
            <Link to={user ? '/dashboard' : '/login'} className="xc-btn xc-btn-peach" onClick={() => setMenuOpen(false)}>
              {user ? 'Vào bảng điều khiển' : 'Đăng nhập hệ thống'}
            </Link>
          </div>
        </div>
      )}

      {/* Split Luxury Hero (Arched Photo + 3D Tilt) */}
      <section id="top" className="xc-hero">
        <div className="xc-container xc-hero-grid">
          <div>
            <div className="xc-eyebrow">Chăm sóc người cao tuổi tận tâm</div>
            <h1 className="xc-hero-title">
              Chăm sóc trọn <em>yêu thương</em>, kết nối từng khoảnh khắc.
            </h1>
            <p className="xc-hero-sub">
              <strong>An Tâm Senior Care</strong> giúp điều phối ca hỗ trợ sinh hoạt, ghi nhận nhật
              ký sinh hiệu, tiếp nhận yêu cầu gia đình và đồng bộ báo cáo sức khỏe giữa Website và
              ứng dụng di động Android APK.
            </p>

            <div className="xc-hero-actions">
              <Link to={user ? '/dashboard' : '/login'} className="xc-btn xc-btn-dark">
                {user ? 'Mở bảng điều khiển' : 'Khám phá hệ thống'} <ArrowRight size={15} />
              </Link>
              <a
                href={resolvedApkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="xc-btn xc-btn-peach"
              >
                <Download size={15} /> Tải APK Android ({APP_CONFIG.apkSizeLabel})
              </a>
              <a href="#3d-story" className="xc-btn xc-btn-outline">
                <Sparkles size={15} /> Xem 3D Story
              </a>
            </div>

            <div className="xc-hero-trust">
              <span><strong>24/7</strong> Nhật ký & theo dõi</span>
              <span><strong>03</strong> Vai trò phân quyền</span>
              <span><strong>58.9 MB</strong> APK cài đặt sẵn</span>
            </div>
          </div>

          <Tilt3D max={7}>
            <div className="xc-hero-media parallax-hero-media">
              <div className="xc-hero-arch-bg" />
              <div className="xc-hero-arch">
                <img
                  src="/images/hero-care.jpg"
                  alt="Điều dưỡng chăm sóc người cao tuổi trong không gian ấm áp"
                />
              </div>
              <div className="xc-hero-badge-card parallax-hero-badge">
                <div className="xc-hero-badge-icon">
                  <ShieldCheck size={22} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--xc-espresso)' }}>
                    Đồng bộ Web & Android
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--xc-muted)' }}>
                    MongoDB Atlas · Render Cloud API
                  </div>
                </div>
              </div>
            </div>
          </Tilt3D>
        </div>
      </section>

      {/* 4 Service Cards Row (Xtra Style + Subtle 3D Tilt) */}
      <section id="dich-vu" className="xc-services-section">
        <div className="xc-container">
          <div className="xc-section-head center xc-reveal">
            <div className="xc-eyebrow" style={{ justifyContent: 'center' }}>Dịch vụ & Phân hệ</div>
            <h2 className="xc-h2">Chăm sóc toàn diện, thiết kế cho sự an tâm</h2>
            <p className="xc-lead">
              Mọi công việc hàng ngày của điều dưỡng và nhu cầu theo dõi của gia đình đều nằm gọn
              trong 4 phân hệ đồng bộ.
            </p>
          </div>

          <div className="xc-services-grid">
            {SERVICES.map((sv, idx) => {
              const Icon = sv.icon;
              return (
                <div key={sv.title} className="xc-reveal" style={{ '--d': `${idx * 70}ms` }}>
                  <Tilt3D max={6} style={{ height: '100%', borderRadius: 24 }}>
                    <div className="xc-service-card">
                      <div className="xc-service-icon">
                        <Icon size={26} />
                      </div>
                      <h3>{sv.title}</h3>
                      <p>{sv.desc}</p>
                      <Link
                        to={user ? '/dashboard' : '/login'}
                        style={{
                          fontSize: 13,
                          fontWeight: 600,
                          color: 'var(--xc-peach-deep)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                        }}
                      >
                        Tìm hiểu thêm <ArrowRight size={14} />
                      </Link>
                    </div>
                  </Tilt3D>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CENTERPIECE: Sticky 3D Scrollytelling Stage */}
      <Scrollytelling3D />

      {/* About & Founder Story — Trần Huỳnh Vũ (Overlapping Arched Photos) */}
      <section id="cau-chuyen" className="xc-section xc-section-ivory" ref={aboutRef}>
        <div className="xc-container xc-about-grid">
          <div className="xc-overlap-wrap xc-reveal">
            <Tilt3D max={5}>
              <div className="xc-overlap-main">
                <img src="/images/embrace-care.jpg" alt="Nụ cười hạnh phúc giữa gia đình và người cao tuổi" />
              </div>
            </Tilt3D>
            <div className="xc-overlap-sub parallax-about-sub">
              <img src="/images/support-hands.jpg" alt="Bàn tay sẻ chia chăm sóc" />
            </div>
          </div>

          <div className="xc-reveal" style={{ '--d': '80ms' }}>
            <div className="xc-eyebrow">Câu chuyện sáng lập</div>
            <h2 className="xc-h2">Từ tấm lòng của Trần Huỳnh Vũ đến nền tảng An Tâm</h2>
            <p className="xc-lead">
              <strong>An Tâm Senior Care</strong> được khởi xướng và phát triển bởi{' '}
              <strong>Trần Huỳnh Vũ</strong> với mong muốn mang sự ấm áp, rõ ràng và gần gũi nhất
              đến cho các gia đình có cha mẹ, ông bà lớn tuổi cần hỗ trợ sinh hoạt mỗi ngày.
            </p>
            <blockquote className="xc-quote">
              “Công nghệ chỉ thật sự có giá trị khi khiến người thân cảm thấy yên lòng hơn — biết bố
              mẹ hôm nay ăn ngon, uống thuốc đúng giờ và luôn có người lắng nghe.”
            </blockquote>
            <p className="xc-lead">
              Thay vì những mẩu giấy ghi chú rời rạc hay tin nhắn trôi mất, hệ thống hợp nhất
              Website React, ứng dụng Android APK và máy chủ Node.js – Express – MongoDB Atlas để
              gia đình và điều dưỡng luôn kết nối liền mạch.
            </p>
            <div className="xc-signature">
              <strong>Trần Huỳnh Vũ</strong>
              <span>Tác giả & Người phát triển · Đề tài 20 – Senior Care</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <Link to={user ? '/dashboard' : '/login'} className="xc-btn xc-btn-dark">
                Trải nghiệm ngay <ArrowRight size={15} />
              </Link>
              <a
                href={APP_CONFIG.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="xc-btn xc-btn-outline"
              >
                Mã nguồn GitHub <ExternalLink size={14} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Warm Peach Stats Banner */}
      <section className="xc-stats-banner">
        <div className="xc-container xc-stats-grid">
          <div>
            <div className="xc-stat-val">05</div>
            <div className="xc-stat-lbl">Phân hệ đồng bộ</div>
          </div>
          <div>
            <div className="xc-stat-val">25+</div>
            <div className="xc-stat-lbl">RESTful API Endpoints</div>
          </div>
          <div>
            <div className="xc-stat-val">58.9 MB</div>
            <div className="xc-stat-lbl">File Android APK thật</div>
          </div>
          <div>
            <div className="xc-stat-val">24/7</div>
            <div className="xc-stat-lbl">Online trên Cloud</div>
          </div>
        </div>
      </section>

      {/* Deep Espresso Video Cinema Section */}
      <section id="video" className="xc-section xc-section-espresso">
        <div className="xc-container">
          <div className="xc-section-head xc-reveal">
            <div className="xc-eyebrow light">Video thực tế</div>
            <h2 className="xc-h2" style={{ color: '#ffffff' }}>
              Những thước phim bình yên cùng An Tâm
            </h2>
            <p className="xc-lead" style={{ color: 'rgba(248, 240, 234, 0.76)' }}>
              Ba đoạn video HD thể hiện tinh thần chăm sóc nhẹ nhàng, kiên nhẫn và luôn hiện diện
              bên người cao tuổi mỗi ngày.
            </p>
          </div>
          <div className="xc-reveal" style={{ '--d': '80ms' }}>
            <VideoShowcase />
          </div>
        </div>
      </section>

      {/* 3D Mobile APK Download Hub */}
      <section id="tai-app" className="xc-section xc-section-ivory">
        <div className="xc-container xc-apk-grid">
          <div className="xc-reveal">
            <Tilt3D max={8}>
              <div className="xc-phone-frame">
                <div className="xc-phone-screen">
                  <div className="xc-phone-notch" />
                  <div className="xc-phone-head">
                    <img src="/icons/icon-192.png" alt="An Tâm App Icon" />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 16 }}>An Tâm Senior Care</div>
                      <div className="xc-mono" style={{ fontSize: 11, color: '#2b7a72' }}>
                        v{APP_CONFIG.version} · APK sẵn sàng
                      </div>
                    </div>
                  </div>
                  <div className="xc-phone-tile">
                    <div style={{ fontSize: 10.5, color: '#647e85', marginBottom: 4 }}>CA HÔM NAY</div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>Cụ Nguyễn Văn An</div>
                    <div style={{ fontSize: 12, color: '#3d5b63', marginTop: 2 }}>
                      07:00 – 11:30 · Hoàn thành 5/5 việc
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div className="xc-phone-tile">
                      <div style={{ fontSize: 10, color: '#647e85' }}>HUYẾT ÁP</div>
                      <div style={{ fontFamily: 'var(--xc-mono)', fontSize: 18, fontWeight: 700, color: '#0f766e' }}>122/78</div>
                    </div>
                    <div className="xc-phone-tile">
                      <div style={{ fontSize: 10, color: '#647e85' }}>SPO2</div>
                      <div style={{ fontFamily: 'var(--xc-mono)', fontSize: 18, fontWeight: 700, color: '#248a9c' }}>98%</div>
                    </div>
                  </div>
                  <a
                    href={resolvedApkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="xc-btn xc-btn-peach"
                    style={{ width: '100%', padding: '11px' }}
                  >
                    <Download size={15} /> Tải APK · {APP_CONFIG.apkSizeLabel}
                  </a>
                </div>
              </div>
            </Tilt3D>
          </div>

          <div className="xc-reveal" style={{ '--d': '80ms' }}>
            <div className="xc-eyebrow">Ứng dụng di động</div>
            <h2 className="xc-h2">Cài đặt dễ dàng trên Android & iPhone</h2>
            <p className="xc-lead">
              File cài đặt gốc <strong>an-tam-senior-care.apk</strong> đã được GitHub Actions biên
              dịch sẵn và tự động kết nối tới máy chủ online Render + MongoDB Atlas.
            </p>

            <div className="xc-spec-row">
              <div className="xc-spec-box">
                <strong>{APP_CONFIG.apkSizeLabel}</strong>
                <span>Dung lượng APK</span>
              </div>
              <div className="xc-spec-box">
                <strong>{APP_CONFIG.androidMinVersion}</strong>
                <span>Android hỗ trợ</span>
              </div>
              <div className="xc-spec-box">
                <strong>v{APP_CONFIG.version}</strong>
                <span>Release chính thức</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <a
                href={resolvedApkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="xc-btn xc-btn-dark"
              >
                <Download size={16} /> Tải APK trực tiếp
              </a>
              <button type="button" className="xc-btn xc-btn-peach" onClick={handleInstallPwa}>
                <Smartphone size={16} />
                {pwaInstalled ? 'Đã cài PWA' : deferredPrompt ? 'Cài PWA 1 chạm' : 'Cài trên iPhone'}
              </button>
              <button type="button" className="xc-btn xc-btn-outline" onClick={handleCopyApiUrl}>
                {copied ? <Check size={15} /> : <Copy size={15} />}
                {copied ? 'Đã copy API' : 'Copy API'}
              </button>
            </div>

            <div className="xc-qr-box">
              <div style={{ padding: 10, borderRadius: 12, background: '#fff', border: '1px solid rgba(55,46,41,0.1)', flexShrink: 0 }}>
                <QRCodeSVG value={resolvedApkUrl} size={106} level="M" fgColor="#123038" />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>
                  Quét mã QR để tải ngay APK Android
                </div>
                <div style={{ fontSize: 13, color: 'var(--xc-muted)', lineHeight: 1.55 }}>
                  Hướng camera điện thoại vào mã QR để tải <code>an-tam-senior-care.apk</code> từ{' '}
                  <a
                    href={APP_CONFIG.releasesUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: 'var(--xc-peach-deep)', fontWeight: 600, textDecoration: 'underline' }}
                  >
                    GitHub Releases
                  </a>
                  . Mở file cài đặt là đồng bộ ngay với Website.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Photo Gallery Preview with Filter Pills + Full Library Link */}
      <section id="hinh-anh" className="xc-section">
        <div className="xc-container">
          <div className="xc-section-head center xc-reveal">
            <div className="xc-eyebrow" style={{ justifyContent: 'center' }}>Thư viện hình ảnh</div>
            <h2 className="xc-h2">Khoảnh khắc ấm áp mỗi ngày</h2>
            <p className="xc-lead">
              Lọc theo chủ đề hoặc nhấn vào từng bức ảnh để mở trình xem toàn màn hình, chuyển ảnh bằng phím ← / →.
            </p>
          </div>

          <div className="gal-filter-bar xc-reveal" role="tablist" aria-label="Lọc thư viện ảnh">
            {GALLERY_CATEGORIES.map((cat) => {
              const count =
                cat.id === 'all'
                  ? FEATURED_GALLERY.length
                  : GALLERY_ITEMS.filter((i) => i.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={galleryCat === cat.id}
                  className={`gal-pill ${galleryCat === cat.id ? 'active' : ''}`}
                  onClick={() => {
                    setGalleryCat(cat.id);
                    setLightboxIdx(null);
                  }}
                >
                  <span>{cat.label}</span>
                  <span className="gal-pill-count">{count}</span>
                </button>
              );
            })}
          </div>

          <div key={galleryCat} className="xc-gallery">
            {visibleGallery.map((photo, idx) => (
              <button
                key={photo.id}
                type="button"
                className="xc-photo-card gal-tile-anim"
                style={{ '--d': `${(idx % 3) * 65}ms` }}
                onClick={() => setLightboxIdx(idx)}
              >
                <span className="xc-photo-badge">{CATEGORY_LABEL_MAP[photo.category]}</span>
                <span className="xc-photo-zoom" aria-hidden="true">
                  <Maximize2 size={15} />
                </span>
                <img src={photo.src} alt={photo.title} loading="lazy" />
                <div className="xc-photo-cap">
                  <strong>{photo.title}</strong>
                  <span>{photo.subtitle}</span>
                </div>
              </button>
            ))}
          </div>

          <div className="xc-reveal" style={{ textAlign: 'center', marginTop: 38 }}>
            <Link to="/gallery" className="xc-btn xc-btn-peach">
              <Images size={16} /> Xem toàn bộ kho {GALLERY_ITEMS.length} ảnh <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* Roles & Testimonials */}
      <section id="vai-tro" className="xc-section xc-section-ivory">
        <div className="xc-container">
          <div className="xc-section-head center xc-reveal">
            <div className="xc-eyebrow" style={{ justifyContent: 'center' }}>Trải nghiệm thực tế</div>
            <h2 className="xc-h2">Chia sẻ từ gia đình & điều dưỡng</h2>
          </div>

          <div className="xc-grid-3">
            {TESTIMONIALS.map((t, idx) => (
              <div key={t.name} className="xc-card xc-reveal" style={{ '--d': `${idx * 60}ms` }}>
                <div className="xc-stars">★★★★★</div>
                <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--xc-espresso-soft)', margin: 0, flex: 1 }}>
                  {t.quote}
                </p>
                <div style={{ borderTop: '1px solid var(--xc-line)', paddingTop: 14 }}>
                  <div style={{ fontWeight: 700, fontSize: 14.5 }}>{t.name}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--xc-muted)' }}>{t.role}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="xc-grid-3" style={{ marginTop: 28 }}>
            {[
              { tag: '01 · Quản trị viên', title: 'Quản lý điều phối', desc: 'Quản lý hồ sơ người cao tuổi, nhân sự, phân ca hỗ trợ và báo cáo hiệu suất.', email: 'admin@antam.vn', label: 'Vào Quản lý' },
              { tag: '02 · Trực ca', title: 'Người chăm sóc', desc: 'Nhận ca, xác nhận checklist công việc, ghi nhật ký sinh hiệu và phản hồi yêu cầu.', email: 'mai.care@antam.vn', label: 'Vào Điều dưỡng' },
              { tag: '03 · Người thân', title: 'Gia đình', desc: 'Thêm người thân, xem biểu đồ sức khỏe 14 ngày và gửi yêu cầu chăm sóc.', email: 'ha.family@antam.vn', label: 'Vào Gia đình' },
            ].map((r, idx) => (
              <div key={r.tag} className="xc-card xc-reveal" style={{ '--d': `${idx * 60}ms` }}>
                <span style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--xc-peach-deep)' }}>
                  {r.tag}
                </span>
                <h3 style={{ fontFamily: 'var(--xc-serif)', fontSize: 24, margin: 0 }}>{r.title}</h3>
                <p style={{ fontSize: 14, color: 'var(--xc-muted)', margin: 0, flex: 1 }}>{r.desc}</p>
                <button
                  type="button"
                  className="xc-btn xc-btn-outline xc-btn-sm"
                  style={{ alignSelf: 'flex-start' }}
                  onClick={() => navigate(`/login?demo=${r.email}`)}
                >
                  {r.label} <ArrowRight size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="xc-section">
        <div className="xc-container" style={{ maxWidth: 840 }}>
          <div className="xc-section-head center xc-reveal">
            <div className="xc-eyebrow" style={{ justifyContent: 'center' }}>Giải đáp thắc mắc</div>
            <h2 className="xc-h2">Câu hỏi thường gặp</h2>
          </div>

          <div className="xc-faq-list xc-reveal">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="xc-faq-item">
                  <button
                    type="button"
                    className="xc-faq-btn"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={18}
                      style={{
                        flexShrink: 0,
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.22s ease',
                        color: 'var(--xc-peach-deep)',
                      }}
                    />
                  </button>
                  {isOpen && <div className="xc-faq-body">{item.a}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Warm CTA Banner */}
      <section className="xc-cta-banner">
        <div className="xc-container" style={{ maxWidth: 740 }}>
          <div className="xc-eyebrow light" style={{ justifyContent: 'center' }}>Bắt đầu ngay hôm nay</div>
          <h2 className="xc-h2" style={{ color: '#fff', marginBottom: 18 }}>
            Sẵn sàng chăm sóc người thân bằng sự an tâm trọn vẹn?
          </h2>
          <p className="xc-lead" style={{ color: 'rgba(255,255,255,0.82)', marginBottom: 30 }}>
            Đăng nhập trải nghiệm trực tiếp dữ liệu thật trên Web hoặc tải file Android APK miễn phí.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 12 }}>
            <Link to={user ? '/dashboard' : '/login'} className="xc-btn xc-btn-peach">
              Vào hệ thống ngay <ArrowRight size={15} />
            </Link>
            <a href={resolvedApkUrl} target="_blank" rel="noopener noreferrer" className="xc-btn xc-btn-outline-light">
              <Download size={15} /> Tải APK Android
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="xc-footer">
        <div className="xc-container">
          <div className="xc-footer-top">
            <div>
              <div className="xc-brand" style={{ color: '#fff', marginBottom: 14 }}>
                <span className="xc-brand-mark"><HeartPulse size={20} /></span>
                <span>
                  An Tâm
                  <span className="xc-brand-sub" style={{ color: '#74d1c9' }}>Senior Care</span>
                </span>
              </div>
              <p style={{ color: 'rgba(246,237,231,0.72)', fontSize: 13.5, maxWidth: 380, lineHeight: 1.7 }}>
                Thực hiện bởi <strong style={{ color: '#fff' }}>Trần Huỳnh Vũ</strong> — Đề tài 20:
                Senior Care (Website React, ứng dụng Android APK, Backend Node.js Express MVC &
                MongoDB Atlas).
              </p>
            </div>
            <div>
              <h5>Khám phá</h5>
              <ul>
                <li><a href="#dich-vu">Dịch vụ chăm sóc</a></li>
                <li><a href="#3d-story">3D Scrollytelling</a></li>
                <li><a href="#cau-chuyen">Câu chuyện Trần Huỳnh Vũ</a></li>
                <li><a href="#video">Video thực tế</a></li>
                <li><Link to="/gallery">Thư viện ảnh ({GALLERY_ITEMS.length})</Link></li>
              </ul>
            </div>
            <div>
              <h5>Hệ thống</h5>
              <ul>
                <li><Link to="/login">Đăng nhập</Link></li>
                <li><Link to="/dashboard">Bảng điều khiển</Link></li>
                <li><Link to="/reports">Báo cáo sức khỏe</Link></li>
                <li><a href={resolvedApkUrl} target="_blank" rel="noopener noreferrer">Tải APK v{APP_CONFIG.version}</a></li>
              </ul>
            </div>
            <div>
              <h5>Liên kết</h5>
              <ul>
                <li><a href={APP_CONFIG.githubUrl} target="_blank" rel="noopener noreferrer">GitHub Repo</a></li>
                <li><a href={APP_CONFIG.releasesUrl} target="_blank" rel="noopener noreferrer">GitHub Releases</a></li>
                <li><a href={`${APP_CONFIG.apiBaseUrl}/health`} target="_blank" rel="noopener noreferrer">API Health</a></li>
              </ul>
            </div>
          </div>
          <div className="xc-footer-bottom">
            <span>© {new Date().getFullYear()} An Tâm Senior Care · Tác giả: Trần Huỳnh Vũ.</span>
            <span style={{ fontFamily: 'var(--xc-mono)' }}>{APP_CONFIG.packageName} · v{APP_CONFIG.version}</span>
          </div>
        </div>
      </footer>

      {/* Enhanced Photo Lightbox Carousel */}
      <PhotoLightbox
        items={visibleGallery}
        activeIndex={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onSelect={setLightboxIdx}
      />

      <ScrollToTopButton />

      {/* iPhone / PWA Modal */}
      {apkModalOpen && (
        <div className="xc-modal-backdrop" onClick={() => setApkModalOpen(false)}>
          <div className="xc-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ fontFamily: 'var(--xc-serif)', fontSize: 24, margin: 0 }}>Cài app An Tâm lên điện thoại</h3>
              <button type="button" className="xc-btn xc-btn-outline xc-btn-sm" onClick={() => setApkModalOpen(false)} aria-label="Đóng">
                <X size={16} />
              </button>
            </div>
            <div style={{ display: 'grid', gap: 12, fontSize: 13.5, color: 'var(--xc-espresso-soft)', lineHeight: 1.65 }}>
              <div style={{ padding: 14, borderRadius: 14, background: 'var(--xc-ivory)', border: '1px solid var(--xc-line)' }}>
                <strong style={{ color: 'var(--xc-espresso)' }}>Android (APK chính thức – {APP_CONFIG.apkSizeLabel}):</strong>
                <div>Bấm <strong>Tải APK trực tiếp</strong> bên dưới, mở file tải về và chọn Cài đặt.</div>
              </div>
              <div style={{ padding: 14, borderRadius: 14, background: 'var(--xc-ivory)', border: '1px solid var(--xc-line)' }}>
                <strong style={{ color: 'var(--xc-espresso)' }}>iPhone / Safari (PWA):</strong>
                <div>Bấm biểu tượng <strong>Chia sẻ</strong> → chọn <strong>“Thêm vào Màn hình chính”</strong> để mở toàn màn hình như ứng dụng gốc.</div>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
              <a href={resolvedApkUrl} target="_blank" rel="noopener noreferrer" className="xc-btn xc-btn-peach xc-btn-sm">
                <Download size={14} /> Tải APK trực tiếp
              </a>
              <button type="button" className="xc-btn xc-btn-outline xc-btn-sm" onClick={() => setApkModalOpen(false)}>Đóng</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
