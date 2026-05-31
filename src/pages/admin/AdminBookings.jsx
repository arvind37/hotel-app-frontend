import { useEffect, useState } from 'react';
import { api } from '../../api';

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const LIMIT = 10;

  const load = async () => {
    setLoading(true);
    try {
      const params = { page, limit: LIMIT };
      if (statusFilter) params.status = statusFilter;
      const res = await api.getAllBookings(params);
      setBookings(res.bookings);
      setTotal(res.total);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [page, statusFilter]);

  const updateStatus = async (id, booking_status, payment_status) => {
    await api.updateBooking(id, { booking_status, payment_status });
    load();
    setSelected(null);
  };

  const formatDate = (d) => d ? new Date(d + 'T12:00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

  const statusBadge = { confirmed: 'badge-green', cancelled: 'badge-red', pending: 'badge-yellow' };
  const payBadge = { paid: 'badge-green', pending: 'badge-yellow' };
  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div>
      <h2 className="admin-page-title">Bookings</h2>

      <div className="admin-card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <span style={{ fontSize: 13, color: 'var(--gray-text)' }}>Filter:</span>
          {['', 'confirmed', 'cancelled'].map(s => (
            <button
              key={s}
              onClick={() => { setStatusFilter(s); setPage(1); }}
              style={{
                padding: '6px 14px',
                border: `1.5px solid ${statusFilter === s ? 'var(--gold)' : 'var(--gray-mid)'}`,
                borderRadius: 4,
                background: statusFilter === s ? 'var(--gold)' : 'transparent',
                color: statusFilter === s ? 'var(--navy)' : 'var(--gray-text)',
                fontSize: 12, cursor: 'pointer', fontWeight: 500
              }}
            >
              {s === '' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
          <span style={{ marginLeft: 'auto', fontSize: 13, color: 'var(--gray-text)' }}>{total} bookings</span>
        </div>
      </div>

      <div className="admin-card">
        {loading ? (
          <div className="loader"><div className="spinner" /></div>
        ) : (
          <>
            <table>
              <thead>
                <tr>
                  <th>Ref</th><th>Guest</th><th>Room</th>
                  <th>Check In</th><th>Check Out</th>
                  <th>Total</th><th>Status</th><th>Payment</th><th>Action</th>
                </tr>
              </thead>
              <tbody>
                {bookings.length === 0 && (
                  <tr><td colSpan={9} style={{ textAlign: 'center', color: 'var(--gray-text)', padding: 32 }}>No bookings found</td></tr>
                )}
                {bookings.map(b => (
                  <tr key={b.id}>
                    <td><code>{b.booking_ref}</code></td>
                    <td>{b.first_name} {b.last_name}<br /><small style={{ color: 'var(--gray-text)' }}>{b.email}</small></td>
                    <td>{b.room_name}</td>
                    <td>{formatDate(b.check_in)}</td>
                    <td>{formatDate(b.check_out)}</td>
                    <td>₹{b.grand_total?.toLocaleString('en-IN')}</td>
                    <td><span className={`badge ${statusBadge[b.booking_status] || 'badge-gray'}`}>{b.booking_status}</span></td>
                    <td><span className={`badge ${payBadge[b.payment_status] || 'badge-yellow'}`}>{b.payment_status}</span></td>
                    <td>
                      <button
                        onClick={() => setSelected(b)}
                        style={{ fontSize: 12, color: 'var(--gold)', background: 'none', cursor: 'pointer', border: '1px solid var(--gold)', padding: '3px 10px', borderRadius: 3 }}
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {totalPages > 1 && (
              <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 16 }}>
                <button className="btn-secondary" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>← Prev</button>
                <span style={{ display: 'flex', alignItems: 'center', fontSize: 13, color: 'var(--gray-text)' }}>
                  Page {page} of {totalPages}
                </span>
                <button className="btn-secondary" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>Next →</button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Edit Modal */}
      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelected(null)}>✕</button>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 22, marginBottom: 20 }}>
              Update Booking — {selected.booking_ref}
            </h3>
            <div className="input-group" style={{ marginBottom: 16 }}>
              <label>Booking Status</label>
              <select
                defaultValue={selected.booking_status}
                id="b-status"
                style={{ border: '1px solid var(--gray-mid)', borderRadius: 4, padding: '10px 12px', width: '100%' }}
              >
                <option value="confirmed">Confirmed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div className="input-group" style={{ marginBottom: 24 }}>
              <label>Payment Status</label>
              <select
                defaultValue={selected.payment_status}
                id="p-status"
                style={{ border: '1px solid var(--gray-mid)', borderRadius: 4, padding: '10px 12px', width: '100%' }}
              >
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
              </select>
            </div>
            <button className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}
              onClick={() => updateStatus(
                selected.id,
                document.getElementById('b-status').value,
                document.getElementById('p-status').value
              )}>
              Save Changes
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
