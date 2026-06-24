'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import api from '@/lib/api';
import { 
    Plus, 
    Search, 
    Filter, 
    MoreVertical, 
    Edit, 
    Trash2, 
    Eye,
    CheckCircle,
    Clock,
    AlertCircle,
    ChevronLeft,
    ChevronRight,
    Loader2
} from 'lucide-react';

export default function ArticlesListPage() {
    const [articles, setArticles] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const fetchArticles = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                page: page.toString(),
                status: statusFilter,
            });
            const response = await api.get(`/cms/articles?${params.toString()}`);
            setArticles(response.data.data.data);
            setTotalPages(response.data.data.last_page);
        } catch (error) {
            console.error("Failed to fetch articles", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchArticles();
    }, [page, statusFilter]);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'published': return 'text-emerald-400 bg-emerald-500/10';
            case 'pending': return 'text-amber-400 bg-amber-500/10';
            case 'draft': return 'text-slate-400 bg-slate-500/10';
            default: return 'text-blue-400 bg-blue-500/10';
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this article?')) return;
        try {
            await api.delete(`/cms/articles/${id}`);
            fetchArticles(); // Refresh
        } catch (error) {
            alert('Deletion failed');
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white">Article Management</h1>
                    <p className="text-slate-400 text-sm">Create, edit and manage your news articles</p>
                </div>
                <Link href="/dashboard/articles/new">
                    <button className="btn-primary py-3 flex items-center gap-2">
                        <Plus size={18} />
                        <span>Create New Article</span>
                    </button>
                </Link>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-4">
                <div className="relative flex-1 min-w-[300px]">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input 
                        type="text" 
                        placeholder="Search by title or author..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="input-field pl-11 py-2"
                    />
                </div>
                <div className="flex items-center gap-2 bg-slate-900 border border-slate-700 rounded-xl px-4 py-1">
                    <Filter size={16} className="text-slate-500" />
                    <select 
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="bg-transparent border-none text-slate-300 text-sm outline-none py-2 cursor-pointer"
                    >
                        <option value="">All Statuses</option>
                        <option value="published">Published</option>
                        <option value="pending">Pending</option>
                        <option value="draft">Draft</option>
                    </select>
                </div>
            </div>

            {/* Articles Table */}
            <div className="glass rounded-[1.5rem] overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-900/50 text-slate-400 border-b border-slate-800">
                                <th className="px-6 py-4 font-semibold text-sm">ARTICLE TITLE</th>
                                <th className="px-6 py-4 font-semibold text-sm">CATEGORY</th>
                                <th className="px-6 py-4 font-semibold text-sm">AUTHOR</th>
                                <th className="px-6 py-3 font-semibold text-sm">STATUS</th>
                                <th className="px-6 py-4 font-semibold text-sm">DATE</th>
                                <th className="px-6 py-4 font-semibold text-sm text-center">ACTIONS</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-20 text-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <Loader2 size={32} className="text-blue-500 animate-spin" />
                                            <span className="text-slate-400">Loading Articles...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : articles.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-20 text-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <AlertCircle size={32} className="text-slate-600" />
                                            <span className="text-slate-400">No articles found</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : articles.map((article) => (
                                <tr key={article.id} className="hover:bg-slate-800/20 transition-colors group">
                                    <td className="px-6 py-5">
                                        <div className="flex flex-col">
                                            <span className="text-white font-medium line-clamp-1 group-hover:text-blue-400 transition-colors uppercase text-sm tracking-wide">{article.title}</span>
                                            <span className="text-xs text-slate-500 mt-1 line-clamp-1 italic">{article.slug}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <span className="text-xs font-bold text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-full uppercase">
                                            {article.category?.name || 'Uncategorized'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-2">
                                            <div className="w-7 h-7 rounded-full bg-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-300">
                                                {article.author?.name?.charAt(0)}
                                            </div>
                                            <span className="text-sm text-slate-300">{article.author?.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${getStatusColor(article.status)}`}>
                                            {article.status === 'published' ? <CheckCircle size={10} /> : article.status === 'pending' ? <Clock size={10} /> : <AlertCircle size={10} />}
                                            {article.status}
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <span className="text-xs text-slate-500">
                                            {new Date(article.created_at).toLocaleDateString()}
                                        </span>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex items-center justify-center gap-2">
                                            <Link href={`/dashboard/articles/edit/${article.id}`}>
                                                <button className="p-2 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-all" title="Edit">
                                                    <Edit size={16} />
                                                </button>
                                            </Link>
                                            <button className="p-2 text-slate-400 hover:text-green-400 hover:bg-green-500/10 rounded-lg transition-all" title="View details">
                                                <Eye size={16} />
                                            </button>
                                            <button 
                                                onClick={() => handleDelete(article.id)}
                                                className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all" title="Delete"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="p-4 border-t border-slate-800 flex items-center justify-between">
                        <span className="text-xs text-slate-500 font-medium">Page {page} of {totalPages}</span>
                        <div className="flex gap-2">
                            <button 
                                disabled={page === 1}
                                onClick={() => setPage(page - 1)}
                                className="p-2 text-slate-400 hover:text-white disabled:opacity-30 transition-colors"
                            >
                                <ChevronLeft size={20} />
                            </button>
                            <button 
                                disabled={page === totalPages}
                                onClick={() => setPage(page + 1)}
                                className="p-2 text-slate-400 hover:text-white disabled:opacity-30 transition-colors"
                            >
                                <ChevronRight size={20} />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
