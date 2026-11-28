import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Unlock,
  Upload,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  FileJson,
  KeyRound,
} from 'lucide-react';

export default function DecryptView({
  session,
  loading,
  onDecryptActive,
  onDecryptPackageUpload,
  onNavigate,
}) {
  const fileRef = useRef(null);
  const dec = session?.decryption;
  const hasEncrypted = session?.encryption?.status === 'ENCRYPTED';

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#6e6e73]">
            Step 05 • Receiver Decryption
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#1d1d1f] sm:text-4xl">
            Image Decryption. <span className="text-[#6e6e73]">Verified recovery.</span>
          </h1>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.[0]) {
                onDecryptPackageUpload(e.target.files[0]);
                e.target.value = '';
              }
            }}
          />
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => fileRef.current?.click()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-5 py-2.5 text-xs font-semibold text-[#1d1d1f] shadow-sm transition hover:bg-[#f5f5f7] disabled:opacity-50"
          >
            <Upload className="h-4 w-4 text-[#0066cc]" />
            Load Encrypted JSON
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onDecryptActive}
            disabled={loading || !hasEncrypted}
            className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-500 disabled:opacity-40"
          >
            <Unlock className="h-4 w-4" />
            {loading ? 'Decrypting & Verifying...' : 'Decrypt Active Package'}
          </motion.button>
        </div>
      </div>

      {!hasEncrypted && !dec && (
        <div className="apple-card p-10 text-center">
          <FileJson className="mx-auto h-10 w-10 text-[#0066cc]" />
          <h2 className="mt-3 font-display text-xl font-bold text-[#1d1d1f]">
            No Encrypted Package Loaded
          </h2>
          <p className="mt-1.5 text-sm text-[#6e6e73]">
            Encrypt an image first or upload an exported <code className="text-[#0066cc] font-semibold">encrypted_image.json</code> package from a stored session.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[
          {
            step: '1. Receiver KEM Decapsulation',
            detail: dec
              ? `Secret recovered (FP: ${dec.receiver_secret_fingerprint})`
              : 'Uses Bob’s Ring-LWE secret key s to recover shared secret',
            done: Boolean(dec),
          },
          {
            step: '2. HKDF-SHA256 Derivation',
            detail: dec
              ? `AES-256 Key FP: ${dec.derived_key_fingerprint}`
              : 'Re-derives 256-bit AES key using package salt',
            done: Boolean(dec),
          },
          {
            step: '3. AES-GCM Tag Verification',
            detail: dec
              ? `Integrity: ${dec.integrity_status} (${dec.decrypt_ms} ms)`
              : 'Verifies 128-bit auth tag and AAD before releasing plaintext',
            done: dec?.integrity_status === 'PASS',
          },
        ].map((item, idx) => (
          <motion.div
            key={item.step}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.06 }}
            className={`apple-card p-5 ${
              item.done ? 'ring-1 ring-emerald-400/50 bg-emerald-50/30' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-sm font-bold text-[#1d1d1f]">
                {item.step}
              </span>
              {item.done ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              ) : (
                <KeyRound className="h-4 w-4 text-[#86868b]" />
              )}
            </div>
            <p className="mt-2 font-mono text-xs text-[#6e6e73]">{item.detail}</p>
          </motion.div>
        ))}
      </div>

      {dec && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="apple-card border border-emerald-200 bg-emerald-50/70 p-5 flex items-center justify-between">
              <div>
                <p className="font-mono text-[11px] uppercase text-[#6e6e73]">
                  Image Recovery Status
                </p>
                <p className="mt-1 font-display text-xl font-bold text-emerald-800">
                  {dec.recovery_status} — {dec.width} × {dec.height} px
                </p>
              </div>
              <CheckCircle2 className="h-7 w-7 text-emerald-600" />
            </div>

            <div className="apple-card border border-blue-200 bg-blue-50/70 p-5 flex items-center justify-between">
              <div>
                <p className="font-mono text-[11px] uppercase text-[#6e6e73]">
                  Integrity Verification Status
                </p>
                <p className="mt-1 font-display text-xl font-bold text-[#0066cc]">
                  AES-GCM Auth Tag: {dec.integrity_status}
                </p>
              </div>
              <ShieldCheck className="h-7 w-7 text-[#0066cc]" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="apple-card p-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display text-base font-bold text-[#1d1d1f]">
                  Original Image
                </h3>
                <span className="font-mono text-[11px] text-[#6e6e73]">
                  {session?.width} × {session?.height}
                </span>
              </div>
              <div className="flex min-h-[260px] items-center justify-center rounded-2xl bg-[#f5f5f7] p-3">
                {dec.original_image_url ? (
                  <img
                    src={dec.original_image_url}
                    alt="Original"
                    className="max-h-80 w-auto rounded-xl object-contain shadow-md"
                  />
                ) : (
                  <span className="text-xs text-[#6e6e73]">Original preview unavailable</span>
                )}
              </div>
            </div>

            <div className="apple-card border border-emerald-200 p-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display text-base font-bold text-emerald-800">
                  Decrypted Image
                </h3>
                <span className="font-mono text-[11px] font-semibold text-emerald-700">
                  {dec.width} × {dec.height} • {dec.decrypted_size_human}
                </span>
              </div>
              <div className="flex min-h-[260px] items-center justify-center rounded-2xl bg-[#f5f5f7] p-3">
                <img
                  src={dec.decrypted_image_url}
                  alt="Decrypted"
                  className="max-h-80 w-auto rounded-xl object-contain shadow-md"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-3">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onNavigate('mismatch')}
              className="inline-flex items-center gap-2 rounded-full bg-[#1d1d1f] px-5 py-2.5 text-xs font-semibold text-white hover:bg-black"
            >
              Simulate One-Bit Key Mismatch
              <ArrowRight className="h-3.5 w-3.5" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onNavigate('compare')}
              className="inline-flex items-center gap-2 rounded-full bg-[#0071e3] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0077ed]"
            >
              Open Visual Comparison
              <ArrowRight className="h-3.5 w-3.5" />
            </motion.button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
