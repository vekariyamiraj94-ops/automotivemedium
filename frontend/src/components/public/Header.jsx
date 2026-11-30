import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, Shield, CalendarCheck } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.pathname !== '/') {
      setActiveSection('');
      return;
    }

    const sectionElements = [
      { id: 'home', nav: 'home' },
      { id: 'services', nav: 'services' },
      { id: 'about', nav: 'about' },
      { id: 'why-us', nav: 'why-us' },
      { id: 'book-service', nav: 'why-us' },
      { id: 'inquiry', nav: 'inquiry' },
      { id: 'contact', nav: 'contact' },
    ];

    const handleScroll = () => {
      // Top of page
      if (window.scrollY < 120) {
        setActiveSection('home');
        return;
      }

      // Reached near bottom of page
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 70) {
        setActiveSection('contact');
        return;
      }

      // Detect current section in viewport with fixed header offset
      const scrollPos = window.scrollY + 200;
      let matched = 'home';

      for (const s of sectionElements) {
        const el = document.getElementById(s.id);
        if (el && scrollPos >= el.offsetTop) {
          matched = s.nav;
        }
      }

      setActiveSection(matched);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [location.pathname]);

  const handleNavClick = (anchor) => {
    setMobileMenuOpen(false);
    const sec = anchor.replace('#', '');
    if (sec) {
      setActiveSection(sec === 'book-service' ? 'why-us' : sec);
    }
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

        {/* Desktop Navigation Links with Active Scrollspy Focus */}
        <nav className="public-nav-links">
          <button
            className={`public-nav-item ${activeSection === 'home' ? 'active' : ''}`}
            onClick={() => handleNavClick('#home')}
          >
            Home
          </button>
          <button
            className={`public-nav-item ${activeSection === 'services' ? 'active' : ''}`}
            onClick={() => handleNavClick('#services')}
          >
            Our Services
          </button>
          <button
            className={`public-nav-item ${activeSection === 'about' ? 'active' : ''}`}
            onClick={() => handleNavClick('#about')}
          >
            About Us
          </button>
          <button
            className={`public-nav-item ${activeSection === 'why-us' ? 'active' : ''}`}
            onClick={() => handleNavClick('#why-us')}
          >
            Why Choose Us
          </button>
          <button
            className={`public-nav-item ${activeSection === 'inquiry' ? 'active' : ''}`}
            onClick={() => handleNavClick('#inquiry')}
          >
            Inquiry
          </button>
          <button
            className={`public-nav-item ${activeSection === 'contact' ? 'active' : ''}`}
            onClick={() => handleNavClick('#contact')}
          >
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

      {/* Mobile Slide-Down Menu with Active Focus */}
      {mobileMenuOpen && (
        <div className="public-mobile-menu">
          <button
            className={`public-mobile-item ${activeSection === 'home' ? 'active' : ''}`}
            onClick={() => handleNavClick('#home')}
          >
            Home
          </button>
          <button
            className={`public-mobile-item ${activeSection === 'services' ? 'active' : ''}`}
            onClick={() => handleNavClick('#services')}
          >
            Our Services
          </button>
          <button
            className={`public-mobile-item ${activeSection === 'about' ? 'active' : ''}`}
            onClick={() => handleNavClick('#about')}
          >
            About Us
          </button>
          <button
            className={`public-mobile-item ${activeSection === 'why-us' ? 'active' : ''}`}
            onClick={() => handleNavClick('#why-us')}
          >
            Why Choose Us
          </button>
          <button
            className={`public-mobile-item ${activeSection === 'inquiry' ? 'active' : ''}`}
            onClick={() => handleNavClick('#inquiry')}
          >
            Inquiry
          </button>
          <button
            className={`public-mobile-item ${activeSection === 'contact' ? 'active' : ''}`}
            onClick={() => handleNavClick('#contact')}
          >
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
