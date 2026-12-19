import { useEffect, useState } from 'react';
import { Plus, UserX } from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import { ROLE_LABELS, initials } from '../utils/constants';

export default function UsersPage() {
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: 'Password@123',
    phone: '',
    role: 'caregiver',
    specialization: '',
    address: '',
  });

  const loadUsers = async () => {
    try {
      const res = await api.get('/users', {
        params: { role: roleFilter || undefined, includeInactive: 'true' },
      });
      setUsers(res.data.data);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  useEffect(() => {
    loadUsers();
  }, [roleFilter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/users', form);
      showToast('Đã tạo tài khoản người dùng');
      setModalOpen(false);
      loadUsers();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleDeactivate = async (id) => {
    if (!window.confirm('Tạm khóa tài khoản này?')) return;
    try {
      await api.delete(`/users/${id}`);
      showToast('Đã tạm khóa tài khoản');
      loadUsers();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Quản lý người dùng</h1>
          <p className="page-desc">Quản lý tài khoản điều dưỡng, gia đình và quản trị viên.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
          <Plus size={16} /> Thêm tài khoản
        </button>
      </div>

      <div className="toolbar">
        <select className="select" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="">Tất cả vai trò</option>
          <option value="admin">Quản lý điều phối</option>
          <option value="caregiver">Người chăm sóc</option>
          <option value="family">Gia đình</option>
        </select>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Họ tên</th>
                <th>Email</th>
                <th>SĐT</th>
                <th>Vai trò</th>
                <th>Chuyên môn / Địa chỉ</th>
                <th>Trạng thái</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>
                    <div className="row-gap">
                      <div className="avatar" style={{ width: 32, height: 32, fontSize: 11, background: u.avatarColor }}>
                        {initials(u.fullName)}
                      </div>
                      <strong>{u.fullName}</strong>
                    </div>
                  </td>
                  <td>{u.email}</td>
                  <td>{u.phone || '—'}</td>
                  <td>
                    <span className={`badge ${u.role === 'admin' ? 'badge-teal' : u.role === 'caregiver' ? 'badge-green' : 'badge-blue'}`}>
                      {ROLE_LABELS[u.role]}
                    </span>
                  </td>
                  <td className="muted">{u.specialization || u.address || '—'}</td>
                  <td>
                    <span className={`badge ${u.isActive ? 'badge-green' : 'badge-red'}`}>
                      {u.isActive ? 'Hoạt động' : 'Tạm khóa'}
                    </span>
                  </td>
                  <td>
                    {u.isActive && u.role !== 'admin' && (
                      <button className="btn btn-danger btn-icon btn-sm" onClick={() => handleDeactivate(u._id)}>
                        <UserX size={14} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <Modal
          title="Thêm tài khoản người dùng"
          onClose={() => setModalOpen(false)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setModalOpen(false)}>Hủy</button>
              <button className="btn btn-primary" form="user-form" type="submit">Tạo tài khoản</button>
            </>
          }
        >
          <form id="user-form" onSubmit={handleCreate} className="form-grid">
            <div className="form-group">
              <label className="form-label">Họ và tên *</label>
              <input className="input" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Vai trò</label>
              <select className="select" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="caregiver">Người chăm sóc</option>
                <option value="family">Gia đình</option>
                <option value="admin">Quản lý điều phối</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Email *</label>
              <input className="input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Mật khẩu *</label>
              <input className="input" type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Số điện thoại</label>
              <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Chuyên môn (nếu điều dưỡng)</label>
              <input className="input" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} />
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
