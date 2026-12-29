import React, { useState, useRef, useCallback } from 'react';
import { SERVICES_CATALOG as services } from '../../data/servicesData';
import Reveal from '../Reveal/Reveal';
import ServiceCard from '../ServiceCatalogCard/ServiceCatalogCard';
import ServiceModal from '../ServiceModal/ServiceModal';
import './ServicesPageSection.css';

/** Redesigned services section — used only on the /services page. */
export function ServicesPageSection() {
  const [selected, setSelected] = useState(null);
  const openerRef = useRef(null);
  // This is the first section on /services, so it must clear the floating navbar
  const isStandalonePage = true;

  const openDetails = useCallback((service, opener) => {
    openerRef.current = opener;
    setSelected(service);
  }, []);

  const closeDetails = useCallback(() => {
    setSelected(null);
    requestAnimationFrame(() => openerRef.current?.focus());
  }, []);

  return (
    <section
      className={`svc${isStandalonePage ? " svc--page" : ""}`}
      aria-labelledby="svc-title"
    >
      <div className="svc-inner">
        <header className="svc-intro">
          <span className="svc-pill">Our Services</span>
          <h1 id="svc-title" className="svc-title">
            Expert Nursing Care, <span>Right at Your Home</span>
          </h1>
          <p>From daily support to clinical procedures, find the care your family needs.</p>
        </header>

        <div className="svc-grid">
          {services.map((s) => (
            <Reveal key={s.id}>
              <ServiceCard service={s} onView={openDetails} />
            </Reveal>
          ))}
        </div>
      </div>

      <ServiceModal service={selected} onClose={closeDetails} />
    </section>
  );
}

export default ServicesPageSection;
