import React from 'react';
import { ShieldCheck, Cpu, Users, Wrench, Award, CheckCircle2 } from 'lucide-react';

export default function AboutSection() {
  return (
    <section id="about" className="public-about-section">
      <div className="public-container">
        <div className="about-grid">
          {/* Left Column: Visual Showcase */}
          <div className="about-visual">
            <div className="about-card-stat">
              <span className="stat-number">25,000+</span>
              <span className="stat-label">Cars Serviced Across India</span>
            </div>
            <div className="about-image-card">
              <div className="about-feature-box">
                <ShieldCheck size={28} color="#38bdf8" />
                <div>
                  <h4>Multi-Brand Authority</h4>
                  <p>Certified repairs for Maruti, Hyundai, Tata, Mahindra, Toyota, Honda, VW & luxury cars.</p>
                </div>
              </div>
              <div className="about-feature-box">
                <Cpu size={28} color="#38bdf8" />
                <div>
                  <h4>State-of-the-Art Diagnostics</h4>
                  <p>OBD-II live ECU telemetry scanners, 3D laser alignment, and computerized paint matching.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Narrative */}
          <div className="about-content">
            <div className="section-badge">
              <Award size={13} color="#38bdf8" />
              <span>About Automotivemedium</span>
            </div>
            <h2 className="section-title">
              Redefining Multi-Brand <span style={{ color: '#38bdf8' }}>Car Service Excellence</span>
            </h2>
            <p className="about-lead">
              Automotivemedium was founded with a singular mission: to provide car owners with transparent, dealership-grade vehicle maintenance without exorbitant markup costs.
            </p>
            <p className="about-body">
              Our workshops combine master technicians with computerized diagnostic technology and an integrated genuine spare parts supply chain. Whether you drive a daily hatchback or a luxury European sedan, we ensure your vehicle operates at peak performance, safety, and fuel efficiency.
            </p>

            <div className="about-checklist">
              <div className="check-item">
                <CheckCircle2 size={16} color="#10b981" />
                <span>Professional car servicing with 40-point intake audit</span>
              </div>
              <div className="check-item">
                <CheckCircle2 size={16} color="#10b981" />
                <span>Experienced ASE-certified master mechanics</span>
              </div>
              <div className="check-item">
                <CheckCircle2 size={16} color="#10b981" />
                <span>Modern diagnostic scanners & computerized bays</span>
              </div>
              <div className="check-item">
                <CheckCircle2 size={16} color="#10b981" />
                <span>100% genuine OEM spare parts warranty</span>
              </div>
              <div className="check-item">
                <CheckCircle2 size={16} color="#10b981" />
                <span>Customer-focused transparent job card pricing</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
