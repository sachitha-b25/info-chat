import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const LoadingState = () => {
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    'Analyzing claim',
    'Retrieving & scraping sources',
    'Verifying evidence',
    'Generating findings summary (Ollama)',
    'Finalizing results',
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev + 1) % steps.length);
    }, 2200);

    return () => clearInterval(interval);
  }, [steps.length]);

  return (
    <div className="w-full max-w-3xl mx-auto py-8">
      <div className="bg-white border border-slate-200/80 rounded-2xl p-8 shadow-premium-md">
        <motion.div
          className="h-1.5 bg-slate-100 rounded-full overflow-hidden mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <motion.div
            className="h-full bg-gradient-to-r from-slate-800 to-indigo-600 rounded-full"
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{
              duration: 12,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        </motion.div>

        <div className="space-y-3">
          {steps.map((step, idx) => (
            <motion.div
              key={step}
              className="flex items-center gap-3"
              animate={{
                opacity: currentStep === idx ? 1 : 0.35,
                x: currentStep === idx ? 0 : -2,
              }}
              transition={{ duration: 0.25 }}
            >
              <div
                className={`w-2 h-2 rounded-full shrink-0 ${
                  currentStep === idx ? 'bg-indigo-600' : 'bg-slate-300'
                }`}
              />
              <span
                className={`text-sm ${
                  currentStep === idx
                    ? 'text-slate-900 font-medium'
                    : 'text-slate-500'
                }`}
              >
                {step}
              </span>
            </motion.div>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[1, 2, 3].map((item) => (
            <div key={item} className="animate-pulse space-y-2 p-3 rounded-xl bg-slate-50">
              <div className="h-3 bg-slate-200 rounded w-full" />
              <div className="h-3 bg-slate-200 rounded w-2/3" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LoadingState;
