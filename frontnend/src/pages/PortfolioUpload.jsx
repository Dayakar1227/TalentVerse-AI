import React, { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Image as ImageIcon, Loader2, ShieldCheck, Upload } from 'lucide-react';
import { resolveAssetUrl, uploadPortfolioItem } from '../lib/api.js';

const categories = ['Photography', 'Video Edit', 'Direction', 'Story Writing', 'Design', 'Music', 'Theatre'];
const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'video/mp4'];

export default function PortfolioUpload() {
  const [dragActive, setDragActive] = useState(false);
  const [uploadState, setUploadState] = useState('idle');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadedItem, setUploadedItem] = useState(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: '',
    category: categories[0],
    description: '',
    tags: '',
  });

  const previewUrl = useMemo(() => {
    if (selectedFile) return URL.createObjectURL(selectedFile);
    if (uploadedItem?.image_url) return resolveAssetUrl(uploadedItem.image_url);
    return '';
  }, [selectedFile, uploadedItem]);

  const handleDrag = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setDragActive(event.type === 'dragenter' || event.type === 'dragover');
  };

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setDragActive(false);
    if (event.dataTransfer.files?.[0]) handleFile(event.dataTransfer.files[0]);
  };

  const handleFile = (file) => {
    setError('');
    setUploadedItem(null);

    if (!allowedTypes.includes(file.type)) {
      setError('Please upload a JPEG, PNG, WEBP, or MP4 file.');
      return;
    }

    if (file.size > 500 * 1024 * 1024) {
      setError('File exceeds 500 MB limit.');
      return;
    }

    setSelectedFile(file);
    setForm((current) => ({
      ...current,
      title: current.title || file.name.replace(/\.[^/.]+$/, ''),
      category: file.type === 'video/mp4' ? 'Video Edit' : current.category,
    }));
    setUploadState('ready');
  };

  const submitUpload = async (event) => {
    event.preventDefault();
    if (!selectedFile) {
      setError('Choose a file before uploading.');
      return;
    }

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

  const reset = () => {
    setSelectedFile(null);
    setUploadedItem(null);
    setError('');
    setUploadState('idle');
    setForm({ title: '', category: categories[0], description: '', tags: '' });
  };

  const isVideo = selectedFile?.type === 'video/mp4' || uploadedItem?.image_url?.includes('.mp4');

  return (
    <div className="mx-auto max-w-5xl space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="text-center">
        <h1 className="mb-2 font-display text-3xl font-bold text-slate-900 dark:text-white">Showcase Your Masterpiece</h1>
        <p className="mx-auto max-w-lg text-slate-500 dark:text-slate-400">Upload your work and let TalentVerse verify it for your portfolio and public profile.</p>
      </div>

      <form onSubmit={submitUpload} className="grid gap-6 rounded-[40px] border border-slate-100 bg-white p-6 soft-shadow dark:border-slate-800 dark:bg-slate-900 md:grid-cols-[1.1fr_0.9fr] md:p-8">
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`relative min-h-[360px] overflow-hidden rounded-[32px] border-2 border-dashed transition-all duration-300 ${
            dragActive ? 'scale-[1.01] border-violet-600 bg-violet-50 dark:bg-violet-950/30' : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800'
          }`}
        >
          {previewUrl ? (
            <div className="h-full">
              {isVideo ? (
                <video src={previewUrl} controls className="h-full min-h-[360px] w-full object-cover" />
              ) : (
                <img src={previewUrl} alt={form.title || 'Portfolio preview'} className="h-full min-h-[360px] w-full object-cover" />
              )}
              <label className="absolute bottom-4 right-4 cursor-pointer rounded-2xl bg-white px-4 py-3 text-sm font-bold text-slate-700 soft-shadow hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800">
                Change file
                <input type="file" accept="image/jpeg,image/png,image/webp,video/mp4" className="hidden" onChange={(event) => event.target.files?.[0] && handleFile(event.target.files[0])} />
              </label>
            </div>
          ) : (
            <div className="flex min-h-[360px] flex-col items-center justify-center p-10 text-center">
              <input type="file" accept="image/jpeg,image/png,image/webp,video/mp4" className="absolute inset-0 h-full w-full cursor-pointer opacity-0" onChange={(event) => event.target.files?.[0] && handleFile(event.target.files[0])} />
              <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-white text-violet-600 soft-shadow dark:bg-slate-900">
                <Upload className="h-10 w-10" />
              </div>
              <h3 className="mb-2 text-xl font-bold text-slate-900 dark:text-white">Drag and drop creative assets</h3>
              <p className="mb-6 text-sm text-slate-400">Supports JPEG, PNG, WEBP, and MP4 up to 500MB</p>
              <span className="rounded-2xl bg-violet-600 px-8 py-3 font-bold text-white soft-shadow">Choose from computer</span>
            </div>
          )}
        </div>

        <div className="space-y-5">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Work Details</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">These details appear in your public portfolio.</p>
          </div>

          <label className="block space-y-2">
            <span className="text-xs font-bold uppercase text-slate-400">Title</span>
            <input name="title" value={form.title} onChange={handleChange} required className="w-full rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
          </label>

          <label className="block space-y-2">
            <span className="text-xs font-bold uppercase text-slate-400">Category</span>
            <select name="category" value={form.category} onChange={handleChange} className="w-full rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white">
              {categories.map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>

          <label className="block space-y-2">
            <span className="text-xs font-bold uppercase text-slate-400">Description</span>
            <textarea name="description" value={form.description} onChange={handleChange} rows={4} className="w-full resize-none rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
          </label>

          <label className="block space-y-2">
            <span className="text-xs font-bold uppercase text-slate-400">Tags</span>
            <input name="tags" value={form.tags} onChange={handleChange} placeholder="cinema, portrait, editing" className="w-full rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
          </label>

          {error && <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 dark:bg-red-950/40 dark:text-red-300">{error}</div>}

          {uploadState === 'complete' && (
            <div className="rounded-2xl bg-teal-50 px-4 py-3 text-sm font-semibold text-teal-700 dark:bg-teal-950/40 dark:text-teal-300">
              <CheckCircle2 className="mr-2 inline h-4 w-4" />
              Uploaded and verified. ID: {uploadedItem?.verification_id || 'TV-VERIFIED'}
            </div>
          )}

          <div className="flex gap-3">
            <button type="submit" disabled={!selectedFile || uploadState === 'uploading'} className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-violet-600 px-6 py-3 font-bold text-white soft-shadow hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60">
              {uploadState === 'uploading' ? <Loader2 className="h-5 w-5 animate-spin" /> : <ShieldCheck className="h-5 w-5" />}
              {uploadState === 'uploading' ? 'Uploading...' : uploadState === 'complete' ? 'Upload Complete' : 'Upload Work'}
            </button>
            {(selectedFile || uploadedItem) && (
              <button type="button" onClick={reset} className="rounded-2xl bg-slate-100 px-5 py-3 font-bold text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">
                Reset
              </button>
            )}
          </div>
        </div>
      </form>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="flex items-start gap-4 rounded-3xl border border-slate-100 bg-white p-6 soft-shadow dark:border-slate-800 dark:bg-slate-900">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600"><AlertCircle className="h-5 w-5" /></div>
          <div>
            <h4 className="mb-1 font-bold text-slate-900 dark:text-white">Originality Policy</h4>
            <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">Only upload work you created or have permission to showcase.</p>
          </div>
        </div>
        <div className="flex items-start gap-4 rounded-3xl border border-slate-100 bg-white p-6 soft-shadow dark:border-slate-800 dark:bg-slate-900">
          <div className="rounded-xl bg-amber-50 p-3 text-amber-600"><ImageIcon className="h-5 w-5" /></div>
          <div>
            <h4 className="mb-1 font-bold text-slate-900 dark:text-white">Quality Standards</h4>
            <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">Use clear images or MP4 videos so recruiters can judge your work properly.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
