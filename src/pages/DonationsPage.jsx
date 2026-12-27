import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Check,
  Copy,
  Info,
  QrCode,
  Smartphone,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteSettings } from '../hooks/useFoundationData';

export default function DonationsPage() {
  const { lang, t } = useLanguage();
  const { settings } = useSiteSettings();
  const details = settings.donation_details || {};
  const [copiedField, setCopiedField] = useState('');

  const handleCopy = async (label, value) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      setTimeout(() => setCopiedField(''), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const hasUpi = Boolean(details.upi_id?.trim());
  const hasBank = Boolean(details.account_number?.trim() && details.ifsc_code?.trim());

  const bankRows = [
    { key: 'bank_name', label: t.donations.bankName, value: details.bank_name },
    { key: 'account_holder', label: t.donations.accountHolder, value: details.account_holder },
    { key: 'account_number', label: t.donations.accountNumber, value: details.account_number },
    { key: 'ifsc_code', label: t.donations.ifscCode, value: details.ifsc_code },
    { key: 'branch', label: t.donations.branch, value: details.branch },
  ];

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">{t.donations.eyebrow}</span>
          <h1>{t.donations.title}</h1>
          <p>{t.donations.subtitle}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="notice-banner mb-3">
            <Info size={20} />
            <div>
              <strong>{t.donations.disclosureTitle}: </strong>
              {t.donations.disclosureBody}
            </div>
          </div>

          <div className="grid-2" style={{ alignItems: 'start' }}>
            {/* UPI & QR Section */}
            <div className="card stack-md">
              <div className="row-wrap" style={{ gap: '0.6rem' }}>
                <Smartphone size={22} color="var(--green-900)" />
                <h2 style={{ fontSize: '1.5rem' }}>{t.donations.upiTitle}</h2>
              </div>

              {!hasUpi && (
                <p className="text-muted text-sm">{t.donations.upiPending}</p>
              )}

              <div className={`qr-placeholder${details.qr_image_url ? ' has-image' : ''}`}>
                {details.qr_image_url ? (
                  <img src={details.qr_image_url} alt="Official UPI QR Code" />
                ) : (
                  <>
                    <QrCode size={52} strokeWidth={1.5} color="var(--green-800)" />
                    <strong style={{ color: 'var(--ink-primary)', fontSize: '0.92rem' }}>
                      {t.donations.qrPlaceholder}
                    </strong>
                    <span style={{ fontSize: '0.78rem' }}>{t.donations.qrHint}</span>
                  </>
                )}
              </div>

              <div
                style={{
                  background: 'var(--bg-soft)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.95rem 1rem',
                }}
              >
                <div className="text-sm text-muted">{t.donations.upiIdLabel}</div>
                <div className="row-between mt-1">
                  <span style={{ fontWeight: 700, color: 'var(--ink-primary)', wordBreak: 'break-all' }}>
                    {hasUpi ? details.upi_id : t.donations.placeholderValue}
                  </span>
                  {hasUpi && (
                    <button
                      type="button"
                      className="btn btn-subtle btn-sm"
                      onClick={() => handleCopy('upi', details.upi_id)}
                    >
                      {copiedField === 'upi' ? <Check size={14} /> : <Copy size={14} />}
                      {copiedField === 'upi' ? t.common.copied : t.common.copy}
                    </button>
                  )}
                </div>
                {details.upi_name && (
                  <div className="text-sm text-muted mt-1">
                    {t.donations.upiNameLabel}: {details.upi_name}
                  </div>
                )}
              </div>
            </div>

            {/* Bank Transfer Section */}
            <div className="card stack-md">
              <div className="row-wrap" style={{ gap: '0.6rem' }}>
                <Building2 size={22} color="var(--green-900)" />
                <h2 style={{ fontSize: '1.5rem' }}>{t.donations.bankTitle}</h2>
              </div>

              {!hasBank && (
                <p className="text-muted text-sm">{t.donations.bankPending}</p>
              )}

              <div className="stack-sm">
                {bankRows.map((row) => (
                  <div
                    key={row.key}
                    className="row-between"
                    style={{
                      padding: '0.85rem 1rem',
                      background: 'var(--bg-soft)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    <div>
                      <div className="text-sm text-muted">{row.label}</div>
                      <div style={{ fontWeight: 600, color: row.value ? 'var(--ink-primary)' : 'var(--ink-muted)' }}>
                        {row.value || t.donations.placeholderValue}
                      </div>
                    </div>
                    {row.value && (row.key === 'account_number' || row.key === 'ifsc_code') && (
                      <button
                        type="button"
                        className="btn btn-subtle btn-sm"
                        onClick={() => handleCopy(row.key, row.value)}
                      >
                        {copiedField === row.key ? <Check size={14} /> : <Copy size={14} />}
                        {copiedField === row.key ? t.common.copied : t.common.copy}
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {(details.note_en || details.note_mr) && (
                <p className="text-sm text-muted">
                  {lang === 'mr' ? details.note_mr || details.note_en : details.note_en}
                </p>
              )}
            </div>
          </div>

          <div
            className="card mt-4"
            style={{
              background: 'var(--green-900)',
              color: '#FFFFFF',
              border: 'none',
              padding: '2.25rem',
            }}
          >
            <div className="row-between">
              <div style={{ maxWidth: 620 }}>
                <h2 style={{ color: '#FFFFFF', fontSize: '1.65rem', marginBottom: '0.5rem' }}>
                  {t.donations.transparencyCtaTitle}
                </h2>
                <p style={{ color: 'rgba(255,255,255,0.82)' }}>
                  {t.donations.transparencyCtaBody}
                </p>
              </div>
              <Link to="/transparency" className="btn btn-saffron btn-lg">
                {t.donations.transparencyCtaBtn}
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>

          <p className="text-muted text-sm mt-3" style={{ textAlign: 'center' }}>
            {t.donations.contactHelp}
          </p>
        </div>
      </section>
    </>
  );
}
