import React, { useState, useEffect } from 'react';
import { MessageSquare, Ticket as TicketIcon, BookOpen, LayoutDashboard, Settings, UserCircle, ShieldAlert, LogOut, Menu, X } from 'lucide-react';
import { Chat } from './components/Chat';
import { Tickets } from './components/Tickets';
import { KnowledgeBase } from './components/KnowledgeBase';
import { Auth } from './components/Auth';
import * as api from './lib/api';

export default function App() {
    const [currentUser, setCurrentUser] = useState(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('chat');
    const [tickets, setTickets] = useState([]);
    const [articles, setArticles] = useState([]);

    useEffect(() => {
        if (currentUser) {
            api.fetchTickets().then(setTickets).catch(console.error);
            api.fetchArticles().then(setArticles).catch(console.error);
        }
    }, [currentUser]);

    if (!currentUser) {
        return <Auth onLogin={setCurrentUser} />;
    }

    const handleCreateTicket = async (title, description) => {
        try {
            const added = await api.createTicket({ title, description, status: 'Open' });
            setTickets(prev => [added, ...prev]);
        } catch (e) {
            console.error(e);
        }
    };

    return (
        <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
            {/* Mobile Sidebar Overlay */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/50 z-40 md:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-300 flex flex-col transition-transform duration-300 ease-in-out
        md:relative md:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
                <div className="p-6 flex items-center justify-between">
                    <div className="flex items-center gap-3 text-white font-semibold text-xl tracking-tight">
                        <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
                            <LayoutDashboard className="w-5 h-5 text-white" />
                        </div>
                        AcmeCorp IT
                    </div>
                    <button
                        className="md:hidden p-2 text-slate-400 hover:text-white rounded-lg"
                        onClick={() => setIsSidebarOpen(false)}
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <nav className="flex-1 px-4 space-y-2 mt-4">
                    <button
                        onClick={() => { setActiveTab('chat'); setIsSidebarOpen(false); }}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'chat' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800 hover:text-white'
                            }`}
                    >
                        <MessageSquare className="w-5 h-5" />
                        AI Helpdesk
                    </button>
                    <button
                        onClick={() => { setActiveTab('tickets'); setIsSidebarOpen(false); }}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'tickets' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800 hover:text-white'
                            }`}
                    >
                        <TicketIcon className="w-5 h-5" />
                        Tickets
                        {tickets.length > 0 && (
                            <span className="ml-auto bg-slate-800 text-slate-300 py-0.5 px-2 rounded-full text-xs">
                                {tickets.length}
                            </span>
                        )}
                    </button>
                    <button
                        onClick={() => { setActiveTab('kb'); setIsSidebarOpen(false); }}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'kb' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800 hover:text-white'
                            }`}
                    >
                        <BookOpen className="w-5 h-5" />
                        Knowledge Base
                    </button>
                </nav>

                <div className="p-4 border-t border-slate-800 space-y-2">
                    <div className="px-4 py-3 mb-2 bg-slate-800/50 rounded-lg border border-slate-700 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center shrink-0">
                            {currentUser.role === 'admin' ? <ShieldAlert className="w-4 h-4 text-indigo-400" /> : <UserCircle className="w-4 h-4 text-slate-300" />}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white truncate">{currentUser.name}</p>
                            <p className="text-xs text-slate-400 capitalize">{currentUser.role}</p>
                        </div>
                    </div>
                    <button
                        onClick={() => {
                            localStorage.removeItem('token');
                            localStorage.removeItem('refreshToken');
                            setCurrentUser(null);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium hover:bg-slate-800 hover:text-white transition-colors text-slate-400"
                    >
                        <LogOut className="w-5 h-5" />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
                <header className="h-16 bg-white border-b border-slate-200 flex items-center px-4 sm:px-8 shrink-0 gap-4">
                    <button
                        className="md:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                        onClick={() => setIsSidebarOpen(true)}
                    >
                        <Menu className="w-6 h-6" />
                    </button>
                    <h1 className="text-xl font-semibold text-slate-800 capitalize">
                        {activeTab === 'chat' ? 'AI Assistant' : activeTab === 'kb' ? 'Knowledge Base' : 'Support Tickets'}
                    </h1>
                </header>

                <div className="flex-1 overflow-auto p-4 sm:p-8">
                    <div className="max-w-5xl mx-auto h-full">
                        {activeTab === 'chat' && (
                            <Chat articles={articles} onCreateTicket={handleCreateTicket} />
                        )}
                        {activeTab === 'tickets' && (
                            <Tickets tickets={tickets} />
                        )}
                        {activeTab === 'kb' && (
                            <KnowledgeBase articles={articles} setArticles={setArticles} isAdmin={currentUser.role === 'admin'} />
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
