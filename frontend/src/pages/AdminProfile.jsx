import React, { useState, useEffect } from 'react';
import {
  User,
  Shield,
  KeyRound,
  Bell,
  Settings,
  Mail,
  Phone,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Save,
  X,
  LogOut,
  Camera,
  Check,
  Building2,
  Globe,
  Lock,
  ArrowRight,
  Send,
  Smartphone,
  MessageSquare,
  Key,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const PRESET_AVATARS = [
  '🏎️',
  '🚗',
  '🚘',
  '⚙️',
  '🔧',
  '🛡️',
  '👨‍💼',
  '👩‍💼',
  '🏁',
  '⚡',
];

export default function AdminProfile() {
  const { user, updateUser, logout } = useAuth();

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'edit' | 'password' | 'settings' | 'security'
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [alert, setAlert] = useState({ type: '', message: '' });

  // Full admin profile state from backend
  const [profile, setProfile] = useState({
    _id: '',
    name: '',
    username: '',
    email: '',
    phone: '',
    role: 'admin',
    avatar: '👨‍💼',
    createdAt: '',
    lastLogin: '',
    isActive: true,
    notifications: {
      emailNotifications: true,
      bookingNotifications: true,
      bookingChannel: 'both',
      alertEmail: '',
      alertPhone: '',
      lowStockAlerts: true,
      serviceUpdates: true,
    },
    language: 'English',
    dateFormat: 'DD/MM/YYYY',
    serviceCentre: null,
  });

  // Edit form state
  const [editForm, setEditForm] = useState({
    name: '',
    username: '',
    email: '',
    phone: '',
    avatar: '',
    workshopName: '',
    workshopAddress: '',
  });

  // Password change form state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  // Settings form state
  const [settingsForm, setSettingsForm] = useState({
    notifications: {
      emailNotifications: true,
      bookingNotifications: true,
      bookingChannel: 'both',
      alertEmail: '',
      alertPhone: '',
      smsProvider: 'fast2sms',
      fast2smsApiKey: '',
      twilioAccountSid: '',
      twilioAuthToken: '',
      twilioPhoneNumber: '',
      lowStockAlerts: true,
      serviceUpdates: true,
    },
    language: 'English',
    dateFormat: 'DD/MM/YYYY',
  });

  const [testingSms, setTestingSms] = useState(false);
  const [smsTestFeedback, setSmsTestFeedback] = useState(null);

  const handleTestSms = async () => {
    const phone = settingsForm.notifications.alertPhone;
    if (!phone || !phone.trim()) {
      setAlert({
        type: 'error',
        message: 'Please enter a valid Admin Mobile Number first.',
      });
      return;
    }
    const cleaned = phone.replace(/[^0-9]/g, '');
    const digits =
      cleaned.length === 12 && cleaned.startsWith('91')
        ? cleaned.slice(2)
        : cleaned.length === 11 && cleaned.startsWith('0')
          ? cleaned.slice(1)
          : cleaned;
    if (digits.length !== 10 || !/^[6-9]\d{9}$/.test(digits)) {
      setAlert({
        type: 'error',
        message:
          'Admin mobile number must be a valid 10-digit Indian number starting with 6, 7, 8, or 9 (e.g. +91 98765 43210).',
      });
      return;
    }

    try {
      setTestingSms(true);
      setSmsTestFeedback(null);
      const res = await api.post('/notifications/test-sms', {
        phone: `+91${digits}`,
      });
      setSmsTestFeedback({
        type: 'success',
        message: res.message || 'Real test SMS dispatched to your phone!',
      });
    } catch (err) {
      setSmsTestFeedback({
        type: 'error',
        message:
          err.message ||
          'Failed to dispatch test SMS. Please ensure MSG91 credentials are configured in backend environment variables.',
      });
    } finally {
      setTestingSms(false);
    }
  };

  // Logout modal state
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // Auto-dismiss alerts after 5 seconds
  useEffect(() => {
    if (alert.message) {
      const timer = setTimeout(() => setAlert({ type: '', message: '' }), 5000);
      return () => clearTimeout(timer);
    }
  }, [alert]);

  // Fetch admin profile from backend
  const fetchProfile = async () => {
    try {
      setFetching(true);
      const res = await api.get('/admin/profile');
      if (res.success && res.data) {
        const data = res.data;
        setProfile(data);
        setEditForm({
          name: data.name || '',
          username: data.username || '',
          email: data.email || '',
          phone: data.phone || '',
          avatar: data.avatar || '👨‍💼',
          workshopName: data.serviceCentre?.name || 'Automotivemedium Central Service Centre',
          workshopAddress: data.serviceCentre?.address || 'Near Iskcon Cross Roads, SG Highway, Ahmedabad, Gujarat',
        });
        setSettingsForm({
          notifications: {
            emailNotifications: data.notifications?.emailNotifications ?? true,
            bookingNotifications: data.notifications?.bookingNotifications ?? true,
            bookingChannel: data.notifications?.bookingChannel || 'both',
            alertEmail: data.notifications?.alertEmail || data.email || '',
            alertPhone: data.notifications?.alertPhone || data.phone || '',
            smsProvider: data.notifications?.smsProvider || 'fast2sms',
            fast2smsApiKey: data.notifications?.fast2smsApiKey || '',
            twilioAccountSid: data.notifications?.twilioAccountSid || '',
            twilioAuthToken: data.notifications?.twilioAuthToken || '',
            twilioPhoneNumber: data.notifications?.twilioPhoneNumber || '',
            lowStockAlerts: data.notifications?.lowStockAlerts ?? true,
            serviceUpdates: data.notifications?.serviceUpdates ?? true,
          },
          language: data.language || 'English',
          dateFormat: data.dateFormat || 'DD/MM/YYYY',
        });
        updateUser(data);
      }
    } catch (err) {
      // Fallback with current user context info if backend not reachable
      if (user) {
        setProfile((prev) => ({
          ...prev,
          name: user.name || 'Administrator',
          username: user.username || 'admin',
          email: user.email || 'admin@automotivemedium.com',
          role: user.role || 'admin',
          createdAt: user.createdAt || new Date().toISOString(),
          lastLogin: new Date().toISOString(),
        }));
        setEditForm({
          name: user.name || 'Administrator',
          username: user.username || 'admin',
          email: user.email || 'admin@automotivemedium.com',
          phone: user.phone || '+91 98765 43210',
          avatar: user.avatar || '👨‍💼',
          workshopName: user.serviceCentre?.name || 'Automotivemedium Central Service Centre',
          workshopAddress: user.serviceCentre?.address || 'Near Iskcon Cross Roads, SG Highway, Ahmedabad, Gujarat',
        });
      }
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // Handle Edit Profile submission
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!editForm.name.trim()) {
      setAlert({ type: 'error', message: 'Full name is required.' });
      return;
    }
    if (!editForm.email.trim() || !editForm.email.includes('@')) {
      setAlert({ type: 'error', message: 'A valid email address is required.' });
      return;
    }

    try {
      setLoading(true);
      const res = await api.put('/admin/profile', editForm);
      if (res.success) {
        setAlert({ type: 'success', message: res.message || 'Profile updated successfully!' });
        setProfile(res.data);
        updateUser(res.data);
        setActiveTab('overview');
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Failed to update profile.' });
    } finally {
      setLoading(false);
    }
  };

  // Calculate Password Strength (0 to 100)
  const calculatePasswordStrength = (pwd) => {
    if (!pwd) return { score: 0, label: 'Too short', color: '#94a3b8' };
    let score = 0;
    if (pwd.length >= 8) score += 30;
    if (pwd.length >= 12) score += 15;
    if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) score += 20;
    if (/[0-9]/.test(pwd)) score += 20;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 15;

    if (score < 40) return { score, label: 'Weak', color: '#ef4444' };
    if (score < 75) return { score, label: 'Moderate', color: '#f59e0b' };
    return { score: 100, label: 'Strong & Secure', color: '#10b981' };
  };

  const passwordStrength = calculatePasswordStrength(passwordForm.newPassword);

  // Handle Change Password submission
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!passwordForm.currentPassword) {
      setAlert({ type: 'error', message: 'Please enter your current password.' });
      return;
    }
    if (passwordForm.newPassword.length < 8) {
      setAlert({ type: 'error', message: 'New password must be at least 8 characters long.' });
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setAlert({ type: 'error', message: 'New password and confirmation do not match.' });
      return;
    }

    try {
      setLoading(true);
      const res = await api.put('/admin/change-password', passwordForm);
      if (res.success) {
        setAlert({
          type: 'success',
          message: res.message || 'Password changed successfully! Keep it secure.',
        });
        setPasswordForm({
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Password update failed.' });
    } finally {
      setLoading(false);
    }
  };

  // Handle Settings submission
  const handleUpdateSettings = async (e) => {
    e.preventDefault();
    const phone = settingsForm.notifications.alertPhone;
    if (phone && phone.trim()) {
      const cleaned = phone.replace(/[^0-9]/g, '');
      const digits =
        cleaned.length === 12 && cleaned.startsWith('91')
          ? cleaned.slice(2)
          : cleaned.length === 11 && cleaned.startsWith('0')
            ? cleaned.slice(1)
            : cleaned;
      if (digits.length !== 10 || !/^[6-9]\d{9}$/.test(digits)) {
        setAlert({
          type: 'error',
          message:
            'Admin mobile number must be a valid 10-digit Indian number starting with 6, 7, 8, or 9 (e.g. +91 98765 43210).',
        });
        return;
      }
    }

    try {
      setLoading(true);
      const res = await api.put('/admin/settings', settingsForm);
      if (res.success) {
        setAlert({ type: 'success', message: 'Account preferences updated and saved!' });
        setProfile((prev) => ({
          ...prev,
          notifications: res.data.notifications,
          language: res.data.language,
          dateFormat: res.data.dateFormat,
        }));
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Failed to save settings.' });
    } finally {
      setLoading(false);
    }
  };

  // Format Dates nicely
  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      return new Date(dateStr).toLocaleString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="admin-profile-page">
      {/* Top Banner Alert */}
      {alert.message && (
        <div
          className={`profile-alert ${alert.type === 'success' ? 'profile-alert-success' : 'profile-alert-error'}`}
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

      {/* Hero Profile Overview Card */}
      <div className="profile-hero-card">
        <div className="profile-hero-content">
          <div className="profile-avatar-large" style={{ background: '#070b12', border: '2px solid rgba(249, 115, 22, 0.4)', borderRadius: '16px', padding: '6px' }}>
            <img
              src="/brand-logo.png"
              alt="Automotive Medium Logo"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
              }}
            />
          </div>

          <div className="profile-hero-info">
            <div className="profile-name-row">
              <h2>{profile.name || 'System Administrator'}</h2>
              <span className="badge badge-blue">
                <Shield size={12} style={{ marginRight: '4px' }} />
                {profile.role?.toUpperCase() || 'ADMIN'}
              </span>
              <span className="badge badge-green">
                <Check size={12} style={{ marginRight: '4px' }} />
                Active Account
              </span>
            </div>
            <p className="profile-hero-handle">
              @{profile.username || 'admin'} • {profile.email}
            </p>
            <div className="profile-hero-meta">
              <span>
                <Phone size={13} /> {profile.phone || 'No phone set'}
              </span>
              <span>
                <Calendar size={13} /> Member since {profile.createdAt ? new Date(profile.createdAt).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : 'Nov 2026'}
              </span>
              <span>
                <Clock size={13} /> Last login: {formatDate(profile.lastLogin)}
              </span>
            </div>
          </div>
        </div>

        <div className="profile-hero-actions">
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => setActiveTab('edit')}
          >
            Edit Profile
          </button>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => setActiveTab('password')}
          >
            <KeyRound size={14} />
            Change Password
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="profile-tabs-nav">
        <button
          className={`profile-tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <User size={16} />
          <span>My Profile</span>
        </button>
        <button
          className={`profile-tab-btn ${activeTab === 'edit' ? 'active' : ''}`}
          onClick={() => setActiveTab('edit')}
        >
          <Settings size={16} />
          <span>Edit Profile</span>
        </button>
        <button
          className={`profile-tab-btn ${activeTab === 'password' ? 'active' : ''}`}
          onClick={() => setActiveTab('password')}
        >
          <KeyRound size={16} />
          <span>Change Password</span>
        </button>
        <button
          className={`profile-tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => setActiveTab('settings')}
        >
          <Bell size={16} />
          <span>Notifications & Settings</span>
        </button>
        <button
          className={`profile-tab-btn ${activeTab === 'security' ? 'active' : ''}`}
          onClick={() => setActiveTab('security')}
        >
          <Shield size={16} />
          <span>Security & Session</span>
        </button>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="profile-section-card">
          <div className="card-header">
            <div className="card-title">
              <h3>Profile Information & Workshop Authority</h3>
              <p>Verified executive details, assigned service centre and credentials</p>
            </div>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setActiveTab('edit')}
            >
              Edit Details
            </button>
          </div>

          <div className="profile-details-grid">
            <div className="detail-item">
              <label>Full Name</label>
              <div className="detail-value">{profile.name || 'Not provided'}</div>
            </div>
            <div className="detail-item">
              <label>Username</label>
              <div className="detail-value font-mono">@{profile.username || 'admin'}</div>
            </div>
            <div className="detail-item">
              <label>Email Address</label>
              <div className="detail-value font-mono">{profile.email}</div>
            </div>
            <div className="detail-item">
              <label>Phone Number</label>
              <div className="detail-value">{profile.phone || '+91 98765 43210'}</div>
            </div>
            <div className="detail-item">
              <label>Workshop Name</label>
              <div className="detail-value">
                <span className="badge badge-blue" style={{ fontSize: '13px', fontWeight: '700' }}>
                  {profile.serviceCentre?.name || 'Automotivemedium Central Service Centre'}
                </span>
              </div>
            </div>
            <div className="detail-item">
              <label>Account Status</label>
              <div className="detail-value">
                <span className="badge badge-green">Active & Verified</span>
              </div>
            </div>
            <div className="detail-item">
              <label>Workshop Address</label>
              <div className="detail-value" style={{ lineHeight: 1.4 }}>
                {profile.serviceCentre?.address ? (
                  <span>
                    {profile.serviceCentre.address}
                    {profile.serviceCentre.city ? `, ${profile.serviceCentre.city}` : ''}
                  </span>
                ) : (
                  <span>Near Iskcon Cross Roads, SG Highway, Ahmedabad, Gujarat</span>
                )}
              </div>
            </div>
            <div className="detail-item">
              <label>System Language</label>
              <div className="detail-value">{profile.language || 'English'}</div>
            </div>
            <div className="detail-item">
              <label>Date Format</label>
              <div className="detail-value font-mono">{profile.dateFormat || 'DD/MM/YYYY'}</div>
            </div>
            <div className="detail-item">
              <label>Account Created Date</label>
              <div className="detail-value">{formatDate(profile.createdAt)}</div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: EDIT PROFILE */}
      {activeTab === 'edit' && (
        <div className="profile-section-card">
          <div className="card-header">
            <div className="card-title">
              <h3>Edit Profile Details</h3>
              <p>Update your personal information, username, and avatar</p>
            </div>
          </div>

          <form onSubmit={handleUpdateProfile} className="profile-form">
            {/* Avatar Selector */}
            <div className="form-group">
              <label>Choose Profile Avatar / Icon</label>
              <div className="avatar-picker-grid">
                {PRESET_AVATARS.map((emoji) => (
                  <button
                    type="button"
                    key={emoji}
                    className={`avatar-choice-btn ${editForm.avatar === emoji ? 'selected' : ''}`}
                    onClick={() => setEditForm({ ...editForm, avatar: emoji })}
                  >
                    <span>{emoji}</span>
                  </button>
                ))}
              </div>
              <div style={{ marginTop: '8px' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Or enter image URL (https://...)"
                  value={editForm.avatar}
                  onChange={(e) => setEditForm({ ...editForm, avatar: e.target.value })}
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label>
                  Full Name <span style={{ color: 'var(--danger)' }}>*</span>
                </label>
                <input
                  type="text"
                  className="form-input"
                  required
                  placeholder="e.g. Rahul Sharma"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>
                  Username <span style={{ color: 'var(--danger)' }}>*</span>
                </label>
                <input
                  type="text"
                  className="form-input"
                  required
                  placeholder="e.g. admin"
                  value={editForm.username}
                  onChange={(e) => setEditForm({ ...editForm, username: e.target.value })}
                />
                <small className="form-helper">Used to sign in alongside email.</small>
              </div>

              <div className="form-group">
                <label>
                  Email Address <span style={{ color: 'var(--danger)' }}>*</span>
                </label>
                <input
                  type="email"
                  className="form-input"
                  required
                  placeholder="e.g. admin@automotivemedium.com"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  className="form-input"
                  placeholder="e.g. +91 98765 43210"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label>
                  Workshop Name <span style={{ color: 'var(--danger)' }}>*</span>
                </label>
                <input
                  type="text"
                  className="form-input"
                  required
                  placeholder="e.g. Automotivemedium Central Service Centre"
                  value={editForm.workshopName}
                  onChange={(e) => setEditForm({ ...editForm, workshopName: e.target.value })}
                />
                <small className="form-helper">
                  Workshop name displayed at the top-left of the admin panel and on customer website.
                </small>
              </div>

              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label>
                  Workshop Address <span style={{ color: 'var(--danger)' }}>*</span>
                </label>
                <input
                  type="text"
                  className="form-input"
                  required
                  placeholder="e.g. Near Iskcon Cross Roads, SG Highway, Ahmedabad, Gujarat"
                  value={editForm.workshopAddress}
                  onChange={(e) => setEditForm({ ...editForm, workshopAddress: e.target.value })}
                />
                <small className="form-helper">
                  Primary workshop location displayed on customer website contact section & footer.
                </small>
              </div>
            </div>

            <div className="form-actions-bar">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setActiveTab('overview')}
                disabled={loading}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? <span className="spinner-sm"></span> : <Save size={16} />}
                <span>Save Profile Changes</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 3: CHANGE PASSWORD */}
      {activeTab === 'password' && (
        <div className="profile-section-card">
          <div className="card-header">
            <div className="card-title">
              <h3>Change Password & Authentication</h3>
              <p>Secure your administrative account with bcrypt encrypted credentials</p>
            </div>
          </div>

          <form onSubmit={handleChangePassword} className="profile-form">
            <div className="form-group" style={{ maxWidth: '500px' }}>
              <label>Current Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showPassword.current ? 'text' : 'password'}
                  className="form-input"
                  required
                  placeholder="Enter your current password"
                  value={passwordForm.currentPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                  }
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() =>
                    setShowPassword({ ...showPassword, current: !showPassword.current })
                  }
                >
                  {showPassword.current ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="form-group" style={{ maxWidth: '500px' }}>
              <label>New Password (Minimum 8 Characters)</label>
              <div className="password-input-wrapper">
                <input
                  type={showPassword.new ? 'text' : 'password'}
                  className="form-input"
                  required
                  placeholder="Create a strong new password"
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                  }
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() =>
                    setShowPassword({ ...showPassword, new: !showPassword.new })
                  }
                >
                  {showPassword.new ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {/* Password Strength Indicator */}
              {passwordForm.newPassword && (
                <div className="password-strength-box">
                  <div className="strength-header">
                    <span>Password Strength:</span>
                    <strong style={{ color: passwordStrength.color }}>
                      {passwordStrength.label}
                    </strong>
                  </div>
                  <div className="strength-bar-track">
                    <div
                      className="strength-bar-fill"
                      style={{
                        width: `${passwordStrength.score}%`,
                        backgroundColor: passwordStrength.color,
                      }}
                    ></div>
                  </div>
                  <ul className="strength-checklist">
                    <li className={passwordForm.newPassword.length >= 8 ? 'valid' : 'invalid'}>
                      {passwordForm.newPassword.length >= 8 ? '✓' : '•'} At least 8 characters
                    </li>
                    <li className={/[0-9]/.test(passwordForm.newPassword) ? 'valid' : 'invalid'}>
                      {/[0-9]/.test(passwordForm.newPassword) ? '✓' : '•'} Contains a number
                    </li>
                    <li className={/[^A-Za-z0-9]/.test(passwordForm.newPassword) ? 'valid' : 'invalid'}>
                      {/[^A-Za-z0-9]/.test(passwordForm.newPassword) ? '✓' : '•'} Contains a special symbol (!@#$%^&*)
                    </li>
                  </ul>
                </div>
              )}
            </div>

            <div className="form-group" style={{ maxWidth: '500px' }}>
              <label>Confirm New Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showPassword.confirm ? 'text' : 'password'}
                  className="form-input"
                  required
                  placeholder="Re-type new password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                  }
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() =>
                    setShowPassword({ ...showPassword, confirm: !showPassword.confirm })
                  }
                >
                  {showPassword.confirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {passwordForm.confirmPassword &&
                passwordForm.newPassword !== passwordForm.confirmPassword && (
                  <small style={{ color: 'var(--danger)', marginTop: '4px', display: 'block' }}>
                    Passwords do not match.
                  </small>
                )}
            </div>

            <div className="form-actions-bar">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
                  setActiveTab('overview');
                }}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? <span className="spinner-sm"></span> : <KeyRound size={16} />}
                <span>Save New Password</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 4: SETTINGS & NOTIFICATIONS */}
      {activeTab === 'settings' && (
        <div className="profile-section-card">
          <div className="card-header">
            <div className="card-title">
              <h3>Notification & Regional Preferences</h3>
              <p>Configure automated system alerts and localization preferences</p>
            </div>
          </div>

          <form onSubmit={handleUpdateSettings} className="profile-form">
            <h4 className="settings-subheading">Workshop Alerts & Notifications</h4>
            <div className="settings-toggle-list">
              <div className="toggle-row">
                <div className="toggle-info">
                  <strong>Email Notifications</strong>
                  <p>Receive executive activity summaries and daily workshop KPI reports via email.</p>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={settingsForm.notifications.emailNotifications}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        notifications: {
                          ...settingsForm.notifications,
                          emailNotifications: e.target.checked,
                        },
                      })
                    }
                  />
                  <span className="slider"></span>
                </label>
              </div>

              <div className="toggle-row">
                <div className="toggle-info">
                  <strong>Booking & Job Card Alerts</strong>
                  <p>Get real-time alerts whenever a customer books a new car service or inspection.</p>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={settingsForm.notifications.bookingNotifications}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        notifications: {
                          ...settingsForm.notifications,
                          bookingNotifications: e.target.checked,
                        },
                      })
                    }
                  />
                  <span className="slider"></span>
                </label>
              </div>

              <div className="toggle-row">
                <div className="toggle-info">
                  <strong>Low Stock Inventory Alerts</strong>
                  <p>Trigger automatic alerts when critical spare parts drop below safety thresholds.</p>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={settingsForm.notifications.lowStockAlerts}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        notifications: {
                          ...settingsForm.notifications,
                          lowStockAlerts: e.target.checked,
                        },
                      })
                    }
                  />
                  <span className="slider"></span>
                </label>
              </div>

              <div className="toggle-row">
                <div className="toggle-info">
                  <strong>Service Workflow Updates</strong>
                  <p>Receive notifications when job stages transition from Booked to Inspection or Completed.</p>
                </div>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={settingsForm.notifications.serviceUpdates}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        notifications: {
                          ...settingsForm.notifications,
                          serviceUpdates: e.target.checked,
                        },
                      })
                    }
                  />
                  <span className="slider"></span>
                </label>
              </div>
            </div>

            {/* Dedicated Service Booking Intake Notification Preferences */}
            <div
              className="booking-alert-preferences-box"
              style={{
                marginTop: '20px',
                padding: '20px',
                borderRadius: '12px',
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                <span style={{ fontSize: '22px' }}>🔔</span>
                <div>
                  <strong style={{ fontSize: '15px', color: '#ffffff' }}>
                    Service Booking Alert Destination & Channel Preference
                  </strong>
                  <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#cbd5e1' }}>
                    Select whether customer service booking notifications (customer name, phone, car name, plate & service type) should be sent to your Phone Number, Email, or Both.
                  </p>
                </div>
              </div>

              {/* 3 Channel Selection Cards */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: '12px',
                  marginTop: '16px',
                  marginBottom: '16px',
                }}
              >
                <div
                  className={`channel-card ${settingsForm.notifications.bookingChannel === 'both' ? 'active' : ''}`}
                  onClick={() =>
                    setSettingsForm({
                      ...settingsForm,
                      notifications: { ...settingsForm.notifications, bookingChannel: 'both' },
                    })
                  }
                  style={{
                    padding: '14px',
                    borderRadius: '10px',
                    border:
                      settingsForm.notifications.bookingChannel === 'both'
                        ? '2px solid #f97316'
                        : '1px solid rgba(255, 255, 255, 0.1)',
                    background:
                      settingsForm.notifications.bookingChannel === 'both' ? 'rgba(249, 115, 22, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '6px',
                    }}
                  >
                    <span style={{ fontSize: '18px' }}>🔔</span>
                    {settingsForm.notifications.bookingChannel === 'both' && (
                      <span
                        style={{
                          fontSize: '10px',
                          fontWeight: '700',
                          color: '#f97316',
                          background: 'rgba(249, 115, 22, 0.2)',
                          padding: '2px 6px',
                          borderRadius: '4px',
                        }}
                      >
                        ACTIVE
                      </span>
                    )}
                  </div>
                  <strong style={{ display: 'block', fontSize: '13px', color: '#ffffff' }}>
                    Both Phone & Email
                  </strong>
                  <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                    SMS to phone + Full email alert
                  </span>
                </div>

                <div
                  className={`channel-card ${settingsForm.notifications.bookingChannel === 'phone' ? 'active' : ''}`}
                  onClick={() =>
                    setSettingsForm({
                      ...settingsForm,
                      notifications: { ...settingsForm.notifications, bookingChannel: 'phone' },
                    })
                  }
                  style={{
                    padding: '14px',
                    borderRadius: '10px',
                    border:
                      settingsForm.notifications.bookingChannel === 'phone'
                        ? '2px solid #f97316'
                        : '1px solid rgba(255, 255, 255, 0.1)',
                    background:
                      settingsForm.notifications.bookingChannel === 'phone' ? 'rgba(249, 115, 22, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '6px',
                    }}
                  >
                    <span style={{ fontSize: '18px' }}>📱</span>
                    {settingsForm.notifications.bookingChannel === 'phone' && (
                      <span
                        style={{
                          fontSize: '10px',
                          fontWeight: '700',
                          color: '#f97316',
                          background: 'rgba(249, 115, 22, 0.2)',
                          padding: '2px 6px',
                          borderRadius: '4px',
                        }}
                      >
                        ACTIVE
                      </span>
                    )}
                  </div>
                  <strong style={{ display: 'block', fontSize: '13px', color: '#ffffff' }}>
                    Phone Number Only
                  </strong>
                  <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                    Instant SMS alert to Admin phone
                  </span>
                </div>

                <div
                  className={`channel-card ${settingsForm.notifications.bookingChannel === 'email' ? 'active' : ''}`}
                  onClick={() =>
                    setSettingsForm({
                      ...settingsForm,
                      notifications: { ...settingsForm.notifications, bookingChannel: 'email' },
                    })
                  }
                  style={{
                    padding: '14px',
                    borderRadius: '10px',
                    border:
                      settingsForm.notifications.bookingChannel === 'email'
                        ? '2px solid #f97316'
                        : '1px solid rgba(255, 255, 255, 0.1)',
                    background:
                      settingsForm.notifications.bookingChannel === 'email' ? 'rgba(249, 115, 22, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '6px',
                    }}
                  >
                    <span style={{ fontSize: '18px' }}>✉️</span>
                    {settingsForm.notifications.bookingChannel === 'email' && (
                      <span
                        style={{
                          fontSize: '10px',
                          fontWeight: '700',
                          color: '#f97316',
                          background: 'rgba(249, 115, 22, 0.2)',
                          padding: '2px 6px',
                          borderRadius: '4px',
                        }}
                      >
                        ACTIVE
                      </span>
                    )}
                  </div>
                  <strong style={{ display: 'block', fontSize: '13px', color: '#ffffff' }}>
                    Email Only
                  </strong>
                  <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                    HTML intake job card to Admin email
                  </span>
                </div>
              </div>

              {/* Destination inputs */}
              <div className="form-grid-2" style={{ marginTop: '12px' }}>
                {(settingsForm.notifications.bookingChannel === 'both' ||
                  settingsForm.notifications.bookingChannel === 'phone') && (
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label style={{ fontSize: '12px', fontWeight: '600' }}>
                      Admin Mobile Number for SMS / Phone Alerts
                    </label>
                    <input
                      type="tel"
                      className="form-input"
                      placeholder="e.g. +91 98765 43210"
                      value={settingsForm.notifications.alertPhone}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          notifications: {
                            ...settingsForm.notifications,
                            alertPhone: e.target.value,
                          },
                        })
                      }
                    />
                    <small className="form-helper" style={{ fontSize: '11px', color: '#64748b' }}>
                      Customer details & booked service will be messaged to this number.
                    </small>
                  </div>
                )}

                {(settingsForm.notifications.bookingChannel === 'both' ||
                  settingsForm.notifications.bookingChannel === 'email') && (
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label style={{ fontSize: '12px', fontWeight: '600' }}>
                      Admin Email Address for Booking Notifications
                    </label>
                    <input
                      type="email"
                      className="form-input"
                      placeholder="e.g. admin@automotivemedium.com"
                      value={settingsForm.notifications.alertEmail}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          notifications: {
                            ...settingsForm.notifications,
                            alertEmail: e.target.value,
                          },
                        })
                      }
                    />
                    <small className="form-helper" style={{ fontSize: '11px', color: '#64748b' }}>
                      Complete service intake job card will be delivered to this email.
                    </small>
                  </div>
                )}
              </div>

              {/* Real-Time SMS Gateway Provider Settings (MSG91 Preferred for India) */}
              {(settingsForm.notifications.bookingChannel === 'both' ||
                settingsForm.notifications.bookingChannel === 'phone') && (
                <div
                  style={{
                    marginTop: '16px',
                    padding: '18px',
                    borderRadius: '10px',
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '12px',
                      flexWrap: 'wrap',
                      gap: '8px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Smartphone size={18} color="#f97316" />
                      <strong style={{ fontSize: '14px', color: '#ffffff' }}>
                        Admin Booking SMS Notification Gateway (MSG91 / Twilio)
                      </strong>
                    </div>
                    <span
                      style={{
                        fontSize: '11px',
                        background: 'rgba(249, 115, 22, 0.2)',
                        color: '#f97316',
                        padding: '2px 8px',
                        borderRadius: '999px',
                        fontWeight: '700',
                      }}
                    >
                      MSG91 India Official
                    </span>
                  </div>

                  <p style={{ fontSize: '12px', color: '#cbd5e1', margin: '0 0 14px', lineHeight: 1.5 }}>
                    Real-time carrier SMS notifications are dispatched directly to the admin phone via <strong>MSG91</strong> (India's leading enterprise SMS gateway) with Twilio fallback. SMS reaches your actual mobile inbox even when the browser is closed or your phone is locked.
                  </p>

                  <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={testingSms || !settingsForm.notifications.alertPhone}
                      onClick={handleTestSms}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '8px 16px',
                        fontWeight: '600',
                      }}
                    >
                      {testingSms ? <span className="spinner-sm"></span> : <Send size={14} />}
                      <span>Send Test SMS to Admin Phone</span>
                    </button>
                    <span style={{ fontSize: '11px', color: '#64748b', alignSelf: 'center' }}>
                      Will send test booking message to: <strong>{settingsForm.notifications.alertPhone || 'No phone set'}</strong>
                    </span>
                  </div>

                  {smsTestFeedback && (
                    <div
                      style={{
                        padding: '10px 14px',
                        borderRadius: '6px',
                        fontSize: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        background:
                          smsTestFeedback.type === 'success' ? '#f0fdf4' : '#fef2f2',
                        border: `1px solid ${
                          smsTestFeedback.type === 'success' ? '#bbf7d0' : '#fecaca'
                        }`,
                        color:
                          smsTestFeedback.type === 'success' ? '#166534' : '#991b1b',
                        marginTop: '12px',
                      }}
                    >
                      {smsTestFeedback.type === 'success' ? (
                        <CheckCircle2 size={16} />
                      ) : (
                        <AlertCircle size={16} />
                      )}
                      <span>{smsTestFeedback.message}</span>
                    </div>
                  )}

                  <div
                    style={{
                      marginTop: '14px',
                      padding: '10px 12px',
                      background: '#f8fafc',
                      borderRadius: '6px',
                      border: '1px solid #e2e8f0',
                      fontSize: '11px',
                      color: '#64748b',
                    }}
                  >
                    <strong>Secure Backend Gateway Configuration:</strong> Credentials (<code>MSG91_AUTH_KEY</code>, <code>MSG91_SENDER_ID</code>, <code>MSG91_TEMPLATE_ID</code>, <code>SMS_ENABLED</code>) are managed exclusively through backend environment variables for enterprise-grade security.
                  </div>
                </div>
              )}
            </div>

            <h4 className="settings-subheading" style={{ marginTop: '28px' }}>
              Regional & Display Preferences
            </h4>
            <div className="form-grid-2">
              <div className="form-group">
                <label>Language Preference</label>
                <select
                  className="form-input"
                  value={settingsForm.language}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, language: e.target.value })
                  }
                >
                  <option value="English">English (United Kingdom / India)</option>
                  <option value="Hindi">हिन्दी (Hindi)</option>
                  <option value="Gujarati">ગુજરાતી (Gujarati)</option>
                </select>
              </div>

              <div className="form-group">
                <label>Date Format Preference</label>
                <select
                  className="form-input"
                  value={settingsForm.dateFormat}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, dateFormat: e.target.value })
                  }
                >
                  <option value="DD/MM/YYYY">DD/MM/YYYY (Standard Indian - 25/11/2026)</option>
                  <option value="MM/DD/YYYY">MM/DD/YYYY (US Format - 11/25/2026)</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD (ISO Format - 2026-11-25)</option>
                </select>
              </div>
            </div>

            <div className="form-actions-bar">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setActiveTab('overview')}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? <span className="spinner-sm"></span> : <Save size={16} />}
                <span>Save Preferences</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 5: SECURITY & SESSION */}
      {activeTab === 'security' && (
        <div className="profile-section-card">
          <div className="card-header">
            <div className="card-title">
              <h3>Security Status & Session Management</h3>
              <p>Active audit logs, authentication protocols and session termination</p>
            </div>
          </div>

          <div className="security-status-grid">
            <div className="security-card">
              <div className="security-card-icon green">
                <Shield size={24} />
              </div>
              <div className="security-card-content">
                <h4>Account Status</h4>
                <p>Status: <strong style={{ color: '#10b981' }}>Active & Verified</strong></p>
                <small>Full administrative privileges across workshop systems.</small>
              </div>
            </div>

            <div className="security-card">
              <div className="security-card-icon blue">
                <Lock size={24} />
              </div>
              <div className="security-card-content">
                <h4>Password Protection</h4>
                <p>Bcrypt 10-round salted hash</p>
                <button
                  className="btn btn-secondary btn-sm"
                  style={{ marginTop: '8px' }}
                  onClick={() => setActiveTab('password')}
                >
                  Change Password
                </button>
              </div>
            </div>

            <div className="security-card">
              <div className="security-card-icon amber">
                <Clock size={24} />
              </div>
              <div className="security-card-content">
                <h4>Last Login Activity</h4>
                <p>{formatDate(profile.lastLogin)}</p>
                <small>Authenticated via secure HTTP-Only Cookie + JWT.</small>
              </div>
            </div>
          </div>

          <div className="danger-zone-box">
            <div className="danger-zone-info">
              <h4>Sign Out Session</h4>
              <p>
                Safely end your current session and clear stored authentication credentials.
              </p>
            </div>
            <button
              className="btn btn-danger"
              onClick={() => setShowLogoutModal(true)}
            >
              <LogOut size={16} />
              <span>Sign Out Admin</span>
            </button>
          </div>
        </div>
      )}

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '420px', textAlign: 'center' }}>
            <div
              style={{
                width: '54px',
                height: '54px',
                borderRadius: '50%',
                background: '#fee2e2',
                color: '#ef4444',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px',
              }}
            >
              <LogOut size={26} />
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '8px' }}>
              Confirm Admin Sign Out
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '24px' }}>
              Are you sure you want to log out of <strong>Automotivemedium</strong>? You will need to sign in again to access the dashboard.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button
                className="btn btn-secondary"
                onClick={() => setShowLogoutModal(false)}
              >
                Cancel
              </button>
              <button
                className="btn btn-danger"
                onClick={() => {
                  setShowLogoutModal(false);
                  logout();
                }}
              >
                Yes, Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
