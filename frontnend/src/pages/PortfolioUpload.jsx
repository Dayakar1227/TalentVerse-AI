import React, { useMemo, useState } from 'react';
import { Upload, ShieldCheck, CheckCircle, Loader2, AlertCircle, Image as ImageIcon, X, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { resolveAssetUrl, uploadPortfolioItem } from '../lib/api.js';

const categories = [
  'Acting', 'Direction', 'Cinematography', 'Editing', 'Screenplay',
  'Visual Effects (VFX)', 'Sound Design', 'Music Composition', 'Production Design',
  'Costume Design', 'Makeup & Hair', 'Stunt Coordination', 'Choreography',
  'Casting', 'Color Grading', 'Lighting', 'Photography', 'Modelling',
  'Graphic Design', 'Animation', 'Production Management', 'Location Management',
  'Dubbing & Voice', 'Documentary',
];
const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'video/mp4'];

export default function PortfolioUpload() {
  const [dragActive, setDragActive] = useState(false);
  const [uploadState, setUploadState] = useState('idle');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadedItem, setUploadedItem] = useState(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ title: '', category: categories[0], description: '', tags: '' });

  const previewUrl = useMemo(() => {
    if (selectedFile) return URL.createObjectURL(selectedFile);
    if (uploadedItem?.image_url) return resolveAssetUrl(uploadedItem.image_url);
    return '';
  }, [selectedFile, uploadedItem]);

  const isVideo = selectedFile?.type === 'video/mp4' || uploadedItem?.image_url?.includes('.mp4');

  const handleDrag = e => { e.preventDefault(); e.stopPropagation(); setDragActive(e.type === 'dragenter' || e.type === 'dragover'); };
  const handleDrop = e => { e.preventDefault(); e.stopPropagation(); setDragActive(false); if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]); };
  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleFile = (file) => {
    setError('');
    setUploadedItem(null);
    if (!allowedTypes.includes(file.type)) { setError('Please upload a JPEG, PNG, WEBP, or MP4 file.'); return; }
    if (file.size > 500 * 1024 * 1024) { setError('File exceeds 500 MB limit.'); return; }
    setSelectedFile(file);
    setForm(f => ({ ...f, title: f.title || file.name.replace(/\.[^/.]+$/, ''), category: file.type === 'video/mp4' ? 'Editing' : f.category }));
    setUploadState('ready');
  };

  const submitUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) { setError('Choose a file before uploading.'); return; }
    setError('');
    setUploadState('uploading');
    try {
      const item = await uploadPortfolioItem({ ...form, file: selectedFile });
      setUploadedItem(item);
      setUploadState('complete');
    } catch (err) {
      setError(err.message || 'Upload failed. Please try again.');
      setUploadState('ready');
    }
  };

  const reset = () => { setSelectedFile(null); setUploadedItem(null); setError(''); setUploadState('idle'); setForm({ title: '', category: categories[0], description: '', tags: '' }); };

  return (
    <div className="max-w-5xl mx-auto space-y-6 p-1">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="w-3.5 h-3.5 text-brand-400" />
          <span className="text-xs text-slate-500 font-medium uppercase tracking-widest">Portfolio</span>
        </div>
        <h1 className="font-display text-2xl font-bold text-white">Showcase Your Work</h1>
        <p className="text-sm text-slate-400 mt-1">Upload and verify your creative work. Each piece gets a unique verification ID.</p>
      </motion.div>

      <form onSubmit={submitUpload}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Drop zone */}
          <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
            <div
              onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}
              className={`relative min-h-[360px] rounded-2xl border-2 border-dashed overflow-hidden transition-all duration-200 ${
                dragActive ? 'border-brand-500 bg-brand-500/5 scale-[1.01]' : 'border-surface-500 bg-surface-700 hover:border-surface-400'
              }`}
            >
              {previewUrl ? (
                <>
                  {isVideo
                    ? <video src={previewUrl} controls className="w-full h-full min-h-[360px] object-cover" />
                    : <img src={previewUrl} alt="Preview" className="w-full h-full min-h-[360px] object-cover" />
                  }
                  {/* Change file overlay */}
                  <label className="absolute bottom-3 right-3 cursor-pointer px-3 py-2 rounded-xl bg-surface-900/80 text-xs font-semibold text-white border border-surface-600 hover:bg-surface-900 transition-fast backdrop-blur-sm">
                    Change file
                    <input type="file" accept="image/jpeg,image/png,image/webp,video/mp4" className="hidden"
                      onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />
                  </label>
                </>
              ) : (
                <label className="flex flex-col items-center justify-center min-h-[360px] p-8 text-center cursor-pointer">
                  <input type="file" accept="image/jpeg,image/png,image/webp,video/mp4" className="hidden"
                    onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />
                  <motion.div animate={{ y: dragActive ? -8 : 0 }} className="p-5 rounded-2xl bg-surface-600 border border-surface-500 mb-5">
                    <Upload className="w-10 h-10 text-brand-400" />
                  </motion.div>
                  <h3 className="font-semibold text-white text-lg mb-1">Drag & drop your work here</h3>
                  <p className="text-sm text-slate-400 mb-5">JPEG, PNG, WEBP or MP4 up to 500MB</p>
                  <span className="btn-primary text-sm py-2 px-6 pointer-events-none">Browse files</span>
                </label>
              )}
            </div>
          </motion.div>

          {/* Form */}
          <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}
            className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1.5">Title *</label>
              <input name="title" value={form.title} onChange={handleChange} required placeholder="e.g. Monsoon in Mumbai"
                className="input text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1.5">Category *</label>
              <select name="category" value={form.category} onChange={handleChange} className="input text-sm">
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1.5">Description</label>
              <textarea name="description" value={form.description} onChange={handleChange} rows={4}
                placeholder="Tell the story behind this work..."
                className="input text-sm resize-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1.5">Tags</label>
              <input name="tags" value={form.tags} onChange={handleChange} placeholder="portrait, cinematic, india..."
                className="input text-sm" />
            </div>

            {/* Error */}
            <AnimatePresence>
              {error && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-sm text-red-400">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Success */}
            <AnimatePresence>
              {uploadState === 'complete' && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                  className="flex items-start gap-3 bg-teal-500/10 border border-teal-500/20 rounded-xl px-4 py-3">
                  <CheckCircle className="w-4 h-4 text-teal-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-teal-400">Uploaded & Verified!</p>
                    <p className="text-xs text-slate-400 mt-0.5">ID: <span className="font-mono text-teal-400">{uploadedItem?.verification_id || 'TV-VERIFIED'}</span></p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Actions */}
            <div className="flex gap-3 pt-1">
              <button type="submit"
                disabled={!selectedFile || uploadState === 'uploading' || uploadState === 'complete'}
                className="flex-1 btn-primary justify-center py-3 text-sm disabled:opacity-50 disabled:cursor-not-allowed">
                {uploadState === 'uploading' ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</>
                ) : uploadState === 'complete' ? (
                  <><CheckCircle className="w-4 h-4" /> Uploaded!</>
                ) : (
                  <><ShieldCheck className="w-4 h-4" /> Upload & Verify</>
                )}
              </button>
              {(selectedFile || uploadedItem) && (
                <button type="button" onClick={reset}
                  className="btn-secondary text-sm py-3 px-4">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </motion.div>
        </div>
      </form>

      {/* Info cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[
          { icon: AlertCircle, title: 'Originality Policy', color: 'text-blue-400 bg-blue-500/10', desc: 'Only upload work you created or have rights to showcase. Plagiarism results in account suspension.' },
          { icon: ImageIcon, title: 'Quality Standards', color: 'text-gold-400 bg-gold-500/10', desc: 'Use clear, high-resolution images or crisp MP4 videos. Quality work attracts premium opportunities.' },
        ].map(({ icon: Icon, title, color, desc }) => (
          <div key={title} className="card flex items-start gap-4 p-5">
            <div className={`p-2.5 rounded-xl ${color.split(' ')[1]} flex-shrink-0`}>
              <Icon className={`w-5 h-5 ${color.split(' ')[0]}`} />
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm mb-1">{title}</h4>
              <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
