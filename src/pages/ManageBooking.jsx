import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { Toast, useToast } from '../components/Toast';
import { api } from '../api';
import './ManageBooking.css';

export default function ManageBooking() {
  const navigate = useNavigate();
  const { toast, showToast } = useToast();
  const [ref, setRef] = useState('');
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const search = async () => {
    if (!ref.trim()) return;
    setLoading(true);
    try {
      const res = await api.getBookingByRef(ref.trim().toUpperCase());
      setBooking(res.booking);
    } catch (e) {
      showToast('Booking not found. Check your reference number.', 'error');
      setBooking(null);
    } finally {
      setLoading(false);
    }
  };

  const cancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    setCancelling(true);
    try {
      await api.cancelBooking(booking.booking_ref);
      showToast('Booking cancelled successfully', 'success');
      setBooking(b => ({ ...b, booking_status: 'cancelled' }));
    } catch (e) {
      showToast(e.message, 'error');
    } finally {
      setCancelling(false);
    }
  };

  const formatDate = (d) => new Date(d + 'T12:00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });

  const statusClass = {
    confirmed: 'badge-green',
    cancelled: 'badge-red',
    pending: 'badge-yellow'
  };

  return (
    <div className="manage-page">
      <Header />
      <Toast toast={toast} />

      <div className="manage-hero">
        <div className="container">
          <h2>Manage My Booking</h2>
          <p>Enter your booking reference number to view or manage your reservation</p>
        </div>
      </div>

      <div className="manage-content container">
        <div className="search-booking-card">
          <h3>Find Your Booking</h3>
          <div className="search-row">
            <input
              type="text"
              placeholder="e.g. TRI-AB12CD34"
              value={ref}
              onChange={e => setRef(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && search()}
            />
            <button className="btn-primary" onClick={search} disabled={loading}>
              {loading ? 'Searching...' : 'Find Booking'}
            </button>
          </div>
        </div>

        {booking && (
          <div className="booking-detail-card">
            <div className="booking-detail-header">
              <div>
                <h3>{booking.room_name}</h3>
                <p className="booking-ref-disp">{booking.booking_ref}</p>
              </div>
              <div className="booking-statuses">
                <span className={`badge ${statusClass[booking.booking_status] || 'badge-gray'}`}>
                  {booking.booking_status}
                </span>
                <span className={`badge ${statusClass[booking.payment_status] || 'badge-yellow'}`}>
                  {booking.payment_status}
                </span>
              </div>
            </div>

            {booking.image_url && (
              <img className="booking-room-img" src={booking.image_url} alt={booking.room_name} />
            )}

            <div className="booking-info-grid">
              <div className="info-item">
                <span>Guest Name</span>
                <strong>{booking.first_name} {booking.last_name}</strong>
              </div>
              <div className="info-item">
                <span>Email</span>
                <strong>{booking.email}</strong>
              </div>
              <div className="info-item">
                <span>Phone</span>
                <strong>{booking.phone}</strong>
              </div>
              <div className="info-item">
                <span>Check In</span>
                <strong>{formatDate(booking.check_in)}</strong>
              </div>
              <div className="info-item">
                <span>Check Out</span>
                <strong>{formatDate(booking.check_out)}</strong>
              </div>
              <div className="info-item">
                <span>Duration</span>
                <strong>{booking.nights} night{booking.nights > 1 ? 's' : ''}</strong>
              </div>
              <div className="info-item">
                <span>Room Charges</span>
                <strong>₹{booking.total_charges?.toLocaleString('en-IN')}</strong>
              </div>
              <div className="info-item">
                <span>Taxes</span>
                <strong>₹{booking.total_taxes?.toLocaleString('en-IN')}</strong>
              </div>
              {booking.discount > 0 && (
                <div className="info-item">
                  <span>Discount</span>
                  <strong style={{ color: 'var(--green)' }}>−₹{booking.discount?.toFixed(0)}</strong>
                </div>
              )}
              <div className="info-item grand">
                <span>Grand Total</span>
                <strong>₹{booking.grand_total?.toLocaleString('en-IN')}</strong>
              </div>
            </div>

            {booking.booking_status !== 'cancelled' && (
              <button className="cancel-btn" onClick={cancel} disabled={cancelling}>
                {cancelling ? 'Cancelling...' : 'Cancel Booking'}
              </button>
            )}
          </div>
        )}

        {!booking && !loading && (
          <div className="no-booking-help">
            <span>📌</span>
            <p>Your booking reference was sent to your email after confirmation. It starts with <strong>TRI-</strong></p>
          </div>
        )}
      </div>
    </div>
  );
}
