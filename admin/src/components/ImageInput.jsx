import React, { useRef, useState } from 'react';
import { Upload, Loader2 } from 'lucide-react';
import { uploadImage, ApiError } from '../utils/api';

// Lets the user either paste an image URL or upload a whole image file
// (which is sent to the backend and turned into a URL); either way the
// resulting URL is shown as a live preview below the input.
export default function ImageInput({ value, onChange, className = '' }) {
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError('');
    setUploading(true);
    try {
      const { url } = await uploadImage(file);
      onChange(url);
    } catch (err) {
      setUploadError(err instanceof ApiError ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex gap-2">
        <input
          placeholder="Paste image URL"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 min-w-0 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-[#1f4d3c] hover:border-[#1f4d3c] text-sm font-semibold whitespace-nowrap disabled:opacity-50 cursor-pointer"
        >
          {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
          {uploading ? 'Uploading...' : 'Upload'}
        </button>
        <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
      </div>
      {uploadError && <p className="text-red-500 text-xs">{uploadError}</p>}
      {value && (
        <img
          src={value}
          alt="Preview"
          className="h-24 w-24 object-cover rounded-xl border border-slate-200"
          onError={(e) => { e.currentTarget.style.display = 'none'; }}
          onLoad={(e) => { e.currentTarget.style.display = ''; }}
        />
      )}
    </div>
  );
}
