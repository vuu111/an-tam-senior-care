import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  Plus,
  Phone,
  MapPin,
  Pill,
  AlertCircle,
  BarChart3,
  Edit3,
  Trash2,
} from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import {
  SENIOR_STATUS,
  MOBILITY_LABELS,
  formatDateVN,
  initials,
} from '../utils/constants';

const emptyForm = {
  fullName: '',
  birthDate: '1948-01-01',
  gender: 'male',
  roomOrAddress: '',
  bloodType: 'unknown',
  medicalConditions: '',
  allergies: '',
  mobilityLevel: 'assisted',
  status: 'stable',
  primaryCaregiverId: '',
  familyIds: [],
  emergencyContact: { name: '', phone: '', relation: '' },
  notes: '',
  medications: [],
};

export default function SeniorsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [seniors, setSeniors] = useState([]);
  const [caregivers, setCaregivers] = useState([]);
  const [families, setFamilies] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const loadData = async () => {
    try {
      const [senRes, cgRes] = await Promise.all([
        api.get('/seniors', { params: { q: search || undefined, status: statusFilter || undefined } }),
        api.get('/users', { params: { role: 'caregiver' } }),
      ]);
      setSeniors(senRes.data.data);
      setCaregivers(cgRes.data.data);
      if (user?.role === 'admin') {
        const famRes = await api.get('/users', { params: { role: 'family' } });
        setFamilies(famRes.data.data);
      }
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  useEffect(() => {
    if (searchParams.get('add') === '1' && (user?.role === 'admin' || user?.role === 'family')) {
      setEditingId(null);
      setForm({
        ...emptyForm,
        emergencyContact:
          user?.role === 'family'
            ? { name: user.fullName || '', phone: user.phone || '', relation: 'Con / Người thân' }
            : emptyForm.emergencyContact,
      });
      setModalOpen(true);
      searchParams.delete('add');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, user?.role]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (senior) => {
    setEditingId(senior._id);
    setForm({
      fullName: senior.fullName || '',
      birthDate: senior.birthDate ? String(senior.birthDate).slice(0, 10) : '1948-01-01',
      gender: senior.gender || 'male',
      roomOrAddress: senior.roomOrAddress || '',
      bloodType: senior.bloodType || 'unknown',
      medicalConditions: (senior.medicalConditions || []).join(', '),
      allergies: (senior.allergies || []).join(', '),
      mobilityLevel: senior.mobilityLevel || 'assisted',
      status: senior.status || 'stable',
      primaryCaregiverId: senior.primaryCaregiverId?._id || '',
      familyIds: (senior.familyIds || []).map((f) => f._id),
      emergencyContact: {
        name: senior.emergencyContact?.name || '',
        phone: senior.emergencyContact?.phone || '',
        relation: senior.emergencyContact?.relation || '',
      },
      notes: senior.notes || '',
      medications: senior.medications || [],
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        primaryCaregiverId: form.primaryCaregiverId || null,
      };
      if (editingId) {
        await api.put(`/seniors/${editingId}`, payload);
        showToast('Cập nhật hồ sơ người cao tuổi thành công');
      } else {
        await api.post('/seniors', payload);
        showToast('Đã thêm hồ sơ người cao tuổi');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa hồ sơ này?')) return;
    try {
      await api.delete(`/seniors/${id}`);
      showToast('Đã xóa hồ sơ người cao tuổi');
      loadData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const addMedRow = () => {
    setForm({
      ...form,
      medications: [...form.medications, { name: '', dosage: '', timeOfDay: 'Sáng', note: '' }],
    });
  };

  const updateMedRow = (idx, field, val) => {
    const next = [...form.medications];
    next[idx] = { ...next[idx], [field]: val };
    setForm({ ...form, medications: next });
  };

  const removeMedRow = (idx) => {
    setForm({ ...form, medications: form.medications.filter((_, i) => i !== idx) });
  };

  const filtered = seniors.filter((s) =>
    !search.trim()
      ? true
      : s.fullName.toLowerCase().includes(search.toLowerCase()) ||
        (s.roomOrAddress || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Hồ sơ người cao tuổi</h1>
          <p className="page-desc">
            Quản lý thông tin sức khỏe, thuốc men, người phụ trách và liên hệ khẩn cấp.
          </p>
        </div>
        {(user?.role === 'admin' || user?.role === 'family') && (
          <button className="btn btn-primary" onClick={openCreate}>
            <Plus size={16} /> Thêm người cao tuổi
          </button>
        )}
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            className="input"
            placeholder="Tìm theo họ tên hoặc phòng ở..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">Tất cả tình trạng</option>
          <option value="stable">Ổn định</option>
          <option value="monitoring">Cần theo dõi</option>
          <option value="attention">Cần chú ý</option>
        </select>
      </div>

      {loading ? (
        <div className="empty-state">Đang tải hồ sơ...</div>
      ) : filtered.length === 0 ? (
        <div className="card empty-state" style={{ display: 'grid', gap: 12, justifyItems: 'center' }}>
          <div>Chưa có hồ sơ người cao tuổi nào được liên kết với tài khoản của bạn.</div>
          {(user?.role === 'admin' || user?.role === 'family') && (
            <button className="btn btn-primary" onClick={openCreate}>
              <Plus size={16} /> Thêm người thân đầu tiên
            </button>
          )}
        </div>
      ) : (
        <div className="grid-3">
          {filtered.map((s) => {
            const st = SENIOR_STATUS[s.status] || SENIOR_STATUS.stable;
            return (
              <div key={s._id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="row-between" style={{ alignItems: 'flex-start' }}>
                  <div className="row-gap">
                    <div
                      className="avatar avatar-lg"
                      style={{ background: s.avatarColor || '#0f766e' }}
                    >
                      {initials(s.fullName)}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>{s.fullName}</div>
                      <div className="muted" style={{ fontSize: 12 }}>
                        {s.age} tuổi · {s.gender === 'female' ? 'Nữ' : 'Nam'} · Nhóm máu {s.bloodType === 'unknown' ? '?' : s.bloodType}
                      </div>
                    </div>
                  </div>
                  <span className={`badge ${st.badge}`}>{st.label}</span>
                </div>

                <div style={{ fontSize: 12.5, display: 'grid', gap: 5, color: 'var(--text-muted)' }}>
                  <div className="row-gap">
                    <MapPin size={14} className="muted" /> {s.roomOrAddress || 'Chưa cập nhật phòng'}
                  </div>
                  <div>
                    <strong>Vận động:</strong> {MOBILITY_LABELS[s.mobilityLevel]}
                  </div>
                  <div>
                    <strong>Phụ trách chính:</strong> {s.primaryCaregiverId?.fullName || 'Chưa phân công'}
                  </div>
                  <div className="row-gap">
                    <Phone size={14} className="muted" />
                    {s.emergencyContact?.name || 'Liên hệ'}: {s.emergencyContact?.phone || '—'}
                  </div>
                </div>

                {(s.medicalConditions || []).length > 0 && (
                  <div className="row-gap">
                    {s.medicalConditions.map((c) => (
                      <span key={c} className="badge badge-slate">
                        {c}
                      </span>
                    ))}
                  </div>
                )}

                <div className="row-between" style={{ marginTop: 'auto', paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                  <div className="row-gap">
                    <button className="btn btn-soft btn-sm" onClick={() => setSelected(s)}>
                      Chi tiết
                    </button>
                    <Link to={`/reports?seniorId=${s._id}`} className="btn btn-secondary btn-sm">
                      <BarChart3 size={14} /> Báo cáo
                    </Link>
                  </div>
                  {(user?.role === 'admin' || user?.role === 'family') && (
                    <div className="row-gap">
                      <button className="btn btn-icon btn-secondary btn-sm" onClick={() => openEdit(s)}>
                        <Edit3 size={14} />
                      </button>
                      {user?.role === 'admin' && (
                        <button className="btn btn-icon btn-danger btn-sm" onClick={() => handleDelete(s._id)}>
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selected && (
        <Modal
          title={selected.fullName}
          onClose={() => setSelected(null)}
          large
          footer={
            <>
              <Link to={`/reports?seniorId=${selected._id}`} className="btn btn-primary">
                <BarChart3 size={15} /> Xem báo cáo sức khỏe
              </Link>
              <button className="btn btn-secondary" onClick={() => setSelected(null)}>
                Đóng
              </button>
            </>
          }
        >
          <div className="grid-2" style={{ marginBottom: 18 }}>
            <div>
              <div className="muted" style={{ fontSize: 12 }}>Ngày sinh / Tuổi</div>
              <div style={{ fontWeight: 600 }}>{formatDateVN(selected.birthDate)} ({selected.age} tuổi)</div>
            </div>
            <div>
              <div className="muted" style={{ fontSize: 12 }}>Tình trạng sức khỏe</div>
              <span className={`badge ${SENIOR_STATUS[selected.status]?.badge}`}>
                {SENIOR_STATUS[selected.status]?.label}
              </span>
            </div>
            <div>
              <div className="muted" style={{ fontSize: 12 }}>Điều dưỡng phụ trách chính</div>
              <div style={{ fontWeight: 600 }}>
                {selected.primaryCaregiverId?.fullName || 'Chưa phân công'}
                {selected.primaryCaregiverId?.phone ? ` (${selected.primaryCaregiverId.phone})` : ''}
              </div>
            </div>
            <div>
              <div className="muted" style={{ fontSize: 12 }}>Liên hệ khẩn cấp</div>
              <div style={{ fontWeight: 600 }}>
                {selected.emergencyContact?.name} ({selected.emergencyContact?.relation}) – {selected.emergencyContact?.phone}
              </div>
            </div>
          </div>

          {(selected.allergies || []).length > 0 && (
            <div className="alert alert-error" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertCircle size={16} />
              <span><strong>Dị ứng:</strong> {selected.allergies.join(', ')}</span>
            </div>
          )}

          <h4 style={{ margin: '14px 0 8px', fontSize: 14 }} className="row-gap">
            <Pill size={16} color="#0f766e" /> Danh sách thuốc đang dùng
          </h4>
          {(selected.medications || []).length === 0 ? (
            <p className="muted">Chưa có danh sách thuốc.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Tên thuốc</th>
                    <th>Liều lượng</th>
                    <th>Thời điểm</th>
                    <th>Ghi chú</th>
                  </tr>
                </thead>
                <tbody>
                  {selected.medications.map((m, i) => (
                    <tr key={i}>
                      <td><strong>{m.name}</strong></td>
                      <td>{m.dosage}</td>
                      <td>{m.timeOfDay}</td>
                      <td className="muted">{m.note || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {selected.notes && (
            <div style={{ marginTop: 16 }}>
              <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>Lưu ý sinh hoạt</div>
              <p style={{ margin: '4px 0 0' }}>{selected.notes}</p>
            </div>
          )}
        </Modal>
      )}

      {modalOpen && (
        <Modal
          title={editingId ? 'Cập nhật hồ sơ người cao tuổi' : 'Thêm hồ sơ người cao tuổi'}
          onClose={() => setModalOpen(false)}
          large
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                Hủy
              </button>
              <button className="btn btn-primary" form="senior-form" type="submit">
                Lưu hồ sơ
              </button>
            </>
          }
        >
          <form id="senior-form" onSubmit={handleSave} className="form-grid">
            <div className="form-group">
              <label className="form-label">Họ và tên *</label>
              <input
                className="input"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Ngày sinh *</label>
              <input
                className="input"
                type="date"
                required
                value={form.birthDate}
                onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Giới tính</label>
              <select className="select" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                <option value="male">Nam</option>
                <option value="female">Nữ</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Tình trạng</label>
              <select className="select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="stable">Ổn định</option>
                <option value="monitoring">Cần theo dõi</option>
                <option value="attention">Cần chú ý</option>
              </select>
            </div>
            <div className="form-group full">
              <label className="form-label">Phòng ở / Địa chỉ</label>
              <input
                className="input"
                value={form.roomOrAddress}
                onChange={(e) => setForm({ ...form, roomOrAddress: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Nhóm máu</label>
              <select className="select" value={form.bloodType} onChange={(e) => setForm({ ...form, bloodType: e.target.value })}>
                {['unknown', 'O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((b) => (
                  <option key={b} value={b}>{b === 'unknown' ? 'Chưa rõ' : b}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Khả năng vận động</label>
              <select className="select" value={form.mobilityLevel} onChange={(e) => setForm({ ...form, mobilityLevel: e.target.value })}>
                {Object.entries(MOBILITY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Người chăm sóc chính</label>
              <select
                className="select"
                value={form.primaryCaregiverId}
                onChange={(e) => setForm({ ...form, primaryCaregiverId: e.target.value })}
              >
                <option value="">-- Chọn điều dưỡng --</option>
                {caregivers.map((c) => (
                  <option key={c._id} value={c._id}>{c.fullName}</option>
                ))}
              </select>
            </div>
            {user?.role === 'admin' && (
              <div className="form-group">
                <label className="form-label">Tài khoản gia đình liên kết</label>
                <select
                  className="select"
                  value={form.familyIds[0] || ''}
                  onChange={(e) => setForm({ ...form, familyIds: e.target.value ? [e.target.value] : [] })}
                >
                  <option value="">-- Chọn gia đình --</option>
                  {families.map((f) => (
                    <option key={f._id} value={f._id}>{f.fullName} ({f.email})</option>
                  ))}
                </select>
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Bệnh nền (ngăn cách dấu phẩy)</label>
              <input
                className="input"
                value={form.medicalConditions}
                onChange={(e) => setForm({ ...form, medicalConditions: e.target.value })}
                placeholder="Tăng huyết áp, Tiểu đường..."
              />
            </div>
            <div className="form-group">
              <label className="form-label">Dị ứng (ngăn cách dấu phẩy)</label>
              <input
                className="input"
                value={form.allergies}
                onChange={(e) => setForm({ ...form, allergies: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Người liên hệ khẩn cấp</label>
              <input
                className="input"
                value={form.emergencyContact.name}
                onChange={(e) => setForm({ ...form, emergencyContact: { ...form.emergencyContact, name: e.target.value } })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">SĐT khẩn cấp</label>
              <input
                className="input"
                value={form.emergencyContact.phone}
                onChange={(e) => setForm({ ...form, emergencyContact: { ...form.emergencyContact, phone: e.target.value } })}
              />
            </div>
            <div className="form-group full">
              <div className="row-between">
                <label className="form-label">Danh sách thuốc</label>
                <button type="button" className="btn btn-soft btn-sm" onClick={addMedRow}>
                  <Plus size={13} /> Thêm thuốc
                </button>
              </div>
              {form.medications.map((m, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.8fr 0.9fr auto', gap: 8, marginTop: 6 }}>
                  <input className="input" placeholder="Tên thuốc" value={m.name} onChange={(e) => updateMedRow(i, 'name', e.target.value)} />
                  <input className="input" placeholder="Liều" value={m.dosage} onChange={(e) => updateMedRow(i, 'dosage', e.target.value)} />
                  <input className="input" placeholder="Thời điểm" value={m.timeOfDay} onChange={(e) => updateMedRow(i, 'timeOfDay', e.target.value)} />
                  <button type="button" className="btn btn-danger btn-icon btn-sm" onClick={() => removeMedRow(i)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
            <div className="form-group full">
              <label className="form-label">Lưu ý thói quen / sinh hoạt</label>
              <textarea
                className="textarea"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
