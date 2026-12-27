import { EyeOff, Info, ShieldCheck, Users } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteSettings } from '../hooks/useFoundationData';
import FounderCard from '../components/FounderCard';

export default function AboutPage() {
  const { t } = useLanguage();
  const { settings } = useSiteSettings();

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">{t.about.eyebrow}</span>
          <h1>{t.about.title}</h1>
          <p>{t.about.subtitle}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="split">
            <div className="stack-md">
              <span className="eyebrow" style={{ marginBottom: 0 }}>
                {t.about.storyEyebrow}
              </span>
              <h2 className="section-title" style={{ marginBottom: 0 }}>
                {t.about.storyTitle}
              </h2>
              <p style={{ lineHeight: 1.8 }}>{t.about.storyP1}</p>
              <p style={{ lineHeight: 1.8 }}>{t.about.storyP2}</p>

              <div className="notice-banner mt-1">
                <Info size={20} />
                <div>
                  <strong>{t.about.honestDisclosureTitle}: </strong>
                  {t.about.honestDisclosureBody}
                </div>
              </div>
            </div>
            <div className="split-media">
              <img
                src={`${import.meta.env.BASE_URL}images/mission-service.jpg`}
                alt="Minimalist arrangement representing honest service and transparent recordkeeping"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="section section-soft">
        <div className="container">
          <div className="section-header center">
            <h2 className="section-title">{t.about.principlesTitle}</h2>
            <div className="rule-accent" />
          </div>
          <div className="grid-3">
            <div className="card">
              <EyeOff size={26} color="var(--green-900)" style={{ marginBottom: '0.85rem' }} />
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>
                {t.about.principle1Title}
              </h3>
              <p className="text-muted">{t.about.principle1Body}</p>
            </div>
            <div className="card">
              <ShieldCheck size={26} color="var(--saffron-700)" style={{ marginBottom: '0.85rem' }} />
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>
                {t.about.principle2Title}
              </h3>
              <p className="text-muted">{t.about.principle2Body}</p>
            </div>
            <div className="card">
              <Users size={26} color="var(--green-900)" style={{ marginBottom: '0.85rem' }} />
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>
                {t.about.principle3Title}
              </h3>
              <p className="text-muted">{t.about.principle3Body}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header center">
            <h2 className="section-title">{t.about.founderSectionTitle}</h2>
            <div className="rule-accent" />
          </div>
          <FounderCard
            photoUrl={settings.founder_profile?.photo_url}
            bioEn={settings.founder_profile?.bio_en}
            bioMr={settings.founder_profile?.bio_mr}
          />
        </div>
      </section>
    </>
  );
}
