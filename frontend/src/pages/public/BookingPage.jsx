import React from 'react';
import { useLocation } from 'react-router-dom';
import Header from '../../components/public/Header';
import BookingSection from '../../components/public/BookingSection';
import Footer from '../../components/public/Footer';

export default function BookingPage() {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const serviceParam = searchParams.get('service') || 'General Service';

  return (
    <div className="public-page-wrapper">
      <Header />
      <div style={{ paddingTop: '80px', paddingBottom: '60px' }}>
        <BookingSection preselectedService={serviceParam} />
      </div>
      <Footer />
    </div>
  );
}
