import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ExternalLink,
  HandHeart,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Receipt,
  Settings,
  ShieldCheck,
  Sprout,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { FOUNDATION, formatCurrencyINR } from '../../lib/config';
import ActivitiesTab from './tabs/ActivitiesTab';
import AssistanceTab from './tabs/AssistanceTab';
import DonationsTab from './tabs/DonationsTab';
import ExpensesTab from './tabs/ExpensesTab';
import GalleryTab from './tabs/GalleryTab';
import AnnouncementsTab from './tabs/AnnouncementsTab';
import SettingsTab from './tabs/SettingsTab';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'activities', label: 'Activities', icon: Calendar },
  { id: 'assistance', label: 'Assistance', icon: HandHeart },
  { id: 'donations', label: 'Donations', icon: Wallet },
  { id: 'expenses', label: 'Expenses', icon: Receipt },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'announcements', label: 'Announcements', icon: Megaphone },
  { id: 'settings', label: 'Website', icon: Settings },
];

export default function AdminDashboardPage() {
  const { adminProfile, user, signOut } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const [activities, setActivities] = useState([]);
  const [applications, setApplications] = useState([]);
  const [donations, setDonations] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [settings, setSettings] = useState({});

  const notify = useCallback((type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const fetchAll = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    try {
      const [actRes, appRes, donRes, expRes, galRes, annRes, setRes] = await Promise.all([
        supabase.from('activities').select('*').order('activity_date', { ascending: false }),
        supabase.from('assistance_applications').select('*').order('created_at', { ascending: false }),
        supabase.from('donations').select('*').order('donation_date', { ascending: false }),
        supabase.from('expenses').select('*').order('expense_date', { ascending: false }),
        supabase.from('gallery_images').select('*').order('created_at', { ascending: false }),
        supabase.from('announcements').select('*').order('published_at', { ascending: false }),
        supabase.from('site_settings').select('key, value'),
      ]);

      if (actRes.data) setActivities(actRes.data);
      if (appRes.data) setApplications(appRes.data);
      if (donRes.data) setDonations(donRes.data);
      if (expRes.data) setExpenses(expRes.data);
      if (galRes.data) setGallery(galRes.data);
      if (annRes.data) setAnnouncements(annRes.data);
      if (setRes.data) {
        const map = {};
        setRes.data.forEach((row) => {
          map[row.key] = row.value || {};
        });
        setSettings(map);
      }
    } catch (err) {
      notify('error', err.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const totalDonations = donations.reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
  const totalExpenses = expenses.reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
  const balance = totalDonations - totalExpenses;
  const pendingCount = applications.filter((a) => a.status === 'pending').length;

  const handleLogout = async () => {
    await signOut();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="container admin-topbar-inner">
          <div className="row-wrap" style={{ gap: '0.7rem' }}>
            <div className="brand-mark" style={{ width: 38, height: 38 }}>
              <Sprout size={19} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.98rem', lineHeight: 1.2 }}>
                Admin Dashboard
              </div>
              <div style={{ fontSize: '0.76rem', color: 'rgba(255,255,255,0.74)' }}>
                {adminProfile?.full_name || user?.email} · Super Admin
              </div>
            </div>
          </div>

          <div className="row-wrap" style={{ gap: '0.5rem' }}>
            <Link to="/" className="btn btn-outline-light btn-sm">
              <ExternalLink size={14} /> View Site
            </Link>
            <button type="button" className="btn btn-saffron btn-sm" onClick={handleLogout} id="admin-logout-btn">
              <LogOut size={14} /> Logout
            </button>
          </div>
        </div>
      </header>

      <nav className="admin-tabs" aria-label="Dashboard sections">
        <div className="container row-wrap" style={{ flexWrap: 'nowrap', gap: '0.35rem' }}>
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                className={`admin-tab${activeTab === tab.id ? ' active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={16} />
                {tab.label}
                {tab.id === 'assistance' && pendingCount > 0 && (
                  <span className="badge badge-saffron" style={{ marginLeft: 2, padding: '0.12rem 0.45rem' }}>
                    {pendingCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      <main className="container" style={{ padding: '2rem 1.25rem 4rem', flex: 1 }}>
        {toast && (
          <div
            className={`notice-banner mb-3 ${toast.type === 'error' ? 'notice-error' : 'notice-success'}`}
            role="status"
          >
            {toast.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
            <span>{toast.message}</span>
          </div>
        )}

        {loading ? (
          <p className="text-muted">Loading live records from Supabase…</p>
        ) : (
          <>
            {activeTab === 'overview' && (
              <div className="stack-lg">
                <div>
                  <h1 style={{ fontSize: '1.85rem', marginBottom: '0.25rem' }}>
                    Welcome, {adminProfile?.full_name || 'Super Admin'}
                  </h1>
                  <p className="text-muted text-sm">
                    Live database overview for {FOUNDATION.nameEn}.
                  </p>
                </div>

                <div className="grid-3">
                  <div className="stat-card" style={{ borderTop: '4px solid var(--green-800)' }}>
                    <div className="stat-label">Total Donations</div>
                    <div className="stat-value green">{formatCurrencyINR(totalDonations)}</div>
                    <div className="stat-meta">{donations.length} record(s)</div>
                  </div>
                  <div className="stat-card" style={{ borderTop: '4px solid var(--saffron-600)' }}>
                    <div className="stat-label">Total Expenses</div>
                    <div className="stat-value saffron">{formatCurrencyINR(totalExpenses)}</div>
                    <div className="stat-meta">{expenses.length} record(s)</div>
                  </div>
                  <div className="stat-card" style={{ borderTop: '4px solid var(--ink-primary)' }}>
                    <div className="stat-label">Remaining Balance</div>
                    <div className="stat-value">{formatCurrencyINR(balance)}</div>
                    <div className="stat-meta">Auto-calculated from database</div>
                  </div>
                </div>

                <div className="grid-4">
                  <button type="button" className="stat-card" style={{ textAlign: 'left', cursor: 'pointer' }} onClick={() => setActiveTab('assistance')}>
                    <div className="stat-label">Pending Applications</div>
                    <div className="stat-value saffron">{pendingCount}</div>
                    <div className="stat-meta">{applications.length} total applications</div>
                  </button>
                  <button type="button" className="stat-card" style={{ textAlign: 'left', cursor: 'pointer' }} onClick={() => setActiveTab('activities')}>
                    <div className="stat-label">Activities</div>
                    <div className="stat-value">{activities.length}</div>
                    <div className="stat-meta">Manage updates & photos</div>
                  </button>
                  <button type="button" className="stat-card" style={{ textAlign: 'left', cursor: 'pointer' }} onClick={() => setActiveTab('gallery')}>
                    <div className="stat-label">Gallery Photos</div>
                    <div className="stat-value">{gallery.length}</div>
                    <div className="stat-meta">Public photo archive</div>
                  </button>
                  <button type="button" className="stat-card" style={{ textAlign: 'left', cursor: 'pointer' }} onClick={() => setActiveTab('announcements')}>
                    <div className="stat-label">Announcements</div>
                    <div className="stat-value">{announcements.filter((a) => a.is_active).length}</div>
                    <div className="stat-meta">Active homepage banners</div>
                  </button>
                </div>

                <div className="card">
                  <div className="row-wrap" style={{ gap: '0.5rem', marginBottom: '0.85rem' }}>
                    <ShieldCheck size={20} color="var(--green-800)" />
                    <h2 style={{ fontSize: '1.25rem' }}>Authorized Super Administrators (Equal Access)</h2>
                  </div>
                  <div className="grid-2" style={{ gap: '1rem' }}>
                    {FOUNDATION.authorizedAdmins.map((admin) => (
                      <div
                        key={admin.email}
                        style={{
                          padding: '1rem',
                          borderRadius: 'var(--radius-sm)',
                          background: 'var(--bg-soft)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        <div style={{ fontWeight: 700, color: 'var(--ink-primary)' }}>{admin.name}</div>
                        <div className="text-sm text-muted">{admin.roleLabel}</div>
                        <div className="text-sm" style={{ marginTop: '0.25rem', wordBreak: 'break-all' }}>
                          {admin.email}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'activities' && (
              <ActivitiesTab activities={activities} onRefresh={fetchAll} notify={notify} />
            )}
            {activeTab === 'assistance' && (
              <AssistanceTab applications={applications} onRefresh={fetchAll} notify={notify} />
            )}
            {activeTab === 'donations' && (
              <DonationsTab donations={donations} totalDonations={totalDonations} onRefresh={fetchAll} notify={notify} />
            )}
            {activeTab === 'expenses' && (
              <ExpensesTab expenses={expenses} totalExpenses={totalExpenses} onRefresh={fetchAll} notify={notify} />
            )}
            {activeTab === 'gallery' && (
              <GalleryTab images={gallery} onRefresh={fetchAll} notify={notify} />
            )}
            {activeTab === 'announcements' && (
              <AnnouncementsTab announcements={announcements} onRefresh={fetchAll} notify={notify} />
            )}
            {activeTab === 'settings' && (
              <SettingsTab settings={settings} onRefresh={fetchAll} notify={notify} />
            )}
          </>
        )}
      </main>
    </div>
  );
}
