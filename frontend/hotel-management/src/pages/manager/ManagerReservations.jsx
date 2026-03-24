import { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import { getReservations } from '../../api/reservationApi';

export default function ManagerReservations() {
  const [reservations, setReservations] = useState([]);

  useEffect(() => {
    getReservations().then(r => setReservations(r.data)).catch(() => {});
  }, []);

  return (
    <div style={styles.page}>
      <Navbar />
      <div style={styles.content}>
        <h2>Reservation Monitoring</h2>
        <table style={styles.table}>
          <thead>
            <tr style={styles.th}>
              {['ID', 'Guest', 'Room', 'Check-In', 'Check-Out', 'Status'].map(h => <th key={h} style={styles.thCell}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {reservations.map(r => (
              <tr key={r.id} style={styles.tr}>
                <td style={styles.td}>{r.id?.substring(0, 8)}...</td>
                <td style={styles.td}>{r.guestName}</td>
                <td style={styles.td}>{r.roomNumber}</td>
                <td style={styles.td}>{r.checkInDate}</td>
                <td style={styles.td}>{r.checkOutDate}</td>
                <td style={styles.td}><span style={{ ...styles.badge, background: r.reservationStatus === 'CONFIRMED' ? '#4CAF50' : '#f44336' }}>{r.reservationStatus}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', background: '#f5f5f5' },
  content: { padding: '32px' },
  table: { width: '100%', background: '#fff', borderRadius: '10px', borderCollapse: 'collapse', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' },
  th: { background: '#1a1a2e', color: '#fff' },
  thCell: { padding: '12px 16px', textAlign: 'left' },
  tr: { borderBottom: '1px solid #eee' },
  td: { padding: '12px 16px' },
  badge: { color: '#fff', padding: '4px 10px', borderRadius: '12px', fontSize: '12px' },
};
