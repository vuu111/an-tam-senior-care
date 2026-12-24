import { useEffect, useState } from 'react';
import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  Film,
} from 'lucide-react';
import { APP_CONFIG } from '../config/appLinks';

const REEL_SCENES = [
  {
    id: 1,
    step: '01 / Khởi đầu ngày mới',
    title: 'Sự chăm sóc bắt đầu từ những cử chỉ dịu dàng nhất',
    caption:
      'Mỗi sáng, điều dưỡng kiểm tra tình trạng sức khỏe, chuẩn bị trà ấm và hỗ trợ sinh hoạt đúng lịch trình riêng của từng cụ.',
    image: '/images/hero-care.jpg',
    duration: '00:07',
  },
  {
    id: 2,
    step: '02 / Ca hỗ trợ & Checklist',
    title: 'Mọi đầu việc đều được xác nhận theo thời gian thực',
    caption:
      'Từ vệ sinh cá nhân, ăn uống, vận động khớp gối đến uống thuốc đúng giờ — đều được tích xác nhận trực tiếp trên Web và Android.',
    image: '/images/shift-care.jpg',
    duration: '00:14',
  },
  {
    id: 3,
    step: '03 / Nhật ký sinh hiệu',
    title: 'Lưu trữ chuẩn xác huyết áp, nhịp tim và đường huyết',
    caption:
      'Dữ liệu sinh hiệu được cập nhật ngay sau mỗi lần đo, tự động vẽ biểu đồ xu hướng và gắn cờ cảnh báo khi cần theo dõi.',
    image: '/images/vitals-journal.jpg',
    duration: '00:21',
  },
  {
    id: 4,
    step: '04 / Kết nối gia đình',
    title: 'An tâm tuyệt đối dù bạn đang ở bất cứ đâu',
    caption:
      'Gia đình xem báo cáo minh bạch, gửi yêu cầu dặn dò trực tiếp cho người chăm sóc và xác nhận đã đọc nhật ký mỗi ngày.',
    image: '/images/family-connect.jpg',
    duration: '00:28',
  },
];

const SCENE_MS = 6500;

export default function VideoShowcase() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [nativeVideoError, setNativeVideoError] = useState(false);

  const hasNativeVideo = Boolean(APP_CONFIG.videoUrl) && !nativeVideoError;

  useEffect(() => {
    if (hasNativeVideo || !playing) return;
    const tickMs = 100;
    const step = (tickMs / SCENE_MS) * 100;
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev + step >= 100) {
          setActiveIdx((i) => (i + 1) % REEL_SCENES.length);
          return 0;
        }
        return prev + step;
      });
    }, tickMs);
    return () => clearInterval(timer);
  }, [playing, hasNativeVideo]);

  const jumpTo = (idx) => {
    setActiveIdx((idx + REEL_SCENES.length) % REEL_SCENES.length);
    setProgress(0);
  };

  const scene = REEL_SCENES[activeIdx];

  const renderReel = (isLightBox = false) => (
    <div
      className="sq-video-stage"
      style={isLightBox ? { maxWidth: 1280, margin: '0 auto', width: '100%' } : undefined}
    >
      {hasNativeVideo ? (
        <video
          src={APP_CONFIG.videoUrl}
          controls
          autoPlay
          muted
          loop
          playsInline
          poster="/images/hero-care.jpg"
          onError={() => setNativeVideoError(true)}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      ) : (
        <>
          {REEL_SCENES.map((item, idx) => (
            <div
              key={item.id}
              className={`sq-video-slide ${idx === activeIdx ? 'active' : ''} ${
                playing ? 'playing' : ''
              }`}
            >
              <img src={item.image} alt={item.title} />
            </div>
          ))}

          <div className="sq-video-overlay">
            <div className="sq-video-topbar">
              <span className="sq-reel-badge">
                <span className="sq-rec-dot" />
                <Film size={13} />
                Phim giới thiệu · {scene.duration} / 00:28
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                {!isLightBox && (
                  <button
                    type="button"
                    className="sq-icon-circle"
                    onClick={() => setFullscreen(true)}
                    aria-label="Mở toàn màn hình"
                  >
                    <Maximize2 size={16} />
                  </button>
                )}
              </div>
            </div>

            <button
              type="button"
              className="sq-video-center-play"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Tạm dừng' : 'Phát'}
              style={{ opacity: playing ? 0.0 : 1 }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = '1';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = playing ? '0' : '1';
              }}
            >
              {playing ? <Pause size={28} /> : <Play size={28} style={{ marginLeft: 3 }} />}
            </button>

            <div className="sq-video-caption">
              <div className="sq-video-caption-step">{scene.step}</div>
              <h4>{scene.title}</h4>
              <p>{scene.caption}</p>
            </div>
          </div>
        </>
      )}
    </div>
  );

  return (
    <div>
      {renderReel(false)}

      {!hasNativeVideo && (
        <>
          <div className="sq-video-controls">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                type="button"
                className="sq-icon-circle"
                onClick={() => jumpTo(activeIdx - 1)}
                aria-label="Cảnh trước"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                className="sq-icon-circle"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? 'Tạm dừng' : 'Phát'}
              >
                {playing ? <Pause size={16} /> : <Play size={16} style={{ marginLeft: 2 }} />}
              </button>
              <button
                type="button"
                className="sq-icon-circle"
                onClick={() => jumpTo(activeIdx + 1)}
                aria-label="Cảnh tiếp"
              >
                <ChevronRight size={18} />
              </button>
            </div>
            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.65)', letterSpacing: '0.08em' }}>
              CẢNH 0{activeIdx + 1} / 0{REEL_SCENES.length} · {playing ? 'ĐANG PHÁT' : 'TẠM DỪNG'}
            </span>
          </div>

          <div className="sq-timeline">
            {REEL_SCENES.map((item, idx) => {
              const fillWidth = idx < activeIdx ? 100 : idx === activeIdx ? progress : 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`sq-timeline-btn ${idx === activeIdx ? 'active' : ''}`}
                  onClick={() => jumpTo(idx)}
                >
                  <div className="sq-timeline-bar">
                    <div className="sq-timeline-fill" style={{ width: `${fillWidth}%` }} />
                  </div>
                  <div className="sq-timeline-label">{item.step}</div>
                </button>
              );
            })}
          </div>
        </>
      )}

      {fullscreen && (
        <div className="sq-lightbox" onClick={() => setFullscreen(false)}>
          <button
            type="button"
            className="sq-icon-circle"
            onClick={() => setFullscreen(false)}
            aria-label="Đóng"
            style={{ position: 'absolute', top: 24, right: 24, zIndex: 210 }}
          >
            <X size={20} />
          </button>
          <div onClick={(e) => e.stopPropagation()}>{renderReel(true)}</div>
        </div>
      )}
    </div>
  );
}
