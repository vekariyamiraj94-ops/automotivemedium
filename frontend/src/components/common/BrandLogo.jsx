import React from 'react';

/**
 * Custom Brand Logo Component for Automotive Medium
 * Uses the user's exact uploaded sports car + gear insignia logo
 * styled with metallic silver & electric red/orange accents.
 */
export default function BrandLogo({ variant = 'full', size = 'md', className = '', style = {}, ...props }) {
  // Enhanced height profiles for prominent visibility
  const heights = {
    sm: 42,
    md: 56,
    lg: 72,
    xl: 92,
  }[size] || 56;

  if (variant === 'icon') {
    return (
      <div
        className={`brand-logo-icon-wrap ${className}`}
        style={{
          width: heights,
          height: heights,
          borderRadius: '14px',
          overflow: 'hidden',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#070b12',
          border: '1px solid rgba(255, 255, 255, 0.15)',
          boxShadow: '0 4px 14px rgba(0, 0, 0, 0.6)',
          flexShrink: 0,
          ...style,
        }}
        {...props}
      >
        <img
          src="/brand-logo-icon.png"
          alt="Automotive Medium Emblem"
          style={{
            width: '95%',
            height: 'auto',
            objectFit: 'contain',
          }}
        />
      </div>
    );
  }

  // Full variant: renders the authentic cropped user-provided logo image
  return (
    <div
      className={`brand-logo-full-wrap ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        cursor: 'pointer',
        ...style,
      }}
      {...props}
    >
      <img
        src="/brand-logo.png"
        alt="Automotive Medium"
        style={{
          height: `${heights}px`,
          width: 'auto',
          objectFit: 'contain',
          display: 'block',
          filter: 'drop-shadow(0 4px 16px rgba(0, 0, 0, 0.8))',
        }}
      />
    </div>
  );
}
