import React, { useEffect, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, X, ShieldCheck } from 'lucide-react';
import { api } from './api/client';
import Navbar from './components/Navbar';
import DashboardView from './components/DashboardView';
import UploadView from './components/UploadView';
import KemView from './components/KemView';
import KdfView from './components/KdfView';
import EncryptView from './components/EncryptView';
import DecryptView from './components/DecryptView';
import MismatchView from './components/MismatchView';
import CompareView from './components/CompareView';
import LogsView from './components/LogsView';
import AboutView from './components/AboutView';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [dashboard, setDashboard] = useState(null);
  const [hasSample, setHasSample] = useState(false);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);
  const [kemAnimatingStep, setKemAnimatingStep] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((type, message) => {
    setToast({ type, message, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  const loadInitialState = useCallback(async () => {
    try {
      const [dash, health] = await Promise.all([api.getDashboard(), api.health()]);
      setDashboard(dash);
      setHasSample(Boolean(health?.has_sample_image));
    } catch (err) {
      showToast('error', `Backend connection error: ${err.message}`);
    }
  }, [showToast]);

  useEffect(() => {
    loadInitialState();
  }, [loadInitialState]);

  const session = dashboard?.active_session || null;
  const sessionId = session?.session_id || null;

  const handleUploadFile = async (file) => {
    setLoading(true);
    try {
      const res = await api.uploadImage(file, sessionId);
      setDashboard(res.dashboard);
      setComparison(null);
      showToast('success', `Uploaded ${res.session.filename} (${res.session.width}×${res.session.height})`);
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUploadSample = async () => {
    setLoading(true);
    try {
      const res = await api.uploadSample();
      setDashboard(res.dashboard);
      setComparison(null);
      showToast('success', `Loaded lab sample image (${res.session.width}×${res.session.height})`);
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveImage = async () => {
    if (!sessionId) return;
    setLoading(true);
    try {
      const res = await api.removeImage(sessionId);
      setDashboard(res.dashboard);
      setComparison(null);
      showToast('info', 'Image removed from workspace.');
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickEncrypt = async () => {
    if (!sessionId) return;
    setLoading(true);
    try {
      const res = await api.encryptImage(sessionId, true);
      setDashboard(res.dashboard);
      showToast('success', res.encryption.status_message);
      setActiveTab('encrypt');
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleKeygen = async () => {
    setLoading(true);
    setKemAnimatingStep('keygen');
    try {
      const res = await api.kemKeygen(sessionId);
      setDashboard(res.dashboard);
      showToast('success', 'Bob generated Ring-LWE public and secret keys.');
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setKemAnimatingStep(null);
      setLoading(false);
    }
  };

  const handleEncapsulate = async () => {
    setLoading(true);
    setKemAnimatingStep('encap');
    try {
      const res = await api.kemEncapsulate(sessionId);
      setDashboard(res.dashboard);
      showToast('success', 'Alice encapsulated shared secret into ciphertext (u, v).');
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setKemAnimatingStep(null);
      setLoading(false);
    }
  };

  const handleDecapsulate = async () => {
    setLoading(true);
    setKemAnimatingStep('decap');
    try {
      const res = await api.kemDecapsulate(sessionId);
      setDashboard(res.dashboard);
      showToast('success', res.kem.status_message);
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setKemAnimatingStep(null);
      setLoading(false);
    }
  };

  const handleRunFullKem = async () => {
    setLoading(true);
    try {
      setKemAnimatingStep('keygen');
      let res = await api.kemKeygen(sessionId);
      setDashboard(res.dashboard);

      setKemAnimatingStep('encap');
      res = await api.kemEncapsulate(sessionId);
      setDashboard(res.dashboard);

      setKemAnimatingStep('decap');
      res = await api.kemDecapsulate(sessionId);
      setDashboard(res.dashboard);

      showToast('success', res.kem.status_message);
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setKemAnimatingStep(null);
      setLoading(false);
    }
  };

  const handleDeriveKdf = async () => {
    setLoading(true);
    try {
      const res = await api.deriveKdf(sessionId);
      setDashboard(res.dashboard);
      showToast('success', 'HKDF-SHA256 derived 256-bit AES session key.');
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEncrypt = async (autoPrepare = false) => {
    setLoading(true);
    try {
      const res = await api.encryptImage(sessionId, autoPrepare);
      setDashboard(res.dashboard);
      showToast('success', res.encryption.status_message);
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDecryptActive = async () => {
    setLoading(true);
    try {
      const res = await api.decryptActive(sessionId);
      setDashboard(res.dashboard);
      showToast('success', 'Image decrypted and AES-GCM authentication tag verified.');
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDecryptPackageUpload = async (file) => {
    setLoading(true);
    try {
      const res = await api.decryptUploadedPackage(file, sessionId);
      setDashboard(res.dashboard);
      showToast('success', 'Uploaded encrypted JSON package decrypted & verified.');
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSimulateMismatch = async (byteIndex, bitIndex) => {
    setLoading(true);
    try {
      const res = await api.simulateMismatch(sessionId, byteIndex, bitIndex);
      setDashboard(res.dashboard);
      showToast(
        'error',
        `One-bit mismatch verified: AES-GCM rejected modified key (${res.mismatch.modified_key.error_type}).`
      );
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFetchComparison = async (sid) => {
    setLoading(true);
    try {
      const res = await api.compareImages(sid);
      setComparison(res.comparison);
      setDashboard(res.dashboard);
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRefreshLogs = async () => {
    try {
      const res = await api.getLogs();
      setDashboard((prev) => (prev ? { ...prev, logs: res.logs } : prev));
    } catch (err) {
      showToast('error', err.message);
    }
  };

  const handleClearLogs = async () => {
    try {
      const res = await api.clearLogs();
      setDashboard((prev) => (prev ? { ...prev, logs: res.logs } : prev));
      showToast('info', 'Execution logs cleared.');
    } catch (err) {
      showToast('error', err.message);
    }
  };

  return (
    <div className="apple-surface flex min-h-screen flex-col text-[#1d1d1f]">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} session={session} />

      {/* Apple-style Floating Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-md w-[90%]"
          >
            <div
              className={`flex items-center gap-3 rounded-full border px-5 py-3 shadow-2xl backdrop-blur-xl ${
                toast.type === 'error'
                  ? 'border-rose-200 bg-rose-50/95 text-rose-900'
                  : toast.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50/95 text-emerald-900'
                  : 'border-black/10 bg-white/95 text-[#1d1d1f]'
              }`}
            >
              {toast.type === 'error' ? (
                <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              )}
              <p className="text-xs font-medium flex-1">{toast.message}</p>
              <button
                onClick={() => setToast(null)}
                className="text-[#6e6e73] hover:text-[#1d1d1f]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content with Smooth Page Transitions */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:py-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            {activeTab === 'dashboard' && (
              <DashboardView dashboard={dashboard} onNavigate={setActiveTab} />
            )}
            {activeTab === 'upload' && (
              <UploadView
                session={session}
                hasSample={hasSample}
                loading={loading}
                onUploadFile={handleUploadFile}
                onUploadSample={handleUploadSample}
                onRemoveImage={handleRemoveImage}
                onQuickEncrypt={handleQuickEncrypt}
                onNavigate={setActiveTab}
              />
            )}
            {activeTab === 'kem' && (
              <KemView
                session={session}
                loading={loading}
                kemAnimatingStep={kemAnimatingStep}
                onRunKeygen={handleKeygen}
                onRunEncapsulate={handleEncapsulate}
                onRunDecapsulate={handleDecapsulate}
                onRunFullKem={handleRunFullKem}
                onNavigate={setActiveTab}
              />
            )}
            {activeTab === 'kdf' && (
              <KdfView
                session={session}
                loading={loading}
                onDeriveKdf={handleDeriveKdf}
                onNavigate={setActiveTab}
              />
            )}
            {activeTab === 'encrypt' && (
              <EncryptView
                session={session}
                loading={loading}
                onEncrypt={handleEncrypt}
                onNavigate={setActiveTab}
              />
            )}
            {activeTab === 'decrypt' && (
              <DecryptView
                session={session}
                loading={loading}
                onDecryptActive={handleDecryptActive}
                onDecryptPackageUpload={handleDecryptPackageUpload}
                onNavigate={setActiveTab}
              />
            )}
            {activeTab === 'mismatch' && (
              <MismatchView
                session={session}
                loading={loading}
                onSimulateMismatch={handleSimulateMismatch}
                onNavigate={setActiveTab}
              />
            )}
            {activeTab === 'compare' && (
              <CompareView
                session={session}
                comparison={comparison}
                loading={loading}
                onFetchComparison={handleFetchComparison}
                onNavigate={setActiveTab}
              />
            )}
            {activeTab === 'logs' && (
              <LogsView
                logs={dashboard?.logs || []}
                onRefresh={handleRefreshLogs}
                onClear={handleClearLogs}
              />
            )}
            {activeTab === 'about' && <AboutView />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Floating Quick-Status Specialist Bubble (bottom right, inspired by screenshot) */}
      <motion.button
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => setActiveTab(session ? 'logs' : 'upload')}
        title={session ? 'View Execution Logs' : 'Start Encryption'}
        className="fixed bottom-6 right-6 z-30 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#38bdf8] to-[#0071e3] text-white shadow-xl shadow-blue-500/30 ring-4 ring-white"
      >
        <ShieldCheck className="h-6 w-6" />
      </motion.button>
    </div>
  );
}
