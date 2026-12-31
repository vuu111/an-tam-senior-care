import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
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
  Calendar,
  ExternalLink,
  Images,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import { ScrollToTopButton } from './PageTransition';
import { ROLE_LABELS, initials, formatDateVN, todayISO } from '../utils/constants';

const ROUTE_TITLES = {
  '/dashboard': 'Tổng quan chăm sóc',
  '/seniors': 'Hồ sơ người cao tuổi',
  '/shifts': 'Ca hỗ trợ sinh hoạt',
  '/requests': 'Yêu cầu gia đình',
  '/logs': 'Nhật ký chăm sóc',
  '/reports': 'Báo cáo sức khỏe',
  '/users': 'Quản lý người dùng',
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navGroups = [
    {
      label: 'Điều phối',
      items: [
        { to: '/dashboard', label: 'Tổng quan', icon: LayoutDashboard, roles: ['admin', 'caregiver', 'family'] },
        { to: '/seniors', label: 'Hồ sơ người cao tuổi', icon: Users, roles: ['admin', 'caregiver', 'family'] },
      ],
    },
    {
      label: 'Chăm sóc hàng ngày',
      items: [
        { to: '/shifts', label: 'Ca hỗ trợ sinh hoạt', icon: CalendarClock, roles: ['admin', 'caregiver', 'family'] },
        { to: '/requests', label: 'Yêu cầu gia đình', icon: MessageSquareHeart, roles: ['admin', 'caregiver', 'family'] },
        { to: '/logs', label: 'Nhật ký chăm sóc', icon: NotebookPen, roles: ['admin', 'caregiver', 'family'] },
      ],
    },
    {
      label: 'Báo cáo & Hệ thống',
      items: [
        { to: '/reports', label: 'Báo cáo sức khỏe', icon: BarChart3, roles: ['admin', 'caregiver', 'family'] },
        { to: '/users', label: 'Quản lý người dùng', icon: UserCog, roles: ['admin'] },
      ],
    },
  ];

  const handleLogout = () => {
    logout();
    navigate('/welcome');
  };

  const pageLabel = ROUTE_TITLES[location.pathname] || 'Bảng điều khiển';

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-icon">
            <HeartPulse size={20} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="brand-title">An Tâm</div>
            <div className="brand-sub">Senior Care Suite</div>
          </div>
          <button
            type="button"
            className="sidebar-link-btn mobile-menu-btn"
            style={{ padding: 6 }}
            onClick={() => setSidebarOpen(false)}
            aria-label="Đóng menu"
          >
            <X size={16} />
          </button>
        </div>

        <nav className="nav-list">
          {navGroups.map((group) => {
            const visibleItems = group.items.filter((i) => i.roles.includes(user?.role));
            if (!visibleItems.length) return null;
            return (
              <div key={group.label}>
                <div className="nav-section-label">{group.label}</div>
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                      onClick={() => setSidebarOpen(false)}
                    >
                      <Icon size={17} />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="user-chip">
            <div className="avatar" style={{ background: user?.avatarColor || '#1f8c82' }}>
              {initials(user?.fullName)}
            </div>
            <div className="user-meta">
              <div className="user-name">{user?.fullName}</div>
              <div className="user-role">{ROLE_LABELS[user?.role] || user?.role}</div>
            </div>
          </div>
          <NavLink to="/gallery" className="sidebar-link-btn">
            <Images size={14} /> Thư viện ảnh (18)
          </NavLink>
          <NavLink to="/welcome" className="sidebar-link-btn accent">
            <ExternalLink size={14} /> Trang giới thiệu & Tải APK
          </NavLink>
          <button type="button" className="sidebar-link-btn" onClick={handleLogout}>
            <LogOut size={14} /> Đăng xuất
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="row-gap" style={{ gap: 12 }}>
            <button
              type="button"
              className="btn btn-icon btn-secondary mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Mở menu"
            >
              <Menu size={18} />
            </button>
            <span className="topbar-title">{pageLabel}</span>
            <span className="topbar-date">
              <Calendar size={13} />
              {formatDateVN(todayISO())}
            </span>
          </div>
          <div className="row-gap">
            <ThemeToggle />
            <span className="badge badge-teal">{ROLE_LABELS[user?.role]}</span>
          </div>
        </header>

        <main className="page-content page-enter" key={location.pathname}>
          <Outlet />
        </main>
      </div>
      <ScrollToTopButton />
    </div>
  );
}
