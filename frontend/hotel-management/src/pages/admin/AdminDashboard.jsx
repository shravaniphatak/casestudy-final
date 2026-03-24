import { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import { getRooms } from '../../api/roomApi';
import { getGuests } from '../../api/guestApi';
import { getReservations } from '../../api/reservationApi';
import { getPayments } from '../../api/paymentApi';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ rooms: 0, guests: 0, reservations: 0, payments: 0 });

  useEffect(() => {
    Promise.all([getRooms(), getGuests(), getReservations(), getPayments()])
      .then(([r, g, res, p]) => setStats({
        rooms: r.data.length,
        guests: g.data.length,
        reservations: res.data.length,
        payments: p.data.length,
      }))
      .catch(() => {});
  }, []);

  const cards = [
    { label: 'Total Rooms', value: stats.rooms, icon: '🛏️', color: '#4CAF50' },
    { label: 'Total Guests', value: stats.guests, icon: '👥', color: '#2196F3' },
    { label: 'Reservations', value: stats.reservations, icon: '📋', color: '#FF9800' },
    { label: 'Payments', value: stats.payments, icon: '💳', color: '#9C27B0' },
  ];

  return (
    <div style={styles.page}>
      <Navbar />
      <div style={styles.content}>
        <h2 style={styles.heading}>Admin Dashboard</h2>
        <div style={styles.grid}>
          {cards.map(c => (
            <div key={c.label} style={{ ...styles.card, borderTop: `4px solid ${c.color}` }}>
              <div style={styles.icon}>{c.icon}</div>
              <div style={styles.value}>{c.value}</div>
              <div style={styles.label}>{c.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', background: '#f5f5f5' },
  content: { padding: '32px' },
  heading: { marginBottom: '24px', color: '#1a1a2e' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' },
  card: { background: '#fff', borderRadius: '10px', padding: '24px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' },
  icon: { fontSize: '2rem', marginBottom: '8px' },
  value: { fontSize: '2.5rem', fontWeight: 'bold', color: '#1a1a2e' },
  label: { color: '#666', marginTop: '4px' },
};
