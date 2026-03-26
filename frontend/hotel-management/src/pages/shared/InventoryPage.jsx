import { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import { getInventory, createInventoryItem, updateInventoryItem, deleteInventoryItem } from '../../api/inventoryApi';

const CATEGORIES = ['Linens', 'Toiletries', 'Furniture', 'Electronics', 'Cleaning', 'Food & Beverage', 'Maintenance', 'Other'];
const UNITS = ['pcs', 'kg', 'liters', 'boxes', 'sets', 'rolls', 'bottles'];
const emptyForm = { itemName: '', category: 'Linens', quantity: '', unit: 'pcs', minStock: '' };

export default function InventoryPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState('ALL');

  const showMsg = (text, type = 'success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: '' }), 3000);
  };

  const load = () => getInventory().then(r => setItems(r.data)).catch(() => showMsg('Failed to load inventory', 'error'));

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const payload = { ...form, quantity: Number(form.quantity), minStock: Number(form.minStock) };
    try {
      if (editId) await updateInventoryItem(editId, payload);
      else await createInventoryItem(payload);
      showMsg(editId ? 'Item updated!' : 'Item added!');
      setForm(emptyForm); setEditId(null); setShowForm(false);
      load();
    } catch (err) {
      showMsg(err.response?.data?.error || 'Operation failed', 'error');
    } finally { setLoading(false); }
  };

  const handleEdit = (item) => {
    setForm({ itemName: item.itemName, category: item.category, quantity: item.quantity, unit: item.unit, minStock: item.minStock });
    setEditId(item.id); setShowForm(true);
    window.scrollTo(0, 200);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this inventory item?')) return;
    try { await deleteInventoryItem(id); showMsg('Item deleted'); load(); }
    catch (err) { showMsg(err.response?.data?.error || 'Delete failed', 'error'); }
  };

  const filtered = filterStatus === 'ALL' ? items : items.filter(i => i.status === filterStatus);

  const counts = {
    total: items.length,
    ok: items.filter(i => i.status === 'OK').length,
    low: items.filter(i => i.status === 'LOW').length,
    out: items.filter(i => i.status === 'OUT').length,
  };

  const statusColor = (s) => s === 'OK' ? '#4CAF50' : s === 'LOW' ? '#FF9800' : '#f44336';

  return (
    <div style={styles.page}>
      <Navbar />
      <div style={styles.content}>

        <div style={styles.header}>
          <h2 style={styles.heading}>Inventory Management</h2>
          <button style={styles.addBtn} onClick={() => { setShowForm(!showForm); setEditId(null); setForm(emptyForm); }}>
            {showForm ? '✕ Cancel' : '+ Add Item'}
          </button>
        </div>

        <div style={styles.summaryRow}>
          {[
            { label: 'Total Items', val: counts.total, icon: '📦', color: '#1a1a2e' },
            { label: 'In Stock (OK)', val: counts.ok, icon: '✅', color: '#4CAF50' },
            { label: 'Low Stock', val: counts.low, icon: '⚠️', color: '#FF9800' },
            { label: 'Out of Stock', val: counts.out, icon: '🚫', color: '#f44336' },
          ].map(c => (
            <div key={c.label} style={styles.summaryCard}>
              <div style={styles.summaryIcon}>{c.icon}</div>
              <div style={{ ...styles.summaryVal, color: c.color }}>{c.val}</div>
              <div style={styles.summaryLabel}>{c.label}</div>
            </div>
          ))}
        </div>

        {msg.text && (
          <div style={{ ...styles.alert, background: msg.type === 'error' ? '#fee' : '#e8f5e9', color: msg.type === 'error' ? '#c00' : '#2e7d32' }}>
            {msg.text}
          </div>
        )}

        {showForm && (
          <div style={styles.formCard}>
            <h3 style={styles.formTitle}>{editId ? 'Edit Inventory Item' : 'Add Inventory Item'}</h3>
            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.field}>
                <label style={styles.label}>Item Name *</label>
                <input style={styles.input} placeholder="e.g. Bed Sheets" value={form.itemName}
                  onChange={e => setForm({ ...form, itemName: e.target.value })} required />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Category *</label>
                <select style={styles.input} value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Quantity *</label>
                <input style={styles.input} type="number" min="0" placeholder="e.g. 50" value={form.quantity}
                  onChange={e => setForm({ ...form, quantity: e.target.value })} required />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Unit *</label>
                <select style={styles.input} value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })}>
                  {UNITS.map(u => <option key={u}>{u}</option>)}
                </select>
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Min Stock Threshold *</label>
                <input style={styles.input} type="number" min="0" placeholder="e.g. 10" value={form.minStock}
                  onChange={e => setForm({ ...form, minStock: e.target.value })} required />
              </div>
              <div style={styles.formActions}>
                <button style={styles.submitBtn} type="submit" disabled={loading}>
                  {loading ? 'Saving...' : editId ? 'Update Item' : 'Add Item'}
                </button>
                <button style={styles.cancelBtn} type="button" onClick={() => { setShowForm(false); setEditId(null); setForm(emptyForm); }}>Cancel</button>
              </div>
            </form>
          </div>
        )}

        <div style={styles.filterRow}>
          {['ALL', 'OK', 'LOW', 'OUT'].map(s => (
            <button key={s} style={{ ...styles.filterBtn, ...(filterStatus === s ? styles.activeFilter : {}) }}
              onClick={() => setFilterStatus(s)}>
              {s === 'ALL' ? `All (${counts.total})` : s === 'OK' ? `✅ OK (${counts.ok})` : s === 'LOW' ? `⚠️ Low (${counts.low})` : `🚫 Out (${counts.out})`}
            </button>
          ))}
        </div>

        <div style={styles.tableCard}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.thead}>
                {['#', 'Item Name', 'Category', 'Quantity', 'Unit', 'Min Stock', 'Status', 'Actions'].map(h =>
                  <th key={h} style={styles.th}>{h}</th>
                )}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8} style={styles.empty}>
                  {filterStatus === 'ALL' ? 'No inventory items. Click "+ Add Item" to get started.' : `No items with status "${filterStatus}".`}
                </td></tr>
              ) : filtered.map((item, idx) => (
                <tr key={item.id} style={styles.tr}>
                  <td style={styles.td}>{idx + 1}</td>
                  <td style={styles.td}><strong>{item.itemName}</strong></td>
                  <td style={styles.td}><span style={styles.catBadge}>{item.category}</span></td>
                  <td style={styles.td}>
                    <strong style={{ color: item.quantity === 0 ? '#f44336' : item.quantity <= item.minStock ? '#FF9800' : '#333' }}>
                      {item.quantity}
                    </strong>
                  </td>
                  <td style={styles.td}>{item.unit}</td>
                  <td style={styles.td}>{item.minStock}</td>
                  <td style={styles.td}>
                    <span style={{ ...styles.badge, background: statusColor(item.status) }}>{item.status}</span>
                  </td>
                  <td style={styles.td}>
                    <button style={styles.editBtn} onClick={() => handleEdit(item)}>✏️ Edit</button>
                    <button style={styles.delBtn} onClick={() => handleDelete(item.id)}>🗑️ Delete</button>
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
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
  heading: { color: '#1a1a2e', margin: 0, fontSize: '1.5rem', fontWeight: '700' },
  addBtn: { background: 'linear-gradient(135deg, #1a1a2e, #16213e)', color: '#fff', border: 'none', padding: '10px 22px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' },
  summaryRow: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' },
  summaryCard: { background: '#fff', borderRadius: '12px', padding: '20px', textAlign: 'center', boxShadow: '0 2px 12px rgba(0,0,0,0.07)', border: '1px solid #f0f0f0' },
  summaryIcon: { fontSize: '1.8rem', marginBottom: '8px' },
  summaryVal: { fontSize: '2rem', fontWeight: 'bold' },
  summaryLabel: { color: '#888', fontSize: '13px', marginTop: '4px' },
  alert: { padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontWeight: '500', fontSize: '14px' },
  formCard: { background: '#fff', borderRadius: '14px', padding: '28px', marginBottom: '24px', boxShadow: '0 2px 16px rgba(0,0,0,0.08)', border: '1px solid #f0f0f0' },
  formTitle: { margin: '0 0 20px', color: '#1a1a2e', fontSize: '1.1rem', fontWeight: '700' },
  form: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '12px', fontWeight: '700', color: '#666', textTransform: 'uppercase', letterSpacing: '0.5px' },
  input: { padding: '10px 14px', border: '1.5px solid #e8e8e8', borderRadius: '8px', fontSize: '14px', outline: 'none', background: '#fafafa', color: '#333' },
  formActions: { gridColumn: 'span 3', display: 'flex', gap: '12px', marginTop: '8px' },
  submitBtn: { background: 'linear-gradient(135deg, #1a1a2e, #16213e)', color: '#fff', border: 'none', padding: '11px 28px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' },
  cancelBtn: { background: '#f5f5f5', color: '#555', border: '1.5px solid #e0e0e0', padding: '11px 24px', borderRadius: '8px', cursor: 'pointer', fontWeight: '500' },
  filterRow: { display: 'flex', gap: '8px', marginBottom: '16px' },
  filterBtn: { padding: '8px 18px', border: '1.5px solid #e0e0e0', borderRadius: '8px', cursor: 'pointer', background: '#fff', fontWeight: '600', color: '#666', fontSize: '13px' },
  activeFilter: { background: 'linear-gradient(135deg, #1a1a2e, #16213e)', color: '#fff', borderColor: '#1a1a2e' },
  tableCard: { background: '#fff', borderRadius: '14px', overflow: 'hidden', boxShadow: '0 2px 16px rgba(0,0,0,0.08)', border: '1px solid #f0f0f0' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: 'linear-gradient(135deg, #0a0a1a, #1a1a2e)' },
  th: { padding: '14px 18px', textAlign: 'left', color: '#c5a028', fontWeight: '600', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' },
  tr: { borderBottom: '1px solid #f5f5f5' },
  td: { padding: '14px 18px', fontSize: '14px', color: '#333' },
  catBadge: { background: '#e8f0fe', color: '#1a73e8', padding: '3px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: '600' },
  badge: { color: '#fff', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' },
  editBtn: { background: '#e3f2fd', color: '#1565c0', border: 'none', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', marginRight: '6px', fontSize: '12px', fontWeight: '600' },
  delBtn: { background: '#ffebee', color: '#c62828', border: 'none', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' },
  empty: { padding: '48px', textAlign: 'center', color: '#bbb', fontSize: '15px' },
};
