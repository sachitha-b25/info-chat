import React from 'react';
import { motion } from 'framer-motion';

const SectionHeader = ({ title, subtitle }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    className="mb-3"
  >
    <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-500">
      {title}
    </h3>
    {subtitle && (
      <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
    )}
  </motion.div>
);

const StatCard = ({ label, value, accent, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-sm"
  >
    <motion.div
      className={`text-2xl sm:text-3xl font-bold tabular-nums ${accent || 'text-slate-900'}`}
      initial={{ scale: 0.9 }}
      animate={{ scale: 1 }}
      transition={{ delay: delay + 0.1, type: 'spring', stiffness: 200 }}
    >
      {value}
    </motion.div>
    <motion.div
      className="text-[11px] font-medium text-slate-500 uppercase tracking-wide mt-1"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: delay + 0.15 }}
    >
      {label}
    </motion.div>
  </motion.div>
);

const SummaryTab = ({ data }) => {
  if (!data || !data.result) return null;

  const result = data.result;
  const fullState = data.full_state || {};
  const verdict = result.verdict || 'unknown';
  const confidence = result.confidence || 0;
  const sources = result.sources || [];
  const claimAnalysis = result.claim_analysis || [];
  const flags = result.flags || [];

  const fetchedArticle = fullState.fetched_article || null;
  const inputType = fullState.input_type || '';
  const sourceUrl = fullState.source_url || '';

  const findingsSummary = result.findings_summary || '';
  const findingsMeta = result.findings_summary_meta || {};

  const getSourceCredibility = (url) => {
    if (!url) return 'low';
    const urlLower = url.toLowerCase();
    if (
      urlLower.includes('reuters') ||
      urlLower.includes('ap.org') ||
      urlLower.includes('bbc') ||
      urlLower.includes('.gov') ||
      urlLower.includes('.edu')
    ) {
      return 'high';
    }
    if (
      urlLower.includes('cnn') ||
      urlLower.includes('nytimes') ||
      urlLower.includes('guardian') ||
      urlLower.includes('wsj')
    ) {
      return 'medium';
    }
    return 'low';
  };

  const highCredSources = sources.filter(
    (s) => getSourceCredibility(s.url) === 'high'
  ).length;
  const verifiedClaims = claimAnalysis.filter(
    (c) => c.status === 'verified'
  ).length;

  const getVerdictConfig = () => {
    switch (verdict) {
      case 'verified':
        return { label: 'Verified', bg: 'bg-emerald-500', ring: 'ring-emerald-500/20' };
      case 'partially_verified':
        return { label: 'Partially Verified', bg: 'bg-amber-500', ring: 'ring-amber-500/20' };
      default:
        return { label: 'Unverified', bg: 'bg-red-500', ring: 'ring-red-500/20' };
    }
  };

  const verdictConfig = getVerdictConfig();
  const confidencePct = Math.round(confidence * 100);

  const generateKeyFindings = () => {
    const findings = [];
    if (highCredSources > 0) {
      findings.push(
        `${highCredSources} high-credibility source${highCredSources === 1 ? '' : 's'}`
      );
    } else if (sources.length > 0) {
      findings.push('No high-credibility sources found');
    } else {
      findings.push('No sources retrieved');
    }
    if (claimAnalysis.length > 0) {
      findings.push(
        `${verifiedClaims} of ${claimAnalysis.length} claims verified`
      );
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

  const getFinalAssessment = () => {
    if (verdict === 'verified' && confidence >= 0.7) {
      return 'Claims are well-supported by credible sources.';
    }
    if (verdict === 'verified' && confidence < 0.7) {
      return 'Claims appear supported but require additional verification.';
    }
    if (verdict === 'partially_verified') {
      return 'Only some claims are supported by available evidence.';
    }
    if (sources.length === 0) {
      return 'No corroborating sources found.';
    }
    return 'Claims lack sufficient supporting evidence.';
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 lg:gap-6">
      {/* Left column: verdict + metrics + findings list */}
      <motion.div
        className="xl:col-span-5 space-y-5"
        initial={{ opacity: 0, x: -12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.35 }}
      >
        {/* Verdict + confidence */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div
            className={`bg-white border border-slate-200/80 rounded-xl p-5 shadow-sm ring-4 ${verdictConfig.ring}`}
          >
            <SectionHeader title="Verdict" />
            <span
              className={`inline-flex items-center px-4 py-2 rounded-lg ${verdictConfig.bg} text-white text-sm font-bold`}
            >
              {verdictConfig.label}
            </span>
          </div>

          <motion.div
            className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-sm"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.05 }}
          >
            <SectionHeader title="Confidence" />
            <motion.div
              className="flex items-end gap-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              <motion.span
                className="text-3xl font-bold text-slate-900 tabular-nums"
                key={confidencePct}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {confidencePct}%
              </motion.span>
            </motion.div>
            <div className="mt-3 h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${
                  confidence >= 0.7
                    ? 'bg-emerald-500'
                    : confidence >= 0.4
                      ? 'bg-amber-500'
                      : 'bg-red-500'
                }`}
                initial={{ width: 0 }}
                animate={{ width: `${confidence * 100}%` }}
                transition={{ duration: 0.9, ease: 'easeOut' }}
              />
            </div>
          </motion.div>
        </div>

        {/* Evidence stats */}
        <div className="grid grid-cols-3 gap-3">
          <StatCard label="Sources" value={sources.length} delay={0.1} />
          <StatCard
            label="High cred."
            value={highCredSources}
            accent="text-emerald-600"
            delay={0.15}
          />
          <StatCard label="Claims" value={claimAnalysis.length} delay={0.2} />
        </div>

        {/* Article source (URL input) */}
        {inputType === 'url' && fetchedArticle && (
          <motion.div
            className="bg-blue-50/80 border border-blue-200/60 rounded-xl p-4"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <SectionHeader title="Article source" />
            <p className="text-sm font-semibold text-slate-900 leading-snug">
              {fetchedArticle.title || 'Untitled'}
            </p>
            {sourceUrl && (
              <a
                href={sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-600 hover:underline mt-1 block truncate"
              >
                {sourceUrl}
              </a>
            )}
            <motion.div
              className="flex flex-wrap gap-3 mt-3 text-xs text-slate-600"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              {fetchedArticle.word_count > 0 && (
                <span>
                  <strong className="text-slate-800">{fetchedArticle.word_count}</strong>{' '}
                  words
                </span>
              )}
              {fetchedArticle.author && (
                <span>By {fetchedArticle.author}</span>
              )}
            </motion.div>
          </motion.div>
        )}

        {/* Key findings + assessment */}
        <div className="grid grid-cols-1 gap-4">
          <motion.div
            className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-sm"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
          >
            <SectionHeader title="Key findings" />
            <ul className="space-y-2">
              {keyFindings.map((finding, idx) => (
                <motion.li
                  key={idx}
                  className="flex gap-2 text-sm text-slate-700"
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.06 }}
                >
                  <span className="text-slate-300 shrink-0">•</span>
                  <span>{finding}</span>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            className="bg-slate-900 text-white rounded-xl p-4"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 }}
          >
            <SectionHeader title="Assessment" />
            <p className="text-sm leading-relaxed text-slate-200">
              {getFinalAssessment()}
            </p>
          </motion.div>
        </div>
      </motion.div>

      {/* Right column: LLM summary + claims */}
      <motion.div
        className="xl:col-span-7 space-y-5"
        initial={{ opacity: 0, x: 12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.35, delay: 0.05 }}
      >
        {/* Article findings summary (Ollama) */}
        <motion.div
          className="bg-gradient-to-br from-indigo-50 via-white to-slate-50 border border-indigo-200/60 rounded-xl p-5 shadow-sm"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
            <div>
              <SectionHeader
                title="Article findings summary"
                subtitle="Generated from extracted article text via local Ollama — factual only, no assumptions"
              />
            </div>
            {findingsMeta.success && (
              <motion.span
                className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-indigo-700 bg-indigo-100/80 px-2.5 py-1 rounded-full"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live · {findingsMeta.word_count || 0} words
                {findingsMeta.model && ` · ${findingsMeta.model}`}
              </motion.span>
            )}
          </div>

          {findingsSummary ? (
            <motion.p
              className="text-sm text-slate-800 leading-relaxed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4 }}
            >
              {findingsSummary}
            </motion.p>
          ) : (
            <div className="rounded-lg bg-white/60 border border-dashed border-slate-200 px-4 py-6 text-center">
              <p className="text-sm text-slate-600">
                {findingsMeta.error ||
                  'No summary available. Ensure Ollama is running and articles were scraped successfully.'}
              </p>
              {findingsMeta.sources_included > 0 && (
                <p className="text-xs text-slate-400 mt-2">
                  {findingsMeta.sources_included} source
                  {findingsMeta.sources_included === 1 ? '' : 's'} processed
                </p>
              )}
            </div>
          )}

          {findingsMeta.sources_included > 0 && findingsSummary && (
            <p className="text-[11px] text-slate-400 mt-3">
              Based on {findingsMeta.sources_included} article
              {findingsMeta.sources_included === 1 ? '' : 's'} · max 200 words
            </p>
          )}
        </motion.div>

        {/* Claims */}
        {claimAnalysis.length > 0 && (
          <motion.div
            className="bg-white border border-slate-200/80 rounded-xl shadow-sm overflow-hidden"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <motion.div
              className="px-5 py-3 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <SectionHeader title={`Claims (${claimAnalysis.length})`} />
            </motion.div>
            <div className="max-h-[420px] overflow-y-auto divide-y divide-slate-100">
              {claimAnalysis.map((claim, idx) => {
                const claimStatus = claim.status || 'unknown';
                const claimConfidence = claim.confidence || 0;
                return (
                  <motion.div
                    key={idx}
                    className="px-5 py-4 hover:bg-slate-50/50 transition-colors"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.04 }}
                  >
                    <motion.div
                      className="flex gap-3"
                      whileHover={{ x: 2 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                    >
                      <span className="shrink-0 w-7 h-7 rounded-lg bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-slate-900 leading-snug">
                          {claim.claim}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                              claimStatus === 'verified'
                                ? 'bg-emerald-100 text-emerald-800'
                                : claimStatus === 'partially_verified'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {claimStatus.replace(/_/g, ' ')}
                          </span>
                          <span className="text-xs text-slate-500">
                            {Math.round(claimConfidence * 100)}% confidence
                          </span>
                          <span className="text-xs text-slate-400">
                            {claim.evidence_count || 0} evidence
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

export default SummaryTab;
