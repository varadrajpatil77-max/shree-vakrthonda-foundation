import { AlertCircle, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useFinancialData } from '../hooks/useFoundationData';
import { formatCurrencyINR, formatDate } from '../lib/config';

export default function TransparencyPage() {
  const { lang, t } = useLanguage();
  const { summary, donations, expenses, loading, error, isConfigured } = useFinancialData();

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">{t.transparency.eyebrow}</span>
          <h1>{t.transparency.title}</h1>
          <p>{t.transparency.subtitle}</p>
        </div>
      </section>

      <section className="section">
        <div className="container stack-lg">
          {!isConfigured && (
            <div className="notice-banner">
              <AlertCircle size={20} />
              <span>{t.transparency.pendingDb}</span>
            </div>
          )}

          {error && (
            <div className="notice-banner notice-error">
              <AlertCircle size={20} />
              <span>{error}</span>
            </div>
          )}

          {/* Live Totals */}
          <div className="grid-3">
            <div className="stat-card" style={{ borderTop: '4px solid var(--green-800)' }}>
              <div className="stat-label">{t.transparency.totalDonations}</div>
              <div className="stat-value green">
                {formatCurrencyINR(summary.total_donations)}
              </div>
              <div className="stat-meta">
                {summary.donation_count || 0} {t.transparency.donationRecords}
              </div>
            </div>

            <div className="stat-card" style={{ borderTop: '4px solid var(--saffron-600)' }}>
              <div className="stat-label">{t.transparency.totalExpenses}</div>
              <div className="stat-value saffron">
                {formatCurrencyINR(summary.total_expenses)}
              </div>
              <div className="stat-meta">
                {summary.expense_count || 0} {t.transparency.expenseRecords}
              </div>
            </div>

            <div className="stat-card" style={{ borderTop: '4px solid var(--ink-primary)' }}>
              <div className="stat-label">{t.transparency.remainingBalance}</div>
              <div className="stat-value">
                {formatCurrencyINR(summary.remaining_balance)}
              </div>
              <div className="stat-meta">
                <ShieldCheck size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                {summary.total_donations} − {summary.total_expenses}
              </div>
            </div>
          </div>

          <div className="notice-banner notice-info">
            <ShieldCheck size={19} />
            <span className="text-sm">{t.transparency.dbNotice}</span>
          </div>

          {/* Donation History */}
          <div>
            <h2 style={{ fontSize: '1.65rem', marginBottom: '1rem' }}>
              {t.transparency.donationHistoryTitle}
            </h2>
            {loading ? (
              <p className="text-muted">{t.common.loading}</p>
            ) : donations.length === 0 ? (
              <div className="empty-state">
                <p>{t.transparency.emptyDonations}</p>
              </div>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>{t.transparency.date}</th>
                      <th>{t.transparency.donor}</th>
                      <th>{t.transparency.method}</th>
                      <th className="num">{t.transparency.amount}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {donations.map((row) => (
                      <tr key={row.id}>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          {formatDate(row.donation_date, lang)}
                        </td>
                        <td style={{ fontWeight: 600, color: 'var(--ink-primary)' }}>
                          {row.donor_name}
                        </td>
                        <td>
                          <span className="badge badge-neutral">{row.payment_method}</span>
                        </td>
                        <td className="num" style={{ fontWeight: 700, color: 'var(--green-800)' }}>
                          {formatCurrencyINR(row.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Expense History */}
          <div>
            <h2 style={{ fontSize: '1.65rem', marginBottom: '1rem' }}>
              {t.transparency.expenseHistoryTitle}
            </h2>
            {loading ? (
              <p className="text-muted">{t.common.loading}</p>
            ) : expenses.length === 0 ? (
              <div className="empty-state">
                <p>{t.transparency.emptyExpenses}</p>
              </div>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>{t.transparency.date}</th>
                      <th>{t.transparency.description}</th>
                      <th>{t.transparency.category}</th>
                      <th className="num">{t.transparency.amount}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {expenses.map((row) => (
                      <tr key={row.id}>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          {formatDate(row.expense_date, lang)}
                        </td>
                        <td style={{ fontWeight: 500, color: 'var(--ink-primary)' }}>
                          {lang === 'mr' && row.description_mr
                            ? row.description_mr
                            : row.description_en}
                        </td>
                        <td>
                          <span className="badge badge-saffron">{row.category}</span>
                        </td>
                        <td className="num" style={{ fontWeight: 700, color: 'var(--saffron-700)' }}>
                          {formatCurrencyINR(row.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
