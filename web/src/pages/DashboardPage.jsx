import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  CalendarClock,
  MessageSquareHeart,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Sparkles,
  HeartPulse,
  Plus,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import {
  SHIFT_STATUS,
  SHIFT_TYPE_LABELS,
  MOOD_OPTIONS,
  formatDateVN,
  initials,
} from '../utils/constants';

export default function DashboardPage() {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const { showToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadOverview = async () => {
    try {
      const res = await api.get('/reports/overview');
      setData(res.data.data);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  const handleConfirmShift = async (shiftId) => {
    try {
      await api.patch(`/shifts/${shiftId}/confirm`);
      showToast('Đã xác nhận nhận ca hỗ trợ');
      loadOverview();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  if (loading) {
    return <div className="empty-state">Đang tải dữ liệu tổng quan...</div>;
  }

  const s = data?.summary || {};
  const moodData = Object.entries(data?.moodDistribution || {}).map(([key, count]) => ({
    key,
    label: MOOD_OPTIONS[key]?.label || key,
    color: MOOD_OPTIONS[key]?.color || '#64748b',
    count,
  }));
  const maxMood = Math.max(...moodData.map((m) => m.count), 1);

  const hasShiftActivity = (data?.shiftTrend7d || []).some((d) => d.total > 0);
  const vitalsPreview = [...(data?.recentLogs || [])]
    .reverse()
    .filter((l) => l.vitals?.bloodPressureSys)
    .map((l) => ({
      label: formatDateVN(l.logDate).slice(0, 5),
      sys: l.vitals.bloodPressureSys,
      dia: l.vitals.bloodPressureDia,
      hr: l.vitals.heartRate,
    }));

  const tooltipStyle = {
    backgroundColor: isDark ? '#14201e' : '#ffffff',
    border: isDark ? '1px solid rgba(235,243,241,0.16)' : '1px solid rgba(22,36,34,0.1)',
    borderRadius: 12,
    boxShadow: '0 12px 28px rgba(0,0,0,0.14)',
    color: isDark ? '#ebf3f1' : '#162422',
    fontSize: 12.5,
  };

  return (
    <div>
      {/* Editorial Welcome Hero Banner */}
      <section className="dash-hero">
        <div style={{ position: 'relative', zIndex: 2 }}>
          <div className="dash-hero-eyebrow">
            <Sparkles size={13} />
            An Tâm Senior Care · {user?.role === 'admin' ? 'Điều phối hệ thống' : user?.role === 'caregiver' ? 'Không gian điều dưỡng' : 'Cổng thông tin gia đình'}
          </div>
          <h1>Xin chào, {user?.fullName}</h1>
          <p>
            {user?.role === 'caregiver'
              ? 'Theo dõi lịch ca hôm nay, xác nhận từng công việc và cập nhật nhật ký sinh hiệu cho người cao tuổi.'
              : user?.role === 'family'
              ? 'Cập nhật nhanh tình hình sức khỏe, nhật ký mới nhất và tiến độ chăm sóc người thân mỗi ngày.'
              : 'Tổng hợp ca hỗ trợ sinh hoạt, nhân sự phụ trách và yêu cầu gia đình trên toàn hệ thống.'}
          </p>
        </div>

        <div className="dash-hero-actions">
          <Link to="/shifts" className="btn-hero-ghost">
            <CalendarClock size={15} /> Xem lịch ca
          </Link>
          {user?.role === 'family' ? (
            <Link to="/reports" className="btn-hero-light">
              Xem báo cáo gia đình <ArrowRight size={15} />
            </Link>
          ) : (
            <Link to="/logs" className="btn-hero-light">
              Cập nhật nhật ký <ArrowRight size={15} />
            </Link>
          )}
        </div>
      </section>

      {/* Luxury KPI Row */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Người cao tuổi theo dõi</div>
            <div className="kpi-value">{s.totalSeniors ?? 0}</div>
            <div className="kpi-sub">{s.totalCaregivers ?? 0} điều dưỡng phụ trách</div>
          </div>
          <div className="kpi-icon" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}>
            <Users size={21} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Ca hỗ trợ hôm nay</div>
            <div className="kpi-value">
              {s.todayCompletedCount ?? 0}/{s.todayShiftsCount ?? 0}
            </div>
            <div className="kpi-sub">Hoàn thành 7 ngày: {s.completionRate7d ?? 0}%</div>
          </div>
          <div className="kpi-icon" style={{ background: 'var(--info-bg)', color: 'var(--info)' }}>
            <CalendarClock size={21} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Yêu cầu gia đình đang mở</div>
            <div className="kpi-value">{s.openRequests ?? 0}</div>
            <div className="kpi-sub">
              {s.urgentRequests > 0 ? `${s.urgentRequests} yêu cầu khẩn cấp` : 'Không có yêu cầu khẩn'}
            </div>
          </div>
          <div className="kpi-icon" style={{ background: 'var(--warning-bg)', color: 'var(--warning)' }}>
            <MessageSquareHeart size={21} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Lưu ý theo dõi (7 ngày)</div>
            <div className="kpi-value">{s.followUpCount ?? 0}</div>
            <div className="kpi-sub">Tổng {s.totalLogs7d ?? 0} nhật ký đã ghi</div>
          </div>
          <div className="kpi-icon" style={{ background: 'var(--danger-bg)', color: 'var(--danger)' }}>
            <AlertTriangle size={21} />
          </div>
        </div>
      </div>

      {/* Main Analytics Row */}
      <div className="grid-dashboard">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              {hasShiftActivity
                ? 'Tiến độ ca hỗ trợ 7 ngày gần đây'
                : vitalsPreview.length > 0
                ? 'Xu hướng huyết áp gần đây (mmHg)'
                : 'Tiến độ ca hỗ trợ 7 ngày gần đây'}
            </h3>
            <span className="badge badge-teal">
              {hasShiftActivity
                ? `${s.completionRate7d ?? 0}% hoàn thành`
                : vitalsPreview.length > 0
                ? 'Từ nhật ký sinh hiệu'
                : 'Chưa có ca'}
            </span>
          </div>

          {hasShiftActivity ? (
            <div style={{ width: '100%', height: 256 }}>
              <ResponsiveContainer>
                <BarChart data={data?.shiftTrend7d || []} barGap={6}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDark ? 'rgba(235,243,241,0.08)' : 'rgba(22,36,34,0.08)'} vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: isDark ? '#93a7a3' : '#5f726e' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: isDark ? '#93a7a3' : '#5f726e' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="total" name="Tổng ca" fill={isDark ? '#273a37' : '#d5e0dd'} radius={[8, 8, 0, 0]} />
                  <Bar dataKey="completed" name="Hoàn thành" fill={isDark ? '#5bbfb4' : '#147a71'} radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : vitalsPreview.length > 0 ? (
            <div style={{ width: '100%', height: 256 }}>
              <ResponsiveContainer>
                <AreaChart data={vitalsPreview}>
                  <defs>
                    <linearGradient id="bpSysFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#147a71" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#147a71" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDark ? 'rgba(235,243,241,0.08)' : 'rgba(22,36,34,0.08)'} vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: isDark ? '#93a7a3' : '#5f726e' }} axisLine={false} tickLine={false} />
                  <YAxis domain={['dataMin - 10', 'dataMax + 10']} tick={{ fontSize: 12, fill: isDark ? '#93a7a3' : '#5f726e' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area type="monotone" dataKey="sys" name="HA tâm thu" stroke="#147a71" strokeWidth={2.4} fill="url(#bpSysFill)" />
                  <Area type="monotone" dataKey="dia" name="HA tâm trương" stroke="#4a89a8" strokeWidth={2} fill="transparent" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="dash-empty" style={{ minHeight: 230, alignContent: 'center' }}>
              <div className="dash-empty-icon"><HeartPulse size={22} /></div>
              <strong style={{ color: 'var(--text)' }}>Chưa có dữ liệu ca trong 7 ngày qua</strong>
              <span style={{ fontSize: 13 }}>Thêm ca hỗ trợ hoặc ghi nhật ký sinh hiệu để biểu đồ tự động hiển thị.</span>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Tâm trạng người cao tuổi (7 ngày)</h3>
          </div>
          <div style={{ display: 'grid', gap: 15 }}>
            {moodData.map((m) => (
              <div key={m.key}>
                <div className="row-between" style={{ fontSize: 13, marginBottom: 6 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 500 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: m.color }} />
                    {m.label}
                  </span>
                  <strong style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12.5 }}>
                    {m.count} lần
                  </strong>
                </div>
                <div className="progress">
                  <div
                    className="progress-bar"
                    style={{
                      width: `${Math.round((m.count / maxMood) * 100)}%`,
                      background: m.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Feed Row */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Ca hỗ trợ trong ngày</h3>
            <Link to="/shifts" style={{ color: 'var(--primary)', fontSize: 13, fontWeight: 600 }}>
              Tất cả ca →
            </Link>
          </div>
          {(data?.todayShifts || []).length === 0 ? (
            <div className="dash-empty">
              <div className="dash-empty-icon"><CalendarClock size={20} /></div>
              <strong style={{ color: 'var(--text)', fontSize: 14 }}>Hôm nay chưa có lịch ca</strong>
              <span style={{ fontSize: 12.5 }}>Bạn vẫn có thể xem nhật ký sức khỏe hoặc gửi yêu cầu tới điều dưỡng.</span>
              <Link to={user?.role === 'admin' ? '/shifts' : '/requests'} className="btn btn-soft btn-sm" style={{ marginTop: 4 }}>
                <Plus size={14} /> {user?.role === 'admin' ? 'Phân ca mới' : 'Gửi yêu cầu gia đình'}
              </Link>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 12 }}>
              {data.todayShifts.map((shift) => {
                const st = SHIFT_STATUS[shift.status] || SHIFT_STATUS.scheduled;
                return (
                  <div key={shift._id} className="log-feed-item">
                    <div className="row-between">
                      <strong>{shift.seniorId?.fullName}</strong>
                      <span className={`badge ${st.badge}`}>{st.label}</span>
                    </div>
                    <div style={{ fontSize: 13, marginTop: 4, color: 'var(--text)' }}>{shift.title}</div>
                    <div className="row-between muted" style={{ fontSize: 12, marginTop: 8 }}>
                      <span className="row-gap">
                        <Clock size={13} />
                        {SHIFT_TYPE_LABELS[shift.shiftType]} · {shift.startTime}–{shift.endTime} ·{' '}
                        {shift.caregiverId?.fullName}
                      </span>
                      {(user?.role === 'caregiver' || user?.role === 'admin') &&
                        shift.status === 'scheduled' && (
                          <button
                            className="btn btn-soft btn-sm"
                            onClick={() => handleConfirmShift(shift._id)}
                          >
                            <CheckCircle2 size={14} /> Nhận ca
                          </button>
                        )}
                    </div>
                    <div className="progress" style={{ marginTop: 10 }}>
                      <div
                        className="progress-bar"
                        style={{ width: `${shift.taskProgress?.percent || 0}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Nhật ký chăm sóc gần nhất</h3>
            <Link to="/logs" style={{ color: 'var(--primary)', fontSize: 13, fontWeight: 600 }}>
              Xem tất cả →
            </Link>
          </div>
          {(data?.recentLogs || []).length === 0 ? (
            <div className="dash-empty">
              <div className="dash-empty-icon"><HeartPulse size={20} /></div>
              <strong style={{ color: 'var(--text)', fontSize: 14 }}>Chưa có nhật ký chăm sóc</strong>
              <span style={{ fontSize: 12.5 }}>Khi điều dưỡng ghi nhận sinh hiệu, nhật ký sẽ hiện ngay tại đây.</span>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 12 }}>
              {data.recentLogs.map((log) => (
                <div key={log._id} className="log-feed-item">
                  <div className="row-between">
                    <div className="row-gap">
                      <div
                        className="avatar"
                        style={{
                          width: 34,
                          height: 34,
                          fontSize: 11.5,
                          background: log.seniorId?.avatarColor || '#147a71',
                        }}
                      >
                        {initials(log.seniorId?.fullName)}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 13.5 }}>
                          {log.seniorId?.fullName}
                        </div>
                        <div className="muted" style={{ fontSize: 11.5 }}>
                          {formatDateVN(log.logDate)} · {log.logTime} · {log.caregiverId?.fullName}
                        </div>
                      </div>
                    </div>
                    <span className={`badge ${MOOD_OPTIONS[log.mood]?.badge || 'badge-teal'}`}>
                      {MOOD_OPTIONS[log.mood]?.label}
                    </span>
                  </div>
                  <div style={{ fontSize: 13, marginTop: 8, color: 'var(--text)' }}>{log.summary}</div>
                  {log.vitals?.bloodPressureSys && (
                    <div className="vitals-row">
                      <span className="vital-pill">
                        HA <strong>{log.vitals.bloodPressureSys}/{log.vitals.bloodPressureDia}</strong>
                      </span>
                      {log.vitals.heartRate && (
                        <span className="vital-pill">
                          Tim <strong>{log.vitals.heartRate}</strong> bpm
                        </span>
                      )}
                      {log.vitals.spo2 && (
                        <span className="vital-pill">
                          SpO2 <strong>{log.vitals.spo2}%</strong>
                        </span>
                      )}
                    </div>
                  )}
                  {log.needsFollowUp && (
                    <span className="badge badge-red" style={{ marginTop: 8 }}>
                      <AlertTriangle size={12} /> Cần theo dõi thêm
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
