import { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import { getRooms } from '../../api/roomApi';
import { getReservations } from '../../api/reservationApi';

export default function ManagerDashboard() {
  const [rooms, setRooms] = useState([]);
  const [reservations, setReservations] = useState([]);

  useEffect(() => {
    getRooms().then(r => setRooms(r.data)).catch(() => {});
    getReservations().then(r => setReservations(r.data)).catch(() => {});
  }, []);

  const available = rooms.filter(r => r.status === 'AVAILABLE').length;
  const confirmed = reservations.filter(r => r.reservationStatus === 'CONFIRMED').length;

  const cards = [
    { label: 'Total Rooms', value: rooms.length, icon: '🛏️', color: '#4CAF50' },
    { label: 'Available Rooms', value: available, icon: '✅', color: '#2196F3' },
    { label: 'Total Reservations', value: reservations.length, icon: '📋', color: '#FF9800' },
    { label: 'Confirmed', value: confirmed, icon: '🎯', color: '#9C27B0' },
  ];

  return (
    <div style={styles.page}>
      <Navbar />
      <div style={styles.content}>
        <h2 style={styles.heading}>Manager Dashboard</h2>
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
