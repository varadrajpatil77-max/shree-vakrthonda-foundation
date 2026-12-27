import { useState } from 'react';
import { Image as ImageIcon, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useGallery } from '../hooks/useFoundationData';

export default function GalleryPage() {
  const { lang, t } = useLanguage();
  const { images, loading } = useGallery();
  const [selected, setSelected] = useState(null);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">{t.gallery.eyebrow}</span>
          <h1>{t.gallery.title}</h1>
          <p>{t.gallery.subtitle}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {loading ? (
            <p className="text-muted" style={{ textAlign: 'center' }}>{t.common.loading}</p>
          ) : images.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <ImageIcon size={26} />
              </div>
              <h3>{t.gallery.emptyTitle}</h3>
              <p>{t.gallery.emptyBody}</p>
            </div>
          ) : (
            <div className="gallery-grid">
              {images.map((img) => {
                const title = lang === 'mr' && img.title_mr ? img.title_mr : img.title_en;
                const caption =
                  lang === 'mr' && img.caption_mr ? img.caption_mr : img.caption_en;
                return (
                  <button
                    key={img.id}
                    type="button"
                    className="gallery-item"
                    style={{ padding: 0, textAlign: 'left' }}
                    onClick={() => setSelected({ ...img, title, caption })}
                  >
                    <img src={img.image_url} alt={title} loading="lazy" />
                    <div className="gallery-item-caption">
                      <h3 style={{ fontSize: '1.05rem', marginBottom: caption ? '0.25rem' : 0 }}>
                        {title}
                      </h3>
                      {caption && <p className="text-muted text-sm">{caption}</p>}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {selected && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelected(null)}
        >
          <div className="modal-panel modal-lightbox" onClick={(e) => e.stopPropagation()}>
            <img src={selected.image_url} alt={selected.title} />
            <div className="row-between" style={{ padding: '1rem 1.25rem' }}>
              <div>
                <div style={{ fontWeight: 600 }}>{selected.title}</div>
                {selected.caption && (
                  <div style={{ fontSize: '0.86rem', color: 'rgba(255,255,255,0.72)' }}>
                    {selected.caption}
                  </div>
                )}
              </div>
              <button
                type="button"
                className="btn btn-outline-light btn-sm"
                onClick={() => setSelected(null)}
              >
                <X size={16} />
                {t.gallery.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
