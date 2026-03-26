import { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import { getRooms } from '../../api/roomApi';
import { getReservations } from '../../api/reservationApi';
import { useAuth } from '../../context/AuthContext';

export default function ManagerDashboard() {
  const { user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [reservations, setReservations] = useState([]);

  useEffect(() => {
    getRooms().then(r => setRooms(r.data)).catch(() => {});
    getReservations().then(r => setReservations(r.data)).catch(() => {});
  }, []);

  const available = rooms.filter(r => r.status === 'AVAILABLE').length;
  const confirmed = reservations.filter(r => r.reservationStatus === 'CONFIRMED').length;
  const booked = rooms.filter(r => r.status === 'BOOKED').length;
  const cancelled = reservations.filter(r => r.reservationStatus === 'CANCELLED').length;

  const cards = [
    { label: 'Total Rooms', value: rooms.length, sub: `${booked} booked`, icon: '🛏️', bg: 'linear-gradient(135deg, #4CAF50, #2e7d32)' },
    { label: 'Available Rooms', value: available, sub: 'ready for booking', icon: '✅', bg: 'linear-gradient(135deg, #2196F3, #1565c0)' },
    { label: 'Total Reservations', value: reservations.length, sub: `${cancelled} cancelled`, icon: '📋', bg: 'linear-gradient(135deg, #FF9800, #e65100)' },
    { label: 'Confirmed', value: confirmed, sub: 'active bookings', icon: '🎯', bg: 'linear-gradient(135deg, #9C27B0, #6a1b9a)' },
  ];

  const now = new Date();
  const greeting = now.getHours() < 12 ? 'Good Morning' : now.getHours() < 17 ? 'Good Afternoon' : 'Good Evening';

  return (
    <div style={styles.page}>
      <Navbar />
      <div style={styles.content}>
        <div style={styles.heroBar}>
          <div>
            <h2 style={styles.greeting}>{greeting}, {user?.name} 👋</h2>
            <p style={styles.greetingSub}>Here's your operations overview for today.</p>
          </div>
          <div style={styles.dateBadge}>
            <div style={styles.dateDay}>{now.toLocaleDateString('en-IN', { weekday: 'long' })}</div>
            <div style={styles.dateVal}>{now.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
          </div>
        </div>
        <div style={styles.grid}>
          {cards.map(c => (
            <div key={c.label} style={styles.card}>
              <div style={{ ...styles.cardAccent, background: c.bg }} />
              <div style={styles.cardBody}>
                <div style={styles.cardTop}>
                  <div style={styles.cardLabel}>{c.label}</div>
                  <div style={{ ...styles.iconBox, background: c.bg }}>{c.icon}</div>
                </div>
                <div style={styles.cardValue}>{c.value}</div>
                <div style={styles.cardSub}>{c.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', background: '#f0f2f5' },
  content: { padding: '32px', maxWidth: '1300px', margin: '0 auto' },
  heroBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(135deg, #0a0a1a, #1a1a2e)', borderRadius: '16px', padding: '28px 36px', marginBottom: '28px', boxShadow: '0 4px 24px rgba(0,0,0,0.15)' },
  greeting: { color: '#fff', fontSize: '1.6rem', fontWeight: '700', marginBottom: '6px' },
  greetingSub: { color: '#aaa', fontSize: '0.9rem' },
  dateBadge: { textAlign: 'right' },
  dateDay: { color: '#c5a028', fontSize: '0.8rem', letterSpacing: '2px', textTransform: 'uppercase' },
  dateVal: { color: '#eee', fontSize: '0.95rem', fontWeight: '600', marginTop: '4px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' },
  card: { background: '#fff', borderRadius: '14px', overflow: 'hidden', boxShadow: '0 2px 16px rgba(0,0,0,0.07)' },
  cardAccent: { height: '4px' },
  cardBody: { padding: '24px' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' },
  cardLabel: { color: '#888', fontSize: '0.82rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' },
  iconBox: { width: '42px', height: '42px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' },
  cardValue: { fontSize: '2.2rem', fontWeight: '700', color: '#1a1a2e', lineHeight: 1, marginBottom: '8px' },
  cardSub: { color: '#aaa', fontSize: '0.8rem' },
};
