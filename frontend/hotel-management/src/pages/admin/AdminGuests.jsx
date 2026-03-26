import { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import { getGuests, deleteGuest } from '../../api/guestApi';

export default function AdminGuests() {
  const [guests, setGuests] = useState([]);
  const [msg, setMsg] = useState({ text: '', type: '' });

  const showMsg = (text, type = 'success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: '' }), 3000);
  };

  const load = () => getGuests().then(r => setGuests(r.data)).catch(() => showMsg('Failed to load guests', 'error'));

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this guest?')) return;
    try { await deleteGuest(id); showMsg('Guest deleted'); load(); }
    catch (err) { showMsg(err.response?.data?.error || 'Delete failed', 'error'); }
  };

  return (
    <div style={styles.page}>
      <Navbar />
      <div style={styles.content}>
        <h2 style={styles.heading}>All Guests ({guests.length})</h2>
        {msg.text && <div style={{ ...styles.alert, background: msg.type === 'error' ? '#fee' : '#e8f5e9', color: msg.type === 'error' ? '#c00' : '#2e7d32' }}>{msg.text}</div>}
        <div style={styles.tableCard}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.thead}>
                {['ID', 'Name', 'Email', 'Phone', 'Address', 'Actions'].map(h => <th key={h} style={styles.th}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {guests.length === 0 ? (
                <tr><td colSpan={6} style={styles.empty}>No guests registered yet.</td></tr>
              ) : guests.map(g => (
                <tr key={g.id} style={styles.tr}>
                  <td style={styles.td}>{g.id}</td>
                  <td style={styles.td}><strong>{g.name}</strong></td>
                  <td style={styles.td}>{g.email}</td>
                  <td style={styles.td}>{g.phone}</td>
                  <td style={styles.td}>{g.address || '-'}</td>
                  <td style={styles.td}>
                    <button style={styles.delBtn} onClick={() => handleDelete(g.id)}>🗑️ Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', background: '#f0f2f5' },
  content: { padding: '32px', maxWidth: '1200px', margin: '0 auto' },
  heading: { color: '#1a1a2e', marginBottom: '24px', fontSize: '1.5rem', fontWeight: '700' },
  alert: { padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontWeight: '500', fontSize: '14px' },
  tableCard: { background: '#fff', borderRadius: '14px', overflow: 'hidden', boxShadow: '0 2px 16px rgba(0,0,0,0.08)', border: '1px solid #f0f0f0' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: 'linear-gradient(135deg, #0a0a1a, #1a1a2e)' },
  th: { padding: '14px 18px', textAlign: 'left', color: '#c5a028', fontWeight: '600', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' },
  tr: { borderBottom: '1px solid #f5f5f5' },
  td: { padding: '14px 18px', fontSize: '14px', color: '#333' },
  delBtn: { background: '#ffebee', color: '#c62828', border: 'none', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' },
  empty: { padding: '48px', textAlign: 'center', color: '#bbb', fontSize: '15px' },
};
