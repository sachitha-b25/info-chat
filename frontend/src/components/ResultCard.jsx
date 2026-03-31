import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Target,
  Database,
  Layers,
  Zap,
  Activity,
  AlertCircle
} from "lucide-react";
import DetailsPanel from "./DetailsPanel";

export default function ResultCard({ data }) {
  const [showDetails, setShowDetails] = useState(false);

  // Mapping backend data
  const result = data.result || {};
  const verdict = result.verdict || "Needs Review";
  const confidence = result.confidence || 0;
  const fullState = data.full_state || {};

  const getStatusConfig = (status) => {
    const s = status.toLowerCase();
    if (s.includes("verified") || s.includes("true")) {
      return {
        icon: <ShieldCheck className="text-emerald-500" size={32} />,
        color: "text-emerald-700",
        bg: "bg-emerald-50",
        border: "border-emerald-200",
        label: "Verified intelligence",
        badge: "bg-emerald-100 text-emerald-800"
      };
    }
    if (s.includes("partially")) {
      return {
        icon: <Shield className="text-amber-500" size={32} />,
        color: "text-amber-700",
        bg: "bg-amber-50",
        border: "border-amber-200",
        label: "Partial confirmation",
        badge: "bg-amber-100 text-amber-800"
      };
    }
    return {
      icon: <ShieldAlert className="text-rose-500" size={32} />,
      color: "text-rose-700",
      bg: "bg-rose-50",
      border: "border-rose-200",
      label: "Critical Alert",
      badge: "bg-rose-100 text-rose-800"
    };
  };

  const config = getStatusConfig(verdict);
  const colorClass = confidence > 0.7 ? "text-emerald-500" : confidence > 0.4 ? "text-amber-500" : "text-rose-500";

  return (
    <div className="space-y-6">
      {/* Dashboard Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Verdict Panel */}
        <div className="lg:col-span-8 premium-card overflow-hidden flex flex-col">
          <div className="p-8 flex-1">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
              <div className="flex items-center gap-6">
                <motion.div
                  initial={{ scale: 0.8, rotate: -10 }}
                  animate={{ scale: 1, rotate: 0 }}
                  className={`w-20 h-20 ${config.bg} rounded-3xl flex items-center justify-center border ${config.border} shadow-inner`}
                >
                  {config.icon}
                </motion.div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{config.label}</span>
                    <div className="w-1 h-1 bg-slate-300 rounded-full" />
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Protocol V3.4</span>
                  </div>
                  <h2 className={`text-3xl font-black tracking-tight ${config.color} uppercase`}>
                    {verdict}
                  </h2>
                </div>
              </div>

              <div className="flex flex-col items-end">
                <div className="relative inline-flex items-center justify-center">
                  <svg className="w-20 h-20 transform -rotate-90">
                    <circle cx="40" cy="40" r="34" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-slate-100" />
                    <motion.circle
                      initial={{ strokeDashoffset: 2 * Math.PI * 34 }}
                      animate={{ strokeDashoffset: 2 * Math.PI * 34 * (1 - confidence) }}
                      transition={{ duration: 1.5, ease: "easeOut" }}
                      cx="40" cy="40" r="34" stroke="currentColor" strokeWidth="6" fill="transparent"
                      strokeDasharray={2 * Math.PI * 34}
                      className={`${colorClass}`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className={`text-sm font-black ${colorClass}`}>{(confidence * 100).toFixed(0)}%</span>
                  </div>
                </div>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Confidence Margin</span>
              </div>
            </div>

            {/* Recommendation Strategy */}
            {result.rewrite_suggestion && (
              <div className="mt-8 p-5 bg-primary-50/30 border border-primary-100/50 rounded-2xl relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-1 h-full bg-primary-500" />
                <div className="flex items-center gap-2 mb-2 text-primary-700">
                  <Zap size={14} className="fill-primary-500" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Strategic Recommendation</span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed font-medium">
                  {result.rewrite_suggestion}
                </p>
              </div>
            )}

            {/* Micro Stats */}
            <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: "Claims", val: result.claim_count || 0, icon: <Target size={12} /> },
                { label: "Evidence", val: result.evidence_count || 0, icon: <Database size={12} /> },
                { label: "Linguistic", val: fullState.tone_markers?.length || 0, icon: <Layers size={12} /> },
                { label: "Alerts", val: result.flags?.length || 0, icon: <Activity size={12} /> },
              ].map((stat, i) => (
                <div key={i} className="p-3 bg-slate-50 border border-slate-100 rounded-xl">
                  <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                    {stat.icon}
                    <span className="text-[9px] font-bold uppercase tracking-tighter">{stat.label}</span>
                  </div>
                  <p className="text-lg font-bold text-slate-900 leading-none">{stat.val}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-50/50 px-8 py-4 border-t border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
              Analysis Complete. Node synchronization OK.
            </div>
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="flex items-center gap-2 text-[11px] font-bold text-primary-600 hover:text-primary-700 transition-colors uppercase tracking-widest"
            >
              {showDetails ? "Collapse Forensic Log" : "Inspect Forensic Log"}
              {showDetails ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          </div>
        </div>

        {/* Sidebar Context */}
        <div className="lg:col-span-4 space-y-6">
          {/* Flags Card */}
          <div className="premium-card p-6 flex flex-col h-full bg-white relative overflow-hidden">
            <div className="flex items-center gap-2 mb-6">
              <AlertCircle size={16} className="text-slate-400" />
              <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Protocol Flags</h3>
            </div>

            <div className="space-y-3 flex-1">
              {(result.flags || []).length > 0 ? (
                result.flags.map((flag, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-rose-50/50 rounded-xl border border-rose-100/50">
                    <div className="w-1.5 h-1.5 bg-rose-500 rounded-full" />
                    <span className="text-[11px] font-bold text-rose-900 tracking-tight uppercase">{flag.replace(/_/g, " ")}</span>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center bg-slate-50 rounded-2xl border border-slate-100 border-dashed">
                  <ShieldCheck size={28} className="text-slate-300 mb-2" />
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">No Intelligence Flags</p>
                </div>
              )}
            </div>

            {/* Sources Mini-list */}
            <div className="mt-8 pt-6 border-t border-slate-100">
              <div className="flex items-center gap-2 mb-4">
                <ExternalLink size={16} className="text-slate-400" />
                <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Active Sources</h3>
              </div>
              <div className="flex flex-col gap-2">
                {(result.sources || []).slice(0, 3).map((source, i) => (
                  <a
                    key={i}
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 bg-slate-50 border border-slate-100 rounded-xl hover:bg-white hover:border-primary-200 transition-all group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-primary-600 truncate max-w-[120px] uppercase">{source.name || "Ref Node"}</span>
                      <ExternalLink size={10} className="text-slate-300 group-hover:text-primary-400" />
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Forensic Details */}
      <AnimatePresence>
        {showDetails && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="premium-card p-1 bg-white">
              <div className="p-8 bg-slate-50/50 rounded-2xl">
                <header className="mb-10 pb-4 border-b border-slate-200 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 uppercase tracking-[0.2em] mb-1">Forensic Data Log</h3>
                    <p className="text-[11px] font-medium text-slate-400">Detailed breakdown of cross-referenced intelligence claims.</p>
                  </div>
                </header>
                <DetailsPanel fullState={fullState} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
