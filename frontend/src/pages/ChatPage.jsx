import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  Trash2,
  Terminal,
  ShieldCheck,
  AlertCircle,
  Search,
  BarChart3,
  Layers,
  Zap
} from "lucide-react";
import { verifyContent } from "../api/verify";
import ChatLayout from "../components/ChatLayout";
import ResultCard from "../components/ResultCard";

export default function ChatPage() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleVerify = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setResult(null);

    try {
      const res = await verifyContent(query);
      setResult(res);
    } catch (err) {
      setResult({ error: "Intelligence node communication failure. Audit logs for details." });
    }

    setLoading(false);
  };

  const handleReset = () => {
    setQuery("");
    setResult(null);
  };

  return (
    <ChatLayout>
      <div className="flex flex-col gap-8">
        {/* Input Area */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8"
        >
          <div className="lg:col-span-12">
            <div className="premium-card p-1 relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-1 bg-primary-600/10 group-focus-within:bg-primary-600 transition-colors" />
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Terminal size={16} className="text-primary-600" />
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Input Vector</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={handleReset}
                      className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Clear Node"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <textarea
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Paste intelligence claims or industrial content for multi-node forensic verification..."
                  className="w-full min-h-[220px] bg-transparent text-slate-800 text-[14px] leading-relaxed placeholder:text-slate-300 resize-none outline-none"
                  disabled={loading}
                />

                <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      <Zap size={14} className="text-amber-400" />
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Engine: V3.4</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <ShieldCheck size={14} className="text-primary-500" />
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Trust Score Enabled</span>
                    </div>
                  </div>

                  <button
                    onClick={handleVerify}
                    disabled={!query.trim() || loading}
                    className="premium-button-primary flex items-center gap-2 group p-0 px-5"
                  >
                    {loading ? (
                      <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Send size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    )}
                    <span className="text-sm">Initiate Analysis</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Results Area */}
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6"
            >
              {[1, 2, 3].map((i) => (
                <div key={i} className="premium-card p-6 min-h-[200px] animate-pulse">
                  <div className="h-4 w-1/3 bg-slate-100 rounded mb-4" />
                  <div className="h-2 w-full bg-slate-50 rounded mb-2" />
                  <div className="h-2 w-5/6 bg-slate-50 rounded" />
                </div>
              ))}
            </motion.div>
          ) : result ? (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-8"
            >
              {result.error ? (
                <div className="premium-card p-6 border-rose-100 bg-rose-50/30 flex items-start gap-4">
                  <div className="p-3 bg-rose-100 text-rose-600 rounded-xl">
                    <AlertCircle size={24} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 uppercase tracking-tight">System Exception</h3>
                    <p className="text-sm text-slate-600 mt-1">{result.error}</p>
                  </div>
                </div>
              ) : (
                <ResultCard data={result} />
              )}
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-20 px-8"
            >
              <div className="p-1 bg-white rounded-3xl shadow-elevated border border-slate-100 mb-8">
                <div className="p-8 bg-slate-50 rounded-[22px] flex items-center justify-center">
                  <Layers size={48} className="text-slate-300" />
                </div>
              </div>
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">Operational Readiness</h2>
              <p className="text-sm text-slate-400 mt-2 max-w-sm text-center leading-relaxed">
                Awaiting content vector input. Analyze news, claims, or articles through our multi-source verification protocol.
              </p>

              <div className="grid grid-cols-3 gap-12 mt-12 w-full max-w-2xl">
                {[
                  { label: "Scrutiny", icon: <Search size={16} /> },
                  { label: "Validation", icon: <ShieldCheck size={16} /> },
                  { label: "Synthesis", icon: <BarChart3 size={16} /> },
                ].map((item, i) => (
                  <div key={i} className="flex flex-col items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white shadow-sm border border-slate-100 flex items-center justify-center text-slate-400">
                      {item.icon}
                    </div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{item.label}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ChatLayout>
  );
}
