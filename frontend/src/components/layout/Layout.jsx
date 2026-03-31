import React from 'react';
import Navbar from './Navbar';

/**
 * Main Layout Component
 * Wraps the entire application with navbar and container
 */
const Layout = ({ children, title, subtitle }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50">
      <Navbar title={title} subtitle={subtitle} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
};

export default Layout;
