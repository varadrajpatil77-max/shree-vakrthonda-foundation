import { useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { deleteMediaByUrl, supabase, uploadMediaFile } from '../../../lib/supabase';

export default function GalleryTab({ images, onRefresh, notify }) {
  const [titleEn, setTitleEn] = useState('');
  const [titleMr, setTitleMr] = useState('');
  const [captionEn, setCaptionEn] = useState('');
  const [captionMr, setCaptionMr] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    if (!titleEn.trim()) {
      notify('error', 'Please enter a photo title (English) before uploading.');
      e.target.value = '';
      return;
    }
    setUploading(true);
    try {
      for (const file of files) {
        const url = await uploadMediaFile(file, 'gallery');
        const { error } = await supabase.from('gallery_images').insert({
          title_en: titleEn.trim(),
          title_mr: titleMr.trim(),
          caption_en: captionEn.trim(),
          caption_mr: captionMr.trim(),
          image_url: url,
          is_published: true,
        });
        if (error) throw error;
      }
      setTitleEn('');
      setTitleMr('');
      setCaptionEn('');
      setCaptionMr('');
      notify('success', `${files.length} gallery image(s) uploaded.`);
      await onRefresh();
    } catch (err) {
      notify('error', err.message || 'Gallery upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async (img) => {
    if (!window.confirm(`Delete photo "${img.title_en}"?`)) return;
    try {
      const { error } = await supabase.from('gallery_images').delete().eq('id', img.id);
      if (error) throw error;
      await deleteMediaByUrl(img.image_url).catch(() => {});
      notify('success', 'Photo deleted.');
      await onRefresh();
    } catch (err) {
      notify('error', err.message || 'Unable to delete photo.');
    }
  };

  return (
    <div className="stack-md">
      <div>
        <h2 style={{ fontSize: '1.5rem' }}>Photo Gallery Management</h2>
        <p className="text-muted text-sm">Upload real photographs to display on the public Photo Gallery page.</p>
      </div>

      <div className="card stack-md">
        <div className="form-grid form-grid-2">
          <div className="field">
            <label className="field-label">Photo Title (English) *</label>
            <input
              className="input"
              placeholder="e.g. Community Visit in Kadgaon"
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
            />
          </div>
          <div className="field">
            <label className="field-label">Photo Title (Marathi — optional)</label>
            <input
              className="input"
              value={titleMr}
              onChange={(e) => setTitleMr(e.target.value)}
            />
          </div>
          <div className="field">
            <label className="field-label">Caption (English — optional)</label>
            <input
              className="input"
              value={captionEn}
              onChange={(e) => setCaptionEn(e.target.value)}
            />
          </div>
          <div className="field">
            <label className="field-label">Caption (Marathi — optional)</label>
            <input
              className="input"
              value={captionMr}
              onChange={(e) => setCaptionMr(e.target.value)}
            />
          </div>
        </div>
        <label className="btn btn-primary btn-sm" style={{ width: 'fit-content' }}>
          <Upload size={15} />
          {uploading ? 'Uploading…' : 'Select & Upload Photo(s)'}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple
            hidden
            disabled={uploading}
            onChange={handleUpload}
          />
        </label>
      </div>

      {images.length === 0 ? (
        <div className="empty-state">
          <p>No gallery photos uploaded yet.</p>
        </div>
      ) : (
        <div className="gallery-grid">
          {images.map((img) => (
            <div key={img.id} className="gallery-item" style={{ cursor: 'default' }}>
              <img src={img.image_url} alt={img.title_en} loading="lazy" />
              <div className="gallery-item-caption row-between">
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.94rem', color: 'var(--ink-primary)' }}>
                    {img.title_en}
                  </div>
                  {img.caption_en && <div className="text-muted text-sm">{img.caption_en}</div>}
                </div>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(img)}>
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
