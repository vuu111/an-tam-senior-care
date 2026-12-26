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
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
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

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Xin chào, {user?.fullName}</h1>
          <p className="page-desc">
            {user?.role === 'caregiver'
              ? 'Theo dõi lịch ca hôm nay, xác nhận công việc và cập nhật nhật ký chăm sóc.'
              : user?.role === 'family'
              ? 'Xem tình hình sức khỏe, nhật ký mới nhất và tiến độ chăm sóc người thân.'
              : 'Bảng điều phối ca hỗ trợ sinh hoạt, nhân sự phụ trách và yêu cầu gia đình.'}
          </p>
        </div>
        <div className="row-gap">
          <Link to="/shifts" className="btn btn-secondary">
            <CalendarClock size={16} /> Xem lịch ca
          </Link>
          {user?.role === 'family' ? (
            <Link to="/reports" className="btn btn-primary">
              Xem báo cáo gia đình <ArrowRight size={15} />
            </Link>
          ) : (
            <Link to="/logs" className="btn btn-primary">
              Cập nhật nhật ký <ArrowRight size={15} />
            </Link>
          )}
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Người cao tuổi theo dõi</div>
            <div className="kpi-value">{s.totalSeniors ?? 0}</div>
            <div className="kpi-sub">{s.totalCaregivers ?? 0} điều dưỡng phụ trách</div>
          </div>
          <div className="kpi-icon" style={{ background: '#e6f5f2', color: '#0f766e' }}>
            <Users size={20} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Ca hỗ trợ hôm nay</div>
            <div className="kpi-value">
              {s.todayCompletedCount ?? 0}/{s.todayShiftsCount ?? 0}
            </div>
            <div className="kpi-sub">Tỷ lệ hoàn thành 7 ngày: {s.completionRate7d ?? 0}%</div>
          </div>
          <div className="kpi-icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
            <CalendarClock size={20} />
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
          <div className="kpi-icon" style={{ background: '#fffbeb', color: '#d97706' }}>
            <MessageSquareHeart size={20} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Lưu ý theo dõi (7 ngày)</div>
            <div className="kpi-value">{s.followUpCount ?? 0}</div>
            <div className="kpi-sub">Tổng {s.totalLogs7d ?? 0} nhật ký đã ghi</div>
          </div>
          <div className="kpi-icon" style={{ background: '#fef2f2', color: '#dc2626' }}>
            <AlertTriangle size={20} />
          </div>
        </div>
      </div>

      <div className="grid-dashboard">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Tiến độ ca hỗ trợ 7 ngày gần đây</h3>
            <span className="badge badge-teal">{s.completionRate7d ?? 0}% hoàn thành</span>
          </div>
          <div style={{ width: '100%', height: 240 }}>
            <ResponsiveContainer>
              <BarChart data={data?.shiftTrend7d || []} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? 'rgba(238,243,241,0.1)' : '#e2e8e5'} vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: isDark ? '#9aa8a4' : '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: isDark ? '#9aa8a4' : '#64748b' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#141a19' : '#ffffff',
                    border: isDark ? '1px solid rgba(238,243,241,0.18)' : '1px solid #e2e8e5',
                    borderRadius: 8,
                    color: isDark ? '#eef3f1' : '#1e293b',
                  }}
                />
                <Bar dataKey="total" name="Tổng ca" fill={isDark ? '#334155' : '#cbd5e1'} radius={[6, 6, 0, 0]} />
                <Bar dataKey="completed" name="Hoàn thành" fill={isDark ? '#14b8a6' : '#0f766e'} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Tâm trạng người cao tuổi (7 ngày)</h3>
          </div>
          <div style={{ display: 'grid', gap: 12 }}>
            {moodData.map((m) => (
              <div key={m.key}>
                <div className="row-between" style={{ fontSize: 13, marginBottom: 4 }}>
                  <span>{m.label}</span>
                  <strong>{m.count} lần</strong>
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

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Ca hỗ trợ trong ngày</h3>
            <Link to="/shifts" style={{ color: 'var(--primary)', fontSize: 13, fontWeight: 600 }}>
              Tất cả ca
            </Link>
          </div>
          {(data?.todayShifts || []).length === 0 ? (
            <div className="empty-state" style={{ padding: 24 }}>
              Chưa có ca hỗ trợ nào hôm nay.
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {data.todayShifts.map((shift) => {
                const st = SHIFT_STATUS[shift.status] || SHIFT_STATUS.scheduled;
                return (
                  <div
                    key={shift._id}
                    style={{
                      border: '1px solid var(--border)',
                      borderRadius: 10,
                      padding: 12,
                      background: 'var(--surface-muted)',
                    }}
                  >
                    <div className="row-between">
                      <strong>{shift.seniorId?.fullName}</strong>
                      <span className={`badge ${st.badge}`}>{st.label}</span>
                    </div>
                    <div style={{ fontSize: 13, marginTop: 4 }}>{shift.title}</div>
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
                    <div className="progress" style={{ marginTop: 8 }}>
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
              Xem tất cả
            </Link>
          </div>
          {(data?.recentLogs || []).length === 0 ? (
            <div className="empty-state" style={{ padding: 24 }}>
              Chưa có nhật ký chăm sóc nào.
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 12 }}>
              {data.recentLogs.map((log) => (
                <div
                  key={log._id}
                  style={{
                    borderBottom: '1px solid var(--border)',
                    paddingBottom: 12,
                  }}
                >
                  <div className="row-between">
                    <div className="row-gap">
                      <div
                        className="avatar"
                        style={{
                          width: 30,
                          height: 30,
                          fontSize: 11,
                          background: log.seniorId?.avatarColor || '#0f766e',
                        }}
                      >
                        {initials(log.seniorId?.fullName)}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>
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
                  <div style={{ fontSize: 13, marginTop: 6, color: 'var(--text)' }}>{log.summary}</div>
                  {log.needsFollowUp && (
                    <span className="badge badge-red" style={{ marginTop: 6 }}>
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
