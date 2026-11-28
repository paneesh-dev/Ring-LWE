import React from 'react';
import { motion } from 'framer-motion';
import {
  KeyRound,
  UserCheck,
  Send,
  ShieldCheck,
  ArrowRight,
  Lock,
  CheckCircle2,
  Play,
  Sparkles,
} from 'lucide-react';

export default function KemView({
  session,
  loading,
  kemAnimatingStep,
  onRunKeygen,
  onRunEncapsulate,
  onRunDecapsulate,
  onRunFullKem,
  onNavigate,
}) {
  const kem = session?.kem;
  const keygenDone = Boolean(kem);
  const encapDone = Boolean(kem?.encapsulated);
  const decapDone = Boolean(kem?.decapsulated && kem?.secrets_match);

  if (!session) {
    return (
      <div className="apple-card p-12 text-center">
        <KeyRound className="mx-auto h-10 w-10 text-[#0066cc]" />
        <h2 className="mt-4 font-display text-2xl font-bold text-[#1d1d1f]">
          No Active Image Session
        </h2>
        <p className="mt-2 text-sm text-[#6e6e73]">
          Upload an image first to bind the Ring-LWE Key Encapsulation session.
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
            Step 02 • Post-Quantum Key Exchange
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#1d1d1f] sm:text-4xl">
            Ring-LWE KEM. <span className="text-[#6e6e73]">Alice &amp; Bob lattice exchange.</span>
          </h1>
        </div>

        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={onRunFullKem}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-full bg-[#0071e3] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-500/20 transition hover:bg-[#0077ed] disabled:opacity-50"
        >
          <Play className="h-4 w-4" />
          {loading ? 'Executing Ring-LWE...' : 'Run Complete Key Exchange'}
        </motion.button>
      </div>

      {/* Ring Parameters */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Polynomial Degree N', value: '256', sub: 'Ring dimension' },
          { label: 'Prime Modulus Q', value: '12289', sub: 'Coefficient field Z_Q' },
          { label: 'CBD Noise η', value: '2', sub: 'Small error distribution' },
          { label: 'Shared Secret Size', value: '256-bit', sub: 'SHA-256(KEM seed)' },
        ].map((p, i) => (
          <motion.div
            key={p.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="apple-card p-5"
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6e6e73]">
              {p.label}
            </p>
            <p className="mt-1.5 font-display text-3xl font-bold text-[#1d1d1f]">{p.value}</p>
            <p className="mt-0.5 text-[11px] text-[#86868b]">{p.sub}</p>
          </motion.div>
        ))}
      </div>

      {/* Interactive Alice <-> Bob Diagram */}
      <div className="apple-card p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-black/[0.06]">
          <div className="flex flex-wrap items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={onRunKeygen}
              disabled={loading}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                keygenDone
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-[#f5f5f7] text-[#1d1d1f] hover:bg-[#e8e8ed]'
              }`}
            >
              1. Bob: Generate Keypair
            </motion.button>
            <ArrowRight className="h-3.5 w-3.5 text-[#86868b]" />
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={onRunEncapsulate}
              disabled={loading || !keygenDone}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition disabled:opacity-40 ${
                encapDone
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-[#f5f5f7] text-[#1d1d1f] hover:bg-[#e8e8ed]'
              }`}
            >
              2. Alice: Encapsulate
            </motion.button>
            <ArrowRight className="h-3.5 w-3.5 text-[#86868b]" />
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={onRunDecapsulate}
              disabled={loading || !encapDone}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition disabled:opacity-40 ${
                decapDone
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-[#f5f5f7] text-[#1d1d1f] hover:bg-[#e8e8ed]'
              }`}
            >
              3. Bob: Decapsulate
            </motion.button>
          </div>

          {decapDone && (
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.04 }}
              onClick={() => onNavigate('kdf')}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1d1d1f] px-4 py-2 text-xs font-semibold text-white hover:bg-black"
            >
              Proceed to HKDF
              <ArrowRight className="h-3.5 w-3.5" />
            </motion.button>
          )}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-11 lg:items-stretch">
          {/* Alice (Sender) */}
          <motion.div
            animate={kemAnimatingStep === 'encap' ? { scale: [1, 1.02, 1] } : {}}
            transition={{ repeat: Infinity, duration: 1.2 }}
            className="lg:col-span-4 rounded-2xl bg-[#f5f5f7] p-5 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0071e3] text-white shadow-sm">
                    <Send className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold text-[#1d1d1f]">Alice (Sender)</h3>
                    <p className="font-mono text-[11px] text-[#0066cc]">Encapsulator</p>
                  </div>
                </div>
                {encapDone && (
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-700">
                    ENCAP OK
                  </span>
                )}
              </div>

              <div className="mt-4 space-y-2.5 font-mono text-xs">
                <div className="rounded-xl bg-white p-3.5 shadow-sm">
                  <p className="text-[11px] text-[#6e6e73]">Encapsulation Equations</p>
                  <p className="mt-1 font-semibold text-[#1d1d1f]">u = a·r + e₁ (mod Q)</p>
                  <p className="font-semibold text-[#1d1d1f]">v = b·r + e₂ + ⌊Q/2⌋·m (mod Q)</p>
                </div>

                {encapDone ? (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-xl bg-white p-3.5 shadow-sm space-y-1"
                  >
                    <p className="text-[11px] text-[#6e6e73]">Alice Secret (Masked)</p>
                    <p className="font-semibold text-emerald-700">{kem.alice_secret_masked}</p>
                    <p className="text-[10px] text-[#86868b]">
                      FP: {kem.alice_secret_fingerprint} • {kem.encap_ms} ms
                    </p>
                  </motion.div>
                ) : (
                  <div className="rounded-xl border border-dashed border-black/15 p-3.5 text-[#6e6e73]">
                    Waiting for Bob’s public key &amp; encapsulation...
                  </div>
                )}
              </div>
            </div>
          </motion.div>

          {/* Animated Communication Channel */}
          <div className="lg:col-span-3 flex flex-col items-center justify-center gap-4 py-2">
            <div className="w-full space-y-1.5">
              <div className="flex items-center justify-between font-mono text-[10px] text-[#6e6e73]">
                <span>Bob → Alice</span>
                <span>Public Key (a, b)</span>
              </div>
              <div className="relative h-10 w-full overflow-hidden rounded-full bg-[#f5f5f7] flex items-center px-2">
                <motion.div
                  animate={
                    kemAnimatingStep === 'keygen'
                      ? { x: ['180%', '-20%'] }
                      : keygenDone
                      ? { x: '0%' }
                      : { x: '0%' }
                  }
                  transition={{ repeat: kemAnimatingStep === 'keygen' ? Infinity : 0, duration: 1.2, ease: 'easeInOut' }}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[10px] font-semibold ${
                    keygenDone
                      ? 'bg-[#1d1d1f] text-white shadow-sm'
                      : 'bg-black/10 text-[#6e6e73]'
                  }`}
                >
                  <Sparkles className="h-3 w-3 text-sky-400" />
                  PK(a, b)
                </motion.div>
              </div>
            </div>

            <div className="w-full space-y-1.5">
              <div className="flex items-center justify-between font-mono text-[10px] text-[#6e6e73]">
                <span>Alice → Bob</span>
                <span>KEM Ciphertext (u, v)</span>
              </div>
              <div className="relative h-10 w-full overflow-hidden rounded-full bg-[#f5f5f7] flex items-center px-2">
                <motion.div
                  animate={
                    kemAnimatingStep === 'encap'
                      ? { x: ['-15%', '125%'] }
                      : encapDone
                      ? { x: '110%' }
                      : { x: '0%' }
                  }
                  transition={{
                    repeat: kemAnimatingStep === 'encap' ? Infinity : 0,
                    duration: 1.2,
                    ease: 'easeInOut',
                  }}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[10px] font-semibold ${
                    encapDone
                      ? 'bg-[#0071e3] text-white shadow-sm'
                      : 'bg-black/10 text-[#6e6e73]'
                  }`}
                >
                  <Lock className="h-3 w-3" />
                  CT(u, v)
                </motion.div>
              </div>
            </div>

            <motion.div
              animate={decapDone ? { scale: [0.98, 1.02, 1] } : {}}
              className={`w-full rounded-2xl p-3.5 text-center transition-colors ${
                decapDone ? 'bg-emerald-50 border border-emerald-200' : 'bg-[#f5f5f7]'
              }`}
            >
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#6e6e73]">
                Agreement Status
              </p>
              <p
                className={`mt-1 text-xs font-bold ${
                  decapDone ? 'text-emerald-700' : 'text-[#1d1d1f]'
                }`}
              >
                {decapDone ? 'Shared Secret Successfully Established.' : 'Awaiting Protocol Completion'}
              </p>
            </motion.div>
          </div>

          {/* Bob (Receiver) */}
          <motion.div
            animate={
              kemAnimatingStep === 'keygen' || kemAnimatingStep === 'decap'
                ? { scale: [1, 1.02, 1] }
                : {}
            }
            transition={{ repeat: Infinity, duration: 1.2 }}
            className="lg:col-span-4 rounded-2xl bg-[#f5f5f7] p-5 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1d1d1f] text-white shadow-sm">
                    <UserCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold text-[#1d1d1f]">Bob (Receiver)</h3>
                    <p className="font-mono text-[11px] text-[#6e6e73]">KeyGen &amp; Decapsulator</p>
                  </div>
                </div>
                {decapDone && (
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-700">
                    DECAP OK
                  </span>
                )}
              </div>

              <div className="mt-4 space-y-2.5 font-mono text-xs">
                <div className="rounded-xl bg-white p-3.5 shadow-sm">
                  <p className="text-[11px] text-[#6e6e73]">KeyGen &amp; Decapsulation</p>
                  <p className="mt-1 font-semibold text-[#1d1d1f]">b = a·s + e (mod Q)</p>
                  <p className="font-semibold text-[#1d1d1f]">w = v − u·s (mod Q) → m</p>
                </div>

                {keygenDone && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-xl bg-white p-3.5 shadow-sm space-y-1"
                  >
                    <p className="text-[11px] text-[#6e6e73]">Private Key s (Masked)</p>
                    <p className="font-semibold text-amber-700">{kem.secret_key_masked}</p>
                    <p className="text-[10px] text-[#86868b]">
                      FP: {kem.secret_key_fingerprint} • {kem.keygen_ms} ms
                    </p>
                  </motion.div>
                )}

                {decapDone && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-xl bg-white p-3.5 shadow-sm border border-emerald-200 space-y-1"
                  >
                    <p className="text-[11px] text-[#6e6e73]">Bob Shared Secret (Masked)</p>
                    <p className="font-semibold text-emerald-700">{kem.bob_secret_masked}</p>
                    <p className="text-[10px] text-[#86868b]">
                      FP: {kem.bob_secret_fingerprint} • {kem.decap_ms} ms
                    </p>
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>
        </div>

        {decapDone && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl bg-emerald-50 border border-emerald-200 px-5 py-4"
          >
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0" />
              <div>
                <p className="font-display text-base font-bold text-emerald-950">
                  {kem.status_message}
                </p>
                <p className="font-mono text-xs text-emerald-700">
                  Alice &amp; Bob derived identical 256-bit shared secrets (Fingerprint: {kem.shared_secret_fingerprint})
                </p>
              </div>
            </div>
            <ShieldCheck className="h-6 w-6 text-emerald-600 hidden sm:block" />
          </motion.div>
        )}
      </div>

      {keygenDone && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="apple-card p-6">
            <h3 className="font-display text-base font-bold text-[#1d1d1f]">
              Public Key Polynomials (First 16 of 256 Coefficients)
            </h3>
            <div className="mt-4 space-y-3 font-mono text-xs">
              <div>
                <p className="text-[#6e6e73] mb-1">a(x) mod {kem.q} (FP: {kem.a_fingerprint})</p>
                <div className="rounded-xl bg-[#f5f5f7] p-3 text-[#0066cc] overflow-x-auto">
                  [{kem.a_sample.join(', ')}, ...]
                </div>
              </div>
              <div>
                <p className="text-[#6e6e73] mb-1">b(x) = a·s + e mod {kem.q} (FP: {kem.b_fingerprint})</p>
                <div className="rounded-xl bg-[#f5f5f7] p-3 text-[#1d1d1f] overflow-x-auto">
                  [{kem.b_sample.join(', ')}, ...]
                </div>
              </div>
            </div>
          </div>

          <div className="apple-card p-6">
            <h3 className="font-display text-base font-bold text-[#1d1d1f]">
              KEM Ciphertext Polynomials (u, v)
            </h3>
            {encapDone ? (
              <div className="mt-4 space-y-3 font-mono text-xs">
                <div>
                  <p className="text-[#6e6e73] mb-1">u(x) (FP: {kem.u_fingerprint})</p>
                  <div className="rounded-xl bg-[#f5f5f7] p-3 text-purple-700 overflow-x-auto">
                    [{kem.u_sample.join(', ')}, ...]
                  </div>
                </div>
                <div>
                  <p className="text-[#6e6e73] mb-1">v(x) (FP: {kem.v_fingerprint})</p>
                  <div className="rounded-xl bg-[#f5f5f7] p-3 text-[#0066cc] overflow-x-auto">
                    [{kem.v_sample.join(', ')}, ...]
                  </div>
                </div>
              </div>
            ) : (
              <p className="mt-4 text-xs text-[#6e6e73] font-mono">
                Run KEM Encapsulation to inspect ciphertext polynomials u(x) and v(x).
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
