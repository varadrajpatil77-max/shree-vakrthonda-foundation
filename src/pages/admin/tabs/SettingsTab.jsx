import { useState } from 'react';
import { Save, Upload } from 'lucide-react';
import { supabase, uploadMediaFile } from '../../../lib/supabase';

export default function SettingsTab({ settings, onRefresh, notify }) {
  const [founder, setFounder] = useState(settings.founder_profile || { photo_url: '', bio_en: '', bio_mr: '' });
  const [donation, setDonation] = useState(
    settings.donation_details || {
      upi_id: '',
      upi_name: '',
      qr_image_url: '',
      bank_name: '',
      account_holder: '',
      account_number: '',
      ifsc_code: '',
      branch: '',
      note_en: '',
      note_mr: '',
    }
  );
  const [contact, setContact] = useState(
    settings.contact_info || {
      address_en: 'Kadgaon, Maharashtra, India',
      address_mr: 'कडगाव, महाराष्ट्र, भारत',
      email: 'kiranjpatil2013@gmail.com',
      phone: '9922052452',
      office_hours_en: '',
      office_hours_mr: '',
    }
  );
  const [saving, setSaving] = useState('');
  const [uploading, setUploading] = useState('');

  const saveKey = async (key, value) => {
    setSaving(key);
    try {
      const { error } = await supabase
        .from('site_settings')
        .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: 'key' });
      if (error) throw error;
      notify('success', 'Website content updated.');
      await onRefresh();
    } catch (err) {
      notify('error', err.message || 'Unable to save settings.');
    } finally {
      setSaving('');
    }
  };

  const handlePhotoUpload = async (e, target) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(target);
    try {
      const url = await uploadMediaFile(file, target);
      if (target === 'founder') {
        const next = { ...founder, photo_url: url };
        setFounder(next);
        await saveKey('founder_profile', next);
      } else {
        const next = { ...donation, qr_image_url: url };
        setDonation(next);
        await saveKey('donation_details', next);
      }
    } catch (err) {
      notify('error', err.message || 'Upload failed.');
    } finally {
      setUploading('');
      e.target.value = '';
    }
  };

  return (
    <div className="stack-lg">
      <div>
        <h2 style={{ fontSize: '1.5rem' }}>Website Content & Payment Settings</h2>
        <p className="text-muted text-sm">
          Upload official founder photo, QR code, and update bank/UPI or contact details anytime.
        </p>
      </div>

      {/* Founder Profile */}
      <div className="card stack-md">
        <h3 style={{ fontSize: '1.25rem' }}>Founder Profile (Kiran Jotiram Patil)</h3>
        <div className="row-wrap">
          {founder.photo_url && (
            <img
              src={founder.photo_url}
              alt="Founder"
              style={{ width: 84, height: 100, objectFit: 'cover', borderRadius: 10, border: '1px solid var(--border-subtle)' }}
            />
          )}
          <label className="btn btn-subtle btn-sm">
            <Upload size={15} />
            {uploading === 'founder' ? 'Uploading…' : 'Upload Founder Photo'}
            <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" hidden onChange={(e) => handlePhotoUpload(e, 'founder')} />
          </label>
        </div>
        <div className="form-grid form-grid-2">
          <div className="field">
            <label className="field-label">Short Bio (English — optional)</label>
            <textarea className="textarea" value={founder.bio_en || ''} onChange={(e) => setFounder({ ...founder, bio_en: e.target.value })} />
          </div>
          <div className="field">
            <label className="field-label">Short Bio (Marathi — optional)</label>
            <textarea className="textarea" value={founder.bio_mr || ''} onChange={(e) => setFounder({ ...founder, bio_mr: e.target.value })} />
          </div>
        </div>
        <div>
          <button type="button" className="btn btn-primary btn-sm" disabled={saving === 'founder_profile'} onClick={() => saveKey('founder_profile', founder)}>
            <Save size={15} /> {saving === 'founder_profile' ? 'Saving…' : 'Save Founder Profile'}
          </button>
        </div>
      </div>

      {/* Donation / UPI / Bank Details */}
      <div className="card stack-md">
        <h3 style={{ fontSize: '1.25rem' }}>Donation Payment Details (UPI, QR & Bank)</h3>
        <div className="row-wrap">
          {donation.qr_image_url && (
            <img
              src={donation.qr_image_url}
              alt="UPI QR"
              style={{ width: 96, height: 96, objectFit: 'contain', borderRadius: 10, border: '1px solid var(--border-subtle)', background: '#fff', padding: 4 }}
            />
          )}
          <label className="btn btn-subtle btn-sm">
            <Upload size={15} />
            {uploading === 'qr' ? 'Uploading…' : 'Upload Official QR Code'}
            <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" hidden onChange={(e) => handlePhotoUpload(e, 'qr')} />
          </label>
        </div>
        <div className="form-grid form-grid-2">
          <div className="field">
            <label className="field-label">UPI ID</label>
            <input className="input" value={donation.upi_id || ''} onChange={(e) => setDonation({ ...donation, upi_id: e.target.value })} placeholder="Leave empty until confirmed" />
          </div>
          <div className="field">
            <label className="field-label">UPI Payee Name</label>
            <input className="input" value={donation.upi_name || ''} onChange={(e) => setDonation({ ...donation, upi_name: e.target.value })} />
          </div>
          <div className="field">
            <label className="field-label">Bank Name</label>
            <input className="input" value={donation.bank_name || ''} onChange={(e) => setDonation({ ...donation, bank_name: e.target.value })} />
          </div>
          <div className="field">
            <label className="field-label">Account Holder</label>
            <input className="input" value={donation.account_holder || ''} onChange={(e) => setDonation({ ...donation, account_holder: e.target.value })} />
          </div>
          <div className="field">
            <label className="field-label">Account Number</label>
            <input className="input" value={donation.account_number || ''} onChange={(e) => setDonation({ ...donation, account_number: e.target.value })} />
          </div>
          <div className="field">
            <label className="field-label">IFSC Code</label>
            <input className="input" value={donation.ifsc_code || ''} onChange={(e) => setDonation({ ...donation, ifsc_code: e.target.value })} />
          </div>
          <div className="field">
            <label className="field-label">Branch</label>
            <input className="input" value={donation.branch || ''} onChange={(e) => setDonation({ ...donation, branch: e.target.value })} />
          </div>
        </div>
        <div>
          <button type="button" className="btn btn-primary btn-sm" disabled={saving === 'donation_details'} onClick={() => saveKey('donation_details', donation)}>
            <Save size={15} /> {saving === 'donation_details' ? 'Saving…' : 'Save Payment Details'}
          </button>
        </div>
      </div>

      {/* Contact Information */}
      <div className="card stack-md">
        <h3 style={{ fontSize: '1.25rem' }}>Contact Information</h3>
        <div className="form-grid form-grid-2">
          <div className="field">
            <label className="field-label">Email</label>
            <input className="input" value={contact.email || ''} onChange={(e) => setContact({ ...contact, email: e.target.value })} />
          </div>
          <div className="field">
            <label className="field-label">Phone</label>
            <input className="input" value={contact.phone || ''} onChange={(e) => setContact({ ...contact, phone: e.target.value })} />
          </div>
          <div className="field">
            <label className="field-label">Address (English)</label>
            <input className="input" value={contact.address_en || ''} onChange={(e) => setContact({ ...contact, address_en: e.target.value })} />
          </div>
          <div className="field">
            <label className="field-label">Address (Marathi)</label>
            <input className="input" value={contact.address_mr || ''} onChange={(e) => setContact({ ...contact, address_mr: e.target.value })} />
          </div>
        </div>
        <div>
          <button type="button" className="btn btn-primary btn-sm" disabled={saving === 'contact_info'} onClick={() => saveKey('contact_info', contact)}>
            <Save size={15} /> {saving === 'contact_info' ? 'Saving…' : 'Save Contact Info'}
          </button>
        </div>
      </div>
    </div>
  );
}
