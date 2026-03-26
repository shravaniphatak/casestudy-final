import { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import { getPayments, getAllBills } from '../../api/paymentApi';

export default function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [bills, setBills] = useState([]);
  const [tab, setTab] = useState('payments');

  useEffect(() => {
    getPayments().then(r => setPayments(r.data)).catch(() => {});
    getAllBills().then(r => setBills(r.data)).catch(() => {});
  }, []);

  const total = payments.filter(p => p.paymentStatus === 'SUCCESS').reduce((s, p) => s + p.amount, 0);

  return (
    <div style={styles.page}>
      <Navbar />
      <div style={styles.content}>
        <h2 style={styles.heading}>Payment Monitoring & Billing</h2>

        <div style={styles.summaryRow}>
          <div style={styles.summaryCard}>
            <div style={styles.summaryIcon}>💰</div>
            <div style={styles.summaryVal}>₹{total.toFixed(2)}</div>
            <div style={styles.summaryLabel}>Total Revenue</div>
          </div>
          <div style={styles.summaryCard}>
            <div style={styles.summaryIcon}>✅</div>
            <div style={styles.summaryVal}>{payments.filter(p => p.paymentStatus === 'SUCCESS').length}</div>
            <div style={styles.summaryLabel}>Successful Payments</div>
          </div>
          <div style={styles.summaryCard}>
            <div style={styles.summaryIcon}>⏳</div>
            <div style={styles.summaryVal}>{payments.filter(p => p.paymentStatus === 'PENDING').length}</div>
            <div style={styles.summaryLabel}>Pending Payments</div>
          </div>
          <div style={styles.summaryCard}>
            <div style={styles.summaryIcon}>📄</div>
            <div style={styles.summaryVal}>{bills.length}</div>
            <div style={styles.summaryLabel}>Bills Generated</div>
          </div>
        </div>

        <div style={styles.tabs}>
          <button style={{ ...styles.tab, ...(tab === 'payments' ? styles.activeTab : {}) }} onClick={() => setTab('payments')}>Payments</button>
          <button style={{ ...styles.tab, ...(tab === 'bills' ? styles.activeTab : {}) }} onClick={() => setTab('bills')}>Bills</button>
        </div>

        {tab === 'payments' && (
          <div style={styles.tableCard}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.thead}>
                  {['ID', 'Reservation ID', 'Amount', 'Status', 'Date', 'Razorpay Order ID', 'Razorpay Payment ID'].map(h =>
                    <th key={h} style={styles.th}>{h}</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {payments.length === 0 ? (
                  <tr><td colSpan={7} style={styles.empty}>No payments found.</td></tr>
                ) : payments.map(p => (
                  <tr key={p.id} style={styles.tr}>
                    <td style={styles.td}><strong>#{p.id}</strong></td>
                    <td style={styles.td}><span style={styles.mono}>{p.reservationId?.substring(0, 12)}...</span></td>
                    <td style={styles.td}><strong>₹{p.amount}</strong></td>
                    <td style={styles.td}>
                      <span style={{ ...styles.badge, background: p.paymentStatus === 'SUCCESS' ? '#4CAF50' : '#FF9800' }}>
                        {p.paymentStatus}
                      </span>
                    </td>
                    <td style={styles.td}>{p.paymentDate ? new Date(p.paymentDate).toLocaleDateString('en-IN') : '-'}</td>
                    <td style={styles.td}><span style={styles.mono}>{p.razorpayOrderId || '-'}</span></td>
                    <td style={styles.td}><span style={styles.mono}>{p.razorpayPaymentId || '-'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'bills' && (
          <div style={styles.tableCard}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.thead}>
                  {['Bill ID', 'Guest', 'Room', 'Check-In', 'Check-Out', 'Nights', 'Price/Night', 'Total', 'Billed At'].map(h =>
                    <th key={h} style={styles.th}>{h}</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {bills.length === 0 ? (
                  <tr><td colSpan={9} style={styles.empty}>No bills generated yet.</td></tr>
                ) : bills.map(b => (
                  <tr key={b.id} style={styles.tr}>
                    <td style={styles.td}><strong>#{b.id}</strong></td>
                    <td style={styles.td}><strong>{b.guestName}</strong><br /><span style={styles.sub}>{b.guestEmail}</span></td>
                    <td style={styles.td}>{b.roomNumber}</td>
                    <td style={styles.td}>{b.checkInDate}</td>
                    <td style={styles.td}>{b.checkOutDate}</td>
                    <td style={styles.td}>{b.nights}</td>
                    <td style={styles.td}>₹{b.pricePerNight}</td>
                    <td style={styles.td}><strong style={{ color: '#4CAF50' }}>₹{b.totalAmount}</strong></td>
                    <td style={styles.td}>{new Date(b.billedAt).toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', background: '#f0f2f5' },
  content: { padding: '32px', maxWidth: '1400px', margin: '0 auto' },
  heading: { color: '#1a1a2e', marginBottom: '24px', fontSize: '1.5rem', fontWeight: '700' },
  summaryRow: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' },
  summaryCard: { background: '#fff', borderRadius: '12px', padding: '20px', textAlign: 'center', boxShadow: '0 2px 12px rgba(0,0,0,0.07)', border: '1px solid #f0f0f0' },
  summaryIcon: { fontSize: '1.8rem', marginBottom: '8px' },
  summaryVal: { fontSize: '2rem', fontWeight: 'bold', color: '#1a1a2e' },
  summaryLabel: { color: '#888', fontSize: '13px', marginTop: '4px' },
  tabs: { display: 'flex', gap: '8px', marginBottom: '16px' },
  tab: { padding: '10px 24px', border: '1.5px solid #e0e0e0', borderRadius: '8px', cursor: 'pointer', background: '#fff', fontWeight: '600', color: '#666', fontSize: '14px' },
  activeTab: { background: 'linear-gradient(135deg, #1a1a2e, #16213e)', color: '#fff', borderColor: '#1a1a2e' },
  tableCard: { background: '#fff', borderRadius: '14px', overflow: 'hidden', boxShadow: '0 2px 16px rgba(0,0,0,0.08)', border: '1px solid #f0f0f0' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: 'linear-gradient(135deg, #0a0a1a, #1a1a2e)' },
  th: { padding: '14px 18px', textAlign: 'left', color: '#c5a028', fontWeight: '600', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' },
  tr: { borderBottom: '1px solid #f5f5f5' },
  td: { padding: '14px 18px', fontSize: '14px', color: '#333' },
  mono: { fontSize: '11px', fontFamily: 'monospace', color: '#888' },
  sub: { fontSize: '12px', color: '#999' },
  badge: { color: '#fff', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' },
  empty: { padding: '48px', textAlign: 'center', color: '#bbb', fontSize: '15px' },
};
