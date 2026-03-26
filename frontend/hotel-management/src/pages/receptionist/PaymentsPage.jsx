import { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import { getPayments, createPayment, verifyPayment, getBillByPaymentId } from '../../api/paymentApi';
import { getReservations } from '../../api/reservationApi';

// Dynamically load Razorpay checkout script
const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (document.getElementById('razorpay-script')) { resolve(true); return; }
    const script = document.createElement('script');
    script.id = 'razorpay-script';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

export default function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [form, setForm] = useState({ reservationId: '', amount: '' });
  const [showForm, setShowForm] = useState(false);
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);
  const [bill, setBill] = useState(null);
  const [showBill, setShowBill] = useState(false);

  const showMsg = (text, type = 'success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: '' }), 5000);
  };

  const load = () => {
    getPayments().then(r => setPayments(r.data)).catch(() => showMsg('Failed to load payments', 'error'));
    getReservations().then(r => setReservations(r.data.filter(r => r.reservationStatus === 'CONFIRMED'))).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const handleReservationSelect = (e) => {
    const resId = e.target.value;
    const selected = reservations.find(r => r.id === resId);
    setForm({ reservationId: resId, amount: selected ? selected.roomPrice : '' });
  };

  const handlePayNow = async (e) => {
    e.preventDefault();
    setLoading(true);

    // 1. Load Razorpay script
    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded) {
      showMsg('Failed to load Razorpay. Check your internet connection.', 'error');
      setLoading(false);
      return;
    }

    try {
      // 2. Create order on backend
      const orderRes = await createPayment({
        reservationId: form.reservationId,
        amount: Number(form.amount),
      });

      const { paymentId, razorpayOrderId, amount, currency, keyId } = orderRes.data;
      const selectedReservation = reservations.find(r => r.id === form.reservationId);

      // 3. Open Razorpay checkout popup
      const options = {
        key: keyId,
        amount: amount * 100, // paise
        currency: currency,
        name: 'Hotel Management System',
        description: `Room ${selectedReservation?.roomNumber} | ${selectedReservation?.checkInDate} to ${selectedReservation?.checkOutDate}`,
        order_id: razorpayOrderId,
        prefill: {
          name: selectedReservation?.guestName || '',
          email: selectedReservation?.guestEmail || '',
        },
        theme: { color: '#1a1a2e' },

        handler: async function (response) {
          // 4. Payment successful - verify signature on backend
          try {
            const nights = calculateNights(selectedReservation?.checkInDate, selectedReservation?.checkOutDate);
            const billRes = await verifyPayment({
              paymentId: paymentId,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              guestName: selectedReservation?.guestName,
              guestEmail: selectedReservation?.guestEmail,
              roomNumber: selectedReservation?.roomNumber,
              checkInDate: selectedReservation?.checkInDate,
              checkOutDate: selectedReservation?.checkOutDate,
              nights: nights,
              pricePerNight: selectedReservation?.roomPrice,
            });

            setBill(billRes.data);
            setShowBill(true);
            setShowForm(false);
            setForm({ reservationId: '', amount: '' });
            showMsg('Payment successful! Bill generated.');
            load();
          } catch (err) {
            showMsg(err.response?.data?.error || 'Payment verification failed', 'error');
          }
        },

        modal: {
          ondismiss: function () {
            showMsg('Payment cancelled by user.', 'error');
            setLoading(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response) {
        showMsg(`Payment failed: ${response.error.description}`, 'error');
        setLoading(false);
      });
      rzp.open();

    } catch (err) {
      showMsg(err.response?.data?.error || 'Failed to initiate payment', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleViewBill = async (paymentId) => {
    try {
      const res = await getBillByPaymentId(paymentId);
      setBill(res.data);
      setShowBill(true);
    } catch {
      showMsg('Bill not generated yet for this payment', 'error');
    }
  };

  const calculateNights = (checkIn, checkOut) => {
    if (!checkIn || !checkOut) return 1;
    const diff = new Date(checkOut) - new Date(checkIn);
    return Math.max(1, Math.round(diff / (1000 * 60 * 60 * 24)));
  };

  const totalRevenue = payments.filter(p => p.paymentStatus === 'SUCCESS').reduce((s, p) => s + p.amount, 0);

  return (
    <div style={styles.page}>
      <Navbar />
      <div style={styles.content}>

        {/* Bill Modal */}
        {showBill && bill && (
          <div style={styles.modalOverlay} onClick={() => setShowBill(false)}>
            <div style={styles.modal} onClick={e => e.stopPropagation()}>
              <div style={styles.billHeader}>
                <h2 style={styles.billTitle}>🏨 Hotel Management System</h2>
                <p style={styles.billSub}>Official Payment Receipt</p>
              </div>
              <div style={styles.billDivider} />
              <div style={styles.billGrid}>
                <div style={styles.billRow}><span style={styles.billKey}>Bill ID</span><span style={styles.billVal}>#{bill.id}</span></div>
                <div style={styles.billRow}><span style={styles.billKey}>Guest Name</span><span style={styles.billVal}>{bill.guestName}</span></div>
                <div style={styles.billRow}><span style={styles.billKey}>Guest Email</span><span style={styles.billVal}>{bill.guestEmail}</span></div>
                <div style={styles.billRow}><span style={styles.billKey}>Room Number</span><span style={styles.billVal}>{bill.roomNumber}</span></div>
                <div style={styles.billRow}><span style={styles.billKey}>Check-In</span><span style={styles.billVal}>{bill.checkInDate}</span></div>
                <div style={styles.billRow}><span style={styles.billKey}>Check-Out</span><span style={styles.billVal}>{bill.checkOutDate}</span></div>
                <div style={styles.billRow}><span style={styles.billKey}>Nights</span><span style={styles.billVal}>{bill.nights}</span></div>
                <div style={styles.billRow}><span style={styles.billKey}>Price/Night</span><span style={styles.billVal}>₹{bill.pricePerNight}</span></div>
              </div>
              <div style={styles.billDivider} />
              <div style={styles.billTotal}>
                <span>Total Amount Paid</span>
                <span style={styles.billAmount}>₹{bill.totalAmount}</span>
              </div>
              <div style={styles.billFooter}>
                <span style={styles.billPaid}>✅ PAID</span>
                <span style={styles.billPayId}>Razorpay ID: {bill.razorpayPaymentId}</span>
                <span style={styles.billDate}>{new Date(bill.billedAt).toLocaleString('en-IN')}</span>
              </div>
              <button style={styles.closeBillBtn} onClick={() => setShowBill(false)}>Close</button>
            </div>
          </div>
        )}

        <div style={styles.header}>
          <h2 style={styles.heading}>Payments & Billing</h2>
          <button style={styles.addBtn} onClick={() => { setShowForm(!showForm); setForm({ reservationId: '', amount: '' }); }}>
            {showForm ? '✕ Cancel' : '+ Pay Now'}
          </button>
        </div>

        <div style={styles.summaryCard}>
          <span>💰 Total Revenue: <strong style={styles.revenue}>₹{totalRevenue.toFixed(2)}</strong></span>
          <span style={styles.divider}>|</span>
          <span>✅ Successful: <strong>{payments.filter(p => p.paymentStatus === 'SUCCESS').length}</strong></span>
          <span style={styles.divider}>|</span>
          <span>⏳ Pending: <strong>{payments.filter(p => p.paymentStatus === 'PENDING').length}</strong></span>
        </div>

        {msg.text && (
          <div style={{ ...styles.alert, background: msg.type === 'error' ? '#fee' : '#e8f5e9', color: msg.type === 'error' ? '#c00' : '#2e7d32' }}>
            {msg.text}
          </div>
        )}

        {showForm && (
          <div style={styles.formCard}>
            <h3 style={styles.formTitle}>Initiate Payment via Razorpay</h3>
            <p style={styles.formNote}>
              ℹ️ Selecting a reservation will open the <strong>Razorpay payment popup</strong> where the guest can pay using UPI, Card, Net Banking, or Wallet.
            </p>
            <form onSubmit={handlePayNow} style={styles.form}>
              <div style={styles.field}>
                <label style={styles.label}>Select Confirmed Reservation *</label>
                <select style={styles.input} value={form.reservationId} onChange={handleReservationSelect} required>
                  <option value="">-- Select Reservation --</option>
                  {reservations.map(r => (
                    <option key={r.id} value={r.id}>
                      {r.guestName} | Room {r.roomNumber} | {r.checkInDate} → {r.checkOutDate} | ₹{r.roomPrice}
                    </option>
                  ))}
                </select>
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Amount (INR) *</label>
                <input style={styles.input} type="number" min="1" value={form.amount}
                  onChange={e => setForm({ ...form, amount: e.target.value })} required />
              </div>
              <div style={styles.formActions}>
                <button style={styles.payBtn} type="submit" disabled={loading || !form.reservationId}>
                  {loading ? 'Opening Razorpay...' : '💳 Pay with Razorpay'}
                </button>
                <button style={styles.cancelFormBtn} type="button" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        )}

        <div style={styles.tableCard}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.thead}>
                {['Pay ID', 'Reservation', 'Amount', 'Status', 'Date', 'Razorpay Order ID', 'Bill'].map(h =>
                  <th key={h} style={styles.th}>{h}</th>
                )}
              </tr>
            </thead>
            <tbody>
              {payments.length === 0 ? (
                <tr><td colSpan={7} style={styles.empty}>No payments yet. Click "Pay Now" to process a payment.</td></tr>
              ) : payments.map(p => (
                <tr key={p.id} style={styles.tr}>
                  <td style={styles.td}><strong>#{p.id}</strong></td>
                  <td style={styles.td}><span style={styles.idBadge}>{p.reservationId?.substring(0, 10)}...</span></td>
                  <td style={styles.td}><strong>₹{p.amount}</strong></td>
                  <td style={styles.td}>
                    <span style={{ ...styles.badge, background: p.paymentStatus === 'SUCCESS' ? '#4CAF50' : '#FF9800' }}>
                      {p.paymentStatus}
                    </span>
                  </td>
                  <td style={styles.td}>{p.paymentDate ? new Date(p.paymentDate).toLocaleDateString('en-IN') : '-'}</td>
                  <td style={styles.td}><span style={styles.orderId}>{p.razorpayOrderId || '-'}</span></td>
                  <td style={styles.td}>
                    {p.paymentStatus === 'SUCCESS' ? (
                      <button style={styles.billBtn} onClick={() => handleViewBill(p.id)}>📄 View Bill</button>
                    ) : (
                      <span style={styles.noBill}>—</span>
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
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
  heading: { color: '#1a1a2e', margin: 0, fontSize: '1.5rem', fontWeight: '700' },
  addBtn: { background: 'linear-gradient(135deg, #1a1a2e, #16213e)', color: '#fff', border: 'none', padding: '10px 22px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '14px' },
  summaryCard: { background: '#fff', padding: '16px 24px', borderRadius: '12px', marginBottom: '20px', boxShadow: '0 2px 12px rgba(0,0,0,0.07)', display: 'flex', gap: '20px', alignItems: 'center', flexWrap: 'wrap', border: '1px solid #f0f0f0' },
  revenue: { color: '#2e7d32', fontSize: '1.1rem', fontWeight: '700' },
  divider: { color: '#e0e0e0' },
  alert: { padding: '12px 16px', borderRadius: '8px', marginBottom: '16px', fontWeight: '500', fontSize: '14px' },
  formCard: { background: '#fff', borderRadius: '14px', padding: '28px', marginBottom: '24px', boxShadow: '0 2px 16px rgba(0,0,0,0.08)', border: '1px solid #f0f0f0' },
  formTitle: { margin: '0 0 8px', color: '#1a1a2e', fontSize: '1.1rem', fontWeight: '700' },
  formNote: { margin: '0 0 20px', color: '#666', fontSize: '13px', background: '#f0f7ff', padding: '10px 14px', borderRadius: '8px', borderLeft: '3px solid #2196F3' },
  form: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '12px', fontWeight: '700', color: '#666', textTransform: 'uppercase', letterSpacing: '0.5px' },
  input: { padding: '10px 14px', border: '1.5px solid #e8e8e8', borderRadius: '8px', fontSize: '14px', outline: 'none', background: '#fafafa', color: '#333' },
  formActions: { gridColumn: 'span 2', display: 'flex', gap: '12px', marginTop: '8px' },
  payBtn: { background: 'linear-gradient(135deg, #1a1a2e, #16213e)', color: '#fff', border: 'none', padding: '12px 28px', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '15px' },
  cancelFormBtn: { background: '#f5f5f5', color: '#555', border: '1.5px solid #e0e0e0', padding: '11px 24px', borderRadius: '8px', cursor: 'pointer', fontWeight: '500' },
  tableCard: { background: '#fff', borderRadius: '14px', overflow: 'hidden', boxShadow: '0 2px 16px rgba(0,0,0,0.08)', border: '1px solid #f0f0f0' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: 'linear-gradient(135deg, #0a0a1a, #1a1a2e)' },
  th: { padding: '14px 18px', textAlign: 'left', color: '#c5a028', fontWeight: '600', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' },
  tr: { borderBottom: '1px solid #f5f5f5' },
  td: { padding: '14px 18px', fontSize: '14px', color: '#333' },
  idBadge: { background: '#f0f0f0', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontFamily: 'monospace', color: '#666' },
  orderId: { fontSize: '11px', color: '#888', fontFamily: 'monospace' },
  badge: { color: '#fff', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' },
  billBtn: { background: '#e3f2fd', color: '#1565c0', border: 'none', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' },
  noBill: { color: '#ccc' },
  empty: { padding: '48px', textAlign: 'center', color: '#bbb', fontSize: '15px' },
  // Bill Modal
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal: { background: '#fff', borderRadius: '20px', padding: '40px', width: '500px', maxWidth: '95vw', boxShadow: '0 24px 80px rgba(0,0,0,0.35)' },
  billHeader: { textAlign: 'center', marginBottom: '8px' },
  billTitle: { margin: 0, color: '#1a1a2e', fontSize: '1.3rem', fontWeight: '700' },
  billSub: { margin: '4px 0 0', color: '#c5a028', fontSize: '12px', letterSpacing: '2px', textTransform: 'uppercase' },
  billDivider: { height: '1px', background: 'linear-gradient(90deg, transparent, #e0e0e0, transparent)', margin: '18px 0' },
  billGrid: { display: 'flex', flexDirection: 'column', gap: '10px' },
  billRow: { display: 'flex', justifyContent: 'space-between', fontSize: '14px' },
  billKey: { color: '#999' },
  billVal: { fontWeight: '600', color: '#1a1a2e' },
  billTotal: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', fontSize: '16px', fontWeight: 'bold' },
  billAmount: { color: '#2e7d32', fontSize: '1.5rem', fontWeight: '700' },
  billFooter: { display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '8px', padding: '14px', background: '#f9f9f9', borderRadius: '10px' },
  billPaid: { color: '#2e7d32', fontWeight: '700', fontSize: '14px' },
  billPayId: { fontSize: '11px', color: '#aaa', fontFamily: 'monospace' },
  billDate: { fontSize: '12px', color: '#bbb' },
  closeBillBtn: { width: '100%', marginTop: '20px', padding: '13px', background: 'linear-gradient(135deg, #1a1a2e, #16213e)', color: '#fff', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: '700', fontSize: '14px' },
};
