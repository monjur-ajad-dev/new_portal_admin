'use client';

import { motion } from 'framer-motion';
import { 
    Users, 
    FileText, 
    Eye, 
    TrendingUp, 
    ArrowUpRight, 
    BarChart3,
    Clock,
    CheckCircle2
} from 'lucide-react';

const STATS = [
    { name: 'Total Articles', value: '1,248', icon: FileText, change: '+12.5%', color: 'blue' },
    { name: 'Active Readers', value: '45.2K', icon: Eye, change: '+8.2%', color: 'indigo' },
    { name: 'User Growth', value: '12.8%', icon: TrendingUp, change: '+2.4%', color: 'emerald' },
    { name: 'New Comments', value: '840', icon: MessageSquare, change: '+18.1%', color: 'amber' },
];

import { MessageSquare } from 'lucide-react';

export default function DashboardPage() {
    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-5 duration-1000">
            {/* Hero welcome */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">Overview</h1>
                    <p className="text-slate-400 mt-1">Here is what's happening across your portal today</p>
                </div>
                <div className="flex items-center gap-3">
                    <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl transition-all border border-slate-700 font-medium">Export Report</button>
                    <button className="btn-primary flex items-center gap-2">
                        <TrendingUp size={18} />
                        <span>Update All</span>
                    </button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {STATS.map((stat, i) => (
                    <motion.div 
                        key={stat.name}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="glass p-6 rounded-[1.5rem] group hover:border-blue-500/50 transition-all duration-300 shadow-xl"
                    >
                        <div className="flex items-start justify-between mb-4">
                            <div className={`p-3 rounded-2xl bg-${stat.color}-500/10 text-${stat.color}-500 group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-${stat.color}-500/10`}>
                                <stat.icon size={24} />
                            </div>
                            <div className="flex items-center gap-1 text-emerald-400 text-xs font-bold px-2 py-1 bg-emerald-500/10 rounded-full">
                                <ArrowUpRight size={14} />
                                <span>{stat.change}</span>
                            </div>
                        </div>
                        <h3 className="text-slate-400 text-sm font-medium">{stat.name}</h3>
                        <p className="text-2xl font-bold text-white mt-1 group-hover:text-blue-400 transition-colors">{stat.value}</p>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Activity */}
                <div className="lg:col-span-2 glass p-8 rounded-[2rem] shadow-2xl overflow-hidden relative group">
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-blue-600/10 text-blue-500">
                                <BarChart3 size={20} />
                            </div>
                            <h3 className="text-xl font-bold">News Distribution</h3>
                        </div>
                        <select className="bg-slate-900 border border-slate-700 text-slate-300 text-sm rounded-lg px-2 py-1 outline-none">
                            <option>Last 7 days</option>
                            <option>Last 30 days</option>
                        </select>
                    </div>
                    
                    <div className="h-64 flex items-end justify-between gap-2">
                        {[45, 60, 35, 80, 55, 90, 70].map((h, i) => (
                            <motion.div 
                                key={i}
                                initial={{ height: 0 }}
                                animate={{ height: `${h}%` }}
                                transition={{ duration: 1, delay: i * 0.1 }}
                                className="flex-1 bg-gradient-to-t from-blue-600 to-violet-600 rounded-t-lg group-hover:from-blue-500 group-hover:to-violet-500 transition-all duration-500 relative"
                            >
                                <div className="absolute -top-8 left-1/2 -translate-x-1/2 text-[10px] font-mono text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                    {h*10}k
                                </div>
                            </motion.div>
                        ))}
                    </div>
                    <div className="flex justify-between mt-4 text-[10px] text-slate-500 font-medium px-1">
                        <span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span><span>SUN</span>
                    </div>
                </div>

                {/* Workflow Cards */}
                <div className="space-y-6">
                    <div className="glass p-6 rounded-[2rem] border-emerald-500/30">
                        <div className="flex items-center gap-3 mb-4 text-emerald-400">
                            <CheckCircle2 size={20} />
                            <h4 className="font-bold">Ready for Approval</h4>
                        </div>
                        <div className="space-y-4">
                            {[1, 2].map((k) => (
                                <div key={k} className="p-3 bg-slate-900/50 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors cursor-pointer group">
                                    <p className="text-sm font-medium text-slate-200 line-clamp-1 group-hover:text-blue-400">Global Economy Trends 2026: A Deep Dive into...</p>
                                    <div className="flex items-center gap-2 mt-2">
                                        <Clock size={12} className="text-slate-500" />
                                        <span className="text-[10px] text-slate-500 font-medium uppercase">Last edited 2h ago</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <button className="w-full mt-4 text-sm font-bold text-emerald-400 hover:text-emerald-300 transition-colors py-2">View Workflow →</button>
                    </div>

                    <div className="glass p-6 rounded-[2rem] bg-gradient-to-br from-blue-600/10 to-violet-600/10">
                        <h4 className="font-bold mb-2">System Status</h4>
                        <p className="text-xs text-slate-400 mb-4 font-medium leading-relaxed">End-to-end AES encryption is active. All API traffic is securely routed through the v1 gateway.</p>
                        <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                            <span className="flex h-2 w-2 relative">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                            </span>
                            Live Connection
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
