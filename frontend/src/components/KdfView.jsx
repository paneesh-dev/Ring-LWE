import React from 'react';
import { motion } from 'framer-motion';
import {
  Cpu,
  KeyRound,
  Shield,
  ArrowRight,
  Lock,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

export default function KdfView({
  session,
  loading,
  onDeriveKdf,
  onNavigate,
}) {
  const kemReady = session?.kem?.status === 'ESTABLISHED';
  const kdf = session?.kdf;

  if (!session) {
    return (
      <div className="apple-card p-12 text-center">
        <Cpu className="mx-auto h-10 w-10 text-[#0066cc]" />
        <h2 className="mt-4 font-display text-2xl font-bold text-[#1d1d1f]">
          No Active Session
        </h2>
        <p className="mt-2 text-sm text-[#6e6e73]">
          Upload an image and establish a Ring-LWE shared secret first.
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

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#6e6e73]">
            Step 03 • Key Derivation
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#1d1d1f] sm:text-4xl">
            HKDF-SHA256. <span className="text-[#6e6e73]">256-bit key expansion.</span>
          </h1>
        </div>

        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={onDeriveKdf}
          disabled={loading || !kemReady}
          className="inline-flex items-center gap-2 rounded-full bg-[#0071e3] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-500/20 transition hover:bg-[#0077ed] disabled:opacity-40"
        >
          <Sparkles className="h-4 w-4" />
          {loading ? 'Deriving 256-bit Key...' : 'Derive AES-256 Key'}
        </motion.button>
      </div>

      {!kemReady && (
        <div className="apple-card border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 flex items-center justify-between gap-4">
          <span>Establish the Ring-LWE shared secret in the KEM stage before running HKDF.</span>
          <button
            onClick={() => onNavigate('kem')}
            className="shrink-0 rounded-full bg-amber-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-amber-500"
          >
            Open Ring-LWE KEM
          </button>
        </div>
      )}

      <div className="apple-card p-6 sm:p-7 space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-center">
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#f5f5f7] p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0066cc]">
                <KeyRound className="h-4 w-4" />
                Input Keying Material (IKM)
              </div>
              <p className="mt-2 font-mono text-xs font-semibold text-[#1d1d1f]">
                {session.kem?.shared_secret_masked || '•••• •••• •••• •••• [256-bit masked]'}
              </p>
              <p className="mt-1 font-mono text-[11px] text-[#6e6e73]">
                Fingerprint: {session.kem?.shared_secret_fingerprint || 'Pending KEM'}
              </p>
            </div>

            <div className="rounded-2xl bg-[#f5f5f7] p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#1d1d1f]">
                  Random Salt (128-bit)
                </span>
                <span className="font-mono text-[10px] text-[#6e6e73]">os.urandom(16)</span>
              </div>
              <p className="mt-2 break-all font-mono text-xs text-[#1d1d1f]">
                {kdf ? kdf.salt_hex : 'Generated dynamically on derivation'}
              </p>
              {kdf && (
                <p className="mt-1 font-mono text-[11px] text-[#6e6e73] truncate">
                  Base64: {kdf.salt_b64}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl bg-[#161617] p-6 text-center text-white shadow-lg">
            <motion.div
              animate={loading ? { rotate: 360 } : { scale: [1, 1.05, 1] }}
              transition={{ repeat: Infinity, duration: loading ? 1.2 : 3.2, ease: 'easeInOut' }}
              className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0071e3] to-purple-600 text-white shadow-lg"
            >
              <Cpu className="h-8 w-8" />
            </motion.div>
            <h3 className="mt-4 font-display text-lg font-bold text-white">HKDF-SHA256</h3>
            <p className="mt-1 font-mono text-[11px] text-slate-400">
              Extract + Expand • 32 Bytes (256-bit)
            </p>
            <div className="mt-4 w-full">
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={{ width: '0%' }}
                  animate={{ width: loading ? '78%' : kdf ? '100%' : '0%' }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  className="shimmer-bar h-full rounded-full"
                />
              </div>
              <p className="mt-2 font-mono text-[11px] text-slate-300">
                {loading
                  ? 'Executing HMAC-SHA256 extraction & expansion...'
                  : kdf
                  ? `Derived in ${kdf.derive_ms} ms`
                  : 'Ready to derive'}
              </p>
            </div>
            <div className="mt-3 rounded-lg bg-white/10 px-3 py-1.5 font-mono text-[10px] text-slate-300">
              info: "RingLWE-Image-Encryption-Demo-v1"
            </div>
          </div>

          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-bold text-emerald-800">
                <Shield className="h-4 w-4" />
                Derived AES-256 Key
              </span>
              <span className="rounded-full bg-emerald-200/70 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-900">
                MASKED
              </span>
            </div>

            <div className="rounded-xl bg-white p-3.5 font-mono text-xs font-semibold text-emerald-800 shadow-sm">
              {kdf ? kdf.aes_key_masked : '•••• •••• •••• •••• •••• •••• •••• ••••'}
            </div>

            <div className="space-y-1 font-mono text-[11px] text-emerald-900/80">
              <p>
                Key Length: <span className="font-semibold text-[#1d1d1f]">256 bits (32 bytes)</span>
              </p>
              <p>
                Key Fingerprint:{' '}
                <span className="font-semibold text-[#0066cc]">
                  {kdf ? kdf.aes_key_fingerprint : 'Not yet derived'}
                </span>
              </p>
              <p className="text-[10px] text-[#6e6e73] pt-1">
                Security Policy: Raw AES key bytes stay exclusively on the Python backend and are never exposed in plaintext.
              </p>
            </div>
          </div>
        </div>

        {kdf && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4"
          >
            <div className="flex items-center gap-2.5 text-sm font-semibold text-emerald-900">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
              <span>256-bit AES-GCM session key derived via HKDF-SHA256.</span>
            </div>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onNavigate('encrypt')}
              className="inline-flex items-center gap-2 rounded-full bg-[#1d1d1f] px-5 py-2 text-xs font-semibold text-white hover:bg-black"
            >
              <Lock className="h-3.5 w-3.5" />
              Proceed to AES-256-GCM
              <ArrowRight className="h-3.5 w-3.5" />
            </motion.button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
