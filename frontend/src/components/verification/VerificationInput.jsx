import React, { useState } from 'react';
import { motion } from 'framer-motion';

const VerificationInput = ({ onSubmit, isLoading }) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim() && !isLoading) {
      onSubmit(query.trim());
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      <form onSubmit={handleSubmit} className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          disabled={isLoading}
          placeholder="Enter claim or question..."
          className="w-full px-6 py-4 text-lg bg-white border-2 border-slate-300 rounded-xl focus:border-slate-900 focus:outline-none disabled:bg-slate-50 disabled:text-slate-400 transition-colors"
          autoFocus
        />
        <button
          type="submit"
          disabled={!query.trim() || isLoading}
          className="absolute right-2 top-1/2 -translate-y-1/2 px-6 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? 'Verifying...' : 'Verify'}
        </button>
      </form>
      <div className="mt-2 text-center text-xs text-slate-500">
        Press Enter to verify
      </div>
    </div>
  );
};

export default VerificationInput;
