import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  FileText,
  HandHeart,
  Info,
  MapPin,
  Scale,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  useActivities,
  useFinancialData,
  useSiteSettings,
} from '../hooks/useFoundationData';
import { formatCurrencyINR, formatDate } from '../lib/config';
import FounderCard from '../components/FounderCard';

export default function HomePage() {
  const { lang, t } = useLanguage();
  const { settings } = useSiteSettings();
  const { activities } = useActivities(3);
  const { summary, isConfigured } = useFinancialData();

  return (
    <>
      {/* Hero */}
      <section className="hero">
        <img
          src={`${import.meta.env.BASE_URL}images/hero-village.jpg`}
          alt="Sunrise over a green village in Maharashtra"
          className="hero-bg"
        />
        <div className="hero-overlay" aria-hidden="true" />
        <div className="container">
          <div className="hero-content reveal">
            <div className="hero-location">
              <MapPin size={14} />
              <span>{t.home.heroEyebrow}</span>
            </div>
            <h1>{t.home.heroTitle}</h1>
            <p className="hero-lead">{t.home.heroLead}</p>
            <div className="hero-actions">
              <Link to="/apply-assistance" className="btn btn-saffron btn-lg" id="hero-apply-btn">
                {t.home.ctaApply}
                <ArrowRight size={18} />
              </Link>
              <Link to="/donations" className="btn btn-outline-light btn-lg" id="hero-donate-btn">
                {t.home.ctaDonate}
              </Link>
            </div>
            <div className="hero-disclaimer">
              <Info size={16} style={{ flexShrink: 0, color: 'var(--saffron-200)' }} />
              <span>{t.initiativeNote}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="section">
        <div className="container">
          <div className="section-header center">
            <span className="eyebrow">{t.home.pillarsEyebrow}</span>
            <h2 className="section-title">{t.home.pillarsTitle}</h2>
            <p className="section-subtitle">{t.home.pillarsSubtitle}</p>
            <div className="rule-accent" />
          </div>

          <div className="grid-3">
            <article className="card card-interactive reveal">
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 10,
                  background: 'var(--green-50)',
                  color: 'var(--green-900)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1.15rem',
                }}
              >
                <HandHeart size={24} />
              </div>
              <h3 style={{ fontSize: '1.3rem', marginBottom: '0.6rem' }}>
                {t.home.pillar1Title}
              </h3>
              <p className="text-muted">{t.home.pillar1Body}</p>
            </article>

            <article className="card card-interactive reveal reveal-delay-1">
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 10,
                  background: 'var(--saffron-100)',
                  color: 'var(--saffron-700)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1.15rem',
                }}
              >
                <Scale size={24} />
              </div>
              <h3 style={{ fontSize: '1.3rem', marginBottom: '0.6rem' }}>
                {t.home.pillar2Title}
              </h3>
              <p className="text-muted">{t.home.pillar2Body}</p>
            </article>

            <article className="card card-interactive reveal reveal-delay-2">
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 10,
                  background: 'var(--green-50)',
                  color: 'var(--green-900)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1.15rem',
                }}
              >
                <Users size={24} />
              </div>
              <h3 style={{ fontSize: '1.3rem', marginBottom: '0.6rem' }}>
                {t.home.pillar3Title}
              </h3>
              <p className="text-muted">{t.home.pillar3Body}</p>
            </article>
          </div>
        </div>
      </section>

      {/* Senior Citizen Feature */}
      <section className="section section-soft">
        <div className="container">
          <div className="split">
            <div>
              <span className="eyebrow">{t.home.seniorBannerEyebrow}</span>
              <h2 className="section-title">{t.home.seniorBannerTitle}</h2>
              <p className="section-subtitle" style={{ marginBottom: '1.75rem' }}>
                {t.home.seniorBannerBody}
              </p>
              <div className="row-wrap">
                <Link to="/apply-assistance" className="btn btn-primary">
                  <FileText size={17} />
                  {t.home.seniorBannerCta}
                </Link>
                <Link to="/senior-assistance" className="btn btn-outline">
                  {t.home.seniorBannerMore}
                </Link>
              </div>
            </div>
            <div className="split-media">
              <img
                src={`${import.meta.env.BASE_URL}images/senior-care.jpg`}
                alt="Warm tea and folded cotton shawl symbolizing dignified senior citizen care"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Live Financial Transparency Summary */}
      <section className="section section-forest">
        <div className="container">
          <div className="section-header center">
            <span className="eyebrow">{t.home.transparencyEyebrow}</span>
            <h2 className="section-title">{t.home.transparencyTitle}</h2>
            <p className="section-subtitle">{t.home.transparencySubtitle}</p>
            <div className="rule-accent" />
          </div>

          <div className="grid-3">
            <div className="stat-card" style={{ background: 'rgba(255,255,255,0.97)' }}>
              <div className="stat-label">{t.home.totalDonations}</div>
              <div className="stat-value green">
                {formatCurrencyINR(summary.total_donations)}
              </div>
              <div className="stat-meta">
                {summary.donation_count || 0} {t.transparency.donationRecords}
              </div>
            </div>

            <div className="stat-card" style={{ background: 'rgba(255,255,255,0.97)' }}>
              <div className="stat-label">{t.home.totalExpenses}</div>
              <div className="stat-value saffron">
                {formatCurrencyINR(summary.total_expenses)}
              </div>
              <div className="stat-meta">
                {summary.expense_count || 0} {t.transparency.expenseRecords}
              </div>
            </div>

            <div className="stat-card" style={{ background: 'rgba(255,255,255,0.97)' }}>
              <div className="stat-label">{t.home.remainingBalance}</div>
              <div className="stat-value">
                {formatCurrencyINR(summary.remaining_balance)}
              </div>
              <div className="stat-meta">
                <ShieldCheck size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                {isConfigured ? t.transparency.dbNotice.split('.')[0] : t.home.notConfiguredTitle}
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'center', marginTop: '2.25rem' }}>
            <Link to="/transparency" className="btn btn-saffron btn-lg">
              {t.home.viewLedger}
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Founder Profile */}
      <section className="section">
        <div className="container">
          <div className="section-header center">
            <span className="eyebrow">{t.home.founderEyebrow}</span>
            <h2 className="section-title">{t.home.founderTitle}</h2>
            <div className="rule-accent" />
          </div>
          <FounderCard
            photoUrl={settings.founder_profile?.photo_url}
            bioEn={settings.founder_profile?.bio_en}
            bioMr={settings.founder_profile?.bio_mr}
          />
        </div>
      </section>

      {/* Recent Activities */}
      <section className="section section-tint">
        <div className="container">
          <div className="row-between mb-3">
            <div>
              <span className="eyebrow">{t.home.recentActivitiesEyebrow}</span>
              <h2 className="section-title" style={{ marginBottom: 0 }}>
                {t.home.recentActivitiesTitle}
              </h2>
            </div>
            <Link to="/activities" className="btn btn-outline btn-sm">
              {t.home.viewAllActivities}
              <ArrowRight size={15} />
            </Link>
          </div>

          {activities.length === 0 ? (
            <div className="empty-state" style={{ background: '#FFFFFF' }}>
              <div className="empty-state-icon">
                <Calendar size={24} />
              </div>
              <h3>{t.activities.emptyTitle}</h3>
              <p>{t.home.recentActivitiesEmpty}</p>
            </div>
          ) : (
            <div className="grid-3">
              {activities.map((item) => {
                const title = lang === 'mr' && item.title_mr ? item.title_mr : item.title_en;
                const desc =
                  lang === 'mr' && item.description_mr
                    ? item.description_mr
                    : item.description_en;
                const cover = item.image_urls?.[0];
                return (
                  <article key={item.id} className="activity-card">
                    {cover && (
                      <div className="activity-media">
                        <img src={cover} alt={title} loading="lazy" />
                      </div>
                    )}
                    <div className="activity-body">
                      <div className="activity-meta">
                        <span>
                          <Calendar size={14} />
                          {formatDate(item.activity_date, lang)}
                        </span>
                        <span>
                          <MapPin size={14} />
                          {item.location}
                        </span>
                      </div>
                      <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{title}</h3>
                      <p className="text-muted text-sm" style={{ flex: 1 }}>
                        {desc.length > 140 ? `${desc.slice(0, 140)}…` : desc}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
