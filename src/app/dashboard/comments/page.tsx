'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Search, Check, X, Loader2, AlertCircle } from 'lucide-react';
import api from '@/lib/api';

interface Comment {
    id: number;
    user_id: number;
    content: string;
    is_approved: boolean;
    created_at: string;
    user: {
        id: number;
        name: string;
    };
}

export default function CommentsManagementPage() {
    const [articleId, setArticleId] = useState('');
    const [comments, setComments] = useState<Comment[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [processingId, setProcessingId] = useState<number | null>(null);

    const fetchComments = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!articleId.trim()) {
            setError('Please enter a valid Article ID.');
            return;
        }

        setLoading(true);
        setError('');
        setComments([]);

        try {
            // using the public listing, or if you have a CMS listing you'd use that.
            const response = await api.get(`/articles/${articleId}/comments`);
            if (response.data.success) {
                setComments(response.data.data);
            } else {
                setError(response.data.message || 'No comments found.');
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to fetch comments. Make sure the Article ID exists.');
        } finally {
            setLoading(false);
        }
    };

    const handleModerate = async (commentId: number, action: 'approve' | 'reject') => {
        setProcessingId(commentId);
        try {
            const response = await api.post(`/cms/comments/${commentId}/moderate`, { action });
            if (response.data.success) {
                // Update local state to reflect change or remove from list
                if (action === 'reject') {
                    setComments(comments.filter(c => c.id !== commentId));
                } else {
                    setComments(comments.map(c => 
                        c.id === commentId ? { ...c, is_approved: true } : c
                    ));
                }
            }
        } catch (error) {
            console.error('Failed to moderate comment', error);
            alert('Error moderating comment. Ensure you have the permissions.');
        } finally {
            setProcessingId(null);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                        <MessageSquare className="w-6 h-6 text-blue-500" />
                        Comment Moderation
                    </h1>
                    <p className="text-slate-400 mt-1">Review and moderate user comments on articles.</p>
                </div>
            </div>

            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass rounded-2xl p-6"
            >
                <form onSubmit={fetchComments} className="flex gap-4">
                    <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                        <input 
                            type="number"
                            placeholder="Enter Article ID..."
                            value={articleId}
                            onChange={(e) => setArticleId(e.target.value)}
                            className="input-field pl-10"
                        />
                    </div>
                    <button type="submit" disabled={loading} className="btn-primary py-2 px-6">
                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Fetch Comments'}
                    </button>
                </form>

                {error && (
                    <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl flex items-center gap-3">
                        <AlertCircle className="w-5 h-5" />
                        <span className="text-sm">{error}</span>
                    </div>
                )}
            </motion.div>

            {comments.length > 0 && (
                <div className="space-y-4">
                    {comments.map((comment) => (
                        <motion.div 
                            key={comment.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="glass rounded-2xl p-6 border-l-4 border-slate-700 hover:border-blue-500 transition-colors"
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center font-bold text-slate-300 text-sm">
                                            {comment.user?.name?.charAt(0) || 'U'}
                                        </div>
                                        <div>
                                            <p className="text-slate-200 font-medium text-sm">{comment.user?.name || 'Unknown User'}</p>
                                            <p className="text-slate-500 text-xs">{new Date(comment.created_at).toLocaleString()}</p>
                                        </div>
                                        {comment.is_approved ? (
                                            <span className="px-2 py-1 bg-emerald-500/10 text-emerald-400 rounded text-xs font-medium ml-2">Approved</span>
                                        ) : (
                                            <span className="px-2 py-1 bg-amber-500/10 text-amber-400 rounded text-xs font-medium ml-2">Pending</span>
                                        )}
                                    </div>
                                    <p className="text-slate-300 text-sm pl-11">{comment.content}</p>
                                </div>

                                <div className="flex gap-2">
                                    {!comment.is_approved && (
                                        <button 
                                            onClick={() => handleModerate(comment.id, 'approve')}
                                            disabled={processingId === comment.id}
                                            title="Approve Comment"
                                            className="p-2 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center"
                                        >
                                            {processingId === comment.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />}
                                        </button>
                                    )}
                                    <button 
                                        onClick={() => handleModerate(comment.id, 'reject')}
                                        disabled={processingId === comment.id}
                                        title="Reject / Delete Comment"
                                        className="p-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center"
                                    >
                                        {processingId === comment.id ? <Loader2 className="w-5 h-5 animate-spin" /> : <X className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
}
