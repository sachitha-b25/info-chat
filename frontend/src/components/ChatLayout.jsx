import { motion } from "framer-motion";
import {
  Shield,
  Search,
  History,
  BookOpen,
  Settings,
  Activity,
  ChevronRight,
  User,
  LogOut,
  HelpCircle
} from "lucide-react";

export default function ChatLayout({ children }) {
  const sidebarItems = [
    { icon: <Search size={18} />, label: "Analysis", active: true },
    { icon: <History size={18} />, label: "Reports" },
    { icon: <BookOpen size={18} />, label: "Intelligence" },
    { icon: <Activity size={18} />, label: "System Stat" },
  ];

  return (
    <div className="flex h-screen bg-[#F8FAFC] overflow-hidden font-sans selection:bg-primary-100 selection:text-primary-900">
      {/* Sidebar */}
      <aside className="w-64 glass-dark text-white flex flex-col z-50">
        <div className="p-6 flex items-center gap-3">
          <div className="p-2 bg-primary-600 rounded-xl shadow-lg shadow-primary-500/20">
            <Shield size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-white leading-none">INFO FORTRESS</h1>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">v2.0 Beta</p>
          </div>
        </div>

        <nav className="flex-1 px-4 mt-4 space-y-1">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] px-3 mb-4">Workspace</div>
          {sidebarItems.map((item, i) => (
            <button
              key={i}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${item.active
                  ? "bg-white/10 text-white"
                  : "text-slate-400 hover:text-white hover:bg-white/5"
                }`}
            >
              <span className={item.active ? "text-primary-400" : "text-slate-500 group-hover:text-slate-300"}>
                {item.icon}
              </span>
              {item.label}
              {item.active && <ChevronRight size={14} className="ml-auto text-primary-400" />}
            </button>
          ))}
        </nav>

        <div className="p-4 space-y-4">
          <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold text-slate-500 uppercase">System Integrity</span>
              <span className="text-[10px] font-bold text-emerald-400">98%</span>
            </div>
            <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 w-[98%]" />
            </div>
          </div>

          <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 transition-colors cursor-pointer group">
            <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center border border-white/10 overflow-hidden">
              <User size={16} className="text-slate-400 group-hover:text-white" />
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-xs font-bold text-white truncate">John Smith</p>
              <p className="text-[10px] text-slate-500 font-medium truncate">Senior Analyst</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main UI */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Top Header */}
        <header className="h-16 border-b border-slate-200 bg-white/80 backdrop-blur-md flex items-center justify-between px-8 z-10">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Active Workspace /</span>
            <span className="text-xs font-bold text-slate-900 uppercase tracking-widest">Forensic Content Analysis</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1 bg-emerald-50 rounded-full border border-emerald-100">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-[10px] font-bold text-emerald-700 tracking-wide uppercase">Real-time Node: Active</span>
            </div>
            <div className="h-8 w-px bg-slate-200" />
            <button className="p-2 text-slate-400 hover:text-slate-600 transition-colors">
              <Settings size={18} />
            </button>
            <button className="p-2 text-slate-400 hover:text-slate-600 transition-colors">
              <HelpCircle size={18} />
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto glacier-bg relative custom-scrollbar">
          <div className="max-w-[1600px] mx-auto p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
