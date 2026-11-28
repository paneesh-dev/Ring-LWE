import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Terminal, Trash2, RefreshCw } from 'lucide-react';

export default function LogsView({ logs, onRefresh, onClear }) {
  const [filter, setFilter] = useState('all');

  const filtered = (logs || []).filter((log) =>
    filter === 'all' ? true : log.level === filter
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#6e6e73]">
            Live Backend Telemetry
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#1d1d1f] sm:text-4xl">
            Execution Logs. <span className="text-[#6e6e73]">Every crypto event.</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['all', 'success', 'error', 'info'].map((lvl) => (
            <button
              key={lvl}
              onClick={() => setFilter(lvl)}
              className={`rounded-full px-3.5 py-1.5 font-mono text-xs font-semibold uppercase transition ${
                filter === lvl
                  ? 'bg-[#1d1d1f] text-white'
                  : 'bg-white text-[#6e6e73] border border-black/10 hover:text-[#1d1d1f]'
              }`}
            >
              {lvl}
            </button>
          ))}
          <button
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1d1d1f] hover:bg-[#f5f5f7]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
          <button
            onClick={onClear}
            className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>
      </div>

      {/* macOS Terminal Window */}
      <div className="overflow-hidden rounded-[22px] bg-[#161617] shadow-2xl border border-black/10">
        <div className="flex items-center justify-between border-b border-white/10 bg-[#1d1d1f] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
            <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
            <span className="h-3 w-3 rounded-full bg-[#28c840]" />
            <span className="ml-3 flex items-center gap-1.5 font-mono text-xs text-slate-300">
              <Terminal className="h-3.5 w-3.5 text-slate-400" />
              ring-lwe-lab — zsh — crypto-engine
            </span>
          </div>
          <span className="font-mono text-[11px] text-slate-400">
            {filtered.length} events
          </span>
        </div>

        <div className="max-h-[540px] overflow-y-auto p-5 font-mono text-xs space-y-2">
          {filtered.length === 0 ? (
            <p className="text-slate-400 py-8 text-center">
              No execution events match the selected filter.
            </p>
          ) : (
            filtered.map((entry, idx) => {
              const colorClass =
                entry.level === 'success'
                  ? 'text-emerald-400'
                  : entry.level === 'error'
                  ? 'text-rose-400'
                  : 'text-sky-300';
              const badgeClass =
                entry.level === 'success'
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : entry.level === 'error'
                  ? 'bg-rose-500/20 text-rose-300'
                  : 'bg-sky-500/15 text-sky-300';

              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: Math.min(idx * 0.02, 0.3) }}
                  className="rounded-xl bg-white/[0.04] px-3.5 py-2.5"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-slate-500">
                      [{new Date(entry.timestamp).toLocaleTimeString()}]
                    </span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${badgeClass}`}>
                      {entry.stage}
                    </span>
                    <span className={colorClass}>{entry.message}</span>
                  </div>
                  {entry.detail && (
                    <div className="mt-1 pl-4 text-[11px] text-slate-400">
                      └─ {entry.detail}
                    </div>
                  )}
                </motion.div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
