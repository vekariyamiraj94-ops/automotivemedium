import React, { useState } from 'react';
import Header from '../../components/public/Header';
import Hero from '../../components/public/Hero';
import ServicesSection from '../../components/public/ServicesSection';
import BookingSection from '../../components/public/BookingSection';
import AboutSection from '../../components/public/AboutSection';
import WhyChooseUs from '../../components/public/WhyChooseUs';
import ContactSection from '../../components/public/ContactSection';
import Footer from '../../components/public/Footer';

export default function Home() {
  const [selectedService, setSelectedService] = useState('General Service');

  // Handle URL hash on initial load or browser back/forward
  React.useEffect(() => {
    if (window.location.hash) {
      const el = document.querySelector(window.location.hash);
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 100);
      }
    }
  }, []);

  const handleSelectServiceFromCard = (serviceName) => {
    setSelectedService(serviceName);
    const bookingEl = document.querySelector('#book-service');
    if (bookingEl) {
      bookingEl.scrollIntoView({ behavior: 'smooth' });
      window.history.pushState(null, '', '#book-service');
    }
  };

  return (
    <div className="public-page-wrapper">
      <Header />
      <main>
        <Hero
          onBookClick={() => {
            const el = document.querySelector('#book-service');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
          onExploreClick={() => {
            const el = document.querySelector('#services');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
        />
        <ServicesSection onSelectService={handleSelectServiceFromCard} />
        <AboutSection />
        <WhyChooseUs />
        <BookingSection preselectedService={selectedService} />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
