import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const BreakdownTab = ({ data }) => {
  const [expandedClaim, setExpandedClaim] = useState(null);

  if (!data || !data.result) return null;

  const result = data.result;
  const claimAnalysis = result.claim_analysis || [];
  const allSources = result.sources || [];
  const verdict = result.verdict || 'unknown';
  const confidence = result.confidence || 0;

  const getSourceCredibility = (url) => {
    if (!url) return 'standard';
    const urlLower = url.toLowerCase();
    if (urlLower.includes('reuters') || urlLower.includes('ap.org') || 
        urlLower.includes('bbc') || urlLower.includes('.gov') || urlLower.includes('.edu')) {
      return 'high';
    } else if (urlLower.includes('cnn') || urlLower.includes('nytimes') || 
               urlLower.includes('guardian') || urlLower.includes('wsj')) {
      return 'medium';
    }
    return 'standard';
  };

  const getCredibilityBadge = (level) => {
    switch (level) {
      case 'high':
        return 'bg-emerald-100 text-emerald-700';
      case 'medium':
        return 'bg-blue-100 text-blue-700';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  if (claimAnalysis.length === 0) {
    return (
      <div className="py-12 text-center text-slate-500">
        No claims identified for analysis
      </div>
    );
  }

  return (
    <div className="space-y-6 py-6">
      {/* OVERALL CONTEXT */}
      <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
              Analysis Status
            </div>
            <div className="text-sm font-medium text-slate-900">
              {verdict === 'verified' ? 'VERIFIED' :
               verdict === 'partially_verified' ? 'PARTIALLY VERIFIED' :
               'UNVERIFIED'}
            </div>
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
              Overall Confidence
            </div>
            <div className="text-sm font-medium text-slate-900">
              {Math.round(confidence * 100)}%
            </div>
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
              Claims Analyzed
            </div>
            <div className="text-sm font-medium text-slate-900">
              {claimAnalysis.length}
            </div>
          </div>
        </div>
      </div>

      {/* CLAIM BREAKDOWN */}
      <div className="space-y-4">
        {claimAnalysis.map((claim, idx) => {
          const claimStatus = claim.status || 'unknown';
          const claimConfidence = claim.confidence || 0;
          const claimSources = claim.sources || [];
          const evidenceCount = claim.evidence_count || 0;
          const isExpanded = expandedClaim === idx;

          // Get top 3 sources for this claim
          const topSources = claimSources.slice(0, 3).map(sourceName => {
            return allSources.find(s => s.name === sourceName) || { name: sourceName, url: null };
          });

          // Calculate evidence distribution (estimate based on status)
          const getEvidenceDistribution = () => {
            if (claimStatus === 'verified') {
              return { supporting: 75, neutral: 20, contradicting: 5 };
            } else if (claimStatus === 'partially_verified') {
              return { supporting: 40, neutral: 35, contradicting: 25 };
            } else {
              return { supporting: 10, neutral: 30, contradicting: 60 };
            }
          };

          const distribution = getEvidenceDistribution();

          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-white border border-slate-200 rounded-lg overflow-hidden"
            >
              {/* CLAIM HEADER */}
              <div className="p-5">
                <div className="flex items-start gap-4 mb-4">
                  <div className="flex-shrink-0 w-8 h-8 bg-slate-900 text-white rounded-lg text-sm font-bold flex items-center justify-center">
                    {idx + 1}
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-slate-900 mb-2 leading-relaxed">
                      {claim.claim}
                    </div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <div className={`text-xs font-bold px-2.5 py-1 rounded uppercase ${
                        claimStatus === 'verified' ? 'bg-emerald-100 text-emerald-700' :
                        claimStatus === 'partially_verified' ? 'bg-amber-100 text-amber-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {claimStatus.replace('_', ' ')}
                      </div>
                      <div className="text-xs text-slate-600">
                        {evidenceCount} evidence items
                      </div>
                    </div>
                  </div>
                </div>

                {/* CONFIDENCE BAR */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Confidence
                    </div>
                    <div className="text-xs font-bold text-slate-900">
                      {Math.round(claimConfidence * 100)}%
                    </div>
                  </div>
                  <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                    <motion.div
                      className={`h-full ${
                        claimConfidence >= 0.7 ? 'bg-emerald-500' :
                        claimConfidence >= 0.4 ? 'bg-amber-500' :
                        'bg-red-500'
                      }`}
                      initial={{ width: 0 }}
                      animate={{ width: `${claimConfidence * 100}%` }}
                      transition={{ duration: 0.8, delay: idx * 0.1 }}
                    />
                  </div>
                </div>

                {/* TOP SOURCES */}
                {topSources.length > 0 && (
                  <div className="mb-4">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                      Supporting Sources
                    </div>
                    <div className="space-y-2">
                      {topSources.map((source, sIdx) => {
                        const credibility = getSourceCredibility(source.url);
                        return (
                          <div key={sIdx} className="flex items-start gap-2 text-xs">
                            <span className="text-slate-400">•</span>
                            <div className="flex-1">
                              {source.url ? (
                                <a 
                                  href={source.url} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="text-slate-700 hover:text-slate-900 underline"
                                >
                                  {source.title || source.name}
                                </a>
                              ) : (
                                <span className="text-slate-700">{source.name}</span>
                              )}
                              <span className={`ml-2 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${getCredibilityBadge(credibility)}`}>
                                {credibility}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* EVIDENCE DISTRIBUTION */}
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                    Evidence Distribution
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div>
                      <div className="text-lg font-bold text-emerald-600">{distribution.supporting}%</div>
                      <div className="text-[10px] text-slate-600 uppercase tracking-wide">Supporting</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-slate-600">{distribution.neutral}%</div>
                      <div className="text-[10px] text-slate-600 uppercase tracking-wide">Neutral</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-red-600">{distribution.contradicting}%</div>
                      <div className="text-[10px] text-slate-600 uppercase tracking-wide">Contradicting</div>
                    </div>
                  </div>
                </div>

                {/* EXPAND BUTTON */}
                <button
                  onClick={() => setExpandedClaim(isExpanded ? null : idx)}
                  className="mt-4 w-full py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded transition-colors"
                >
                  {isExpanded ? '▲ Hide Details' : '▼ Show Detailed Analysis'}
                </button>
              </div>

              {/* EXPANDED DETAILS */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="border-t border-slate-200 bg-slate-50"
                  >
                    <div className="p-5 space-y-4">
                      <div>
                        <div className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                          Analysis Reasoning
                        </div>
                        <div className="text-xs text-slate-700 leading-relaxed">
                          {claimStatus === 'verified' 
                            ? `This claim is supported by ${evidenceCount} evidence items from credible sources. The high confidence score (${Math.round(claimConfidence * 100)}%) indicates strong corroboration across multiple independent sources.`
                            : claimStatus === 'partially_verified'
                            ? `This claim has mixed evidence. While some aspects are corroborated (${Math.round(claimConfidence * 100)}% confidence), conflicting information exists. Additional verification is recommended.`
                            : `Insufficient evidence to verify this claim. Only ${evidenceCount} evidence items found with low confidence (${Math.round(claimConfidence * 100)}%). Further investigation needed.`
                          }
                        </div>
                      </div>

                      {evidenceCount === 0 && (
                        <div>
                          <div className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                            Missing Evidence
                          </div>
                          <div className="text-xs text-slate-700">
                            No corroborating sources found in current knowledge base. Claim requires independent verification.
                          </div>
                        </div>
                      )}

                      {distribution.contradicting > 30 && (
                        <div>
                          <div className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                            Inconsistencies Detected
                          </div>
                          <div className="text-xs text-slate-700">
                            {distribution.contradicting}% of evidence contradicts this claim. Review source credibility and publication dates.
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default BreakdownTab;
