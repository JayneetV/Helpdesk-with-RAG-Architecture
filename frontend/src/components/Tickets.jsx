import React from 'react';
import { Ticket as TicketIcon, Clock, CheckCircle2, CircleDashed } from 'lucide-react';

export function Tickets({ tickets }) {
    const getStatusIcon = (status) => {
        switch (status) {
            case 'Open': return <CircleDashed className="w-4 h-4 text-amber-500" />;
            case 'In Progress': return <Clock className="w-4 h-4 text-blue-500" />;
            case 'Resolved': return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
        }
    };

    const getStatusClass = (status) => {
        switch (status) {
            case 'Open': return 'bg-amber-50 text-amber-700 border-amber-200';
            case 'In Progress': return 'bg-blue-50 text-blue-700 border-blue-200';
            case 'Resolved': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-200 flex justify-between items-center">
                <div>
                    <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                        <TicketIcon className="w-5 h-5 text-indigo-600" />
                        Support Tickets
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">Manage and track employee support requests.</p>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-600">
                    <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-4">Ticket ID</th>
                            <th className="px-6 py-4">Title</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">Created</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                        {tickets.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="px-6 py-8 text-center text-slate-500">
                                    No tickets found.
                                </td>
                            </tr>
                        ) : (
                            tickets.map((ticket) => (
                                <tr key={ticket.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-4 font-mono text-xs text-slate-500">{ticket.id}</td>
                                    <td className="px-6 py-4">
                                        <div className="font-medium text-slate-800">{ticket.title}</div>
                                        <div className="text-slate-500 text-xs mt-1 truncate max-w-md">{ticket.description}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusClass(ticket.status)}`}>
                                            {getStatusIcon(ticket.status)}
                                            {ticket.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-slate-500">
                                        {new Date(ticket.createdAt).toLocaleDateString()}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
