import { useEffect, useRef, useState } from 'react';
import { Activity, CalendarCheck2, HeartHandshake, Sparkles } from 'lucide-react';

const CHAPTERS = [
  {
    id: 'ch1',
    num: '01',
    tag: 'Khởi đầu ngày mới · 07:00',
    title: 'Sự dịu dàng bắt đầu từ từng buổi sáng',
    desc: 'Điều dưỡng kiểm tra sắc diện, chuẩn bị trà ấm và bắt đầu ca hỗ trợ sinh hoạt đúng theo thói quen riêng của từng cụ.',
    image: '/images/hero-care.jpg',
    badgeTop: 'Ca sáng · Phòng 201',
    badgeMain: 'Cụ Nguyễn Văn An',
    badgeSub: 'Ổn định · Đã nhận ca 07:02',
    icon: Sparkles,
  },
  {
    id: 'ch2',
    num: '02',
    tag: 'Giám sát sức khỏe · 08:15',
    title: 'Chỉ số sinh hiệu lưu giữ chuẩn xác trong không gian số',
    desc: 'Mỗi lần đo huyết áp, nhịp tim, đường huyết và SpO2 được cập nhật tức thì thành biểu đồ xu hướng và gắn cờ khi cần lưu ý.',
    image: '/images/vitals-journal.jpg',
    badgeTop: 'Nhật ký sinh hiệu',
    badgeMain: '122 / 78 mmHg · 98%',
    badgeSub: 'Nhịp tim 74 bpm · Đủ thuốc',
    icon: Activity,
  },
  {
    id: 'ch3',
    num: '03',
    tag: 'Hoạt động & Phục hồi · 10:00',
    title: 'Checklist từng đầu việc rõ ràng đến từng chi tiết',
    desc: 'Từ ăn uống, vệ sinh cá nhân đến bài tập khớp gối — người chăm sóc tích xác nhận trực tiếp trên điện thoại Android APK hoặc Web.',
    image: '/images/shift-care.jpg',
    badgeTop: 'Tiến độ checklist',
    badgeMain: '5 / 5 hoàn thành',
    badgeSub: 'Bàn giao minh bạch cuối ca',
    icon: CalendarCheck2,
  },
  {
    id: 'ch4',
    num: '04',
    tag: 'Kết nối yêu thương · 16:00',
    title: 'Dù ở xa, gia đình vẫn luôn hiện diện bên cạnh',
    desc: 'Người thân xem báo cáo sức khỏe, xác nhận đã đọc nhật ký và gửi lời dặn dò trực tiếp tới người phụ trách theo thời gian thực.',
    image: '/images/family-connect.jpg',
    badgeTop: 'Cổng gia đình',
    badgeMain: 'Đồng bộ Web & App',
    badgeSub: 'Render API · MongoDB Atlas',
    icon: HeartHandshake,
  },
];

export default function Scrollytelling3D() {
  const trackRef = useRef(null);
  const [progress, setProgress] = useState(0); // 0 -> 1

  useEffect(() => {
    let rafId = null;
    const update = () => {
      rafId = null;
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const total = Math.max(1, track.offsetHeight - window.innerHeight);
      const raw = -rect.top / total;
      setProgress(Math.max(0, Math.min(1, raw)));
    };
    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const count = CHAPTERS.length;
  const floatIndex = progress * (count - 1);
  const activeIdx = Math.round(floatIndex);

  const jumpToChapter = (idx) => {
    const track = trackRef.current;
    if (!track) return;
    const total = Math.max(1, track.offsetHeight - window.innerHeight);
    const targetTop = track.offsetTop + (idx / (count - 1)) * total;
    window.scrollTo({ top: targetTop, behavior: 'smooth' });
  };

  return (
    <section id="3d-story" ref={trackRef} className="xc-s3d-track">
      <div className="xc-s3d-sticky">
        <div className="xc-s3d-glow" />
        <div className="xc-container xc-s3d-inner">
          {/* Left editorial copy column */}
          <div className="xc-s3d-copy">
            <div className="xc-eyebrow light">
              <span>3D Scrollytelling · Hành trình 1 ngày</span>
            </div>

            <div className="xc-s3d-chapter-wrap">
              {CHAPTERS.map((ch, idx) => {
                const dist = floatIndex - idx;
                const isNear = Math.abs(dist) < 0.7;
                const opacity = Math.max(0, 1 - Math.abs(dist) * 1.65);
                const ty = -dist * 46;
                return (
                  <div
                    key={ch.id}
                    className="xc-s3d-chapter"
                    style={{
                      opacity,
                      transform: `translate3d(0, ${ty.toFixed(1)}px, 0)`,
                      pointerEvents: isNear ? 'auto' : 'none',
                    }}
                  >
                    <div className="xc-s3d-tag">{ch.tag}</div>
                    <h2 className="xc-s3d-title">{ch.title}</h2>
                    <p className="xc-s3d-desc">{ch.desc}</p>
                  </div>
                );
              })}
            </div>

            {/* Chapter Navigation Pills */}
            <div className="xc-s3d-nav">
              {CHAPTERS.map((ch, idx) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => jumpToChapter(idx)}
                  className={`xc-s3d-pill ${idx === activeIdx ? 'active' : ''}`}
                >
                  <span>{ch.num}</span>
                </button>
              ))}
              <div className="xc-s3d-progress-rail">
                <div
                  className="xc-s3d-progress-fill"
                  style={{ width: `${Math.round(progress * 100)}%` }}
                />
              </div>
              <span className="xc-s3d-counter">
                0{activeIdx + 1} / 0{count}
              </span>
            </div>
          </div>

          {/* Right 3D Perspective Card Stack */}
          <div className="xc-s3d-stage">
            <div className="xc-s3d-deck">
              {CHAPTERS.map((ch, idx) => {
                const delta = idx - floatIndex; // negative = already passed, positive = upcoming
                const abs = Math.abs(delta);
                const tx = delta * 58;
                const ty = delta * 18;
                const tz = -abs * 155;
                const ry = delta * -19;
                const rx = delta * 6;
                const scale = Math.max(0.76, 1 - abs * 0.11);
                const opacity = Math.max(0, 1 - abs * 0.56);
                const zIndex = 20 - Math.round(abs * 10);
                const Icon = ch.icon;

                return (
                  <div
                    key={ch.id}
                    className="xc-s3d-card"
                    style={{
                      transform: `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateY(${ry.toFixed(1)}deg) rotateX(${rx.toFixed(1)}deg) scale(${scale.toFixed(3)})`,
                      opacity: opacity.toFixed(3),
                      zIndex,
                    }}
                  >
                    <img src={ch.image} alt={ch.title} />
                    <div className="xc-s3d-card-scrim" />

                    <div
                      className="xc-s3d-float-badge"
                      style={{
                        transform: `translateZ(48px) translateY(${(delta * -12).toFixed(1)}px)`,
                      }}
                    >
                      <div className="xc-s3d-float-icon">
                        <Icon size={18} />
                      </div>
                      <div>
                        <div className="xc-s3d-float-top">{ch.badgeTop}</div>
                        <div className="xc-s3d-float-main">{ch.badgeMain}</div>
                        <div className="xc-s3d-float-sub">{ch.badgeSub}</div>
                      </div>
                    </div>

                    <div className="xc-s3d-card-num" style={{ transform: 'translateZ(36px)' }}>
                      {ch.num}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="xc-s3d-hint">
          Cuộn để chuyển cảnh 3D · 0{activeIdx + 1}/0{count}
        </div>
      </div>
    </section>
  );
}
