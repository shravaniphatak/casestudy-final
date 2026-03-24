import { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import { getReservations, cancelReservation } from '../../api/reservationApi';

export default function AdminReservations() {
  const [reservations, setReservations] = useState([]);
  const [msg, setMsg] = useState({ text: '', type: '' });

  const showMsg = (text, type = 'success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: '' }), 3000);
  };

  const load = () => getReservations().then(r => setReservations(r.data)).catch(() => showMsg('Failed to load', 'error'));

  useEffect(() => { load(); }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this reservation?')) return;
    try { await cancelReservation(id); showMsg('Reservation cancelled'); load(); }
    catch (err) { showMsg(err.response?.data?.error || 'Failed', 'error'); }
  };

  const confirmed = reservations.filter(r => r.reservationStatus === 'CONFIRMED').length;
  const cancelled = reservations.filter(r => r.reservationStatus === 'CANCELLED').length;

  return (
    <div style={styles.page}>
      <Navbar />
      <div style={styles.content}>
        <h2 style={styles.heading}>All Reservations</h2>
        <div style={styles.stats}>
          <span>Total: <strong>{reservations.length}</strong></span>
          <span style={styles.divider}>|</span>
          <span style={{ color: '#4CAF50' }}>Confirmed: <strong>{confirmed}</strong></span>
          <span style={styles.divider}>|</span>
          <span style={{ color: '#f44336' }}>Cancelled: <strong>{cancelled}</strong></span>
        </div>
        {msg.text && <div style={{ ...styles.alert, background: msg.type === 'error' ? '#fee' : '#e8f5e9', color: msg.type === 'error' ? '#c00' : '#2e7d32' }}>{msg.text}</div>}
        <div style={styles.tableCard}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.thead}>
                {['ID', 'Guest', 'Room', 'Check-In', 'Check-Out', 'Price', 'Status', 'Actions'].map(h => <th key={h} style={styles.th}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {reservations.length === 0 ? (
                <tr><td colSpan={8} style={styles.empty}>No reservations found.</td></tr>
              ) : reservations.map(r => (
                <tr key={r.id} style={styles.tr}>
                  <td style={styles.td}><span style={styles.idBadge}>{r.id?.substring(0, 10)}...</span></td>
                  <td style={styles.td}><strong>{r.guestName}</strong><br /><span style={styles.sub}>{r.guestEmail}</span></td>
                  <td style={styles.td}>{r.roomNumber}</td>
                  <td style={styles.td}>{r.checkInDate}</td>
                  <td style={styles.td}>{r.checkOutDate}</td>
                  <td style={styles.td}>₹{r.roomPrice}</td>
                  <td style={styles.td}>
                    <span style={{ ...styles.badge, background: r.reservationStatus === 'CONFIRMED' ? '#4CAF50' : '#f44336' }}>
                      {r.reservationStatus}
                    </span>
                  </td>
                  <td style={styles.td}>
                    {r.reservationStatus === 'CONFIRMED' && (
                      <button style={styles.cancelBtn} onClick={() => handleCancel(r.id)}>Cancel</button>
                    )}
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
  content: { padding: '32px', maxWidth: '1300px', margin: '0 auto' },
  heading: { color: '#1a1a2e', marginBottom: '12px' },
  stats: { background: '#fff', padding: '14px 20px', borderRadius: '10px', marginBottom: '20px', display: 'flex', gap: '16px', alignItems: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  divider: { color: '#ddd' },
  alert: { padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontWeight: '500' },
  tableCard: { background: '#fff', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: '#1a1a2e' },
  th: { padding: '14px 16px', textAlign: 'left', color: '#fff', fontWeight: '600', fontSize: '13px' },
  tr: { borderBottom: '1px solid #f0f0f0' },
  td: { padding: '14px 16px', fontSize: '14px', color: '#333' },
  idBadge: { background: '#f0f0f0', padding: '2px 8px', borderRadius: '4px', fontSize: '12px', fontFamily: 'monospace' },
  sub: { fontSize: '12px', color: '#999' },
  badge: { color: '#fff', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' },
  cancelBtn: { background: '#f44336', color: '#fff', border: 'none', padding: '6px 14px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' },
  empty: { padding: '40px', textAlign: 'center', color: '#999', fontSize: '15px' },
};
