import React from 'react';

/**
 * Premium Pill-Style Segmented Control
 * Smooth animated indicator, clean minimal design
 */
const Tabs = ({ tabs, activeTab, onChange }) => {
  return (
    <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-full">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={`
              relative px-5 py-2.5 text-sm font-medium rounded-full
              transition-all duration-200 whitespace-nowrap
              ${isActive 
                ? 'text-slate-900 bg-white shadow-premium' 
                : 'text-slate-600 hover:text-slate-900'
              }
            `}
          >
            <span className="relative z-10 flex items-center gap-2">
              {tab.icon && (
                <span className={`transition-transform duration-200 ${isActive ? 'scale-110' : ''}`}>
                  {tab.icon}
                </span>
              )}
              <span>{tab.label}</span>
              {tab.badge !== undefined && tab.badge !== null && (
                <span 
                  className={`
                    inline-flex items-center justify-center min-w-[20px] h-5 px-1.5
                    text-xs font-semibold rounded-full transition-all duration-200
                    ${isActive 
                      ? 'bg-[#2563EB] text-white' 
                      : 'bg-slate-200 text-slate-600'
                    }
                  `}
                >
                  {tab.badge}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default Tabs;
