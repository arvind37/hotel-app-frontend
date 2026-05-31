import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { Toast, useToast } from '../components/Toast';
import { api } from '../api';
import './BookingFlow.css';

const STEPS = ['Room Details', 'Guest Info', 'Payment'];

export default function BookingFlow() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { toast, showToast } = useToast();

  const roomId = params.get('roomId');
  const checkIn = params.get('checkIn');
  const checkOut = params.get('checkOut');
  const nights = parseInt(params.get('nights')) || 1;

  const [step, setStep] = useState(0);
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [bookingResult, setBookingResult] = useState(null);
  const [paymentDone, setPaymentDone] = useState(false);

  const [guest, setGuest] = useState({
    first_name: '', last_name: '', email: '', phone: '', city: '', country: ''
  });
  const [promoCode, setPromoCode] = useState('');
  const [promoResult, setPromoResult] = useState(null);
  const [promoLoading, setPromoLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [agreed, setAgreed] = useState(false);

  useEffect(() => {
    if (!roomId) { navigate('/'); return; }
    api.getRoom(roomId)
      .then(d => setRoom(d.room))
      .catch(() => { showToast('Room not found', 'error'); navigate('/'); })
      .finally(() => setLoading(false));
  }, []);

  const formatDate = (d) => new Date(d + 'T12:00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  const baseTotal = room ? room.price_per_night * nights : 0;
  const discount = promoResult ? promoResult.discount : 0;
  const afterDiscount = baseTotal - discount;
  const taxes = parseFloat((afterDiscount * 0.12).toFixed(2));
  const grandTotal = parseFloat((afterDiscount + taxes).toFixed(2));

  const applyPromo = async () => {
    if (!promoCode.trim()) return;
    setPromoLoading(true);
    try {
      const res = await api.validatePromo(promoCode, baseTotal);
      setPromoResult(res);
      showToast(`Promo applied! ${res.discount_percent}% off`, 'success');
    } catch (e) {
      setPromoResult(null);
      showToast(e.message, 'error');
    } finally {
      setPromoLoading(false);
    }
  };

  const handleGuestChange = (e) => setGuest(g => ({ ...g, [e.target.name]: e.target.value }));

  const validateGuest = () => {
    const { first_name, last_name, email, phone } = guest;
    if (!first_name || !last_name || !email || !phone) {
      showToast('Please fill all required fields', 'error');
      return false;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      showToast('Invalid email address', 'error');
      return false;
    }
    return true;
  };

  const createBooking = async () => {
    setSubmitting(true);
    try {
      const res = await api.createBooking({
        room_id: roomId, ...guest, check_in: checkIn, check_out: checkOut,
        nights, promo_code: promoResult ? promoCode : null
      });
      setBookingResult(res);
      setStep(2);
    } catch (e) {
      showToast(e.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const makePayment = async () => {
    if (!agreed) { showToast('Please accept the cancellation policy', 'error'); return; }
    setSubmitting(true);
    // Simulate payment delay
    await new Promise(r => setTimeout(r, 2000));
    try {
      await api.payBooking(bookingResult.booking_ref);
      setPaymentDone(true);
    } catch (e) {
      showToast('Payment failed. Try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="booking-page">
      <Header />
      <div className="loader"><div className="spinner" /><span>Loading room details...</span></div>
    </div>
  );

  if (paymentDone) return (
    <div className="booking-page">
      <Header />
      <div className="success-screen container">
        <div className="success-icon">✓</div>
        <h2>Booking Confirmed!</h2>
        <p>Your reservation has been successfully made.</p>
        <div className="booking-ref-box">
          <span>Booking Reference</span>
          <strong>{bookingResult?.booking_ref}</strong>
        </div>
        <div className="success-details">
          <div><span>Room</span><strong>{room?.name}</strong></div>
          <div><span>Check In</span><strong>{formatDate(checkIn)}</strong></div>
          <div><span>Check Out</span><strong>{formatDate(checkOut)}</strong></div>
          <div><span>Nights</span><strong>{nights}</strong></div>
          <div><span>Amount Paid</span><strong>₹{bookingResult?.grand_total?.toLocaleString('en-IN')}</strong></div>
        </div>
        <div className="success-actions">
          <button className="btn-primary" onClick={() => navigate('/')}>Back to Home</button>
          <button className="btn-secondary" onClick={() => navigate('/manage')}>Manage Booking</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="booking-page">
      <Header />
      <Toast toast={toast} />

      <div className="booking-stepper container">
        {STEPS.map((s, i) => (
          <div key={s} className={`step ${i === step ? 'active' : ''} ${i < step ? 'done' : ''}`}>
            <div className="step-num">{i < step ? '✓' : i + 1}</div>
            <span>{s}</span>
          </div>
        ))}
      </div>

      <div className="booking-layout container">
        {/* Main Content */}
        <div className="booking-main">

          {/* Step 0: Room Details */}
          {step === 0 && room && (
            <div className="booking-card">
              <h3 className="card-title">Selected Room</h3>
              <div className="room-detail-card">
                <img src={room.image_url} alt={room.name} />
                <div>
                  <h4>{room.name}</h4>
                  <p className="room-type-label">{room.type} · Max {room.max_guests} guests</p>
                  <p>{room.description}</p>
                  <div className="room-amenities" style={{ marginTop: 12 }}>
                    {room.amenities.map(a => <span key={a} className="amenity-tag">{a}</span>)}
                  </div>
                </div>
              </div>

              <div className="dates-row">
                <div className="date-box">
                  <span>CHECK IN</span>
                  <strong>{formatDate(checkIn)}</strong>
                </div>
                <div className="nights-pill">{nights} {nights === 1 ? 'Night' : 'Nights'}</div>
                <div className="date-box">
                  <span>CHECK OUT</span>
                  <strong>{formatDate(checkOut)}</strong>
                </div>
              </div>

              {/* Promo Code */}
              <div className="promo-section">
                <label>PROMO CODE</label>
                <div className="promo-input-row">
                  <input
                    type="text"
                    placeholder="Enter promo code"
                    value={promoCode}
                    onChange={e => setPromoCode(e.target.value.toUpperCase())}
                  />
                  <button className="btn-outline-gold" onClick={applyPromo} disabled={promoLoading}>
                    {promoLoading ? '...' : 'Apply'}
                  </button>
                </div>
                {promoResult && (
                  <p className="promo-success">✓ {promoResult.discount_percent}% discount applied — saving ₹{discount.toFixed(0)}</p>
                )}
              </div>

              <button className="btn-primary full-btn" onClick={() => setStep(1)}>
                Continue to Guest Info →
              </button>
            </div>
          )}

          {/* Step 1: Guest Info */}
          {step === 1 && (
            <div className="booking-card">
              <h3 className="card-title">Guest Information</h3>
              <div className="guest-form">
                <div className="form-row">
                  <div className="input-group">
                    <label>First Name *</label>
                    <input name="first_name" value={guest.first_name} onChange={handleGuestChange} placeholder="John" />
                  </div>
                  <div className="input-group">
                    <label>Last Name *</label>
                    <input name="last_name" value={guest.last_name} onChange={handleGuestChange} placeholder="Doe" />
                  </div>
                </div>
                <div className="input-group">
                  <label>Email Address *</label>
                  <input name="email" type="email" value={guest.email} onChange={handleGuestChange} placeholder="john@example.com" />
                </div>
                <div className="input-group">
                  <label>Phone Number *</label>
                  <input name="phone" value={guest.phone} onChange={handleGuestChange} placeholder="+91 9876543210" />
                </div>
                <div className="form-row">
                  <div className="input-group">
                    <label>City</label>
                    <input name="city" value={guest.city} onChange={handleGuestChange} placeholder="Bangalore" />
                  </div>
                  <div className="input-group">
                    <label>Country</label>
                    <input name="country" value={guest.country} onChange={handleGuestChange} placeholder="India" />
                  </div>
                </div>
              </div>
              <div className="form-actions">
                <button className="btn-secondary" onClick={() => setStep(0)}>← Back</button>
                <button className="btn-primary" onClick={() => { if (validateGuest()) createBooking(); }} disabled={submitting}>
                  {submitting ? 'Processing...' : 'Continue to Payment →'}
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Payment */}
          {step === 2 && bookingResult && (
            <div className="booking-card">
              <h3 className="card-title">Make Payment</h3>
              <p className="booking-ref-label">Booking Ref: <strong>{bookingResult.booking_ref}</strong></p>

              <div className="payment-methods">
                <label className={`payment-option ${paymentMethod === 'razorpay' ? 'selected' : ''}`}>
                  <input type="radio" value="razorpay" checked={paymentMethod === 'razorpay'} onChange={() => setPaymentMethod('razorpay')} />
                  <span className="pm-label">RazorPay (Mock) — Visa, Mastercard, UPI, NetBanking</span>
                  <div className="pm-icons">💳 📱</div>
                </label>
              </div>

              <div className="policy-check">
                <label>
                  <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} />
                  <span>I have read and accept the <a href="#policy" onClick={e => e.preventDefault()}>Reservation & Cancellation Policy</a></span>
                </label>
              </div>

              <div className="mock-note">
                ℹ️ This is a mock payment. Click "Make Payment" to simulate a successful transaction.
              </div>

              <button className="btn-primary full-btn pay-btn" onClick={makePayment} disabled={submitting || !agreed}>
                {submitting ? (
                  <span className="paying-anim">Processing Payment<span className="dots">...</span></span>
                ) : (
                  `Make Payment — ₹${bookingResult.grand_total?.toLocaleString('en-IN')}`
                )}
              </button>
            </div>
          )}
        </div>

        {/* Sidebar Summary */}
        <div className="booking-sidebar">
          <div className="summary-card">
            <h3>Reservation Summary</h3>
            <div className="summary-dates">
              <div>
                <span>Check In</span>
                <strong>{formatDate(checkIn)}</strong>
              </div>
              <div className="summary-badge">{nights} Night{nights > 1 ? 's' : ''}</div>
              <div>
                <span>Check Out</span>
                <strong>{formatDate(checkOut)}</strong>
              </div>
            </div>
            {room && (
              <div className="summary-room">
                <img src={room.image_url} alt={room.name} />
                <div>
                  <strong>{room.name}</strong>
                  <span>₹{room.price_per_night.toLocaleString('en-IN')} × {nights} nights</span>
                </div>
              </div>
            )}
            <div className="summary-costs">
              <div className="cost-row">
                <span>Room Charges</span>
                <span>₹{baseTotal.toLocaleString('en-IN')}</span>
              </div>
              {discount > 0 && (
                <div className="cost-row discount-row">
                  <span>Discount ({promoCode})</span>
                  <span>−₹{discount.toFixed(0)}</span>
                </div>
              )}
              <div className="cost-row">
                <span>GST (12%)</span>
                <span>₹{taxes.toLocaleString('en-IN')}</span>
              </div>
              <div className="cost-row grand">
                <span>Grand Total</span>
                <span>₹{grandTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          <div className="policy-mini-card">
            <h4>Cancellation Policy</h4>
            <ul>
              <li>Free cancellation up to 24 hours before check-in</li>
              <li>50% charge within 24 hours</li>
              <li>No refund for no-shows</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
