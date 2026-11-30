import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Shield, Phone, Mail, MapPin, Heart, ChevronRight } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import api from '../../services/api';

export default function Footer() {
  const [centre, setCentre] = useState(null);

  useEffect(() => {
    api
      .get('/service-centres')
      .then((res) => {
        const data = res.data || res;
        if (Array.isArray(data) && data.length > 0) {
          setCentre(data[0]);
        }
      })
      .catch(() => {});
  }, []);
  const scrollTo = (id) => {
    const el = document.querySelector(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      window.history.pushState(null, '', id);
    }
  };

  return (
    <footer className="public-footer">
      <div className="public-container">
        <div className="footer-grid">
          {/* Brand Info with Custom Aerodynamic Sports Car Logo */}
          <div className="footer-col brand-col">
            <div className="public-brand" style={{ marginBottom: '14px' }}>
              <BrandLogo variant="full" size="md" />
            </div>
            <p className="footer-about-text">
              India's premier multi-brand automotive care and repair ecosystem. Dealership-grade maintenance, certified master technicians, and genuine OEM spare parts warranty.
            </p>
            <div className="footer-admin-tag">
              <Link to="/admin/login" className="footer-admin-link">
                <Shield size={14} />
                <span>Admin & Staff Portal Login</span>
              </Link>
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer-col">
            <h4>Quick Navigation</h4>
            <ul className="footer-links">
              <li>
                <button onClick={() => scrollTo('#home')}>
                  <ChevronRight size={13} />
                  <span>Home</span>
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('#services')}>
                  <ChevronRight size={13} />
                  <span>Our Services</span>
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('#about')}>
                  <ChevronRight size={13} />
                  <span>About Us</span>
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('#why-us')}>
                  <ChevronRight size={13} />
                  <span>Why Choose Us</span>
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('#book-service')}>
                  <ChevronRight size={13} />
                  <span>Book Service Intake</span>
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('#contact')}>
                  <ChevronRight size={13} />
                  <span>Workshop Contacts</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Services Quick Links */}
          <div className="footer-col">
            <h4>Car Services</h4>
            <ul className="footer-links">
              <li>
                <button onClick={() => scrollTo('#services')}>
                  <ChevronRight size={13} />
                  <span>General & Periodic Service</span>
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('#services')}>
                  <ChevronRight size={13} />
                  <span>Engine & Transmission Overhaul</span>
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('#services')}>
                  <ChevronRight size={13} />
                  <span>Car AC Gas & Compressor Fix</span>
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('#services')}>
                  <ChevronRight size={13} />
                  <span>Brake Pads & 3D Alignment</span>
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('#services')}>
                  <ChevronRight size={13} />
                  <span>Battery & Tyre Replacement</span>
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('#services')}>
                  <ChevronRight size={13} />
                  <span>Denting, Painting & Ceramic PPF</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Workshop Contact */}
          <div className="footer-col">
            <h4>Contact Workshop</h4>
            <div className="footer-contact-items">
              <div className="footer-contact-line">
                <MapPin size={16} color="#38bdf8" />
                <span>
                  {centre?.address
                    ? `${centre.address}${centre.city ? ', ' + centre.city : ''}`
                    : 'Near Iskcon Cross Roads, SG Highway, Ahmedabad, Gujarat'}
                </span>
              </div>
              <div className="footer-contact-line">
                <Phone size={16} color="#38bdf8" />
                <span>{centre?.phone || '+91 98200 11223'}</span>
              </div>
              <div className="footer-contact-line">
                <Mail size={16} color="#38bdf8" />
                <span>{centre?.email || 'workshop@automotivemedium.com'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="footer-bottom-bar">
          <p>© {new Date().getFullYear()} Automotivemedium Multi-Brand Car Service. All Rights Reserved.</p>
          <div className="footer-bottom-links">
            <Link to="/admin/login">Authorized Admin Login</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
