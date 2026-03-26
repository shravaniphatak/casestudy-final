import { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import { getRooms, createRoom, updateRoom, deleteRoom } from '../../api/roomApi';

const emptyForm = { roomNumber: '', roomType: 'SINGLE', price: '', totalRooms: '', availableRooms: '', status: 'AVAILABLE' };

export default function RoomsPage() {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);

  const showMsg = (text, type = 'success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: '' }), 3000);
  };

  const load = () => getRooms().then(r => setRooms(r.data)).catch(() => showMsg('Failed to load rooms', 'error'));

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editId) await updateRoom(editId, { ...form, price: Number(form.price), totalRooms: Number(form.totalRooms), availableRooms: Number(form.availableRooms) });
      else await createRoom({ ...form, price: Number(form.price), totalRooms: Number(form.totalRooms), availableRooms: Number(form.availableRooms) });
      showMsg(editId ? 'Room updated successfully!' : 'Room created successfully!');
      setForm(emptyForm); setEditId(null); setShowForm(false);
      load();
    } catch (err) {
      showMsg(err.response?.data?.error || 'Operation failed', 'error');
    } finally { setLoading(false); }
  };

  const handleEdit = (room) => {
    setForm({ roomNumber: room.roomNumber, roomType: room.roomType, price: room.price, totalRooms: room.totalRooms, availableRooms: room.availableRooms, status: room.status });
    setEditId(room.id); setShowForm(true);
    window.scrollTo(0, 200);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this room?')) return;
    try {
      await deleteRoom(id);
      showMsg('Room deleted');
      load();
    } catch (err) {
      showMsg(err.response?.data?.error || 'Delete failed', 'error');
    }
  };

  return (
    <div style={styles.page}>
      <Navbar />
      <div style={styles.content}>
        <div style={styles.header}>
          <h2 style={styles.heading}>Rooms Management</h2>
          <button style={styles.addBtn} onClick={() => { setShowForm(!showForm); setEditId(null); setForm(emptyForm); }}>
            {showForm ? '✕ Cancel' : '+ Add Room'}
          </button>
        </div>

        {msg.text && <div style={{ ...styles.alert, background: msg.type === 'error' ? '#fee' : '#e8f5e9', color: msg.type === 'error' ? '#c00' : '#2e7d32' }}>{msg.text}</div>}

        {showForm && (
          <div style={styles.formCard}>
            <h3 style={styles.formTitle}>{editId ? 'Edit Room' : 'Add New Room'}</h3>
            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.field}>
                <label style={styles.label}>Room Number *</label>
                <input style={styles.input} placeholder="e.g. 101" value={form.roomNumber} onChange={e => setForm({ ...form, roomNumber: e.target.value })} required />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Room Type *</label>
                <select style={styles.input} value={form.roomType} onChange={e => setForm({ ...form, roomType: e.target.value })}>
                  {['SINGLE', 'DOUBLE', 'SUITE', 'DELUXE'].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Price (₹) *</label>
                <input style={styles.input} type="number" min="0" placeholder="e.g. 2500" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Total Rooms *</label>
                <input style={styles.input} type="number" min="1" placeholder="e.g. 5" value={form.totalRooms} onChange={e => setForm({ ...form, totalRooms: e.target.value })} required />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Available Rooms *</label>
                <input style={styles.input} type="number" min="0" placeholder="e.g. 5" value={form.availableRooms} onChange={e => setForm({ ...form, availableRooms: e.target.value })} required />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Status</label>
                <select style={styles.input} value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                  {['AVAILABLE', 'BOOKED', 'MAINTENANCE'].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div style={styles.formActions}>
                <button style={styles.submitBtn} type="submit" disabled={loading}>{loading ? 'Saving...' : editId ? 'Update Room' : 'Create Room'}</button>
                <button style={styles.cancelBtn} type="button" onClick={() => { setShowForm(false); setEditId(null); setForm(emptyForm); }}>Cancel</button>
              </div>
            </form>
          </div>
        )}

        <div style={styles.tableCard}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.thead}>
                {['Room No', 'Type', 'Price', 'Total', 'Available', 'Status', 'Actions'].map(h => <th key={h} style={styles.th}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {rooms.length === 0 ? (
                <tr><td colSpan={7} style={styles.empty}>No rooms found. Add your first room.</td></tr>
              ) : rooms.map(r => (
                <tr key={r.id} style={styles.tr}>
                  <td style={styles.td}><strong>{r.roomNumber}</strong></td>
                  <td style={styles.td}>{r.roomType}</td>
                  <td style={styles.td}>₹{r.price}</td>
                  <td style={styles.td}>{r.totalRooms}</td>
                  <td style={styles.td}>{r.availableRooms}</td>
                  <td style={styles.td}>
                    <span style={{ ...styles.badge, background: r.status === 'AVAILABLE' ? '#4CAF50' : r.status === 'MAINTENANCE' ? '#FF9800' : '#f44336' }}>
                      {r.status}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <button style={styles.editBtn} onClick={() => handleEdit(r)}>✏️ Edit</button>
                    <button style={styles.delBtn} onClick={() => handleDelete(r.id)}>🗑️ Delete</button>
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
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
  heading: { color: '#1a1a2e', margin: 0, fontSize: '1.5rem', fontWeight: '700' },
  addBtn: { background: 'linear-gradient(135deg, #1a1a2e, #16213e)', color: '#fff', border: 'none', padding: '10px 22px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' },
  alert: { padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontWeight: '500', fontSize: '14px' },
  formCard: { background: '#fff', borderRadius: '14px', padding: '28px', marginBottom: '24px', boxShadow: '0 2px 16px rgba(0,0,0,0.08)', border: '1px solid #f0f0f0' },
  formTitle: { margin: '0 0 20px', color: '#1a1a2e', fontSize: '1.1rem', fontWeight: '700' },
  form: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '12px', fontWeight: '700', color: '#666', textTransform: 'uppercase', letterSpacing: '0.5px' },
  input: { padding: '10px 14px', border: '1.5px solid #e8e8e8', borderRadius: '8px', fontSize: '14px', outline: 'none', background: '#fafafa', color: '#333', transition: 'border-color 0.2s' },
  formActions: { gridColumn: 'span 3', display: 'flex', gap: '12px', marginTop: '8px' },
  submitBtn: { background: 'linear-gradient(135deg, #1a1a2e, #16213e)', color: '#fff', border: 'none', padding: '11px 28px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' },
  cancelBtn: { background: '#f5f5f5', color: '#555', border: '1.5px solid #e0e0e0', padding: '11px 24px', borderRadius: '8px', cursor: 'pointer', fontWeight: '500' },
  tableCard: { background: '#fff', borderRadius: '14px', overflow: 'hidden', boxShadow: '0 2px 16px rgba(0,0,0,0.08)', border: '1px solid #f0f0f0' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: 'linear-gradient(135deg, #0a0a1a, #1a1a2e)' },
  th: { padding: '14px 18px', textAlign: 'left', color: '#c5a028', fontWeight: '600', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' },
  tr: { borderBottom: '1px solid #f5f5f5', transition: 'background 0.15s' },
  td: { padding: '14px 18px', fontSize: '14px', color: '#333' },
  badge: { color: '#fff', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' },
  editBtn: { background: '#e3f2fd', color: '#1565c0', border: 'none', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', marginRight: '6px', fontSize: '12px', fontWeight: '600' },
  delBtn: { background: '#ffebee', color: '#c62828', border: 'none', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' },
  empty: { padding: '48px', textAlign: 'center', color: '#bbb', fontSize: '15px' },
};
