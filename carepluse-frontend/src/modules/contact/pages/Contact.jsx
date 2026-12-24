import React from "react";
import ContactReviews from "../components/ContactReviews/ContactReviews";
import ContactHero from '../components/ContactHero/ContactHero';
import ContactCards from '../components/ContactCards/ContactCards';
import ContactFindUs from '../components/ContactFindUs/ContactFindUs';
import "./Contact.css";


export default function Contact() {
  return (
    <div className="contact-page">

      {/* TOP */}
      <ContactHero />

      {/* 4 CARDS */}
      <ContactCards />

      {/* BOTTOM - LEFT FORM REMOVED, ONLY FIND US EASILY */}
      <ContactFindUs />

      <ContactReviews />

    </div>
  );
}