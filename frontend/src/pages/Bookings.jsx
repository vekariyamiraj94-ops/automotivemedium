import React, { useState, useEffect, useRef } from 'react';
import {
  CalendarCheck,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertCircle,
  Eye,
  Edit,
  X,
  Phone,
  Car,
  Calendar,
  Wrench,
  Tag,
  User,
  Hash,
  Loader2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import api from '../services/api';

const DEFAULT_SERVICE_TYPES = [
  'General Service',
  'Engine Repair',
  'AC Service',
  'Brake Service',
  'Oil Change',
  'Wheel Alignment',
  'Car Washing',
  'Denting & Painting',
  'Battery Service',
  'Other Services',
];

const ALL_STATUSES = [
  'Booked',
  'Inspection',
  'In Progress',
  'Parts Replacement',
  'Ready',
  'Completed',
  'Cancelled',
];

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [deleteConfirmBooking, setDeleteConfirmBooking] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [alert, setAlert] = useState({ type: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  // Bulk Selection & Delete State
  const [selectedIds, setSelectedIds] = useState([]);
  const [isBulkDeleteModalOpen, setIsBulkDeleteModalOpen] = useState(false);
  const [bulkDeleting, setBulkDeleting] = useState(false);

  // Complete Booking State
  const [completeConfirmBooking, setCompleteConfirmBooking] = useState(null);
  const [completing, setCompleting] = useState(false);

  // Dynamic Service Types fetched from MongoDB Service Packages
  const [serviceTypes, setServiceTypes] = useState(DEFAULT_SERVICE_TYPES);

  // Simple 6-field Booking Form State
  const [formData, setFormData] = useState({
    customerName: '',
    phoneNumber: '',
    vehicleName: '',
    vehicleNumber: '',
    bookingDate: new Date().toISOString().split('T')[0],
    serviceType: 'General Service',
  });

  // Field-Wise Smart Autocomplete State
  const [activeField, setActiveField] = useState(null); // 'customer' | 'phone' | 'vehicle' | 'plate' | 'service'
  const [suggestions, setSuggestions] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const debounceTimerRef = useRef(null);
  const modalFormRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (modalFormRef.current && !modalFormRef.current.contains(e.target)) {
        setActiveField(null);
        setHighlightedIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Fetch field-wise suggestions with ~300ms debounce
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
        // Normalize items so each item has .value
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

  // Selecting a suggestion fills ONLY that particular field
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

  // Keyboard navigation: ArrowDown, ArrowUp, Enter, Escape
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

  // Highlight matching substring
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

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter === '' || statusFilter === 'active') {
        params.scope = 'active'; // Completed bookings automatically moved to Service History
      } else if (statusFilter !== 'all') {
        params.status = statusFilter;
      }
      if (search) params.search = search;
      const res = await api.get('/bookings', { params });
      if (res && res.data) {
        setBookings(res.data);
      } else if (Array.isArray(res)) {
        setBookings(res);
      }
    } catch (err) {
      console.error('Fetch bookings error:', err);
      setAlert({ type: 'error', message: 'Failed to fetch bookings from server.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [statusFilter, search]);

  useEffect(() => {
    if (alert.message) {
      const timer = setTimeout(() => setAlert({ type: '', message: '' }), 4500);
      return () => clearTimeout(timer);
    }
  }, [alert]);

  // Fetch dynamic service packages from MongoDB
  useEffect(() => {
    api
      .get('/service-packages')
      .then((res) => {
        if (res.data && res.data.length > 0) {
          const namesFromDb = res.data.map((p) => p.name);
          const combined = Array.from(new Set([...namesFromDb, ...DEFAULT_SERVICE_TYPES]));
          setServiceTypes(combined);
        }
      })
      .catch((e) => console.error('Error fetching service types:', e));
  }, []);

  // Checkbox selection: Toggle single booking selection
  const handleToggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Checkbox selection: Select / Deselect all bookings visible on current page
  const handleSelectAll = () => {
    const currentPageIds = bookings.map((b) => b._id);
    if (currentPageIds.length === 0) return;

    const allSelectedOnPage = currentPageIds.every((id) => selectedIds.includes(id));
    if (allSelectedOnPage) {
      setSelectedIds((prev) => prev.filter((id) => !currentPageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...currentPageIds])));
    }
  };

  // Bulk Delete API handler
  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    setBulkDeleting(true);
    try {
      const res = await api.post('/bookings/bulk-delete', { ids: selectedIds });
      const count = res.deletedCount || selectedIds.length;
      setAlert({
        type: 'success',
        message: `Successfully deleted ${count} service booking(s) from MongoDB.`,
      });
      setIsBulkDeleteModalOpen(false);
      setSelectedIds([]);
      fetchBookings();
    } catch (err) {
      setAlert({ type: 'error', message: `Bulk delete failed: ${err.message}` });
    } finally {
      setBulkDeleting(false);
    }
  };

  // Mark as Completed API handler - Immediately moves booking to Service History
  const handleCompleteBooking = async () => {
    if (!completeConfirmBooking) return;
    setCompleting(true);
    try {
      await api.put(`/bookings/${completeConfirmBooking._id}/complete`);
      setAlert({
        type: 'success',
        message: `Booking for ${completeConfirmBooking.customerName || 'customer'} marked as Completed and moved to Service History!`,
      });
      // Remove immediately from active view without reloading the entire page
      setBookings((prev) => prev.filter((b) => b._id !== completeConfirmBooking._id));
      setSelectedIds((prev) => prev.filter((id) => id !== completeConfirmBooking._id));
      setCompleteConfirmBooking(null);
    } catch (err) {
      setAlert({ type: 'error', message: `Failed to complete booking: ${err.message}` });
    } finally {
      setCompleting(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (!selectedBooking || !newStatus) return;
    try {
      if (newStatus === 'Completed') {
        await api.put(`/bookings/${selectedBooking._id}/complete`);
        setAlert({
          type: 'success',
          message: `Booking for ${selectedBooking.customerName || 'customer'} marked as Completed and moved to Service History!`,
        });
        setBookings((prev) => prev.filter((b) => b._id !== selectedBooking._id));
        setSelectedIds((prev) => prev.filter((id) => id !== selectedBooking._id));
      } else {
        await api.put(`/bookings/${selectedBooking._id}`, { status: newStatus });
        setAlert({ type: 'success', message: `Booking status updated to ${newStatus}` });
        fetchBookings();
      }
      setIsStatusModalOpen(false);
    } catch (err) {
      setAlert({ type: 'error', message: `Status update failed: ${err.message}` });
    }
  };

  const handleCancelBooking = async (id, name) => {
    if (!window.confirm(`Are you sure you want to cancel the booking for ${name || 'this customer'}?`)) return;
    try {
      await api.put(`/bookings/${id}`, { status: 'Cancelled' });
      setAlert({ type: 'success', message: `Booking for ${name || 'customer'} has been cancelled.` });
      fetchBookings();
    } catch (err) {
      setAlert({ type: 'error', message: `Failed to cancel booking: ${err.message}` });
    }
  };

  const handleDeleteBooking = async (id) => {
    setDeleting(true);
    try {
      await api.delete(`/bookings/${id}`);
      setAlert({ type: 'success', message: 'Booking has been permanently deleted from MongoDB.' });
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      setDeleteConfirmBooking(null);
      fetchBookings();
    } catch (err) {
      setAlert({ type: 'error', message: `Failed to delete booking: ${err.message}` });
    } finally {
      setDeleting(false);
    }
  };

  // Form Validation: Indian 10-digit phone, plate, customer name, date
  const validateForm = () => {
    if (!formData.customerName.trim()) {
      setAlert({ type: 'error', message: 'Customer Name is required.' });
      return false;
    }
    const cleanPhone = formData.phoneNumber.replace(/[^0-9]/g, '');
    if (!cleanPhone || cleanPhone.length !== 10) {
      setAlert({
        type: 'error',
        message: 'Phone Number must be a valid 10-digit Indian mobile number (e.g. 9876543210).',
      });
      return false;
    }
    if (!formData.vehicleName.trim()) {
      setAlert({
        type: 'error',
        message: 'Vehicle Name is required (e.g. Swift, Creta, Nexon, Baleno).',
      });
      return false;
    }
    if (!formData.vehicleNumber.trim()) {
      setAlert({
        type: 'error',
        message: 'Vehicle Number Plate is required (e.g. GJ01AB1234).',
      });
      return false;
    }
    if (!formData.bookingDate) {
      setAlert({ type: 'error', message: 'Booking Date is required.' });
      return false;
    }
    if (!formData.serviceType) {
      setAlert({ type: 'error', message: 'Please select a Service Type.' });
      return false;
    }
    return true;
  };

  // Create Booking Submission
  const handleCreateBooking = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      const cleanPhone = formData.phoneNumber.replace(/[^0-9]/g, '');
      const cleanPlate = formData.vehicleNumber.toUpperCase().trim();

      const payload = {
        customerName: formData.customerName.trim(),
        phoneNumber: cleanPhone,
        vehicleName: formData.vehicleName.trim(),
        vehicleNumber: cleanPlate,
        bookingDate: formData.bookingDate,
        serviceType: formData.serviceType,
      };

      const res = await api.post('/bookings', payload);
      if (res.success || res.data) {
        setAlert({
          type: 'success',
          message: 'Booking created successfully and saved in MongoDB!',
        });
        setIsAddModalOpen(false);
        setFormData({
          customerName: '',
          phoneNumber: '',
          vehicleName: '',
          vehicleNumber: '',
          bookingDate: new Date().toISOString().split('T')[0],
          serviceType: 'General Service',
        });
        fetchBookings();
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Booking creation failed.' });
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Completed':
        return 'badge-green';
      case 'In Progress':
        return 'badge-blue';
      case 'Parts Replacement':
        return 'badge-amber';
      case 'Inspection':
        return 'badge-purple';
      case 'Booked':
        return 'badge-cyan';
      default:
        return 'badge-red';
    }
  };

  return (
    <div className="card">
      {/* Alert Banner */}
      {alert.message && (
        <div
          style={{
            padding: '12px 18px',
            marginBottom: '16px',
            borderRadius: 'var(--radius-md)',
            background: alert.type === 'success' ? '#ecfdf5' : '#fef2f2',
            color: alert.type === 'success' ? '#065f46' : '#991b1b',
            border: `1px solid ${alert.type === 'success' ? '#a7f3d0' : '#fecaca'}`,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '14px',
            fontWeight: '500',
          }}
        >
          {alert.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{alert.message}</span>
        </div>
      )}

      {/* Header & Controls */}
      <div className="card-header">
        <div className="card-title">
          <h3>Service Bookings & Active Workflows</h3>
          <p>Real-time intake schedule, stage progression and vehicle repair status</p>
        </div>
        <div className="card-controls">
          <input
            type="text"
            className="search-input"
            placeholder="Search customer, phone, vehicle, plate..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="select-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">Active Bookings (In Progress)</option>
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
            <option value="all">All Bookings (Including Completed)</option>
          </select>
          <button
            className="btn btn-primary"
            onClick={() => {
              setFormData({
                customerName: '',
                phoneNumber: '',
                vehicleName: '',
                vehicleNumber: '',
                bookingDate: new Date().toISOString().split('T')[0],
                serviceType: 'General Service',
              });
              setIsAddModalOpen(true);
            }}
          >
            <Plus size={16} />
            <span>Book New Service</span>
          </button>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="table-responsive">
        <table>
          <thead>
            <tr>
              <th style={{ width: '60px', textAlign: 'center', whiteSpace: 'nowrap' }}>Sr. No.</th>
              <th style={{ minWidth: '140px', whiteSpace: 'nowrap' }}>Customer Name</th>
              <th style={{ minWidth: '130px', whiteSpace: 'nowrap' }}>Phone Number</th>
              <th style={{ minWidth: '160px', whiteSpace: 'nowrap' }}>Vehicle & Plate</th>
              <th style={{ minWidth: '110px', whiteSpace: 'nowrap' }}>Booking Date</th>
              <th style={{ minWidth: '130px', whiteSpace: 'nowrap' }}>Service Type</th>
              <th style={{ minWidth: '90px', whiteSpace: 'nowrap' }}>Amount</th>
              <th style={{ minWidth: '130px', textAlign: 'right', whiteSpace: 'nowrap' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings.length > 0 ? (
              bookings.map((b, index) => {
                const custName = b.customerName || b.customer?.name || 'Walk-in Customer';
                const custPhone = b.phoneNumber || b.customer?.phone || '-';
                const vehName =
                  b.vehicleName ||
                  (b.vehicle?.brand?.name ? `${b.vehicle?.brand?.name} ${b.vehicle?.model}` : b.vehicle?.model) ||
                  'Car';
                const vehPlate = b.vehicleNumber || b.vehicle?.regNumber || '-';
                const sType = b.serviceType || b.servicePackages?.[0]?.name || 'General Service';
                const bDate = b.bookingDate || b.scheduledDate;

                return (
                  <tr key={b._id}>
                    <td style={{ textAlign: 'center', fontWeight: '700', color: '#cbd5e1', fontSize: '13px', whiteSpace: 'nowrap' }}>
                      {index + 1}
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <strong style={{ color: '#ffffff', fontSize: '13.5px' }}>{custName}</strong>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12.5px', color: '#cbd5e1' }}>
                        <Phone size={12} color="var(--primary)" />
                        {custPhone}
                      </span>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13.5px', fontWeight: '600', color: '#ffffff' }}>
                          <Car size={13} color="var(--primary)" />
                          {vehName}
                        </span>
                        <code style={{ background: 'rgba(255, 255, 255, 0.06)', border: '1px solid rgba(255, 255, 255, 0.12)', padding: '1px 6px', borderRadius: '4px', fontWeight: '700', fontSize: '11px', color: '#f8fafc', letterSpacing: '0.4px', width: 'fit-content' }}>
                          {vehPlate}
                        </code>
                      </div>
                    </td>
                    <td style={{ whiteSpace: 'nowrap', fontSize: '12.5px', color: '#cbd5e1' }}>
                      {new Date(bDate).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <span className="badge badge-purple" style={{ whiteSpace: 'nowrap' }}>{sType}</span>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <strong style={{ fontSize: '13.5px', color: '#f97316' }}>₹{(b.totalAmount || 0).toLocaleString('en-IN')}</strong>
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'inline-flex', gap: '6px', justifyContent: 'flex-end', alignItems: 'center', whiteSpace: 'nowrap' }}>
                        {b.status !== 'Completed' && (
                          <button
                            className="btn btn-secondary btn-sm"
                            style={{
                              padding: '4px 10px',
                              color: '#15803d',
                              borderColor: '#bbf7d0',
                              background: '#f0fdf4',
                              fontSize: '12px',
                              fontWeight: '600',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              borderRadius: '6px',
                            }}
                            title="Mark as Completed & Move to Service History"
                            onClick={() => setCompleteConfirmBooking(b)}
                          >
                            <CheckCircle2 size={13} />
                            <span>Complete</span>
                          </button>
                        )}
                        <button
                          className="btn btn-secondary btn-sm"
                          style={{
                            padding: '4px 8px',
                            color: '#dc2626',
                            borderColor: '#fee2e2',
                            background: '#fef2f2',
                            borderRadius: '6px',
                          }}
                          title="Permanently Delete Booking"
                          onClick={() => setDeleteConfirmBooking(b)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="8" className="empty-state">
                  {loading ? 'Loading service bookings from MongoDB...' : 'No active service bookings found.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Advance Stage Modal */}
      {isStatusModalOpen && selectedBooking && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '440px' }}>
            <div className="modal-header">
              <h3>Advance Stage - {selectedBooking.vehicleName || 'Vehicle'}</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => setIsStatusModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              <p style={{ marginBottom: '14px', color: 'var(--text-muted)', fontSize: '13px' }}>
                Vehicle:{' '}
                <strong>
                  {selectedBooking.vehicleName || selectedBooking.vehicle?.model || 'Car'}
                </strong>{' '}
                (<code>{selectedBooking.vehicleNumber || selectedBooking.vehicle?.regNumber || 'Plate'}</code>)
              </p>
              <div className="form-group">
                <label>Select Current Workflow Stage:</label>
                <select
                  className="form-control"
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                >
                  {ALL_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="modal-footer" style={{ marginTop: '16px', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button className="btn btn-secondary" onClick={() => setIsStatusModalOpen(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleUpdateStatus}>
                Update Stage
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          NEW 6-FIELD "BOOK NEW CAR SERVICE INTAKE" MODAL
          Fields:
          1. Customer Name
          2. Phone Number (10 digits)
          3. Vehicle Name (e.g. Swift, Creta, Nexon, Baleno)
          4. Vehicle Number Plate (e.g. GJ01AB1234)
          5. Booking Date (defaults to today)
          6. Service Type (dynamic dropdown from MongoDB Service Packages)
         ========================================================================= */}
      {isAddModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '580px' }}>
            <div className="modal-header">
              <h3>Book New Car Service Intake</h3>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setIsAddModalOpen(false)}
                disabled={submitting}
              >
                <X size={16} />
              </button>
            </div>

            <form ref={modalFormRef} onSubmit={handleCreateBooking}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {/* Desktop 2-column layout */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
                  {/* Field 1: Customer Name with Independent Autocomplete */}
                  <div className="form-group autocomplete-wrapper">
                    <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span>
                        Customer Name <span style={{ color: 'var(--danger)' }}>*</span>
                      </span>
                      {activeField === 'customer' && (
                        <span style={{ fontSize: '11px', color: 'var(--primary)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Sparkles size={11} /> Customer Suggestions
                        </span>
                      )}
                    </label>
                    <input
                      type="text"
                      required
                      autoComplete="off"
                      className="form-control"
                      placeholder="e.g. Miraj Vekariya, Rahul Sharma"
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

                    {/* Customer Name Dropdown - ONLY Customer Names */}
                    {activeField === 'customer' && (
                      <div className="autocomplete-dropdown" role="listbox">
                        {loadingSuggestions ? (
                          <div className="autocomplete-loading">
                            <Loader2 size={13} className="spin" />
                            <span>Searching customers...</span>
                          </div>
                        ) : suggestions.length > 0 ? (
                          suggestions.map((item, idx) => (
                            <div
                              key={item.value + idx}
                              role="option"
                              aria-selected={highlightedIndex === idx}
                              className={`autocomplete-item ${highlightedIndex === idx ? 'active' : ''}`}
                              onMouseEnter={() => setHighlightedIndex(idx)}
                              onMouseDown={(e) => {
                                e.preventDefault();
                                handleSelectSuggestion('customer', item.value);
                              }}
                            >
                              <div className="autocomplete-single-value">
                                <User size={13} color="var(--primary)" />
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

                  {/* Field 2: Phone Number with Independent Autocomplete */}
                  <div className="form-group autocomplete-wrapper">
                    <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span>
                        Phone Number <span style={{ color: 'var(--danger)' }}>*</span>
                      </span>
                      {activeField === 'phone' && (
                        <span style={{ fontSize: '11px', color: 'var(--primary)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Sparkles size={11} /> Phone Suggestions
                        </span>
                      )}
                    </label>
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
                    <small style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      Enter 10-digit Indian mobile number
                    </small>

                    {/* Phone Number Dropdown - ONLY Phone Numbers */}
                    {activeField === 'phone' && (
                      <div className="autocomplete-dropdown" role="listbox">
                        {loadingSuggestions ? (
                          <div className="autocomplete-loading">
                            <Loader2 size={13} className="spin" />
                            <span>Searching phone numbers...</span>
                          </div>
                        ) : suggestions.length > 0 ? (
                          suggestions.map((item, idx) => (
                            <div
                              key={item.value + idx}
                              role="option"
                              aria-selected={highlightedIndex === idx}
                              className={`autocomplete-item ${highlightedIndex === idx ? 'active' : ''}`}
                              onMouseEnter={() => setHighlightedIndex(idx)}
                              onMouseDown={(e) => {
                                e.preventDefault();
                                handleSelectSuggestion('phone', item.value);
                              }}
                            >
                              <div className="autocomplete-single-value">
                                <Phone size={13} color="var(--primary)" />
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
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
                  {/* Field 3: Vehicle Name with Independent Autocomplete */}
                  <div className="form-group autocomplete-wrapper">
                    <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span>
                        Vehicle Name <span style={{ color: 'var(--danger)' }}>*</span>
                      </span>
                      {activeField === 'vehicle' && (
                        <span style={{ fontSize: '11px', color: 'var(--primary)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Sparkles size={11} /> Vehicle Suggestions
                        </span>
                      )}
                    </label>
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

                    {/* Vehicle Name Dropdown - ONLY Vehicle Names */}
                    {activeField === 'vehicle' && (
                      <div className="autocomplete-dropdown" role="listbox">
                        {loadingSuggestions ? (
                          <div className="autocomplete-loading">
                            <Loader2 size={13} className="spin" />
                            <span>Searching vehicles...</span>
                          </div>
                        ) : suggestions.length > 0 ? (
                          suggestions.map((item, idx) => (
                            <div
                              key={item.value + idx}
                              role="option"
                              aria-selected={highlightedIndex === idx}
                              className={`autocomplete-item ${highlightedIndex === idx ? 'active' : ''}`}
                              onMouseEnter={() => setHighlightedIndex(idx)}
                              onMouseDown={(e) => {
                                e.preventDefault();
                                handleSelectSuggestion('vehicle', item.value);
                              }}
                            >
                              <div className="autocomplete-single-value">
                                <Car size={13} color="var(--primary)" />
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

                  {/* Field 4: Vehicle Number Plate with Independent Autocomplete */}
                  <div className="form-group autocomplete-wrapper">
                    <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span>
                        Vehicle Number Plate <span style={{ color: 'var(--danger)' }}>*</span>
                      </span>
                      {activeField === 'plate' && (
                        <span style={{ fontSize: '11px', color: 'var(--primary)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Sparkles size={11} /> Plate Suggestions
                        </span>
                      )}
                    </label>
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
                    <small style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      Registration plate will be capitalized automatically
                    </small>

                    {/* Number Plate Dropdown - ONLY Number Plates */}
                    {activeField === 'plate' && (
                      <div className="autocomplete-dropdown" role="listbox">
                        {loadingSuggestions ? (
                          <div className="autocomplete-loading">
                            <Loader2 size={13} className="spin" />
                            <span>Searching number plates...</span>
                          </div>
                        ) : suggestions.length > 0 ? (
                          suggestions.map((item, idx) => (
                            <div
                              key={item.value + idx}
                              role="option"
                              aria-selected={highlightedIndex === idx}
                              className={`autocomplete-item ${highlightedIndex === idx ? 'active' : ''}`}
                              onMouseEnter={() => setHighlightedIndex(idx)}
                              onMouseDown={(e) => {
                                e.preventDefault();
                                handleSelectSuggestion('plate', item.value);
                              }}
                            >
                              <div className="autocomplete-single-value">
                                <Hash size={13} color="var(--primary)" />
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
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
                  {/* Field 5: Booking Date (Normal Date Picker - No Autocomplete) */}
                  <div className="form-group">
                    <label>
                      Booking Date <span style={{ color: 'var(--danger)' }}>*</span>
                    </label>
                    <input
                      type="date"
                      required
                      className="form-control"
                      value={formData.bookingDate}
                      onChange={(e) => setFormData({ ...formData, bookingDate: e.target.value })}
                    />
                  </div>

                  {/* Field 6: Service Type with Independent Autocomplete */}
                  <div className="form-group autocomplete-wrapper">
                    <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span>
                        Service Type <span style={{ color: 'var(--danger)' }}>*</span>
                      </span>
                      {activeField === 'service' && (
                        <span style={{ fontSize: '11px', color: 'var(--primary)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Sparkles size={11} /> Active Services
                        </span>
                      )}
                    </label>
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

                    {/* Service Type Dropdown - ONLY Active Service Names */}
                    {activeField === 'service' && (
                      <div className="autocomplete-dropdown" role="listbox">
                        {loadingSuggestions ? (
                          <div className="autocomplete-loading">
                            <Loader2 size={13} className="spin" />
                            <span>Searching service packages...</span>
                          </div>
                        ) : suggestions.length > 0 ? (
                          suggestions.map((item, idx) => (
                            <div
                              key={item.value + idx}
                              role="option"
                              aria-selected={highlightedIndex === idx}
                              className={`autocomplete-item ${highlightedIndex === idx ? 'active' : ''}`}
                              onMouseEnter={() => setHighlightedIndex(idx)}
                              onMouseDown={(e) => {
                                e.preventDefault();
                                handleSelectSuggestion('service', item.value);
                              }}
                            >
                              <div className="autocomplete-single-value">
                                <Wrench size={13} color="var(--primary)" />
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
              </div>

              {/* Form Buttons */}
              <div
                className="modal-footer"
                style={{
                  marginTop: '20px',
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '12px',
                  borderTop: '1px solid var(--border)',
                  paddingTop: '16px',
                }}
              >
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsAddModalOpen(false)}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Creating Booking...' : 'Create Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          PERMANENT DELETE CONFIRMATION MODAL
         ========================================================================= */}
      {deleteConfirmBooking && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '440px', padding: '28px' }}>
            <div style={{ textAlign: 'center', marginBottom: '18px' }}>
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  background: '#fef2f2',
                  border: '1px solid #fee2e2',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 14px',
                  color: '#ef4444',
                }}
              >
                <Trash2 size={26} />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#ffffff', marginBottom: '8px' }}>
                Delete Service Booking?
              </h3>
              <p style={{ fontSize: '13.5px', color: '#cbd5e1', lineHeight: 1.5 }}>
                Are you sure you want to permanently delete the booking for{' '}
                <strong style={{ color: '#ffffff' }}>{deleteConfirmBooking.customerName || deleteConfirmBooking.customer?.name || 'Walk-in Customer'}</strong> ({deleteConfirmBooking.vehicleName || deleteConfirmBooking.vehicle?.model || 'Vehicle'})?
              </p>
              <div
                style={{
                  background: '#fef2f2',
                  border: '1px solid #fee2e2',
                  borderRadius: '8px',
                  padding: '8px 12px',
                  marginTop: '12px',
                  fontSize: '12px',
                  color: '#b91c1c',
                  fontWeight: '600',
                  textAlign: 'left',
                }}
              >
                ⚠️ This action cannot be undone. The booking record will be permanently deleted from MongoDB.
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '22px' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setDeleteConfirmBooking(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                style={{
                  background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                  color: '#ffffff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 18px',
                  fontWeight: '700',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: deleting ? 'not-allowed' : 'pointer',
                }}
                onClick={() => handleDeleteBooking(deleteConfirmBooking._id)}
                disabled={deleting}
              >
                {deleting ? (
                  <>
                    <Loader2 size={14} className="spin" />
                    <span>Deleting from MongoDB...</span>
                  </>
                ) : (
                  <>
                    <Trash2 size={14} />
                    <span>Delete Booking</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          BULK DELETE CONFIRMATION MODAL
         ========================================================================= */}
      {isBulkDeleteModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '460px', padding: '28px' }}>
            <div style={{ textAlign: 'center', marginBottom: '18px' }}>
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  background: '#fef2f2',
                  border: '1px solid #fee2e2',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 14px',
                  color: '#ef4444',
                }}
              >
                <Trash2 size={26} />
              </div>
              <h3 style={{ fontSize: '19px', fontWeight: '800', color: '#ffffff', marginBottom: '8px' }}>
                Delete {selectedIds.length} Selected Booking{selectedIds.length > 1 ? 's' : ''}?
              </h3>
              <p style={{ fontSize: '13.5px', color: '#cbd5e1', lineHeight: 1.5 }}>
                Are you sure you want to permanently delete all{' '}
                <strong style={{ color: '#ffffff' }}>{selectedIds.length}</strong> selected service bookings from MongoDB?
              </p>
              <div
                style={{
                  background: '#fef2f2',
                  border: '1px solid #fee2e2',
                  borderRadius: '8px',
                  padding: '10px 14px',
                  marginTop: '14px',
                  fontSize: '12px',
                  color: '#b91c1c',
                  fontWeight: '600',
                  textAlign: 'left',
                }}
              >
                ⚠️ <strong>Warning:</strong> This action cannot be undone. All selected customer bookings and workshop records will be permanently removed.
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '22px' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setIsBulkDeleteModalOpen(false)}
                disabled={bulkDeleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                style={{
                  background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                  color: '#ffffff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 18px',
                  fontWeight: '700',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: bulkDeleting ? 'not-allowed' : 'pointer',
                }}
                onClick={handleBulkDelete}
                disabled={bulkDeleting}
              >
                {bulkDeleting ? (
                  <>
                    <Loader2 size={14} className="spin" />
                    <span>Deleting {selectedIds.length} Bookings...</span>
                  </>
                ) : (
                  <>
                    <Trash2 size={14} />
                    <span>Delete {selectedIds.length} Booking{selectedIds.length > 1 ? 's' : ''}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MARK AS COMPLETED CONFIRMATION MODAL
         ========================================================================= */}
      {completeConfirmBooking && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '480px', padding: '28px' }}>
            <div style={{ textAlign: 'center', marginBottom: '18px' }}>
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 14px',
                  color: '#16a34a',
                }}
              >
                <CheckCircle2 size={28} />
              </div>
              <h3 style={{ fontSize: '19px', fontWeight: '800', color: '#ffffff', marginBottom: '8px' }}>
                Complete Service Booking?
              </h3>
              <p style={{ fontSize: '13.5px', color: '#cbd5e1', lineHeight: 1.5 }}>
                Mark booking for{' '}
                <strong style={{ color: '#ffffff' }}>
                  {completeConfirmBooking.customerName || completeConfirmBooking.customer?.name || 'Customer'}
                </strong>{' '}
                ({completeConfirmBooking.vehicleName || completeConfirmBooking.vehicle?.model || 'Vehicle'} -{' '}
                <code style={{ background: 'rgba(255, 255, 255, 0.06)', border: '1px solid rgba(255, 255, 255, 0.12)', padding: '1px 5px', borderRadius: '4px', color: '#f8fafc' }}>{completeConfirmBooking.vehicleNumber || completeConfirmBooking.vehicle?.regNumber || 'Plate'}</code>) as Completed?
              </p>
              <div
                style={{
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  borderRadius: '8px',
                  padding: '10px 14px',
                  marginTop: '14px',
                  fontSize: '12px',
                  color: '#15803d',
                  fontWeight: '600',
                  textAlign: 'left',
                }}
              >
                ✓ <strong>Automatic Archival:</strong> This booking will automatically disappear from the active bookings workflow and be preserved in the audited <strong>Service History</strong> module.
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '22px' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setCompleteConfirmBooking(null)}
                disabled={completing}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                style={{
                  background: 'linear-gradient(135deg, #16a34a, #15803d)',
                  color: '#ffffff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '9px 18px',
                  fontWeight: '700',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: completing ? 'not-allowed' : 'pointer',
                }}
                onClick={handleCompleteBooking}
                disabled={completing}
              >
                {completing ? (
                  <>
                    <Loader2 size={14} className="spin" />
                    <span>Moving to Service History...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={15} />
                    <span>Confirm & Mark Completed</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
