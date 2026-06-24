'use client';

import { use } from 'react';
import ArticleForm from '@/components/ArticleForm';

export default function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-white uppercase tracking-tight">Edit Article: <span className="text-blue-500">#{id}</span></h1>
                <p className="text-slate-400 text-sm">Update article content via secure v1 gateway</p>
            </div>
            <ArticleForm articleId={id} />
        </div>
    );
}
