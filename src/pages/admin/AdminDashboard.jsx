import { useEffect, useState } from 'react';
import { api } from '../../api';
import './AdminDashboard.css';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getDashboard()
      .then(r => setData(r))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loader"><div className="spinner" /></div>;
  if (!data) return <p>Failed to load dashboard.</p>;

  const { stats, revenueByMonth, recentBookings } = data;

  const statCards = [
    { label: 'Total Bookings', value: stats.totalBookings, icon: '📋', color: '#1A5FC8' },
    { label: 'Total Revenue', value: `₹${stats.totalRevenue.toLocaleString('en-IN')}`, icon: '💰', color: '#2D7A4F' },
    { label: "Today's Check-ins", value: stats.todayCheckIns, icon: '🛎', color: '#B7860B' },
    { label: 'Pending Payments', value: stats.pendingPayments, icon: '⏳', color: '#C0392B' },
    { label: 'Active Rooms', value: stats.totalRooms, icon: '🛏', color: '#6B3FA0' },
    { label: 'Cancellations', value: stats.cancelledBookings, icon: '✕', color: '#7A6060' },
  ];

  const statusBadge = {
    confirmed: 'badge-green', cancelled: 'badge-red', pending: 'badge-yellow'
  };
  const payBadge = { paid: 'badge-green', pending: 'badge-yellow' };

  return (
    <div className="dashboard-page">
      <h2 className="admin-page-title">Dashboard</h2>

      {/* Stats Grid */}
      <div className="stats-grid">
        {statCards.map(card => (
          <div key={card.label} className="stat-card admin-card" style={{ borderTop: `3px solid ${card.color}` }}>
            <div className="stat-icon" style={{ background: card.color + '20', color: card.color }}>
              {card.icon}
            </div>
            <div>
              <div className="stat-value">{card.value}</div>
              <div className="stat-label">{card.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="dash-bottom">
        {/* Revenue by Month */}
        <div className="admin-card revenue-table">
          <h3>Revenue by Month</h3>
          <table>
            <thead>
              <tr><th>Month</th><th>Bookings</th><th>Revenue</th></tr>
            </thead>
            <tbody>
              {revenueByMonth.length === 0 && (
                <tr><td colSpan={3} style={{ textAlign: 'center', color: 'var(--gray-text)' }}>No paid bookings yet</td></tr>
              )}
              {revenueByMonth.map(r => (
                <tr key={r.month}>
                  <td>{r.month}</td>
                  <td>{r.bookings}</td>
                  <td>₹{r.revenue?.toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Recent Bookings */}
        <div className="admin-card recent-bookings">
          <h3>Recent Bookings</h3>
          <table>
            <thead>
              <tr><th>Ref</th><th>Guest</th><th>Room</th><th>Status</th><th>Amount</th></tr>
            </thead>
            <tbody>
              {recentBookings.length === 0 && (
                <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--gray-text)' }}>No bookings yet</td></tr>
              )}
              {recentBookings.map(b => (
                <tr key={b.booking_ref}>
                  <td><code>{b.booking_ref}</code></td>
                  <td>{b.first_name} {b.last_name}</td>
                  <td>{b.room_name}</td>
                  <td>
                    <span className={`badge ${statusBadge[b.booking_status] || 'badge-gray'}`}>{b.booking_status}</span>
                    {' '}
                    <span className={`badge ${payBadge[b.payment_status] || 'badge-yellow'}`}>{b.payment_status}</span>
                  </td>
                  <td>₹{b.grand_total?.toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
