import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Tabs from '../common/Tabs';
import SummaryTab from './SummaryTab';
import BreakdownTab from './BreakdownTab';
import SourcesTab from './SourcesTab';
import DetailsTab from './DetailsTab';

const VerificationResults = ({ data }) => {
  const [activeTab, setActiveTab] = useState('summary');

  if (!data || !data.result) return null;

  const result = data.result;

  const tabs = [
    { id: 'summary', label: 'Summary' },
    { id: 'breakdown', label: 'Breakdown' },
    {
      id: 'sources',
      label: 'Sources',
      badge: (result.sources || []).length || 0,
    },
    { id: 'details', label: 'Details' },
  ];

  return (
    <motion.div
      className="w-full"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Header strip */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Verification results
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Analysis complete · review summary, sources, and breakdown
          </p>
        </div>
        <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
      </div>

      {/* Tab panel */}
      <motion.div
        className="bg-white/80 backdrop-blur-sm border border-slate-200/80 rounded-2xl shadow-premium-lg p-5 sm:p-6 lg:p-8 min-h-[480px]"
        layout
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
          >
            {activeTab === 'summary' && <SummaryTab data={data} />}
            {activeTab === 'breakdown' && <BreakdownTab data={data} />}
            {activeTab === 'sources' && <SourcesTab data={data} />}
            {activeTab === 'details' && <DetailsTab data={data} />}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
};

export default VerificationResults;
