import { Mail, MapPin, Phone, UserRound } from 'lucide-react';
import { FOUNDATION } from '../lib/config';
import { useLanguage } from '../context/LanguageContext';

export default function FounderCard({ photoUrl = '', bioEn = '', bioMr = '' }) {
  const { lang, t } = useLanguage();
  const bio = lang === 'mr' ? bioMr || bioEn : bioEn;

  return (
    <div className="founder-card">
      <div className={`founder-photo-frame${photoUrl ? ' has-photo' : ''}`}>
        {photoUrl ? (
          <img src={photoUrl} alt={FOUNDATION.founder.name} />
        ) : (
          <>
            <div className="founder-avatar-icon" aria-hidden="true">
              <UserRound size={32} strokeWidth={1.7} />
            </div>
            <p style={{ fontWeight: 600, color: 'var(--ink-primary)', fontSize: '0.92rem' }}>
              {t.home.founderPhotoPlaceholder}
            </p>
            <p style={{ fontSize: '0.8rem', marginTop: '0.35rem' }}>
              {t.home.founderPhotoHint}
            </p>
          </>
        )}
      </div>

      <div>
        <span className="eyebrow">
          {lang === 'mr' ? FOUNDATION.founder.positionMr : FOUNDATION.founder.positionEn}
        </span>
        <h3 style={{ fontSize: 'clamp(1.65rem, 2.8vw, 2.15rem)', marginBottom: '0.65rem' }}>
          {FOUNDATION.founder.name}
        </h3>
        <div className="rule-accent" style={{ marginTop: 0, marginBottom: '1.15rem' }} />

        {bio ? (
          <p style={{ lineHeight: 1.75, color: 'var(--ink-secondary)' }}>{bio}</p>
        ) : (
          <p style={{ lineHeight: 1.75, color: 'var(--ink-secondary)' }}>
            {t.initiativeNote}
          </p>
        )}

        <div className="contact-row-list">
          <div className="contact-row">
            <MapPin size={18} />
            <span>{t.locationFull}</span>
          </div>
          <div className="contact-row">
            <Mail size={18} />
            <a href={`mailto:${FOUNDATION.founder.email}`}>
              {FOUNDATION.founder.email}
            </a>
          </div>
          <div className="contact-row">
            <Phone size={18} />
            <a href={`tel:${FOUNDATION.founder.phone}`}>
              {FOUNDATION.founder.phoneDisplay}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
