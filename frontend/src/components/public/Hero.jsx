import React from 'react';
import { CalendarCheck, ChevronRight, CheckCircle2, ShieldCheck, Award, Wrench, Sparkles } from 'lucide-react';

export default function Hero({ onBookClick, onExploreClick }) {
  const scrollTo = (id) => {
    const el = document.querySelector(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      window.history.pushState(null, '', id);
    }
  };

  return (
    <section id="home" className="public-hero-section">
      <div className="public-container">
        <div className="hero-grid">
          {/* Left Column: Headlines & Call to Actions */}
          <div className="hero-content">
            <div className="hero-badge">
              <Sparkles size={14} color="#f97316" />
              <span>India's Premium Multi-Brand Workshop Network</span>
            </div>

            <h1 className="hero-title">
              Precision Car Care.{' '}
              <span className="hero-title-accent">Engineered for Excellence.</span>
            </h1>

            <p className="hero-description">
              Experience championship-grade multi-brand car servicing, certified technicians, 100% genuine OEM parts, and transparent digital job management — all in one modern platform.
            </p>

            <div className="hero-cta-group">
              <button
                className="btn btn-primary hero-btn-main"
                onClick={() => (onBookClick ? onBookClick() : scrollTo('#book-service'))}
              >
                <CalendarCheck size={18} />
                <span>Book Your Service</span>
              </button>

              <button
                className="btn btn-outline hero-btn-outline"
                onClick={() => (onExploreClick ? onExploreClick() : scrollTo('#services'))}
              >
                <span>Explore Packages</span>
                <ChevronRight size={16} />
              </button>
            </div>

            {/* 4 Premium Value Highlights */}
            <div className="hero-highlights">
              <div className="highlight-item">
                <div className="highlight-icon">
                  <Award size={18} color="#f97316" />
                </div>
                <div>
                  <strong>Certified Master Mechanics</strong>
                  <p>OEM diagnostic specialists</p>
                </div>
              </div>

              <div className="highlight-item">
                <div className="highlight-icon">
                  <Wrench size={18} color="#f97316" />
                </div>
                <div>
                  <strong>Multi-Brand Expertise</strong>
                  <p>Maruti, Hyundai, Tata, Honda &amp; more</p>
                </div>
              </div>

              <div className="highlight-item">
                <div className="highlight-icon">
                  <ShieldCheck size={18} color="#f97316" />
                </div>
                <div>
                  <strong>100% Genuine OEM Spares</strong>
                  <p>Guaranteed authentic parts</p>
                </div>
              </div>

              <div className="highlight-item">
                <div className="highlight-icon">
                  <CheckCircle2 size={18} color="#f97316" />
                </div>
                <div>
                  <strong>Digital Job Transparency</strong>
                  <p>Real-time SMS &amp; service audit</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Clean Stage allowing background cinematic sports car to shine unobstructed */}
          <div className="hero-car-stage" aria-hidden="true"></div>
        </div>
      </div>
    </section>
  );
}
