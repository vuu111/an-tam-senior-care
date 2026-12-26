import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, MessageSquareReply, Trash2, Calendar } from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import {
  REQUEST_STATUS,
  REQUEST_PRIORITY,
  REQUEST_CATEGORY_LABELS,
  formatDateVN,
  todayISO,
} from '../utils/constants';

export default function RequestsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [requests, setRequests] = useState([]);
  const [seniors, setSeniors] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [responding, setResponding] = useState(null);
  const [form, setForm] = useState({
    seniorId: '',
    title: '',
    description: '',
    category: 'diet',
    priority: 'medium',
    desiredDate: todayISO(),
  });
  const [respForm, setRespForm] = useState({ status: 'acknowledged', responseNote: '' });

  const loadData = async () => {
    try {
      const res = await api.get('/requests', {
        params: {
          status: statusFilter || undefined,
          priority: priorityFilter || undefined,
        },
      });
      setRequests(res.data.data);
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
    loadData();
  }, [statusFilter, priorityFilter]);

  const openCreate = () => {
    setForm({
      seniorId: seniors[0]?._id || '',
      title: '',
      description: '',
      category: 'diet',
      priority: 'medium',
      desiredDate: todayISO(),
    });
    setCreateOpen(true);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/requests', form);
      showToast('Đã gửi yêu cầu gia đình thành công');
      setCreateOpen(false);
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleRespond = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/requests/${responding._id}/respond`, respForm);
      showToast('Đã cập nhật phản hồi yêu cầu');
      setResponding(null);
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa yêu cầu này?')) return;
    try {
      await api.delete(`/requests/${id}`);
      showToast('Đã xóa yêu cầu');
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const canCreate = user?.role === 'family' || user?.role === 'admin';
  const canRespond = user?.role === 'caregiver' || user?.role === 'admin';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Yêu cầu gia đình</h1>
          <p className="page-desc">
            Tiếp nhận dặn dò chế độ ăn, thuốc men, vận động và các lưu ý chăm sóc từ người thân.
          </p>
        </div>
        {canCreate && (
          <button className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} /> Gửi yêu cầu mới
          </button>
        )}
      </div>

      <div className="toolbar">
        <select className="select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">Tất cả trạng thái</option>
          {Object.entries(REQUEST_STATUS).map(([k, v]) => (
            <option key={k} value={k}>{v.label}</option>
          ))}
        </select>
        <select className="select" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
          <option value="">Tất cả mức ưu tiên</option>
          {Object.entries(REQUEST_PRIORITY).map(([k, v]) => (
            <option key={k} value={k}>{v.label}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="empty-state">Đang tải yêu cầu...</div>
      ) : requests.length === 0 ? (
        <div className="card empty-state">Chưa có yêu cầu gia đình nào.</div>
      ) : (
        <div className="grid-2">
          {requests.map((r) => {
            const st = REQUEST_STATUS[r.status] || REQUEST_STATUS.pending;
            const pr = REQUEST_PRIORITY[r.priority] || REQUEST_PRIORITY.medium;
            return (
              <div key={r._id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="row-between" style={{ alignItems: 'flex-start' }}>
                  <div className="row-gap">
                    <span className={`badge ${pr.badge}`}>{pr.label}</span>
                    <span className="badge badge-slate">{REQUEST_CATEGORY_LABELS[r.category]}</span>
                  </div>
                  <span className={`badge ${st.badge}`}>{st.label}</span>
                </div>

                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{r.title}</div>
                  <div className="muted" style={{ fontSize: 12.5, marginTop: 2 }}>
                    Người cao tuổi: <strong>{r.seniorId?.fullName}</strong> · Gửi bởi: {r.familyId?.fullName}
                  </div>
                </div>

                <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text)' }}>{r.description}</p>

                <div className="row-between muted" style={{ fontSize: 12 }}>
                  <span className="row-gap">
                    <Calendar size={13} />
                    Mong muốn: {r.desiredDate ? formatDateVN(r.desiredDate) : 'Linh hoạt'}
                  </span>
                  <span>Phụ trách: {r.assignedCaregiverId?.fullName || 'Chưa phân công'}</span>
                </div>

                {r.responseNote && (
                  <div
                    style={{
                      background: 'var(--primary-soft)',
                      border: '1px solid #b7e4dc',
                      borderRadius: 8,
                      padding: 10,
                      fontSize: 13,
                    }}
                  >
                    <strong style={{ color: 'var(--primary-dark)' }}>
                      Phản hồi ({r.respondedBy?.fullName || 'Điều dưỡng'}):
                    </strong>{' '}
                    {r.responseNote}
                  </div>
                )}

                <div className="row-between" style={{ marginTop: 'auto', paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                  <div className="row-gap">
                    {canRespond && (
                      <button
                        className="btn btn-soft btn-sm"
                        onClick={() => {
                          setResponding(r);
                          setRespForm({
                            status: r.status === 'pending' ? 'acknowledged' : r.status,
                            responseNote: r.responseNote || '',
                          });
                        }}
                      >
                        <MessageSquareReply size={14} /> Phản hồi / Cập nhật
                      </button>
                    )}
                  </div>
                  {(user?.role === 'admin' || String(r.familyId?._id) === String(user?._id)) && (
                    <button className="btn btn-danger btn-icon btn-sm" onClick={() => handleDelete(r._id)}>
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {createOpen && (
        <Modal
          title="Gửi yêu cầu / dặn dò tới người chăm sóc"
          onClose={() => setCreateOpen(false)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setCreateOpen(false)}>Hủy</button>
              <button className="btn btn-primary" form="req-form" type="submit" disabled={seniors.length === 0}>Gửi yêu cầu</button>
            </>
          }
        >
          <form id="req-form" onSubmit={handleCreate} className="form-grid">
            <div className="form-group full">
              <div className="row-between">
                <label className="form-label">Người cao tuổi *</label>
                <Link
                  to="/seniors?add=1"
                  style={{ fontSize: 12, color: 'var(--primary)', fontWeight: 600 }}
                  onClick={() => setCreateOpen(false)}
                >
                  + Thêm hồ sơ mới
                </Link>
              </div>
              {seniors.length === 0 ? (
                <div className="alert alert-error" style={{ marginBottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                  <span>Chưa có hồ sơ người cao tuổi liên kết với tài khoản này.</span>
                  <Link
                    to="/seniors?add=1"
                    className="btn btn-primary btn-sm"
                    onClick={() => setCreateOpen(false)}
                  >
                    <Plus size={14} /> Thêm người cao tuổi ngay
                  </Link>
                </div>
              ) : (
                <select className="select" required value={form.seniorId} onChange={(e) => setForm({ ...form, seniorId: e.target.value })}>
                  {seniors.map((s) => (
                    <option key={s._id} value={s._id}>{s.fullName}</option>
                  ))}
                </select>
              )}
            </div>
            <div className="form-group full">
              <label className="form-label">Tiêu đề yêu cầu *</label>
              <input
                className="input"
                required
                placeholder="VD: Bổ sung cháo yến mạch bữa sáng..."
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Nhóm yêu cầu</label>
              <select className="select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {Object.entries(REQUEST_CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Mức ưu tiên</label>
              <select className="select" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                {Object.entries(REQUEST_PRIORITY).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            </div>
            <div className="form-group full">
              <label className="form-label">Ngày mong muốn thực hiện</label>
              <input className="input" type="date" value={form.desiredDate} onChange={(e) => setForm({ ...form, desiredDate: e.target.value })} />
            </div>
            <div className="form-group full">
              <label className="form-label">Nội dung chi tiết *</label>
              <textarea
                className="textarea"
                required
                placeholder="Mô tả chi tiết để điều dưỡng hỗ trợ chính xác..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
          </form>
        </Modal>
      )}

      {responding && (
        <Modal
          title={`Phản hồi yêu cầu – ${responding.seniorId?.fullName}`}
          onClose={() => setResponding(null)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setResponding(null)}>Hủy</button>
              <button className="btn btn-primary" form="resp-form" type="submit">Lưu phản hồi</button>
            </>
          }
        >
          <div style={{ background: 'var(--surface-muted)', padding: 12, borderRadius: 8, marginBottom: 14 }}>
            <div style={{ fontWeight: 600 }}>{responding.title}</div>
            <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>{responding.description}</div>
          </div>
          <form id="resp-form" onSubmit={handleRespond} className="form-grid">
            <div className="form-group full">
              <label className="form-label">Trạng thái xử lý</label>
              <select className="select" value={respForm.status} onChange={(e) => setRespForm({ ...respForm, status: e.target.value })}>
                {Object.entries(REQUEST_STATUS).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            </div>
            <div className="form-group full">
              <label className="form-label">Ghi chú phản hồi gửi gia đình</label>
              <textarea
                className="textarea"
                value={respForm.responseNote}
                onChange={(e) => setRespForm({ ...respForm, responseNote: e.target.value })}
                placeholder="VD: Đã tiếp nhận và thực hiện đúng giờ trong ca chiều..."
              />
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
