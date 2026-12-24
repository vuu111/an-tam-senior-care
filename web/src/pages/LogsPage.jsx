import { useEffect, useState } from 'react';
import {
  Plus,
  HeartPulse,
  Thermometer,
  Droplets,
  Moon,
  Pill,
  AlertTriangle,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import { MOOD_OPTIONS, formatDateVN, todayISO, initials } from '../utils/constants';

const emptyLog = (seniorId = '') => ({
  seniorId,
  logDate: todayISO(),
  logTime: new Date().toTimeString().slice(0, 5),
  mood: 'calm',
  vitals: {
    bloodPressureSys: '',
    bloodPressureDia: '',
    heartRate: '',
    temperature: '',
    bloodSugar: '',
    spo2: '',
  },
  meals: {
    breakfast: '',
    lunch: '',
    dinner: '',
    waterMl: 1200,
  },
  sleepHours: 7,
  medicationTaken: true,
  medicationNote: '',
  activities: '',
  summary: '',
  concerns: '',
  needsFollowUp: false,
});

export default function LogsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [logs, setLogs] = useState([]);
  const [seniors, setSeniors] = useState([]);
  const [seniorFilter, setSeniorFilter] = useState('');
  const [followUpOnly, setFollowUpOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState(emptyLog());
  const [ackTarget, setAckTarget] = useState(null);
  const [ackNote, setAckNote] = useState('');

  const loadLogs = async () => {
    try {
      const res = await api.get('/logs', {
        params: {
          seniorId: seniorFilter || undefined,
          needsFollowUp: followUpOnly ? 'true' : undefined,
        },
      });
      setLogs(res.data.data);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api.get('/seniors').then((res) => setSeniors(res.data.data));
  }, []);

  useEffect(() => {
    loadLogs();
  }, [seniorFilter, followUpOnly]);

  const openCreate = () => {
    setForm(emptyLog(seniors[0]?._id || ''));
    setCreateOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await api.post('/logs', form);
      showToast('Đã ghi nhật ký chăm sóc thành công');
      setCreateOpen(false);
      loadLogs();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleAck = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/logs/${ackTarget._id}/acknowledge`, { familyReactionNote: ackNote });
      showToast('Đã xác nhận đã xem nhật ký');
      setAckTarget(null);
      setAckNote('');
      loadLogs();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xóa nhật ký chăm sóc này?')) return;
    try {
      await api.delete(`/logs/${id}`);
      showToast('Đã xóa nhật ký');
      loadLogs();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const canCreate = user?.role === 'caregiver' || user?.role === 'admin';
  const canAck = user?.role === 'family' || user?.role === 'admin';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Nhật ký chăm sóc</h1>
          <p className="page-desc">
            Ghi nhận chỉ số sinh hiệu, bữa ăn, giấc ngủ, tuân thủ dùng thuốc và diễn biến sức khỏe hàng ngày.
          </p>
        </div>
        {canCreate && (
          <button className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} /> Ghi nhật ký mới
          </button>
        )}
      </div>

      <div className="toolbar">
        <select className="select" value={seniorFilter} onChange={(e) => setSeniorFilter(e.target.value)}>
          <option value="">Tất cả người cao tuổi</option>
          {seniors.map((s) => (
            <option key={s._id} value={s._id}>{s.fullName}</option>
          ))}
        </select>
        <label className="row-gap" style={{ cursor: 'pointer', fontSize: 13 }}>
          <input
            type="checkbox"
            checked={followUpOnly}
            onChange={(e) => setFollowUpOnly(e.target.checked)}
            style={{ width: 16, height: 16, accentColor: 'var(--primary)' }}
          />
          Chỉ hiển thị nhật ký cần theo dõi thêm
        </label>
      </div>

      {loading ? (
        <div className="empty-state">Đang tải nhật ký...</div>
      ) : logs.length === 0 ? (
        <div className="card empty-state">Không có nhật ký chăm sóc nào phù hợp.</div>
      ) : (
        <div style={{ display: 'grid', gap: 14 }}>
          {logs.map((log) => (
            <div key={log._id} className="card">
              <div className="row-between" style={{ alignItems: 'flex-start', flexWrap: 'wrap', gap: 8 }}>
                <div className="row-gap">
                  <div className="avatar" style={{ background: log.seniorId?.avatarColor || '#0f766e' }}>
                    {initials(log.seniorId?.fullName)}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{log.seniorId?.fullName}</div>
                    <div className="muted" style={{ fontSize: 12 }}>
                      {formatDateVN(log.logDate)} lúc {log.logTime} · Người ghi: <strong>{log.caregiverId?.fullName}</strong>
                    </div>
                  </div>
                </div>
                <div className="row-gap">
                  <span className={`badge ${MOOD_OPTIONS[log.mood]?.badge || 'badge-teal'}`}>
                    Tâm trạng: {MOOD_OPTIONS[log.mood]?.label}
                  </span>
                  <span className={`badge ${log.medicationTaken ? 'badge-green' : 'badge-amber'}`}>
                    <Pill size={12} /> {log.medicationTaken ? 'Đã uống thuốc' : 'Chưa/trễ thuốc'}
                  </span>
                  {log.needsFollowUp && (
                    <span className="badge badge-red">
                      <AlertTriangle size={12} /> Cần theo dõi
                    </span>
                  )}
                </div>
              </div>

              <div className="vitals-row">
                {log.vitals?.bloodPressureSys && (
                  <span className="vital-pill">
                    <HeartPulse size={13} color="#0f766e" /> HA: <strong>{log.vitals.bloodPressureSys}/{log.vitals.bloodPressureDia}</strong> mmHg
                  </span>
                )}
                {log.vitals?.heartRate && (
                  <span className="vital-pill">Nhịp tim: <strong>{log.vitals.heartRate}</strong> bpm</span>
                )}
                {log.vitals?.temperature && (
                  <span className="vital-pill">
                    <Thermometer size={13} color="#d97706" /> <strong>{log.vitals.temperature}°C</strong>
                  </span>
                )}
                {log.vitals?.bloodSugar && (
                  <span className="vital-pill">Đường huyết: <strong>{log.vitals.bloodSugar}</strong> mmol/L</span>
                )}
                {log.vitals?.spo2 && (
                  <span className="vital-pill">SpO2: <strong>{log.vitals.spo2}%</strong></span>
                )}
                {log.sleepHours !== null && log.sleepHours !== undefined && (
                  <span className="vital-pill">
                    <Moon size={13} color="#2563eb" /> Ngủ: <strong>{log.sleepHours}h</strong>
                  </span>
                )}
                {log.meals?.waterMl > 0 && (
                  <span className="vital-pill">
                    <Droplets size={13} color="#0284c7" /> Nước: <strong>{log.meals.waterMl} ml</strong>
                  </span>
                )}
              </div>

              <p style={{ margin: '12px 0 6px', fontSize: 14 }}>{log.summary}</p>

              {(log.meals?.breakfast || log.meals?.lunch || log.meals?.dinner) && (
                <div className="muted" style={{ fontSize: 12.5 }}>
                  <strong>Ăn uống:</strong>{' '}
                  {[
                    log.meals.breakfast && `Sáng: ${log.meals.breakfast}`,
                    log.meals.lunch && `Trưa: ${log.meals.lunch}`,
                    log.meals.dinner && `Tối: ${log.meals.dinner}`,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </div>
              )}

              {log.activities && (
                <div className="muted" style={{ fontSize: 12.5, marginTop: 4 }}>
                  <strong>Hoạt động:</strong> {log.activities}
                </div>
              )}

              {log.concerns && (
                <div className="alert alert-error" style={{ marginTop: 10, marginBottom: 0 }}>
                  <strong>Lưu ý sức khỏe:</strong> {log.concerns}
                </div>
              )}

              <div className="row-between" style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--border)', flexWrap: 'wrap', gap: 8 }}>
                <div>
                  {log.acknowledgedByFamily ? (
                    <span className="badge badge-green">
                      <CheckCircle2 size={13} /> Gia đình đã xem
                      {log.familyReactionNote ? `: “${log.familyReactionNote}”` : ''}
                    </span>
                  ) : (
                    canAck && (
                      <button
                        className="btn btn-soft btn-sm"
                        onClick={() => {
                          setAckTarget(log);
                          setAckNote('');
                        }}
                      >
                        <CheckCircle2 size={14} /> Xác nhận đã xem & gửi lời nhắn
                      </button>
                    )
                  )}
                </div>
                {(user?.role === 'admin' || String(log.caregiverId?._id) === String(user?._id)) && (
                  <button className="btn btn-danger btn-icon btn-sm" onClick={() => handleDelete(log._id)}>
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {createOpen && (
        <Modal
          title="Cập nhật nhật ký chăm sóc"
          onClose={() => setCreateOpen(false)}
          large
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setCreateOpen(false)}>Hủy</button>
              <button className="btn btn-primary" form="log-form" type="submit">Lưu nhật ký</button>
            </>
          }
        >
          <form id="log-form" onSubmit={handleSave} className="form-grid">
            <div className="form-group">
              <label className="form-label">Người cao tuổi *</label>
              <select className="select" required value={form.seniorId} onChange={(e) => setForm({ ...form, seniorId: e.target.value })}>
                {seniors.map((s) => (
                  <option key={s._id} value={s._id}>{s.fullName}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Tâm trạng</label>
              <select className="select" value={form.mood} onChange={(e) => setForm({ ...form, mood: e.target.value })}>
                {Object.entries(MOOD_OPTIONS).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Ngày ghi</label>
              <input className="input" type="date" value={form.logDate} onChange={(e) => setForm({ ...form, logDate: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Giờ ghi</label>
              <input className="input" type="time" value={form.logTime} onChange={(e) => setForm({ ...form, logTime: e.target.value })} />
            </div>

            <div className="form-group full" style={{ background: 'var(--surface-muted)', padding: 12, borderRadius: 10 }}>
              <div className="form-label" style={{ marginBottom: 8 }}>Chỉ số sinh hiệu</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                <input className="input" type="number" placeholder="HA tâm thu (120)" value={form.vitals.bloodPressureSys} onChange={(e) => setForm({ ...form, vitals: { ...form.vitals, bloodPressureSys: e.target.value } })} />
                <input className="input" type="number" placeholder="HA tâm trương (80)" value={form.vitals.bloodPressureDia} onChange={(e) => setForm({ ...form, vitals: { ...form.vitals, bloodPressureDia: e.target.value } })} />
                <input className="input" type="number" placeholder="Nhịp tim (72)" value={form.vitals.heartRate} onChange={(e) => setForm({ ...form, vitals: { ...form.vitals, heartRate: e.target.value } })} />
                <input className="input" type="number" step="0.1" placeholder="Nhiệt độ (36.5)" value={form.vitals.temperature} onChange={(e) => setForm({ ...form, vitals: { ...form.vitals, temperature: e.target.value } })} />
                <input className="input" type="number" step="0.1" placeholder="Đường huyết (5.5)" value={form.vitals.bloodSugar} onChange={(e) => setForm({ ...form, vitals: { ...form.vitals, bloodSugar: e.target.value } })} />
                <input className="input" type="number" placeholder="SpO2 (98)" value={form.vitals.spo2} onChange={(e) => setForm({ ...form, vitals: { ...form.vitals, spo2: e.target.value } })} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Bữa sáng</label>
              <input className="input" value={form.meals.breakfast} onChange={(e) => setForm({ ...form, meals: { ...form.meals, breakfast: e.target.value } })} />
            </div>
            <div className="form-group">
              <label className="form-label">Bữa trưa</label>
              <input className="input" value={form.meals.lunch} onChange={(e) => setForm({ ...form, meals: { ...form.meals, lunch: e.target.value } })} />
            </div>
            <div className="form-group">
              <label className="form-label">Bữa tối</label>
              <input className="input" value={form.meals.dinner} onChange={(e) => setForm({ ...form, meals: { ...form.meals, dinner: e.target.value } })} />
            </div>
            <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <label className="form-label">Nước (ml)</label>
                <input className="input" type="number" value={form.meals.waterMl} onChange={(e) => setForm({ ...form, meals: { ...form.meals, waterMl: e.target.value } })} />
              </div>
              <div>
                <label className="form-label">Giấc ngủ (giờ)</label>
                <input className="input" type="number" step="0.5" value={form.sleepHours} onChange={(e) => setForm({ ...form, sleepHours: e.target.value })} />
              </div>
            </div>

            <div className="form-group full">
              <label className="form-label">Hoạt động / Vận động</label>
              <input className="input" value={form.activities} onChange={(e) => setForm({ ...form, activities: e.target.value })} placeholder="Đi bộ, tập khớp gối, trò chuyện..." />
            </div>
            <div className="form-group full">
              <label className="form-label">Tổng kết nhật ký *</label>
              <textarea className="textarea" required value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} placeholder="Nhận xét tình trạng chung của cụ trong ca..." />
            </div>
            <div className="form-group full">
              <label className="form-label">Ghi chú bất thường / cần lưu ý</label>
              <input className="input" value={form.concerns} onChange={(e) => setForm({ ...form, concerns: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="row-gap" style={{ cursor: 'pointer' }}>
                <input type="checkbox" checked={form.medicationTaken} onChange={(e) => setForm({ ...form, medicationTaken: e.target.checked })} />
                <span>Đã uống thuốc đúng giờ</span>
              </label>
            </div>
            <div className="form-group">
              <label className="row-gap" style={{ cursor: 'pointer' }}>
                <input type="checkbox" checked={form.needsFollowUp} onChange={(e) => setForm({ ...form, needsFollowUp: e.target.checked })} />
                <span style={{ color: 'var(--danger)', fontWeight: 600 }}>Cần theo dõi thêm</span>
              </label>
            </div>
          </form>
        </Modal>
      )}

      {ackTarget && (
        <Modal
          title="Xác nhận đã xem nhật ký"
          onClose={() => setAckTarget(null)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setAckTarget(null)}>Hủy</button>
              <button className="btn btn-primary" form="ack-form" type="submit">Xác nhận</button>
            </>
          }
        >
          <form id="ack-form" onSubmit={handleAck} className="form-group">
            <label className="form-label">Lời nhắn gửi điều dưỡng (tùy chọn)</label>
            <textarea
              className="textarea"
              value={ackNote}
              onChange={(e) => setAckNote(e.target.value)}
              placeholder="Cảm ơn cô Mai đã chăm sóc bố chu đáo..."
            />
          </form>
        </Modal>
      )}
    </div>
  );
}
