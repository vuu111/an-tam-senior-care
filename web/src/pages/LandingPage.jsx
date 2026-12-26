import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  HeartPulse,
  Menu,
  Play,
  Server,
  ShieldCheck,
  Smartphone,
  Database,
  Globe,
  Layers,
  X,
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

const JOURNEY = [
  {
    step: '01 · Khởi nguồn',
    title: 'Từ câu chuyện gia đình',
    desc: 'Trần Huỳnh Vũ ấp ủ ý tưởng khi thấy nhiều gia đình đi làm xa luôn lo lắng không biết bố mẹ ở nhà ăn uống, uống thuốc và huyết áp thế nào.',
  },
  {
    step: '02 · Kiến trúc MVC',
    title: 'Thiết kế Backend REST API',
    desc: 'Xây dựng chuẩn mô hình MVC bằng Node.js, Express và Mongoose với 5 collection liên kết chặt chẽ và bảo mật JWT theo vai trò.',
  },
  {
    step: '03 · Đa nền tảng',
    title: 'Website & Android đồng bộ',
    desc: 'Phát triển song song Web React (Vite + Recharts) và ứng dụng di động React Native (Expo) dùng chung một máy chủ dữ liệu.',
  },
  {
    step: '04 · Triển khai Cloud',
    title: 'MongoDB Atlas & Render',
    desc: 'Đưa toàn bộ cơ sở dữ liệu lên MongoDB Atlas, API và Website lên Render, sẵn sàng truy cập online từ mọi thiết bị.',
  },
];

const GALLERY_PHOTOS = [
  {
    src: '/images/embrace-care.jpg',
    title: 'Nụ cười ấm áp bên người thân',
    subtitle: 'Mục tiêu lớn nhất của mọi quy trình chăm sóc tận tâm.',
  },
  {
    src: '/images/support-hands.jpg',
    title: 'Bàn tay luôn sẵn sàng sẻ chia',
    subtitle: 'Đồng hành nhẹ nhàng trong từng sinh hoạt thường ngày.',
  },
  {
    src: '/images/health-check.jpg',
    title: 'Đội ngũ điều dưỡng tận tình',
    subtitle: 'Phân công rõ ràng ca sáng, chiều, tối theo từng hồ sơ.',
  },
  {
    src: '/images/family-album.jpg',
    title: 'Gắn kết ký ức gia đình',
    subtitle: 'Giữ gìn tinh thần vui khỏe bên những câu chuyện quen thuộc.',
  },
  {
    src: '/images/evening-calm.jpg',
    title: 'Buổi tối yên bình',
    subtitle: 'Nhật ký cuối ngày cập nhật đầy đủ để con cháu an tâm nghỉ ngơi.',
  },
  {
    src: '/images/shift-care.jpg',
    title: 'Vận động nhẹ đúng lịch',
    subtitle: 'Tích xác nhận từng bài tập phục hồi và uống thuốc trực tiếp trên app.',
  },
];

const ARCHITECTURE = [
  {
    icon: Server,
    title: 'Node.js & Express MVC',
    desc: 'Phân tách rõ models, controllers, routes và middleware, dễ mở rộng và bảo trì theo đúng chuẩn đồ án chuyên ngành.',
  },
  {
    icon: Database,
    title: 'MongoDB Atlas Cloud',
    desc: 'Lưu trữ đám mây ổn định cho Users, Seniors, CareShifts, FamilyRequests và CareLogs với sao lưu liên tục.',
  },
  {
    icon: Globe,
    title: 'React + Vite + Recharts',
    desc: 'Giao diện web hiện đại, chế độ Ngày/Đêm đồng bộ, biểu đồ huyết áp trực quan và hỗ trợ in báo cáo PDF.',
  },
  {
    icon: Smartphone,
    title: 'React Native (Expo)',
    desc: 'Ứng dụng Android 5 tab cho điều dưỡng và gia đình, hỗ trợ cấu hình API online & xuất file APK qua EAS Build.',
  },
  {
    icon: ShieldCheck,
    title: 'JWT & Phân quyền RBAC',
    desc: 'Xác thực an toàn bằng bcrypt + JWT. Gia đình chỉ truy cập hồ sơ người thân mình tạo hoặc được liên kết.',
  },
  {
    icon: Layers,
    title: 'RESTful API & Postman',
    desc: 'Hơn 25 endpoints chuẩn REST đi kèm tài liệu docs/API_DOCS.md và bộ kiểm thử Postman sẵn sàng bảo vệ.',
  },
];

const TESTIMONIALS = [
  {
    quote:
      '“Đi công tác xa vẫn xem được bố ăn gì sáng nay, huyết áp bao nhiêu và đã uống thuốc chưa — thực sự yên tâm hơn rất nhiều.”',
    name: 'Nguyễn Thu Hà',
    role: 'Thành viên gia đình · Hà Nội',
  },
  {
    quote:
      '“Checklist từng ca giúp em không bao giờ bỏ sót việc đo sinh hiệu hay nhắc thuốc. Ghi nhật ký trên điện thoại chỉ mất chưa tới một phút.”',
    name: 'Phạm Thị Mai',
    role: 'Điều dưỡng lão khoa · An Tâm Care',
  },
  {
    quote:
      '“Điểm hay nhất là mọi phản hồi giữa gia đình và người chăm sóc đều lưu lại minh bạch, kèm báo cáo tuần rất dễ trình bày cho bác sĩ.”',
    name: 'Trần Đức Huy',
    role: 'Thành viên gia đình · TP.HCM',
  },
];

const FAQS = [
  {
    q: 'An Tâm Senior Care hoạt động trên những thiết bị nào?',
    a: 'Hệ thống chạy đồng bộ trên trình duyệt Web (máy tính, máy tính bảng, điện thoại) và ứng dụng di động Android (React Native / Expo). Cả hai dùng chung một Backend REST API trên Render và cơ sở dữ liệu MongoDB Atlas.',
  },
  {
    q: 'Tài khoản Gia đình có thể tự thêm hồ sơ người cao tuổi không?',
    a: 'Có. Sau khi đăng nhập vai trò Gia đình, bạn vào mục "Hồ sơ người cao tuổi" và bấm "+ Thêm người cao tuổi" (hoặc bấm trực tiếp trong popup Gửi yêu cầu). Hồ sơ sẽ tự động liên kết vào tài khoản của bạn.',
  },
  {
    q: 'Làm sao để tải và cài file APK trên điện thoại Android?',
    a: 'Mở thư mục mobile/ và chạy file build-apk.ps1 để Expo EAS Build xuất file .apk miễn phí trên cloud. Sau đó dán link .apk vào biến môi trường VITE_APK_URL trên Render/Vercel để nút "Tải APK" và mã QR hoạt động trực tiếp.',
  },
  {
    q: 'Dữ liệu sức khỏe và phân quyền có an toàn không?',
    a: 'Mật khẩu được mã hóa bằng bcryptjs, mọi API đều yêu cầu JWT Bearer token và kiểm tra quyền truy cập theo vai trò (admin, caregiver, family). Gia đình chỉ xem và chỉnh sửa được hồ sơ người thân đã liên kết.',
  },
];

export default function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);
  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const [apkModalOpen, setApkModalOpen] = useState(false);
  const [remoteApkUrl, setRemoteApkUrl] = useState(APP_CONFIG.apkUrl);
  const [copied, setCopied] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [pwaInstalled, setPwaInstalled] = useState(false);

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
        setScrolled(y > 48);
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
    const els = document.querySelectorAll('.sq-reveal');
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
      { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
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
  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : APP_CONFIG.webUrl;
  const qrValue = resolvedApkUrl || `${currentOrigin}/login`;

  const currentFeature = FEATURES[activeTab];

  const handleInstallPwa = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setPwaInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      setApkModalOpen(true);
    }
  };

  const handleDownloadClick = () => {
    window.open(resolvedApkUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCopyApiUrl = async () => {
    try {
      await navigator.clipboard.writeText('https://an-tam-senior-care.onrender.com/api');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div className="sq-root">
      <div className="sq-scroll-bar" style={{ width: `${scrollPct}%` }} />

      {/* Sticky Editorial Navbar */}
      <header className={`sq-nav ${scrolled ? 'scrolled' : ''}`}>
        <a href="#top" className="sq-brand">
          <span className="sq-brand-mark">
            <HeartPulse size={15} />
          </span>
          <span>AN TÂM</span>
        </a>

        <nav className="sq-nav-links">
          <a href="#cau-chuyen" className="sq-nav-link">Câu chuyện</a>
          <a href="#tinh-nang" className="sq-nav-link">Tính năng</a>
          <a href="#video" className="sq-nav-link">Video</a>
          <a href="#hinh-anh" className="sq-nav-link">Hình ảnh</a>
          <a href="#tai-app" className="sq-nav-link">Tải APK</a>
          <a href="#faq" className="sq-nav-link">Hỏi đáp</a>
        </nav>

        <div className="sq-nav-actions">
          <ThemeToggle variant="landing" />
          {user ? (
            <Link
              to="/dashboard"
              className={`sq-btn sq-btn-sm ${scrolled ? 'sq-btn-dark' : 'sq-btn-light'}`}
            >
              Bảng điều khiển <ArrowRight size={14} />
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
                <span className="sq-brand-mark"><HeartPulse size={15} /></span>
                AN TÂM
              </span>
              <button type="button" className="sq-icon-circle" onClick={() => setMenuOpen(false)} aria-label="Đóng menu">
                <X size={20} />
              </button>
            </div>
            <div className="sq-mobile-drawer-links">
              <a href="#cau-chuyen" onClick={() => setMenuOpen(false)}>Câu chuyện Trần Huỳnh Vũ</a>
              <a href="#tinh-nang" onClick={() => setMenuOpen(false)}>Tính năng cốt lõi</a>
              <a href="#video" onClick={() => setMenuOpen(false)}>Video thực tế</a>
              <a href="#hinh-anh" onClick={() => setMenuOpen(false)}>Thư viện hình ảnh</a>
              <a href="#tai-app" onClick={() => setMenuOpen(false)}>Tải APK Android</a>
              <a href="#faq" onClick={() => setMenuOpen(false)}>Câu hỏi thường gặp</a>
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
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section id="top" className="sq-hero">
        <img
          src="/images/hero-care.jpg"
          alt="Điều dưỡng chăm sóc người cao tuổi trong không gian ngập nắng"
          className="sq-hero-bg"
        />
        <div className="sq-hero-scrim" />

        <div className="sq-container sq-hero-inner">
          <div className="sq-hero-stagger">
            <div className="sq-eyebrow">An Tâm Senior Care · Phát triển bởi Trần Huỳnh Vũ</div>
            <h1 className="sq-hero-title">
              Chăm sóc tận tâm,
              <br />
              <em>hiện diện</em> từng khoảnh khắc.
            </h1>
            <p className="sq-hero-sub">
              Nền tảng quản lý ca hỗ trợ sinh hoạt, điều dưỡng phụ trách, nhật ký sinh hiệu và kết nối
              gia đình — đồng bộ trực tiếp giữa Website và ứng dụng di động Android.
            </p>
            <div className="sq-hero-cta">
              <Link to={user ? '/dashboard' : '/login'} className="sq-btn sq-btn-light">
                {user ? 'Mở bảng điều khiển' : 'Vào hệ thống web'} <ArrowRight size={15} />
              </Link>
              <a href="#tai-app" className="sq-btn sq-btn-outline-light">
                <Download size={15} /> Tải APK Android
              </a>
              <a href="#video" className="sq-btn sq-btn-outline-light">
                <Play size={14} /> Xem video thực tế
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
      </section>

      {/* Founder Story Section — Trần Huỳnh Vũ */}
      <section id="cau-chuyen" className="sq-section">
        <div className="sq-container">
          <div className="sq-founder-grid">
            <div className="sq-founder-photo-wrap sq-reveal">
              <div className="sq-founder-photo">
                <img
                  src="/images/embrace-care.jpg"
                  alt="Nụ cười hạnh phúc giữa người thân và người cao tuổi"
                />
              </div>
              <div className="sq-founder-caption">
                <strong>An Tâm Senior Care</strong>
                <span>Câu chuyện dự án · Trần Huỳnh Vũ</span>
              </div>
            </div>

            <div className="sq-reveal" style={{ '--d': '90ms' }}>
              <div className="sq-eyebrow" style={{ color: 'var(--sq-muted)' }}>
                Câu chuyện sáng lập
              </div>
              <h2 className="sq-display" style={{ marginBottom: 28 }}>
                Từ nỗi trăn trở của một người con — <em>Trần Huỳnh Vũ</em>.
              </h2>

              <blockquote className="sq-quote-block">
                “Với tôi, công nghệ ý nghĩa nhất không phải là những tính năng phức tạp, mà là giúp
                con cháu ở xa vẫn yên lòng khi biết ông bà hôm nay ăn ngon miệng, uống thuốc đúng giờ
                và mỉm cười bình an.”
              </blockquote>

              <p className="sq-lead">
                Dự án <strong>An Tâm Senior Care</strong> được khởi xướng và phát triển bởi{' '}
                <strong>Trần Huỳnh Vũ</strong> xuất phát từ thực tế rất gần gũi: giữa nhịp sống bận
                rộn, nhiều gia đình phải gửi gắm việc chăm sóc cha mẹ lớn tuổi cho điều dưỡng hoặc
                người thân luân phiên, nhưng thông tin lại rời rạc qua từng tờ giấy ghi chú và tin
                nhắn ngắn ngủi.
              </p>
              <p className="sq-lead">
                Từ mong muốn đó, tôi thiết kế một hệ sinh thái trọn vẹn gồm{' '}
                <strong>Website quản trị & cổng gia đình</strong>,{' '}
                <strong>ứng dụng Android React Native</strong> và{' '}
                <strong>máy chủ Node.js – Express – MongoDB Atlas</strong> dùng chung, giúp mọi ca
                chăm sóc, chỉ số sinh hiệu và lời dặn của gia đình luôn minh bạch, ấm áp và dễ theo
                dõi mỗi ngày.
              </p>

              <div className="sq-signature">
                <div className="sq-signature-name">Trần Huỳnh Vũ</div>
                <div className="sq-signature-role">
                  Tác giả & Người phát triển · Đề tài 20 – Senior Care
                </div>
              </div>

              <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                <Link to={user ? '/dashboard' : '/login'} className="sq-btn sq-btn-dark">
                  Khám phá hệ thống <ArrowUpRight size={15} />
                </Link>
                <a
                  href={APP_CONFIG.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sq-btn sq-btn-outline-dark"
                >
                  Xem mã nguồn <ExternalLink size={14} />
                </a>
              </div>
            </div>
          </div>

          {/* Development Journey Timeline */}
          <div className="sq-journey sq-reveal">
            {JOURNEY.map((j) => (
              <div key={j.step} className="sq-journey-item">
                <div className="sq-journey-step">{j.step}</div>
                <h4>{j.title}</h4>
                <p>{j.desc}</p>
              </div>
            ))}
          </div>

          <div className="sq-stats-strip sq-reveal">
            <div>
              <div className="sq-stat-num">05</div>
              <div className="sq-stat-label">Phân hệ quản trị đồng bộ</div>
            </div>
            <div>
              <div className="sq-stat-num">25+</div>
              <div className="sq-stat-label">RESTful API Endpoints</div>
            </div>
            <div>
              <div className="sq-stat-num">100%</div>
              <div className="sq-stat-label">Phân quyền JWT theo vai trò</div>
            </div>
            <div>
              <div className="sq-stat-num">Cloud</div>
              <div className="sq-stat-label">Render & MongoDB Atlas</div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Feature Showcase */}
      <section id="tinh-nang" className="sq-section sq-section-stone">
        <div className="sq-container">
          <div className="sq-showcase-header sq-reveal">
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

          <div className="sq-tab-list sq-reveal" role="tablist">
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

          <div className="sq-feature-panel sq-fade" key={currentFeature.id}>
            <div className="sq-feature-media">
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
                    color: '#0f1111',
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Check size={18} />
                </span>
              </div>
            </div>

            <div className="sq-feature-copy">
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

      {/* Dark Video Showcase (3 Real HD MP4 clips) */}
      <section id="video" className="sq-section sq-section-dark">
        <div className="sq-container">
          <div className="sq-video-head sq-reveal">
            <div>
              <div className="sq-eyebrow" style={{ color: '#5eead4' }}>
                Video thực tế
              </div>
              <h2 className="sq-display">
                Một ngày bình yên <em>cùng An Tâm</em>.
              </h2>
            </div>
            <p style={{ maxWidth: 420, margin: 0, fontSize: 14.5, color: 'rgba(255,255,255,0.72)' }}>
              Ba thước phim HD thể hiện tinh thần của nền tảng: tận tâm, dịu dàng và luôn đồng hành
              cùng người cao tuổi trong từng khoảnh khắc đời thường.
            </p>
          </div>

          <div className="sq-reveal" style={{ '--d': '80ms' }}>
            <VideoShowcase />
          </div>
        </div>
      </section>

      {/* Curated Photo Gallery with Lightbox */}
      <section id="hinh-anh" className="sq-section">
        <div className="sq-container">
          <div className="sq-showcase-header sq-reveal">
            <div>
              <div className="sq-eyebrow" style={{ color: 'var(--sq-muted)' }}>
                Thư viện hình ảnh
              </div>
              <h2 className="sq-display">
                Những <em>khoảnh khắc</em> đáng trân trọng.
              </h2>
            </div>
            <span style={{ fontSize: 13, color: 'var(--sq-muted)' }}>
              Nhấn vào từng ảnh để xem toàn màn hình
            </span>
          </div>

          <div className="sq-gallery-mosaic">
            {GALLERY_PHOTOS.map((photo, idx) => (
              <button
                key={photo.src}
                type="button"
                className="sq-photo-tile sq-reveal"
                style={{ '--d': `${(idx % 3) * 70}ms` }}
                onClick={() => setLightboxPhoto(photo)}
              >
                <img src={photo.src} alt={photo.title} />
                <div className="sq-photo-tile-caption">
                  <strong>{photo.title}</strong>
                  <span>{photo.subtitle}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Mobile Android APK Download Hub */}
      <section id="tai-app" className="sq-section sq-section-stone">
        <div className="sq-container">
          <div className="sq-apk-grid">
            <div className="sq-apk-visual sq-reveal">
              <img
                src="/images/mobile-showcase.jpg"
                alt="Ứng dụng di động An Tâm Senior Care trên Android"
              />
              <div className="sq-apk-float-badge">
                <Smartphone size={14} />
                Android · React Native Expo
              </div>
            </div>

            <div className="sq-reveal" style={{ '--d': '80ms' }}>
              <div className="sq-eyebrow" style={{ color: 'var(--sq-muted)' }}>
                Ứng dụng di động
              </div>
              <h2 className="sq-display">
                Mang theo <em>An Tâm</em> trên mọi chiếc điện thoại Android.
              </h2>
              <p className="sq-lead" style={{ marginTop: 18, marginBottom: 0 }}>
                Xác nhận ca chỉ bằng một chạm, cập nhật nhật ký sinh hiệu nhanh và theo dõi báo cáo
                14 ngày mọi lúc, kết nối trực tiếp tới máy chủ online Render & MongoDB Atlas.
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
                  <strong>Online API</strong>
                  <span>Đồng bộ 24/7</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <button type="button" className="sq-btn sq-btn-dark" onClick={handleInstallPwa}>
                  <Smartphone size={16} />
                  {pwaInstalled
                    ? 'Đã cài trên điện thoại'
                    : deferredPrompt
                    ? 'Cài app ngay (1 chạm)'
                    : 'Cài app trên điện thoại (Android / iOS)'}
                </button>
                <a
                  href={resolvedApkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sq-btn sq-btn-outline-dark"
                >
                  <Download size={16} /> Tải file APK Android
                </a>
                <button type="button" className="sq-btn sq-btn-outline-dark" onClick={handleCopyApiUrl}>
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  {copied ? 'Đã copy API' : 'Copy API'}
                </button>
              </div>

              <div className="sq-qr-box">
                <div style={{ padding: 10, background: '#fff', border: '1px solid rgba(15,17,17,0.1)', flexShrink: 0 }}>
                  <QRCodeSVG value={qrValue} size={108} level="M" fgColor="#0f1111" />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>
                    Quét mã QR để tải file APK trên Android
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--sq-muted)', lineHeight: 1.55 }}>
                    Mở camera Android quét mã QR để tải trực tiếp <code>an-tam-senior-care.apk</code>{' '}
                    từ{' '}
                    <a
                      href={APP_CONFIG.releasesUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'var(--sq-teal)', fontWeight: 600, textDecoration: 'underline' }}
                    >
                      GitHub Releases
                    </a>
                    . Bạn cũng có thể bấm <strong>Cài app trên điện thoại</strong> để dùng toàn màn hình ngay trên cả Android lẫn iPhone.
                  </div>
                </div>
              </div>

              <div className="sq-install-steps">
                <div className="sq-install-step">
                  <span className="sq-step-idx">1</span>
                  <span>
                    <strong>Cách nhanh nhất (Android & iOS):</strong> Mở trang này bằng Chrome/Safari trên điện thoại → chọn <em>“Cài app / Thêm vào Màn hình chính”</em> để dùng như app thật ngay lập tức.
                  </span>
                </div>
                <div className="sq-install-step">
                  <span className="sq-step-idx">2</span>
                  <span>
                    <strong>Cài file APK Android:</strong> Bấm <strong>Tải file APK Android</strong> (hoặc quét mã QR) → mở file tải về → cho phép <em>“Cài đặt ứng dụng không rõ nguồn gốc”</em>.
                  </span>
                </div>
                <div className="sq-install-step">
                  <span className="sq-step-idx">3</span>
                  <span>Đăng nhập — ứng dụng tự động đồng bộ trực tiếp với Website & MongoDB Atlas.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Architecture Overview */}
      <section id="kien-truc" className="sq-section">
        <div className="sq-container">
          <div className="sq-reveal">
            <div className="sq-eyebrow" style={{ color: 'var(--sq-muted)' }}>
              Kiến trúc kỹ thuật
            </div>
            <h2 className="sq-display" style={{ maxWidth: 740 }}>
              Xây dựng chuẩn mực, <em>sẵn sàng</em> mở rộng.
            </h2>
          </div>

          <div className="sq-arch-grid sq-reveal" style={{ '--d': '80ms' }}>
            {ARCHITECTURE.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="sq-arch-cell">
                  <Icon size={22} color="#0f766e" />
                  <h4>{item.title}</h4>
                  <p>{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="sq-section sq-section-stone">
        <div className="sq-container">
          <div className="sq-reveal">
            <div className="sq-eyebrow" style={{ color: 'var(--sq-muted)' }}>
              Cảm nhận người dùng
            </div>
            <h2 className="sq-display">
              Sự an tâm được <em>chia sẻ</em> mỗi ngày.
            </h2>
          </div>

          <div className="sq-testi-grid">
            {TESTIMONIALS.map((t, idx) => (
              <div
                key={t.name}
                className="sq-testi-card sq-reveal"
                style={{ '--d': `${idx * 70}ms` }}
              >
                <p className="sq-testi-quote">{t.quote}</p>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{t.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--sq-muted)', marginTop: 2 }}>{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Roles Quick Entry */}
      <section id="vai-tro" className="sq-section">
        <div className="sq-container">
          <div className="sq-reveal">
            <div className="sq-eyebrow" style={{ color: 'var(--sq-muted)' }}>
              Dành cho 3 vai trò
            </div>
            <h2 className="sq-display">
              Chọn vai trò để <em>bắt đầu</em> trải nghiệm.
            </h2>
          </div>

          <div className="sq-roles-grid sq-reveal" style={{ '--d': '80ms' }}>
            <div className="sq-role-card">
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

            <div className="sq-role-card">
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

            <div className="sq-role-card">
              <span style={{ fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--sq-muted)' }}>
                03 / Người thân
              </span>
              <h3>Gia đình</h3>
              <p>
                Thêm hồ sơ người thân, theo dõi báo cáo sức khỏe trực quan, xác nhận đã xem nhật ký
                và gửi yêu cầu chăm sóc bất cứ lúc nào.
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

      {/* FAQ Accordion */}
      <section id="faq" className="sq-section sq-section-stone">
        <div className="sq-container">
          <div className="sq-reveal">
            <div className="sq-eyebrow" style={{ color: 'var(--sq-muted)' }}>
              Giải đáp nhanh
            </div>
            <h2 className="sq-display">Câu hỏi thường gặp.</h2>
          </div>

          <div className="sq-faq-list sq-reveal" style={{ '--d': '80ms' }}>
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="sq-faq-item">
                  <button
                    type="button"
                    className="sq-faq-q"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={18}
                      style={{
                        flexShrink: 0,
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.25s ease',
                      }}
                    />
                  </button>
                  {isOpen && <div className="sq-faq-a sq-fade">{item.a}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Editorial Footer */}
      <footer className="sq-footer">
        <div className="sq-container">
          <div className="sq-footer-top">
            <div>
              <h3 className="sq-footer-wordmark">An Tâm Senior Care</h3>
              <p style={{ color: 'rgba(255,255,255,0.68)', maxWidth: 400, fontSize: 14, lineHeight: 1.7 }}>
                Thực hiện bởi <strong>Trần Huỳnh Vũ</strong> — Đề tài 20: Senior Care (Website React,
                ứng dụng Android React Native Expo và Backend Node.js + Express + MongoDB Atlas).
              </p>
            </div>

            <div>
              <h5>Điều hướng</h5>
              <ul>
                <li><a href="#cau-chuyen">Câu chuyện Trần Huỳnh Vũ</a></li>
                <li><a href="#tinh-nang">Tính năng cốt lõi</a></li>
                <li><a href="#video">Video thực tế</a></li>
                <li><a href="#hinh-anh">Thư viện hình ảnh</a></li>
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
                <li>
                  <a href="#faq">Câu hỏi thường gặp</a>
                </li>
              </ul>
            </div>
          </div>

          <div className="sq-footer-bottom">
            <span>© {new Date().getFullYear()} An Tâm Senior Care · Thiết kế & phát triển bởi Trần Huỳnh Vũ.</span>
            <span>Package: {APP_CONFIG.packageName} · v{APP_CONFIG.version}</span>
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
            style={{ position: 'absolute', top: 24, right: 24, background: 'rgba(0,0,0,0.65)', color: '#fff', borderColor: 'rgba(255,255,255,0.6)' }}
          >
            <X size={20} color="#fff" />
          </button>
          <img src={lightboxPhoto.src} alt={lightboxPhoto.title} onClick={(e) => e.stopPropagation()} />
          <div style={{ textAlign: 'center', marginTop: 18 }}>
            <div style={{ fontFamily: 'var(--sq-serif)', fontSize: 22 }}>{lightboxPhoto.title}</div>
            <div style={{ fontSize: 13.5, color: 'rgba(255,255,255,0.72)', marginTop: 4 }}>
              {lightboxPhoto.subtitle}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Install Guide Modal (iOS Safari / Manual APK fallback) */}
      {apkModalOpen && (
        <div className="sq-modal-backdrop" onClick={() => setApkModalOpen(false)}>
          <div className="sq-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div>
                <div className="sq-eyebrow" style={{ color: 'var(--sq-muted)', marginBottom: 8 }}>
                  Cài đặt trên điện thoại
                </div>
                <h3 style={{ fontFamily: 'var(--sq-serif)', fontSize: 30, fontWeight: 400, margin: 0 }}>
                  Dùng An Tâm ngay trên Mobile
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

            <div style={{ display: 'grid', gap: 16, marginTop: 18, fontSize: 14, color: 'var(--sq-ink-soft)', lineHeight: 1.65 }}>
              <div style={{ padding: 16, border: '1px solid var(--sq-line)' }}>
                <strong style={{ color: 'var(--sq-ink)' }}>Trên Android (Chrome):</strong>
                <div>
                  Bấm biểu tượng <strong>⋮ (3 chấm)</strong> góc trên phải trình duyệt → chọn{' '}
                  <strong>“Cài đặt ứng dụng”</strong> hoặc <strong>“Thêm vào màn hình chính”</strong>. App sẽ cài thẳng ra màn hình chính, chạy toàn màn hình không thanh địa chỉ!
                </div>
              </div>
              <div style={{ padding: 16, border: '1px solid var(--sq-line)' }}>
                <strong style={{ color: 'var(--sq-ink)' }}>Trên iPhone (Safari):</strong>
                <div>
                  Bấm nút <strong>Chia sẻ (ô vuông có mũi tên lên)</strong> → cuộn chọn{' '}
                  <strong>“Thêm vào MH chính” (Add to Home Screen)</strong> → bấm <strong>Thêm</strong>.
                </div>
              </div>
              <div style={{ padding: 16, border: '1px solid var(--sq-line)' }}>
                <strong style={{ color: 'var(--sq-ink)' }}>Tải file cài đặt gốc Android (.APK):</strong>
                <div style={{ marginTop: 6 }}>
                  Hệ thống tự động build file <code>an-tam-senior-care.apk</code> qua{' '}
                  <strong>GitHub Actions</strong> và đăng tại{' '}
                  <a
                    href={APP_CONFIG.releasesUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: 'var(--sq-teal)', fontWeight: 600, textDecoration: 'underline' }}
                  >
                    GitHub Releases
                  </a>
                  .
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap', gap: 10, marginTop: 22 }}>
              <a
                href={APP_CONFIG.releasesUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="sq-btn sq-btn-outline-dark sq-btn-sm"
              >
                <Download size={14} /> Mở trang tải APK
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
