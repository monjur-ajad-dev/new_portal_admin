'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { Loader2, Save, X, ImageIcon, Layout, FileText, Settings, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

interface ArticleFormProps {
    articleId?: string;
}

export default function ArticleForm({ articleId }: ArticleFormProps) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(!!articleId);
    const [categories, setCategories] = useState<any[]>([]);
    
    // Form fields
    const [title, setTitle] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [excerpt, setExcerpt] = useState('');
    const [content, setContent] = useState('');
    const [status, setStatus] = useState('draft');
    const [error, setError] = useState('');

    useEffect(() => {
        // Fetch Categories
        api.get('/categories').then(res => setCategories(res.data.data));

        // Fetch Article if editing
        if (articleId) {
            api.get(`/articles/${articleId}`) // We'll see if backend needs a /admin version for slug/id
                .then(res => {
                    const art = res.data.data;
                    setTitle(art.title);
                    setCategoryId(art.category_id.toString());
                    setExcerpt(art.excerpt || '');
                    setContent(art.content);
                    setStatus(art.status);
                    setFetching(false);
                })
                .catch(() => {
                    setError('Failed to load article');
                    setFetching(false);
                });
        }
    }, [articleId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const payload = {
            category_id: categoryId,
            title,
            excerpt,
            content,
            status
        };

        try {
            if (articleId) {
                await api.put(`/cms/articles/${articleId}`, payload);
            } else {
                await api.post('/cms/articles', payload);
            }
            router.push('/dashboard/articles');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to save article. Please check validation errors.');
        } finally {
            setLoading(false);
        }
    };

    if (fetching) return (
        <div className="flex flex-col items-center justify-center py-40 gap-4">
            <Loader2 className="animate-spin text-blue-500" size={40} />
            <p className="text-slate-400 font-medium">Mounting editor...</p>
        </div>
    );

    return (
        <form onSubmit={handleSubmit} className="space-y-8 animate-in fade-in slide-in-from-bottom-5 duration-700">
            {error && (
                <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-4 rounded-xl text-sm leading-relaxed">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Main Content Area */}
                <div className="lg:col-span-3 space-y-6">
                    <div className="glass p-8 rounded-[2rem] space-y-6">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-400 uppercase tracking-wider ml-1">Article Title</label>
                            <input 
                                type="text"
                                required 
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Enter article headline..."
                                className="input-field text-2xl font-bold py-4 bg-transparent border-slate-800"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-bold text-slate-400 uppercase tracking-wider ml-1">Summary / Excerpt</label>
                            <textarea 
                                rows={3}
                                value={excerpt}
                                onChange={(e) => setExcerpt(e.target.value)}
                                placeholder="Brief overview for homepage previews..."
                                className="input-field resize-none bg-slate-900/50 border-slate-800 focus:bg-slate-900"
                            />
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <label className="text-sm font-bold text-slate-400 uppercase tracking-wider ml-1">Main Content</label>
                                <button type="button" className="text-xs font-bold text-blue-400 flex items-center gap-1 hover:text-blue-300 transition-colors">
                                    <Sparkles size={12} />
                                    AI Assist
                                </button>
                            </div>
                            <textarea 
                                required
                                rows={15}
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                placeholder="Write your high-security news story here..."
                                className="input-field font-serif text-lg leading-relaxed bg-slate-900/50 border-slate-800 focus:bg-slate-900"
                            />
                        </div>
                    </div>
                </div>

                {/* Sidebar Attributes */}
                <div className="space-y-6">
                    <div className="glass p-6 rounded-[2rem] space-y-6 sticky top-24">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Publishing Status</label>
                            <div className="flex items-center gap-2 bg-slate-900/50 border border-slate-800 rounded-xl px-4 py-3">
                                <FileText size={16} className="text-slate-500" />
                                <select 
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value)}
                                    className="bg-transparent border-none text-slate-300 text-sm outline-none w-full capitalize"
                                >
                                    <option value="draft">Draft</option>
                                    <option value="pending">Pending Review</option>
                                    <option value="published">Published</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Category</label>
                            <div className="flex items-center gap-2 bg-slate-900/50 border border-slate-800 rounded-xl px-4 py-3">
                                <Layout size={16} className="text-slate-500" />
                                <select 
                                    required
                                    value={categoryId}
                                    onChange={(e) => setCategoryId(e.target.value)}
                                    className="bg-transparent border-none text-slate-300 text-sm outline-none w-full"
                                >
                                    <option value="">Select a category</option>
                                    {categories.map((cat: any) => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Featured Image</label>
                            <div className="h-32 border-2 border-dashed border-slate-800 rounded-2xl flex flex-col items-center justify-center gap-2 text-slate-600 hover:border-blue-500/50 hover:text-blue-500 cursor-pointer transition-all">
                                <ImageIcon size={24} />
                                <span className="text-[10px] font-bold uppercase tracking-wider">Drag or Upload</span>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-slate-800 flex flex-col gap-3">
                            <button 
                                type="submit" 
                                disabled={loading}
                                className="btn-primary w-full py-4 flex items-center justify-center gap-2 shadow-blue-600/40"
                            >
                                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Save size={18} /> <span>Save Article</span></>}
                            </button>
                            <button 
                                type="button"
                                onClick={() => router.back()}
                                className="w-full py-4 bg-slate-800/50 hover:bg-slate-800 text-slate-400 hover:text-slate-200 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2"
                            >
                                <X size={18} />
                                <span>Discard Changes</span>
                            </button>
                        </div>

                        <div className="flex items-center gap-2 mt-4 px-2 py-1 bg-blue-500/5 rounded-lg border border-blue-500/10">
                            <Settings size={14} className="text-blue-500" />
                            <span className="text-[9px] font-bold tracking-widest text-blue-500 uppercase">AES ENCRYPTION ENABLED</span>
                        </div>
                    </div>
                </div>
            </div>
        </form>
    );
}
