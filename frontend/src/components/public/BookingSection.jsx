import React, { useState, useEffect, useRef } from 'react';
import {
  CalendarCheck,
  User,
  Phone,
  Car,
  Hash,
  Calendar,
  Wrench,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import api from '../../services/api';

const DEFAULT_SERVICES = [
  'General Service',
  'Basic Service',
  'Comprehensive Service',
  'Engine Oil Change',
  'Oil Filter Replacement',
  'Air Filter Replacement',
  'AC Service',
  'Brake Service',
  'Tyre Replacement',
  'Battery Service',
  'Car Washing',
  'Denting & Painting',
  'Wheel Alignment',
  'Other Services',
];

export default function BookingSection({ preselectedService }) {
  const [formData, setFormData] = useState({
    customerName: '',
    phoneNumber: '',
    vehicleName: '',
    vehicleNumber: '',
    bookingDate: new Date().toISOString().split('T')[0],
    serviceType: preselectedService || 'General Service',
  });

  useEffect(() => {
    if (preselectedService) {
      setFormData((prev) => ({ ...prev, serviceType: preselectedService }));
    }
  }, [preselectedService]);

  // Autocomplete State
  const [activeField, setActiveField] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState({ type: '', message: '' });
  const [bookingSuccessData, setBookingSuccessData] = useState(null);

  const debounceTimerRef = useRef(null);
  const formRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (formRef.current && !formRef.current.contains(e.target)) {
        setActiveField(null);
        setHighlightedIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const triggerAutocomplete = (field, value) => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    const trimmed = (value || '').trim();
    if (!trimmed || trimmed.length < 1) {
      setSuggestions([]);
      setActiveField(null);
      setHighlightedIndex(-1);
      return;
    }
    setActiveField(field);
    setHighlightedIndex(-1);
    setLoadingSuggestions(true);

    debounceTimerRef.current = setTimeout(async () => {
      try {
        const params = { field, query: trimmed };
        const res = await api.get('/bookings/autocomplete', { params });
        const list = Array.isArray(res.data) ? res.data : [];
        const normalized = list.map((item) =>
          typeof item === 'string' ? { value: item } : item
        );
        setSuggestions(normalized);
      } catch (err) {
        console.error('Autocomplete fetch error:', err);
        setSuggestions([]);
      } finally {
        setLoadingSuggestions(false);
      }
    }, 300);
  };

  const handleSelectSuggestion = (field, value) => {
    if (!value) return;
    setFormData((prev) => {
      switch (field) {
        case 'customer':
          return { ...prev, customerName: value };
        case 'phone':
          return { ...prev, phoneNumber: value };
        case 'vehicle':
          return { ...prev, vehicleName: value };
        case 'plate':
          return { ...prev, vehicleNumber: value.toUpperCase() };
        case 'service':
          return { ...prev, serviceType: value };
        default:
          return prev;
      }
    });
    setActiveField(null);
    setSuggestions([]);
    setHighlightedIndex(-1);
  };

  const handleKeyDown = (e, field) => {
    if (activeField !== field) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (suggestions.length > 0) {
        setHighlightedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (suggestions.length > 0) {
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
      }
    } else if (e.key === 'Enter') {
      if (highlightedIndex >= 0 && highlightedIndex < suggestions.length) {
        e.preventDefault();
        handleSelectSuggestion(field, suggestions[highlightedIndex].value);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setActiveField(null);
      setHighlightedIndex(-1);
    }
  };

  const renderHighlight = (text, query) => {
    if (!text) return '';
    if (!query) return text;
    const str = String(text);
    const q = String(query).trim();
    if (!q) return str;
    const idx = str.toLowerCase().indexOf(q.toLowerCase());
    if (idx === -1) return str;
    return (
      <span>
        {str.substring(0, idx)}
        <span className="autocomplete-highlight">{str.substring(idx, idx + q.length)}</span>
        {str.substring(idx + q.length)}
      </span>
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.customerName.trim()) {
      setAlert({ type: 'error', message: 'Customer Name is required.' });
      return;
    }
    const cleanPhone = formData.phoneNumber.replace(/[^0-9]/g, '');
    if (!cleanPhone || cleanPhone.length !== 10) {
      setAlert({
        type: 'error',
        message: 'Phone Number must be a valid 10-digit Indian mobile number (e.g. 9876543210).',
      });
      return;
    }
    if (!formData.vehicleName.trim()) {
      setAlert({ type: 'error', message: 'Vehicle Name is required (e.g. Swift, Creta, Nexon).' });
      return;
    }
    if (!formData.vehicleNumber.trim()) {
      setAlert({ type: 'error', message: 'Vehicle Number Plate is required (e.g. GJ01AB1234).' });
      return;
    }
    if (!formData.bookingDate) {
      setAlert({ type: 'error', message: 'Please select a Booking Date.' });
      return;
    }

    try {
      setSubmitting(true);
      setAlert({ type: '', message: '' });

      const payload = {
        customerName: formData.customerName.trim(),
        phoneNumber: cleanPhone,
        vehicleName: formData.vehicleName.trim(),
        vehicleNumber: formData.vehicleNumber.trim().toUpperCase(),
        bookingDate: formData.bookingDate,
        serviceType: formData.serviceType || 'General Service',
      };

      const res = await api.post('/bookings', payload);

      // Handle both axios-unwrapped response (res.success, res.data) and standard response
      const bookingRecord = res?.data || res;
      const isSuccess =
        res?.success === true ||
        res?.data?.success === true ||
        res?.status === 201 ||
        Boolean(bookingRecord?._id) ||
        Boolean(bookingRecord?.customerName);

      if (isSuccess) {
        setBookingSuccessData({
          customerName: bookingRecord.customerName || payload.customerName,
          phoneNumber: cleanPhone,
          vehicleName: bookingRecord.vehicleName || payload.vehicleName,
          vehicleNumber: bookingRecord.vehicleNumber || payload.vehicleNumber,
          bookingDate: bookingRecord.bookingDate || bookingRecord.scheduledDate || payload.bookingDate,
          serviceType: bookingRecord.serviceType || payload.serviceType,
        });

        // Reset form
        setFormData({
          customerName: '',
          phoneNumber: '',
          vehicleName: '',
          vehicleNumber: '',
          bookingDate: new Date().toISOString().split('T')[0],
          serviceType: 'General Service',
        });

        // Smooth scroll to confirmation view
        setTimeout(() => {
          const target = document.getElementById('book-service');
          if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 80);
      } else {
        setAlert({
          type: 'error',
          message: res?.message || 'Booking submission could not be completed. Please try again.',
        });
      }
    } catch (err) {
      console.error('Customer booking submission error:', err);
      setAlert({
        type: 'error',
        message: err.response?.data?.message || err.message || 'Booking submission failed. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="book-service" className="public-booking-section">
      <div className="public-container">
        <div className="booking-card-wrapper">
          <div className="booking-card-header text-center">
            <div className="section-badge">
              <CalendarCheck size={13} color="#38bdf8" />
              <span>Instant Workshop Intake Schedule</span>
            </div>
            <h2 className="section-title">
              Book Your Car <span style={{ color: '#38bdf8' }}>Service Intake</span>
            </h2>
            <p className="section-subtitle">
              Quick 6-field booking. Enter your details below to schedule your vehicle service with certified multi-brand mechanics.
            </p>
          </div>

          {/* Alert Message */}
          {alert.message && (
            <div
              style={{
                maxWidth: '680px',
                margin: '0 auto 20px',
                padding: '12px 18px',
                borderRadius: '8px',
                background: alert.type === 'error' ? '#fef2f2' : '#ecfdf5',
                color: alert.type === 'error' ? '#991b1b' : '#065f46',
                border: `1px solid ${alert.type === 'error' ? '#fecaca' : '#a7f3d0'}`,
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                fontSize: '13.5px',
                fontWeight: '500',
              }}
            >
              {alert.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
              <span>{alert.message}</span>
            </div>
          )}

          {/* Booking Confirmation Dialog */}
          {bookingSuccessData && (
            <div className="booking-success-box">
              <div className="success-icon-wrap">
                <CheckCircle2 size={38} color="#10b981" />
              </div>

              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: 'rgba(16, 185, 129, 0.15)',
                  border: '1px solid rgba(16, 185, 129, 0.35)',
                  color: '#10b981',
                  borderRadius: '20px',
                  padding: '5px 16px',
                  fontSize: '12px',
                  fontWeight: '700',
                  marginBottom: '14px',
                  letterSpacing: '0.4px',
                }}
              >
                <Sparkles size={13} color="#10b981" />
                <span>BOOKING CONFIRMED • बुकिंग कन्फर्म हो गई है</span>
              </div>

              <h3 style={{ fontSize: '26px', fontWeight: '800', color: '#ffffff', marginBottom: '8px' }}>
                Your Service Booking is Confirmed!
              </h3>
              <p style={{ color: '#cbd5e1', fontSize: '14.5px', maxWidth: '520px', margin: '0 auto 20px', lineHeight: '1.6' }}>
                Aapki car service booking successfully confirm ho gayi hai. Our master mechanic and service advisor will contact you on <strong>+91 {bookingSuccessData.phoneNumber}</strong>.
              </p>
              
              <div className="booking-ticket-summary">
                <div className="ticket-item">
                  <span>Customer Name:</span>
                  <strong>{bookingSuccessData.customerName}</strong>
                </div>
                <div className="ticket-item">
                  <span>Contact Mobile:</span>
                  <strong>+91 {bookingSuccessData.phoneNumber}</strong>
                </div>
                <div className="ticket-item">
                  <span>Vehicle &amp; Number Plate:</span>
                  <strong>{bookingSuccessData.vehicleName} ({bookingSuccessData.vehicleNumber})</strong>
                </div>
                <div className="ticket-item">
                  <span>Scheduled Date:</span>
                  <strong>{new Date(bookingSuccessData.bookingDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</strong>
                </div>
                <div className="ticket-item">
                  <span>Selected Service:</span>
                  <strong style={{ color: '#f97316' }}>{bookingSuccessData.serviceType}</strong>
                </div>
                <div className="ticket-item" style={{ borderTop: '1px dashed rgba(255, 255, 255, 0.15)', paddingTop: '10px', marginTop: '4px' }}>
                  <span>Booking Status:</span>
                  <strong style={{ color: '#10b981', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <CheckCircle2 size={15} /> Confirmed (Active Intake)
                  </strong>
                </div>
              </div>

              <div style={{ marginTop: '24px', display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setBookingSuccessData(null)}
                >
                  <CalendarCheck size={16} />
                  <span>Book Another Car Service</span>
                </button>
              </div>
            </div>
          )}

          {/* Form with Exactly 6 Fields */}
          {!bookingSuccessData && (
            <form ref={formRef} onSubmit={handleSubmit} className="public-booking-form">
              <div className="booking-form-grid">
                {/* Field 1: Customer Name */}
                <div className="form-group autocomplete-wrapper">
                  <label>
                    Customer Name <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <div className="input-with-icon">
                    <User size={15} className="input-icon" />
                    <input
                      type="text"
                      required
                      autoComplete="off"
                      className="form-control"
                      placeholder="e.g. Miraj Vekariya"
                      value={formData.customerName}
                      onFocus={() => {
                        if (formData.customerName.trim().length > 0) {
                          triggerAutocomplete('customer', formData.customerName);
                        }
                      }}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormData({ ...formData, customerName: val });
                        triggerAutocomplete('customer', val);
                      }}
                      onKeyDown={(e) => handleKeyDown(e, 'customer')}
                    />
                  </div>

                  {activeField === 'customer' && (
                    <div className="autocomplete-dropdown" role="listbox">
                      {loadingSuggestions ? (
                        <div className="autocomplete-loading">
                          <Loader2 size={13} className="spin" />
                          <span>Searching customer records...</span>
                        </div>
                      ) : suggestions.length > 0 ? (
                        suggestions.map((item, idx) => (
                          <div
                            key={item.value + idx}
                            role="option"
                            className={`autocomplete-item ${highlightedIndex === idx ? 'active' : ''}`}
                            onMouseEnter={() => setHighlightedIndex(idx)}
                            onMouseDown={(e) => {
                              e.preventDefault();
                              handleSelectSuggestion('customer', item.value);
                            }}
                          >
                            <div className="autocomplete-single-value">
                              <User size={13} color="#38bdf8" />
                              <span>{renderHighlight(item.value, formData.customerName)}</span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="autocomplete-empty">No matching results found</div>
                      )}
                    </div>
                  )}
                </div>

                {/* Field 2: Phone Number */}
                <div className="form-group autocomplete-wrapper">
                  <label>
                    Phone Number <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <div className="input-with-icon">
                    <Phone size={15} className="input-icon" />
                    <input
                      type="tel"
                      required
                      autoComplete="off"
                      maxLength={10}
                      className="form-control"
                      placeholder="10-digit mobile (e.g. 9876543210)"
                      value={formData.phoneNumber}
                      onFocus={() => {
                        if (formData.phoneNumber.trim().length > 0) {
                          triggerAutocomplete('phone', formData.phoneNumber);
                        }
                      }}
                      onChange={(e) => {
                        const val = e.target.value.replace(/[^0-9]/g, '');
                        setFormData({ ...formData, phoneNumber: val });
                        triggerAutocomplete('phone', val);
                      }}
                      onKeyDown={(e) => handleKeyDown(e, 'phone')}
                    />
                  </div>

                  {activeField === 'phone' && (
                    <div className="autocomplete-dropdown" role="listbox">
                      {loadingSuggestions ? (
                        <div className="autocomplete-loading">
                          <Loader2 size={13} className="spin" />
                          <span>Searching registered numbers...</span>
                        </div>
                      ) : suggestions.length > 0 ? (
                        suggestions.map((item, idx) => (
                          <div
                            key={item.value + idx}
                            role="option"
                            className={`autocomplete-item ${highlightedIndex === idx ? 'active' : ''}`}
                            onMouseEnter={() => setHighlightedIndex(idx)}
                            onMouseDown={(e) => {
                              e.preventDefault();
                              handleSelectSuggestion('phone', item.value);
                            }}
                          >
                            <div className="autocomplete-single-value">
                              <Phone size={13} color="#38bdf8" />
                              <span>{renderHighlight(item.value, formData.phoneNumber)}</span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="autocomplete-empty">No matching results found</div>
                      )}
                    </div>
                  )}
                </div>

                {/* Field 3: Vehicle Name */}
                <div className="form-group autocomplete-wrapper">
                  <label>
                    Vehicle Name <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <div className="input-with-icon">
                    <Car size={15} className="input-icon" />
                    <input
                      type="text"
                      required
                      autoComplete="off"
                      className="form-control"
                      placeholder="e.g. Swift, Creta, Nexon, Baleno"
                      value={formData.vehicleName}
                      onFocus={() => {
                        if (formData.vehicleName.trim().length > 0) {
                          triggerAutocomplete('vehicle', formData.vehicleName);
                        }
                      }}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormData({ ...formData, vehicleName: val });
                        triggerAutocomplete('vehicle', val);
                      }}
                      onKeyDown={(e) => handleKeyDown(e, 'vehicle')}
                    />
                  </div>

                  {activeField === 'vehicle' && (
                    <div className="autocomplete-dropdown" role="listbox">
                      {loadingSuggestions ? (
                        <div className="autocomplete-loading">
                          <Loader2 size={13} className="spin" />
                          <span>Searching vehicle catalog...</span>
                        </div>
                      ) : suggestions.length > 0 ? (
                        suggestions.map((item, idx) => (
                          <div
                            key={item.value + idx}
                            role="option"
                            className={`autocomplete-item ${highlightedIndex === idx ? 'active' : ''}`}
                            onMouseEnter={() => setHighlightedIndex(idx)}
                            onMouseDown={(e) => {
                              e.preventDefault();
                              handleSelectSuggestion('vehicle', item.value);
                            }}
                          >
                            <div className="autocomplete-single-value">
                              <Car size={13} color="#38bdf8" />
                              <span>{renderHighlight(item.value, formData.vehicleName)}</span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="autocomplete-empty">No matching results found</div>
                      )}
                    </div>
                  )}
                </div>

                {/* Field 4: Vehicle Number Plate */}
                <div className="form-group autocomplete-wrapper">
                  <label>
                    Vehicle Number Plate <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <div className="input-with-icon">
                    <Hash size={15} className="input-icon" />
                    <input
                      type="text"
                      required
                      autoComplete="off"
                      className="form-control"
                      placeholder="e.g. GJ01AB1234, MH02CD5678"
                      value={formData.vehicleNumber}
                      onFocus={() => {
                        if (formData.vehicleNumber.trim().length > 0) {
                          triggerAutocomplete('plate', formData.vehicleNumber);
                        }
                      }}
                      onChange={(e) => {
                        const val = e.target.value.toUpperCase();
                        setFormData({ ...formData, vehicleNumber: val });
                        triggerAutocomplete('plate', val);
                      }}
                      onKeyDown={(e) => handleKeyDown(e, 'plate')}
                    />
                  </div>

                  {activeField === 'plate' && (
                    <div className="autocomplete-dropdown" role="listbox">
                      {loadingSuggestions ? (
                        <div className="autocomplete-loading">
                          <Loader2 size={13} className="spin" />
                          <span>Searching registration plates...</span>
                        </div>
                      ) : suggestions.length > 0 ? (
                        suggestions.map((item, idx) => (
                          <div
                            key={item.value + idx}
                            role="option"
                            className={`autocomplete-item ${highlightedIndex === idx ? 'active' : ''}`}
                            onMouseEnter={() => setHighlightedIndex(idx)}
                            onMouseDown={(e) => {
                              e.preventDefault();
                              handleSelectSuggestion('plate', item.value);
                            }}
                          >
                            <div className="autocomplete-single-value">
                              <Hash size={13} color="#38bdf8" />
                              <span>{renderHighlight(item.value, formData.vehicleNumber)}</span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="autocomplete-empty">No matching results found</div>
                      )}
                    </div>
                  )}
                </div>

                {/* Field 5: Booking Date */}
                <div className="form-group">
                  <label>
                    Booking Date <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <div className="input-with-icon">
                    <Calendar size={15} className="input-icon" />
                    <input
                      type="date"
                      required
                      className="form-control"
                      value={formData.bookingDate}
                      onChange={(e) => setFormData({ ...formData, bookingDate: e.target.value })}
                    />
                  </div>
                </div>

                {/* Field 6: Service Type */}
                <div className="form-group autocomplete-wrapper">
                  <label>
                    Service Type <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <div className="input-with-icon">
                    <Wrench size={15} className="input-icon" />
                    <input
                      type="text"
                      required
                      autoComplete="off"
                      className="form-control"
                      placeholder="e.g. General Service, AC Service, Oil Change"
                      value={formData.serviceType}
                      onFocus={() => {
                        triggerAutocomplete('service', formData.serviceType || ' ');
                      }}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormData({ ...formData, serviceType: val });
                        triggerAutocomplete('service', val);
                      }}
                      onKeyDown={(e) => handleKeyDown(e, 'service')}
                    />
                  </div>

                  {activeField === 'service' && (
                    <div className="autocomplete-dropdown" role="listbox">
                      {loadingSuggestions ? (
                        <div className="autocomplete-loading">
                          <Loader2 size={13} className="spin" />
                          <span>Searching active services...</span>
                        </div>
                      ) : suggestions.length > 0 ? (
                        suggestions.map((item, idx) => (
                          <div
                            key={item.value + idx}
                            role="option"
                            className={`autocomplete-item ${highlightedIndex === idx ? 'active' : ''}`}
                            onMouseEnter={() => setHighlightedIndex(idx)}
                            onMouseDown={(e) => {
                              e.preventDefault();
                              handleSelectSuggestion('service', item.value);
                            }}
                          >
                            <div className="autocomplete-single-value">
                              <Wrench size={13} color="#38bdf8" />
                              <span>{renderHighlight(item.value, formData.serviceType)}</span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="autocomplete-empty">No matching results found</div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Submit CTA Button */}
              <div style={{ marginTop: '28px', textAlign: 'center' }}>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ minWidth: '240px', padding: '14px 28px', fontSize: '15px' }}
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 size={16} className="spin" />
                      <span>Confirming Booking...</span>
                    </>
                  ) : (
                    <>
                      <span>Confirm Booking</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
                <p style={{ marginTop: '10px', fontSize: '12px', color: '#94a3b8' }}>
                  No upfront advance required • Cashless billing & Pay at workshop options available
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
