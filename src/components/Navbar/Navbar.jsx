import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import "./Navbar.css";

const NAV_LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/about", label: "About" },
  { to: "/services", label: "Services" },
  { to: "/jobs", label: "Nursing Jobs" },
  { to: "/contact", label: "Contact" },
];

const linkClass = ({ isActive }) => (isActive ? "navbar__link navbar__link--active" : "navbar__link");

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const headerRef = useRef(null);

  // Close the mobile menu whenever the route changes
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // While open: lock page scroll, close on Escape or on a tap outside the navbar
  useEffect(() => {
    if (!menuOpen) return undefined;

    const onKey = (e) => { if (e.key === "Escape") setMenuOpen(false); };
    const onPointer = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) setMenuOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [menuOpen]);

  return (
    <header className={`navbar${menuOpen ? " navbar--open" : ""}`} ref={headerRef}>
      <nav className="navbar__pill" aria-label="Main navigation">
        <Link to="/" className="navbar__logo">
          <span className="navbar__logo-icon">+</span>
          <span className="navbar__logo-text-wrap">
            <span className="navbar__logo-text">Care<span>Pulse</span></span>
            <span className="navbar__logo-sub">NURSING CONSULTANCY</span>
          </span>
        </Link>

        <ul className="navbar__links">
          {NAV_LINKS.map((l) => (
            <li key={l.to}><NavLink to={l.to} end={l.end} className={linkClass}>{l.label}</NavLink></li>
          ))}
        </ul>

        <div className="navbar__actions">
          <Link to="/book-appointment" className="navbar__btn navbar__btn--book">Book Appointment</Link>
          <Link to="/login" className="navbar__btn navbar__btn--login">Login</Link>
        </div>

        <button
          type="button"
          className="navbar__toggle"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="navbar-mobile-menu"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      <div
        id="navbar-mobile-menu"
        className="navbar__mobile"
        hidden={!menuOpen}
      >
        <ul className="navbar__mobile-links">
          {NAV_LINKS.map((l) => (
            <li key={l.to}><NavLink to={l.to} end={l.end} className={linkClass}>{l.label}</NavLink></li>
          ))}
        </ul>
        <div className="navbar__mobile-actions">
          <Link to="/book-appointment" className="navbar__btn navbar__btn--book">Book Appointment</Link>
          <Link to="/login" className="navbar__btn navbar__btn--login">Login</Link>
        </div>
      </div>

      {menuOpen && <div className="navbar__backdrop" aria-hidden="true" />}
    </header>
  );
};

export default Navbar;
