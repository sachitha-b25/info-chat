import React from 'react';
import { motion } from 'framer-motion';

/**
 * Premium Card Component
 * Soft shadows, rounded corners, hover elevation with Framer Motion
 */
const Card = ({ 
  children, 
  className = '', 
  hover = false,
  onClick,
  gradient = false,
  animate = true
}) => {
  const baseClasses = 'bg-white rounded-2xl shadow-premium border border-slate-100';
  const gradientClasses = gradient ? 'bg-gradient-to-br from-white to-slate-50' : '';
  const clickableClasses = onClick ? 'cursor-pointer' : '';
  const hoverClasses = hover ? 'cursor-pointer' : '';

  // Use Framer Motion for hover animations
  if (animate && hover) {
    return (
      <motion.div 
        className={`${baseClasses} ${hoverClasses} ${gradientClasses} ${clickableClasses} ${className}`}
        onClick={onClick}
        whileHover={{ 
          y: -4,
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -4px rgba(0, 0, 0, 0.05)'
        }}
        whileTap={{ scale: 0.98 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div 
      className={`${baseClasses} ${hoverClasses} ${gradientClasses} ${clickableClasses} ${className} transition-all duration-300`}
      onClick={onClick}
    >
      {children}
    </div>
  );
};

export default Card;
