import React from 'react';
import Hero from '../components/Hero/Hero';
import WhyChooseUs from '../components/WhyChooseUs/WhyChooseUs';
import Services from '../../services/pages/Services';
import HowItWorks from '../components/HowItWorks/HowItWorks';
import HomeFaq from '../components/HomeFaq/HomeFaq';
// Not rendered here, but kept: importing it loads ServiceCard.css (and Card.css) into the site-wide
// stylesheet in this exact order, and other pages rely on those styles.
// eslint-disable-next-line no-unused-vars
import ServiceCard from '../components/ServiceCard/ServiceCard';
import NurseCard from '../components/NurseCard/NurseCard';
import HomeWhyCareMatters from '../components/HomeWhyCareMatters/HomeWhyCareMatters';
import HomeCta from '../components/HomeCta/HomeCta';
import HomeServiceModal from '../components/HomeServiceModal/HomeServiceModal';
import './Home.css';
import { useHome } from '../data/useHome';

export function Home() {
  const { navigate, selectedService, setSelectedService } = useHome();

  return (
    <div className="home-page">
      {/* 1. Hero Section */}
      <Hero />

      {/* 2. Why Choose Us */}
      <WhyChooseUs />

      {/* 3. Our Nursing Services Section */}
      <Services />

      {/* 4. Our Healthcare Professionals */}
      <NurseCard />

      {/* 5. How It Works */}
      <HowItWorks />

      {/* 6. Why Nursing Care Matters */}
      <HomeWhyCareMatters />

      {/* 7. Frequently Asked Questions */}
      <HomeFaq />

      {/* 8. Call-to-Action Section */}
      <HomeCta navigate={navigate} />

      {/* Service Details Modal */}
      {selectedService && (
        <HomeServiceModal navigate={navigate} selectedService={selectedService} setSelectedService={setSelectedService} />
      )}
    </div>
  );
}

export default Home;
