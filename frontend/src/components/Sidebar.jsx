import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/', icon: '📊', label: 'Dashboard' },
  { to: '/attendance', icon: '⏱️', label: 'Mark Attendance' },
  { to: '/employees', icon: '👥', label: 'Employees' },
  { to: '/reports', icon: '📋', label: 'Reports' },
  { to: '/leaves', icon: '🌴', label: 'Leave Requests' },
];

export default function Sidebar() {
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-logo">
          <div className="brand-icon">✓</div>
          <div className="brand-text">
            <h1>AttendPro</h1>
            <span>Attendance System</span>
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <p className="sidebar-date">{today}</p>
      </div>
    </aside>
  );
}
