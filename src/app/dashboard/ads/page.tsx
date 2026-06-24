'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Layers, Plus, Loader2, Save, X, Trash2 } from 'lucide-react';
import api from '@/lib/api';

export default function AdsManagementPage() {
    const [ads, setAds] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    
    // Form state
    const [title, setTitle] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [linkUrl, setLinkUrl] = useState('');
    const [position, setPosition] = useState('sidebar');
    const [isActive, setIsActive] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchAds();
    }, []);

    const fetchAds = async () => {
        try {
            const response = await api.get('/active-ads');
            if (response.data.success) {
                setAds(response.data.data);
            }
        } catch (error) {
            console.error('Failed to fetch ads', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateAd = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError('');

        try {
            const payload = { title, image_url: imageUrl, link_url: linkUrl, position, is_active: isActive };
            const response = await api.post('/cms/ads', payload);
            
            if (response.data.success) {
                setShowForm(false);
                resetForm();
                fetchAds();
            } else {
                setError(response.data.message || 'Failed to create ad');
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to connect to /cms/ads endpoint');
        } finally {
            setSaving(false);
        }
    };

    const resetForm = () => {
        setTitle('');
        setImageUrl('');
        setLinkUrl('');
        setPosition('sidebar');
        setIsActive(true);
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                        <Layers className="w-6 h-6 text-blue-500" />
                        Advertisement Management
                    </h1>
                    <p className="text-slate-400 mt-1">Configure banners and ad placements across the news portal.</p>
                </div>
                {!showForm && (
                    <button onClick={() => setShowForm(true)} className="btn-primary py-2 px-4 flex items-center gap-2">
                        <Plus className="w-4 h-4" />
                        Create New Ad
                    </button>
                )}
            </div>

            {showForm && (
                <motion.div 
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass rounded-2xl p-6 relative border border-blue-500/20"
                >
                    <button onClick={() => setShowForm(false)} className="absolute top-6 right-6 text-slate-400 hover:text-white transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                    <h2 className="text-lg font-bold text-white mb-6">Create Advertisement Widget</h2>
                    
                    {error && <div className="p-3 mb-4 bg-red-500/10 text-red-400 rounded-xl text-sm">{error}</div>}

                    <form onSubmit={handleCreateAd} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300">Campaign Title / Name</label>
                            <input 
                                required
                                type="text" 
                                value={title}
                                onChange={e => setTitle(e.target.value)}
                                className="input-field" 
                                placeholder="Summer Sale Banner"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300">Target URL (Link)</label>
                            <input 
                                required
                                type="url" 
                                value={linkUrl}
                                onChange={e => setLinkUrl(e.target.value)}
                                className="input-field" 
                                placeholder="https://sponsor.com"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300">Image Output URL (from Media Library)</label>
                            <input 
                                required
                                type="text" 
                                value={imageUrl}
                                onChange={e => setImageUrl(e.target.value)}
                                className="input-field" 
                                placeholder="https://bucket.s3.aws.com/img.jpg"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-300">Ad Placement Position</label>
                            <select 
                                value={position}
                                onChange={e => setPosition(e.target.value)}
                                className="input-field bg-slate-900"
                            >
                                <option value="sidebar">Sidebar Widget</option>
                                <option value="header">Header Banner</option>
                                <option value="footer">Footer Banner</option>
                                <option value="in_article">In-Article Block</option>
                            </select>
                        </div>
                        
                        <div className="col-span-1 md:col-span-2 flex items-center gap-3">
                            <input 
                                type="checkbox" 
                                id="active_toggle" 
                                checked={isActive}
                                onChange={e => setIsActive(e.target.checked)}
                                className="w-5 h-5 rounded border-slate-700 text-blue-500 focus:ring-blue-500/20 bg-slate-900"
                            />
                            <label htmlFor="active_toggle" className="text-sm font-medium text-slate-300">Activate Immediately</label>
                        </div>

                        <div className="col-span-1 md:col-span-2 pt-4 flex gap-4">
                            <button type="submit" disabled={saving} className="btn-primary py-3 px-8 flex items-center gap-2">
                                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                {saving ? 'Saving...' : 'Publish Ad block'}
                            </button>
                            <button type="button" onClick={() => setShowForm(false)} className="px-6 py-3 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors font-medium">
                                Cancel
                            </button>
                        </div>
                    </form>
                </motion.div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {ads.length === 0 && !loading && (
                    <div className="col-span-full py-12 text-center text-slate-500">
                        <Layers className="w-12 h-12 mx-auto mb-4 opacity-20" />
                        <p>No active advertisements found.</p>
                    </div>
                )}
                {ads.map((ad, idx) => (
                    <motion.div 
                        key={ad.id || idx}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="glass rounded-2xl overflow-hidden group"
                    >
                        <div className="h-40 bg-slate-800 relative">
                            {ad.image_url ? (
                                <img src={ad.image_url} alt={ad.title} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                            ) : (
                                <div className="absolute inset-0 flex items-center justify-center text-slate-600">No Image</div>
                            )}
                            <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider text-slate-300">
                                {ad.position}
                            </div>
                        </div>
                        <div className="p-5">
                            <h3 className="font-bold text-slate-200 truncate" title={ad.title}>{ad.title}</h3>
                            <a href={ad.link_url} target="_blank" rel="noreferrer" className="text-xs text-blue-400 hover:underline truncate block mt-1">
                                {ad.link_url}
                            </a>
                            <div className="mt-4 flex items-center justify-between text-sm">
                                <span className={`px-2 py-1 rounded text-xs font-medium ${ad.is_active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-400'}`}>
                                    {ad.is_active ? 'Active' : 'Paused'}
                                </span>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
