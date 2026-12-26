import { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  X,
  Film,
} from 'lucide-react';
import { APP_CONFIG } from '../config/appLinks';

const VIDEO_CHAPTERS = [
  {
    id: 1,
    step: 'Chương 01',
    title: 'Bước chân bình yên mỗi ngày',
    desc: 'Sự đồng hành bền bỉ từ những chi tiết nhỏ nhất: từng bước đi, bữa ăn ấm và ánh mắt yên tâm của người cao tuổi.',
    src: APP_CONFIG.videoUrl || '/videos/care-reel-1.mp4',
    poster: '/images/support-hands.jpg',
    duration: 'HD · 720p',
  },
  {
    id: 2,
    step: 'Chương 02',
    title: 'Khoảnh khắc lắng nghe bên khung cửa',
    desc: 'Điều dưỡng ghi nhận tình trạng tâm trạng, giấc ngủ, huyết áp và đảm bảo mọi nhu cầu sinh hoạt được chăm sóc nhẹ nhàng.',
    src: '/videos/care-reel-2.mp4',
    poster: '/images/shift-care.jpg',
    duration: 'HD · 720p',
  },
  {
    id: 3,
    step: 'Chương 03',
    title: 'An nhiên tận hưởng tuổi già',
    desc: 'Khi mọi quy trình chăm sóc được số hóa minh bạch trên Web và Android, người thân có thể hoàn toàn an tâm dù ở xa.',
    src: '/videos/care-reel-3.mp4',
    poster: '/images/family-connect.jpg',
    duration: 'HD · Video',
  },
];

export default function VideoShowcase() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const videoRef = useRef(null);

  const chapter = VIDEO_CHAPTERS[activeIdx];

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.load();
    if (isPlaying) {
      el.play().catch(() => {});
    }
  }, [activeIdx]);

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
      setIsPlaying(true);
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = !muted;
    setMuted(!muted);
  };

  const handleEnded = () => {
    setActiveIdx((prev) => (prev + 1) % VIDEO_CHAPTERS.length);
  };

  return (
    <div>
      <div className="sq-video-stage">
        <video
          ref={videoRef}
          key={chapter.src}
          src={chapter.src}
          poster={chapter.poster}
          muted={muted}
          autoPlay
          playsInline
          onEnded={handleEnded}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onClick={togglePlay}
          style={{ cursor: 'pointer' }}
        />

        <div className="sq-video-overlay">
          <div className="sq-video-topbar">
            <span className="sq-reel-badge">
              <Film size={13} />
              {chapter.step} · {chapter.duration}
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="sq-icon-circle"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Tạm dừng video' : 'Phát video'}
              >
                {isPlaying ? <Pause size={16} /> : <Play size={16} style={{ marginLeft: 2 }} />}
              </button>
              <button
                type="button"
                className="sq-icon-circle"
                onClick={toggleMute}
                aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
              >
                {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </button>
              <button
                type="button"
                className="sq-icon-circle"
                onClick={() => setFullscreen(true)}
                aria-label="Mở toàn màn hình"
              >
                <Maximize2 size={16} />
              </button>
            </div>
          </div>

          <div className="sq-video-caption sq-fade" key={chapter.id}>
            <div style={{ fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#5eead4', marginBottom: 6 }}>
              {chapter.step} / 03 — Video thực tế
            </div>
            <h4>{chapter.title}</h4>
            <p>{chapter.desc}</p>
          </div>
        </div>
      </div>

      <div className="sq-video-playlist">
        {VIDEO_CHAPTERS.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            className={`sq-playlist-card ${idx === activeIdx ? 'active' : ''}`}
            onClick={() => {
              setActiveIdx(idx);
              setIsPlaying(true);
            }}
          >
            <div className="sq-playlist-thumb">
              <img src={item.poster} alt={item.title} />
            </div>
            <div>
              <div className="sq-playlist-title">{item.title}</div>
              <div className="sq-playlist-meta">
                {item.step} · {idx === activeIdx && isPlaying ? 'Đang phát' : item.duration}
              </div>
            </div>
          </button>
        ))}
      </div>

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
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ width: '100%', maxWidth: 1200, aspectRatio: '16 / 9', background: '#000' }}
          >
            <video
              src={chapter.src}
              poster={chapter.poster}
              controls
              autoPlay
              playsInline
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
