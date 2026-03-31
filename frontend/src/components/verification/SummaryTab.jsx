import React from 'react';
import { motion } from 'framer-motion';

const SummaryTab = ({ data }) => {
  if (!data || !data.result) return null;

  const result = data.result;
  const verdict = result.verdict || 'unknown';
  const confidence = result.confidence || 0;
  const sources = result.sources || [];
  const claimAnalysis = result.claim_analysis || [];
  const flags = result.flags || [];

  // Count high credibility sources
  const getSourceCredibility = (url) => {
    if (!url) return 'low';
    const urlLower = url.toLowerCase();
    if (urlLower.includes('reuters') || urlLower.includes('ap.org') || 
        urlLower.includes('bbc') || urlLower.includes('.gov') || urlLower.includes('.edu')) {
      return 'high';
    } else if (urlLower.includes('cnn') || urlLower.includes('nytimes') || 
               urlLower.includes('guardian') || urlLower.includes('wsj')) {
      return 'medium';
    }
    return 'low';
  };

  const highCredSources = sources.filter(s => getSourceCredibility(s.url) === 'high').length;
  const verifiedClaims = claimAnalysis.filter(c => c.status === 'verified').length;

  // Get verdict config
  const getVerdictConfig = () => {
    switch (verdict) {
      case 'verified':
        return {
          label: 'VERIFIED',
          bg: 'bg-emerald-500',
          text: 'text-white'
        };
      case 'partially_verified':
        return {
          label: 'PARTIALLY VERIFIED',
          bg: 'bg-amber-500',
          text: 'text-white'
        };
      default:
        return {
          label: 'UNVERIFIED',
          bg: 'bg-red-500',
          text: 'text-white'
        };
    }
  };

  const verdictConfig = getVerdictConfig();

  // Generate key findings from actual data
  const generateKeyFindings = () => {
    const findings = [];
    
    if (highCredSources > 0) {
      findings.push(`${highCredSources} high-credibility ${highCredSources === 1 ? 'source' : 'sources'} identified`);
    } else if (sources.length > 0) {
      findings.push('No high-credibility sources found');
    } else {
      findings.push('No sources retrieved');
    }

    if (claimAnalysis.length > 0) {
      findings.push(`${verifiedClaims} of ${claimAnalysis.length} ${claimAnalysis.length === 1 ? 'claim' : 'claims'} verified`);
    }

    if (flags.includes('risky_tone_detected')) {
      findings.push('Sensational language detected');
    }

    if (flags.includes('no_evidence_retrieved')) {
      findings.push('Insufficient evidence available');
    }

    return findings;
  };

  const keyFindings = generateKeyFindings();

  // Generate final assessment from actual verdict
  const getFinalAssessment = () => {
    if (verdict === 'verified' && confidence >= 0.7) {
      return 'Claims are well-supported by credible sources.';
    } else if (verdict === 'verified' && confidence < 0.7) {
      return 'Claims appear supported but require additional verification.';
    } else if (verdict === 'partially_verified') {
      return 'Only some claims are supported by available evidence.';
    } else if (sources.length === 0) {
      return 'No corroborating sources found.';
    } else {
      return 'Claims lack sufficient supporting evidence.';
    }
  };

  return (
    <div className="space-y-8 py-6">
      {/* VERDICT & CONFIDENCE */}
      <div className="flex items-start gap-8">
        <div className="flex-1">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
            Verdict
          </div>
          <div className={`inline-block px-4 py-2 rounded-lg ${verdictConfig.bg} ${verdictConfig.text} text-sm font-bold uppercase tracking-wide`}>
            {verdictConfig.label}
          </div>
        </div>
        
        <div className="flex-1">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
            Confidence
          </div>
          <div className="flex items-center gap-3">
            <div className="flex-1 h-3 bg-slate-200 rounded-full overflow-hidden">
              <motion.div
                className={`h-full ${
                  confidence >= 0.7 ? 'bg-emerald-500' :
                  confidence >= 0.4 ? 'bg-amber-500' :
                  'bg-red-500'
                }`}
                initial={{ width: 0 }}
                animate={{ width: `${confidence * 100}%` }}
                transition={{ duration: 1, ease: 'easeOut' }}
              />
            </div>
            <div className="text-xl font-bold text-slate-900 w-16 text-right">
              {Math.round(confidence * 100)}%
            </div>
          </div>
        </div>
      </div>

      {/* KEY FINDINGS */}
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
          Key Findings
        </div>
        <div className="space-y-2">
          {keyFindings.map((finding, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="flex items-start gap-2 text-sm text-slate-700"
            >
              <span className="text-slate-400 mt-0.5">•</span>
              <span>{finding}</span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* EVIDENCE SNAPSHOT */}
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
          Evidence Snapshot
        </div>
        <div className="grid grid-cols-3 gap-6">
          <div>
            <div className="text-2xl font-bold text-slate-900">{sources.length}</div>
            <div className="text-xs text-slate-600 uppercase tracking-wide">Total Sources</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-emerald-600">{highCredSources}</div>
            <div className="text-xs text-slate-600 uppercase tracking-wide">High Credibility</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">{claimAnalysis.length}</div>
            <div className="text-xs text-slate-600 uppercase tracking-wide">Claims Analyzed</div>
          </div>
        </div>
      </div>

      {/* FINAL ASSESSMENT */}
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
          Assessment
        </div>
        <div className="text-sm text-slate-700 leading-relaxed">
          {getFinalAssessment()}
        </div>
      </div>

      {/* CLAIMS OVERVIEW */}
      {claimAnalysis.length > 0 && (
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
            Claims ({claimAnalysis.length})
          </div>
          <div className="space-y-3">
            {claimAnalysis.map((claim, idx) => {
              const claimConfidence = claim.confidence || 0;
              const claimStatus = claim.status || 'unknown';
              
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="bg-white border border-slate-200 rounded-lg p-4"
                >
                  <div className="flex items-start gap-3 mb-2">
                    <div className="flex-shrink-0 w-6 h-6 bg-slate-900 text-white rounded text-xs font-bold flex items-center justify-center">
                      {idx + 1}
                    </div>
                    <div className="flex-1 text-sm text-slate-900">
                      {claim.claim}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 ml-9">
                    <div className={`text-xs font-bold px-2 py-1 rounded uppercase ${
                      claimStatus === 'verified' ? 'bg-emerald-100 text-emerald-700' :
                      claimStatus === 'partially_verified' ? 'bg-amber-100 text-amber-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {claimStatus.replace('_', ' ')}
                    </div>
                    <div className="text-xs text-slate-600">
                      {Math.round(claimConfidence * 100)}% confidence
                    </div>
                    <div className="text-xs text-slate-600">
                      {claim.evidence_count || 0} evidence
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default SummaryTab;
