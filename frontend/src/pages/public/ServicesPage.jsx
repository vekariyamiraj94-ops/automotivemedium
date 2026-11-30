import React from 'react';
import Header from '../../components/public/Header';
import ServicesSection from '../../components/public/ServicesSection';
import Footer from '../../components/public/Footer';
import { useNavigate } from 'react-router-dom';

export default function ServicesPage() {
  const navigate = useNavigate();

  const handleSelectService = (serviceName) => {
    navigate('/book-service?service=' + encodeURIComponent(serviceName));
  };

  return (
    <div className="public-page-wrapper">
      <Header />
      <div style={{ paddingTop: '80px' }}>
        <ServicesSection onSelectService={handleSelectService} />
      </div>
      <Footer />
    </div>
  );
}
