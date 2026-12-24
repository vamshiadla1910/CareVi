import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, ChevronDown, UserRound, History, RefreshCw, LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useNotification } from "../../context/NotificationContext";
import { getInitials } from "../../utils/image";
import "./Navbar.css";
import { ROUTES } from '../../app/config/routes';

/** Where "my profile" lives for each kind of account */
const PROFILE_PATH = { admin: ROUTES.ADMIN_PROFILE, nurse: ROUTES.NURSE_PROFILE, user: ROUTES.PROFILE };

/** Items in the signed-in user's dropdown (profile path is filled in per role) */
const ACCOUNT_LINKS = [
  { key: "profile", label: "My Profile", icon: UserRound },
  { key: "history", label: "Booking History", icon: History, to: ROUTES.PROFILE_BOOKING_HISTORY },
  { key: "replacement", label: "Request Nurse Replacement", icon: RefreshCw, to: ROUTES.PROFILE_NURSE_REPLACEMENT },
];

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
  { to: ROUTES.HOME, label: "Home", end: true },
  { to: ROUTES.ABOUT, label: "About" },
  { to: ROUTES.SERVICES, label: "Services" },
  { to: ROUTES.JOBS, label: "Nursing Jobs" },
  { to: ROUTES.CONTACT, label: "Contact" },
];

const linkClass = ({ isActive }) => (isActive ? "navbar__link navbar__link--active" : "navbar__link");

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const headerRef = useRef(null);
  const userMenuRef = useRef(null);
  const userTriggerRef = useRef(null); // whichever trigger opened the menu (desktop chip or phone avatar)
  const { user, role, isAuthenticated, logout } = useAuth();
  const { addToast } = useNotification();

  const fullName = user?.name || user?.fullName || "My Account";
  const firstName = fullName.split(" ")[0];
  const profilePath = PROFILE_PATH[role] || ROUTES.PROFILE;
  // Admin and nurse accounts only get "My Profile"; bookings and replacements are patient features
  const accountLinks = ACCOUNT_LINKS
    .filter((l) => role === "user" || l.key === "profile")
    .map((l) => ({ ...l, to: l.to || profilePath }));

  // Close both menus whenever the route changes
  useEffect(() => {
    setMenuOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  const openUserMenu = (e, viaKeyboard = false) => {
    userTriggerRef.current = e.currentTarget;
    setMenuOpen(false);
    setUserMenuOpen((o) => !o);
    if (viaKeyboard) {
      requestAnimationFrame(() => userMenuRef.current?.querySelector('[role="menuitem"]')?.focus());
    }
  };

  const closeUserMenu = (returnFocus = false) => {
    setUserMenuOpen(false);
    if (returnFocus) userTriggerRef.current?.focus();
  };

  const handleLogout = () => {
    setUserMenuOpen(false);
    setMenuOpen(false);
    logout();
    addToast("You have been logged out.", "success");
    navigate(ROUTES.HOME, { replace: true });
  };

  // User dropdown: close on outside tap / Escape; arrow keys move between items
  useEffect(() => {
    if (!userMenuOpen) return undefined;

    const onPointer = (e) => {
      const inMenu = userMenuRef.current?.contains(e.target);
      const onTrigger = e.target.closest?.(".navbar__user, .navbar__user-compact");
      if (!inMenu && !onTrigger) setUserMenuOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeUserMenu(true);
        return;
      }
      const items = [...(userMenuRef.current?.querySelectorAll('[role="menuitem"]') || [])];
      if (!items.length) return;
      const i = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown") {
        e.preventDefault();
        items[(i + 1) % items.length].focus();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        items[(i - 1 + items.length) % items.length].focus();
      } else if (e.key === "Tab" && i !== -1) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [userMenuOpen]);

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
        <Link to={ROUTES.HOME} className="navbar__logo">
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
          <Link to={ROUTES.BOOK_APPOINTMENT} className="navbar__btn navbar__btn--book">Book Appointment</Link>
          {isAuthenticated ? (
            <button
              type="button"
              className={`navbar__user${userMenuOpen ? " is-open" : ""}`}
              aria-haspopup="menu"
              aria-expanded={userMenuOpen}
              aria-controls="navbar-user-menu"
              onClick={(e) => openUserMenu(e, e.detail === 0)}
            >
              <UserAvatar user={user} size={36} />
              <span className="navbar__user-name">{firstName}</span>
              <ChevronDown size={16} className="navbar__user-chevron" aria-hidden="true" />
            </button>
          ) : (
            <Link to={ROUTES.LOGIN} className="navbar__btn navbar__btn--login">Login</Link>
          )}
        </div>

        {/* Phones: Book/Login move into the menu, but the signed-in person's photo stays in the bar */}
        {isAuthenticated && (
          <button
            type="button"
            className="navbar__user-compact"
            aria-label={`${fullName} — account menu`}
            aria-haspopup="menu"
            aria-expanded={userMenuOpen}
            aria-controls="navbar-user-menu"
            onClick={(e) => openUserMenu(e, e.detail === 0)}
          >
            <UserAvatar user={user} size={40} />
          </button>
        )}

        {/* Signed-in user's dropdown */}
        {isAuthenticated && userMenuOpen && (
          <div id="navbar-user-menu" className="navbar__user-menu" role="menu" aria-label="Account" ref={userMenuRef}>
            <div className="navbar__user-menu-head" role="presentation">
              <UserAvatar user={user} size={44} />
              <span>
                <strong>{fullName}</strong>
                {user?.email && <small>{user.email}</small>}
              </span>
            </div>
            {accountLinks.map(({ key, label, icon: Icon, to }) => (
              <Link
                key={key}
                to={to}
                role="menuitem"
                className={`navbar__user-menu-item${location.pathname === to ? " is-active" : ""}`}
                onClick={() => setUserMenuOpen(false)}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{label}</span>
              </Link>
            ))}
            <div className="navbar__user-menu-divider" role="separator" />
            <button type="button" role="menuitem" className="navbar__user-menu-item navbar__user-menu-item--logout" onClick={handleLogout}>
              <LogOut size={18} aria-hidden="true" />
              <span>Log Out</span>
            </button>
          </div>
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
          <Link to={ROUTES.BOOK_APPOINTMENT} className="navbar__btn navbar__btn--book">Book Appointment</Link>
          {isAuthenticated ? (
            <div className="navbar__mobile-account">
              <div className="navbar__mobile-user">
                <UserAvatar user={user} size={40} />
                <span>
                  <strong>{fullName}</strong>
                  {user?.email && <small>{user.email}</small>}
                </span>
              </div>
              {accountLinks.map(({ key, label, icon: Icon, to }) => (
                <Link key={key} to={to} className="navbar__mobile-account-link">
                  <Icon size={18} aria-hidden="true" /> {label}
                </Link>
              ))}
              <button type="button" className="navbar__mobile-account-link navbar__mobile-account-link--logout" onClick={handleLogout}>
                <LogOut size={18} aria-hidden="true" /> Log Out
              </button>
            </div>
          ) : (
            <Link to={ROUTES.LOGIN} className="navbar__btn navbar__btn--login">Login</Link>
          )}
        </div>
      </div>

      {menuOpen && <div className="navbar__backdrop" aria-hidden="true" />}
    </header>
  );
};

export default Navbar;
