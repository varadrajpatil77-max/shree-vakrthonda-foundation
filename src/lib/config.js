// Public foundation constants — verified user-provided facts only.
// Do NOT invent personal information, achievements, registration numbers, or bank details.

export const FOUNDATION = {
  nameEn: 'Shree Vakrthonda Foundation',
  nameMr: 'श्री वक्रतुंड फाउंडेशन',
  locationEn: 'Kadgaon, Maharashtra, India',
  locationMr: 'कडगाव, महाराष्ट्र, भारत',
  founder: {
    name: 'Kiran Jotiram Patil',
    positionEn: 'Founder',
    positionMr: 'संस्थापक',
    email: 'kiranjpatil2013@gmail.com',
    phone: '9922052452',
    phoneDisplay: '+91 99220 52452',
  },
  // Exact two authorized Super Admin email addresses (enforced in Supabase RLS & triggers)
  authorizedAdmins: [
    {
      name: 'Varadraj Patil',
      roleLabel: 'Website Manager · Super Admin',
      email: 'varadrajpatil77@gmail.com',
    },
    {
      name: 'Kiran Jotiram Patil',
      roleLabel: 'Foundation Founder · Super Admin',
      email: 'shrivakrthondafoundation@gmail.com',
    },
  ],
};

export function isAuthorizedAdminEmail(email) {
  if (!email || typeof email !== 'string') return false;
  const normalized = email.trim().toLowerCase();
  return FOUNDATION.authorizedAdmins.some(
    (admin) => admin.email.toLowerCase() === normalized
  );
}

export function formatCurrencyINR(value) {
  const numeric = Number(value) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(numeric);
}

export function formatDate(dateString, lang = 'en') {
  if (!dateString) return '—';
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return dateString;
  return parsed.toLocaleDateString(lang === 'mr' ? 'mr-IN' : 'en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
