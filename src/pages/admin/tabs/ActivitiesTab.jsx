import { useState } from 'react';
import { Calendar, Edit3, MapPin, Plus, Trash2, Upload, X } from 'lucide-react';
import { deleteMediaByUrl, supabase, uploadMediaFile } from '../../../lib/supabase';
import { formatDate } from '../../../lib/config';

const EMPTY = {
  id: null,
  title_en: '',
  title_mr: '',
  description_en: '',
  description_mr: '',
  activity_date: new Date().toISOString().slice(0, 10),
  location: 'Kadgaon, Maharashtra',
  image_urls: [],
  is_published: true,
};

export default function ActivitiesTab({ activities, onRefresh, notify }) {
  const [form, setForm] = useState(EMPTY);
  const [showForm, setShowForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const urls = [];
      for (const file of files) {
        const url = await uploadMediaFile(file, 'activities');
        urls.push(url);
      }
      setForm((prev) => ({ ...prev, image_urls: [...prev.image_urls, ...urls] }));
      notify('success', `${urls.length} photo(s) uploaded.`);
    } catch (err) {
      notify('error', err.message || 'Photo upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const removePhoto = async (url) => {
    setForm((prev) => ({
      ...prev,
      image_urls: prev.image_urls.filter((u) => u !== url),
    }));
    await deleteMediaByUrl(url).catch(() => {});
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title_en: form.title_en.trim(),
        title_mr: form.title_mr.trim(),
        description_en: form.description_en.trim(),
        description_mr: form.description_mr.trim(),
        activity_date: form.activity_date,
        location: form.location.trim(),
        image_urls: form.image_urls,
        is_published: form.is_published,
      };
      if (form.id) {
        const { error } = await supabase.from('activities').update(payload).eq('id', form.id);
        if (error) throw error;
        notify('success', 'Activity updated.');
      } else {
        const { error } = await supabase.from('activities').insert(payload);
        if (error) throw error;
        notify('success', 'Activity added.');
      }
      setForm(EMPTY);
      setShowForm(false);
      await onRefresh();
    } catch (err) {
      notify('error', err.message || 'Failed to save activity.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    setForm({
      id: item.id,
      title_en: item.title_en || '',
      title_mr: item.title_mr || '',
      description_en: item.description_en || '',
      description_mr: item.description_mr || '',
      activity_date: item.activity_date || new Date().toISOString().slice(0, 10),
      location: item.location || 'Kadgaon, Maharashtra',
      image_urls: item.image_urls || [],
      is_published: Boolean(item.is_published),
    });
    setShowForm(true);
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete activity "${item.title_en}"?`)) return;
    try {
      const { error } = await supabase.from('activities').delete().eq('id', item.id);
      if (error) throw error;
      for (const url of item.image_urls || []) {
        await deleteMediaByUrl(url).catch(() => {});
      }
      notify('success', 'Activity deleted.');
      await onRefresh();
    } catch (err) {
      notify('error', err.message || 'Failed to delete activity.');
    }
  };

  return (
    <div className="stack-md">
      <div className="row-between">
        <div>
          <h2 style={{ fontSize: '1.5rem' }}>Activities Management</h2>
          <p className="text-muted text-sm">Add, edit, delete activities and upload multiple photographs.</p>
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
          {showForm ? 'Close Form' : 'Add Activity'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="card stack-md">
          <h3 style={{ fontSize: '1.2rem' }}>{form.id ? 'Edit Activity' : 'New Activity'}</h3>
          <div className="form-grid form-grid-2">
            <div className="field">
              <label className="field-label">Title (English) *</label>
              <input
                className="input"
                required
                value={form.title_en}
                onChange={(e) => setForm({ ...form, title_en: e.target.value })}
              />
            </div>
            <div className="field">
              <label className="field-label">Title (Marathi — optional)</label>
              <input
                className="input"
                value={form.title_mr}
                onChange={(e) => setForm({ ...form, title_mr: e.target.value })}
              />
            </div>
            <div className="field">
              <label className="field-label">Date *</label>
              <input
                type="date"
                className="input"
                required
                value={form.activity_date}
                onChange={(e) => setForm({ ...form, activity_date: e.target.value })}
              />
            </div>
            <div className="field">
              <label className="field-label">Location *</label>
              <input
                className="input"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>
          </div>

          <div className="form-grid form-grid-2">
            <div className="field">
              <label className="field-label">Description (English) *</label>
              <textarea
                className="textarea"
                required
                value={form.description_en}
                onChange={(e) => setForm({ ...form, description_en: e.target.value })}
              />
            </div>
            <div className="field">
              <label className="field-label">Description (Marathi — optional)</label>
              <textarea
                className="textarea"
                value={form.description_mr}
                onChange={(e) => setForm({ ...form, description_mr: e.target.value })}
              />
            </div>
          </div>

          <div className="field">
            <label className="field-label">Photographs (Multiple Allowed · JPG/PNG/WebP · Max 5 MB each)</label>
            <label className="btn btn-subtle btn-sm" style={{ width: 'fit-content' }}>
              <Upload size={15} />
              {uploading ? 'Uploading…' : 'Upload Photos'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                multiple
                hidden
                disabled={uploading}
                onChange={handleUpload}
              />
            </label>
            {form.image_urls.length > 0 && (
              <div className="row-wrap mt-1">
                {form.image_urls.map((url) => (
                  <div key={url} style={{ position: 'relative', width: 96, height: 76 }}>
                    <img
                      src={url}
                      alt="Activity upload"
                      style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border-subtle)' }}
                    />
                    <button
                      type="button"
                      aria-label="Remove photo"
                      onClick={() => removePhoto(url)}
                      style={{
                        position: 'absolute',
                        top: -6,
                        right: -6,
                        width: 22,
                        height: 22,
                        borderRadius: '50%',
                        border: 'none',
                        background: '#992B24',
                        color: '#fff',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <label className="row-wrap" style={{ gap: '0.5rem', cursor: 'pointer', fontSize: '0.92rem' }}>
            <input
              type="checkbox"
              checked={form.is_published}
              onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
            />
            Publish publicly on the website
          </label>

          <div className="row-wrap">
            <button type="submit" className="btn btn-primary" disabled={saving || uploading}>
              {saving ? 'Saving…' : form.id ? 'Update Activity' : 'Save Activity'}
            </button>
            <button type="button" className="btn btn-subtle" onClick={() => setShowForm(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {activities.length === 0 ? (
        <div className="empty-state">
          <p>No activities added yet. Click &ldquo;Add Activity&rdquo; to publish your first real update.</p>
        </div>
      ) : (
        <div className="stack-sm">
          {activities.map((item) => (
            <div key={item.id} className="card">
              <div className="row-between" style={{ alignItems: 'flex-start' }}>
                <div style={{ flex: 1, minWidth: 220 }}>
                  <div className="row-wrap" style={{ gap: '0.5rem', marginBottom: '0.35rem' }}>
                    <h3 style={{ fontSize: '1.15rem' }}>{item.title_en}</h3>
                    <span className={`badge ${item.is_published ? 'badge-green' : 'badge-neutral'}`}>
                      {item.is_published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <div className="activity-meta">
                    <span><Calendar size={14} />{formatDate(item.activity_date)}</span>
                    <span><MapPin size={14} />{item.location}</span>
                    <span>{(item.image_urls || []).length} photo(s)</span>
                  </div>
                  <p className="text-muted text-sm">{item.description_en}</p>
                </div>
                <div className="row-wrap">
                  <button type="button" className="btn btn-subtle btn-sm" onClick={() => handleEdit(item)}>
                    <Edit3 size={14} /> Edit
                  </button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(item)}>
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
