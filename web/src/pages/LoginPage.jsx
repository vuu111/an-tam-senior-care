import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, HeartPulse, CalendarCheck2, NotebookPen, BarChart3 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';
import { getErrorMessage } from '../api/client';

export default function LoginPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const demoEmail = searchParams.get('demo');

  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    fullName: '',
    email: demoEmail || 'admin@antam.vn',
    password: 'Password@123',
    phone: '',
    role: 'family',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await register(form);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const quickLogin = async (email) => {
    setError('');
    setSubmitting(true);
    try {
      await login(email, 'Password@123');
      navigate('/dashboard');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-layout" style={{ background: 'var(--bg)' }}>
      <div
        className="login-hero"
        style={{
          backgroundImage:
            'linear-gradient(180deg, rgba(13,13,13,0.58) 0%, rgba(13,13,13,0.82) 100%), url(/images/hero-care.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div style={{ position: 'relative', zIndex: 1 }}>
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              color: 'rgba(255,255,255,0.85)',
              fontSize: 12,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              marginBottom: 32,
            }}
          >
            <ArrowLeft size={15} /> Về trang giới thiệu
          </Link>

          <div className="row-gap">
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                border: '1.5px solid rgba(255,255,255,0.75)',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <HeartPulse size={20} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15, letterSpacing: '0.16em', textTransform: 'uppercase' }}>
                An Tâm
              </div>
              <div style={{ fontSize: 11, opacity: 0.78, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                Senior Care Platform
              </div>
            </div>
          </div>

          <h1
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontWeight: 400,
              fontSize: 'clamp(34px, 4vw, 52px)',
              lineHeight: 1.08,
              letterSpacing: '-0.02em',
            }}
          >
            Chăm sóc tận tâm, kết nối gia đình mỗi ngày.
          </h1>
          <p style={{ opacity: 0.86, maxWidth: 460, fontSize: 14.5, lineHeight: 1.65 }}>
            Nền tảng dùng chung giữa Website và ứng dụng Android giúp điều phối ca hỗ trợ sinh hoạt,
            xác nhận công việc, cập nhật nhật ký sức khỏe và gửi báo cáo minh bạch tới người thân.
          </p>

          <div className="login-feature-list">
            <div className="login-feature" style={{ borderRadius: 0 }}>
              <CalendarCheck2 size={18} style={{ marginTop: 2, flexShrink: 0 }} />
              <div>
                <div style={{ fontWeight: 600 }}>Quản lý ca hỗ trợ & checklist</div>
                <div style={{ fontSize: 12.5, opacity: 0.8 }}>
                  Người chăm sóc nhận ca, tích xác nhận từng công việc và bàn giao rõ ràng.
                </div>
              </div>
            </div>
            <div className="login-feature" style={{ borderRadius: 0 }}>
              <NotebookPen size={18} style={{ marginTop: 2, flexShrink: 0 }} />
              <div>
                <div style={{ fontWeight: 600 }}>Nhật ký sinh hiệu & yêu cầu gia đình</div>
                <div style={{ fontSize: 12.5, opacity: 0.8 }}>
                  Ghi nhận huyết áp, nhịp tim, bữa ăn, thuốc men và tiếp nhận dặn dò từ người thân.
                </div>
              </div>
            </div>
            <div className="login-feature" style={{ borderRadius: 0 }}>
              <BarChart3 size={18} style={{ marginTop: 2, flexShrink: 0 }} />
              <div>
                <div style={{ fontWeight: 600 }}>Báo cáo tổng hợp cho gia đình</div>
                <div style={{ fontSize: 12.5, opacity: 0.8 }}>
                  Biểu đồ xu hướng sức khỏe, tỷ lệ hoàn thành ca và cảnh báo cần theo dõi.
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ fontSize: 11.5, opacity: 0.72, position: 'relative', zIndex: 1, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          Đề tài 20: Senior Care – NodeJS · Express · MongoDB · React Native
        </div>
      </div>

      <div className="login-form-pane" style={{ position: 'relative' }}>
        <div style={{ position: 'absolute', top: 20, right: 24 }}>
          <ThemeToggle />
        </div>
        <div className="login-card anim-pop" style={{ borderRadius: 0, borderColor: 'var(--border)', padding: 36 }}>
          <h2 style={{ margin: 0, fontFamily: "'Playfair Display', Georgia, serif", fontSize: 30, fontWeight: 400, color: 'var(--text)' }}>
            {mode === 'login' ? 'Đăng nhập hệ thống' : 'Tạo tài khoản mới'}
          </h2>
          <p className="muted" style={{ margin: '8px 0 22px', fontSize: 13 }}>
            {mode === 'login'
              ? 'Nhập tài khoản để truy cập bảng điều khiển An Tâm.'
              : 'Đăng ký vai trò Gia đình hoặc Người chăm sóc.'}
          </p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit} className="form-grid">
            {mode === 'register' && (
              <>
                <div className="form-group full">
                  <label className="form-label">Họ và tên</label>
                  <input
                    className="input"
                    style={{ borderRadius: 0 }}
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    placeholder="Nguyễn Văn B"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Số điện thoại</label>
                  <input
                    className="input"
                    style={{ borderRadius: 0 }}
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="09xxxxxxxx"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Vai trò</label>
                  <select
                    className="select"
                    style={{ borderRadius: 0 }}
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                  >
                    <option value="family">Gia đình</option>
                    <option value="caregiver">Người chăm sóc</option>
                  </select>
                </div>
              </>
            )}

            <div className="form-group full">
              <label className="form-label">Email</label>
              <input
                className="input"
                style={{ borderRadius: 0 }}
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="email@antam.vn"
              />
            </div>

            <div className="form-group full">
              <label className="form-label">Mật khẩu</label>
              <input
                className="input"
                style={{ borderRadius: 0 }}
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
              />
            </div>

            <div className="form-group full" style={{ marginTop: 6 }}>
              <button
                className="btn"
                style={{
                  width: '100%',
                  padding: '13px',
                  borderRadius: 0,
                  background: '#0d0d0d',
                  color: '#fff',
                  textTransform: 'uppercase',
                  letterSpacing: '0.12em',
                  fontSize: 12,
                }}
                disabled={submitting}
              >
                {submitting ? 'Đang xử lý...' : mode === 'login' ? 'Đăng nhập' : 'Đăng ký'}
              </button>
            </div>
          </form>

          <div style={{ textAlign: 'center', marginTop: 14, fontSize: 13 }}>
            <button
              type="button"
              className="btn btn-sm"
              style={{ color: 'var(--text)', textDecoration: 'underline' }}
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setError('');
              }}
            >
              {mode === 'login' ? 'Chưa có tài khoản? Đăng ký ngay' : 'Đã có tài khoản? Quay lại đăng nhập'}
            </button>
          </div>

          {mode === 'login' && (
            <div className="demo-accounts">
              <div className="muted" style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                Đăng nhập nhanh mẫu (MK: Password@123)
              </div>
              <div className="demo-grid">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ borderRadius: 0 }}
                  disabled={submitting}
                  onClick={() => quickLogin('admin@antam.vn')}
                >
                  Quản lý
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ borderRadius: 0 }}
                  disabled={submitting}
                  onClick={() => quickLogin('mai.care@antam.vn')}
                >
                  Điều dưỡng
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ borderRadius: 0 }}
                  disabled={submitting}
                  onClick={() => quickLogin('ha.family@antam.vn')}
                >
                  Gia đình
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
