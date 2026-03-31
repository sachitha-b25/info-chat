import { motion } from "framer-motion";
import {
  FileText,
  ShieldCheck,
  Fingerprint,
  Hash,
  MessageSquare,
  Search,
  Database
} from "lucide-react";

export default function DetailsPanel({ fullState }) {
  const SectionHeader = ({ icon: Icon, title, subtitle }) => (
    <div className="flex items-center gap-3 mb-6 pb-2 border-b border-slate-200">
      <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-primary-600 shadow-sm border border-slate-100">
        <Icon size={16} />
      </div>
      <div>
        <h3 className="text-[11px] font-bold text-slate-900 uppercase tracking-widest leading-none">{title}</h3>
        {subtitle && <p className="text-[9px] font-medium text-slate-400 mt-1 uppercase tracking-tighter">{subtitle}</p>}
      </div>
    </div>
  );

  const isEmpty = !fullState.extracted_claims?.length &&
    !fullState.verification_result?.claim_results?.length &&
    !fullState.numbers?.length &&
    !fullState.tone_markers?.length;

  if (isEmpty) {
    return (
      <div className="py-20 text-center border-2 border-dashed border-slate-200 rounded-3xl">
        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 border border-slate-100 shadow-sm">
          <Search size={24} className="text-slate-300" />
        </div>
        <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest">No Forensic Data Available</h4>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {/* Extracted Claims */}
      {fullState.extracted_claims && fullState.extracted_claims.length > 0 && (
        <section>
          <SectionHeader
            title="Intelligence Acquisition"
            subtitle="Extracted Propositional Content"
            icon={FileText}
          />
          <div className="grid grid-cols-1 gap-3">
            {fullState.extracted_claims.map((claim) => (
              <div key={claim.claim_id} className="p-4 bg-white border border-slate-200 rounded-xl flex items-start gap-4 shadow-sm">
                <span className="shrink-0 w-6 h-6 bg-slate-50 border border-slate-100 rounded text-[10px] font-bold text-slate-500 flex items-center justify-center">
                  #{claim.claim_id}
                </span>
                <p className="text-[13px] text-slate-700 font-medium leading-relaxed">
                  {claim.claim}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Verification Results */}
      {fullState.verification_result?.claim_results && (
        <section>
          <SectionHeader
            title="Forensic Verification"
            subtitle="Cross-Referenced Status Reports"
            icon={ShieldCheck}
          />
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-200">Claim Intelligence</th>
                  <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-200 w-32">Status</th>
                  <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-200 w-24">Conf.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {fullState.verification_result.claim_results.map((claim) => {
                  const status = claim.status?.toLowerCase() || '';
                  const isVerified = status.includes("verified") || status.includes("supported");
                  const isFalse = status.includes("false") || status.includes("misleading") || status.includes("unverified");

                  return (
                    <tr key={claim.claim_id} className="group hover:bg-slate-50/50 transition-colors">
                      <td className="px-5 py-4 text-[13px] text-slate-700 font-medium leading-relaxed">
                        {claim.claim}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-tighter ${isVerified ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                          isFalse ? "bg-rose-50 text-rose-700 border border-rose-100" :
                            "bg-amber-50 text-amber-700 border border-amber-100"
                          }`}>
                          {claim.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-[11px] font-mono font-bold text-slate-400">
                        {((claim.confidence || 0) * 100).toFixed(0)}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Numbers */}
        {fullState.numbers && fullState.numbers.length > 0 && (
          <section>
            <SectionHeader
              title="Quantitative Data"
              subtitle="Detected Numerical Nodes"
              icon={Hash}
            />
            <div className="flex flex-wrap gap-2">
              {fullState.numbers.map((num, idx) => (
                <span key={idx} className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg font-mono text-[11px] font-bold text-slate-600 shadow-sm">
                  {num}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Tone Markers */}
        {fullState.tone_markers && fullState.tone_markers.length > 0 && (
          <section>
            <SectionHeader
              title="Semantic Patterns"
              subtitle="Linguistic Tone Markers"
              icon={MessageSquare}
            />
            <div className="flex flex-wrap gap-2">
              {fullState.tone_markers.map((tone, idx) => (
                <span key={idx} className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-bold text-slate-600 uppercase tracking-tighter shadow-sm">
                  {tone}
                </span>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
