import React, { useState } from 'react';

export default function HeroCarShowcase() {
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <div className="hero-standalone-car-container">
      {/* Atmospheric Red & Orange Ambient Backlight (Matches AutoGlow aesthetic) */}
      <div className="hero-car-ambient-glow"></div>
      <div className="hero-car-ground-shadow"></div>

      {/* Pure Standalone Sports Car Visual – No Box, No Frame */}
      <div className="hero-standalone-car-wrapper">
        <img
          src="/images/hero-car-isolated.png"
          alt="Automotive Medium Precision Car Service"
          className={`hero-standalone-car-img ${imageLoaded ? 'loaded' : 'loading'}`}
          onLoad={() => setImageLoaded(true)}
          loading="eager"
        />
      </div>
    </div>
  );
}
