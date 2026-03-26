import { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import { getGuests, createGuest, updateGuest, deleteGuest } from '../../api/guestApi';

const emptyForm = { name: '', email: '', phone: '', address: '' };

export default function GuestsPage() {
  const [guests, setGuests] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);

  const showMsg = (text, type = 'success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: '' }), 3000);
  };

  const load = () => getGuests().then(r => setGuests(r.data)).catch(() => showMsg('Failed to load guests', 'error'));

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editId) await updateGuest(editId, form);
      else await createGuest(form);
      showMsg(editId ? 'Guest updated successfully!' : 'Guest registered successfully!');
      setForm(emptyForm); setEditId(null); setShowForm(false);
      load();
    } catch (err) {
      showMsg(err.response?.data?.error || 'Operation failed', 'error');
    } finally { setLoading(false); }
  };

  const handleEdit = (g) => {
    setForm({ name: g.name, email: g.email, phone: g.phone, address: g.address || '' });
    setEditId(g.id); setShowForm(true);
    window.scrollTo(0, 200);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this guest?')) return;
    try {
      await deleteGuest(id);
      showMsg('Guest deleted');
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
          <h2 style={styles.heading}>Guest Management</h2>
          <button style={styles.addBtn} onClick={() => { setShowForm(!showForm); setEditId(null); setForm(emptyForm); }}>
            {showForm ? '✕ Cancel' : '+ Register Guest'}
          </button>
        </div>

        {msg.text && <div style={{ ...styles.alert, background: msg.type === 'error' ? '#fee' : '#e8f5e9', color: msg.type === 'error' ? '#c00' : '#2e7d32' }}>{msg.text}</div>}

        {showForm && (
          <div style={styles.formCard}>
            <h3 style={styles.formTitle}>{editId ? 'Edit Guest' : 'Register New Guest'}</h3>
            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.field}>
                <label style={styles.label}>Full Name *</label>
                <input style={styles.input} placeholder="John Doe" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Email *</label>
                <input style={styles.input} type="email" placeholder="john@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Phone *</label>
                <input style={styles.input} placeholder="9876543210" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Address</label>
                <input style={styles.input} placeholder="123 Main St, City" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
              </div>
              <div style={styles.formActions}>
                <button style={styles.submitBtn} type="submit" disabled={loading}>{loading ? 'Saving...' : editId ? 'Update Guest' : 'Register Guest'}</button>
                <button style={styles.cancelBtn} type="button" onClick={() => { setShowForm(false); setEditId(null); setForm(emptyForm); }}>Cancel</button>
              </div>
            </form>
          </div>
        )}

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
                    <button style={styles.editBtn} onClick={() => handleEdit(g)}>✏️ Edit</button>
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
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
  heading: { color: '#1a1a2e', margin: 0, fontSize: '1.5rem', fontWeight: '700' },
  addBtn: { background: 'linear-gradient(135deg, #1a1a2e, #16213e)', color: '#fff', border: 'none', padding: '10px 22px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' },
  alert: { padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontWeight: '500', fontSize: '14px' },
  formCard: { background: '#fff', borderRadius: '14px', padding: '28px', marginBottom: '24px', boxShadow: '0 2px 16px rgba(0,0,0,0.08)', border: '1px solid #f0f0f0' },
  formTitle: { margin: '0 0 20px', color: '#1a1a2e', fontSize: '1.1rem', fontWeight: '700' },
  form: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '12px', fontWeight: '700', color: '#666', textTransform: 'uppercase', letterSpacing: '0.5px' },
  input: { padding: '10px 14px', border: '1.5px solid #e8e8e8', borderRadius: '8px', fontSize: '14px', outline: 'none', background: '#fafafa', color: '#333' },
  formActions: { gridColumn: 'span 2', display: 'flex', gap: '12px', marginTop: '8px' },
  submitBtn: { background: 'linear-gradient(135deg, #1a1a2e, #16213e)', color: '#fff', border: 'none', padding: '11px 28px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' },
  cancelBtn: { background: '#f5f5f5', color: '#555', border: '1.5px solid #e0e0e0', padding: '11px 24px', borderRadius: '8px', cursor: 'pointer', fontWeight: '500' },
  tableCard: { background: '#fff', borderRadius: '14px', overflow: 'hidden', boxShadow: '0 2px 16px rgba(0,0,0,0.08)', border: '1px solid #f0f0f0' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: 'linear-gradient(135deg, #0a0a1a, #1a1a2e)' },
  th: { padding: '14px 18px', textAlign: 'left', color: '#c5a028', fontWeight: '600', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' },
  tr: { borderBottom: '1px solid #f5f5f5' },
  td: { padding: '14px 18px', fontSize: '14px', color: '#333' },
  editBtn: { background: '#e3f2fd', color: '#1565c0', border: 'none', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', marginRight: '6px', fontSize: '12px', fontWeight: '600' },
  delBtn: { background: '#ffebee', color: '#c62828', border: 'none', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' },
  empty: { padding: '48px', textAlign: 'center', color: '#bbb', fontSize: '15px' },
};
