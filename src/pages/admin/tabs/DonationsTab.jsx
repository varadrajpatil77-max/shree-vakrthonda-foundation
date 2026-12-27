import { useState } from 'react';
import { Edit3, Plus, Trash2, X } from 'lucide-react';
import { supabase } from '../../../lib/supabase';
import { formatCurrencyINR, formatDate } from '../../../lib/config';

const EMPTY = {
  id: null,
  donor_name: '',
  is_anonymous: false,
  amount: '',
  donation_date: new Date().toISOString().slice(0, 10),
  payment_method: 'UPI',
  reference_note: '',
  is_public: true,
};

export default function DonationsTab({ donations, totalDonations, onRefresh, notify }) {
  const [form, setForm] = useState(EMPTY);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    const amountNum = Number(form.amount);
    if (!Number.isFinite(amountNum) || amountNum <= 0) {
      notify('error', 'Amount must be greater than zero.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        donor_name: form.is_anonymous ? 'Anonymous Well-Wisher' : form.donor_name.trim() || 'Well-Wisher',
        is_anonymous: form.is_anonymous,
        amount: amountNum,
        donation_date: form.donation_date,
        payment_method: form.payment_method,
        reference_note: form.reference_note.trim(),
        is_public: form.is_public,
      };
      if (form.id) {
        const { error } = await supabase.from('donations').update(payload).eq('id', form.id);
        if (error) throw error;
        notify('success', 'Donation updated.');
      } else {
        const { error } = await supabase.from('donations').insert(payload);
        if (error) throw error;
        notify('success', 'Donation recorded.');
      }
      setForm(EMPTY);
      setShowForm(false);
      await onRefresh();
    } catch (err) {
      notify('error', err.message || 'Unable to save donation.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (row) => {
    setForm({
      id: row.id,
      donor_name: row.donor_name || '',
      is_anonymous: Boolean(row.is_anonymous),
      amount: String(row.amount || ''),
      donation_date: row.donation_date || new Date().toISOString().slice(0, 10),
      payment_method: row.payment_method || 'UPI',
      reference_note: row.reference_note || '',
      is_public: row.is_public !== false,
    });
    setShowForm(true);
  };

  const handleDelete = async (row) => {
    if (!window.confirm(`Delete donation of ${formatCurrencyINR(row.amount)}?`)) return;
    try {
      const { error } = await supabase.from('donations').delete().eq('id', row.id);
      if (error) throw error;
      notify('success', 'Donation deleted.');
      await onRefresh();
    } catch (err) {
      notify('error', err.message || 'Unable to delete donation.');
    }
  };

  return (
    <div className="stack-md">
      <div className="row-between">
        <div>
          <h2 style={{ fontSize: '1.5rem' }}>Donation Management</h2>
          <p className="text-muted text-sm">
            Total Recorded: <strong style={{ color: 'var(--green-800)' }}>{formatCurrencyINR(totalDonations)}</strong> ({donations.length} entries)
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => {
            setForm(EMPTY);
            setShowForm((v) => !v);
          }}
        >
          {showForm ? <X size={16} /> : <Plus size={16} />}
          {showForm ? 'Close Form' : 'Add Donation'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="card stack-md">
          <h3 style={{ fontSize: '1.2rem' }}>{form.id ? 'Edit Donation' : 'Record Donation'}</h3>
          <div className="form-grid form-grid-2">
            <div className="field">
              <label className="field-label">Donor Name</label>
              <input
                className="input"
                disabled={form.is_anonymous}
                placeholder="Enter donor name"
                value={form.donor_name}
                onChange={(e) => setForm({ ...form, donor_name: e.target.value })}
              />
            </div>
            <div className="field">
              <label className="field-label">Amount (INR) *</label>
              <input
                type="number"
                step="0.01"
                min="1"
                className="input"
                required
                placeholder="e.g. 1000"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
              />
            </div>
            <div className="field">
              <label className="field-label">Date *</label>
              <input
                type="date"
                className="input"
                required
                value={form.donation_date}
                onChange={(e) => setForm({ ...form, donation_date: e.target.value })}
              />
            </div>
            <div className="field">
              <label className="field-label">Payment Method</label>
              <select
                className="select"
                value={form.payment_method}
                onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
              >
                {['UPI', 'Bank Transfer', 'Cash', 'Cheque', 'In-Kind Value', 'Other'].map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="field">
            <label className="field-label">Private Internal Reference Note (admin-only)</label>
            <input
              className="input"
              placeholder="UPI ref / receipt number (never exposed on public page)"
              value={form.reference_note}
              onChange={(e) => setForm({ ...form, reference_note: e.target.value })}
            />
          </div>

          <div className="row-wrap" style={{ gap: '1.5rem' }}>
            <label className="row-wrap" style={{ gap: '0.45rem', cursor: 'pointer', fontSize: '0.9rem' }}>
              <input
                type="checkbox"
                checked={form.is_anonymous}
                onChange={(e) => setForm({ ...form, is_anonymous: e.target.checked })}
              />
              Display donor as Anonymous Well-Wisher
            </label>
            <label className="row-wrap" style={{ gap: '0.45rem', cursor: 'pointer', fontSize: '0.9rem' }}>
              <input
                type="checkbox"
                checked={form.is_public}
                onChange={(e) => setForm({ ...form, is_public: e.target.checked })}
              />
              List in public donation history
            </label>
          </div>

          <div className="row-wrap">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : form.id ? 'Update Donation' : 'Save Donation'}
            </button>
            <button type="button" className="btn btn-subtle" onClick={() => setShowForm(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {donations.length === 0 ? (
        <div className="empty-state">
          <p>No donation records yet.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Donor</th>
                <th>Method</th>
                <th>Private Note</th>
                <th className="num">Amount</th>
                <th className="num">Actions</th>
              </tr>
            </thead>
            <tbody>
              {donations.map((row) => (
                <tr key={row.id}>
                  <td style={{ whiteSpace: 'nowrap' }}>{formatDate(row.donation_date)}</td>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--ink-primary)' }}>{row.donor_name}</div>
                    {!row.is_public && <span className="badge badge-neutral">Hidden from list</span>}
                  </td>
                  <td><span className="badge badge-neutral">{row.payment_method}</span></td>
                  <td className="text-muted text-sm">{row.reference_note || '—'}</td>
                  <td className="num" style={{ fontWeight: 700, color: 'var(--green-800)' }}>
                    {formatCurrencyINR(row.amount)}
                  </td>
                  <td className="num">
                    <div className="row-wrap" style={{ justifyContent: 'flex-end', gap: '0.35rem' }}>
                      <button type="button" className="btn btn-subtle btn-sm" onClick={() => handleEdit(row)}>
                        <Edit3 size={14} />
                      </button>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(row)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
