import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  UploadCloud,
  Image as ImageIcon,
  Trash2,
  RefreshCw,
  Lock,
  Sparkles,
  CheckCircle2,
  FileCheck2,
  ArrowRight,
} from 'lucide-react';

export default function UploadView({
  session,
  hasSample,
  loading,
  onUploadFile,
  onUploadSample,
  onRemoveImage,
  onQuickEncrypt,
  onNavigate,
}) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFiles = (files) => {
    if (!files || files.length === 0) return;
    onUploadFile(files[0]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#6e6e73]">
            Step 01 • Input Workspace
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#1d1d1f] sm:text-4xl">
            Image Upload. <span className="text-[#6e6e73]">Prepare your payload.</span>
          </h1>
        </div>
        {hasSample && !session && (
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onUploadSample}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-semibold text-[#0066cc] shadow-sm transition hover:bg-[#f5f5f7] disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Load Lab Sample Image
          </motion.button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".png,.jpg,.jpeg,image/png,image/jpeg"
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />

      {!session ? (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ scale: 1.005 }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={`apple-card flex flex-col items-center justify-center border-2 border-dashed p-14 text-center transition-all ${
            dragOver
              ? 'border-[#0071e3] bg-blue-50/50 scale-[1.01]'
              : 'border-black/10 hover:border-[#0071e3]/50'
          }`}
        >
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ repeat: Infinity, duration: 2.8, ease: 'easeInOut' }}
            className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f5f5f7] text-[#0071e3] shadow-sm"
          >
            <UploadCloud className="h-8 w-8" />
          </motion.div>
          <h2 className="mt-6 font-display text-2xl font-bold text-[#1d1d1f]">
            Drop your image here.
          </h2>
          <p className="mt-2 max-w-md text-sm text-[#6e6e73]">
            Supports PNG, JPG, and JPEG formats. Images are normalized cleanly to RGB bytes on the Python backend.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => inputRef.current?.click()}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-full bg-[#0071e3] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-500/20 transition hover:bg-[#0077ed] disabled:opacity-50"
            >
              <ImageIcon className="h-4 w-4" />
              {loading ? 'Uploading...' : 'Browse Image'}
            </motion.button>
            {hasSample && (
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={onUploadSample}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-[#f5f5f7] px-5 py-3 text-sm font-semibold text-[#1d1d1f] transition hover:bg-[#e8e8ed] disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4 text-[#0066cc]" />
                Use Project Sample
              </motion.button>
            )}
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 gap-6 lg:grid-cols-5"
        >
          <div className="apple-card lg:col-span-3 p-6">
            <div className="flex items-center justify-between pb-4">
              <div className="flex items-center gap-2">
                <FileCheck2 className="h-4 w-4 text-emerald-600" />
                <span className="font-display text-base font-bold text-[#1d1d1f]">
                  Original Image Preview
                </span>
              </div>
              <span className="rounded-full bg-emerald-100 px-3 py-0.5 font-mono text-[11px] font-semibold text-emerald-700">
                RGB Normalized
              </span>
            </div>
            <div className="flex min-h-[300px] items-center justify-center overflow-hidden rounded-2xl bg-[#f5f5f7] p-4">
              <motion.img
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
                src={session.original_image_url}
                alt={session.filename}
                className="max-h-[420px] w-auto rounded-xl object-contain shadow-lg"
              />
            </div>
          </div>

          <div className="apple-card lg:col-span-2 flex flex-col justify-between p-6">
            <div className="space-y-4">
              <h3 className="font-display text-lg font-bold text-[#1d1d1f]">
                File Specifications
              </h3>

              <div className="space-y-2.5 rounded-2xl bg-[#f5f5f7] p-4 font-mono text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-[#6e6e73]">File Name</span>
                  <span className="truncate font-semibold text-[#1d1d1f]">{session.filename}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#6e6e73]">Dimensions</span>
                  <span className="font-semibold text-[#0066cc]">
                    {session.width} × {session.height} px
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#6e6e73]">Upload Size</span>
                  <span className="text-[#1d1d1f]">{session.uploaded_size_human}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#6e6e73]">PNG Buffer</span>
                  <span className="text-[#1d1d1f]">{session.png_size_human}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#6e6e73]">Total Pixels</span>
                  <span className="text-[#1d1d1f]">
                    {session.pixel_count?.toLocaleString()}
                  </span>
                </div>
                <div className="border-t border-black/5 pt-2">
                  <span className="text-[#6e6e73] block mb-1">RGB Pixel SHA-256</span>
                  <span className="break-all text-[11px] font-medium text-emerald-700">
                    {session.pixel_sha256}
                  </span>
                </div>
              </div>

              {session.encryption?.status === 'ENCRYPTED' && (
                <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-semibold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{session.encryption.status_message}</span>
                </div>
              )}
            </div>

            <div className="mt-6 space-y-2.5">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onQuickEncrypt}
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0071e3] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-blue-500/20 transition hover:bg-[#0077ed] disabled:opacity-50"
              >
                <Lock className="h-4 w-4" />
                {loading ? 'Processing Cryptographic Pipeline...' : 'Encrypt Image'}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onNavigate('kem')}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#f5f5f7] px-5 py-2.5 text-xs font-semibold text-[#0066cc] transition hover:bg-[#e8e8ed]"
              >
                Step-by-Step: Open Ring-LWE KEM
                <ArrowRight className="h-3.5 w-3.5" />
              </motion.button>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  onClick={() => inputRef.current?.click()}
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-black/10 bg-white px-3 py-2 text-xs font-semibold text-[#1d1d1f] transition hover:bg-[#f5f5f7] disabled:opacity-50"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Replace
                </button>
                <button
                  onClick={onRemoveImage}
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
