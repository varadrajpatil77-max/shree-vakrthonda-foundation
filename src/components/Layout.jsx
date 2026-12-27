import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  Lock,
  Mail,
  MapPin,
  Megaphone,
  Menu,
  Phone,
  ShieldCheck,
  Sprout,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useAnnouncements } from '../hooks/useFoundationData';
import { FOUNDATION } from '../lib/config';

export function BrandLogo({ inverse = false }) {
  const { t } = useLanguage();
  return (
    <Link to="/" className="brand" aria-label={t.brandName}>
      <div className="brand-mark" aria-hidden="true">
        <Sprout size={21} strokeWidth={2} />
      </div>
      <div className="brand-text">
        <span className="brand-name" style={inverse ? { color: '#FFFFFF' } : undefined}>
          {t.brandName}
        </span>
        <span
          className="brand-loc"
          style={inverse ? { color: 'rgba(255,255,255,0.72)' } : undefined}
        >
          {t.locationShort}
        </span>
      </div>
    </Link>
  );
}

export default function Layout({ children }) {
  const { lang, setLang, t } = useLanguage();
  const { isSuperAdmin } = useAuth();
  const { announcements } = useAnnouncements();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const topAnnouncement = announcements[0];
  const isAboutActive =
    location.pathname === '/about' || location.pathname === '/mission-vision';
  const isSeniorActive =
    location.pathname === '/senior-assistance' ||
    location.pathname === '/apply-assistance';

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <a href="#main-content" className="skip-link">
        {t.nav.skip}
      </a>

      {topAnnouncement && (
        <div className="announcement-bar" role="region" aria-label={t.home.announcementTag}>
          <div className="container announcement-bar-inner">
            <span className="announcement-tag">
              <Megaphone size={11} style={{ marginRight: 4, verticalAlign: '-1px' }} />
              {t.home.announcementTag}
            </span>
            <span>
              {lang === 'mr' && topAnnouncement.title_mr
                ? topAnnouncement.title_mr
                : topAnnouncement.title_en}
              {(lang === 'mr' ? topAnnouncement.body_mr || topAnnouncement.body_en : topAnnouncement.body_en) &&
                ` — ${
                  lang === 'mr'
                    ? topAnnouncement.body_mr || topAnnouncement.body_en
                    : topAnnouncement.body_en
                }`}
            </span>
          </div>
        </div>
      )}

      <header className="site-header">
        <div className="container header-inner">
          <BrandLogo />

          <nav className="nav-desktop" aria-label="Main navigation">
            <NavLink to="/" end className="nav-link">
              {t.nav.home}
            </NavLink>

            <div className="nav-dropdown">
              <button
                type="button"
                className={`nav-link${isAboutActive ? ' active' : ''}`}
                aria-haspopup="true"
              >
                {t.nav.aboutGroup}
                <ChevronDown size={15} />
              </button>
              <div className="nav-dropdown-menu">
                <div className="nav-dropdown-panel">
                  <NavLink to="/about">{t.nav.about}</NavLink>
                  <NavLink to="/mission-vision">{t.nav.missionVision}</NavLink>
                </div>
              </div>
            </div>

            <NavLink to="/activities" className="nav-link">
              {t.nav.activities}
            </NavLink>

            <div className="nav-dropdown">
              <button
                type="button"
                className={`nav-link${isSeniorActive ? ' active' : ''}`}
                aria-haspopup="true"
              >
                {t.nav.seniorGroup}
                <ChevronDown size={15} />
              </button>
              <div className="nav-dropdown-menu">
                <div className="nav-dropdown-panel">
                  <NavLink to="/senior-assistance">{t.nav.seniorAssistance}</NavLink>
                  <NavLink to="/apply-assistance">{t.nav.applyAssistance}</NavLink>
                </div>
              </div>
            </div>

            <NavLink to="/gallery" className="nav-link">
              {t.nav.gallery}
            </NavLink>
            <NavLink to="/transparency" className="nav-link">
              {t.nav.transparency}
            </NavLink>
            <NavLink to="/donations" className="nav-link">
              {t.nav.donations}
            </NavLink>
            <NavLink to="/contact" className="nav-link">
              {t.nav.contact}
            </NavLink>
          </nav>

          <div className="header-actions">
            <div className="lang-toggle" role="group" aria-label="Language switcher">
              <button
                type="button"
                id="lang-en-btn"
                className={lang === 'en' ? 'active' : ''}
                onClick={() => setLang('en')}
                aria-pressed={lang === 'en'}
              >
                EN
              </button>
              <button
                type="button"
                id="lang-mr-btn"
                className={lang === 'mr' ? 'active' : ''}
                onClick={() => setLang('mr')}
                aria-pressed={lang === 'mr'}
              >
                मराठी
              </button>
            </div>

            <Link
              to={isSuperAdmin ? '/admin/dashboard' : '/admin/login'}
              className="btn btn-outline btn-sm admin-nav-btn"
              id="nav-admin-link"
            >
              {isSuperAdmin ? <ShieldCheck size={15} /> : <Lock size={14} />}
              {isSuperAdmin ? t.nav.dashboard : t.nav.admin}
            </Link>

            <button
              type="button"
              className="menu-toggle"
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <>
          <div
            className="mobile-drawer-backdrop"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="mobile-drawer" role="dialog" aria-label="Mobile navigation">
            <div className="mobile-drawer-head">
              <BrandLogo />
              <button
                type="button"
                className="menu-toggle"
                aria-label="Close navigation menu"
                onClick={() => setMobileOpen(false)}
              >
                <X size={20} />
              </button>
            </div>

            <nav className="mobile-nav-list">
              <NavLink to="/" end>
                {t.nav.home} <ChevronRight size={16} />
              </NavLink>
              <NavLink to="/about">
                {t.nav.about} <ChevronRight size={16} />
              </NavLink>
              <NavLink to="/mission-vision">
                {t.nav.missionVision} <ChevronRight size={16} />
              </NavLink>
              <NavLink to="/activities">
                {t.nav.activities} <ChevronRight size={16} />
              </NavLink>
              <NavLink to="/senior-assistance">
                {t.nav.seniorAssistance} <ChevronRight size={16} />
              </NavLink>
              <NavLink to="/apply-assistance">
                {t.nav.applyAssistance} <ChevronRight size={16} />
              </NavLink>
              <NavLink to="/gallery">
                {t.nav.gallery} <ChevronRight size={16} />
              </NavLink>
              <NavLink to="/donations">
                {t.nav.donations} <ChevronRight size={16} />
              </NavLink>
              <NavLink to="/transparency">
                {t.nav.transparency} <ChevronRight size={16} />
              </NavLink>
              <NavLink to="/contact">
                {t.nav.contact} <ChevronRight size={16} />
              </NavLink>
            </nav>

            <div className="mobile-nav-divider" />

            <div className="stack-sm">
              <Link to="/apply-assistance" className="btn btn-primary w-full">
                {t.home.ctaApply}
              </Link>
              <Link
                to={isSuperAdmin ? '/admin/dashboard' : '/admin/login'}
                className="btn btn-outline w-full"
              >
                <Lock size={15} />
                {isSuperAdmin ? t.nav.dashboard : t.nav.admin}
              </Link>
            </div>
          </aside>
        </>
      )}

      <main id="main-content" style={{ flex: 1 }}>
        {children}
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div className="stack-md">
              <BrandLogo inverse />
              <p style={{ fontSize: '0.92rem', lineHeight: 1.65, maxWidth: 340 }}>
                {t.footer.tagline}
              </p>
              <p
                style={{
                  fontSize: '0.82rem',
                  color: 'var(--saffron-200)',
                  padding: '0.55rem 0.75rem',
                  borderRadius: '8px',
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  maxWidth: 340,
                }}
              >
                {t.footer.disclaimer}
              </p>
            </div>

            <div>
              <h4>{t.footer.quickLinks}</h4>
              <ul className="footer-links">
                <li><Link to="/">{t.nav.home}</Link></li>
                <li><Link to="/about">{t.nav.about}</Link></li>
                <li><Link to="/mission-vision">{t.nav.missionVision}</Link></li>
                <li><Link to="/activities">{t.nav.activities}</Link></li>
                <li><Link to="/gallery">{t.nav.gallery}</Link></li>
              </ul>
            </div>

            <div>
              <h4>{t.footer.supportLinks}</h4>
              <ul className="footer-links">
                <li><Link to="/senior-assistance">{t.nav.seniorAssistance}</Link></li>
                <li><Link to="/apply-assistance">{t.nav.applyAssistance}</Link></li>
                <li><Link to="/donations">{t.nav.donations}</Link></li>
                <li><Link to="/transparency">{t.nav.transparency}</Link></li>
                <li><Link to="/contact">{t.nav.contact}</Link></li>
                <li>
                  <Link to={isSuperAdmin ? '/admin/dashboard' : '/admin/login'}>
                    {t.footer.adminPortal}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4>{t.footer.contactHeading}</h4>
              <div className="stack-sm" style={{ fontSize: '0.92rem' }}>
                <div style={{ color: '#FFFFFF', fontWeight: 600 }}>
                  {FOUNDATION.founder.name}
                </div>
                <div style={{ fontSize: '0.84rem', color: 'rgba(255,255,255,0.68)' }}>
                  {lang === 'mr' ? FOUNDATION.founder.positionMr : FOUNDATION.founder.positionEn}
                </div>
                <div className="row-wrap" style={{ gap: '0.5rem', marginTop: '0.35rem' }}>
                  <MapPin size={15} color="#EED5B1" />
                  <span>{t.locationFull}</span>
                </div>
                <div className="row-wrap" style={{ gap: '0.5rem' }}>
                  <Phone size={15} color="#EED5B1" />
                  <a href={`tel:${FOUNDATION.founder.phone}`}>
                    {FOUNDATION.founder.phoneDisplay}
                  </a>
                </div>
                <div className="row-wrap" style={{ gap: '0.5rem' }}>
                  <Mail size={15} color="#EED5B1" />
                  <a
                    href={`mailto:${FOUNDATION.founder.email}`}
                    style={{ wordBreak: 'break-all' }}
                  >
                    {FOUNDATION.founder.email}
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <span>
              © {new Date().getFullYear()} {t.footer.rights}
            </span>
            <span>{t.locationFull}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
