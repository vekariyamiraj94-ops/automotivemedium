import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BrandLogo from './common/BrandLogo';
import {
  LayoutDashboard,
  CalendarCheck,
  Users,
  Package,
  Wrench,
  History,
  UserCheck,
  MessageSquare,
} from 'lucide-react';

const navItems = [
  { id: 'dashboard', path: '/admin/dashboard', label: 'Admin Dashboard', icon: LayoutDashboard, section: 'Core' },
  { id: 'profile', path: '/admin/profile', label: 'Admin Profile & Settings', icon: UserCheck, section: 'Core' },
  { id: 'bookings', path: '/admin/bookings', label: 'Service Bookings', icon: CalendarCheck, section: 'Operations' },
  { id: 'customers', path: '/admin/customers', label: 'Customers', icon: Users, section: 'Operations' },
  { id: 'inquiries', path: '/admin/inquiries', label: 'Customer Inquiries', icon: MessageSquare, section: 'Operations' },
  { id: 'services', path: '/admin/services', label: 'Service Packages', icon: Wrench, section: 'Catalog' },
  { id: 'inventory', path: '/admin/inventory', label: 'Spare Parts Inventory', icon: Package, section: 'Catalog' },
  { id: 'history', path: '/admin/history', label: 'Service History', icon: History, section: 'Analytics' },
];

export default function Sidebar({ activeTab, setActiveTab }) {
  const location = useLocation();
  const { user } = useAuth();
  let lastSection = null;

  const workshopName = user?.serviceCentre?.name || 'Automotivemedium Central Service Centre';

  return (
    <aside className="sidebar">
      <Link to="/admin/dashboard" className="sidebar-header" style={{ textDecoration: 'none' }}>
        <BrandLogo variant="icon" size="sm" />
        <div className="sidebar-brand-text">
          <h1 style={{ fontSize: '14.5px', fontWeight: '800', lineHeight: 1.25, color: 'var(--text-main)' }}>
            {workshopName}
          </h1>
          <span>Central Workshop</span>
        </div>
      </Link>

      <nav style={{ padding: '12px 0 30px' }}>
        {navItems.map((item) => {
          const showSection = item.section !== lastSection;
          lastSection = item.section;

          const IconComponent = item.icon;
          const isActive =
            location.pathname === item.path ||
            (location.pathname === '/admin' && item.id === 'dashboard') ||
            activeTab === item.id;

          return (
            <React.Fragment key={item.id}>
              {showSection && (
                <div className="nav-section-title">{item.section}</div>
              )}
              <Link
                to={item.path}
                className={`nav-item ${isActive ? 'active' : ''}`}
                style={{ textDecoration: 'none' }}
              >
                <IconComponent />
                <span>{item.label}</span>
              </Link>
            </React.Fragment>
          );
        })}
      </nav>
    </aside>
  );
}
