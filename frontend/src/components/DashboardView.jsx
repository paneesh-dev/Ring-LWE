import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  Activity,
  Clock,
  Sparkles,
} from 'lucide-react';

function AppleModuleGlyph({ type }) {
  switch (type) {
    case 'upload':
      return (
        <svg viewBox="0 0 88 64" className="h-14 w-20" fill="none">
          <rect x="14" y="10" width="60" height="44" rx="10" fill="url(#gUpload)" />
          <circle cx="32" cy="26" r="5" fill="#fff" fillOpacity="0.9" />
          <path d="M22 46L37 31L48 41L56 34L66 46H22Z" fill="#fff" fillOpacity="0.88" />
          <defs>
            <linearGradient id="gUpload" x1="14" y1="10" x2="74" y2="54" gradientUnits="userSpaceOnUse">
              <stop stopColor="#38bdf8" />
              <stop offset="1" stopColor="#0066cc" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'kem':
      return (
        <svg viewBox="0 0 88 64" className="h-14 w-20" fill="none">
          <rect x="12" y="14" width="28" height="36" rx="8" fill="#1d1d1f" />
          <rect x="48" y="14" width="28" height="36" rx="8" fill="url(#gKem)" />
          <path d="M36 32H52" stroke="#0066cc" strokeWidth="3" strokeLinecap="round" strokeDasharray="3 4" />
          <circle cx="26" cy="32" r="5" fill="#38bdf8" />
          <circle cx="62" cy="32" r="5" fill="#fff" />
          <defs>
            <linearGradient id="gKem" x1="48" y1="14" x2="76" y2="50" gradientUnits="userSpaceOnUse">
              <stop stopColor="#818cf8" />
              <stop offset="1" stopColor="#6366f1" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'kdf':
      return (
        <svg viewBox="0 0 88 64" className="h-14 w-20" fill="none">
          <rect x="22" y="10" width="44" height="44" rx="12" fill="url(#gKdf)" />
          <rect x="33" y="21" width="22" height="22" rx="5" fill="#fff" fillOpacity="0.92" />
          <circle cx="44" cy="32" r="5" fill="#7c3aed" />
          <defs>
            <linearGradient id="gKdf" x1="22" y1="10" x2="66" y2="54" gradientUnits="userSpaceOnUse">
              <stop stopColor="#a855f7" />
              <stop offset="1" stopColor="#4f46e5" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'encrypt':
      return (
        <svg viewBox="0 0 88 64" className="h-14 w-20" fill="none">
          <path d="M32 28V22C32 15.3726 37.3726 10 44 10C50.6274 10 56 15.3726 56 22V28" stroke="#1d1d1f" strokeWidth="4.5" strokeLinecap="round" />
          <rect x="24" y="25" width="40" height="30" rx="9" fill="url(#gEnc)" />
          <circle cx="44" cy="38" r="4" fill="#fff" />
          <rect x="42.5" y="40" width="3" height="7" rx="1.5" fill="#fff" />
          <defs>
            <linearGradient id="gEnc" x1="24" y1="25" x2="64" y2="55" gradientUnits="userSpaceOnUse">
              <stop stopColor="#0ea5e9" />
              <stop offset="1" stopColor="#2563eb" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'decrypt':
      return (
        <svg viewBox="0 0 88 64" className="h-14 w-20" fill="none">
          <path d="M32 25V20C32 13.3726 37.3726 8 44 8C49.5 8 54 11.8 55.4 17" stroke="#059669" strokeWidth="4.5" strokeLinecap="round" />
          <rect x="24" y="25" width="40" height="30" rx="9" fill="url(#gDec)" />
          <path d="M37 40L42 45L52 35" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <defs>
            <linearGradient id="gDec" x1="24" y1="25" x2="64" y2="55" gradientUnits="userSpaceOnUse">
              <stop stopColor="#34d399" />
              <stop offset="1" stopColor="#059669" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'mismatch':
      return (
        <svg viewBox="0 0 88 64" className="h-14 w-20" fill="none">
          <rect x="18" y="12" width="52" height="40" rx="12" fill="url(#gMis)" />
          <path d="M44 22L56 43H32L44 22Z" stroke="#fff" strokeWidth="2.8" strokeLinejoin="round" />
          <circle cx="44" cy="37" r="1.8" fill="#fff" />
          <defs>
            <linearGradient id="gMis" x1="18" y1="12" x2="70" y2="52" gradientUnits="userSpaceOnUse">
              <stop stopColor="#f43f5e" />
              <stop offset="1" stopColor="#9333ea" />
            </linearGradient>
          </defs>
        </svg>
      );
    case 'compare':
      return (
        <svg viewBox="0 0 88 64" className="h-14 w-20" fill="none">
          <rect x="14" y="14" width="26" height="36" rx="7" fill="#e2e8f0" />
          <rect x="31" y="10" width="26" height="44" rx="7" fill="#0066cc" />
          <rect x="48" y="14" width="26" height="36" rx="7" fill="#c084fc" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 88 64" className="h-14 w-20" fill="none">
          <rect x="16" y="12" width="56" height="40" rx="10" fill="#1d1d1f" />
          <path d="M27 26L34 32L27 38" stroke="#34d399" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="39" y1="38" x2="56" y2="38" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
  }
}

export default function DashboardView({ dashboard, onNavigate }) {
  const metrics = dashboard?.metrics || {
    total_encrypted: 0,
    key_agreements: 0,
    successful_decryptions: 0,
    integrity_status: 'PENDING',
  };
  const session = dashboard?.active_session;
  const activities = dashboard?.recent_activities || [];

  const productShelf = [
    { id: 'upload', title: 'Image Upload', sub: 'PNG & JPEG' },
    { id: 'kem', title: 'Ring-LWE KEM', sub: 'N=256, Q=12289' },
    { id: 'kdf', title: 'HKDF-SHA256', sub: '256-bit Key' },
    { id: 'encrypt', title: 'AES-256-GCM', sub: 'AEAD Seal' },
    { id: 'decrypt', title: 'Decryption', sub: 'Tag Verify' },
    { id: 'mismatch', title: 'One-Bit Mismatch', sub: 'InvalidTag' },
    { id: 'compare', title: 'Comparison', sub: 'SHA-256 Diff' },
    { id: 'logs', title: 'Activity Logs', sub: 'Live Console' },
  ];

  const showcaseCards = [
    {
      id: 'kem',
      kicker: 'POST-QUANTUM LATTICE',
      title: 'Ring-LWE Key Exchange.',
      subtitle: 'Animated Alice ↔ Bob polynomial key agreement over Z_12289[x]/(x^256 + 1).',
      dark: true,
      stat: `${metrics.key_agreements} key agreements`,
    },
    {
      id: 'kdf',
      kicker: 'SYMMETRIC DERIVATION',
      title: 'HKDF-SHA256 Engine.',
      subtitle: 'Extracts entropy from the shared secret with a 128-bit salt into a masked AES-256 key.',
      dark: false,
      stat: session?.kdf ? 'Key Derived' : 'Ready',
    },
    {
      id: 'encrypt',
      kicker: 'AUTHENTICATED CIPHER',
      title: 'AES-256-GCM Image Seal.',
      subtitle: '96-bit nonce, dimension-bound AAD, 128-bit authentication tag, and downloadable JSON.',
      dark: false,
      stat: `${metrics.total_encrypted} encrypted`,
    },
    {
      id: 'mismatch',
      kicker: 'EXPERIMENTAL PROOF',
      title: 'One-Bit Key Mismatch.',
      subtitle: 'Flips a single bit via XOR to prove InvalidTag rejection and generate noise demo.',
      dark: true,
      stat: session?.mismatch ? 'InvalidTag Verified' : 'Run Experiment',
    },
    {
      id: 'decrypt',
      kicker: 'RECEIVER RECOVERY',
      title: 'Image Decryption.',
      subtitle: 'Receiver-side KEM decapsulation and tag verification to restore lossless pixels.',
      dark: false,
      stat: `${metrics.successful_decryptions} recovered`,
    },
    {
      id: 'compare',
      kicker: 'PIXEL & HASH AUDIT',
      title: 'Integrity Verification.',
      subtitle: 'Three-card visual comparison with pixel-level equality and SHA-256 digest matching.',
      dark: false,
      stat: `Integrity: ${metrics.integrity_status || 'PENDING'}`,
    },
  ];

  return (
    <div className="space-y-12">
      {/* Apple Store Asymmetric Hero Header */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="pt-2 sm:pt-4"
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <h1 className="font-display text-4xl font-bold tracking-tight text-[#1d1d1f] sm:text-5xl lg:text-[56px] lg:leading-[1.06]">
              Ring-LWE Lab.{' '}
              <span className="text-[#6e6e73]">
                Secure image encryption, perfected.
              </span>
            </h1>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
            <p className="text-base font-semibold text-[#1d1d1f] sm:text-lg lg:text-right max-w-xs">
              Post-quantum key exchange &amp; one-bit mismatch analysis.
            </p>
            <div className="flex flex-col items-start lg:items-end gap-1 text-[13px] font-medium">
              <button
                onClick={() => onNavigate('upload')}
                className="inline-flex items-center gap-1 text-[#0066cc] hover:underline"
              >
                Upload &amp; Encrypt an Image
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => onNavigate('mismatch')}
                className="inline-flex items-center gap-1 text-[#0066cc] hover:underline"
              >
                Try One-Bit Mismatch Simulation
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Apple Store Horizontal Module Shelf (Mac, iPhone, iPad... style) */}
        <div className="mt-10">
          <div className="flex items-stretch gap-4 overflow-x-auto pb-4 pt-2 no-scrollbar">
            {productShelf.map((item, idx) => (
              <motion.button
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.045, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -6, scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onNavigate(item.id)}
                className="group flex min-w-[126px] flex-1 flex-col items-center rounded-2xl bg-transparent px-3 py-3 text-center transition-colors hover:bg-white/80 hover:shadow-sm"
              >
                <div className="flex h-16 items-center justify-center transition-transform duration-300 group-hover:scale-105">
                  <AppleModuleGlyph type={item.id} />
                </div>
                <span className="mt-2.5 text-[13px] font-semibold text-[#1d1d1f] group-hover:text-[#0066cc] transition-colors">
                  {item.title}
                </span>
                <span className="mt-0.5 font-mono text-[10px] text-[#6e6e73]">
                  {item.sub}
                </span>
              </motion.button>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Live Telemetry Metrics Strip ("The numbers." Apple style) */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-2xl font-bold text-[#1d1d1f] sm:text-[28px]">
            Live Telemetry.{' '}
            <span className="text-[#6e6e73]">Real-time backend cryptographic state.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Total Images Encrypted', val: metrics.total_encrypted, sub: 'AES-256-GCM Packages' },
            { label: 'Successful Key Agreements', val: metrics.key_agreements, sub: 'Ring-LWE KEM Matches' },
            { label: 'Successful Decryptions', val: metrics.successful_decryptions, sub: 'Tag-Verified Recoveries' },
            {
              label: 'Integrity Status',
              val: metrics.integrity_status || 'PENDING',
              sub: 'AEAD + SHA-256 Audit',
              highlight: metrics.integrity_status === 'PASS',
            },
          ].map((m, idx) => (
            <motion.div
              key={m.label}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + idx * 0.05 }}
              whileHover={{ y: -3 }}
              className="apple-card p-6"
            >
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6e6e73]">
                {m.label}
              </p>
              <p
                className={`mt-2 font-display text-3xl font-bold ${
                  m.highlight ? 'text-emerald-600' : 'text-[#1d1d1f]'
                }`}
              >
                {m.val}
              </p>
              <p className="mt-1 font-mono text-[11px] text-[#86868b]">{m.sub}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* "The latest." Showcase Cards Grid */}
      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#1d1d1f] sm:text-[28px]">
          The pipeline.{' '}
          <span className="text-[#6e6e73]">Take a look at what’s inside the protocol.</span>
        </h2>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {showcaseCards.map((card, idx) => (
            <motion.button
              key={card.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 + idx * 0.05 }}
              whileHover={{ y: -5, scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => onNavigate(card.id)}
              className={`group relative overflow-hidden p-7 text-left flex flex-col justify-between min-h-[250px] ${
                card.dark ? 'apple-dark-card' : 'apple-card'
              }`}
            >
              {card.dark && (
                <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-gradient-to-br from-[#0066cc]/35 via-purple-500/30 to-rose-500/25 blur-2xl transition-transform duration-500 group-hover:scale-125" />
              )}

              <div className="relative">
                <p
                  className={`text-[11px] font-semibold uppercase tracking-widest ${
                    card.dark ? 'text-indigo-300' : 'text-[#6e6e73]'
                  }`}
                >
                  {card.kicker}
                </p>
                <h3
                  className={`mt-2 font-display text-2xl font-bold leading-tight ${
                    card.dark ? 'text-white' : 'text-[#1d1d1f]'
                  }`}
                >
                  {card.title}
                </h3>
                <p
                  className={`mt-2.5 text-[13px] leading-relaxed ${
                    card.dark ? 'text-slate-300' : 'text-[#6e6e73]'
                  }`}
                >
                  {card.subtitle}
                </p>
              </div>

              <div className="relative mt-6 flex items-center justify-between pt-4 border-t border-current/10">
                <span
                  className={`font-mono text-xs font-medium ${
                    card.dark ? 'text-emerald-300' : 'text-[#0066cc]'
                  }`}
                >
                  {card.stat}
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-semibold ${
                    card.dark ? 'text-white' : 'text-[#0066cc]'
                  }`}
                >
                  Explore
                  <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* Recent Encryption Activities */}
      <section className="apple-card p-6 sm:p-7">
        <div className="flex items-center justify-between border-b border-black/[0.06] pb-4">
          <div className="flex items-center gap-2.5">
            <Activity className="h-5 w-5 text-[#0066cc]" />
            <h2 className="font-display text-xl font-bold text-[#1d1d1f]">
              Recent Encryption Activities
            </h2>
          </div>
          <button
            onClick={() => onNavigate('logs')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0066cc] hover:underline"
          >
            Open Execution Console <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-4 space-y-2.5">
          {activities.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <Clock className="h-8 w-8 text-[#86868b]" />
              <p className="mt-3 text-sm font-semibold text-[#1d1d1f]">
                No cryptographic activity recorded yet
              </p>
              <p className="mt-1 text-xs text-[#6e6e73]">
                Start by uploading an image to run Ring-LWE KEM, HKDF-SHA256, and AES-256-GCM.
              </p>
            </div>
          ) : (
            activities.slice(0, 6).map((act) => {
              const isErr = act.status?.includes('FAIL');
              const isPass = act.status?.includes('PASS') || act.status === 'SUCCESS';
              return (
                <motion.div
                  key={act.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-2xl bg-[#f5f5f7] px-4 py-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {isErr ? (
                      <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0" />
                    ) : isPass ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    ) : (
                      <Sparkles className="h-4 w-4 text-[#0066cc] shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#1d1d1f]">{act.title}</p>
                      <p className="font-mono text-[11px] text-[#6e6e73] truncate">{act.detail}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                        isErr
                          ? 'bg-rose-100 text-rose-700'
                          : isPass
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-blue-100 text-[#0066cc]'
                      }`}
                    >
                      {act.status}
                    </span>
                    <span className="font-mono text-[10px] text-[#86868b]">
                      {new Date(act.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
