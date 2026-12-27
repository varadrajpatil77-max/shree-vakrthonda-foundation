import { useState } from 'react';
import { Edit3, Plus, Trash2, X } from 'lucide-react';
import { supabase } from '../../../lib/supabase';
import { formatDate } from '../../../lib/config';

const EMPTY = {
  id: null,
  title_en: '',
  title_mr: '',
  body_en: '',
  body_mr: '',
  is_active: true,
  priority: 1,
};

export default function AnnouncementsTab({ announcements, onRefresh, notify }) {
  const [form, setForm] = useState(EMPTY);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title_en: form.title_en.trim(),
        title_mr: form.title_mr.trim(),
        body_en: form.body_en.trim(),
        body_mr: form.body_mr.trim(),
        is_active: form.is_active,
        priority: Number(form.priority) || 1,
      };
      if (form.id) {
        const { error } = await supabase.from('announcements').update(payload).eq('id', form.id);
        if (error) throw error;
        notify('success', 'Announcement updated.');
      } else {
        const { error } = await supabase.from('announcements').insert(payload);
        if (error) throw error;
        notify('success', 'Announcement published.');
      }
      setForm(EMPTY);
      setShowForm(false);
      await onRefresh();
    } catch (err) {
      notify('error', err.message || 'Unable to save announcement.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (row) => {
    setForm({
      id: row.id,
      title_en: row.title_en || '',
      title_mr: row.title_mr || '',
      body_en: row.body_en || '',
      body_mr: row.body_mr || '',
      is_active: Boolean(row.is_active),
      priority: row.priority || 1,
    });
    setShowForm(true);
  };

  const handleDelete = async (row) => {
    if (!window.confirm(`Delete announcement "${row.title_en}"?`)) return;
    try {
      const { error } = await supabase.from('announcements').delete().eq('id', row.id);
      if (error) throw error;
      notify('success', 'Announcement deleted.');
      await onRefresh();
    } catch (err) {
      notify('error', err.message || 'Unable to delete announcement.');
    }
  };

  return (
    <div className="stack-md">
      <div className="row-between">
        <div>
          <h2 style={{ fontSize: '1.5rem' }}>Homepage Announcements</h2>
          <p className="text-muted text-sm">
            Active announcements appear in the top banner across the website.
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
          {showForm ? 'Close Form' : 'New Announcement'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="card stack-md">
          <div className="form-grid form-grid-2">
            <div className="field">
              <label className="field-label">Headline (English) *</label>
              <input
                className="input"
                required
                value={form.title_en}
                onChange={(e) => setForm({ ...form, title_en: e.target.value })}
              />
            </div>
            <div className="field">
              <label className="field-label">Headline (Marathi — optional)</label>
              <input
                className="input"
                value={form.title_mr}
                onChange={(e) => setForm({ ...form, title_mr: e.target.value })}
              />
            </div>
            <div className="field">
              <label className="field-label">Message (English)</label>
              <input
                className="input"
                value={form.body_en}
                onChange={(e) => setForm({ ...form, body_en: e.target.value })}
              />
            </div>
            <div className="field">
              <label className="field-label">Message (Marathi — optional)</label>
              <input
                className="input"
                value={form.body_mr}
                onChange={(e) => setForm({ ...form, body_mr: e.target.value })}
              />
            </div>
          </div>

          <label className="row-wrap" style={{ gap: '0.5rem', cursor: 'pointer', fontSize: '0.92rem' }}>
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
            />
            Show publicly in website banner
          </label>

          <div className="row-wrap">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : 'Save Announcement'}
            </button>
            <button type="button" className="btn btn-subtle" onClick={() => setShowForm(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {announcements.length === 0 ? (
        <div className="empty-state">
          <p>No announcements published yet.</p>
        </div>
      ) : (
        <div className="stack-sm">
          {announcements.map((row) => (
            <div key={row.id} className="card row-between">
              <div>
                <div className="row-wrap" style={{ gap: '0.5rem', marginBottom: '0.25rem' }}>
                  <strong>{row.title_en}</strong>
                  <span className={`badge ${row.is_active ? 'badge-green' : 'badge-neutral'}`}>
                    {row.is_active ? 'Active' : 'Hidden'}
                  </span>
                </div>
                {row.body_en && <p className="text-muted text-sm">{row.body_en}</p>}
                <p className="text-muted" style={{ fontSize: '0.78rem', marginTop: '0.25rem' }}>
                  Published {formatDate(row.published_at)}
                </p>
              </div>
              <div className="row-wrap">
                <button type="button" className="btn btn-subtle btn-sm" onClick={() => handleEdit(row)}>
                  <Edit3 size={14} /> Edit
                </button>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(row)}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
