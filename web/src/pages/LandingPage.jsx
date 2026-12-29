import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  Activity,
  ArrowRight,
  BarChart3,
  CalendarCheck2,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Database,
  Download,
  ExternalLink,
  HeartPulse,
  Menu,
  MessageSquareHeart,
  NotebookPen,
  Play,
  Server,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wifi,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';
import api from '../api/client';
import VideoShowcase from '../components/VideoShowcase';
import { APP_CONFIG } from '../config/appLinks';
import '../styles/landing.css';

const TECH_STACK = [
  'Node.js 20',
  'Express MVC',
  'MongoDB Atlas',
  'React 18',
  'Vite 6',
  'Recharts Analytics',
  'React Native (Expo)',
  'Android APK v1.0.0',
  'JWT + RBAC Security',
  'Progressive Web App',
  'Render Cloud API',
  'GitHub Actions CI/CD',
];

const PIPELINE = [
  {
    step: 'LAYER 01 · CLIENT',
    title: 'Web React & Android APK',
    desc: 'Giao diện đồng bộ hai nền tảng, cài đặt 1 chạm qua PWA hoặc file cài đặt Android .APK gốc (58.9 MB).',
  },
  {
    step: 'LAYER 02 · SECURITY',
    title: 'HTTPS · CORS · JWT RBAC',
    desc: 'Mã hóa mật khẩu bcrypt, xác thực JWT Bearer token và kiểm soát quyền truy cập nghiêm ngặt theo 3 vai trò.',
  },
  {
    step: 'LAYER 03 · API ENGINE',
    title: 'Node.js & Express MVC',
    desc: 'Hơn 25 endpoints RESTful phân tách Models, Controllers, Routes và Middleware rõ ràng, triển khai trên Render.',
  },
  {
    step: 'LAYER 04 · CLOUD DATA',
    title: 'MongoDB Atlas Cluster0',
    desc: 'Lưu trữ đám mây ổn định cho Users, Seniors, CareShifts, FamilyRequests và CareLogs theo thời gian thực.',
  },
];

const GALLERY_PHOTOS = [
  {
    src: '/images/embrace-care.jpg',
    title: 'Nụ cười ấm áp bên người thân',
    subtitle: 'Trái tim của công nghệ chăm sóc nhân văn.',
  },
  {
    src: '/images/support-hands.jpg',
    title: 'Bàn tay luôn sẵn sàng sẻ chia',
    subtitle: 'Đồng hành nhẹ nhàng trong từng sinh hoạt.',
  },
  {
    src: '/images/health-check.jpg',
    title: 'Đội ngũ điều dưỡng chuyên môn',
    subtitle: 'Phân ca sáng, chiều, tối rõ ràng theo hồ sơ.',
  },
  {
    src: '/images/family-album.jpg',
    title: 'Gắn kết ký ức gia đình',
    subtitle: 'Giữ gìn tinh thần vui khỏe mỗi ngày.',
  },
  {
    src: '/images/evening-calm.jpg',
    title: 'Buổi tối yên bình',
    subtitle: 'Báo cáo cuối ngày cập nhật trực tiếp tới con cháu.',
  },
  {
    src: '/images/shift-care.jpg',
    title: 'Vận động nhẹ đúng lịch',
    subtitle: 'Xác nhận hoàn thành bài tập ngay trên điện thoại.',
  },
];

const TESTIMONIALS = [
  {
    quote:
      '“Đi công tác xa vẫn xem được bố ăn gì sáng nay, huyết áp bao nhiêu và đã uống thuốc chưa — dữ liệu cập nhật trực quan như dashboard chuyên nghiệp.”',
    name: 'Nguyễn Thu Hà',
    role: 'Gia đình · Hà Nội',
  },
  {
    quote:
      '“Checklist từng ca giúp em không bao giờ bỏ sót việc đo sinh hiệu hay nhắc thuốc. Cài file APK lên Android chạy mượt, thao tác chưa tới 30 giây.”',
    name: 'Phạm Thị Mai',
    role: 'Điều dưỡng lão khoa · An Tâm Care',
  },
  {
    quote:
      '“Mọi trao đổi giữa gia đình và điều dưỡng đều lưu vết rõ ràng kèm báo cáo 14 ngày rất dễ gửi bác sĩ khi tái khám.”',
    name: 'Trần Đức Huy',
    role: 'Gia đình · TP.HCM',
  },
];

const FAQS = [
  {
    q: 'File APK Android có sẵn để tải về cài đặt thật chưa?',
    a: 'Có. GitHub Actions đã tự động biên dịch bản phát hành chính thức an-tam-senior-care.apk (58.9 MB) trên GitHub Releases v1.0.0 và kết nối sẵn tới máy chủ online Render + MongoDB Atlas. Chỉ cần bấm nút Tải APK hoặc quét mã QR.',
  },
  {
    q: 'Người dùng iPhone (iOS) có cài được ứng dụng không?',
    a: 'Có. Website đã tích hợp chuẩn Progressive Web App (PWA) kèm icon An Tâm. Trên Safari iPhone, chọn Chia sẻ → Thêm vào Màn hình chính để mở toàn màn hình như ứng dụng gốc.',
  },
  {
    q: 'Tài khoản Gia đình có tự thêm được hồ sơ người thân không?',
    a: 'Có. Vào mục "Hồ sơ người cao tuổi" và bấm "+ Thêm người cao tuổi" (hoặc bấm trực tiếp trong popup Gửi yêu cầu). Hệ thống tự liên kết hồ sơ vào tài khoản của bạn.',
  },
  {
    q: 'Hệ thống bảo mật dữ liệu sức khỏe như thế nào?',
    a: 'Mật khẩu mã hóa bcryptjs, API bảo vệ bằng JWT Bearer token và kiểm tra quyền RBAC ở server. Tài khoản Gia đình chỉ truy cập được hồ sơ người thân liên kết.',
  },
];

export default function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [bpm, setBpm] = useState(74);
  const [openFaq, setOpenFaq] = useState(0);
  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const [apkModalOpen, setApkModalOpen] = useState(false);
  const [remoteApkUrl, setRemoteApkUrl] = useState(APP_CONFIG.apkUrl);
  const [copied, setCopied] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [pwaInstalled, setPwaInstalled] = useState(false);

  // Subtle realistic live pulse ticker for telemetry HUD
  useEffect(() => {
    const t = setInterval(() => {
      setBpm((prev) => {
        const delta = Math.random() > 0.5 ? 1 : -1;
        const next = prev + delta;
        return Math.max(71, Math.min(77, next));
      });
    }, 2400);
    return () => clearInterval(t);
  }, []);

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
        setScrolled(y > 40);
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setScrollPct(max > 0 ? Math.min(100, Math.round((y / max) * 100)) : 0);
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
    const els = document.querySelectorAll('.ht-reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in-view'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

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
    <div className="ht-root">
      <div className="ht-scroll-bar" style={{ width: `${scrollPct}%` }} />

      {/* Floating Glass Pill Navbar */}
      <div className="ht-nav-wrap">
        <header className={`ht-nav ${scrolled ? 'scrolled' : ''}`}>
          <a href="#top" className="ht-brand">
            <span className="ht-brand-mark">
              <HeartPulse size={17} />
            </span>
            <span>An Tâm</span>
          </a>

          <nav className="ht-nav-links">
            <a href="#tinh-nang" className="ht-nav-link">Tính năng</a>
            <a href="#cau-chuyen" className="ht-nav-link">Câu chuyện</a>
            <a href="#video" className="ht-nav-link">Video</a>
            <a href="#tai-app" className="ht-nav-link">Tải APK</a>
            <a href="#kien-truc" className="ht-nav-link">Kiến trúc</a>
            <a href="#faq" className="ht-nav-link">Hỏi đáp</a>
          </nav>

          <div className="ht-nav-actions">
            <ThemeToggle variant="landing" />
            {user ? (
              <Link to="/dashboard" className="ht-btn ht-btn-primary ht-btn-sm">
                Bảng điều khiển <ArrowRight size={14} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="ht-nav-link">Đăng nhập</Link>
                <Link to="/login" className="ht-btn ht-btn-primary ht-btn-sm">
                  Bắt đầu ngay
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="ht-nav-mobile-btn"
            onClick={() => setMenuOpen(true)}
            aria-label="Mở menu"
          >
            <Menu size={20} />
          </button>
        </header>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="ht-drawer">
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="ht-brand" style={{ color: '#fff' }}>
                <span className="ht-brand-mark"><HeartPulse size={17} /></span>
                An Tâm Senior Care
              </span>
              <button type="button" className="sq-icon-circle" onClick={() => setMenuOpen(false)} aria-label="Đóng">
                <X size={20} />
              </button>
            </div>
            <div className="ht-drawer-links">
              <a href="#tinh-nang" onClick={() => setMenuOpen(false)}>Tính năng</a>
              <a href="#cau-chuyen" onClick={() => setMenuOpen(false)}>Câu chuyện Trần Huỳnh Vũ</a>
              <a href="#video" onClick={() => setMenuOpen(false)}>Video thực tế</a>
              <a href="#hinh-anh" onClick={() => setMenuOpen(false)}>Thư viện ảnh</a>
              <a href="#tai-app" onClick={() => setMenuOpen(false)}>Tải APK Android</a>
              <a href="#faq" onClick={() => setMenuOpen(false)}>Hỏi đáp</a>
            </div>
          </div>
          <div style={{ display: 'grid', gap: 10 }}>
            <ThemeToggle variant="landing" showLabel />
            <Link to={user ? '/dashboard' : '/login'} className="ht-btn ht-btn-primary" onClick={() => setMenuOpen(false)}>
              {user ? 'Vào bảng điều khiển' : 'Đăng nhập hệ thống'}
            </Link>
          </div>
        </div>
      )}

      {/* High-Tech Hero with Live Telemetry HUD */}
      <section id="top" className="ht-hero">
        <div className="ht-hero-mask" />
        <div className="ht-container ht-hero-grid">
          <div>
            <div className="ht-pill">
              <span className="ht-live-dot" />
              <span>Hệ thống trực tuyến · Phiên bản v{APP_CONFIG.version}</span>
            </div>

            <h1 className="ht-hero-title">
              Công nghệ <span className="ht-gradient-text">dịu dàng</span>, chăm sóc người thân trọn vẹn mỗi ngày.
            </h1>

            <p className="ht-hero-sub">
              Phát triển bởi <strong>Trần Huỳnh Vũ</strong> — hợp nhất điều phối ca hỗ trợ, giám sát
              chỉ số sinh hiệu, phản hồi gia đình và ứng dụng Android APK vào một hệ thống thời gian
              thực duy nhất.
            </p>

            <div className="ht-cta-row">
              <Link to={user ? '/dashboard' : '/login'} className="ht-btn ht-btn-primary">
                {user ? 'Mở bảng điều khiển' : 'Vào hệ thống ngay'} <ArrowRight size={16} />
              </Link>
              <a
                href={resolvedApkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ht-btn ht-btn-ghost"
              >
                <Download size={16} /> Tải APK Android ({APP_CONFIG.apkSizeLabel})
              </a>
              <a href="#video" className="ht-btn ht-btn-ghost">
                <Play size={15} /> Xem video
              </a>
            </div>

            <div className="ht-hero-metrics">
              <div className="ht-hero-metric">
                <strong>25+ API</strong>
                <span>Chuẩn RESTful MVC</span>
              </div>
              <div className="ht-hero-metric">
                <strong>58.9 MB</strong>
                <span>APK Android cài ngay</span>
              </div>
              <div className="ht-hero-metric">
                <strong>03 Vai trò</strong>
                <span>Admin · Điều dưỡng · Gia đình</span>
              </div>
            </div>
          </div>

          {/* Live Health Telemetry Card */}
          <div className="ht-hud-shell">
            <div className="ht-hud-top">
              <div className="ht-hud-dots">
                <span /><span /><span />
                <code style={{ fontSize: 11, color: 'var(--ht-muted)', marginLeft: 8 }}>
                  telemetry.antam.care
                </code>
              </div>
              <span className="ht-hud-status">
                <Wifi size={13} /> SYNCED
              </span>
            </div>

            <div className="ht-hud-photo">
              <img src="/images/hero-care.jpg" alt="Chăm sóc người cao tuổi tại An Tâm Senior Care" />
              <div className="ht-hud-photo-badge">
                <div>
                  <div style={{ fontWeight: 700 }}>Cụ Nguyễn Văn An</div>
                  <div style={{ fontSize: 11, opacity: 0.78 }}>Phòng 201 · Điều dưỡng Phạm Thị Mai</div>
                </div>
                <span className="ht-mono" style={{ color: '#9ee5db', fontWeight: 600, fontSize: 11 }}>
                  ● Ổn định
                </span>
              </div>
            </div>

            <div className="ht-ecg-box">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--ht-accent)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Activity size={14} /> Nhịp tim theo dõi
                </span>
                <span className="ht-mono" style={{ fontSize: 12, fontWeight: 700, color: 'var(--ht-ink)' }}>
                  {bpm} bpm
                </span>
              </div>
              <svg viewBox="0 0 360 52" width="100%" height="44" fill="none">
                <path
                  d="M0 28 H56 L66 22 L76 34 L86 8 L98 46 L108 18 L118 28 H172 L182 22 L192 34 L202 8 L214 46 L224 18 L234 28 H288 L298 22 L308 34 L318 8 L330 46 L340 18 L360 28"
                  stroke="url(#ecgGrad)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="ht-ecg-path"
                />
                <defs>
                  <linearGradient id="ecgGrad" x1="0" y1="0" x2="360" y2="0" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#1f8c82" />
                    <stop offset="0.55" stopColor="#5caea6" />
                    <stop offset="1" stopColor="#5997b8" />
                  </linearGradient>
                </defs>
              </svg>
            </div>

            <div className="ht-telemetry-grid">
              <div className="ht-tele-tile">
                <div className="ht-tele-label">Huyết áp</div>
                <div className="ht-tele-val">122/78</div>
              </div>
              <div className="ht-tele-tile">
                <div className="ht-tele-label">SpO2</div>
                <div className="ht-tele-val" style={{ color: 'var(--ht-accent)' }}>98%</div>
              </div>
              <div className="ht-tele-tile">
                <div className="ht-tele-label">Checklist ca</div>
                <div className="ht-tele-val" style={{ color: 'var(--ht-sky)' }}>5/5</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Infinite Tech Stack Marquee */}
      <div className="ht-marquee-section">
        <div className="ht-marquee-track">
          {[...TECH_STACK, ...TECH_STACK].map((item, idx) => (
            <span key={`${item}-${idx}`} className="ht-marquee-item">
              <span className="ht-marquee-dot" />
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* Bento Grid Features */}
      <section id="tinh-nang" className="ht-section">
        <div className="ht-container">
          <div className="ht-section-head ht-reveal">
            <div className="ht-pill" style={{ marginBottom: 14 }}>
              <Sparkles size={13} /> MODULES CỐT LÕI
            </div>
            <h2 className="ht-h2">Tất cả quy trình chăm sóc trong một kiến trúc thống nhất.</h2>
            <p className="ht-sub">
              Mỗi tính năng được thiết kế để giảm thao tác thừa cho điều dưỡng và tăng tối đa sự minh
              bạch cho gia đình.
            </p>
          </div>

          <div className="ht-bento">
            <div className="ht-bento-card ht-span-7 ht-reveal">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
                <div>
                  <div className="ht-icon-box" style={{ marginBottom: 14 }}>
                    <CalendarCheck2 size={20} />
                  </div>
                  <h3>Ca hỗ trợ & Checklist thời gian thực</h3>
                  <p>Phân ca sáng, chiều, tối, đêm. Người chăm sóc nhận ca, tích từng đầu việc và bàn giao tức thì.</p>
                </div>
                <span className="ht-mono" style={{ fontSize: 12, color: 'var(--ht-accent)', fontWeight: 700 }}>
                  100% DONE
                </span>
              </div>
              <div className="ht-mini-checklist">
                {[
                  { title: 'Vệ sinh cá nhân & chuẩn bị bữa sáng ít muối', time: '07:20' },
                  { title: 'Đo huyết áp, nhịp tim, nhiệt độ, SpO2', time: '08:05' },
                  { title: 'Cho uống thuốc Amlodipine 5mg sau ăn', time: '08:30' },
                ].map((t) => (
                  <div key={t.title} className="ht-mini-task">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
                      <CheckCircle2 size={16} color="#14b8a6" />
                      {t.title}
                    </span>
                    <span className="ht-mono" style={{ fontSize: 11.5, color: 'var(--ht-muted)' }}>{t.time}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="ht-bento-card ht-span-5 ht-reveal" style={{ '--d': '80ms' }}>
              <div>
                <div className="ht-icon-box" style={{ marginBottom: 14 }}>
                  <NotebookPen size={20} />
                </div>
                <h3>Nhật ký sinh hiệu</h3>
                <p>Theo dõi huyết áp, đường huyết, giấc ngủ, lượng nước & cảnh báo sớm khi bất thường.</p>
              </div>
              <div className="ht-bento-img">
                <img src="/images/vitals-journal.jpg" alt="Nhật ký sinh hiệu" />
              </div>
            </div>

            <div className="ht-bento-card ht-span-5 ht-reveal">
              <div>
                <div className="ht-icon-box" style={{ marginBottom: 14 }}>
                  <MessageSquareHeart size={20} />
                </div>
                <h3>Yêu cầu gia đình</h3>
                <p>Gia đình gửi dặn dò chế độ ăn, thuốc men, vận động kèm mức ưu tiên; điều dưỡng phản hồi ngay.</p>
              </div>
              <div className="ht-bento-img">
                <img src="/images/family-connect.jpg" alt="Yêu cầu gia đình" />
              </div>
            </div>

            <div className="ht-bento-card ht-span-7 ht-reveal" style={{ '--d': '80ms' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
                <div>
                  <div className="ht-icon-box" style={{ marginBottom: 14 }}>
                    <BarChart3 size={20} />
                  </div>
                  <h3>Báo cáo & Biểu đồ xu hướng sức khỏe</h3>
                  <p>Tổng hợp 7–30 ngày trực quan bằng Recharts, tỷ lệ tuân thủ thuốc và xuất báo cáo in gửi bác sĩ.</p>
                </div>
                <Link to={user ? '/reports' : '/login'} className="ht-btn ht-btn-ghost ht-btn-sm">
                  Xem mẫu <ArrowRight size={13} />
                </Link>
              </div>
              <div className="ht-spec-row" style={{ margin: 0 }}>
                <div className="ht-spec-box">
                  <strong style={{ color: 'var(--ht-accent)' }}>91%</strong>
                  <span>Hoàn thành ca 14 ngày</span>
                </div>
                <div className="ht-spec-box">
                  <strong style={{ color: 'var(--ht-sky)' }}>128/80</strong>
                  <span>Huyết áp trung bình</span>
                </div>
                <div className="ht-spec-box">
                  <strong>100%</strong>
                  <span>Tuân thủ dùng thuốc</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Founder Story — Trần Huỳnh Vũ */}
      <section id="cau-chuyen" className="ht-section ht-section-alt">
        <div className="ht-container">
          <div className="ht-founder-card ht-reveal">
            <div className="ht-founder-photo">
              <img src="/images/embrace-care.jpg" alt="Câu chuyện An Tâm Senior Care" />
              <div className="ht-founder-chip">
                <strong>Trần Huỳnh Vũ</strong>
                <span className="ht-mono" style={{ color: '#2dd4bf', fontSize: 11 }}>FOUNDER · DEV</span>
              </div>
            </div>

            <div>
              <div className="ht-pill" style={{ marginBottom: 14 }}>
                CÂU CHUYỆN SÁNG LẬP
              </div>
              <h2 className="ht-h2">
                Công nghệ bắt đầu từ sự quan tâm của <span className="ht-gradient-text">Trần Huỳnh Vũ</span>.
              </h2>
              <blockquote className="ht-quote">
                “Với tôi, một hệ thống tốt không chỉ hiện đại ở mã nguồn hay giao diện, mà phải giúp
                người con ở xa yên lòng khi biết cha mẹ hôm nay ăn ngon, uống thuốc đúng giờ và luôn
                có người kề bên.”
              </blockquote>
              <p className="ht-sub" style={{ marginBottom: 16 }}>
                Xuất phát từ nhu cầu thực tế của nhiều gia đình Việt Nam,{' '}
                <strong style={{ color: 'var(--ht-ink)' }}>Trần Huỳnh Vũ</strong> đã xây dựng trọn
                gói hệ sinh thái <strong style={{ color: 'var(--ht-ink)' }}>An Tâm Senior Care</strong>{' '}
                gồm Website React, ứng dụng Android React Native (.APK) và Backend Node.js – Express –
                MongoDB Atlas dùng chung một luồng dữ liệu trực tuyến.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 24 }}>
                <Link to={user ? '/dashboard' : '/login'} className="ht-btn ht-btn-primary">
                  Trải nghiệm hệ thống <ArrowRight size={15} />
                </Link>
                <a
                  href={APP_CONFIG.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ht-btn ht-btn-ghost"
                >
                  GitHub Repository <ExternalLink size={14} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HD Video Console */}
      <section id="video" className="ht-section ht-video-section">
        <div className="ht-container">
          <div className="ht-section-head ht-reveal" style={{ maxWidth: 760 }}>
            <div className="ht-pill" style={{ color: '#a8e0d8', background: 'rgba(125,211,201,0.14)', borderColor: 'rgba(125,211,201,0.28)' }}>
              <Play size={12} /> Thước phim thực tế
            </div>
            <h2 className="ht-h2" style={{ color: '#f0f5f4' }}>
              Trải nghiệm bình yên cùng <span style={{ color: '#8ad4cb' }}>An Tâm</span>.
            </h2>
            <p className="ht-sub" style={{ color: '#aec0bc' }}>
              Ba thước phim HD thể hiện trọn vẹn tinh thần chăm sóc tận tâm và sự bình yên mà hệ
              thống hướng tới mỗi ngày.
            </p>
          </div>
          <div className="ht-reveal" style={{ '--d': '80ms' }}>
            <VideoShowcase />
          </div>
        </div>
      </section>

      {/* Android APK Device Download Hub */}
      <section id="tai-app" className="ht-section">
        <div className="ht-container">
          <div className="ht-apk-grid">
            <div className="ht-reveal">
              <div className="ht-phone-frame">
                <div className="ht-phone-screen">
                  <div className="ht-phone-notch" />
                  <div className="ht-phone-app-head">
                    <img src="/icons/icon-192.png" alt="An Tâm App Icon" />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 16, color: '#1b2c2a' }}>An Tâm Senior Care</div>
                      <div className="ht-mono" style={{ fontSize: 11, color: '#147a71' }}>
                        v{APP_CONFIG.version} · Sẵn sàng cài đặt
                      </div>
                    </div>
                  </div>
                  <div className="ht-phone-widget">
                    <div style={{ fontSize: 11, color: '#687e7a', marginBottom: 4 }}>CA HÔM NAY</div>
                    <div style={{ fontWeight: 700, fontSize: 15, color: '#1b2c2a' }}>Cụ Nguyễn Văn An</div>
                    <div style={{ fontSize: 12, color: '#5b6f6c', marginTop: 2 }}>
                      07:00 – 11:30 · Hoàn thành 5/5 việc
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div className="ht-phone-widget">
                      <div style={{ fontSize: 10.5, color: '#687e7a' }}>HUYẾT ÁP</div>
                      <div className="ht-mono" style={{ fontSize: 18, fontWeight: 600, color: '#147a71' }}>122/78</div>
                    </div>
                    <div className="ht-phone-widget">
                      <div style={{ fontSize: 10.5, color: '#687e7a' }}>NHỊP TIM</div>
                      <div className="ht-mono" style={{ fontSize: 18, fontWeight: 600, color: '#4a89a8' }}>{bpm}</div>
                    </div>
                  </div>
                  <a
                    href={resolvedApkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ht-btn ht-btn-primary"
                    style={{ width: '100%', padding: '11px' }}
                  >
                    <Download size={15} /> Tải APK · {APP_CONFIG.apkSizeLabel}
                  </a>
                </div>
              </div>
            </div>

            <div className="ht-reveal" style={{ '--d': '90ms' }}>
              <div className="ht-pill">
                <span className="ht-live-dot" />
                <span className="ht-mono">ANDROID APK v{APP_CONFIG.version} · ĐÃ PHÁT HÀNH</span>
              </div>
              <h2 className="ht-h2">
                Cài thẳng lên điện thoại <span className="ht-gradient-text">Android & iOS</span>.
              </h2>
              <p className="ht-sub">
                File cài đặt gốc <strong>an-tam-senior-care.apk</strong> đã được GitHub Actions biên
                dịch sẵn và liên kết trực tiếp với Backend Render + MongoDB Atlas.
              </p>

              <div className="ht-spec-row">
                <div className="ht-spec-box">
                  <strong>{APP_CONFIG.apkSizeLabel}</strong>
                  <span>Dung lượng APK</span>
                </div>
                <div className="ht-spec-box">
                  <strong>{APP_CONFIG.androidMinVersion}</strong>
                  <span>Tương thích</span>
                </div>
                <div className="ht-spec-box">
                  <strong>v{APP_CONFIG.version}</strong>
                  <span>Release chính thức</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <a
                  href={resolvedApkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ht-btn ht-btn-primary"
                >
                  <Download size={16} /> Tải APK trực tiếp
                </a>
                <button type="button" className="ht-btn ht-btn-ghost" onClick={handleInstallPwa}>
                  <Smartphone size={16} />
                  {pwaInstalled ? 'Đã cài PWA' : deferredPrompt ? 'Cài PWA 1 chạm' : 'Hướng dẫn iPhone'}
                </button>
                <button type="button" className="ht-btn ht-btn-ghost" onClick={handleCopyApiUrl}>
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  {copied ? 'Đã copy API' : 'Copy API'}
                </button>
              </div>

              <div className="ht-qr-panel">
                <div style={{ padding: 10, borderRadius: 12, background: '#fff', border: '1px solid rgba(15,23,42,0.1)', flexShrink: 0 }}>
                  <QRCodeSVG value={resolvedApkUrl} size={106} level="M" fgColor="#0a141c" />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>
                    Quét QR bằng Android để tải ngay APK
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--ht-muted)', lineHeight: 1.55 }}>
                    Mở camera quét mã để tải <code>an-tam-senior-care.apk</code> từ{' '}
                    <a
                      href={APP_CONFIG.releasesUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'var(--ht-accent)', fontWeight: 600, textDecoration: 'underline' }}
                    >
                      GitHub Releases
                    </a>
                    . Cài xong đăng nhập là đồng bộ ngay với Website!
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* System Architecture Pipeline */}
      <section id="kien-truc" className="ht-section ht-section-alt">
        <div className="ht-container">
          <div className="ht-section-head ht-reveal">
            <div className="ht-pill"><Server size={13} /> SYSTEM ARCHITECTURE</div>
            <h2 className="ht-h2">Kiến trúc 4 tầng chuẩn công nghiệp.</h2>
            <p className="ht-sub">Thiết kế tách lớp rõ ràng, bảo mật JWT và tự động triển khai qua GitHub Actions + Render + MongoDB Atlas.</p>
          </div>
          <div className="ht-pipeline">
            {PIPELINE.map((node, i) => (
              <div key={node.step} className="ht-node ht-reveal" style={{ '--d': `${i * 70}ms` }}>
                <div className="ht-node-step">{node.step}</div>
                <h4>{node.title}</h4>
                <p>{node.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Mosaic */}
      <section id="hinh-anh" className="ht-section">
        <div className="ht-container">
          <div className="ht-section-head ht-reveal">
            <div className="ht-pill"><HeartPulse size={13} /> THƯ VIỆN HÌNH ẢNH</div>
            <h2 className="ht-h2">Những khoảnh khắc đời thường ấm áp.</h2>
            <p className="ht-sub">Nhấn vào bất kỳ hình ảnh nào để phóng to toàn màn hình.</p>
          </div>
          <div className="ht-gallery">
            {GALLERY_PHOTOS.map((photo, idx) => (
              <button
                key={photo.src}
                type="button"
                className="ht-photo-card ht-reveal"
                style={{ '--d': `${(idx % 3) * 60}ms` }}
                onClick={() => setLightboxPhoto(photo)}
              >
                <img src={photo.src} alt={photo.title} />
                <div className="ht-photo-cap">
                  <strong>{photo.title}</strong>
                  <span>{photo.subtitle}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Roles & Testimonials */}
      <section id="vai-tro" className="ht-section ht-section-alt">
        <div className="ht-container">
          <div className="ht-section-head center ht-reveal">
            <div className="ht-pill"><ShieldCheck size={13} /> TRẢI NGHIỆM 3 VAI TRÒ</div>
            <h2 className="ht-h2">Chọn vai trò để đăng nhập thử ngay.</h2>
            <p className="ht-sub">Dữ liệu mẫu đã nạp sẵn trên MongoDB Atlas để kiểm thử trực tiếp.</p>
          </div>

          <div className="ht-grid-3 ht-reveal">
            {[
              {
                tag: '01 · ADMIN',
                title: 'Quản lý điều phối',
                desc: 'Quản lý hồ sơ người cao tuổi, điều dưỡng, phân ca hỗ trợ và xem báo cáo hiệu suất toàn hệ thống.',
                email: 'admin@antam.vn',
                label: 'Đăng nhập Quản lý',
              },
              {
                tag: '02 · CAREGIVER',
                title: 'Người chăm sóc',
                desc: 'Nhận ca, tích checklist công việc, cập nhật nhật ký sinh hiệu và phản hồi yêu cầu gia đình.',
                email: 'mai.care@antam.vn',
                label: 'Đăng nhập Điều dưỡng',
              },
              {
                tag: '03 · FAMILY',
                title: 'Gia đình',
                desc: 'Thêm người thân, xem biểu đồ sức khỏe 14 ngày, xác nhận nhật ký và gửi yêu cầu chăm sóc.',
                email: 'ha.family@antam.vn',
                label: 'Đăng nhập Gia đình',
              },
            ].map((r) => (
              <div key={r.tag} className="ht-card">
                <span className="ht-mono" style={{ fontSize: 11, color: 'var(--ht-accent)', fontWeight: 700 }}>{r.tag}</span>
                <h3 style={{ fontFamily: 'var(--ht-display)', fontSize: 22, margin: 0 }}>{r.title}</h3>
                <p style={{ fontSize: 14, color: 'var(--ht-muted)', margin: 0, flex: 1 }}>{r.desc}</p>
                <button
                  type="button"
                  className="ht-btn ht-btn-ghost ht-btn-sm"
                  style={{ alignSelf: 'flex-start' }}
                  onClick={() => navigate(`/login?demo=${r.email}`)}
                >
                  {r.label} <ArrowRight size={13} />
                </button>
              </div>
            ))}
          </div>

          <div className="ht-grid-3" style={{ marginTop: 28 }}>
            {TESTIMONIALS.map((t, idx) => (
              <div key={t.name} className="ht-card ht-reveal" style={{ '--d': `${idx * 60}ms` }}>
                <p style={{ fontSize: 14.5, lineHeight: 1.65, color: 'var(--ht-ink-soft)', margin: 0, flex: 1 }}>
                  {t.quote}
                </p>
                <div style={{ borderTop: '1px solid var(--ht-line)', paddingTop: 12 }}>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{t.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--ht-muted)' }}>{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="ht-section">
        <div className="ht-container" style={{ maxWidth: 860 }}>
          <div className="ht-section-head center ht-reveal">
            <div className="ht-pill"><Database size={13} /> FAQ</div>
            <h2 className="ht-h2">Câu hỏi thường gặp.</h2>
          </div>
          <div className="ht-faq-list ht-reveal">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="ht-faq-item">
                  <button
                    type="button"
                    className="ht-faq-btn"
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
                      }}
                    />
                  </button>
                  {isOpen && <div className="ht-faq-body">{item.a}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="ht-footer">
        <div className="ht-container">
          <div className="ht-footer-top">
            <div>
              <div className="ht-brand" style={{ color: '#fff', fontSize: 18, marginBottom: 12 }}>
                <span className="ht-brand-mark"><HeartPulse size={18} /></span>
                An Tâm Senior Care
              </div>
              <p style={{ color: '#94a3b8', fontSize: 13.5, maxWidth: 380, lineHeight: 1.7 }}>
                Thực hiện bởi <strong style={{ color: '#fff' }}>Trần Huỳnh Vũ</strong> — Đề tài 20:
                Senior Care (React Web · Android APK · Node.js Express MVC · MongoDB Atlas).
              </p>
            </div>
            <div>
              <h5>Sản phẩm</h5>
              <ul>
                <li><a href="#tinh-nang">Tính năng Bento</a></li>
                <li><a href="#video">Video HD</a></li>
                <li><a href="#tai-app">Tải APK Android</a></li>
                <li><a href="#kien-truc">Kiến trúc 4 tầng</a></li>
              </ul>
            </div>
            <div>
              <h5>Truy cập</h5>
              <ul>
                <li><Link to="/login">Đăng nhập</Link></li>
                <li><Link to="/dashboard">Bảng điều khiển</Link></li>
                <li><Link to="/reports">Báo cáo sức khỏe</Link></li>
                <li><a href={resolvedApkUrl} target="_blank" rel="noopener noreferrer">Tải APK v{APP_CONFIG.version}</a></li>
              </ul>
            </div>
            <div>
              <h5>Nhà phát triển</h5>
              <ul>
                <li><a href={APP_CONFIG.githubUrl} target="_blank" rel="noopener noreferrer">GitHub Repo</a></li>
                <li><a href={APP_CONFIG.releasesUrl} target="_blank" rel="noopener noreferrer">GitHub Releases</a></li>
                <li><a href={`${APP_CONFIG.apiBaseUrl}/health`} target="_blank" rel="noopener noreferrer">API Health Status</a></li>
              </ul>
            </div>
          </div>
          <div className="ht-footer-bottom">
            <span>© {new Date().getFullYear()} An Tâm Senior Care · Developed by Trần Huỳnh Vũ.</span>
            <span className="ht-mono">{APP_CONFIG.packageName} · v{APP_CONFIG.version}</span>
          </div>
        </div>
      </footer>

      {/* Photo Lightbox */}
      {lightboxPhoto && (
        <div className="sq-lightbox" onClick={() => setLightboxPhoto(null)}>
          <button
            type="button"
            className="sq-icon-circle"
            onClick={() => setLightboxPhoto(null)}
            aria-label="Đóng ảnh"
            style={{ position: 'absolute', top: 24, right: 24 }}
          >
            <X size={20} />
          </button>
          <img src={lightboxPhoto.src} alt={lightboxPhoto.title} onClick={(e) => e.stopPropagation()} />
          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <div style={{ fontFamily: 'var(--ht-display)', fontSize: 20, fontWeight: 700 }}>{lightboxPhoto.title}</div>
            <div style={{ fontSize: 13.5, color: 'rgba(255,255,255,0.72)', marginTop: 4 }}>{lightboxPhoto.subtitle}</div>
          </div>
        </div>
      )}

      {/* iPhone / Manual PWA Modal */}
      {apkModalOpen && (
        <div className="ht-modal-backdrop" onClick={() => setApkModalOpen(false)}>
          <div className="ht-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ fontFamily: 'var(--ht-display)', fontSize: 22, margin: 0 }}>Cài app An Tâm lên điện thoại</h3>
              <button type="button" className="ht-btn ht-btn-ghost ht-btn-sm" onClick={() => setApkModalOpen(false)} aria-label="Đóng">
                <X size={16} />
              </button>
            </div>
            <div style={{ display: 'grid', gap: 12, fontSize: 13.5, color: 'var(--ht-ink-soft)', lineHeight: 1.65 }}>
              <div style={{ padding: 14, borderRadius: 14, background: 'var(--ht-bg-alt)', border: '1px solid var(--ht-line)' }}>
                <strong style={{ color: 'var(--ht-ink)' }}>Android (APK chính thức – {APP_CONFIG.apkSizeLabel}):</strong>
                <div>Bấm <strong>Tải APK trực tiếp</strong> bên dưới, mở file tải về và chọn Cài đặt.</div>
              </div>
              <div style={{ padding: 14, borderRadius: 14, background: 'var(--ht-bg-alt)', border: '1px solid var(--ht-line)' }}>
                <strong style={{ color: 'var(--ht-ink)' }}>iPhone / Safari (PWA):</strong>
                <div>Bấm biểu tượng <strong>Chia sẻ</strong> → chọn <strong>“Thêm vào Màn hình chính”</strong> để dùng toàn màn hình như app thật.</div>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
              <a href={resolvedApkUrl} target="_blank" rel="noopener noreferrer" className="ht-btn ht-btn-primary ht-btn-sm">
                <Download size={14} /> Tải APK trực tiếp
              </a>
              <button type="button" className="ht-btn ht-btn-ghost ht-btn-sm" onClick={() => setApkModalOpen(false)}>Đóng</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
