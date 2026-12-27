import { Link } from 'react-router-dom';
import { Compass, HeartHandshake, Scale, ShieldCheck, Target } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function MissionVisionPage() {
  const { t } = useLanguage();

  const values = [
    { icon: HeartHandshake, title: t.mission.v1Title, body: t.mission.v1Body },
    { icon: Scale, title: t.mission.v2Title, body: t.mission.v2Body },
    { icon: ShieldCheck, title: t.mission.v3Title, body: t.mission.v3Body },
    { icon: Compass, title: t.mission.v4Title, body: t.mission.v4Body },
  ];

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">{t.mission.eyebrow}</span>
          <h1>{t.mission.title}</h1>
          <p>{t.mission.subtitle}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-2">
            <div className="card" style={{ borderTop: '4px solid var(--green-900)' }}>
              <div
                style={{
                  width: 50,
                  height: 50,
                  borderRadius: 10,
                  background: 'var(--green-50)',
                  color: 'var(--green-900)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1.15rem',
                }}
              >
                <Target size={25} />
              </div>
              <h2 style={{ fontSize: '1.85rem', marginBottom: '0.85rem' }}>
                {t.mission.missionTitle}
              </h2>
              <p style={{ fontSize: '1.05rem', lineHeight: 1.8 }}>{t.mission.missionBody}</p>
            </div>

            <div className="card" style={{ borderTop: '4px solid var(--saffron-500)' }}>
              <div
                style={{
                  width: 50,
                  height: 50,
                  borderRadius: 10,
                  background: 'var(--saffron-100)',
                  color: 'var(--saffron-700)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1.15rem',
                }}
              >
                <Compass size={25} />
              </div>
              <h2 style={{ fontSize: '1.85rem', marginBottom: '0.85rem' }}>
                {t.mission.visionTitle}
              </h2>
              <p style={{ fontSize: '1.05rem', lineHeight: 1.8 }}>{t.mission.visionBody}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-soft">
        <div className="container">
          <div className="section-header center">
            <span className="eyebrow">{t.mission.valuesEyebrow}</span>
            <h2 className="section-title">{t.mission.valuesTitle}</h2>
            <div className="rule-accent" />
          </div>
          <div className="grid-4">
            {values.map((val) => {
              const Icon = val.icon;
              return (
                <div className="card" key={val.title}>
                  <Icon size={24} color="var(--green-800)" style={{ marginBottom: '0.85rem' }} />
                  <h3 style={{ fontSize: '1.2rem', marginBottom: '0.45rem' }}>{val.title}</h3>
                  <p className="text-muted text-sm">{val.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ textAlign: 'center' }}>
          <h2 className="section-title">{t.mission.ctaTitle}</h2>
          <div className="row-wrap" style={{ justifyContent: 'center', marginTop: '1.25rem' }}>
            <Link to="/apply-assistance" className="btn btn-primary btn-lg">
              {t.mission.ctaApply}
            </Link>
            <Link to="/donations" className="btn btn-outline btn-lg">
              {t.mission.ctaDonate}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
