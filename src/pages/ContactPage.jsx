import { Link } from 'react-router-dom';
import { Clock, Info, Mail, MapPin, Phone } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteSettings } from '../hooks/useFoundationData';
import { FOUNDATION } from '../lib/config';

export default function ContactPage() {
  const { lang, t } = useLanguage();
  const { settings } = useSiteSettings();
  const info = settings.contact_info || {};

  const email = info.email || FOUNDATION.founder.email;
  const phone = info.phone || FOUNDATION.founder.phone;
  const address =
    lang === 'mr'
      ? info.address_mr || FOUNDATION.locationMr
      : info.address_en || FOUNDATION.locationEn;
  const hours =
    lang === 'mr'
      ? info.office_hours_mr || t.contact.hoursBody
      : info.office_hours_en || t.contact.hoursBody;

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">{t.contact.eyebrow}</span>
          <h1>{t.contact.title}</h1>
          <p>{t.contact.subtitle}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-2" style={{ alignItems: 'start' }}>
            <div className="card stack-md">
              <h2 style={{ fontSize: '1.65rem' }}>{t.contact.founderCardTitle}</h2>
              <div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--ink-primary)' }}>
                  {FOUNDATION.founder.name}
                </div>
                <div className="text-muted">
                  {lang === 'mr' ? FOUNDATION.founder.positionMr : FOUNDATION.founder.positionEn}
                </div>
              </div>

              <div className="contact-row-list" style={{ marginTop: '0.25rem' }}>
                <div className="contact-row">
                  <MapPin size={19} />
                  <span>{address}</span>
                </div>
                <div className="contact-row">
                  <Phone size={19} />
                  <a href={`tel:${phone}`}>{phone}</a>
                </div>
                <div className="contact-row">
                  <Mail size={19} />
                  <a href={`mailto:${email}`} style={{ wordBreak: 'break-all' }}>
                    {email}
                  </a>
                </div>
                <div className="contact-row" style={{ alignItems: 'flex-start' }}>
                  <Clock size={19} style={{ marginTop: 3 }} />
                  <span className="text-muted" style={{ fontWeight: 400 }}>
                    {hours}
                  </span>
                </div>
              </div>

              <div className="row-wrap mt-2">
                <a href={`tel:${phone}`} className="btn btn-primary">
                  <Phone size={16} />
                  {t.contact.callBtn}
                </a>
                <a href={`mailto:${email}`} className="btn btn-outline">
                  <Mail size={16} />
                  {t.contact.emailBtn}
                </a>
              </div>
            </div>

            <div className="stack-md">
              <div className="card stack-sm">
                <h3 style={{ fontSize: '1.35rem', marginBottom: '0.25rem' }}>
                  {t.contact.quickLinksTitle}
                </h3>
                <Link to="/apply-assistance" className="btn btn-subtle w-full" style={{ justifyContent: 'flex-start' }}>
                  {t.nav.applyAssistance}
                </Link>
                <Link to="/donations" className="btn btn-subtle w-full" style={{ justifyContent: 'flex-start' }}>
                  {t.nav.donations}
                </Link>
                <Link to="/transparency" className="btn btn-subtle w-full" style={{ justifyContent: 'flex-start' }}>
                  {t.nav.transparency}
                </Link>
                <Link to="/activities" className="btn btn-subtle w-full" style={{ justifyContent: 'flex-start' }}>
                  {t.nav.activities}
                </Link>
              </div>

              <div className="notice-banner">
                <Info size={20} />
                <div>
                  <strong>{t.contact.noticeTitle}: </strong>
                  {t.contact.noticeBody}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
