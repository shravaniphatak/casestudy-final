import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login as loginApi } from '../api/authApi';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await loginApi(form);
      console.log('Login Response:', res.data);

      const token = res.data.token;
      const role = res.data.role;
      const name = res.data.name;
      const email = res.data.email;

      if (!token || !role) {
        setError('Invalid response from server. Please try again.');
        return;
      }

      localStorage.setItem('token', token);
      localStorage.setItem('role', role);
      localStorage.setItem('name', name || '');
      localStorage.setItem('email', email || '');

      login({ token, role, name, email });

      if (role === 'ADMIN') navigate('/admin/dashboard');
      else if (role === 'MANAGER') navigate('/manager/dashboard');
      else navigate('/receptionist/dashboard');

    } catch (err) {
      console.error('Login Error:', err);
      const msg = err.response?.data?.error || err.response?.data?.message || err.message || 'Login failed';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.left}>
        <div style={styles.leftContent}>
          <div style={styles.hotelIcon}>🏨</div>
          <h1 style={styles.hotelName}>Grand Hotel</h1>
          <p style={styles.hotelTagline}>Management System</p>
          <div style={styles.dividerLine} />
          <p style={styles.hotelDesc}>Streamline operations, elevate guest experiences, and manage your property with elegance.</p>
          <div style={styles.features}>
            {['Room & Reservation Management', 'Guest Services & Billing', 'Inventory & Payments'].map(f => (
              <div key={f} style={styles.featureItem}><span style={styles.featureDot}>✦</span>{f}</div>
            ))}
          </div>
        </div>
      </div>
      <div style={styles.right}>
        <div style={styles.card}>
          <div style={styles.cardTop}>
            <h2 style={styles.title}>Welcome Back</h2>
            <p style={styles.subtitle}>Sign in to your account</p>
          </div>
          {error && <div style={styles.error}>⚠ {error}</div>}
          <form onSubmit={handleSubmit}>
            <div style={styles.inputGroup}>
              <span style={styles.inputIcon}>✉</span>
              <input
                style={styles.input}
                type="email"
                placeholder="Email address"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div style={styles.inputGroup}>
              <span style={styles.inputIcon}>🔒</span>
              <input
                style={styles.input}
                type="password"
                placeholder="Password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>
            <button style={styles.btn} type="submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In →'}
            </button>
          </form>
          <p style={styles.linkText}>
            Don't have an account? <Link to="/register" style={styles.link}>Register</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', display: 'flex' },
  left: {
    flex: 1, background: 'linear-gradient(145deg, #0a0a1a 0%, #1a1a2e 50%, #16213e 100%)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 48px',
    position: 'relative', overflow: 'hidden',
  },
  leftContent: { position: 'relative', zIndex: 1, color: '#fff', maxWidth: '420px' },
  hotelIcon: { fontSize: '3.5rem', marginBottom: '16px', display: 'block' },
  hotelName: { fontSize: '2.8rem', fontWeight: '700', color: '#fff', letterSpacing: '1px', marginBottom: '4px' },
  hotelTagline: { fontSize: '1rem', color: '#c5a028', letterSpacing: '3px', textTransform: 'uppercase', marginBottom: '24px' },
  dividerLine: { width: '60px', height: '2px', background: 'linear-gradient(90deg, #c5a028, transparent)', marginBottom: '24px' },
  hotelDesc: { color: '#aaa', lineHeight: '1.7', fontSize: '0.95rem', marginBottom: '32px' },
  features: { display: 'flex', flexDirection: 'column', gap: '12px' },
  featureItem: { display: 'flex', alignItems: 'center', gap: '10px', color: '#ccc', fontSize: '0.9rem' },
  featureDot: { color: '#c5a028', fontSize: '0.7rem' },
  right: { width: '480px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8f9fa', padding: '40px' },
  card: { width: '100%', maxWidth: '380px', animation: 'fadeIn 0.5s ease both' },
  cardTop: { marginBottom: '32px' },
  title: { fontSize: '1.8rem', fontWeight: '700', color: '#1a1a2e', marginBottom: '6px' },
  subtitle: { color: '#888', fontSize: '0.95rem' },
  inputGroup: { position: 'relative', marginBottom: '16px' },
  inputIcon: { position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '14px', color: '#999' },
  input: { width: '100%', padding: '13px 14px 13px 40px', border: '1.5px solid #e0e0e0', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box', outline: 'none', background: '#fff', transition: 'border-color 0.2s', color: '#333' },
  btn: { width: '100%', padding: '14px', background: 'linear-gradient(135deg, #1a1a2e, #16213e)', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '15px', fontWeight: '600', cursor: 'pointer', marginTop: '8px', letterSpacing: '0.5px', transition: 'opacity 0.2s' },
  error: { background: '#fff5f5', color: '#c0392b', padding: '12px 14px', borderRadius: '8px', marginBottom: '20px', fontSize: '13px', border: '1px solid #fcc' },
  linkText: { textAlign: 'center', marginTop: '24px', fontSize: '14px', color: '#888' },
  link: { color: '#c5a028', fontWeight: '600' },
};
