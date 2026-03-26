import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register as registerApi } from '../api/authApi';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'RECEPTIONIST' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const res = await registerApi(form);
      console.log('Register Response:', res.data);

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

      setSuccess('Registration successful! Redirecting...');

      setTimeout(() => {
        if (role === 'ADMIN') navigate('/admin/dashboard');
        else if (role === 'MANAGER') navigate('/manager/dashboard');
        else navigate('/receptionist/dashboard');
      }, 800);

    } catch (err) {
      console.error('Register Error:', err);
      const msg = err.response?.data?.error || err.response?.data?.message || err.message || 'Registration failed';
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
          <p style={styles.hotelDesc}>Join our team and manage the hotel with precision, elegance, and efficiency.</p>
          <div style={styles.roles}>
            {[{r:'ADMIN',d:'Full system access'},{r:'MANAGER',d:'Rooms & operations'},{r:'RECEPTIONIST',d:'Guests & bookings'}].map(({r,d}) => (
              <div key={r} style={styles.roleCard}>
                <span style={styles.roleTitle}>{r}</span>
                <span style={styles.roleDesc}>{d}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div style={styles.right}>
        <div style={styles.card}>
          <div style={styles.cardTop}>
            <h2 style={styles.title}>Create Account</h2>
            <p style={styles.subtitle}>Register to get started</p>
          </div>
          {error && <div style={styles.error}>⚠ {error}</div>}
          {success && <div style={styles.successMsg}>✓ {success}</div>}
          <form onSubmit={handleSubmit}>
            <div style={styles.inputGroup}>
              <span style={styles.inputIcon}>👤</span>
              <input style={styles.input} type="text" placeholder="Full Name"
                value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div style={styles.inputGroup}>
              <span style={styles.inputIcon}>✉</span>
              <input style={styles.input} type="email" placeholder="Email address"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div style={styles.inputGroup}>
              <span style={styles.inputIcon}>🔒</span>
              <input style={styles.input} type="password" placeholder="Password"
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
            </div>
            <div style={styles.inputGroup}>
              <span style={styles.inputIcon}>🏷</span>
              <select style={styles.input} value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                <option value="ADMIN">Admin</option>
                <option value="MANAGER">Manager</option>
                <option value="RECEPTIONIST">Receptionist</option>
              </select>
            </div>
            <button style={styles.btn} type="submit" disabled={loading}>
              {loading ? 'Registering...' : 'Create Account →'}
            </button>
          </form>
          <p style={styles.linkText}>
            Already have an account? <Link to="/login" style={styles.link}>Sign In</Link>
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
  },
  leftContent: { color: '#fff', maxWidth: '420px' },
  hotelIcon: { fontSize: '3.5rem', marginBottom: '16px', display: 'block' },
  hotelName: { fontSize: '2.8rem', fontWeight: '700', color: '#fff', letterSpacing: '1px', marginBottom: '4px' },
  hotelTagline: { fontSize: '1rem', color: '#c5a028', letterSpacing: '3px', textTransform: 'uppercase', marginBottom: '24px' },
  dividerLine: { width: '60px', height: '2px', background: 'linear-gradient(90deg, #c5a028, transparent)', marginBottom: '24px' },
  hotelDesc: { color: '#aaa', lineHeight: '1.7', fontSize: '0.95rem', marginBottom: '28px' },
  roles: { display: 'flex', flexDirection: 'column', gap: '10px' },
  roleCard: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(197,160,40,0.2)', borderRadius: '8px', padding: '10px 16px' },
  roleTitle: { color: '#c5a028', fontWeight: '600', fontSize: '0.85rem', letterSpacing: '1px' },
  roleDesc: { color: '#aaa', fontSize: '0.8rem' },
  right: { width: '480px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8f9fa', padding: '40px' },
  card: { width: '100%', maxWidth: '380px', animation: 'fadeIn 0.5s ease both' },
  cardTop: { marginBottom: '28px' },
  title: { fontSize: '1.8rem', fontWeight: '700', color: '#1a1a2e', marginBottom: '6px' },
  subtitle: { color: '#888', fontSize: '0.95rem' },
  inputGroup: { position: 'relative', marginBottom: '14px' },
  inputIcon: { position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '14px', color: '#999' },
  input: { width: '100%', padding: '13px 14px 13px 40px', border: '1.5px solid #e0e0e0', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box', outline: 'none', background: '#fff', color: '#333' },
  btn: { width: '100%', padding: '14px', background: 'linear-gradient(135deg, #1a1a2e, #16213e)', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '15px', fontWeight: '600', cursor: 'pointer', marginTop: '8px', letterSpacing: '0.5px' },
  error: { background: '#fff5f5', color: '#c0392b', padding: '12px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px', border: '1px solid #fcc' },
  successMsg: { background: '#f0fff4', color: '#27ae60', padding: '12px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '13px', border: '1px solid #b2dfdb' },
  linkText: { textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#888' },
  link: { color: '#c5a028', fontWeight: '600' },
};
