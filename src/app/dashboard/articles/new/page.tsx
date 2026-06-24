import ArticleForm from '@/components/ArticleForm';

export default function NewArticlePage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-white">Create New Article</h1>
                <p className="text-slate-400 text-sm">Draft your news story for the portal</p>
            </div>
            <ArticleForm />
        </div>
    );
}
