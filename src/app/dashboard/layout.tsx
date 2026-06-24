'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '@/store/useAuthStore';
import ProtectedRoute from '@/components/ProtectedRoute';
import { 
    LayoutDashboard, 
    LayoutList,
    FileText, 
    Users, 
    Settings, 
    LogOut, 
    Menu, 
    X, 
    Bell,
    Layers,
    Image,
    MessageSquare,
    Shield
} from 'lucide-react';

const MENU_ITEMS = [
    { name: 'Dashboard', icon: LayoutDashboard, href: '/dashboard', permission: 'dashboard.view' },
    { name: 'Articles', icon: FileText, href: '/dashboard/articles', permission: 'news.view' },
    { name: 'Categories', icon: LayoutList, href: '/dashboard/categories', permission: 'news.manage_categories' },
    { name: 'Media Library', icon: Image, href: '/dashboard/media', permission: 'media.view' },
    { name: 'Comments', icon: MessageSquare, href: '/dashboard/comments', permission: 'comments.view' },
    { name: 'Ads', icon: Layers, href: '/dashboard/ads', permission: 'ads.manage' },
    { name: 'RBAC Management', icon: Shield, href: '/dashboard/rbac', permission: 'rbac.manage' },
    { name: 'Users', icon: Users, href: '/dashboard/users', permission: 'users.view' },
    { name: 'App Settings', icon: Settings, href: '/dashboard/settings', permission: 'settings.manage' },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const pathname = usePathname();
    const router = useRouter();
    const { user, logout, hasPermission } = useAuthStore();

    const handleLogout = () => {
        logout();
        router.push('/login');
    };

    return (
        <ProtectedRoute>
            <div className="flex h-screen bg-slate-950 overflow-hidden">
                {/* Sidebar */}
                <motion.aside 
                    initial={false}
                    animate={{ width: sidebarOpen ? 280 : 80 }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    className="glass border-r border-slate-800 flex flex-col relative z-20"
                >
                    <div className="p-6 flex items-center justify-between">
                        <AnimatePresence mode="wait">
                            {sidebarOpen && (
                                <motion.div 
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -10 }}
                                    className="flex items-center gap-3"
                                >
                                    <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white">NP</div>
                                    <span className="font-bold text-lg tracking-tight">Portal CMS</span>
                                </motion.div>
                            )}
                        </AnimatePresence>
                        <button 
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400"
                        >
                            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
                        </button>
                    </div>

                    <nav className="flex-1 px-4 space-y-2 mt-4">
                        {MENU_ITEMS.map((item) => {
                            if (item.permission && !hasPermission(item.permission)) return null;
                            const active = pathname === item.href;
                            
                            return (
                                <Link key={item.name} href={item.href}>
                                    <div className={`
                                        flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 group
                                        ${active ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'}
                                    `}>
                                        <item.icon size={20} className={active ? 'text-white' : 'group-hover:text-blue-400'} />
                                        <AnimatePresence>
                                            {sidebarOpen && (
                                                <motion.span 
                                                    initial={{ opacity: 0, x: -5 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    exit={{ opacity: 0, x: -5 }}
                                                    className="font-medium"
                                                >
                                                    {item.name}
                                                </motion.span>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="p-4 mt-auto">
                        <button 
                            onClick={handleLogout}
                            className="w-full flex items-center gap-4 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-colors group"
                        >
                            <LogOut size={20} className="group-hover:translate-x-1 transition-transform" />
                            {sidebarOpen && <span className="font-medium">Logout</span>}
                        </button>
                    </div>
                </motion.aside>

                {/* Main Content */}
                <main className="flex-1 overflow-y-auto flex flex-col bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-slate-950">
                    <header className="h-20 border-b border-slate-800 flex items-center justify-between px-8 sticky top-0 bg-slate-950/50 backdrop-blur-md z-10">
                        <h2 className="text-xl font-bold text-slate-200">
                            {MENU_ITEMS.find(i => i.href === pathname)?.name || 'Dashboard'}
                        </h2>
                        
                        <div className="flex items-center gap-6">
                            <button className="relative p-2 text-slate-400 hover:text-slate-200 transition-colors">
                                <Bell size={20} />
                                <span className="absolute top-2 right-2 w-2 h-2 bg-blue-500 rounded-full border-2 border-slate-950" />
                            </button>
                            
                            <div className="h-10 w-[1px] bg-slate-800" />
                            
                            <div className="flex items-center gap-3">
                                <div className="text-right hidden sm:block">
                                    <p className="text-sm font-semibold text-slate-200">{user?.name}</p>
                                    <p className="text-xs text-slate-500 capitalize">{user?.role}</p>
                                </div>
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center font-bold shadow-lg">
                                    {user?.name?.charAt(0)}
                                </div>
                            </div>
                        </div>
                    </header>

                    <div className="p-8">
                        {children}
                    </div>
                </main>
            </div>
        </ProtectedRoute>
    );
}
