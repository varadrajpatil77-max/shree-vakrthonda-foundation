import { useState } from 'react';
import { Edit3, Plus, Trash2, X } from 'lucide-react';
import { supabase } from '../../../lib/supabase';
import { formatCurrencyINR, formatDate } from '../../../lib/config';

const CATEGORIES = [
  'Senior Citizen Care',
  'Community Support',
  'Food & Essentials',
  'Medical Assistance',
  'Event Logistics',
  'Operations',
  'Other',
];

const EMPTY = {
  id: null,
  description_en: '',
  description_mr: '',
  category: 'Senior Citizen Care',
  amount: '',
  expense_date: new Date().toISOString().slice(0, 10),
  reference_note: '',
};

export default function ExpensesTab({ expenses, totalExpenses, onRefresh, notify }) {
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
        description_en: form.description_en.trim(),
        description_mr: form.description_mr.trim(),
        category: form.category,
        amount: amountNum,
        expense_date: form.expense_date,
        reference_note: form.reference_note.trim(),
      };
      if (form.id) {
        const { error } = await supabase.from('expenses').update(payload).eq('id', form.id);
        if (error) throw error;
        notify('success', 'Expense updated.');
      } else {
        const { error } = await supabase.from('expenses').insert(payload);
        if (error) throw error;
        notify('success', 'Expense recorded.');
      }
      setForm(EMPTY);
      setShowForm(false);
      await onRefresh();
    } catch (err) {
      notify('error', err.message || 'Unable to save expense.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (row) => {
    setForm({
      id: row.id,
      description_en: row.description_en || '',
      description_mr: row.description_mr || '',
      category: row.category || 'Community Support',
      amount: String(row.amount || ''),
      expense_date: row.expense_date || new Date().toISOString().slice(0, 10),
      reference_note: row.reference_note || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (row) => {
    if (!window.confirm(`Delete expense "${row.description_en}" (${formatCurrencyINR(row.amount)})?`)) return;
    try {
      const { error } = await supabase.from('expenses').delete().eq('id', row.id);
      if (error) throw error;
      notify('success', 'Expense deleted.');
      await onRefresh();
    } catch (err) {
      notify('error', err.message || 'Unable to delete expense.');
    }
  };

  return (
    <div className="stack-md">
      <div className="row-between">
        <div>
          <h2 style={{ fontSize: '1.5rem' }}>Expense Management</h2>
          <p className="text-muted text-sm">
            Total Recorded: <strong style={{ color: 'var(--saffron-700)' }}>{formatCurrencyINR(totalExpenses)}</strong> ({expenses.length} entries)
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
          {showForm ? 'Close Form' : 'Add Expense'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="card stack-md">
          <h3 style={{ fontSize: '1.2rem' }}>{form.id ? 'Edit Expense' : 'Record Expense'}</h3>
          <div className="form-grid form-grid-2">
            <div className="field">
              <label className="field-label">Description (English) *</label>
              <input
                className="input"
                required
                placeholder="e.g. Monthly ration essentials for elders"
                value={form.description_en}
                onChange={(e) => setForm({ ...form, description_en: e.target.value })}
              />
            </div>
            <div className="field">
              <label className="field-label">Description (Marathi — optional)</label>
              <input
                className="input"
                value={form.description_mr}
                onChange={(e) => setForm({ ...form, description_mr: e.target.value })}
              />
            </div>
            <div className="field">
              <label className="field-label">Category</label>
              <select
                className="select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="field-label">Amount (INR) *</label>
              <input
                type="number"
                step="0.01"
                min="1"
                className="input"
                required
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
                value={form.expense_date}
                onChange={(e) => setForm({ ...form, expense_date: e.target.value })}
              />
            </div>
            <div className="field">
              <label className="field-label">Private Bill / Voucher Note (admin-only)</label>
              <input
                className="input"
                placeholder="Optional bill reference"
                value={form.reference_note}
                onChange={(e) => setForm({ ...form, reference_note: e.target.value })}
              />
            </div>
          </div>

          <div className="row-wrap">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : form.id ? 'Update Expense' : 'Save Expense'}
            </button>
            <button type="button" className="btn btn-subtle" onClick={() => setShowForm(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {expenses.length === 0 ? (
        <div className="empty-state">
          <p>No expense records yet.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th>Category</th>
                <th>Private Note</th>
                <th className="num">Amount</th>
                <th className="num">Actions</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((row) => (
                <tr key={row.id}>
                  <td style={{ whiteSpace: 'nowrap' }}>{formatDate(row.expense_date)}</td>
                  <td style={{ fontWeight: 500, color: 'var(--ink-primary)' }}>
                    {row.description_en}
                  </td>
                  <td><span className="badge badge-saffron">{row.category}</span></td>
                  <td className="text-muted text-sm">{row.reference_note || '—'}</td>
                  <td className="num" style={{ fontWeight: 700, color: 'var(--saffron-700)' }}>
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
