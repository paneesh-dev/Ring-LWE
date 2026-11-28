import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, ShieldAlert, KeyRound, Cpu, Lock, CheckCircle2 } from 'lucide-react';

export default function AboutView() {
  const pillars = [
    {
      icon: KeyRound,
      title: '1. Educational Ring-LWE KEM',
      text: 'Operates in the negacyclic polynomial ring Z_Q[x] / (x^N + 1) with N = 256, Q = 12289, and centered binomial noise parameter η = 2. Bob generates public key (a, b = a·s + e), Alice encapsulates a 256-bit seed into (u, v), and Bob decapsulates via modular circle distance decoding.',
    },
    {
      icon: Cpu,
      title: '2. HKDF-SHA256 Key Derivation',
      text: 'Combines the established 256-bit shared secret with a fresh 128-bit random salt and domain-separation info string (RingLWE-Image-Encryption-Demo-v1) to derive a uniform 256-bit AES session key.',
    },
    {
      icon: Lock,
      title: '3. AES-256-GCM Authenticated Encryption',
      text: 'Encrypts normalized RGB image bytes using a 96-bit nonce and binds image dimensions via Additional Authenticated Data (RGB:W×H), producing a 128-bit authentication tag.',
    },
    {
      icon: CheckCircle2,
      title: '4. One-Bit Key Mismatch & Integrity Verification',
      text: 'Flips a single bit in the shared secret via XOR and proves that AES-256-GCM strictly rejects tampered or mismatched keys with an InvalidTag error rather than leaking partially decrypted data.',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#6e6e73]">
          M.Tech Cybersecurity Research Project
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-[#1d1d1f] sm:text-4xl">
          About the Architecture. <span className="text-[#6e6e73]">KEM + DEM hybrid design.</span>
        </h1>
      </div>

      <div className="apple-card p-7 sm:p-9 space-y-6">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#1d1d1f] text-white">
            <BookOpen className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-[#1d1d1f]">
              Ring-LWE Based Key Exchange Protocol and Secure Image Encryption with One-Bit Key Mismatch Simulation
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#6e6e73]">
              This platform demonstrates a complete hybrid post-quantum image encryption architecture built around the
              Ring Learning With Errors (Ring-LWE) lattice problem. A post-quantum Ring-LWE Key Encapsulation Mechanism
              establishes a 256-bit shared secret, HKDF-SHA256 derives a uniform symmetric key, and AES-256-GCM provides
              authenticated image encryption.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {pillars.map((p, idx) => {
            const Icon = p.icon;
            return (
              <motion.div
                key={p.title}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06 }}
                className="rounded-2xl bg-[#f5f5f7] p-5"
              >
                <div className="flex items-center gap-2 text-sm font-bold text-[#1d1d1f]">
                  <Icon className="h-4 w-4 text-[#0066cc]" />
                  {p.title}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#6e6e73]">{p.text}</p>
              </motion.div>
            );
          })}
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed text-amber-950">
            <strong className="font-bold">Academic Note:</strong> The Ring-LWE KEM implementation
            used in this project is an educational classroom simulation designed for demonstrating post-quantum key
            exchange, HKDF derivation, and AEAD integrity enforcement. For production systems, standardized algorithms
            such as NIST ML-KEM (FIPS 203) should be used.
          </div>
        </div>
      </div>
    </div>
  );
}
