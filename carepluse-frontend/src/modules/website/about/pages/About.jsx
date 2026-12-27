import React from 'react';
import './About.css';
import AboutHero from '../components/AboutHero/AboutHero';
import AboutMissionVision from '../components/AboutMissionVision/AboutMissionVision';
import AboutCorePillars from '../components/AboutCorePillars/AboutCorePillars';
import AboutClinicalRigor from '../components/AboutClinicalRigor/AboutClinicalRigor';
import AboutSpecialists from '../components/AboutSpecialists/AboutSpecialists';
import AboutCta from '../components/AboutCta/AboutCta';

/**
 * About page — composes one component per section.
 * Each section keeps its own data, markup and styles in its own file:
 *   AboutHero · AboutMissionVision · AboutCorePillars ·
 *   AboutClinicalRigor · AboutSpecialists · AboutCta
 */
export function About() {
  return (
    <div className="about-page">
      <AboutHero />
      <AboutMissionVision />
      <AboutCorePillars />
      <AboutClinicalRigor />
      <AboutSpecialists />
      <AboutCta />
    </div>
  );
}

export default About;
