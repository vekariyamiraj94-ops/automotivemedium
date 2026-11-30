import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee,
  CalendarCheck,
  Wrench,
  Users,
  Car,
  Package,
  TrendingUp,
  Clock,
  ArrowRight,
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import StatCard from '../components/StatCard';
import api from '../services/api';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

export default function Dashboard({ setActiveTab }) {
  const [kpis, setKpis] = useState({
    totalBookings: 0,
    totalRevenue: 0,
    activeServices: 0,
    completedServices: 0,
    totalCustomers: 0,
    totalVehicles: 0,
  });

  const [brandData, setBrandData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [kpiRes, brandRes, monthRes, bookingRes] = await Promise.allSettled([
          api.get('/reports/dashboard-kpis'),
          api.get('/reports/bookings-by-brand'),
          api.get('/reports/monthly-revenue'),
          api.get('/bookings?limit=5'),
        ]);

        if (kpiRes.status === 'fulfilled' && kpiRes.value?.data) {
          setKpis(kpiRes.value.data);
        }
        if (brandRes.status === 'fulfilled' && brandRes.value?.data) {
          setBrandData(brandRes.value.data);
        }
        if (monthRes.status === 'fulfilled' && monthRes.value?.data) {
          setMonthlyData(monthRes.value.data);
        }
        if (bookingRes.status === 'fulfilled' && bookingRes.value?.data) {
          setRecentBookings(bookingRes.value.data);
        }
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Format currency helper
  const formatINR = (val) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val || 0);

  // Status badge styling helper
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

  // Monthly Revenue Chart Data
  const monthlyChartData = {
    labels: monthlyData.map((m) => m.monthLabel || m.monthYear),
    datasets: [
      {
        label: 'Labour Revenue',
        data: monthlyData.map((m) => m.labourRevenue || 0),
        backgroundColor: '#3b82f6',
        borderRadius: 6,
      },
      {
        label: 'Spare Parts Revenue',
        data: monthlyData.map((m) => m.partsRevenue || 0),
        backgroundColor: '#10b981',
        borderRadius: 6,
      },
    ],
  };

  // Brand Distribution Doughnut Chart Data
  const brandChartData = {
    labels: brandData.map((b) => b.brandName),
    datasets: [
      {
        data: brandData.map((b) => b.totalBookings),
        backgroundColor: [
          '#f97316',
          '#38bdf8',
          '#a855f7',
          '#10b981',
          '#ef4444',
          '#e2e8f0',
        ],
        borderWidth: 2,
        borderColor: '#0d131f',
      },
    ],
  };

  return (
    <div>
      {/* KPI Stats Grid */}
      <div className="metrics-grid">
        <StatCard
          title="Total Workshop Revenue"
          value={formatINR(kpis.totalRevenue)}
          subtitle="Automotivemedium Central Workshop"
          icon={IndianRupee}
          color="green"
        />
        <StatCard
          title="Active Workflows"
          value={kpis.activeServices || 0}
          subtitle="In Service Queue & Workshop"
          icon={Wrench}
          color="amber"
        />
        <StatCard
          title="Total Bookings"
          value={kpis.totalBookings || 0}
          subtitle={`${kpis.completedServices || 0} successfully completed`}
          icon={CalendarCheck}
          color="blue"
        />
        <StatCard
          title="Total Customers"
          value={kpis.totalCustomers || 0}
          subtitle="Verified car owners"
          icon={Users}
          color="purple"
        />
      </div>

      {/* Analytics Charts Grid */}
      <div className="charts-grid">
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <h3>Monthly Revenue Breakdown</h3>
              <p>Aggregation by month: Labour vs Genuine Spare Parts</p>
            </div>
            <span className="badge badge-blue">Revenue Analytics</span>
          </div>
          <div style={{ height: '280px' }}>
            <Bar
              data={monthlyChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'top',
                    labels: { color: '#cbd5e1' },
                  },
                },
                scales: {
                  x: {
                    grid: { display: false },
                    ticks: { color: '#94a3b8' },
                  },
                  y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(255, 255, 255, 0.06)' },
                    ticks: {
                      color: '#94a3b8',
                      callback: (value) => `₹${value.toLocaleString('en-IN')}`,
                    },
                  },
                },
              }}
            />
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <div>
              <h3>Service Share by Brand</h3>
              <p>Multi-brand car distribution in service bays</p>
            </div>
            <span className="badge badge-purple">Brand Distribution</span>
          </div>
          <div style={{ height: '280px', display: 'flex', justifyContent: 'center' }}>
            <Doughnut
              data={brandChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'right',
                    labels: { color: '#cbd5e1' },
                  },
                },
              }}
            />
          </div>
        </div>
      </div>

      {/* Live Service Bookings Queue */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <h3>Live Service Workshop Queue</h3>
            <p>Real-time tracking of multi-brand vehicles across all workshop bays</p>
          </div>
          <Link
            to="/admin/bookings"
            className="btn btn-primary btn-sm"
            style={{ textDecoration: 'none' }}
          >
            <span>View All Bookings</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th style={{ width: '60px', textAlign: 'center' }}>Sr. No.</th>
                <th>Vehicle & Plate</th>
                <th>Customer</th>
                <th>Service Type</th>
                <th>Status</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {recentBookings.length > 0 ? (
                recentBookings.map((bk, idx) => (
                  <tr key={bk._id}>
                    <td style={{ textAlign: 'center', fontWeight: '700', color: '#cbd5e1' }}>
                      {idx + 1}
                    </td>
                    <td>
                      <div style={{ fontWeight: '600', color: '#ffffff' }}>
                        {bk.vehicleName || (bk.vehicle?.brand?.name ? `${bk.vehicle.brand.name} ${bk.vehicle.model}` : bk.vehicle?.model) || 'Car'}
                      </div>
                      <div style={{ marginTop: '2px' }}>
                        <code style={{ background: 'rgba(255, 255, 255, 0.06)', border: '1px solid rgba(255, 255, 255, 0.12)', padding: '1px 6px', borderRadius: '4px', fontSize: '11px', color: '#f8fafc', fontWeight: '700' }}>
                          {bk.vehicleNumber || bk.vehicle?.regNumber || 'MH-01-XXXX'}
                        </code>
                      </div>
                    </td>
                    <td style={{ color: '#ffffff' }}>{bk.customerName || bk.customer?.name || 'Walk-in Customer'}</td>
                    <td>
                      <span className="badge badge-purple">
                        {bk.serviceType || 'General Service'}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${getStatusBadge(bk.status)}`}>
                        {bk.status}
                      </span>
                    </td>
                    <td>
                      <strong>{formatINR(bk.totalAmount)}</strong>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="empty-state">
                    Loading live booking data...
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
