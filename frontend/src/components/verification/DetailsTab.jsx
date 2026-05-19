import React from 'react';
import { motion } from 'framer-motion';

const DetailsTab = ({ data }) => {
  if (!data || !data.result) return null;

  const result = data.result;
  const fullState = data.full_state || {};
  const verdict = result.verdict || 'unknown';
  const confidence = result.confidence || 0;
  const sources = result.sources || [];
  const claimAnalysis = result.claim_analysis || [];
  const flags = result.flags || [];
  const evidenceCount = result.evidence_count || 0;
  
  // Get fetched article info if URL was used
  const fetchedArticle = fullState.fetched_article || null;
  const inputType = fullState.input_type || '';
  const sourceUrl = fullState.source_url || '';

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

  // Calculate source quality distribution
  const sourceQuality = {
    high: sources.filter(s => getSourceCredibility(s.url) === 'high').length,
    medium: sources.filter(s => getSourceCredibility(s.url) === 'medium').length,
    standard: sources.filter(s => getSourceCredibility(s.url) === 'standard').length
  };

  const verifiedClaims = claimAnalysis.filter(c => c.status === 'verified').length;
  const partialClaims = claimAnalysis.filter(c => c.status === 'partially_verified').length;
  const unverifiedClaims = claimAnalysis.filter(c => c.status !== 'verified' && c.status !== 'partially_verified').length;

  // Generate confidence reasoning based on actual data
  const getConfidenceReasoning = () => {
    const reasons = [];

    if (confidence >= 0.7) {
      if (sourceQuality.high > 0) {
        reasons.push(`High confidence supported by ${sourceQuality.high} high-credibility sources`);
      } else {
        reasons.push(`Confidence score is ${Math.round(confidence * 100)}% but lacks high-credibility sources`);
      }
    } else if (confidence >= 0.4) {
      reasons.push(`Moderate confidence (${Math.round(confidence * 100)}%) indicates mixed evidence`);
      if (partialClaims > 0) {
        reasons.push(`${partialClaims} claims have partial verification`);
      }
    } else {
      reasons.push(`Low confidence (${Math.round(confidence * 100)}%) due to insufficient evidence`);
      if (sourceQuality.high === 0) {
        reasons.push('No high-credibility sources identified');
      }
    }

    if (sources.length < 3) {
      reasons.push(`Limited source pool (${sources.length} total sources)`);
    }

    if (unverifiedClaims > 0) {
      reasons.push(`${unverifiedClaims} claims remain unverified`);
    }

    return reasons;
  };

  const confidenceReasons = getConfidenceReasoning();

  // Identify risk signals
  const getRiskSignals = () => {
    const risks = [];

    if (flags.includes('risky_tone_detected')) {
      risks.push({ type: 'Language', issue: 'Sensational or emotional language detected' });
    }

    if (flags.includes('no_evidence_retrieved')) {
      risks.push({ type: 'Evidence', issue: 'No corroborating evidence found' });
    }

    if (flags.includes('numeric_claim_present_check_needed')) {
      risks.push({ type: 'Claims', issue: 'Numeric claims require additional verification' });
    }

    if (sourceQuality.high === 0 && sources.length > 0) {
      risks.push({ type: 'Sources', issue: 'No high-credibility sources identified' });
    }

    if (unverifiedClaims > verifiedClaims && claimAnalysis.length > 0) {
      risks.push({ type: 'Verification', issue: 'Majority of claims unverified' });
    }

    if (confidence < 0.4) {
      risks.push({ type: 'Confidence', issue: 'Low confidence score indicates unreliable information' });
    }

    return risks;
  };

  const riskSignals = getRiskSignals();

  // Generate actionable recommendation
  const getRecommendation = () => {
    if (verdict === 'verified' && confidence >= 0.7 && sourceQuality.high > 0) {
      return 'Information is well-supported. Consider adding source citations for transparency.';
    } else if (verdict === 'verified' && sourceQuality.high === 0) {
      return 'Claims appear supported but lack high-credibility sources. Seek authoritative references.';
    } else if (verdict === 'partially_verified') {
      return 'Mixed evidence detected. Verify unconfirmed claims independently before use.';
    } else if (sources.length === 0) {
      return 'No supporting sources found. Do not publish without independent verification.';
    } else if (flags.includes('risky_tone_detected')) {
      return 'Revise language to remove sensational terms. Use neutral, factual wording.';
    } else {
      return 'Insufficient evidence to support claims. Additional research required before publishing.';
    }
  };

  const recommendation = getRecommendation();

  return (
    <div className="space-y-8 py-6">
      {/* URL FETCH DETAILS (if URL was used) */}
      {inputType === 'url' && fetchedArticle && (
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
            URL Fetch Details
          </div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-slate-200 rounded-lg p-4 space-y-4"
          >
            <div>
              <div className="text-xs font-bold text-slate-600 uppercase tracking-wide mb-2">
                Source URL
              </div>
              <a 
                href={sourceUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-sm text-blue-600 hover:text-blue-800 break-all"
              >
                {sourceUrl}
              </a>
            </div>
            <div>
              <div className="text-xs font-bold text-slate-600 uppercase tracking-wide mb-2">
                Article Title
              </div>
              <div className="text-sm text-slate-900">{fetchedArticle.title || 'Untitled'}</div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <div className="text-xs text-slate-600 uppercase tracking-wide mb-1">Word Count</div>
                <div className="text-lg font-bold text-slate-900">{fetchedArticle.word_count || 0}</div>
              </div>
              <div>
                <div className="text-xs text-slate-600 uppercase tracking-wide mb-1">Fetch Method</div>
                <div className="text-lg font-bold text-slate-900 capitalize">{fetchedArticle.method_used || 'N/A'}</div>
              </div>
              <div>
                <div className="text-xs text-slate-600 uppercase tracking-wide mb-1">External Sources</div>
                <div className="text-lg font-bold text-slate-900">{fetchedArticle.source_count || 0}</div>
              </div>
            </div>
            {fetchedArticle.author && (
              <div>
                <div className="text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">
                  Author
                </div>
                <div className="text-sm text-slate-900">{fetchedArticle.author}</div>
              </div>
            )}
            {fetchedArticle.published_date && (
              <div>
                <div className="text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">
                  Published Date
                </div>
                <div className="text-sm text-slate-900">{fetchedArticle.published_date}</div>
              </div>
            )}
            {fetchedArticle.description && (
              <div>
                <div className="text-xs font-bold text-slate-600 uppercase tracking-wide mb-1">
                  Description
                </div>
                <div className="text-sm text-slate-700 italic">{fetchedArticle.description}</div>
              </div>
            )}
            <div className="flex items-center gap-2 text-xs">
              <span className={`px-2 py-1 rounded ${
                fetchedArticle.fetch_success !== false ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
              } font-bold`}>
                {fetchedArticle.fetch_success !== false ? '✓ Fetch Successful' : '✗ Fetch Failed'}
              </span>
            </div>
          </motion.div>
        </div>
      )}

      {/* METRICS GRID */}
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-4">
          System Metrics
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-slate-200 rounded-lg p-4"
          >
            <div className="text-2xl font-bold text-slate-900">{claimAnalysis.length}</div>
            <div className="text-xs text-slate-600 uppercase tracking-wide mt-1">Total Claims</div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="bg-white border border-slate-200 rounded-lg p-4"
          >
            <div className="text-2xl font-bold text-emerald-600">{verifiedClaims}</div>
            <div className="text-xs text-slate-600 uppercase tracking-wide mt-1">Verified Claims</div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white border border-slate-200 rounded-lg p-4"
          >
            <div className="text-2xl font-bold text-slate-900">{sources.length}</div>
            <div className="text-xs text-slate-600 uppercase tracking-wide mt-1">Total Sources</div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-white border border-slate-200 rounded-lg p-4"
          >
            <div className="text-2xl font-bold text-slate-900">{Math.round(confidence * 100)}%</div>
            <div className="text-xs text-slate-600 uppercase tracking-wide mt-1">Confidence</div>
          </motion.div>
        </div>
      </div>

      {/* CONFIDENCE REASONING */}
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
          Confidence Analysis
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-2">
          {confidenceReasons.map((reason, idx) => (
            <div key={idx} className="flex items-start gap-2 text-sm text-slate-700">
              <span className="text-slate-400 mt-0.5">•</span>
              <span>{reason}</span>
            </div>
          ))}
        </div>
      </div>

      {/* SOURCE QUALITY DISTRIBUTION */}
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
          Source Quality Distribution
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-700">High Credibility</span>
              <span className="text-sm font-bold text-emerald-600">{sourceQuality.high}</span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-emerald-500"
                initial={{ width: 0 }}
                animate={{ 
                  width: sources.length > 0 
                    ? `${(sourceQuality.high / sources.length) * 100}%` 
                    : '0%' 
                }}
                transition={{ duration: 0.8 }}
              />
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-700">Medium Credibility</span>
              <span className="text-sm font-bold text-blue-600">{sourceQuality.medium}</span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-blue-500"
                initial={{ width: 0 }}
                animate={{ 
                  width: sources.length > 0 
                    ? `${(sourceQuality.medium / sources.length) * 100}%` 
                    : '0%' 
                }}
                transition={{ duration: 0.8, delay: 0.1 }}
              />
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-700">Standard Credibility</span>
              <span className="text-sm font-bold text-slate-600">{sourceQuality.standard}</span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-slate-400"
                initial={{ width: 0 }}
                animate={{ 
                  width: sources.length > 0 
                    ? `${(sourceQuality.standard / sources.length) * 100}%` 
                    : '0%' 
                }}
                transition={{ duration: 0.8, delay: 0.2 }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* PROCESSING INSIGHTS */}
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
          Processing Insights
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-slate-600">Sources Analyzed:</span>
              <span className="ml-2 font-bold text-slate-900">{sources.length}</span>
            </div>
            <div>
              <span className="text-slate-600">Evidence Matched:</span>
              <span className="ml-2 font-bold text-slate-900">{evidenceCount}</span>
            </div>
            <div>
              <span className="text-slate-600">Claims Extracted:</span>
              <span className="ml-2 font-bold text-slate-900">{claimAnalysis.length}</span>
            </div>
            <div>
              <span className="text-slate-600">System Flags:</span>
              <span className="ml-2 font-bold text-slate-900">{flags.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* RISK SIGNALS */}
      {riskSignals.length > 0 && (
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
            Risk Signals
          </div>
          <div className="space-y-2">
            {riskSignals.map((risk, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-amber-50 border border-amber-200 rounded-lg p-3"
              >
                <div className="flex items-start gap-2">
                  <span className="text-amber-600 font-bold">⚠</span>
                  <div className="flex-1">
                    <div className="text-xs font-bold text-amber-900 uppercase tracking-wide mb-1">
                      {risk.type}
                    </div>
                    <div className="text-sm text-amber-800">
                      {risk.issue}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* ACTIONABLE RECOMMENDATION */}
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
          Recommendation
        </div>
        <div className="bg-slate-900 text-white rounded-lg p-4">
          <div className="text-sm leading-relaxed">
            {recommendation}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetailsTab;
