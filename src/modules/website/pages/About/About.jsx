import React from 'react';
import './About.css';
import AboutHero from './AboutHero';
import AboutMissionVision from './AboutMissionVision';
import AboutCorePillars from './AboutCorePillars';
import AboutClinicalRigor from './AboutClinicalRigor';
import AboutSpecialists from './AboutSpecialists';
import AboutCta from './AboutCta';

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
