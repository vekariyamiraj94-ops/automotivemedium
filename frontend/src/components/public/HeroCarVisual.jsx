import React, { useState } from 'react';
import { Star, ShieldCheck, Zap, CheckCircle2, Award, Sparkles, Wrench } from 'lucide-react';

export default function HeroCarVisual() {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  // High-resolution, professional multi-brand automotive photography
  const primaryCarPhoto =
    'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1000&q=80';

  const supportedBrands = [
    { name: 'Maruti Suzuki', color: '#0284c7' },
    { name: 'Hyundai', color: '#0369a1' },
    { name: 'Tata Motors', color: '#1e40af' },
    { name: 'Mahindra', color: '#ea580c' },
    { name: 'Toyota', color: '#dc2626' },
    { name: 'Honda', color: '#475569' },
  ];

  return (
    <div className="hero-visual-card">
      <div className="hero-visual-glow"></div>

      {/* Main Showcase Container */}
      <div className="hero-visual-inner">
        {/* Top Header Badge */}
        <div className="hero-visual-top-bar">
          <div className="hero-visual-brand">
            <span className="visual-brand-icon">🚗</span>
            <div>
              <h3>AUTOMOTIVEMEDIUM</h3>
              <p>Multi-Brand Service Hub</p>
            </div>
          </div>
          <span className="visual-status-pill">
            <span className="live-pulse"></span>
            Workshop Open
          </span>
        </div>

        {/* Car Image Frame with Fallback & Floating Cards */}
        <div className="hero-car-frame">
          {!imageError ? (
            <img
              src={primaryCarPhoto}
              alt="Automotivemedium Multi-Brand Car Service"
              className={`hero-car-img ${imageLoaded ? 'loaded' : 'loading'}`}
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageError(true)}
              loading="eager"
            />
          ) : (
            /* Lightweight vector car illustration fallback */
            <div className="hero-car-svg-fallback">
              <svg viewBox="0 0 400 200" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect width="400" height="200" rx="16" fill="#f0f9ff" />
                <path d="M70 140 H330 L320 100 Q310 70 270 70 H130 Q90 70 80 100 Z" fill="#0284c7" />
                <path d="M125 78 H195 V102 H95 Z" fill="#e0f2fe" opacity="0.9" />
                <path d="M205 78 H265 L285 102 H205 Z" fill="#e0f2fe" opacity="0.9" />
                <circle cx="120" cy="140" r="26" fill="#0f172a" stroke="#ffffff" strokeWidth="6" />
                <circle cx="120" cy="140" r="12" fill="#94a3b8" />
                <circle cx="280" cy="140" r="26" fill="#0f172a" stroke="#ffffff" strokeWidth="6" />
                <circle cx="280" cy="140" r="12" fill="#94a3b8" />
                <rect x="310" y="112" width="16" height="10" rx="3" fill="#38bdf8" />
                <rect x="74" y="112" width="12" height="10" rx="3" fill="#ef4444" />
              </svg>
            </div>
          )}

          {/* Floating Badge 1: Top Right Rating */}
          <div className="hero-float-badge float-top-right">
            <div className="float-icon-star">
              <Star size={15} fill="#f59e0b" color="#f59e0b" />
            </div>
            <div>
              <strong>4.9 / 5.0 Rating</strong>
              <span>12,000+ Services Completed</span>
            </div>
          </div>

          {/* Floating Badge 2: Bottom Left Genuine Spares */}
          <div className="hero-float-badge float-bottom-left">
            <div className="float-icon-shield">
              <ShieldCheck size={16} color="#10b981" />
            </div>
            <div>
              <strong>100% Genuine Spares</strong>
              <span>OEM Warranty Protected</span>
            </div>
          </div>

          {/* Floating Badge 3: Fast Delivery */}
          <div className="hero-float-badge float-bottom-right">
            <div className="float-icon-zap">
              <Zap size={15} color="#f97316" />
            </div>
            <div>
              <strong>Same Day Delivery</strong>
              <span>90-Min Express Service</span>
            </div>
          </div>
        </div>

        {/* Supported OEM Brands Strip */}
        <div className="hero-brands-strip">
          <span className="brands-strip-title">Multi-Brand Workshop Network</span>
          <div className="brands-strip-pills">
            {supportedBrands.map((b) => (
              <span key={b.name} className="brand-logo-pill">
                <span className="brand-dot" style={{ backgroundColor: b.color }}></span>
                {b.name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
