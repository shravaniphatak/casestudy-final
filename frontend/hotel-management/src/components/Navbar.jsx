import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => { logout(); navigate('/login'); };

  const getDashboardLink = () => {
    if (user?.role === 'ADMIN') return '/admin/dashboard';
    if (user?.role === 'MANAGER') return '/manager/dashboard';
    return '/receptionist/dashboard';
  };

  const isActive = (path) => location.pathname === path;

  const linkStyle = (path) => ({
    ...styles.link,
    ...(isActive(path) ? styles.activeLink : {}),
  });

  const roleColors = { ADMIN: '#e74c3c', MANAGER: '#c5a028', RECEPTIONIST: '#27ae60' };
  const roleColor = roleColors[user?.role] || '#c5a028';

  return (
    <nav style={styles.nav}>
      <Link to={getDashboardLink()} style={styles.brand}>
        <span style={styles.brandIcon}>🏨</span>
        <div>
          <div style={styles.brandName}>Grand Hotel</div>
          <div style={styles.brandSub}>Management System</div>
        </div>
      </Link>
      <div style={styles.links}>
        {user?.role === 'ADMIN' && (
          <>
            <Link to="/admin/dashboard" style={linkStyle('/admin/dashboard')}>Dashboard</Link>
            <Link to="/admin/rooms" style={linkStyle('/admin/rooms')}>Rooms</Link>
            <Link to="/admin/guests" style={linkStyle('/admin/guests')}>Guests</Link>
            <Link to="/admin/reservations" style={linkStyle('/admin/reservations')}>Reservations</Link>
            <Link to="/admin/payments" style={linkStyle('/admin/payments')}>Payments</Link>
            <Link to="/admin/inventory" style={linkStyle('/admin/inventory')}>Inventory</Link>
          </>
        )}
        {user?.role === 'MANAGER' && (
          <>
            <Link to="/manager/dashboard" style={linkStyle('/manager/dashboard')}>Dashboard</Link>
            <Link to="/manager/rooms" style={linkStyle('/manager/rooms')}>Rooms</Link>
            <Link to="/manager/reservations" style={linkStyle('/manager/reservations')}>Reservations</Link>
            <Link to="/manager/inventory" style={linkStyle('/manager/inventory')}>Inventory</Link>
          </>
        )}
        {user?.role === 'RECEPTIONIST' && (
          <>
            <Link to="/receptionist/dashboard" style={linkStyle('/receptionist/dashboard')}>Dashboard</Link>
            <Link to="/receptionist/guests" style={linkStyle('/receptionist/guests')}>Guests</Link>
            <Link to="/receptionist/reservations" style={linkStyle('/receptionist/reservations')}>Reservations</Link>
            <Link to="/receptionist/payments" style={linkStyle('/receptionist/payments')}>Payments</Link>
          </>
        )}
      </div>
      <div style={styles.userSection}>
        <div style={styles.userInfo}>
          <div style={{ ...styles.avatar, background: roleColor }}>{user?.name?.[0]?.toUpperCase()}</div>
          <div>
            <div style={styles.userName}>{user?.name}</div>
            <div style={{ ...styles.userRole, color: roleColor }}>{user?.role}</div>
          </div>
        </div>
        <button onClick={handleLogout} style={styles.btn}>Sign Out</button>
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '0 28px', background: 'linear-gradient(135deg, #0a0a1a 0%, #1a1a2e 100%)',
    color: '#fff', height: '64px', boxShadow: '0 2px 20px rgba(0,0,0,0.4)',
    position: 'sticky', top: 0, zIndex: 100, gap: '16px',
  },
  brand: { display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none', flexShrink: 0 },
  brandIcon: { fontSize: '1.8rem' },
  brandName: { color: '#fff', fontWeight: '700', fontSize: '1rem', letterSpacing: '0.5px', lineHeight: 1.2 },
  brandSub: { color: '#c5a028', fontSize: '0.65rem', letterSpacing: '2px', textTransform: 'uppercase' },
  links: { display: 'flex', gap: '4px', alignItems: 'center', flexWrap: 'wrap' },
  link: { color: '#bbb', textDecoration: 'none', fontSize: '0.85rem', padding: '6px 12px', borderRadius: '6px', transition: 'all 0.2s', fontWeight: '500' },
  activeLink: { color: '#c5a028', background: 'rgba(197,160,40,0.12)', fontWeight: '600' },
  userSection: { display: 'flex', alignItems: 'center', gap: '16px', flexShrink: 0 },
  userInfo: { display: 'flex', alignItems: 'center', gap: '10px' },
  avatar: { width: '34px', height: '34px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: '700', fontSize: '0.9rem', flexShrink: 0 },
  userName: { color: '#eee', fontSize: '0.82rem', fontWeight: '600', lineHeight: 1.2 },
  userRole: { fontSize: '0.7rem', fontWeight: '600', letterSpacing: '0.5px' },
  btn: { background: 'rgba(255,255,255,0.08)', color: '#ccc', border: '1px solid rgba(255,255,255,0.15)', padding: '7px 16px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.82rem', fontWeight: '500', transition: 'all 0.2s' },
};
