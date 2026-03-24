import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getDashboardLink = () => {
    if (user?.role === 'ADMIN') return '/admin/dashboard';
    if (user?.role === 'MANAGER') return '/manager/dashboard';
    return '/receptionist/dashboard';
  };

  return (
    <nav style={styles.nav}>
      <Link to={getDashboardLink()} style={styles.brand}>🏨 Hotel MS</Link>
      <div style={styles.links}>
        {user?.role === 'ADMIN' && (
          <>
            <Link to="/admin/dashboard" style={styles.link}>Dashboard</Link>
            <Link to="/admin/rooms" style={styles.link}>Rooms</Link>
            <Link to="/admin/guests" style={styles.link}>Guests</Link>
            <Link to="/admin/reservations" style={styles.link}>Reservations</Link>
            <Link to="/admin/payments" style={styles.link}>Payments</Link>
          </>
        )}
        {user?.role === 'MANAGER' && (
          <>
            <Link to="/manager/dashboard" style={styles.link}>Dashboard</Link>
            <Link to="/manager/rooms" style={styles.link}>Rooms</Link>
            <Link to="/manager/reservations" style={styles.link}>Reservations</Link>
          </>
        )}
        {user?.role === 'RECEPTIONIST' && (
          <>
            <Link to="/receptionist/dashboard" style={styles.link}>Dashboard</Link>
            <Link to="/receptionist/guests" style={styles.link}>Guests</Link>
            <Link to="/receptionist/reservations" style={styles.link}>Reservations</Link>
            <Link to="/receptionist/payments" style={styles.link}>Payments</Link>
          </>
        )}
        <span style={styles.user}>👤 {user?.name} <span style={styles.role}>({user?.role})</span></span>
        <button onClick={handleLogout} style={styles.btn}>Logout</button>
      </div>
    </nav>
  );
}

const styles = {
  nav: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 24px', background: '#1a1a2e', color: '#fff', flexWrap: 'wrap', gap: '8px' },
  brand: { color: '#e94560', fontWeight: 'bold', fontSize: '1.2rem', textDecoration: 'none' },
  links: { display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' },
  link: { color: '#eee', textDecoration: 'none', fontSize: '0.9rem' },
  user: { color: '#aaa', fontSize: '0.85rem' },
  role: { color: '#e94560', fontSize: '0.75rem' },
  btn: { background: '#e94560', color: '#fff', border: 'none', padding: '6px 14px', borderRadius: '4px', cursor: 'pointer' },
};
