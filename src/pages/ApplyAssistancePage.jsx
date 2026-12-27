import { useState } from 'react';
import { AlertCircle, CheckCircle2, Lock, Send } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const INITIAL_FORM = {
  full_name: '',
  age: '',
  mobile: '',
  village: '',
  address: '',
  assistance_required: '',
  additional_info: '',
};

export default function ApplyAssistancePage() {
  const { t } = useLanguage();
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const ageNum = Number(form.age);
    if (!Number.isInteger(ageNum) || ageNum < 18 || ageNum > 125) {
      setError(t.apply.ageError);
      return;
    }

    const digits = form.mobile.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 13) {
      setError(t.apply.phoneError);
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setError(t.apply.notConnected);
      return;
    }

    setSubmitting(true);
    try {
      // Generate client-side UUID? No, anonymous SELECT is strictly blocked by RLS
      // on assistance_applications, so do NOT call .select() after .insert()!
      const refCode = `SVF-${Date.now().toString(36).toUpperCase().slice(-6)}`;
      const { error: insertError } = await supabase
        .from('assistance_applications')
        .insert({
          full_name: form.full_name.trim(),
          age: ageNum,
          mobile: digits,
          village: form.village.trim(),
          address: form.address.trim(),
          assistance_required: form.assistance_required.trim(),
          additional_info: form.additional_info.trim(),
          status: 'pending',
          admin_notes: '',
        });

      if (insertError) throw insertError;
      setSubmittedRef(refCode);
      setForm(INITIAL_FORM);
    } catch (err) {
      setError(err.message || t.apply.errorGeneric);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">{t.apply.eyebrow}</span>
          <h1>{t.apply.title}</h1>
          <p>{t.apply.subtitle}</p>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ maxWidth: 780 }}>
          {!isSupabaseConfigured && (
            <div className="notice-banner mb-3">
              <AlertCircle size={20} />
              <span>{t.apply.notConnected}</span>
            </div>
          )}

          {submittedRef ? (
            <div className="card" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  background: 'var(--status-success-bg)',
                  color: 'var(--status-success-fg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1.25rem',
                }}
              >
                <CheckCircle2 size={32} />
              </div>
              <h2 style={{ fontSize: '1.8rem', marginBottom: '0.75rem' }}>
                {t.apply.successTitle}
              </h2>
              <p className="text-muted" style={{ maxWidth: 520, margin: '0 auto 1.5rem' }}>
                {t.apply.successBody}
              </p>
              <div
                style={{
                  display: 'inline-block',
                  padding: '0.55rem 1.15rem',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-soft)',
                  border: '1px solid var(--border-strong)',
                  fontFamily: 'monospace',
                  fontWeight: 700,
                  marginBottom: '1.75rem',
                }}
              >
                {t.apply.refLabel}: {submittedRef}
              </div>
              <div>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setSubmittedRef(null)}
                >
                  {t.apply.submitAnother}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="card stack-md" id="assistance-form">
              <div className="notice-banner notice-info">
                <Lock size={18} />
                <span className="text-sm">{t.senior.privacyBody}</span>
              </div>

              {error && (
                <div className="notice-banner notice-error" role="alert">
                  <AlertCircle size={18} />
                  <span>{error}</span>
                </div>
              )}

              <div className="form-grid form-grid-2">
                <div className="field">
                  <label className="field-label" htmlFor="full_name">
                    {t.apply.fullName}
                    <span className="field-required">*</span>
                  </label>
                  <input
                    id="full_name"
                    name="full_name"
                    type="text"
                    className="input"
                    required
                    minLength={2}
                    maxLength={120}
                    placeholder={t.apply.fullNamePh}
                    value={form.full_name}
                    onChange={handleChange}
                  />
                </div>

                <div className="field">
                  <label className="field-label" htmlFor="age">
                    {t.apply.age}
                    <span className="field-required">*</span>
                  </label>
                  <input
                    id="age"
                    name="age"
                    type="number"
                    className="input"
                    required
                    min={18}
                    max={125}
                    placeholder={t.apply.agePh}
                    value={form.age}
                    onChange={handleChange}
                  />
                </div>

                <div className="field">
                  <label className="field-label" htmlFor="mobile">
                    {t.apply.mobile}
                    <span className="field-required">*</span>
                  </label>
                  <input
                    id="mobile"
                    name="mobile"
                    type="tel"
                    inputMode="numeric"
                    className="input"
                    required
                    placeholder={t.apply.mobilePh}
                    value={form.mobile}
                    onChange={handleChange}
                  />
                </div>

                <div className="field">
                  <label className="field-label" htmlFor="village">
                    {t.apply.village}
                    <span className="field-required">*</span>
                  </label>
                  <input
                    id="village"
                    name="village"
                    type="text"
                    className="input"
                    required
                    minLength={2}
                    maxLength={100}
                    placeholder={t.apply.villagePh}
                    value={form.village}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="field">
                <label className="field-label" htmlFor="address">
                  {t.apply.address}
                  <span className="field-required">*</span>
                </label>
                <textarea
                  id="address"
                  name="address"
                  className="textarea"
                  style={{ minHeight: 86 }}
                  required
                  minLength={5}
                  maxLength={500}
                  placeholder={t.apply.addressPh}
                  value={form.address}
                  onChange={handleChange}
                />
              </div>

              <div className="field">
                <label className="field-label" htmlFor="assistance_required">
                  {t.apply.assistanceRequired}
                  <span className="field-required">*</span>
                </label>
                <select
                  id="assistance_required"
                  name="assistance_required"
                  className="select"
                  required
                  value={form.assistance_required}
                  onChange={handleChange}
                >
                  <option value="">{t.apply.assistancePlaceholder}</option>
                  {t.apply.assistanceOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label className="field-label" htmlFor="additional_info">
                  {t.apply.additionalInfo}
                </label>
                <textarea
                  id="additional_info"
                  name="additional_info"
                  className="textarea"
                  maxLength={1000}
                  placeholder={t.apply.additionalInfoPh}
                  value={form.additional_info}
                  onChange={handleChange}
                />
              </div>

              <div>
                <button
                  type="submit"
                  className="btn btn-primary btn-lg w-full"
                  disabled={submitting}
                  id="submit-assistance-btn"
                >
                  <Send size={17} />
                  {submitting ? t.apply.submitting : t.apply.submit}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
