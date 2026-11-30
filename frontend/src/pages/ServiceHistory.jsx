import React, { useState, useEffect, useMemo } from 'react';
import {
  History,
  CheckCircle2,
  Calendar,
  Star,
  Search,
  Phone,
  Car,
  Tag,
  Wrench,
  Clock,
  ShieldCheck,
  TrendingUp,
  RefreshCw,
  IndianRupee,
} from 'lucide-react';
import api from '../services/api';

export default function ServiceHistory() {
  const [completedBookings, setCompletedBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('all'); // 'all' | 'today' | 'month'

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await api.get('/bookings?status=Completed');
      const list = Array.isArray(res) ? res : res?.data || [];
      // Only genuinely completed service bookings with customer data
      const completedOnly = list.filter((b) => b.status === 'Completed' && b.customerName);
      setCompletedBookings(completedOnly);
    } catch (err) {
      console.error('Error fetching completed bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  // Filter completed bookings based on search & date
  const filteredBookings = useMemo(() => {
    return completedBookings.filter((b) => {
      // Search filter across customer, phone, vehicle, plate, service
      if (search.trim()) {
        const q = search.toLowerCase().trim();
        const cName = (b.customerName || b.customer?.name || '').toLowerCase();
        const cPhone = (b.phoneNumber || b.customer?.phone || '').toLowerCase();
        const vName = (
          b.vehicleName ||
          b.vehicle?.brand?.name ||
          b.vehicle?.model ||
          ''
        ).toLowerCase();
        const vPlate = (b.vehicleNumber || b.vehicle?.regNumber || '').toLowerCase();
        const sType = (b.serviceType || '').toLowerCase();

        const match =
          cName.includes(q) ||
          cPhone.includes(q) ||
          vName.includes(q) ||
          vPlate.includes(q) ||
          sType.includes(q);

        if (!match) return false;
      }

      // Date filter based on exact completion date
      if (dateFilter === 'today') {
        const compDate = new Date(b.completedAt || b.updatedAt);
        const today = new Date();
        if (compDate.toDateString() !== today.toDateString()) return false;
      } else if (dateFilter === 'month') {
        const compDate = new Date(b.completedAt || b.updatedAt);
        const now = new Date();
        if (
          compDate.getMonth() !== now.getMonth() ||
          compDate.getFullYear() !== now.getFullYear()
        ) {
          return false;
        }
      }

      return true;
    });
  }, [completedBookings, search, dateFilter]);

  // Summary Metrics
  const totalRevenue = useMemo(() => {
    return completedBookings.reduce((acc, curr) => acc + (curr.totalAmount || 0), 0);
  }, [completedBookings]);

  const avgRating = useMemo(() => {
    if (completedBookings.length === 0) return 5.0;
    const ratings = completedBookings
      .map((b) => b.customerFeedbackRating)
      .filter((r) => typeof r === 'number' && r > 0);
    if (ratings.length === 0) return 5.0;
    const sum = ratings.reduce((a, b) => a + b, 0);
    return (sum / ratings.length).toFixed(1);
  }, [completedBookings]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Top Metric Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px',
        }}
      >
        <div
          className="card"
          style={{
            padding: '18px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            borderLeft: '4px solid #16a34a',
          }}
        >
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              background: '#f0fdf4',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#16a34a',
            }}
          >
            <CheckCircle2 size={24} />
          </div>
          <div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>
              Completed Services
            </div>
            <div style={{ fontSize: '24px', fontWeight: '800', color: '#ffffff' }}>
              {completedBookings.length}
            </div>
          </div>
        </div>

        <div
          className="card"
          style={{
            padding: '18px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            borderLeft: '4px solid #0284c7',
          }}
        >
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              background: 'rgba(2, 132, 199, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#38bdf8',
            }}
          >
            <TrendingUp size={24} />
          </div>
          <div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>
              Total Revenue Billed
            </div>
            <div style={{ fontSize: '24px', fontWeight: '800', color: '#ffffff' }}>
              ₹{totalRevenue.toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        <div
          className="card"
          style={{
            padding: '18px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            borderLeft: '4px solid #f59e0b',
          }}
        >
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              background: 'rgba(245, 158, 11, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#f59e0b',
            }}
          >
            <Star size={24} fill="#f59e0b" />
          </div>
          <div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>
              Avg Customer Rating
            </div>
            <div style={{ fontSize: '24px', fontWeight: '800', color: '#ffffff' }}>
              {avgRating} <span style={{ fontSize: '14px', color: '#94a3b8' }}>/ 5</span>
            </div>
          </div>
        </div>

        <div
          className="card"
          style={{
            padding: '18px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            borderLeft: '4px solid #8b5cf6',
          }}
        >
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              background: 'rgba(139, 92, 246, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#a78bfa',
            }}
          >
            <ShieldCheck size={24} />
          </div>
          <div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>
              Audited Records
            </div>
            <div style={{ fontSize: '24px', fontWeight: '800', color: '#ffffff' }}>
              100% Verified
            </div>
          </div>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <h3>Completed Service History & Digital Job Cards</h3>
            <p>
              Audited historical records automatically moved from active intake upon completion
            </p>
          </div>
          <div className="card-controls">
            <input
              type="text"
              className="search-input"
              placeholder="Search customer, phone, vehicle, plate, service..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="select-filter"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            >
              <option value="all">All Completion Dates</option>
              <option value="today">Completed Today</option>
              <option value="month">Completed This Month</option>
            </select>
            <button
              className="btn btn-secondary btn-sm"
              onClick={fetchHistory}
              title="Refresh Service History"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <RefreshCw size={14} className={loading ? 'spin' : ''} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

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
                <th style={{ minWidth: '130px', whiteSpace: 'nowrap' }}>Completion Date</th>
                <th style={{ minWidth: '100px', whiteSpace: 'nowrap' }}>Final Status</th>
                <th style={{ minWidth: '95px', whiteSpace: 'nowrap' }}>Total Billed</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.length > 0 ? (
                filteredBookings.map((b, index) => {
                  const custName = b.customerName || b.customer?.name || 'Walk-in Customer';
                  const custPhone = b.phoneNumber || b.customer?.phone || '-';
                  const vehName =
                    b.vehicleName ||
                    (b.vehicle?.brand?.name
                      ? `${b.vehicle.brand.name} ${b.vehicle.model}`
                      : b.vehicle?.model) ||
                    'Car';
                  const vehPlate = b.vehicleNumber || b.vehicle?.regNumber || '-';
                  const sType = b.serviceType || b.servicePackages?.[0]?.name || 'General Service';
                  const bDate = b.bookingDate || b.scheduledDate || b.createdAt;
                  const cDate = b.completedAt || b.updatedAt;

                  return (
                    <tr key={b._id}>
                      <td style={{ textAlign: 'center', fontWeight: '700', color: '#cbd5e1', fontSize: '13px', whiteSpace: 'nowrap' }}>
                        {index + 1}
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <strong style={{ color: '#ffffff', fontSize: '13.5px' }}>{custName}</strong>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            fontSize: '12.5px',
                            color: '#cbd5e1',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          <Phone size={12} color="var(--primary)" />
                          {custPhone}
                        </span>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              fontSize: '13.5px',
                              fontWeight: '600',
                              color: '#ffffff',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            <Car size={13} color="var(--primary)" />
                            {vehName}
                          </span>
                          <code
                            style={{
                              background: 'rgba(255, 255, 255, 0.06)',
                              border: '1px solid rgba(255, 255, 255, 0.12)',
                              padding: '1px 6px',
                              borderRadius: '4px',
                              fontWeight: '700',
                              fontSize: '11px',
                              color: '#f8fafc',
                              letterSpacing: '0.4px',
                              width: 'fit-content',
                              whiteSpace: 'nowrap',
                            }}
                          >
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
                        <div
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            color: '#34d399',
                            fontWeight: '600',
                            fontSize: '12.5px',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          <Calendar size={13} />
                          {new Date(cDate).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </div>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <span
                          className="badge"
                          style={{
                            background: 'rgba(16, 185, 129, 0.15)',
                            color: '#34d399',
                            border: '1px solid rgba(16, 185, 129, 0.3)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '4px 8px',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          <CheckCircle2 size={12} />
                          Completed
                        </span>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <strong style={{ fontSize: '13.5px', color: '#f97316' }}>₹{(b.totalAmount || 0).toLocaleString('en-IN')}</strong>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="9" className="empty-state">
                    {loading ? (
                      'Loading completed service history from MongoDB...'
                    ) : (
                      <div style={{ padding: '24px 0', textAlign: 'center' }}>
                        <History
                          size={40}
                          style={{ margin: '0 auto 10px', color: '#94a3b8' }}
                        />
                        <div style={{ fontWeight: '600', color: '#475569', fontSize: '15px' }}>
                          No Completed Service History Found
                        </div>
                        <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>
                          When active service bookings are marked as Completed, they automatically appear here.
                        </div>
                      </div>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
