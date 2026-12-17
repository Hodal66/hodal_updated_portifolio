import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { updateMe, updateAvatar } from '../../services/api';

const DashboardSettings = () => {
  const { user } = useOutletContext();
  const { isDark, toggleTheme } = useTheme();
  const { updateUser } = useAuth();

  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '' });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const updated = await updateMe({ name: form.name });
      updateUser(updated);
      showToast('Profile updated successfully');
    } catch (err) {
      showToast(err.message || 'Failed to update profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) return showToast('File too large. Max 5MB', 'error');
    if (!file.type.startsWith('image/')) return showToast('Please upload an image', 'error');

    setUploading(true);
    try {
      const { user: updatedUser } = await updateAvatar(file);
      updateUser(updatedUser);
      showToast('Avatar updated successfully');
    } catch (err) {
      showToast(err.message || 'Failed to upload avatar', 'error');
    } finally {
      setUploading(false);
    }
  };

  const inputClass = `w-full px-4 py-3 rounded-xl outline-none transition-all text-sm ${
    isDark ? 'bg-surface border border-line text-white focus:border-accent' : 'bg-raised/50 border border-line text-fg focus:border-accent'
  }`;

  const labelClass = `block text-sm font-semibold mb-2 ${isDark ? 'text-muted' : 'text-muted'}`;

  return (
    <div className="space-y-8 max-w-2xl">
      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl text-white text-sm font-semibold shadow-lg flex items-center gap-2 ${toast.type === 'error' ? 'bg-rose-500' : 'bg-emerald-500'}`}>
          <Icon icon={toast.type === 'error' ? 'fluent:warning-24-filled' : 'fluent:checkmark-24-filled'} width="18" />
          {toast.message}
        </div>
      )}

      <div>
        <p className="mb-3 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-subtle"><span className="h-px w-5 bg-accent" />Dashboard</p>
        <h1 className="text-[1.75rem] font-semibold leading-tight tracking-[-0.03em] text-fg sm:text-[2.125rem] mb-2">Settings</h1>
        <p className="text-subtle dark:text-muted">Manage your account preferences</p>
      </div>

      {/* Profile Section */}
      <section className={`p-6 rounded-xl border ${isDark ? 'bg-surface border-line' : 'bg-surface border-line'}`}>
        <h2 className={`text-lg font-bold mb-5 ${isDark ? 'text-white' : 'text-fg'}`}>
          <span className="flex items-center gap-2">
            <Icon icon="fluent:person-24-regular" width="22" />
            Profile Information
          </span>
        </h2>
        
        {/* Avatar Upload */}
        <div className="mb-8 flex flex-col items-center sm:flex-row gap-6">
          <div className="relative group">
            <div className={`w-24 h-24 rounded-xl overflow-hidden border-2 ${isDark ? 'border-line bg-surface' : 'border-line bg-raised/50'} flex items-center justify-center`}>
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                <Icon icon="fluent:person-24-filled" width="48" className="text-muted" />
              )}
            </div>
            <label className="absolute -bottom-2 -right-2 p-2 bg-accent text-accent-ink rounded-xl shadow-lg cursor-pointer hover:scale-110 active:scale-95 transition-all">
              <Icon icon={uploading ? 'fluent:spinner-24-regular' : 'fluent:camera-24-filled'} width="16" className={uploading ? 'animate-spin' : ''} />
              <input type="file" className="hidden" accept="image/*" onChange={handleAvatarUpload} disabled={uploading} />
            </label>
          </div>
          <div className="text-center sm:text-left">
            <h3 className={`font-bold ${isDark ? 'text-white' : 'text-fg'}`}>Profile Picture</h3>
            <p className="text-xs text-subtle mt-1 max-w-[200px]">Update your avatar. JPG, PNG or WebP. Max 5MB.</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label htmlFor="settings-name" className={labelClass}>Full Name</label>
            <input id="settings-name" name="name" value={form.name} onChange={handleChange} className={inputClass} placeholder="Your name" />
          </div>
          <div>
            <label htmlFor="settings-email" className={labelClass}>Email Address</label>
            <input id="settings-email" name="email" value={form.email} className={`${inputClass} opacity-60 cursor-not-allowed`} disabled aria-disabled="true" />
            <p className="text-xs text-subtle mt-1">Email cannot be changed directly. Contact support.</p>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 bg-accent hover:bg-accent-strong text-accent-ink rounded-xl font-semibold transition-all shadow-lg shadow-accent/20 disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </section>

      {/* Appearance Section */}
      <section className={`p-6 rounded-xl border ${isDark ? 'bg-surface border-line' : 'bg-surface border-line'}`}>
        <h2 className={`text-lg font-bold mb-5 ${isDark ? 'text-white' : 'text-fg'}`}>
          <span className="flex items-center gap-2">
            <Icon icon="fluent:paint-brush-24-regular" width="22" />
            Appearance
          </span>
        </h2>
        <div className="flex items-center justify-between">
          <div>
            <p className={`text-sm font-semibold mb-1 ${isDark ? 'text-white' : 'text-fg'}`}>Dark Mode</p>
            <p className={`text-xs ${isDark ? 'text-muted' : 'text-subtle'}`}>Toggle between light and dark theme</p>
          </div>
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className={`relative w-14 h-7 rounded-full transition-colors focus:outline-none ${isDark ? 'bg-accent' : 'bg-line'}`}
          >
            <span className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-surface shadow transition-transform ${isDark ? 'translate-x-7' : 'translate-x-0'}`} />
          </button>
        </div>
      </section>

      {/* Account Info */}
      <section className={`p-6 rounded-xl border ${isDark ? 'bg-surface border-line' : 'bg-surface border-line'}`}>
        <h2 className={`text-lg font-bold mb-5 ${isDark ? 'text-white' : 'text-fg'}`}>
          <span className="flex items-center gap-2">
            <Icon icon="fluent:info-24-regular" width="22" />
            Account Details
          </span>
        </h2>
        <div className="space-y-3">
          {[
            { label: 'Account ID', value: user?._id },
            { label: 'Role', value: user?.roles?.join(', ') },
            { label: 'Auth Provider', value: user?.provider || 'local' },
            { label: 'Email Verified', value: user?.isEmailVerified ? 'Yes ✓' : 'No ✗' },
          ].map(({ label, value }) => (
            <div key={label} className="flex justify-between items-center py-2 border-b last:border-0 border-line">
              <span className={`text-sm ${isDark ? 'text-muted' : 'text-subtle'}`}>{label}</span>
              <span className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-fg'} truncate max-w-xs`}>{value}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default DashboardSettings;
