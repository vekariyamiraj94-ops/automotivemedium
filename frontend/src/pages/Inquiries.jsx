import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  Search,
  Phone,
  Mail,
  Calendar,
  CheckCircle2,
  Clock,
  Trash2,
  AlertCircle,
  X,
  ExternalLink,
  Filter,
  RefreshCw,
  Eye,
  Check,
  Send,
  Building2,
  UserCheck,
} from 'lucide-react';
import api from '../services/api';
import StatCard from '../components/StatCard';

const STATUS_OPTIONS = ['New', 'Contacted', 'In Progress', 'Resolved'];

export default function Inquiries() {
  const [inquiries, setInquiries] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    new: 0,
    contacted: 0,
    inProgress: 0,
    resolved: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [updatingNotes, setUpdatingNotes] = useState(false);
  const [alert, setAlert] = useState({ type: '', message: '' });

  const fetchInquiries = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search && search.trim()) params.search = search.trim();

      const res = await api.get('/inquiries', { params });
      if (res.data) {
        setInquiries(Array.isArray(res.data) ? res.data : []);
      }
      if (res.stats) {
        setStats(res.stats);
      }
    } catch (err) {
      console.error('Failed to load customer inquiries:', err);
      setAlert({ type: 'error', message: err.message || 'Failed to fetch inquiries' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInquiries();
  }, []);

  // Handle live search debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchInquiries();
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  // Auto-dismiss alert
  useEffect(() => {
    if (alert.message) {
      const t = setTimeout(() => setAlert({ type: '', message: '' }), 4000);
      return () => clearTimeout(t);
    }
  }, [alert]);

  const handleOpenDetail = (inquiry) => {
    setSelectedInquiry(inquiry);
    setAdminNotes(inquiry.notes || '');

    // Mark as read in backend if not already read
    if (!inquiry.isRead) {
      api.put(`/inquiries/${inquiry._id}`, { isRead: true }).catch(() => {});
      setInquiries((prev) =>
        prev.map((item) => (item._id === inquiry._id ? { ...item, isRead: true } : item))
      );
    }
  };

  const handleStatusChange = async (inquiryId, newStatus) => {
    try {
      const res = await api.put(`/inquiries/${inquiryId}`, { status: newStatus });
      setAlert({ type: 'success', message: `Status updated to "${newStatus}"` });

      setInquiries((prev) =>
        prev.map((item) => (item._id === inquiryId ? { ...item, status: newStatus } : item))
      );

      if (selectedInquiry && selectedInquiry._id === inquiryId) {
        setSelectedInquiry((prev) => ({ ...prev, status: newStatus }));
      }

      // Re-fetch stats in background
      api.get('/inquiries').then((r) => {
        if (r.stats) setStats(r.stats);
      });
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Failed to update status' });
    }
  };

  const handleSaveNotes = async () => {
    if (!selectedInquiry) return;
    try {
      setUpdatingNotes(true);
      await api.put(`/inquiries/${selectedInquiry._id}`, { notes: adminNotes });
      setAlert({ type: 'success', message: 'Staff notes saved!' });

      setInquiries((prev) =>
        prev.map((item) =>
          item._id === selectedInquiry._id ? { ...item, notes: adminNotes } : item
        )
      );
      setSelectedInquiry((prev) => ({ ...prev, notes: adminNotes }));
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Failed to save notes' });
    } finally {
      setUpdatingNotes(false);
    }
  };

  const handleDelete = async (inquiryId, customerName) => {
    if (!window.confirm(`Are you sure you want to delete inquiry from "${customerName}"?`)) {
      return;
    }
    try {
      await api.delete(`/inquiries/${inquiryId}`);
      setAlert({ type: 'success', message: 'Inquiry deleted successfully' });
      setInquiries((prev) => prev.filter((item) => item._id !== inquiryId));
      if (selectedInquiry && selectedInquiry._id === inquiryId) {
        setSelectedInquiry(null);
      }
      setStats((prev) => ({
        ...prev,
        total: Math.max(0, prev.total - 1),
      }));
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Failed to delete inquiry' });
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      return new Date(dateStr).toLocaleString('en-IN', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'New':
        return <span className="badge badge-amber">New Message</span>;
      case 'Contacted':
        return <span className="badge badge-blue">Contacted</span>;
      case 'In Progress':
        return <span className="badge" style={{ background: 'rgba(139, 92, 246, 0.2)', color: '#a78bfa', border: '1px solid rgba(139, 92, 246, 0.3)' }}>In Progress</span>;
      case 'Resolved':
        return <span className="badge badge-green">Resolved</span>;
      default:
        return <span className="badge">{status}</span>;
    }
  };

  return (
    <div>
      {/* Top Banner Alert */}
      {alert.message && (
        <div
          className={`profile-alert ${alert.type === 'success' ? 'profile-alert-success' : 'profile-alert-error'}`}
          style={{ marginBottom: '20px' }}
        >
          {alert.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{alert.message}</span>
          <button
            onClick={() => setAlert({ type: '', message: '' })}
            className="alert-close-btn"
            aria-label="Dismiss"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* KPI Stats - Strictly 2 Cards Side-by-Side */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: '20px',
          marginBottom: '24px',
        }}
      >
        <StatCard
          title="Total Inquiries"
          value={stats.total || inquiries.length}
          subtitle="All customer messages received"
          icon={MessageSquare}
          color="blue"
        />
        <StatCard
          title="Resolved"
          value={stats.resolved || 0}
          subtitle="Successfully closed inquiries"
          icon={CheckCircle2}
          color="green"
        />
      </div>

      {/* Main Card with Inquiries List */}
      <div className="card">
        {/* Table Actions Header */}
        <div className="card-header" style={{ flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
          <div className="card-title">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MessageSquare size={18} color="#f97316" />
              <span>Customer Website Inquiries</span>
            </h3>
            <p>Direct questions, quote requests and messages submitted from the public website</p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            {/* Search Input */}
            <div style={{ position: 'relative', minWidth: '240px' }}>
              <Search
                size={16}
                style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#64748b',
                }}
              />
              <input
                type="text"
                placeholder="Search name, phone, message..."
                className="form-input"
                style={{ paddingLeft: '36px', height: '38px', fontSize: '13px' }}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: '#94a3b8',
                    cursor: 'pointer',
                  }}
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Refresh Button */}
            <button
              className="btn btn-secondary btn-sm"
              onClick={fetchInquiries}
              disabled={loading}
              title="Refresh Inquiries"
            >
              <RefreshCw size={14} className={loading ? 'spin' : ''} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Content Table or Empty State */}
        {loading ? (
          <div className="empty-state" style={{ padding: '60px 0' }}>
            <div className="spinner"></div>
            <p style={{ marginTop: '14px', color: '#94a3b8' }}>Loading customer inquiries...</p>
          </div>
        ) : inquiries.length === 0 ? (
          <div className="empty-state" style={{ padding: '60px 20px' }}>
            <MessageSquare size={44} color="#64748b" style={{ opacity: 0.5, marginBottom: '12px' }} />
            <h4 style={{ color: '#e2e8f0', fontSize: '16px', fontWeight: '700' }}>No Inquiries Found</h4>
            <p style={{ color: '#94a3b8', fontSize: '13px', maxWidth: '400px', margin: '6px auto 0' }}>
              {search
                ? 'No inquiries match your current search criteria.'
                : 'Customer inquiries submitted via the public contact form will appear here in real time.'}
            </p>
          </div>
        ) : (
          <div className="table-container" style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Contact Info</th>
                  <th>Service Centre</th>
                  <th>Inquiry Message</th>
                  <th>Received At</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {inquiries.map((inq) => {
                  const cleanPhone = (inq.phone || '').replace(/[^0-9]/g, '');
                  const waDigits = cleanPhone.length >= 10 ? cleanPhone.slice(-10) : cleanPhone;
                  const waUrl = `https://api.whatsapp.com/send?phone=91${waDigits}&text=${encodeURIComponent(
                    `Hello ${inq.name}, thank you for contacting Automotivemedium. Regarding your inquiry: "${inq.message.substring(0, 50)}..." - how can we assist you today?`
                  )}`;

                  return (
                    <tr
                      key={inq._id}
                      style={{
                        background: !inq.isRead ? 'rgba(249, 115, 22, 0.04)' : 'transparent',
                        transition: 'background 0.2s ease',
                      }}
                    >
                      {/* Customer Name & Read indicator */}
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div
                            style={{
                              width: '34px',
                              height: '34px',
                              borderRadius: '8px',
                              background: 'rgba(249, 115, 22, 0.15)',
                              border: '1px solid rgba(249, 115, 22, 0.3)',
                              color: '#f97316',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: '700',
                              fontSize: '13px',
                            }}
                          >
                            {(inq.name || 'C').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontWeight: '700', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span>{inq.name}</span>
                              {!inq.isRead && (
                                <span
                                  style={{
                                    width: '7px',
                                    height: '7px',
                                    borderRadius: '50%',
                                    background: '#f97316',
                                    display: 'inline-block',
                                  }}
                                  title="Unread Inquiry"
                                ></span>
                              )}
                            </div>
                            <span style={{ fontSize: '11px', color: '#64748b' }}>
                              ID: {inq._id.slice(-6).toUpperCase()}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Contact Channels */}
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <a
                              href={`tel:${inq.phone}`}
                              style={{
                                color: '#38bdf8',
                                textDecoration: 'none',
                                fontSize: '12px',
                                fontWeight: '600',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                              }}
                            >
                              <Phone size={12} />
                              <span>{inq.phone}</span>
                            </a>
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Chat on WhatsApp"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                background: 'rgba(16, 185, 129, 0.15)',
                                color: '#34d399',
                                border: '1px solid rgba(16, 185, 129, 0.3)',
                                padding: '1px 5px',
                                borderRadius: '4px',
                                fontSize: '10px',
                                fontWeight: '700',
                                textDecoration: 'none',
                              }}
                            >
                              💬 WhatsApp
                            </a>
                          </div>
                          {inq.email && (
                            <a
                              href={`mailto:${inq.email}`}
                              style={{
                                color: '#94a3b8',
                                textDecoration: 'none',
                                fontSize: '11px',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                              }}
                            >
                              <Mail size={11} />
                              <span>{inq.email}</span>
                            </a>
                          )}
                        </div>
                      </td>

                      {/* Service Centre */}
                      <td>
                        <div style={{ fontSize: '12px', color: '#cbd5e1' }}>
                          {inq.serviceCentreName || inq.serviceCentre?.name || 'General Workshop'}
                        </div>
                      </td>

                      {/* Message Preview */}
                      <td style={{ maxWidth: '280px' }}>
                        <div
                          onClick={() => handleOpenDetail(inq)}
                          style={{
                            cursor: 'pointer',
                            fontSize: '12px',
                            color: '#e2e8f0',
                            lineHeight: 1.4,
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                          title="Click to view full inquiry"
                        >
                          {inq.message}
                        </div>
                      </td>

                      {/* Timestamp */}
                      <td>
                        <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                          {formatDate(inq.createdAt)}
                        </div>
                      </td>

                      {/* Actions */}
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          <button
                            className={`btn btn-sm ${inq.status === 'Resolved' ? 'btn-success' : 'btn-secondary'}`}
                            onClick={() => handleStatusChange(inq._id, inq.status === 'Resolved' ? 'New' : 'Resolved')}
                            title={inq.status === 'Resolved' ? 'Mark as Open' : 'Mark as Resolved'}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              fontSize: '11px',
                              padding: '4px 8px',
                              background: inq.status === 'Resolved' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                              borderColor: inq.status === 'Resolved' ? 'rgba(16, 185, 129, 0.4)' : 'rgba(255, 255, 255, 0.12)',
                              color: inq.status === 'Resolved' ? '#10b981' : '#94a3b8',
                              fontWeight: '600',
                            }}
                          >
                            <CheckCircle2 size={13} color={inq.status === 'Resolved' ? '#10b981' : '#94a3b8'} />
                            <span>{inq.status === 'Resolved' ? 'Resolved' : 'Resolve'}</span>
                          </button>
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleOpenDetail(inq)}
                            title="View Full Details"
                            style={{ padding: '4px 8px' }}
                          >
                            <Eye size={13} />
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDelete(inq._id, inq.name)}
                            title="Delete Inquiry"
                            style={{ padding: '4px 8px' }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedInquiry && (
        <div className="modal-overlay" onClick={() => setSelectedInquiry(null)}>
          <div
            className="modal-content"
            style={{ maxWidth: '600px', width: '90%' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <MessageSquare size={20} color="#f97316" />
                <div>
                  <h3 style={{ margin: 0, fontSize: '16px' }}>Customer Inquiry Details</h3>
                  <small style={{ color: '#94a3b8' }}>Received on {formatDate(selectedInquiry.createdAt)}</small>
                </div>
              </div>
              <button
                className="modal-close"
                onClick={() => setSelectedInquiry(null)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="modal-body" style={{ padding: '20px' }}>
              {/* Customer Info Card */}
              <div
                style={{
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '10px',
                  padding: '14px',
                  marginBottom: '16px',
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '12px',
                }}
              >
                <div>
                  <label style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>
                    Customer Name
                  </label>
                  <div style={{ fontSize: '14px', fontWeight: '700', color: '#ffffff', marginTop: '2px' }}>
                    {selectedInquiry.name}
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>
                    Received Date
                  </label>
                  <div style={{ marginTop: '2px', fontSize: '13px', color: '#cbd5e1' }}>
                    {formatDate(selectedInquiry.createdAt)}
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>
                    Phone Number
                  </label>
                  <div style={{ marginTop: '2px' }}>
                    <a
                      href={`tel:${selectedInquiry.phone}`}
                      style={{ color: '#38bdf8', textDecoration: 'none', fontWeight: '600', fontSize: '13px' }}
                    >
                      📞 {selectedInquiry.phone}
                    </a>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>
                    Email Address
                  </label>
                  <div style={{ marginTop: '2px', fontSize: '13px', color: '#cbd5e1' }}>
                    {selectedInquiry.email ? (
                      <a href={`mailto:${selectedInquiry.email}`} style={{ color: '#38bdf8', textDecoration: 'none' }}>
                        ✉️ {selectedInquiry.email}
                      </a>
                    ) : (
                      'Not provided'
                    )}
                  </div>
                </div>

                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>
                    Workshop Service Centre
                  </label>
                  <div style={{ marginTop: '2px', fontSize: '13px', color: '#cbd5e1' }}>
                    🏢 {selectedInquiry.serviceCentreName || 'Automotivemedium Central Service Centre'}
                  </div>
                </div>
              </div>

              {/* Inquiry Message Box */}
              <div style={{ marginBottom: '16px' }}>
                <label style={{ fontSize: '12px', fontWeight: '700', color: '#f97316', display: 'block', marginBottom: '6px' }}>
                  Customer Question / Message
                </label>
                <div
                  style={{
                    background: 'rgba(0, 0, 0, 0.25)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '8px',
                    padding: '14px',
                    color: '#e2e8f0',
                    fontSize: '13.5px',
                    lineHeight: 1.6,
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {selectedInquiry.message}
                </div>
              </div>

              {/* Quick WhatsApp Action */}
              <div style={{ marginBottom: '16px' }}>
                <a
                  href={`https://api.whatsapp.com/send?phone=91${(selectedInquiry.phone || '').replace(/[^0-9]/g, '').slice(-10)}&text=${encodeURIComponent(
                    `Hello ${selectedInquiry.name}, thank you for contacting Automotivemedium. Regarding your inquiry: "${selectedInquiry.message.substring(0, 60)}..."`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    borderColor: 'rgba(16, 185, 129, 0.4)',
                    width: '100%',
                    textDecoration: 'none',
                    fontWeight: '700',
                  }}
                >
                  <span>💬 Reply Directly via WhatsApp</span>
                  <ExternalLink size={14} />
                </a>
              </div>

              {/* Resolution Action & Internal Notes */}
              <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', background: 'rgba(255, 255, 255, 0.03)', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                  <div>
                    <span style={{ fontSize: '12px', fontWeight: '700', color: '#e2e8f0', display: 'block' }}>Resolution Status</span>
                    <span style={{ fontSize: '11px', color: selectedInquiry.status === 'Resolved' ? '#10b981' : '#f59e0b', fontWeight: '600' }}>
                      {selectedInquiry.status === 'Resolved' ? '✓ Resolved' : '● Open / Pending'}
                    </span>
                  </div>
                  <button
                    type="button"
                    className={`btn btn-sm ${selectedInquiry.status === 'Resolved' ? 'btn-secondary' : 'btn-primary'}`}
                    onClick={() => handleStatusChange(selectedInquiry._id, selectedInquiry.status === 'Resolved' ? 'New' : 'Resolved')}
                    style={{ fontSize: '12px', padding: '5px 12px' }}
                  >
                    {selectedInquiry.status === 'Resolved' ? 'Mark as Open' : 'Mark as Resolved'}
                  </button>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label style={{ fontSize: '12px', fontWeight: '600' }}>
                    Staff Follow-up Notes (Internal)
                  </label>
                  <textarea
                    rows={3}
                    className="form-input"
                    placeholder="e.g. Called customer on 30 Nov, provided general service quote of ₹2,999..."
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                  ></textarea>
                </div>
              </div>
            </div>

            <div className="modal-footer" style={{ padding: '14px 20px', borderTop: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', justifyContent: 'space-between' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setSelectedInquiry(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleSaveNotes}
                disabled={updatingNotes}
              >
                {updatingNotes ? <span className="spinner-sm"></span> : <Check size={14} />}
                <span>Save Notes</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
