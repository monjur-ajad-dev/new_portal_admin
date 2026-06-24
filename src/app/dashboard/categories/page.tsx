'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutList, Plus, Loader2, Save, X, Edit, Trash2, AlertCircle } from 'lucide-react';
import api from '@/lib/api';

export default function CategoriesManagementPage() {
    const [categories, setCategories] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    
    // Form State
    const [categoryId, setCategoryId] = useState<number | null>(null);
    const [name, setName] = useState('');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const res = await api.get('/categories');
            if (res.data.success) {
                setCategories(res.data.data);
            }
        } catch (error) {
            console.error('Failed to fetch categories', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError('');

        try {
            if (categoryId) {
                // Update
                const res = await api.put(`/cms/categories/${categoryId}`, { name });
                if (res.data.success) {
                    setCategories(categories.map(c => c.id === categoryId ? res.data.data : c));
                    closeForm();
                } else {
                    setError(res.data.message || 'Update failed');
                }
            } else {
                // Create
                const res = await api.post('/cms/categories', { name });
                if (res.data.success) {
                    setCategories([...categories, res.data.data]);
                    closeForm();
                } else {
                    setError(res.data.message || 'Creation failed');
                }
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to save category. Please ensure the name is unique.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this category? Any articles under it might lose their classification.')) return;
        
        try {
            const res = await api.delete(`/cms/categories/${id}`);
            if (res.data.success) {
                setCategories(categories.filter(c => c.id !== id));
            }
        } catch (error) {
            alert('Failed to delete category. You might lack permissions.');
        }
    };

    const editCategory = (category: any) => {
        setCategoryId(category.id);
        setName(category.name);
        setShowForm(true);
        setError('');
    };

    const closeForm = () => {
        setShowForm(false);
        setCategoryId(null);
        setName('');
        setError('');
    };

    if (loading) {
        return (
            <div className="flex justify-center flex-col gap-4 items-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                <p className="text-slate-400 font-medium tracking-wide">Loading Categories...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                        <LayoutList className="w-6 h-6 text-blue-500" />
                        Categories Management
                    </h1>
                    <p className="text-slate-400 mt-1">Organize and manage the news topic categories.</p>
                </div>
                {!showForm && (
                    <button onClick={() => setShowForm(true)} className="btn-primary py-2 px-4 flex items-center gap-2">
                        <Plus className="w-4 h-4" />
                        New Category
                    </button>
                )}
            </div>

            <AnimatePresence>
                {showForm && (
                    <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="glass rounded-2xl p-6 relative border border-blue-500/20 mb-6">
                            <button onClick={closeForm} className="absolute top-6 right-6 text-slate-400 hover:text-white transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                            <h2 className="text-lg font-bold text-white mb-6">
                                {categoryId ? 'Edit Category' : 'Create New Category'}
                            </h2>
                            
                            {error && (
                                <div className="p-3 mb-4 bg-red-500/10 text-red-500 border border-red-500/20 rounded-xl text-sm flex items-center gap-2">
                                    <AlertCircle className="w-4 h-4" />
                                    {error}
                                </div>
                            )}

                            <form onSubmit={handleSave} className="flex flex-col md:flex-row items-end gap-4">
                                <div className="space-y-2 flex-1 w-full">
                                    <label className="text-sm font-medium text-slate-300">Category Name</label>
                                    <input 
                                        required
                                        type="text" 
                                        value={name}
                                        onChange={e => setName(e.target.value)}
                                        className="input-field py-3 text-lg" 
                                        placeholder="e.g. Technology, Politics..."
                                    />
                                </div>
                                
                                <button type="submit" disabled={saving || !name.trim()} className="btn-primary py-3 px-8 flex items-center justify-center gap-2 md:w-auto w-full h-[52px]">
                                    {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                                    {saving ? 'Saving...' : 'Save Category'}
                                </button>
                            </form>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="glass rounded-2xl overflow-hidden">
                <div className="grid grid-cols-12 gap-4 p-4 text-sm font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800 bg-slate-900/50">
                    <div className="col-span-1 text-center">ID</div>
                    <div className="col-span-5">Category Name</div>
                    <div className="col-span-4">URL Slug</div>
                    <div className="col-span-2 text-right">Actions</div>
                </div>
                
                <div className="divide-y divide-slate-800/50">
                    {categories.length === 0 ? (
                        <div className="p-12 text-center text-slate-500 font-medium">No categories found in the database.</div>
                    ) : (
                        categories.map((category) => (
                            <motion.div 
                                key={category.id}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-slate-800/30 transition-colors group"
                            >
                                <div className="col-span-1 text-center font-mono text-slate-500">{category.id}</div>
                                <div className="col-span-5 font-bold text-slate-200 text-lg">{category.name}</div>
                                <div className="col-span-4 font-mono text-slate-400 text-sm">/{category.slug}</div>
                                <div className="col-span-2 flex justify-end gap-2">
                                    <button 
                                        onClick={() => editCategory(category)}
                                        className="p-2 text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                                    >
                                        <Edit className="w-5 h-5" />
                                    </button>
                                    <button 
                                        onClick={() => handleDelete(category.id)}
                                        className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
