import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  GitCompare,
  CheckCircle2,
  RefreshCw,
  Image as ImageIcon,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';

export default function CompareView({
  session,
  comparison,
  loading,
  onFetchComparison,
  onNavigate,
}) {
  useEffect(() => {
    if (session?.session_id) {
      onFetchComparison(session.session_id);
    }
  }, [session?.session_id, session?.decryption?.decrypted_sha256, session?.mismatch?.noise_image_url]);

  if (!session) {
    return (
      <div className="apple-card p-12 text-center">
        <GitCompare className="mx-auto h-10 w-10 text-[#0066cc]" />
        <h2 className="mt-4 font-display text-2xl font-bold text-[#1d1d1f]">
          No Active Image Session
        </h2>
        <p className="mt-2 text-sm text-[#6e6e73]">
          Upload, encrypt, decrypt, and simulate mismatch to compare all three images side by side.
        </p>
        <button
          onClick={() => onNavigate('upload')}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#0071e3] px-6 py-2.5 text-sm font-semibold text-white"
        >
          Go to Image Upload
        </button>
      </div>
    );
  }

  const cards = comparison?.cards;
  const ver = comparison?.verification;

  const cardOrder = [
    { key: 'original', badge: 'Reference Plaintext' },
    { key: 'decrypted', badge: 'AEAD Recovered' },
    { key: 'noise', badge: 'Visual Noise Illustration' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#6e6e73]">
            Step 07 • Forensic Verification
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#1d1d1f] sm:text-4xl">
            Image Comparison. <span className="text-[#6e6e73]">Bit-for-bit proof.</span>
          </h1>
        </div>

        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => onFetchComparison(session.session_id)}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-5 py-2.5 text-xs font-semibold text-[#0066cc] shadow-sm hover:bg-[#f5f5f7] disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Recompute SHA-256 &amp; Pixel Check
        </motion.button>
      </div>

      {ver && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`apple-card p-6 ${
            ver.pixel_identical
              ? 'border border-emerald-300 bg-emerald-50/70'
              : ''
          }`}
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              {ver.pixel_identical ? (
                <CheckCircle2 className="h-7 w-7 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="h-7 w-7 text-amber-500 shrink-0" />
              )}
              <div>
                <h2 className="font-display text-lg font-bold text-[#1d1d1f]">
                  {ver.pixel_identical
                    ? 'SUCCESS: Original and Decrypted images are pixel-identical!'
                    : ver.status === 'PENDING'
                    ? 'Awaiting Decryption to Complete Pixel-Level Verification'
                    : 'Mismatch Detected Between Original and Decrypted Images'}
                </h2>
                <p className="font-mono text-xs text-[#6e6e73] mt-0.5">
                  Dimensions Match: {ver.dimensions_match ? 'YES' : 'NO'} • SHA-256 Match:{' '}
                  {ver.sha256_match ? 'YES' : 'NO'} • Pixel Differences:{' '}
                  {ver.pixel_diff_count !== null
                    ? `${ver.pixel_diff_count} / ${ver.total_pixels?.toLocaleString()}`
                    : 'Pending'}
                </p>
              </div>
            </div>
            {ver.pixel_identical && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1.5 font-mono text-xs font-bold text-white shadow-sm">
                <ShieldCheck className="h-4 w-4" />
                100% IDENTICAL
              </span>
            )}
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {cardOrder.map(({ key, badge }, idx) => {
          const card = cards?.[key];
          return (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.07 }}
              whileHover={{ y: -4 }}
              className="apple-card p-6 flex flex-col"
            >
              <div className="flex items-center justify-between gap-2 pb-3">
                <h3 className="font-display text-base font-bold text-[#1d1d1f]">
                  {card?.title || key}
                </h3>
                <span className="rounded-full bg-[#f5f5f7] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#6e6e73]">
                  {badge}
                </span>
              </div>

              {card?.available ? (
                <>
                  <div className="flex h-60 items-center justify-center overflow-hidden rounded-2xl bg-[#f5f5f7] p-2.5">
                    <img
                      src={card.image_url}
                      alt={card.title}
                      className="max-h-full w-auto rounded-xl object-contain shadow-sm"
                    />
                  </div>
                  <div className="mt-4 space-y-2 rounded-2xl bg-[#f5f5f7] p-4 font-mono text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#6e6e73]">Dimensions</span>
                      <span className="font-semibold text-[#0066cc]">{card.dimensions}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6e6e73]">PNG File Size</span>
                      <span className="font-semibold text-[#1d1d1f]">{card.file_size_human}</span>
                    </div>
                    <div className="border-t border-black/5 pt-2">
                      <span className="text-[#6e6e73] block mb-1">RGB SHA-256 Digest</span>
                      <span
                        className={`break-all text-[11px] font-medium ${
                          key === 'noise'
                            ? 'text-purple-700'
                            : card.sha256_matches_original === false
                            ? 'text-rose-600'
                            : 'text-emerald-700'
                        }`}
                      >
                        {card.sha256}
                      </span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-black/15 bg-[#f5f5f7] p-8 text-center min-h-[300px]">
                  <ImageIcon className="h-8 w-8 text-[#86868b]" />
                  <p className="mt-3 text-xs text-[#6e6e73]">
                    {key === 'decrypted'
                      ? 'Run Image Decryption to generate decrypted_image.png.'
                      : 'Run One-Bit Mismatch Simulation to generate static_noise_demo.png.'}
                  </p>
                  <button
                    onClick={() => onNavigate(key === 'decrypted' ? 'decrypt' : 'mismatch')}
                    className="mt-4 rounded-full bg-[#0071e3] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#0077ed]"
                  >
                    {key === 'decrypted' ? 'Open Decryption' : 'Run Mismatch Simulation'}
                  </button>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
