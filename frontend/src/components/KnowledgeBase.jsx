import React, { useState } from 'react';
import { BookOpen, Tag, Plus, Edit2, Trash2, X, Save } from 'lucide-react';
import * as api from '../lib/api';

export function KnowledgeBase({ articles, setArticles, isAdmin }) {
    const [isEditing, setIsEditing] = useState(false);
    const [currentArticle, setCurrentArticle] = useState({});
    const [articleToDelete, setArticleToDelete] = useState(null);

    const handleAdd = () => {
        setCurrentArticle({
            title: '',
            category: 'General',
            content: '',
        });
        setIsEditing(true);
    };

    const handleEdit = (article) => {
        setCurrentArticle(article);
        setIsEditing(true);
    };

    const confirmDelete = async (id) => {
        try {
            await api.deleteArticle(id);
            setArticles(prev => prev.filter(a => a.id !== id));
            setArticleToDelete(null);
        } catch (e) {
            console.error(e);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!currentArticle.title || !currentArticle.content) return;

        try {
            if (currentArticle.id) {
                // Update existing
                const updated = await api.updateArticle(currentArticle.id, currentArticle);
                setArticles(prev => prev.map(a => a.id === updated.id ? updated : a));
            } else {
                // Add new
                const added = await api.createArticle(currentArticle);
                setArticles(prev => [added, ...prev]);
            }
            setIsEditing(false);
        } catch (e) {
            console.error(e);
        }
    };

    if (isEditing) {
        return (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-200 flex justify-between items-center">
                    <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                        {currentArticle.id ? <Edit2 className="w-5 h-5 text-indigo-600" /> : <Plus className="w-5 h-5 text-indigo-600" />}
                        {currentArticle.id ? 'Edit Article' : 'New Article'}
                    </h2>
                    <button
                        onClick={() => setIsEditing(false)}
                        className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSave} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                        <input
                            type="text"
                            required
                            value={currentArticle.title || ''}
                            onChange={e => setCurrentArticle(prev => ({ ...prev, title: e.target.value }))}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            placeholder="e.g., How to request PTO"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                        <select
                            value={currentArticle.category || 'General'}
                            onChange={e => setCurrentArticle(prev => ({ ...prev, category: e.target.value }))}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        >
                            <option value="HR">HR</option>
                            <option value="IT">IT</option>
                            <option value="General">General</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Content</label>
                        <textarea
                            required
                            rows={8}
                            value={currentArticle.content || ''}
                            onChange={e => setCurrentArticle(prev => ({ ...prev, content: e.target.value }))}
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                            placeholder="Write the article content here..."
                        />
                    </div>

                    <div className="pt-4 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => setIsEditing(false)}
                            className="px-4 py-2 text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2 transition-colors"
                        >
                            <Save className="w-4 h-4" />
                            Save Article
                        </button>
                    </div>
                </form>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-200 flex justify-between items-center">
                <div>
                    <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-indigo-600" />
                        Knowledge Base
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">
                        These articles are used by the AI to answer employee questions.
                    </p>
                </div>
                {isAdmin && (
                    <button
                        onClick={handleAdd}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2 transition-colors text-sm font-medium"
                    >
                        <Plus className="w-4 h-4" />
                        Add Article
                    </button>
                )}
            </div>

            <div className="p-6 grid gap-6 md:grid-cols-2">
                {articles.map((article) => (
                    <div key={article.id} className="border border-slate-200 rounded-xl p-5 hover:border-indigo-300 transition-colors bg-slate-50/50 flex flex-col relative">
                        {articleToDelete === article.id && (
                            <div className="absolute inset-0 bg-white/95 backdrop-blur-sm rounded-xl flex flex-col items-center justify-center p-4 z-10 border border-red-200">
                                <p className="text-slate-800 font-medium mb-4 text-center">Delete this article?</p>
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => setArticleToDelete(null)}
                                        className="px-3 py-1.5 text-sm text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={() => confirmDelete(article.id)}
                                        className="px-3 py-1.5 text-sm text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        )}
                        <div className="flex items-start justify-between mb-3">
                            <h3 className="font-semibold text-slate-800 pr-4">{article.title}</h3>
                            {isAdmin && (
                                <div className="flex items-center gap-2 shrink-0">
                                    <button
                                        onClick={() => handleEdit(article)}
                                        className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
                                        title="Edit"
                                    >
                                        <Edit2 className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => setArticleToDelete(article.id)}
                                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                                        title="Delete"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="mb-3">
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white border border-slate-200 text-xs font-medium text-slate-600">
                                <Tag className="w-3 h-3" />
                                {article.category}
                            </span>
                        </div>

                        <p className="text-sm text-slate-600 leading-relaxed flex-1">
                            {article.content}
                        </p>
                    </div>
                ))}

                {articles.length === 0 && (
                    <div className="col-span-full py-12 text-center text-slate-500 border-2 border-dashed border-slate-200 rounded-xl">
                        No articles found. Click "Add Article" to create one.
                    </div>
                )}
            </div>
        </div>
    );
}
