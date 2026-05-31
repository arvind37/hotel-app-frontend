import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Header.css';

export default function Header() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="header-top container">
        <div className="brand" onClick={() => navigate('/')}>
          <span className="brand-icon">🏨</span>
          <div>
            <h1 className="brand-name">Trinity Suites</h1>
            <p className="brand-sub">Boutique Serviced Suites · Bangalore</p>
          </div>
        </div>
        <nav className={`header-nav ${menuOpen ? 'open' : ''}`}>
          <a href="#rooms">Rooms</a>
          <a href="#facilities">Facilities</a>
          <a href="#location">Location</a>
          <Link to="/manage" className="nav-manage">Manage Booking</Link>
        </nav>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>
    </header>
  );
}
