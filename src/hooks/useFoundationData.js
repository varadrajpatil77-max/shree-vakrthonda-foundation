import { useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const DEFAULT_SETTINGS = {
  founder_profile: { photo_url: '', bio_en: '', bio_mr: '' },
  donation_details: {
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
  },
  contact_info: {
    address_en: 'Kadgaon, Maharashtra, India',
    address_mr: 'कडगाव, महाराष्ट्र, भारत',
    email: 'kiranjpatil2013@gmail.com',
    phone: '9922052452',
    office_hours_en: '',
    office_hours_mr: '',
  },
};

export function useSiteSettings() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    let active = true;
    if (!supabase) return undefined;
    supabase
      .from('site_settings')
      .select('key, value')
      .then(({ data }) => {
        if (!active || !data) return;
        const merged = { ...DEFAULT_SETTINGS };
        data.forEach((row) => {
          merged[row.key] = { ...(DEFAULT_SETTINGS[row.key] || {}), ...(row.value || {}) };
        });
        setSettings(merged);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { settings, loading };
}

export function useAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    let active = true;
    if (!supabase) return undefined;
    supabase
      .from('announcements')
      .select('*')
      .eq('is_active', true)
      .order('priority', { ascending: false })
      .order('published_at', { ascending: false })
      .limit(5)
      .then(({ data }) => {
        if (active && data) setAnnouncements(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { announcements, loading };
}

export function useActivities(limit = null) {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    let active = true;
    if (!supabase) return undefined;
    let query = supabase
      .from('activities')
      .select('*')
      .eq('is_published', true)
      .order('activity_date', { ascending: false });
    if (limit) query = query.limit(limit);
    query
      .then(({ data }) => {
        if (active && data) setActivities(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [limit]);

  return { activities, loading };
}

export function useGallery() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    let active = true;
    if (!supabase) return undefined;
    supabase
      .from('gallery_images')
      .select('*')
      .eq('is_published', true)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (active && data) setImages(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { images, loading };
}

export function useFinancialData() {
  const [summary, setSummary] = useState({
    total_donations: 0,
    total_expenses: 0,
    remaining_balance: 0,
    donation_count: 0,
    expense_count: 0,
    last_updated: null,
  });
  const [donations, setDonations] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    if (!supabase) return undefined;

    Promise.all([
      supabase.rpc('get_financial_summary'),
      supabase
        .from('public_donations')
        .select('id, donor_name, is_anonymous, amount, donation_date, payment_method')
        .order('donation_date', { ascending: false }),
      supabase
        .from('public_expenses')
        .select('id, description_en, description_mr, category, amount, expense_date')
        .order('expense_date', { ascending: false }),
    ])
      .then(([sumRes, donRes, expRes]) => {
        if (!active) return;
        if (sumRes.error) setError(sumRes.error.message);
        else if (sumRes.data) setSummary(sumRes.data);
        if (donRes.data) setDonations(donRes.data);
        if (expRes.data) setExpenses(expRes.data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { summary, donations, expenses, loading, error, isConfigured: isSupabaseConfigured };
}
