import React from 'react';
import { motion } from 'framer-motion';
import {
  Lock,
  Download,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  FileJson,
  KeyRound,
} from 'lucide-react';

export default function EncryptView({
  session,
  loading,
  onEncrypt,
  onNavigate,
}) {
  const kdfReady = session?.kdf?.status === 'DERIVED';
  const enc = session?.encryption;

  if (!session) {
    return (
      <div className="apple-card p-12 text-center">
        <Lock className="mx-auto h-10 w-10 text-[#0066cc]" />
        <h2 className="mt-4 font-display text-2xl font-bold text-[#1d1d1f]">
          No Active Image Session
        </h2>
        <p className="mt-2 text-sm text-[#6e6e73]">
          Upload an image first to begin authenticated AES-256-GCM encryption.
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
            Step 04 • Authenticated Encryption (DEM)
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#1d1d1f] sm:text-4xl">
            AES-256-GCM. <span className="text-[#6e6e73]">Confidentiality &amp; integrity.</span>
          </h1>
        </div>

        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => onEncrypt(!kdfReady)}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-full bg-[#0071e3] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-500/20 transition hover:bg-[#0077ed] disabled:opacity-50"
        >
          <Lock className="h-4 w-4" />
          {loading
            ? 'Encrypting Image...'
            : kdfReady
            ? 'Encrypt with AES-256-GCM'
            : 'Run KEM + KDF & Encrypt'}
        </motion.button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="apple-card lg:col-span-2 p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-[#1d1d1f]">
              Original Plaintext Image
            </h3>
            <p className="font-mono text-[11px] text-[#6e6e73] mt-0.5">
              {session.filename} ({session.width}×{session.height})
            </p>
            <div className="mt-4 flex items-center justify-center rounded-2xl bg-[#f5f5f7] p-3">
              <img
                src={session.original_image_url}
                alt="Original"
                className="max-h-72 w-auto rounded-xl object-contain shadow-md"
              />
            </div>
          </div>
          <div className="mt-4 rounded-2xl bg-[#f5f5f7] p-3.5 font-mono text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-[#6e6e73]">Mode</span>
              <span className="font-semibold text-[#1d1d1f]">{session.mode}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6e6e73]">Raw RGB Bytes</span>
              <span className="font-semibold text-[#0066cc]">
                {(session.width * session.height * 3).toLocaleString()} B
              </span>
            </div>
          </div>
        </div>

        <div className="apple-card lg:col-span-3 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-5 w-5 text-[#0066cc]" />
              <h3 className="font-display text-lg font-bold text-[#1d1d1f]">
                AES-256-GCM Parameters
              </h3>
            </div>
            <span className="rounded-full bg-[#f5f5f7] px-3 py-1 font-mono text-[11px] font-semibold text-[#1d1d1f]">
              AEAD Cipher
            </span>
          </div>

          <div>
            <div className="flex justify-between font-mono text-xs mb-2">
              <span className="text-[#6e6e73]">Encryption Pipeline Progress</span>
              <span className={enc ? 'font-semibold text-emerald-700' : 'text-[#0066cc]'}>
                {loading ? 'Encrypting & Generating GCM Tag...' : enc ? '100% Complete' : 'Ready'}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#f5f5f7]">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: loading ? '75%' : enc ? '100%' : '0%' }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="shimmer-bar h-full rounded-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 font-mono text-xs">
            <div className="rounded-2xl bg-[#f5f5f7] p-4">
              <span className="text-[#6e6e73] block">Algorithm</span>
              <span className="mt-1 block font-bold text-[#1d1d1f]">AES-256-GCM</span>
            </div>
            <div className="rounded-2xl bg-[#f5f5f7] p-4">
              <span className="text-[#6e6e73] block">256-Bit Encryption Key</span>
              <span className="mt-1 block font-semibold text-emerald-700 truncate">
                {enc?.aes_key_masked || session.kdf?.aes_key_masked || '•••• •••• [Derived on encrypt]'}
              </span>
            </div>
            <div className="rounded-2xl bg-[#f5f5f7] p-4">
              <span className="text-[#6e6e73] block">96-Bit Nonce (IV)</span>
              <span className="mt-1 block break-all font-semibold text-[#0066cc]">
                {enc ? enc.nonce_hex : 'Generated via os.urandom(12)'}
              </span>
            </div>
            <div className="rounded-2xl bg-[#f5f5f7] p-4">
              <span className="text-[#6e6e73] block">128-Bit Authentication Tag</span>
              <span className="mt-1 block break-all font-semibold text-purple-700">
                {enc ? enc.auth_tag_hex : 'Computed during AES-GCM seal'}
              </span>
            </div>
            <div className="rounded-2xl bg-[#f5f5f7] p-4">
              <span className="text-[#6e6e73] block">Additional Authenticated Data</span>
              <span className="mt-1 block font-semibold text-[#1d1d1f]">
                {enc ? enc.aad_text : `RGB:${session.width}x${session.height}`}
              </span>
            </div>
            <div className="rounded-2xl bg-[#f5f5f7] p-4">
              <span className="text-[#6e6e73] block">Encrypted JSON Package</span>
              <span className="mt-1 block font-semibold text-[#1d1d1f]">
                {enc ? `encrypted_image.json (${enc.package_size_human})` : 'Not generated yet'}
              </span>
            </div>
          </div>

          {enc && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4 pt-2"
            >
              <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3.5">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                <div>
                  <p className="font-display text-sm font-bold text-emerald-950">
                    {enc.status_message}
                  </p>
                  <p className="font-mono text-[11px] text-emerald-700">
                    Encrypted {enc.ciphertext_bytes.toLocaleString()} bytes in {enc.encrypt_ms} ms
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <motion.a
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  href={enc.download_url}
                  download="encrypted_image.json"
                  className="inline-flex items-center gap-2 rounded-full bg-[#1d1d1f] px-5 py-2.5 text-xs font-semibold text-white hover:bg-black"
                >
                  <Download className="h-4 w-4" />
                  Download Encrypted Package
                </motion.a>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onNavigate('decrypt')}
                  className="inline-flex items-center gap-2 rounded-full bg-[#0071e3] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0077ed]"
                >
                  <KeyRound className="h-4 w-4" />
                  Decrypt Image
                  <ArrowRight className="h-3.5 w-3.5" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onNavigate('mismatch')}
                  className="inline-flex items-center gap-2 rounded-full bg-[#f5f5f7] px-5 py-2.5 text-xs font-semibold text-[#1d1d1f] hover:bg-[#e8e8ed]"
                >
                  <FileJson className="h-4 w-4 text-rose-600" />
                  Run Mismatch Simulation
                </motion.button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
