import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldAlert,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Cpu,
  ArrowRight,
  Zap,
} from 'lucide-react';

export default function MismatchView({
  session,
  loading,
  onSimulateMismatch,
  onNavigate,
}) {
  const [byteIndex, setByteIndex] = useState(0);
  const [bitIndex, setBitIndex] = useState(0);

  const hasEncrypted = session?.encryption?.status === 'ENCRYPTED';
  const sim = session?.mismatch;

  if (!session) {
    return (
      <div className="apple-card p-12 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-[#0066cc]" />
        <h2 className="mt-4 font-display text-2xl font-bold text-[#1d1d1f]">
          No Active Encrypted Session
        </h2>
        <p className="mt-2 text-sm text-[#6e6e73]">
          Upload and encrypt an image first to run the One-Bit Key Mismatch Simulation.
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

  const xorHex = `0x${(1 << bitIndex).toString(16).padStart(2, '0')}`;
  const xorBin = (1 << bitIndex).toString(2).padStart(8, '0');

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-purple-600">
            Step 06 • Experimental Security Proof
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#1d1d1f] sm:text-4xl">
            One-Bit Key Mismatch. <span className="text-[#6e6e73]">Zero tolerance.</span>
          </h1>
        </div>

        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => onSimulateMismatch(byteIndex, bitIndex)}
          disabled={loading || !hasEncrypted}
          className="inline-flex items-center gap-2 rounded-full bg-[#1d1d1f] px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-black disabled:opacity-40"
        >
          <Zap className="h-4 w-4 text-rose-400" />
          {loading ? 'Running Simulation...' : 'Simulate One-Bit Key Mismatch'}
        </motion.button>
      </div>

      {!hasEncrypted && (
        <div className="apple-card border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 flex items-center justify-between gap-4">
          <span>Encrypt the active image before testing one-bit shared secret corruption.</span>
          <button
            onClick={() => onNavigate('encrypt')}
            className="shrink-0 rounded-full bg-amber-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-amber-500"
          >
            Go to Encryption
          </button>
        </div>
      )}

      <div className="apple-card p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#1d1d1f]">
              XOR Bit-Flip Injection
            </h2>
            <p className="text-xs text-[#6e6e73] mt-0.5">
              Choose byte (0–31) and bit (0–7) to flip:{' '}
              <code className="font-semibold text-[#0066cc]">wrong_secret[{byteIndex}] ^= {xorHex}</code>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
            <label className="flex items-center gap-2 rounded-full bg-[#f5f5f7] px-3.5 py-1.5">
              <span className="text-[#6e6e73]">Byte:</span>
              <select
                value={byteIndex}
                onChange={(e) => setByteIndex(Number(e.target.value))}
                className="bg-transparent font-semibold text-[#1d1d1f] outline-none"
              >
                {Array.from({ length: 32 }, (_, i) => (
                  <option key={i} value={i}>
                    Byte {i}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center gap-2 rounded-full bg-[#f5f5f7] px-3.5 py-1.5">
              <span className="text-[#6e6e73]">Bit:</span>
              <select
                value={bitIndex}
                onChange={(e) => setBitIndex(Number(e.target.value))}
                className="bg-transparent font-semibold text-[#0066cc] outline-none"
              >
                {Array.from({ length: 8 }, (_, b) => (
                  <option key={b} value={b}>
                    Bit {b} (0x{(1 << b).toString(16).padStart(2, '0')})
                  </option>
                ))}
              </select>
            </label>

            <div className="rounded-full bg-[#1d1d1f] px-3.5 py-1.5 font-semibold text-white">
              XOR {xorHex} ({xorBin})
            </div>
          </div>
        </div>
      </div>

      {sim && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="apple-card p-6">
            <div className="flex items-center gap-2 text-sm font-bold text-[#1d1d1f] mb-4">
              <Cpu className="h-4 w-4 text-[#0066cc]" />
              One-Bit XOR Modification &amp; Avalanche Effect
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3 font-mono text-xs">
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4">
                <span className="text-[#6e6e73] block">Correct Shared Secret</span>
                <span className="mt-1 block font-semibold text-emerald-800">{sim.correct_key.secret_masked}</span>
                <span className="mt-1 block text-[11px] text-[#6e6e73]">
                  Bit[{sim.byte_index}:{sim.bit_index}] = {sim.original_bit_value} • FP: {sim.correct_key.secret_fingerprint}
                </span>
              </div>
              <motion.div
                initial={{ scale: 0.95 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 280 }}
                className="rounded-2xl bg-[#161617] p-4 flex flex-col justify-center text-white"
              >
                <span className="font-bold text-rose-400">
                  XOR: secret[{sim.byte_index}] ^= {sim.xor_mask_hex}
                </span>
                <span className="mt-1 text-[11px] text-slate-300">
                  Bit #{sim.global_bit_offset}: {sim.original_bit_value} → {sim.flipped_bit_value} (Mask {sim.xor_mask_binary})
                </span>
              </motion.div>
              <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4">
                <span className="text-[#6e6e73] block">Modified Shared Secret</span>
                <span className="mt-1 block font-semibold text-rose-700">{sim.modified_key.secret_masked}</span>
                <span className="mt-1 block text-[11px] text-[#6e6e73]">
                  Bit[{sim.byte_index}:{sim.bit_index}] = {sim.flipped_bit_value} • FP: {sim.modified_key.secret_fingerprint}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Correct Key Card */}
            <motion.div
              whileHover={{ y: -3 }}
              className="apple-card border border-emerald-200 p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                  <h3 className="font-display text-xl font-bold text-[#1d1d1f]">
                    Correct Key
                  </h3>
                </div>
                <span className="rounded-full bg-emerald-100 px-3 py-1 font-mono text-xs font-bold text-emerald-800">
                  Authentication PASS
                </span>
              </div>

              <div className="space-y-2.5 rounded-2xl bg-[#f5f5f7] p-4 font-mono text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-[#6e6e73]">HKDF Derived Key</span>
                  <span className="font-semibold text-emerald-700 truncate">{sim.correct_key.aes_key_masked}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#6e6e73]">Key Fingerprint</span>
                  <span className="font-semibold text-[#0066cc]">{sim.correct_key.aes_key_fingerprint}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#6e6e73]">AES-256-GCM Tag Check</span>
                  <span className="text-emerald-700 font-bold">PASS ({sim.correct_key.latency_ms} ms)</span>
                </div>
              </div>

              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-sm font-semibold text-emerald-900">
                Image successfully recovered.
              </div>
            </motion.div>

            {/* Modified Key Card */}
            <motion.div
              whileHover={{ y: -3 }}
              className="apple-dark-card border border-rose-500/30 p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <XCircle className="h-6 w-6 text-rose-400" />
                  <h3 className="font-display text-xl font-bold text-white">
                    Modified Key (1-Bit Flip)
                  </h3>
                </div>
                <span className="rounded-full bg-rose-500/20 border border-rose-400/40 px-3 py-1 font-mono text-xs font-bold text-rose-300">
                  Authentication FAIL
                </span>
              </div>

              <div className="space-y-2.5 rounded-2xl bg-white/5 p-4 font-mono text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">Wrong Derived Key</span>
                  <span className="font-semibold text-rose-300 truncate">{sim.modified_key.aes_key_masked}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">Wrong Key Fingerprint</span>
                  <span className="font-semibold text-rose-300">{sim.modified_key.aes_key_fingerprint}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">Exception Raised</span>
                  <span className="text-rose-400 font-bold">
                    {sim.modified_key.error_type} ({sim.modified_key.latency_ms} ms)
                  </span>
                </div>
              </div>

              <div className="rounded-2xl bg-rose-500/15 border border-rose-400/30 p-3.5 text-sm font-semibold text-rose-200">
                {sim.modified_key.error_type} error — Image recovery rejected.
              </div>
            </motion.div>
          </div>

          <div className="apple-card p-6 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-[#1d1d1f]">
                  Static Noise Visual Demonstration (static_noise_demo.png)
                </h3>
                <p className="text-xs text-[#6e6e73]">
                  Generated separately by NumPy RNG on backend ({sim.noise_size_human}) to illustrate unrecoverable ciphertext noise.
                </p>
              </div>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onNavigate('compare')}
                className="inline-flex items-center gap-2 rounded-full bg-[#0071e3] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0077ed]"
              >
                Compare All 3 Images
                <ArrowRight className="h-3.5 w-3.5" />
              </motion.button>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-xs leading-relaxed text-amber-950">
                <strong className="font-bold">Important Cryptographic Clarification:</strong>{' '}
                {sim.academic_note}
              </p>
            </div>

            <div className="flex items-center justify-center rounded-2xl bg-[#f5f5f7] p-4">
              <img
                src={sim.noise_image_url}
                alt="Static Noise Demonstration"
                className="max-h-80 w-auto rounded-xl object-contain shadow-md"
              />
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
