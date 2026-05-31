import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { api } from '../api';
import './Home.css';

export default function Home() {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const [checkIn, setCheckIn] = useState(today);
  const [checkOut, setCheckOut] = useState(tomorrow);

  const nights = Math.max(1, Math.ceil((new Date(checkOut) - new Date(checkIn)) / 86400000));

  const searchRooms = async () => {
    setLoading(true);
    try {
      const data = await api.getRooms({ checkIn, checkOut });
      setRooms(data.rooms);
      setSearched(true);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { searchRooms(); }, []);

  const handleCheckInChange = (val) => {
    setCheckIn(val);
    const d = new Date(val);
    d.setDate(d.getDate() + 1);
    if (new Date(checkOut) <= new Date(val)) {
      setCheckOut(d.toISOString().split('T')[0]);
    }
  };

  const bookRoom = (room) => {
    navigate(`/booking?roomId=${room.id}&checkIn=${checkIn}&checkOut=${checkOut}&nights=${nights}`);
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  return (
    <div className="home-page">
      <Header />

      {/* Hero */}
      <section className="hero">
        <div className="hero-overlay" />
        <div className="hero-content container">
          <p className="hero-tag">Boutique Serviced Suites</p>
          <h2 className="hero-title">Stay in the Heart<br />of Bangalore</h2>
          <p className="hero-desc">Refined comfort · Premium amenities · Central location</p>
        </div>
      </section>

      {/* Search Bar */}
      <div className="search-bar-wrap">
        <div className="search-bar container">
          <div className="search-field">
            <label>CHECK IN</label>
            <input type="date" value={checkIn} min={today} onChange={e => handleCheckInChange(e.target.value)} />
          </div>
          <div className="search-divider" />
          <div className="search-field">
            <label>CHECK OUT</label>
            <input type="date" value={checkOut} min={checkIn} onChange={e => setCheckOut(e.target.value)} />
          </div>
          <div className="search-divider" />
          <div className="search-field nights-field">
            <label>DURATION</label>
            <span>{nights} {nights === 1 ? 'Night' : 'Nights'}</span>
          </div>
          <button className="btn-primary search-btn" onClick={searchRooms}>
            {loading ? '...' : 'Check Availability'}
          </button>
        </div>
      </div>

      {/* Rooms */}
      <section className="rooms-section container" id="rooms">
        {searched && (
          <div className="rooms-header">
            <h2>Available Rooms</h2>
            <p>{formatDate(checkIn)} → {formatDate(checkOut)} · {nights} {nights === 1 ? 'night' : 'nights'}</p>
          </div>
        )}

        {loading ? (
          <div className="loader"><div className="spinner" /><span>Checking availability...</span></div>
        ) : (
          <div className="rooms-grid">
            {rooms.map(room => (
              <div key={room.id} className={`room-card ${!room.available ? 'unavailable' : ''}`}>
                <div className="room-img-wrap">
                  <img src={room.image_url} alt={room.name} />
                  {!room.available && <div className="unavailable-badge">Not Available</div>}
                  <div className="room-type-badge">{room.type}</div>
                </div>
                <div className="room-body">
                  <div className="room-info">
                    <h3>{room.name}</h3>
                    <p>{room.description}</p>
                    <div className="room-amenities">
                      {room.amenities.slice(0, 4).map(a => (
                        <span key={a} className="amenity-tag">{a}</span>
                      ))}
                      {room.amenities.length > 4 && <span className="amenity-tag">+{room.amenities.length - 4} more</span>}
                    </div>
                  </div>
                  <div className="room-footer">
                    <div className="room-price">
                      <span className="price-amount">₹{room.price_per_night.toLocaleString('en-IN')}</span>
                      <span className="price-per"> / night</span>
                      {nights > 1 && (
                        <div className="price-total">₹{(room.price_per_night * nights).toLocaleString('en-IN')} total</div>
                      )}
                    </div>
                    <button
                      className="btn-primary"
                      disabled={!room.available}
                      onClick={() => bookRoom(room)}
                    >
                      {room.available ? 'Book Now' : 'Unavailable'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Facilities */}
      <section className="facilities-section" id="facilities">
        <div className="container">
          <h2>Our Facilities</h2>
          <div className="facilities-grid">
            {[
              { icon: '📶', title: 'High-Speed WiFi', desc: 'Complimentary fiber internet throughout the property' },
              { icon: '🍳', title: 'In-Suite Kitchen', desc: 'Fully equipped kitchenettes in select suites' },
              { icon: '🧹', title: 'Daily Housekeeping', desc: 'Professional cleaning service every morning' },
              { icon: '🅿️', title: 'Free Parking', desc: 'Secure covered parking for all guests' },
              { icon: '🏋️', title: 'Fitness Center', desc: 'Modern gym with cardio and strength equipment' },
              { icon: '🛎', title: '24/7 Concierge', desc: 'Round-the-clock assistance for all your needs' },
            ].map(f => (
              <div key={f.title} className="facility-card">
                <span className="facility-icon">{f.icon}</span>
                <h4>{f.title}</h4>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Location */}
      <section className="location-section" id="location">
        <div className="container">
          <h2>Our Location</h2>
          <div className="location-content">
            <div className="location-text">
              <p className="location-address">📍 Boutique Serviced Suites 1/3,<br />Bangalore, Karnataka, India</p>
              <ul className="location-list">
                <li>5 min from MG Road Metro Station</li>
                <li>15 min from Kempegowda International Airport (via cab)</li>
                <li>Walking distance to Brigade Road & Koramangala</li>
                <li>Close to major IT Parks and Business Districts</li>
              </ul>
            </div>
            <div className="location-map">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3887.9876!2d77.5945!3d12.9716!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTLCsDU4JzE3LjgiTiA3N8KwMzUnNDAuMiJF!5e0!3m2!1sen!2sin!4v1234567890"
                allowFullScreen="" loading="lazy"
                title="Hotel Location"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="site-footer">
        <div className="container">
          <p>© 2026 Trinity Suites Bangalore. All rights reserved.</p>
          <p><a href="/admin">Admin Login</a></p>
        </div>
      </footer>
    </div>
  );
}
