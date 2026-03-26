import { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import { getGuests } from '../../api/guestApi';
import { getReservations } from '../../api/reservationApi';
import { getPayments } from '../../api/paymentApi';
import { useAuth } from '../../context/AuthContext';

export default function ReceptionistDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ guests: 0, reservations: 0, payments: 0, confirmed: 0, pending: 0, success: 0 });

  useEffect(() => {
    Promise.all([getGuests(), getReservations(), getPayments()])
      .then(([g, r, p]) => setStats({
        guests: g.data.length,
        reservations: r.data.length,
        payments: p.data.length,
        confirmed: r.data.filter(x => x.reservationStatus === 'CONFIRMED').length,
        pending: p.data.filter(x => x.paymentStatus === 'PENDING').length,
        success: p.data.filter(x => x.paymentStatus === 'SUCCESS').length,
      }))
      .catch(() => {});
  }, []);

  const cards = [
    { label: 'Registered Guests', value: stats.guests, sub: 'total guests', icon: '👥', bg: 'linear-gradient(135deg, #2196F3, #1565c0)' },
    { label: 'Reservations', value: stats.reservations, sub: `${stats.confirmed} confirmed`, icon: '📋', bg: 'linear-gradient(135deg, #FF9800, #e65100)' },
    { label: 'Payments', value: stats.payments, sub: `${stats.success} successful`, icon: '💳', bg: 'linear-gradient(135deg, #9C27B0, #6a1b9a)' },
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
            <p style={styles.greetingSub}>Ready to assist guests at Grand Hotel.</p>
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
