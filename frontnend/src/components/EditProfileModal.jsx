import React, { useState } from 'react';
import { Camera, Save, X, User } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { resolveAssetUrl, updateProfile, uploadAvatar } from '../lib/api.js';

const splitList = v => v.split(',').map(s => s.trim()).filter(Boolean);

export default function EditProfileModal({ user, onClose, onUserUpdate }) {
  const [form, setForm] = useState({
    name: user.name || '',
    gender: user.gender || '',
    dateOfBirth: user.dateOfBirth || '',
    roles: (user.roles?.length ? user.roles : [user.role]).filter(Boolean).join(', '),
    interestedRoles: (user.interestedRoles || []).join(', '),
    bio: user.bio || '',
    location: user.location || '',
    website: user.website || '',
  });
  const [avatarPreview, setAvatarPreview] = useState(resolveAssetUrl(user.avatar));
  const [avatarFile, setAvatarFile] = useState(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleAvatar = e => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError(''); setStatus(''); setIsSaving(true);
    try {
      let nextUser = await updateProfile({
        name: form.name, gender: form.gender, date_of_birth: form.dateOfBirth,
        roles: splitList(form.roles), interested_roles: splitList(form.interestedRoles),
        bio: form.bio, location: form.location, website: form.website,
      });
      if (avatarFile) nextUser = await uploadAvatar(avatarFile);
      onUserUpdate(nextUser);
      setStatus('Profile updated!');
      setTimeout(onClose, 700);
    } catch (err) {
      setError(err.message || 'Could not update profile.');
    } finally { setIsSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md">
      <motion.form onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.97 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-surface-800 border border-surface-600 rounded-2xl shadow-glow scrollbar-hide"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-700 sticky top-0 bg-surface-800 z-10">
          <div>
            <h2 className="font-display font-bold text-white text-lg">Edit Profile</h2>
            <p className="text-xs text-slate-400 mt-0.5">Update what others see on your profile</p>
          </div>
          <button type="button" onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-surface-600 transition-fast">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Avatar */}
          <div className="flex items-center gap-5">
            <div className="relative flex-shrink-0">
              <img src={avatarPreview} alt={user.name}
                className="w-20 h-20 rounded-2xl object-cover border-2 border-surface-500" />
              <label className="absolute -bottom-1.5 -right-1.5 w-8 h-8 rounded-xl bg-brand-500 hover:bg-brand-400 flex items-center justify-center cursor-pointer transition-fast">
                <Camera className="w-4 h-4 text-white" />
                <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleAvatar} />
              </label>
            </div>
            <div>
              <p className="text-sm font-semibold text-white">{user.name}</p>
              <p className="text-xs text-slate-400 mt-0.5">PNG, JPG or WEBP, max 5MB</p>
            </div>
          </div>

          {/* Form grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1.5">Full Name *</label>
              <input name="name" value={form.name} onChange={handleChange} required className="input text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1.5">Gender</label>
              <input name="gender" value={form.gender} onChange={handleChange} placeholder="Female, Male, Non-binary..." className="input text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1.5">Date of Birth</label>
              <input name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={handleChange} className="input text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1.5">Your Roles</label>
              <input name="roles" value={form.roles} onChange={handleChange} placeholder="Photographer, Editor, Director..." className="input text-sm" />
              <p className="text-xs text-slate-500 mt-1">Separate multiple roles with commas</p>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1.5">Interested Roles</label>
              <input name="interestedRoles" value={form.interestedRoles} onChange={handleChange} placeholder="Colorist, Scriptwriter, Art Director..." className="input text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1.5">Bio</label>
              <textarea name="bio" value={form.bio} onChange={handleChange} rows={3}
                placeholder="Tell your creative story..." className="input text-sm resize-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1.5">Location</label>
              <input name="location" value={form.location} onChange={handleChange} placeholder="Mumbai, India" className="input text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1.5">Website</label>
              <input name="website" value={form.website} onChange={handleChange} placeholder="https://yoursite.com" className="input text-sm" />
            </div>
          </div>

          {/* Feedback */}
          <AnimatePresence>
            {(error || status) && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className={`px-4 py-3 rounded-xl text-sm font-medium ${
                  error ? 'bg-red-500/10 border border-red-500/20 text-red-400'
                       : 'bg-teal-500/10 border border-teal-500/20 text-teal-400'
                }`}>
                {error || status}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-surface-700">
          <button type="button" onClick={onClose} className="btn-ghost text-sm">Cancel</button>
          <button type="submit" disabled={isSaving}
            className="btn-primary text-sm disabled:opacity-50 disabled:cursor-not-allowed">
            {isSaving ? (
              <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...</>
            ) : (
              <><Save className="w-4 h-4" /> Save Profile</>
            )}
          </button>
        </div>
      </motion.form>
    </div>
  );
}
