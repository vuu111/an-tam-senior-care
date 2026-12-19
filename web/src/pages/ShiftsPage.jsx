import { useEffect, useState } from 'react';
import {
  Plus,
  CheckCircle2,
  PlayCircle,
  ClipboardCheck,
  Clock,
  Trash2,
} from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import {
  SHIFT_STATUS,
  SHIFT_TYPE_LABELS,
  TASK_CATEGORY_LABELS,
  formatDateVN,
  todayISO,
} from '../utils/constants';

const defaultShiftForm = () => ({
  seniorId: '',
  caregiverId: '',
  title: 'Ca sáng – Sinh hoạt & Đo chỉ số',
  shiftDate: todayISO(),
  shiftType: 'morning',
  startTime: '07:00',
  endTime: '11:30',
  handoverNote: '',
  tasks: [
    { title: 'Vệ sinh cá nhân & chuẩn bị bữa sáng', category: 'hygiene' },
    { title: 'Đo huyết áp, nhịp tim, nhiệt độ', category: 'vitals' },
    { title: 'Hỗ trợ uống thuốc đúng giờ', category: 'medication' },
  ],
});

export default function ShiftsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [shifts, setShifts] = useState([]);
  const [seniors, setSeniors] = useState([]);
  const [caregivers, setCaregivers] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeShift, setActiveShift] = useState(null);
  const [handoverNote, setHandoverNote] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState(defaultShiftForm());

  const loadShifts = async () => {
    try {
      const res = await api.get('/shifts', {
        params: {
          status: statusFilter || undefined,
          date: dateFilter || undefined,
        },
      });
      setShifts(res.data.data);
      if (activeShift) {
        const updated = res.data.data.find((s) => s._id === activeShift._id);
        if (updated) setActiveShift(updated);
      }
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    Promise.all([
      api.get('/seniors'),
      api.get('/users', { params: { role: 'caregiver' } }),
    ]).then(([sRes, cRes]) => {
      setSeniors(sRes.data.data);
      setCaregivers(cRes.data.data);
    });
  }, []);

  useEffect(() => {
    loadShifts();
  }, [statusFilter, dateFilter]);

  const handleOpenCreate = () => {
    const base = defaultShiftForm();
    base.seniorId = seniors[0]?._id || '';
    base.caregiverId = caregivers[0]?._id || '';
    setForm(base);
    setCreateOpen(true);
  };

  const handleCreateShift = async (e) => {
    e.preventDefault();
    try {
      await api.post('/shifts', form);
      showToast('Phân ca hỗ trợ sinh hoạt thành công');
      setCreateOpen(false);
      loadShifts();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleToggleTask = async (shiftId, taskId, nextVal) => {
    try {
      const res = await api.patch(`/shifts/${shiftId}/tasks/${taskId}`, { completed: nextVal });
      setActiveShift(res.data.data);
      loadShifts();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleStatusChange = async (shiftId, status, note) => {
    try {
      const res = await api.patch(`/shifts/${shiftId}/status`, {
        status,
        handoverNote: note !== undefined ? note : undefined,
      });
      showToast('Đã cập nhật trạng thái ca');
      setActiveShift(res.data.data);
      loadShifts();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleDeleteShift = async (id) => {
    if (!window.confirm('Xóa ca hỗ trợ này?')) return;
    try {
      await api.delete(`/shifts/${id}`);
      showToast('Đã xóa ca hỗ trợ');
      loadShifts();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const canManage = user?.role === 'admin' || user?.role === 'caregiver';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Ca hỗ trợ sinh hoạt</h1>
          <p className="page-desc">
            {user?.role === 'admin'
              ? 'Phân công ca làm việc, theo dõi xác nhận và tiến độ hoàn thành công việc.'
              : user?.role === 'caregiver'
              ? 'Nhận ca, xác nhận từng đầu việc trong checklist và ghi bàn giao ca.'
              : 'Theo dõi lịch ca chăm sóc và tiến độ hỗ trợ hàng ngày của người thân.'}
          </p>
        </div>
        {user?.role === 'admin' && (
          <button className="btn btn-primary" onClick={handleOpenCreate}>
            <Plus size={16} /> Phân ca mới
          </button>
        )}
      </div>

      <div className="toolbar">
        <input
          className="input input-date"
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
        />
        <select className="select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">Tất cả trạng thái</option>
          {Object.entries(SHIFT_STATUS).map(([k, v]) => (
            <option key={k} value={k}>{v.label}</option>
          ))}
        </select>
        {(dateFilter || statusFilter) && (
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setDateFilter('');
              setStatusFilter('');
            }}
          >
            Xóa bộ lọc
          </button>
        )}
      </div>

      <div className="card">
        {loading ? (
          <div className="empty-state">Đang tải danh sách ca hỗ trợ...</div>
        ) : shifts.length === 0 ? (
          <div className="empty-state">Không có ca hỗ trợ nào phù hợp bộ lọc.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Ngày & Giờ</th>
                  <th>Người cao tuổi</th>
                  <th>Nội dung ca</th>
                  <th>Người phụ trách</th>
                  <th>Tiến độ việc</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {shifts.map((shift) => {
                  const st = SHIFT_STATUS[shift.status] || SHIFT_STATUS.scheduled;
                  return (
                    <tr key={shift._id}>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <strong>{formatDateVN(shift.shiftDate)}</strong>
                        <div className="muted" style={{ fontSize: 12 }}>
                          {SHIFT_TYPE_LABELS[shift.shiftType]} · {shift.startTime}–{shift.endTime}
                        </div>
                      </td>
                      <td>
                        <strong>{shift.seniorId?.fullName}</strong>
                        <div className="muted" style={{ fontSize: 11.5 }}>{shift.seniorId?.roomOrAddress}</div>
                      </td>
                      <td>{shift.title}</td>
                      <td>{shift.caregiverId?.fullName}</td>
                      <td style={{ minWidth: 120 }}>
                        <div className="row-between" style={{ fontSize: 12, marginBottom: 4 }}>
                          <span>{shift.taskProgress?.completed}/{shift.taskProgress?.total} việc</span>
                          <strong>{shift.taskProgress?.percent}%</strong>
                        </div>
                        <div className="progress">
                          <div className="progress-bar" style={{ width: `${shift.taskProgress?.percent || 0}%` }} />
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${st.badge}`}>{st.label}</span>
                      </td>
                      <td>
                        <div className="row-gap">
                          <button
                            className="btn btn-soft btn-sm"
                            onClick={() => {
                              setActiveShift(shift);
                              setHandoverNote(shift.handoverNote || '');
                            }}
                          >
                            <ClipboardCheck size={14} /> Checklist
                          </button>
                          {user?.role === 'admin' && (
                            <button
                              className="btn btn-danger btn-icon btn-sm"
                              onClick={() => handleDeleteShift(shift._id)}
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {activeShift && (
        <Modal
          title={`Chi tiết ca – ${activeShift.seniorId?.fullName}`}
          onClose={() => setActiveShift(null)}
          large
          footer={
            <div className="row-between" style={{ width: '100%' }}>
              <div className="row-gap">
                {canManage && activeShift.status === 'scheduled' && (
                  <button
                    className="btn btn-soft"
                    onClick={() => handleStatusChange(activeShift._id, 'confirmed', handoverNote)}
                  >
                    <CheckCircle2 size={15} /> Xác nhận nhận ca
                  </button>
                )}
                {canManage && ['scheduled', 'confirmed'].includes(activeShift.status) && (
                  <button
                    className="btn btn-secondary"
                    onClick={() => handleStatusChange(activeShift._id, 'in_progress', handoverNote)}
                  >
                    <PlayCircle size={15} /> Bắt đầu ca
                  </button>
                )}
                {canManage && activeShift.status !== 'completed' && activeShift.status !== 'cancelled' && (
                  <button
                    className="btn btn-primary"
                    onClick={() => handleStatusChange(activeShift._id, 'completed', handoverNote)}
                  >
                    <CheckCircle2 size={15} /> Hoàn thành ca
                  </button>
                )}
              </div>
              <button className="btn btn-secondary" onClick={() => setActiveShift(null)}>
                Đóng
              </button>
            </div>
          }
        >
          <div className="row-between" style={{ marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>{activeShift.title}</div>
              <div className="muted row-gap" style={{ fontSize: 12.5, marginTop: 4 }}>
                <Clock size={14} />
                {formatDateVN(activeShift.shiftDate)} · {activeShift.startTime}–{activeShift.endTime} ·
                Phụ trách: <strong>{activeShift.caregiverId?.fullName}</strong>
              </div>
            </div>
            <span className={`badge ${SHIFT_STATUS[activeShift.status]?.badge}`}>
              {SHIFT_STATUS[activeShift.status]?.label}
            </span>
          </div>

          <div className="row-between" style={{ fontSize: 13, marginBottom: 6 }}>
            <span>Tiến độ xác nhận công việc</span>
            <strong>
              {activeShift.taskProgress?.completed}/{activeShift.taskProgress?.total} ({activeShift.taskProgress?.percent}%)
            </strong>
          </div>
          <div className="progress" style={{ marginBottom: 16, height: 9 }}>
            <div className="progress-bar" style={{ width: `${activeShift.taskProgress?.percent || 0}%` }} />
          </div>

          <div>
            {(activeShift.tasks || []).map((t) => (
              <label key={t._id} className={`task-item ${t.completed ? 'done' : ''}`}>
                <input
                  type="checkbox"
                  disabled={!canManage}
                  checked={Boolean(t.completed)}
                  onChange={(e) => handleToggleTask(activeShift._id, t._id, e.target.checked)}
                />
                <div style={{ flex: 1 }}>
                  <div className={`task-title ${t.completed ? 'done' : ''}`} style={{ fontWeight: 500 }}>
                    {t.title}
                  </div>
                  <div className="muted" style={{ fontSize: 11.5 }}>
                    {TASK_CATEGORY_LABELS[t.category] || 'Khác'}
                    {t.completedAt ? ` · Xác nhận lúc ${new Date(t.completedAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}` : ''}
                  </div>
                </div>
              </label>
            ))}
          </div>

          <div className="form-group" style={{ marginTop: 14 }}>
            <label className="form-label">Ghi chú bàn giao ca</label>
            <textarea
              className="textarea"
              readOnly={!canManage}
              value={handoverNote}
              onChange={(e) => setHandoverNote(e.target.value)}
              placeholder="Ghi chú tình trạng người cao tuổi khi kết thúc ca..."
            />
          </div>
        </Modal>
      )}

      {createOpen && (
        <Modal
          title="Phân ca hỗ trợ sinh hoạt mới"
          onClose={() => setCreateOpen(false)}
          large
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setCreateOpen(false)}>Hủy</button>
              <button className="btn btn-primary" form="shift-form" type="submit">Tạo ca hỗ trợ</button>
            </>
          }
        >
          <form id="shift-form" onSubmit={handleCreateShift} className="form-grid">
            <div className="form-group">
              <label className="form-label">Người cao tuổi *</label>
              <select
                className="select"
                required
                value={form.seniorId}
                onChange={(e) => setForm({ ...form, seniorId: e.target.value })}
              >
                {seniors.map((s) => (
                  <option key={s._id} value={s._id}>{s.fullName}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Người phụ trách *</label>
              <select
                className="select"
                required
                value={form.caregiverId}
                onChange={(e) => setForm({ ...form, caregiverId: e.target.value })}
              >
                {caregivers.map((c) => (
                  <option key={c._id} value={c._id}>{c.fullName}</option>
                ))}
              </select>
            </div>
            <div className="form-group full">
              <label className="form-label">Tiêu đề ca *</label>
              <input
                className="input"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Ngày thực hiện *</label>
              <input
                className="input"
                type="date"
                required
                value={form.shiftDate}
                onChange={(e) => setForm({ ...form, shiftDate: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Loại ca</label>
              <select
                className="select"
                value={form.shiftType}
                onChange={(e) => {
                  const t = e.target.value;
                  const times = {
                    morning: ['07:00', '11:30'],
                    afternoon: ['13:30', '17:30'],
                    evening: ['18:00', '21:30'],
                    night: ['22:00', '06:00'],
                  }[t];
                  setForm({ ...form, shiftType: t, startTime: times[0], endTime: times[1] });
                }}
              >
                {Object.entries(SHIFT_TYPE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Giờ bắt đầu</label>
              <input className="input" type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Giờ kết thúc</label>
              <input className="input" type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} />
            </div>

            <div className="form-group full">
              <div className="row-between">
                <label className="form-label">Danh sách đầu việc (checklist)</label>
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={() => setForm({ ...form, tasks: [...form.tasks, { title: '', category: 'other' }] })}
                >
                  <Plus size={13} /> Thêm việc
                </button>
              </div>
              {form.tasks.map((t, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 160px auto', gap: 8, marginTop: 6 }}>
                  <input
                    className="input"
                    required
                    placeholder="Nội dung công việc..."
                    value={t.title}
                    onChange={(e) => {
                      const next = [...form.tasks];
                      next[i].title = e.target.value;
                      setForm({ ...form, tasks: next });
                    }}
                  />
                  <select
                    className="select"
                    value={t.category}
                    onChange={(e) => {
                      const next = [...form.tasks];
                      next[i].category = e.target.value;
                      setForm({ ...form, tasks: next });
                    }}
                  >
                    {Object.entries(TASK_CATEGORY_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="btn btn-danger btn-icon btn-sm"
                    onClick={() => setForm({ ...form, tasks: form.tasks.filter((_, idx) => idx !== i) })}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
