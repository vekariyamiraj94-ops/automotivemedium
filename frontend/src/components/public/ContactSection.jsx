import React, { useState, useEffect } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2, ShieldAlert, MessageSquare } from 'lucide-react';
import api from '../../services/api';

export default function ContactSection() {
  const [centres, setCentres] = useState([]);
  const [selectedCentre, setSelectedCentre] = useState(null);
  const [messageSent, setMessageSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [contactForm, setContactForm] = useState({
    name: '',
    phone: '',
    email: '',
    message: '',
  });

  useEffect(() => {
    api
      .get('/service-centres')
      .then((res) => {
        if (res.data && Array.isArray(res.data) && res.data.length > 0) {
          setCentres(res.data);
          setSelectedCentre(res.data[0]);
        }
      })
      .catch((err) => console.error('Error fetching service centres:', err));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanPhone = (contactForm.phone || '').replace(/[^0-9]/g, '');
    if (cleanPhone.length !== 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }

    try {
      setSubmitting(true);
      await api.post('/inquiries', {
        name: contactForm.name.trim(),
        phone: contactForm.phone.trim(),
        email: contactForm.email.trim(),
        message: contactForm.message.trim(),
        serviceCentre: selectedCentre?._id || null,
        serviceCentreName: activeCentre.name || '',
      });

      setMessageSent(true);
      setContactForm({ name: '', phone: '', email: '', message: '' });
    } catch (err) {
      setErrorMsg(err.message || 'Failed to submit inquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const activeCentre = selectedCentre || {
    name: 'Automotivemedium Central Service Centre',
    city: 'Ahmedabad',
    address: 'Near Iskcon Cross Roads, SG Highway',
    phone: '+91 98200 11223',
    email: 'workshop@automotivemedium.com',
  };

  return (
    <>
      {/* Customer Inquiry Form Section (#inquiry) */}
      <section id="inquiry" className="public-inquiry-section" style={{ padding: '90px 0 60px', background: '#090e17' }}>
        <div className="public-container">
          <div className="section-header text-center">
            <div
              className="section-badge"
              style={{
                background: 'rgba(249, 115, 22, 0.12)',
                borderColor: 'rgba(249, 115, 22, 0.3)',
                color: '#f97316',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 14px',
                borderRadius: '999px',
                fontSize: '12px',
                fontWeight: '700',
                marginBottom: '12px',
              }}
            >
              <MessageSquare size={13} color="#f97316" />
              <span>Customer Inquiries & Support</span>
            </div>
            <h2 className="section-title">
              Have Questions? <span style={{ color: '#f97316' }}>Send An Inquiry</span>
            </h2>
            <p className="section-subtitle">
              Ask our certified advisors about custom repairs, insurance quotes, or warranty claims.
            </p>
          </div>

          <div style={{ maxWidth: '720px', margin: '0 auto' }}>
            <div className="contact-form-card">
              <h3>Send Workshop Inquiry</h3>
              <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '20px' }}>
                Have questions regarding custom vehicle repairs or insurance estimates? Write to our service advisors:
              </p>

              {messageSent ? (
                <div className="contact-sent-success">
                  <CheckCircle2 size={32} color="#10b981" />
                  <h4>Inquiry Received!</h4>
                  <p>A service advisor from {activeCentre.name} will call you within 30 minutes.</p>
                  <button
                    className="btn btn-secondary btn-sm"
                    style={{ marginTop: '14px' }}
                    onClick={() => setMessageSent(false)}
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="contact-form">
                  {errorMsg && (
                    <div
                      style={{
                        background: 'rgba(239, 68, 68, 0.15)',
                        border: '1px solid rgba(239, 68, 68, 0.3)',
                        color: '#f87171',
                        padding: '10px 14px',
                        borderRadius: '8px',
                        fontSize: '13px',
                        marginBottom: '16px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <ShieldAlert size={16} />
                      <span>{errorMsg}</span>
                    </div>
                  )}
                  <div className="form-group">
                    <label>Your Name *</label>
                    <input
                      type="text"
                      required
                      className="form-control"
                      placeholder="e.g. Rahul Sharma"
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div className="form-group">
                      <label>Mobile Number *</label>
                      <input
                        type="tel"
                        required
                        maxLength={10}
                        className="form-control"
                        placeholder="10-digit phone"
                        value={contactForm.phone}
                        onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value.replace(/[^0-9]/g, '') })}
                      />
                    </div>
                    <div className="form-group">
                      <label>Email Address</label>
                      <input
                        type="email"
                        className="form-control"
                        placeholder="e.g. rahul@example.com"
                        value={contactForm.email}
                        onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Service Inquiry or Question *</label>
                    <textarea
                      required
                      rows={4}
                      className="form-control"
                      placeholder="Describe your car model, current issue, or requested repair package..."
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn btn-primary"
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    {submitting ? (
                      <span className="spinner-sm"></span>
                    ) : (
                      <>
                        <Send size={15} />
                        <span>Submit Inquiry</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Workshop Contact Details & Locations Section (#contact) */}
      <section id="contact" className="public-contact-section" style={{ padding: '60px 0 90px', background: '#070b12', borderTop: '1px solid rgba(255, 255, 255, 0.05)' }}>
        <div className="public-container">
          <div className="section-header text-center">
            <div className="section-badge">
              <MapPin size={13} color="#38bdf8" />
              <span>Workshop Network & Support</span>
            </div>
            <h2 className="section-title">
              Visit Our Workshops or <span style={{ color: '#38bdf8' }}>Get In Touch</span>
            </h2>
            <p className="section-subtitle">
              Direct workshop contact details, bay locations and customer support.
            </p>
          </div>

          <div style={{ maxWidth: '820px', margin: '0 auto' }}>
            <div className="contact-info-card">
              <h3>{activeCentre.name || 'Central Workshop Facility'}</h3>
              <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '20px' }}>
                Direct address, telephone line and certified bay workshop hours:
              </p>

              {centres.length > 1 && (
                <div className="centre-selector">
                  {centres.map((c) => (
                    <button
                      key={c._id || c.code}
                      className={`centre-chip ${activeCentre._id === c._id ? 'active' : ''}`}
                      onClick={() => setSelectedCentre(c)}
                    >
                      <span>{c.city} - {c.name}</span>
                    </button>
                  ))}
                </div>
              )}

              <div className="contact-details-list">
                <div className="contact-item">
                  <div className="contact-icon">
                    <MapPin size={20} color="#38bdf8" />
                  </div>
                  <div>
                    <strong>Workshop Address</strong>
                    <p>{activeCentre.address}, {activeCentre.city}</p>
                  </div>
                </div>

                <div className="contact-item">
                  <div className="contact-icon">
                    <Phone size={20} color="#38bdf8" />
                  </div>
                  <div>
                    <strong>Phone Number</strong>
                    <p>
                      <a href={`tel:${activeCentre.phone}`} style={{ color: '#38bdf8' }}>
                        {activeCentre.phone}
                      </a>
                    </p>
                  </div>
                </div>

                <div className="contact-item">
                  <div className="contact-icon">
                    <Mail size={20} color="#38bdf8" />
                  </div>
                  <div>
                    <strong>Email Address</strong>
                    <p>
                      <a href={`mailto:${activeCentre.email}`} style={{ color: '#38bdf8' }}>
                        {activeCentre.email}
                      </a>
                    </p>
                  </div>
                </div>

                <div className="contact-item">
                  <div className="contact-icon">
                    <Clock size={20} color="#38bdf8" />
                  </div>
                  <div>
                    <strong>Business Hours</strong>
                    <p>Monday – Saturday: 8:30 AM – 7:30 PM</p>
                    <p style={{ fontSize: '12px', color: '#94a3b8' }}>Sunday: Emergency Breakdown & Pickups Only</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
