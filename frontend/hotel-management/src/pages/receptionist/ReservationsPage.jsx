import { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import { getReservations, createReservation, cancelReservation } from '../../api/reservationApi';
import { getGuests } from '../../api/guestApi';
import { getAvailableRooms } from '../../api/roomApi';

const emptyForm = { guestId: '', roomId: '', checkInDate: '', checkOutDate: '' };

export default function ReservationsPage() {
  const [reservations, setReservations] = useState([]);
  const [guests, setGuests] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);

  const showMsg = (text, type = 'success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: '' }), 4000);
  };

  const load = () => {
    getReservations().then(r => setReservations(r.data)).catch(() => showMsg('Failed to load reservations', 'error'));
    getGuests().then(r => setGuests(r.data)).catch(() => {});
    getAvailableRooms().then(r => setRooms(r.data)).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.guestId || !form.roomId) { showMsg('Please select a guest and room', 'error'); return; }
    if (form.checkInDate >= form.checkOutDate) { showMsg('Check-out must be after check-in', 'error'); return; }
    setLoading(true);
    try {
      const res = await createReservation({ ...form, guestId: Number(form.guestId), roomId: Number(form.roomId) });
      showMsg(`Reservation created! ID: ${res.data.id}`);
      setForm(emptyForm); setShowForm(false);
      load();
    } catch (err) {
      showMsg(err.response?.data?.error || 'Failed to create reservation', 'error');
    } finally { setLoading(false); }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this reservation? Room availability will be restored.')) return;
    try {
      await cancelReservation(id);
      showMsg('Reservation cancelled successfully');
      load();
    } catch (err) {
      showMsg(err.response?.data?.error || 'Failed to cancel', 'error');
    }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div style={styles.page}>
      <Navbar />
      <div style={styles.content}>
        <div style={styles.header}>
          <h2 style={styles.heading}>Reservations</h2>
          <button style={styles.addBtn} onClick={() => { setShowForm(!showForm); setForm(emptyForm); }}>
            {showForm ? '✕ Cancel' : '+ New Reservation'}
          </button>
        </div>

        {msg.text && <div style={{ ...styles.alert, background: msg.type === 'error' ? '#fee' : '#e8f5e9', color: msg.type === 'error' ? '#c00' : '#2e7d32' }}>{msg.text}</div>}

        {showForm && (
          <div style={styles.formCard}>
            <h3 style={styles.formTitle}>Create New Reservation</h3>
            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.field}>
                <label style={styles.label}>Select Guest *</label>
                <select style={styles.input} value={form.guestId} onChange={e => setForm({ ...form, guestId: e.target.value })} required>
                  <option value="">-- Select Guest --</option>
                  {guests.map(g => <option key={g.id} value={g.id}>{g.name} | {g.email} | {g.phone}</option>)}
                </select>
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Select Room *</label>
                <select style={styles.input} value={form.roomId} onChange={e => setForm({ ...form, roomId: e.target.value })} required>
                  <option value="">-- Select Available Room --</option>
                  {rooms.map(r => <option key={r.id} value={r.id}>Room {r.roomNumber} | {r.roomType} | ₹{r.price}/night | {r.availableRooms} available</option>)}
                </select>
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Check-In Date *</label>
                <input style={styles.input} type="date" min={today} value={form.checkInDate} onChange={e => setForm({ ...form, checkInDate: e.target.value })} required />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Check-Out Date *</label>
                <input style={styles.input} type="date" min={form.checkInDate || today} value={form.checkOutDate} onChange={e => setForm({ ...form, checkOutDate: e.target.value })} required />
              </div>
              <div style={styles.formActions}>
                <button style={styles.submitBtn} type="submit" disabled={loading}>{loading ? 'Creating...' : 'Create Reservation'}</button>
                <button style={styles.cancelFormBtn} type="button" onClick={() => { setShowForm(false); setForm(emptyForm); }}>Cancel</button>
              </div>
            </form>
          </div>
        )}

        <div style={styles.tableCard}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.thead}>
                {['Reservation ID', 'Guest', 'Room', 'Check-In', 'Check-Out', 'Price/Night', 'Status', 'Actions'].map(h => <th key={h} style={styles.th}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {reservations.length === 0 ? (
                <tr><td colSpan={8} style={styles.empty}>No reservations found.</td></tr>
              ) : reservations.map(r => (
                <tr key={r.id} style={styles.tr}>
                  <td style={styles.td}><span style={styles.idBadge}>{r.id?.substring(0, 12)}...</span></td>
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
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
  heading: { color: '#1a1a2e', margin: 0 },
  addBtn: { background: '#e94560', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  alert: { padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontWeight: '500' },
  formCard: { background: '#fff', borderRadius: '12px', padding: '24px', marginBottom: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' },
  formTitle: { margin: '0 0 20px', color: '#1a1a2e' },
  form: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '13px', fontWeight: '600', color: '#555' },
  input: { padding: '10px 12px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '14px', outline: 'none' },
  formActions: { gridColumn: 'span 2', display: 'flex', gap: '12px', marginTop: '8px' },
  submitBtn: { background: '#1a1a2e', color: '#fff', border: 'none', padding: '10px 24px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
  cancelFormBtn: { background: '#eee', color: '#333', border: 'none', padding: '10px 24px', borderRadius: '6px', cursor: 'pointer' },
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
