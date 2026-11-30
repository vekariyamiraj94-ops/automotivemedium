import React, { useState, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';

// Public Customer Website Pages
import Home from './pages/public/Home';
import ServicesPage from './pages/public/ServicesPage';
import BookingPage from './pages/public/BookingPage';

// Dynamic Lazy Loading for Admin Modules
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Bookings = lazy(() => import('./pages/Bookings'));
const Vehicles = lazy(() => import('./pages/Vehicles'));
const Customers = lazy(() => import('./pages/Customers'));
const Services = lazy(() => import('./pages/Services'));
const Inventory = lazy(() => import('./pages/Inventory'));
const Brands = lazy(() => import('./pages/Brands'));
const ServiceCentres = lazy(() => import('./pages/ServiceCentres'));
const Reports = lazy(() => import('./pages/Reports'));
const ServiceHistory = lazy(() => import('./pages/ServiceHistory'));
const AdminProfile = lazy(() => import('./pages/AdminProfile'));
const Inquiries = lazy(() => import('./pages/Inquiries'));

const pageTitles = {
  dashboard: {
    title: 'Executive Workshop Dashboard',
    subtitle: 'Live multi-brand performance KPIs, booking statuses and revenue trends',
  },
  profile: {
    title: 'Admin Profile & Account Settings',
    subtitle: 'Manage administrative identity, encrypted credentials, workshop preferences and security',
  },
  bookings: {
    title: 'Service Bookings & Job Cards',
    subtitle: 'Advance service workflow: Booked ➔ Inspection ➔ In Progress ➔ Completed',
  },
  inquiries: {
    title: 'Customer Inquiries & Messages',
    subtitle: 'Review, follow up, and manage direct inquiries submitted from the customer website',
  },
  vehicles: {
    title: 'Multi-Brand Vehicle Fleet',
    subtitle: 'Manage customer car models: Maruti, Hyundai, Tata, Mahindra, Toyota, Honda',
  },
  customers: {
    title: 'Customer Directory & CRM',
    subtitle: 'Manage vehicle owner accounts, contact details and communications',
  },
  services: {
    title: 'Service Packages Catalog',
    subtitle: 'Standardized repair packages, estimated durations and labour costs',
  },
  inventory: {
    title: 'Spare Parts & Consumables',
    subtitle: 'Real-time stock valuation, reorder thresholds and supply chain metrics',
  },
  brands: {
    title: 'Supported Car Brands',
    subtitle: 'OEM compatibility specifications and popular automotive models',
  },
  centres: {
    title: 'Service Centre Network',
    subtitle: 'Workshop bay capacity, active mechanics and facility operations',
  },
  reports: {
    title: 'MongoDB Aggregation Analytics Engine',
    subtitle: 'High-speed server-side aggregation pipelines (Model.aggregate())',
  },
  history: {
    title: 'Historical Job Records',
    subtitle: 'Audit trail of completed service jobs, parts billed and customer ratings',
  },
};

// Full-Page Loading Spinner for Authentication Verification
function SessionLoadingScreen() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#070b12',
        color: '#f97316',
        gap: '14px',
        fontFamily: "'Plus Jakarta Sans', sans-serif",
      }}
    >
      <div className="spinner" style={{ width: '38px', height: '38px', borderTopColor: '#f97316' }}></div>
      <p style={{ fontSize: '14px', fontWeight: '600', color: '#cbd5e1' }}>
        Verifying Security Session...
      </p>
    </div>
  );
}

// Protected Admin Portal Layout
function AdminDashboardLayout({ defaultTab }) {
  const { user, loading } = useAuth();
  const { tab } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  // Determine active tab from URL parameter (:tab), pathname segment, or default
  const pathSegment = tab || location.pathname.split('/')[2] || defaultTab || 'dashboard';
  const activeTab = pathSegment && pageTitles[pathSegment] ? pathSegment : 'dashboard';

  // Navigate to update URL when tab is switched programmatically
  const handleTabChange = (newTab) => {
    navigate(`/admin/${newTab}`);
  };

  if (loading) {
    return <SessionLoadingScreen />;
  }

  // Unauthorized visitor: Redirect immediately to /admin/login!
  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  // If user hits an invalid /admin/:tab route, redirect to /admin/dashboard
  if (tab && !pageTitles[tab]) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const currentMeta = pageTitles[activeTab] || pageTitles.dashboard;

  return (
    <div className="app-container">
      <Sidebar activeTab={activeTab} setActiveTab={handleTabChange} />
      <main className="main-content">
        <Navbar title={currentMeta.title} subtitle={currentMeta.subtitle} setActiveTab={handleTabChange} />
        <div className="content-body">
          <Suspense
            fallback={
              <div
                className="empty-state"
                style={{
                  minHeight: '300px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                }}
              >
                <div className="spinner"></div>
                <p>Loading module bundle...</p>
              </div>
            }
          >
            {activeTab === 'dashboard' && <Dashboard setActiveTab={handleTabChange} />}
            {activeTab === 'profile' && <AdminProfile />}
            {activeTab === 'bookings' && <Bookings />}
            {activeTab === 'inquiries' && <Inquiries />}
            {activeTab === 'customers' && <Customers />}
            {activeTab === 'services' && <Services />}
            {activeTab === 'inventory' && <Inventory />}
            {activeTab === 'centres' && <ServiceCentres />}
            {activeTab === 'reports' && <Reports />}
            {activeTab === 'history' && <ServiceHistory />}
          </Suspense>
        </div>
      </main>
    </div>
  );
}

// Dedicated Full-Page Admin Login Route
function AdminLoginRoute() {
  const navigate = useNavigate();

  // Always require admin username and password input (no automatic bypass)
  return <Login onLoginSuccess={() => navigate('/admin/dashboard')} />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* 1. Public Customer-Facing Website (Default) */}
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/book-service" element={<BookingPage />} />

          {/* 2. Dedicated Full-Page Admin Login */}
          <Route path="/admin/login" element={<AdminLoginRoute />} />

          {/* 3. Protected Admin Dashboard Routes */}
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin/:tab" element={<AdminDashboardLayout />} />
          <Route path="/admin/dashboard" element={<AdminDashboardLayout defaultTab="dashboard" />} />
          <Route path="/admin/profile" element={<AdminDashboardLayout defaultTab="profile" />} />
          <Route path="/admin/bookings" element={<AdminDashboardLayout defaultTab="bookings" />} />
          <Route path="/admin/inquiries" element={<AdminDashboardLayout defaultTab="inquiries" />} />
          <Route path="/admin/customers" element={<AdminDashboardLayout defaultTab="customers" />} />
          <Route path="/admin/services" element={<AdminDashboardLayout defaultTab="services" />} />
          <Route path="/admin/inventory" element={<AdminDashboardLayout defaultTab="inventory" />} />
          <Route path="/admin/centres" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin/reports" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin/history" element={<AdminDashboardLayout defaultTab="history" />} />

          {/* Fallback to Public Homepage */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
