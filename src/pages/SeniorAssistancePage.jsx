import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Lock } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function SeniorAssistancePage() {
  const { t } = useLanguage();
  const areas = [
    t.senior.area1,
    t.senior.area2,
    t.senior.area3,
    t.senior.area4,
    t.senior.area5,
  ];

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">{t.senior.eyebrow}</span>
          <h1>{t.senior.title}</h1>
          <p>{t.senior.subtitle}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="split">
            <div>
              <h2 className="section-title">{t.senior.areasTitle}</h2>
              <div className="stack-sm mt-2 mb-3">
                {areas.map((area) => (
                  <div
                    key={area}
                    className="row-wrap"
                    style={{
                      padding: '0.85rem 1rem',
                      background: 'var(--bg-soft)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    <CheckCircle2 size={18} color="var(--green-800)" style={{ flexShrink: 0 }} />
                    <span style={{ fontWeight: 500, color: 'var(--ink-primary)' }}>{area}</span>
                  </div>
                ))}
              </div>
              <Link to="/apply-assistance" className="btn btn-primary btn-lg">
                {t.senior.ctaButton}
                <ArrowRight size={18} />
              </Link>
            </div>

            <div className="split-media">
              <img
                src={`${import.meta.env.BASE_URL}images/senior-care.jpg`}
                alt="Respectful senior citizen care environment"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="section section-soft">
        <div className="container">
          <div className="section-header center">
            <h2 className="section-title">{t.senior.introTitle}</h2>
            <div className="rule-accent" />
          </div>
          <div className="grid-3">
            {[
              { n: '01', title: t.senior.step1Title, body: t.senior.step1Body },
              { n: '02', title: t.senior.step2Title, body: t.senior.step2Body },
              { n: '03', title: t.senior.step3Title, body: t.senior.step3Body },
            ].map((step) => (
              <div key={step.n} className="card">
                <span
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '1.8rem',
                    fontWeight: 700,
                    color: 'var(--saffron-600)',
                    display: 'block',
                    marginBottom: '0.5rem',
                  }}
                >
                  {step.n}
                </span>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{step.title}</h3>
                <p className="text-muted">{step.body}</p>
              </div>
            ))}
          </div>

          <div className="notice-banner notice-info mt-4">
            <Lock size={20} />
            <div>
              <strong>{t.senior.privacyTitle}: </strong>
              {t.senior.privacyBody}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
