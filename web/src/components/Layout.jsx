import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  CalendarClock,
  MessageSquareHeart,
  NotebookPen,
  BarChart3,
  UserCog,
  LogOut,
  HeartPulse,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import { ROLE_LABELS, initials, formatDateVN, todayISO } from '../utils/constants';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { to: '/dashboard', label: 'Tổng quan', icon: LayoutDashboard, roles: ['admin', 'caregiver', 'family'] },
    { to: '/seniors', label: 'Hồ sơ người cao tuổi', icon: Users, roles: ['admin', 'caregiver', 'family'] },
    { to: '/shifts', label: 'Ca hỗ trợ sinh hoạt', icon: CalendarClock, roles: ['admin', 'caregiver', 'family'] },
    { to: '/requests', label: 'Yêu cầu gia đình', icon: MessageSquareHeart, roles: ['admin', 'caregiver', 'family'] },
    { to: '/logs', label: 'Nhật ký chăm sóc', icon: NotebookPen, roles: ['admin', 'caregiver', 'family'] },
    { to: '/reports', label: 'Báo cáo sức khỏe', icon: BarChart3, roles: ['admin', 'caregiver', 'family'] },
    { to: '/users', label: 'Quản lý người dùng', icon: UserCog, roles: ['admin'] },
  ].filter((item) => item.roles.includes(user?.role));

  const handleLogout = () => {
    logout();
    navigate('/welcome');
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-icon">
            <HeartPulse size={20} />
          </div>
          <div style={{ flex: 1 }}>
            <div className="brand-title">An Tâm Senior Care</div>
            <div className="brand-sub">Chăm sóc người cao tuổi</div>
          </div>
          <button
            className="btn btn-icon mobile-menu-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Đóng menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="nav-list">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="user-chip">
            <div className="avatar" style={{ background: user?.avatarColor || '#0F766E' }}>
              {initials(user?.fullName)}
            </div>
            <div className="user-meta">
              <div className="user-name">{user?.fullName}</div>
              <div className="user-role">{ROLE_LABELS[user?.role] || user?.role}</div>
            </div>
          </div>
          <NavLink to="/welcome" className="btn btn-soft btn-sm" style={{ justifyContent: 'center' }}>
            Trang giới thiệu & Tải APK
          </NavLink>
          <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
            <LogOut size={15} />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="row-gap">
            <button
              className="btn btn-icon btn-secondary mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Mở menu"
            >
              <Menu size={18} />
            </button>
            <span className="muted" style={{ fontSize: 13 }}>
              Hôm nay: <strong style={{ color: 'var(--text)' }}>{formatDateVN(todayISO())}</strong>
            </span>
          </div>
          <div className="row-gap">
            <ThemeToggle />
            <span className="badge badge-teal">{ROLE_LABELS[user?.role]}</span>
          </div>
        </header>

        <main className="page-content page-enter">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
