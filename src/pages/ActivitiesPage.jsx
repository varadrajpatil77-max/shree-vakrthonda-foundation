import { useState } from 'react';
import { Calendar, Image as ImageIcon, MapPin, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useActivities } from '../hooks/useFoundationData';
import { formatDate } from '../lib/config';

export default function ActivitiesPage() {
  const { lang, t } = useLanguage();
  const { activities, loading } = useActivities();
  const [selectedImage, setSelectedImage] = useState(null);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">{t.activities.eyebrow}</span>
          <h1>{t.activities.title}</h1>
          <p>{t.activities.subtitle}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {loading ? (
            <p className="text-muted" style={{ textAlign: 'center' }}>{t.common.loading}</p>
          ) : activities.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <Calendar size={26} />
              </div>
              <h3>{t.activities.emptyTitle}</h3>
              <p>{t.activities.emptyBody}</p>
            </div>
          ) : (
            <div className="stack-lg">
              {activities.map((item) => {
                const title = lang === 'mr' && item.title_mr ? item.title_mr : item.title_en;
                const desc =
                  lang === 'mr' && item.description_mr
                    ? item.description_mr
                    : item.description_en;
                const photos = item.image_urls || [];
                return (
                  <article key={item.id} className="card">
                    <div className="activity-meta">
                      <span>
                        <Calendar size={15} />
                        {formatDate(item.activity_date, lang)}
                      </span>
                      <span>
                        <MapPin size={15} />
                        {item.location}
                      </span>
                      {photos.length > 0 && (
                        <span>
                          <ImageIcon size={15} />
                          {photos.length} {t.activities.photosLabel}
                        </span>
                      )}
                    </div>
                    <h2 style={{ fontSize: '1.7rem', marginBottom: '0.75rem' }}>{title}</h2>
                    <p style={{ lineHeight: 1.78, whiteSpace: 'pre-line' }}>{desc}</p>

                    {photos.length > 0 && (
                      <div className="gallery-grid mt-3">
                        {photos.map((url, idx) => (
                          <button
                            key={url}
                            type="button"
                            className="gallery-item"
                            style={{ padding: 0, textAlign: 'left' }}
                            onClick={() => setSelectedImage({ url, title })}
                          >
                            <img src={url} alt={`${title} ${idx + 1}`} loading="lazy" />
                          </button>
                        ))}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {selectedImage && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedImage(null)}
        >
          <div className="modal-panel modal-lightbox" onClick={(e) => e.stopPropagation()}>
            <img src={selectedImage.url} alt={selectedImage.title} />
            <div className="row-between" style={{ padding: '0.9rem 1.25rem' }}>
              <span>{selectedImage.title}</span>
              <button
                type="button"
                className="btn btn-outline-light btn-sm"
                onClick={() => setSelectedImage(null)}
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
