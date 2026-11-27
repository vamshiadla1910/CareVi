import { Link, NavLink } from "react-router-dom";
import "./Navbar.css";

const Navbar = () => {
  return (
    <header className="navbar">
      <nav className="navbar__pill">
        <Link to="/" className="navbar__logo">
          <span className="navbar__logo-icon">+</span>
          <span className="navbar__logo-text-wrap">
            <span className="navbar__logo-text">Care<span>Pulse</span></span>
            <span className="navbar__logo-sub">NURSING CONSULTANCY</span>
          </span>
        </Link>

        <ul className="navbar__links">
          <li><NavLink to="/" end className={({ isActive }) => (isActive ? "navbar__link navbar__link--active" : "navbar__link")}>Home</NavLink></li>
          <li><NavLink to="/about" className={({ isActive }) => (isActive ? "navbar__link navbar__link--active" : "navbar__link")}>About</NavLink></li>
          <li><NavLink to="/services" className={({ isActive }) => (isActive ? "navbar__link navbar__link--active" : "navbar__link")}>Services</NavLink></li>
          <li><NavLink to="/jobs" className={({ isActive }) => (isActive ? "navbar__link navbar__link--active" : "navbar__link")}>Nursing Jobs</NavLink></li>
          <li><NavLink to="/contact" className={({ isActive }) => (isActive ? "navbar__link navbar__link--active" : "navbar__link")}>Contact</NavLink></li>
        </ul>
 <div className="navbar__actions">
          <Link to="/book-appointment" className="navbar__btn navbar__btn--book">Book Appointment</Link>
          <Link to="/login" className="navbar__btn navbar__btn--login">Login</Link>
          <Link to="/register" className="navbar__btn navbar__btn--register">Register</Link>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;