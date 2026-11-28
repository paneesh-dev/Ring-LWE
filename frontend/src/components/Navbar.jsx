import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  ImagePlus,
  KeyRound,
  Cpu,
  Lock,
  Unlock,
  ShieldAlert,
  GitCompare,
  Terminal,
  BookOpen,
  ShieldCheck,
  Menu,
  X,
  PlusCircle,
  Search,
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Lab', icon: LayoutDashboard },
  { id: 'upload', label: 'Image Upload', shortLabel: 'Upload', icon: ImagePlus },
  { id: 'kem', label: 'Ring-LWE KEM', shortLabel: 'Ring-LWE', icon: KeyRound },
  { id: 'kdf', label: 'Key Derivation', shortLabel: 'HKDF', icon: Cpu },
  { id: 'encrypt', label: 'Image Encryption', shortLabel: 'Encrypt', icon: Lock },
  { id: 'decrypt', label: 'Image Decryption', shortLabel: 'Decrypt', icon: Unlock },
  { id: 'mismatch', label: 'Mismatch Simulation', shortLabel: 'Mismatch', icon: ShieldAlert },
  { id: 'compare', label: 'Image Comparison', shortLabel: 'Compare', icon: GitCompare },
  { id: 'logs', label: 'Execution Logs', shortLabel: 'Logs', icon: Terminal },
  { id: 'about', label: 'About Project', shortLabel: 'About', icon: BookOpen },
];

export default function Navbar({ activeTab, setActiveTab, session }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const stepStatus = {
    upload: Boolean(session),
    kem: session?.kem?.status === 'ESTABLISHED',
    kdf: session?.kdf?.status === 'DERIVED',
    encrypt: session?.encryption?.status === 'ENCRYPTED',
    decrypt: session?.decryption?.recovery_status === 'SUCCESS',
    mismatch: Boolean(session?.mismatch),
    compare: session?.decryption?.recovery_status === 'SUCCESS',
  };

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Apple-style Minimal Frosted Global Nav Bar */}
      <div className="border-b border-black/[0.06] bg-[#f5f5f7]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-11 max-w-6xl items-center justify-between px-4 sm:px-6">
          {/* Brand Mark */}
          <button
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center gap-2 text-[#1d1d1f] transition-opacity hover:opacity-75"
            aria-label="Ring-LWE Lab Home"
          >
            <ShieldCheck className="h-[18px] w-[18px] text-[#1d1d1f]" strokeWidth={2.1} />
            <span className="text-[13px] font-semibold tracking-tight hidden sm:inline">
              Ring-LWE
            </span>
          </button>

          {/* Centered Ultra-Clean Nav Links */}
          <nav className="hidden lg:flex items-center gap-5 xl:gap-6">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              const isDone = stepStatus[item.id];
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-2.5 text-[12px] font-normal tracking-tight transition-colors ${
                    isActive
                      ? 'font-medium text-[#1d1d1f]'
                      : 'text-[#1d1d1f]/75 hover:text-[#1d1d1f]'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    {item.shortLabel}
                    {isDone && (
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    )}
                  </span>
                  {isActive && (
                    <motion.span
                      layoutId="appleNavUnderline"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#1d1d1f]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Minimal Status Icons */}
          <div className="flex items-center gap-3.5">
            <button
              onClick={() => setActiveTab('logs')}
              title="Inspect Execution Logs"
              className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium text-[#1d1d1f]/75 hover:text-[#1d1d1f] transition-colors"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden xl:inline font-mono">
                {session ? session.session_id : 'Ready'}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('upload')}
              title="Active Encryption Workspace"
              className="relative text-[#1d1d1f]/80 hover:text-[#1d1d1f] transition-colors"
            >
              <Lock className="h-3.5 w-3.5" />
              {session && (
                <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-[#0066cc] ring-2 ring-[#f5f5f7]" />
              )}
            </button>

            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="rounded-md p-1 text-[#1d1d1f] hover:bg-black/5 lg:hidden"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Apple-style Crisp White Announcement Ribbon */}
      <div className="border-b border-black/[0.06] bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-1.5 px-4 py-2.5 text-center text-[12px] text-[#1d1d1f]">
          <span>
            Post-Quantum Research Workbench: Ring-LWE KEM (N=256, Q=12289) + HKDF-SHA256 + AES-256-GCM AEAD.
          </span>
          <button
            onClick={() => setActiveTab('about')}
            className="inline-flex items-center gap-1 font-medium text-[#0066cc] hover:underline"
          >
            Learn architecture
            <PlusCircle className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Animated Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-b border-black/10 bg-white/95 backdrop-blur-xl lg:hidden"
          >
            <div className="mx-auto grid max-w-6xl grid-cols-2 gap-1.5 px-4 py-3 sm:grid-cols-3">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileOpen(false);
                    }}
                    className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition ${
                      isActive
                        ? 'bg-[#1d1d1f] text-white'
                        : 'bg-[#f5f5f7] text-[#1d1d1f] hover:bg-[#e8e8ed]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
