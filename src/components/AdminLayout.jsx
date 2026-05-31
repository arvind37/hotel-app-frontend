import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import './AdminLayout.css';

export default function AdminLayout() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin/login');
  };

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="sidebar-brand">
          <span>🏨</span>
          <div>
            <div className="sidebar-title">Trinity Suites</div>
            <div className="sidebar-role">Admin Panel</div>
          </div>
        </div>
        <nav className="sidebar-nav">
          <NavLink to="/admin" end className={({isActive}) => isActive ? 'active' : ''}>
            <span>📊</span> Dashboard
          </NavLink>
          <NavLink to="/admin/bookings" className={({isActive}) => isActive ? 'active' : ''}>
            <span>📋</span> Bookings
          </NavLink>
          <NavLink to="/admin/rooms" className={({isActive}) => isActive ? 'active' : ''}>
            <span>🛏</span> Rooms
          </NavLink>
          <NavLink to="/admin/promos" className={({isActive}) => isActive ? 'active' : ''}>
            <span>🏷</span> Promo Codes
          </NavLink>
          <NavLink to="/" className="">
            <span>🌐</span> View Site
          </NavLink>
        </nav>
        <button className="sidebar-logout" onClick={logout}>
          <span>⎋</span> Logout
        </button>
      </aside>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
