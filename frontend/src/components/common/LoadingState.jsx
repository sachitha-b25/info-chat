import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const LoadingState = () => {
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    'Analyzing claim',
    'Retrieving sources',
    'Calculating confidence'
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev + 1) % steps.length);
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full max-w-2xl mx-auto py-12">
      <div className="bg-white border border-slate-200 rounded-xl p-8">
        {/* Animated Progress Bar */}
        <div className="mb-8">
          <div className="h-1 bg-slate-200 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-slate-900"
              initial={{ width: '0%' }}
              animate={{ width: '100%' }}
              transition={{
                duration: 6,
                repeat: Infinity,
                ease: 'linear'
              }}
            />
          </div>
        </div>

        {/* Steps */}
        <div className="space-y-4">
          {steps.map((step, idx) => (
            <motion.div
              key={idx}
              className="flex items-center gap-3"
              initial={{ opacity: 0.3 }}
              animate={{
                opacity: currentStep === idx ? 1 : 0.3
              }}
              transition={{ duration: 0.3 }}
            >
              <div
                className={`w-2 h-2 rounded-full ${
                  currentStep === idx ? 'bg-slate-900' : 'bg-slate-300'
                }`}
              />
              <div
                className={`text-sm ${
                  currentStep === idx
                    ? 'text-slate-900 font-medium'
                    : 'text-slate-500'
                }`}
              >
                {step}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Skeleton Loaders */}
        <div className="mt-8 space-y-3">
          {[1, 2, 3].map((item) => (
            <div key={item} className="animate-pulse">
              <div className="h-4 bg-slate-200 rounded w-full mb-2" />
              <div className="h-4 bg-slate-200 rounded w-3/4" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LoadingState;
