import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getInitials } from "../../utils/image";
import "./Navbar.css";

/** Where "my profile" lives for each kind of account */
const PROFILE_PATH = { admin: "/admin/profile", nurse: "/nurse/profile", user: "/profile" };

/** Round profile photo, or the person's initials when they have no photo */
function UserAvatar({ user, size = 36 }) {
  const name = user?.name || user?.fullName || "";
  const [brokenSrc, setBrokenSrc] = useState(null);
  if (user?.avatar && brokenSrc !== user.avatar) {
    return (
      <img
        className="navbar__avatar"
        src={user.avatar}
        alt=""
        width={size}
        height={size}
        onError={() => setBrokenSrc(user.avatar)}
      />
    );
  }
  return (
    <span className="navbar__avatar navbar__avatar--initials" style={{ width: size, height: size }} aria-hidden="true">
      {getInitials(name)}
    </span>
  );
}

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
  const { user, role, isAuthenticated } = useAuth();

  const fullName = user?.name || user?.fullName || "My Account";
  const firstName = fullName.split(" ")[0];
  const profilePath = PROFILE_PATH[role] || "/profile";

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
          {isAuthenticated ? (
            <Link to={profilePath} className="navbar__user" title={`${fullName} — view profile`}>
              <UserAvatar user={user} size={36} />
              <span className="navbar__user-name">{firstName}</span>
            </Link>
          ) : (
            <Link to="/login" className="navbar__btn navbar__btn--login">Login</Link>
          )}
        </div>

        {/* Phones: Book/Login move into the menu, but the signed-in person's photo stays in the bar */}
        {isAuthenticated && (
          <Link to={profilePath} className="navbar__user-compact" aria-label={`${fullName} — view profile`}>
            <UserAvatar user={user} size={40} />
          </Link>
        )}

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
          {isAuthenticated ? (
            <Link to={profilePath} className="navbar__mobile-user">
              <UserAvatar user={user} size={40} />
              <span>
                <strong>{fullName}</strong>
                <small>View my profile</small>
              </span>
            </Link>
          ) : (
            <Link to="/login" className="navbar__btn navbar__btn--login">Login</Link>
          )}
        </div>
      </div>

      {menuOpen && <div className="navbar__backdrop" aria-hidden="true" />}
    </header>
  );
};

export default Navbar;
