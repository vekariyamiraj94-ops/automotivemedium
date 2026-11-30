import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, Shield, CalendarCheck } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavClick = (anchor) => {
    setMobileMenuOpen(false);
    if (location.pathname !== '/') {
      navigate('/' + anchor);
    } else {
      const el = document.querySelector(anchor);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        window.history.pushState(null, '', anchor);
      }
    }
  };

  return (
    <header className="public-header">
      <div className="public-nav-container">
        {/* Brand Logo with Custom Aerodynamic Sports Car Emblem */}
        <Link to="/" className="public-brand" onClick={() => handleNavClick('#home')}>
          <BrandLogo variant="full" size="md" />
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="public-nav-links">
          <button className="public-nav-item" onClick={() => handleNavClick('#home')}>
            Home
          </button>
          <button className="public-nav-item" onClick={() => handleNavClick('#services')}>
            Our Services
          </button>
          <button className="public-nav-item" onClick={() => handleNavClick('#about')}>
            About Us
          </button>
          <button className="public-nav-item" onClick={() => handleNavClick('#why-us')}>
            Why Choose Us
          </button>
          <button className="public-nav-item" onClick={() => handleNavClick('#contact')}>
            Contact Us
          </button>
        </nav>

        {/* Right CTA Actions */}
        <div className="public-header-actions">
          <button
            className="btn btn-primary public-book-btn"
            onClick={() => handleNavClick('#book-service')}
          >
            <CalendarCheck size={16} />
            <span>Book a Service</span>
          </button>

          {/* Dedicated Admin Login Button */}
          <Link to="/admin/login" className="public-admin-btn" title="Workshop Staff & Admin Access">
            <Shield size={15} color="#f97316" />
            <span>Admin Login</span>
          </Link>

          {/* Mobile Menu Toggle Button */}
          <button
            className="public-mobile-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Slide-Down Menu */}
      {mobileMenuOpen && (
        <div className="public-mobile-menu">
          <button className="public-mobile-item" onClick={() => handleNavClick('#home')}>
            Home
          </button>
          <button className="public-mobile-item" onClick={() => handleNavClick('#services')}>
            Our Services
          </button>
          <button className="public-mobile-item" onClick={() => handleNavClick('#about')}>
            About Us
          </button>
          <button className="public-mobile-item" onClick={() => handleNavClick('#why-us')}>
            Why Choose Us
          </button>
          <button className="public-mobile-item" onClick={() => handleNavClick('#contact')}>
            Contact Us
          </button>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '16px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
            <button
              className="btn btn-primary public-book-btn"
              style={{ justifyContent: 'center' }}
              onClick={() => handleNavClick('#book-service')}
            >
              <CalendarCheck size={16} />
              <span>Book a Service</span>
            </button>
            <Link
              to="/admin/login"
              className="public-admin-btn"
              style={{ justifyContent: 'center', width: '100%' }}
              onClick={() => setMobileMenuOpen(false)}
            >
              <Shield size={16} color="#f97316" />
              <span>Admin Login</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
