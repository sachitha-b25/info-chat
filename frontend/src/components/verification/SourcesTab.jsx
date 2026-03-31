import React, { useState } from 'react';
import { motion } from 'framer-motion';

const SourcesTab = ({ data }) => {
  const [expandedSources, setExpandedSources] = useState({});

  const toggleExpanded = (idx) => {
    setExpandedSources(prev => ({
      ...prev,
      [idx]: !prev[idx]
    }));
  };
  if (!data || !data.result) return null;

  const result = data.result;
  const sources = result.sources || [];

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

  const getCredibilityConfig = (level) => {
    switch (level) {
      case 'high':
        return {
          label: 'HIGH',
          bg: 'bg-emerald-100',
          text: 'text-emerald-700',
          border: 'border-emerald-200'
        };
      case 'medium':
        return {
          label: 'MEDIUM',
          bg: 'bg-blue-100',
          text: 'text-blue-700',
          border: 'border-blue-200'
        };
      default:
        return {
          label: 'STANDARD',
          bg: 'bg-slate-100',
          text: 'text-slate-700',
          border: 'border-slate-200'
        };
    }
  };

  const getDomainFromUrl = (url) => {
    if (!url) return 'Unknown Source';
    try {
      const domain = new URL(url).hostname.replace('www.', '');
      return domain;
    } catch {
      return 'Unknown Source';
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return null;
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
      });
    } catch {
      return null;
    }
  };

  if (sources.length === 0) {
    return (
      <div className="py-12 text-center text-slate-500">
        No sources retrieved
      </div>
    );
  }

  // Count successfully scraped articles
  const scrapedCount = sources.filter(s => s.scrape_success).length;
  const totalWordCount = sources.reduce((sum, s) => sum + (s.scraped_word_count || 0), 0);

  return (
    <div className="py-6">
      {/* Summary Stats Card */}
      <div className="mb-6 bg-gradient-to-r from-slate-50 to-slate-100 border border-slate-200 rounded-lg p-4">
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-slate-900">{sources.length}</div>
            <div className="text-xs text-slate-600 uppercase tracking-wide">Total Sources</div>
          </div>
          <div className="text-center border-x border-slate-300">
            <div className="text-2xl font-bold text-emerald-600">{scrapedCount}</div>
            <div className="text-xs text-slate-600 uppercase tracking-wide">Scraped</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{totalWordCount.toLocaleString()}</div>
            <div className="text-xs text-slate-600 uppercase tracking-wide">Total Words</div>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {sources.map((source, idx) => {
          const credibility = getSourceCredibility(source.url);
          const credConfig = getCredibilityConfig(credibility);
          const domain = getDomainFromUrl(source.url);
          const formattedDate = formatDate(source.date);

          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-white border border-slate-200 rounded-lg p-4 hover:border-slate-300 transition-colors"
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-slate-900 text-white rounded text-xs font-bold flex items-center justify-center">
                  {idx + 1}
                </div>
                
                <div className="flex-1 min-w-0">
                  {source.url ? (
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block group"
                    >
                      <div className="text-sm font-medium text-slate-900 group-hover:text-slate-700 mb-1 line-clamp-2">
                        {source.title || source.name || 'Untitled Source'}
                      </div>
                      <div className="text-xs text-slate-600 mb-2">
                        {domain}
                      </div>
                    </a>
                  ) : (
                    <>
                      <div className="text-sm font-medium text-slate-900 mb-1">
                        {source.title || source.name || 'Untitled Source'}
                      </div>
                      <div className="text-xs text-slate-600 mb-2">
                        {domain}
                      </div>
                    </>
                  )}
                  
                  {/* Scraped content preview */}
                  {source.scraped_content && (
                    <div className="mt-2 p-3 bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg border border-slate-200 shadow-sm">
                      <div className="flex items-center justify-between mb-2">
                        <div className="text-xs text-slate-700">
                          <span className="font-semibold">📄 Article Content</span>
                          {source.scraped_word_count && (
                            <span className="ml-2 px-2 py-0.5 bg-white text-slate-600 rounded text-[10px] font-medium">
                              {source.scraped_word_count} words
                            </span>
                          )}
                          {source.scrape_method && (
                            <span className="ml-2 px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-[10px] font-medium uppercase">
                              {source.scrape_method}
                            </span>
                          )}
                        </div>
                        <button
                          onClick={() => toggleExpanded(idx)}
                          className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                        >
                          {expandedSources[idx] ? '▲ Collapse' : '▼ Expand'}
                        </button>
                      </div>
                      
                      <div className={`text-xs text-slate-600 ${expandedSources[idx] ? '' : 'line-clamp-3'} leading-relaxed`}>
                        {source.scraped_content}
                      </div>
                      
                      <div className="mt-3 pt-3 border-t border-slate-200 flex items-center flex-wrap gap-3">
                        {source.scraped_author && (
                          <div className="flex items-center gap-1 text-xs text-slate-500">
                            <span className="font-medium">✍️ Author:</span>
                            <span>{source.scraped_author}</span>
                          </div>
                        )}
                        {source.image_count > 0 && (
                          <div className="flex items-center gap-1 text-xs text-slate-500">
                            <span>📷</span>
                            <span>{source.image_count} {source.image_count === 1 ? 'image' : 'images'}</span>
                          </div>
                        )}
                        {source.source_count > 0 && (
                          <div className="flex items-center gap-1 text-xs text-slate-500">
                            <span>🔗</span>
                            <span>{source.source_count} external {source.source_count === 1 ? 'link' : 'links'}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                  {!source.scrape_success && source.scrape_error && (
                    <div className="mt-2 p-2 bg-amber-50 rounded border border-amber-200">
                      <div className="text-xs text-amber-700">
                        ⚠️ Could not scrape content: {source.scrape_error}
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-2 flex-wrap mt-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${credConfig.bg} ${credConfig.text}`}>
                      {credConfig.label}
                    </span>
                    {formattedDate && (
                      <span className="text-xs text-slate-500">
                        {formattedDate}
                      </span>
                    )}
                  </div>
                </div>

                {source.url && (
                  <div className="flex-shrink-0">
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-slate-600 hover:text-slate-900"
                    >
                      →
                    </a>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default SourcesTab;
