import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Printer, CheckCircle2, HeartPulse, Pill, AlertTriangle } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { MOOD_OPTIONS, formatDateVN } from '../utils/constants';

export default function ReportsPage() {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [seniors, setSeniors] = useState([]);
  const [seniorId, setSeniorId] = useState(searchParams.get('seniorId') || '');
  const [days, setDays] = useState(14);
  const [report, setReport] = useState(null);
  const [caregiverReport, setCaregiverReport] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/seniors').then((res) => {
      const list = res.data.data;
      setSeniors(list);
      if (!seniorId && list.length > 0) {
        setSeniorId(list[0]._id);
      }
    });
    if (user?.role === 'admin') {
      api.get('/reports/caregivers').then((res) => setCaregiverReport(res.data.data));
    }
  }, []);

  useEffect(() => {
    if (!seniorId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setSearchParams({ seniorId });
    api
      .get(`/reports/senior/${seniorId}`, { params: { days } })
      .then((res) => setReport(res.data.data))
      .catch((err) => showToast(getErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, [seniorId, days]);

  const st = report?.stats || {};

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Báo cáo sức khỏe gia đình</h1>
          <p className="page-desc">
            Tổng hợp chỉ số sinh hiệu, tỷ lệ hoàn thành ca chăm sóc, tuân thủ thuốc và lưu ý theo dõi.
          </p>
        </div>
        <div className="row-gap no-print">
          <select className="select" value={seniorId} onChange={(e) => setSeniorId(e.target.value)} style={{ width: 220 }}>
            {seniors.map((s) => (
              <option key={s._id} value={s._id}>{s.fullName}</option>
            ))}
          </select>
          <select className="select" value={days} onChange={(e) => setDays(Number(e.target.value))} style={{ width: 130 }}>
            <option value={7}>7 ngày qua</option>
            <option value={14}>14 ngày qua</option>
            <option value={30}>30 ngày qua</option>
          </select>
          <button className="btn btn-primary" onClick={() => window.print()}>
            <Printer size={15} /> In báo cáo
          </button>
        </div>
      </div>

      {loading ? (
        <div className="empty-state">Đang tổng hợp báo cáo...</div>
      ) : !report ? (
        <div className="card empty-state">Chưa có dữ liệu báo cáo để hiển thị.</div>
      ) : (
        <>
          <div className="card" style={{ marginBottom: 18 }}>
            <div className="row-between" style={{ flexWrap: 'wrap', gap: 10 }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 19 }}>{report.senior?.fullName}</h2>
                <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>
                  Kỳ báo cáo: {formatDateVN(report.range.from)} – {formatDateVN(report.range.to)} · Phụ trách chính:{' '}
                  <strong>{report.senior?.primaryCaregiverId?.fullName || 'Chưa phân công'}</strong>
                </div>
              </div>
              <span className="badge badge-teal">{report.senior?.roomOrAddress}</span>
            </div>
          </div>

          <div className="kpi-grid">
            <div className="kpi-card">
              <div>
                <div className="kpi-label">Hoàn thành ca hỗ trợ</div>
                <div className="kpi-value">{st.shiftCompletionRate}%</div>
                <div className="kpi-sub">{st.completedShifts}/{st.totalShifts} ca · {st.completedTasks}/{st.totalTasks} đầu việc</div>
              </div>
              <div className="kpi-icon" style={{ background: '#ecfdf5', color: '#059669' }}>
                <CheckCircle2 size={20} />
              </div>
            </div>
            <div className="kpi-card">
              <div>
                <div className="kpi-label">Huyết áp trung bình</div>
                <div className="kpi-value">
                  {st.avgBloodPressureSys ? `${Math.round(st.avgBloodPressureSys)}/${Math.round(st.avgBloodPressureDia)}` : '—'}
                </div>
                <div className="kpi-sub">Nhịp tim TB: {st.avgHeartRate ?? '—'} bpm</div>
              </div>
              <div className="kpi-icon" style={{ background: '#e6f5f2', color: '#0f766e' }}>
                <HeartPulse size={20} />
              </div>
            </div>
            <div className="kpi-card">
              <div>
                <div className="kpi-label">Tuân thủ dùng thuốc</div>
                <div className="kpi-value">{st.medicationAdherenceRate}%</div>
                <div className="kpi-sub">Ngủ TB: {st.avgSleepHours ?? '—'}h · Nước: {st.avgWaterMl ? `${Math.round(st.avgWaterMl)}ml` : '—'}</div>
              </div>
              <div className="kpi-icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
                <Pill size={20} />
              </div>
            </div>
            <div className="kpi-card">
              <div>
                <div className="kpi-label">Cảnh báo theo dõi</div>
                <div className="kpi-value">{st.followUpAlerts}</div>
                <div className="kpi-sub">Yêu cầu đã xong: {st.requestsCompleted}/{st.requestsTotal}</div>
              </div>
              <div className="kpi-icon" style={{ background: '#fef2f2', color: '#dc2626' }}>
                <AlertTriangle size={20} />
              </div>
            </div>
          </div>

          <div className="grid-dashboard">
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Biểu đồ huyết áp & nhịp tim</h3>
              </div>
              <div style={{ width: '100%', height: 260 }}>
                <ResponsiveContainer>
                  <LineChart data={report.vitalsTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke={isDark ? 'rgba(238,243,241,0.1)' : '#e2e8e5'} />
                    <XAxis dataKey="label" tick={{ fontSize: 12, fill: isDark ? '#9aa8a4' : '#64748b' }} />
                    <YAxis tick={{ fontSize: 12, fill: isDark ? '#9aa8a4' : '#64748b' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: isDark ? '#141a19' : '#ffffff',
                        border: isDark ? '1px solid rgba(238,243,241,0.18)' : '1px solid #e2e8e5',
                        borderRadius: 8,
                        color: isDark ? '#eef3f1' : '#1e293b',
                      }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="sys" name="HA tâm thu" stroke={isDark ? '#2dd4bf' : '#0f766e'} strokeWidth={2.2} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="dia" name="HA tâm trương" stroke={isDark ? '#60a5fa' : '#2563eb'} strokeWidth={2} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="heartRate" name="Nhịp tim" stroke={isDark ? '#fbbf24' : '#d97706'} strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Phân bố tâm trạng</h3>
              </div>
              <div style={{ display: 'grid', gap: 12 }}>
                {Object.entries(report.moodDistribution || {}).map(([k, count]) => {
                  const pct = st.totalLogs ? Math.round((count / st.totalLogs) * 100) : 0;
                  return (
                    <div key={k}>
                      <div className="row-between" style={{ fontSize: 13, marginBottom: 4 }}>
                        <span>{MOOD_OPTIONS[k]?.label}</span>
                        <strong>{count} lần ({pct}%)</strong>
                      </div>
                      <div className="progress">
                        <div className="progress-bar" style={{ width: `${pct}%`, background: MOOD_OPTIONS[k]?.color }} />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border)', fontSize: 13 }}>
                <div><strong>Đường huyết TB:</strong> {st.avgBloodSugar ?? '—'} mmol/L</div>
                <div style={{ marginTop: 4 }}><strong>Nhiệt độ TB:</strong> {st.avgTemperature ?? '—'} °C</div>
              </div>
            </div>
          </div>

          <div className="card" style={{ marginBottom: 18 }}>
            <div className="card-header">
              <h3 className="card-title">Chi tiết nhật ký trong kỳ báo cáo</h3>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Ngày</th>
                    <th>Sinh hiệu</th>
                    <th>Tâm trạng</th>
                    <th>Thuốc</th>
                    <th>Tổng kết & Lưu ý</th>
                  </tr>
                </thead>
                <tbody>
                  {(report.recentLogs || []).map((l) => (
                    <tr key={l._id}>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <strong>{formatDateVN(l.logDate)}</strong>
                        <div className="muted" style={{ fontSize: 11.5 }}>{l.logTime}</div>
                      </td>
                      <td style={{ whiteSpace: 'nowrap', fontSize: 12.5 }}>
                        HA: {l.vitals?.bloodPressureSys}/{l.vitals?.bloodPressureDia}<br />
                        Tim: {l.vitals?.heartRate} · ĐH: {l.vitals?.bloodSugar ?? '—'}
                      </td>
                      <td>
                        <span className={`badge ${MOOD_OPTIONS[l.mood]?.badge}`}>
                          {MOOD_OPTIONS[l.mood]?.label}
                        </span>
                      </td>
                      <td>{l.medicationTaken ? 'Đủ' : 'Trễ/Thiếu'}</td>
                      <td>
                        {l.summary}
                        {l.concerns && <div style={{ color: 'var(--danger)', fontSize: 12, marginTop: 3 }}>Lưu ý: {l.concerns}</div>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {user?.role === 'admin' && caregiverReport.length > 0 && (
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Hiệu suất người phụ trách (Toàn hệ thống)</h3>
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Điều dưỡng</th>
                      <th>Chuyên môn</th>
                      <th>Ca hoàn thành</th>
                      <th>Checklist việc</th>
                      <th>Nhật ký đã ghi</th>
                      <th>Yêu cầu đã xử lý</th>
                    </tr>
                  </thead>
                  <tbody>
                    {caregiverReport.map((row) => (
                      <tr key={row.caregiver._id}>
                        <td>
                          <strong>{row.caregiver.fullName}</strong>
                          <div className="muted" style={{ fontSize: 12 }}>{row.caregiver.phone}</div>
                        </td>
                        <td>{row.caregiver.specialization || '—'}</td>
                        <td>{row.completedShifts}/{row.totalShifts} ({row.shiftCompletionRate}%)</td>
                        <td>{row.completedTasks}/{row.totalTasks} ({row.taskCompletionRate}%)</td>
                        <td>{row.logsCount}</td>
                        <td>{row.requestsCompleted}/{row.requestsAssigned}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
