import { useMemo, useState } from 'react';
import { Eye, Phone, Search, Trash2, X } from 'lucide-react';
import { supabase } from '../../../lib/supabase';
import { formatDate } from '../../../lib/config';

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending', badge: 'badge-saffron' },
  { value: 'under_review', label: 'Under Review', badge: 'badge-blue' },
  { value: 'approved', label: 'Approved', badge: 'badge-green' },
  { value: 'assisted', label: 'Assisted', badge: 'badge-green' },
  { value: 'closed', label: 'Closed', badge: 'badge-neutral' },
];

export default function AssistanceTab({ applications, onRefresh, notify }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState('');
  const [nextStatus, setNextStatus] = useState('pending');
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((app) => {
      const matchStatus = statusFilter === 'all' || app.status === statusFilter;
      const matchQuery =
        !q ||
        app.full_name?.toLowerCase().includes(q) ||
        app.mobile?.toLowerCase().includes(q) ||
        app.village?.toLowerCase().includes(q) ||
        app.assistance_required?.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [applications, search, statusFilter]);

  const openDetail = (app) => {
    setSelected(app);
    setNextStatus(app.status || 'pending');
    setNotes(app.admin_notes || '');
  };

  const handleUpdate = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const { error } = await supabase
        .from('assistance_applications')
        .update({ status: nextStatus, admin_notes: notes.trim() })
        .eq('id', selected.id);
      if (error) throw error;
      notify('success', 'Application status updated.');
      setSelected(null);
      await onRefresh();
    } catch (err) {
      notify('error', err.message || 'Unable to update application.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (app) => {
    if (!window.confirm(`Permanently delete application from "${app.full_name}"?`)) return;
    try {
      const { error } = await supabase
        .from('assistance_applications')
        .delete()
        .eq('id', app.id);
      if (error) throw error;
      notify('success', 'Application deleted.');
      if (selected?.id === app.id) setSelected(null);
      await onRefresh();
    } catch (err) {
      notify('error', err.message || 'Failed to delete application.');
    }
  };

  const getBadge = (status) =>
    STATUS_OPTIONS.find((s) => s.value === status) || STATUS_OPTIONS[0];

  return (
    <div className="stack-md">
      <div>
        <h2 style={{ fontSize: '1.5rem' }}>Senior Citizen Assistance Applications</h2>
        <p className="text-muted text-sm">
          Private records visible exclusively to the two authorized Super Administrators.
        </p>
      </div>

      <div className="row-wrap">
        <div style={{ position: 'relative', flex: '1 1 240px' }}>
          <Search
            size={16}
            style={{
              position: 'absolute',
              left: '0.85rem',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--ink-muted)',
            }}
          />
          <input
            className="input"
            style={{ paddingLeft: '2.4rem' }}
            placeholder="Search name, mobile, village, or assistance type…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="select"
          style={{ width: 'auto', minWidth: 180 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Statuses ({applications.length})</option>
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <p>No matching assistance applications found.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Applicant</th>
                <th>Village</th>
                <th>Assistance Required</th>
                <th>Status</th>
                <th className="num">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((app) => {
                const badge = getBadge(app.status);
                return (
                  <tr key={app.id}>
                    <td style={{ whiteSpace: 'nowrap' }}>{formatDate(app.created_at)}</td>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--ink-primary)' }}>
                        {app.full_name} ({app.age})
                      </div>
                      <div className="text-sm text-muted">
                        <a href={`tel:${app.mobile}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Phone size={12} /> {app.mobile}
                        </a>
                      </div>
                    </td>
                    <td>{app.village}</td>
                    <td>{app.assistance_required}</td>
                    <td>
                      <span className={`badge ${badge.badge}`}>{badge.label}</span>
                    </td>
                    <td className="num">
                      <div className="row-wrap" style={{ justifyContent: 'flex-end', gap: '0.4rem' }}>
                        <button type="button" className="btn btn-subtle btn-sm" onClick={() => openDetail(app)}>
                          <Eye size={14} /> View
                        </button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(app)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setSelected(null)}>
          <div className="modal-panel stack-md" onClick={(e) => e.stopPropagation()}>
            <div className="row-between">
              <h3 style={{ fontSize: '1.4rem' }}>{selected.full_name}</h3>
              <button type="button" className="btn btn-subtle btn-sm" onClick={() => setSelected(null)}>
                <X size={16} />
              </button>
            </div>

            <div className="grid-2" style={{ gap: '0.85rem', fontSize: '0.94rem' }}>
              <div><strong>Age:</strong> {selected.age}</div>
              <div>
                <strong>Mobile:</strong>{' '}
                <a href={`tel:${selected.mobile}`} style={{ color: 'var(--green-800)', fontWeight: 600 }}>
                  {selected.mobile}
                </a>
              </div>
              <div><strong>Village:</strong> {selected.village}</div>
              <div><strong>Submitted:</strong> {formatDate(selected.created_at)}</div>
            </div>

            <div style={{ fontSize: '0.94rem' }}>
              <strong>Address:</strong>
              <p className="text-muted mt-1">{selected.address}</p>
            </div>

            <div style={{ fontSize: '0.94rem' }}>
              <strong>Assistance Required:</strong>
              <p className="text-muted mt-1">{selected.assistance_required}</p>
            </div>

            {selected.additional_info && (
              <div style={{ fontSize: '0.94rem' }}>
                <strong>Additional Information:</strong>
                <p className="text-muted mt-1">{selected.additional_info}</p>
              </div>
            )}

            <div className="field">
              <label className="field-label">Application Status</label>
              <select
                className="select"
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value)}
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label className="field-label">Private Admin Notes (never shown publicly)</label>
              <textarea
                className="textarea"
                style={{ minHeight: 84 }}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Internal follow-up notes…"
              />
            </div>

            <div className="row-wrap">
              <button type="button" className="btn btn-primary" disabled={saving} onClick={handleUpdate}>
                {saving ? 'Saving…' : 'Save Update'}
              </button>
              <button type="button" className="btn btn-subtle" onClick={() => setSelected(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
