import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Tabs from '../common/Tabs';
import SummaryTab from './SummaryTab';
import BreakdownTab from './BreakdownTab';
import SourcesTab from './SourcesTab';
import DetailsTab from './DetailsTab';

/**
 * Verification Results Component
 * Main container for displaying verification results with tabs
 * Passes raw backend data directly to tab components
 */
const VerificationResults = ({ data }) => {
  const [activeTab, setActiveTab] = useState('summary');

  // Debug: Log the received data
  console.log('VerificationResults received data:', data);

  if (!data || !data.result) {
    console.log('No data or result found:', { data });
    return null;
  }

  const result = data.result;
  console.log('Result structure:', result);

  const tabs = [
    {
      id: 'summary',
      label: 'Summary'
    },
    {
      id: 'breakdown',
      label: 'Breakdown'
    },
    {
      id: 'sources',
      label: 'Sources',
      badge: (result.sources || []).length || 0
    },
    {
      id: 'details',
      label: 'Details'
    }
  ];

  // Animation variants for staggered entry
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: [0.16, 1, 0.3, 1]
      }
    }
  };

  return (
    <motion.div 
      className="space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Tab Navigation */}
      <motion.div 
        className="flex justify-center"
        variants={itemVariants}
      >
        <Tabs 
          tabs={tabs} 
          activeTab={activeTab}
          onChange={setActiveTab}
        />
      </motion.div>

      {/* Tab Content with fade transition - Pass raw backend data */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      >
        {activeTab === 'summary' && <SummaryTab data={data} />}
        {activeTab === 'breakdown' && <BreakdownTab data={data} />}
        {activeTab === 'sources' && <SourcesTab data={data} />}
        {activeTab === 'details' && <DetailsTab data={data} />}
      </motion.div>
    </motion.div>
  );
};

export default VerificationResults;
