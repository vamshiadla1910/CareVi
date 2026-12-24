import React from "react";
import "./Services.css";
import HomeServices from "../components/HomeServices/HomeServices";
import ServicesPageSection from '../components/ServicesPageSection/ServicesPageSection';
import { useServices } from '../data/useServices';

/**
 * Services entry point:
 *  - /services page → the redesigned section below
 *  - Home page (and anywhere else) → the original section, unchanged (HomeServices.jsx)
 */
export default function Services() {
  return useServices().isServicesPage ? <ServicesPageSection /> : <HomeServices />;
}
