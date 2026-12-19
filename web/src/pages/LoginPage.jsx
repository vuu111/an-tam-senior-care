import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HeartPulse, CalendarCheck2, NotebookPen, BarChart3 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/client';

export default function LoginPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    fullName: '',
    email: 'admin@antam.vn',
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
      navigate('/');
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
      navigate('/');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-layout">
      <div className="login-hero">
        <div>
          <div className="row-gap">
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: 'rgba(255,255,255,0.18)',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <HeartPulse size={24} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 18 }}>An Tâm Senior Care</div>
              <div style={{ fontSize: 12, opacity: 0.85 }}>Hệ thống Chăm sóc Người Cao Tuổi</div>
            </div>
          </div>

          <h1>Chăm sóc tận tâm, kết nối gia đình mỗi ngày</h1>
          <p style={{ opacity: 0.88, maxWidth: 460, fontSize: 15, lineHeight: 1.6 }}>
            Nền tảng dùng chung giữa Website và ứng dụng Android giúp điều phối ca hỗ trợ sinh hoạt,
            xác nhận công việc, cập nhật nhật ký sức khỏe và gửi báo cáo minh bạch tới người thân.
          </p>

          <div className="login-feature-list">
            <div className="login-feature">
              <CalendarCheck2 size={20} style={{ marginTop: 2, flexShrink: 0 }} />
              <div>
                <div style={{ fontWeight: 600 }}>Quản lý ca hỗ trợ & checklist</div>
                <div style={{ fontSize: 12.5, opacity: 0.85 }}>
                  Người chăm sóc nhận ca, tích xác nhận từng công việc và bàn giao rõ ràng.
                </div>
              </div>
            </div>
            <div className="login-feature">
              <NotebookPen size={20} style={{ marginTop: 2, flexShrink: 0 }} />
              <div>
                <div style={{ fontWeight: 600 }}>Nhật ký sinh hiệu & yêu cầu gia đình</div>
                <div style={{ fontSize: 12.5, opacity: 0.85 }}>
                  Ghi nhận huyết áp, nhịp tim, bữa ăn, thuốc men và tiếp nhận dặn dò từ người thân.
                </div>
              </div>
            </div>
            <div className="login-feature">
              <BarChart3 size={20} style={{ marginTop: 2, flexShrink: 0 }} />
              <div>
                <div style={{ fontWeight: 600 }}>Báo cáo tổng hợp cho gia đình</div>
                <div style={{ fontSize: 12.5, opacity: 0.85 }}>
                  Biểu đồ xu hướng sức khỏe, tỷ lệ hoàn thành ca và cảnh báo cần theo dõi.
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ fontSize: 12, opacity: 0.72, position: 'relative', zIndex: 1 }}>
          Đề tài 20: Senior Care – NodeJS · Express · MongoDB · REST API · React Native (Expo)
        </div>
      </div>

      <div className="login-form-pane">
        <div className="login-card">
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>
            {mode === 'login' ? 'Đăng nhập hệ thống' : 'Tạo tài khoản mới'}
          </h2>
          <p className="muted" style={{ margin: '6px 0 20px', fontSize: 13 }}>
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
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="09xxxxxxxx"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Vai trò</label>
                  <select
                    className="select"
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
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
              />
            </div>

            <div className="form-group full" style={{ marginTop: 4 }}>
              <button className="btn btn-primary" style={{ width: '100%', padding: '11px' }} disabled={submitting}>
                {submitting ? 'Đang xử lý...' : mode === 'login' ? 'Đăng nhập' : 'Đăng ký'}
              </button>
            </div>
          </form>

          <div style={{ textAlign: 'center', marginTop: 14, fontSize: 13 }}>
            <button
              type="button"
              className="btn btn-sm"
              style={{ color: 'var(--primary)' }}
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
              <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>
                Đăng nhập nhanh tài khoản mẫu (Mật khẩu: Password@123)
              </div>
              <div className="demo-grid">
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  disabled={submitting}
                  onClick={() => quickLogin('admin@antam.vn')}
                >
                  Quản lý
                </button>
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  disabled={submitting}
                  onClick={() => quickLogin('mai.care@antam.vn')}
                >
                  Điều dưỡng
                </button>
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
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
