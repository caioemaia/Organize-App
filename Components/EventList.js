import React from 'react';
import { format, parseISO, isToday, isTomorrow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CheckCircle2, Circle, Clock, MapPin, AlertCircle, Trash2, Pencil, Bell, BellOff, Repeat } from 'lucide-react';
import { base44 } from '@/api/base44Client';

const typeColors = {
    tarefa: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    prova: 'bg-rose-50 text-rose-700 border-rose-100',
    reuniao: 'bg-blue-50 text-blue-700 border-blue-100',
    compromisso: 'bg-violet-50 text-violet-700 border-violet-100',
    conta: 'bg-orange-50 text-orange-700 border-orange-100',
};

const priorityColors = {
    alta: 'text-rose-500',
    media: 'text-amber-500',
    baixa: 'text-slate-400'
};

export default function EventList({ events, onToggleStatus, onDelete, onEdit, isLoading }) {
    if (isLoading) {
        return (
            <div className="space-y-3">
                {[1, 2, 3].map(i => (
                    <div key={i} className="h-24 bg-slate-100 rounded-xl animate-pulse"></div>
                ))}
            </div>
        );
    }

    if (!events || events.length === 0) {
        return (
            <div className="text-center py-12 bg-white dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800 border-dashed">
                <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Clock className="w-6 h-6 text-slate-300 dark:text-slate-600" />
                </div>
                <p className="text-slate-500 dark:text-slate-400 font-medium">Nenhum evento encontrado.</p>
                <p className="text-slate-400 dark:text-slate-500 text-sm mt-1">Aproveite o tempo livre!</p>
            </div>
        );
    }

    const handleToggle = async (e, event) => {
        e.stopPropagation();
        const newStatus = event.status === 'concluido' ? 'pendente' : 'concluido';
        await onToggleStatus(event.id, newStatus);
    };

    const handleDelete = async (e, event) => {
        e.stopPropagation();
        if (window.confirm('Tem certeza que deseja excluir este item?')) {
            await onDelete(event.id);
        }
    };

    const handleEdit = (e, event) => {
        e.stopPropagation();
        onEdit(event);
    };

    const formatEventDate = (dateString) => {
        const date = parseISO(dateString);
        if (isToday(date)) {
            return `Hoje, ${format(date, 'HH:mm', { locale: ptBR })}`;
        }
        if (isTomorrow(date)) {
            return `Amanhã, ${format(date, 'HH:mm', { locale: ptBR })}`;
        }
        return format(date, "dd 'de' MMM, HH:mm", { locale: ptBR });
    };

    return (
        <div className="space-y-3">
            {events.map((event) => (
                <div 
                    key={event.id} 
                    className={`group relative bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 rounded-xl p-5 transition-all duration-200 hover:shadow-md ${event.status === 'concluido' ? 'opacity-60' : ''}`}
                >
                    <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                            <button 
                                onClick={(e) => handleToggle(e, event)}
                                className="mt-1 text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
                            >
                                {event.status === 'concluido' ? (
                                    <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                                ) : (
                                    <Circle className="w-6 h-6 dark:text-slate-600" />
                                )}
                            </button>

                            <div>
                                <h3 className={`font-semibold text-lg text-slate-900 dark:text-slate-100 ${event.status === 'concluido' ? 'line-through text-slate-400 dark:text-slate-600' : ''}`}>
                                    {event.title}
                                </h3>
                                <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-slate-500 dark:text-slate-400">
                                    <span className={`px-2.5 py-0.5 rounded-md text-xs font-medium border ${typeColors[event.type] || 'bg-slate-50 border-slate-100 dark:bg-slate-800 dark:border-slate-700'}`}>
                                        {event.type.charAt(0).toUpperCase() + event.type.slice(1)}
                                        </span>
                                        {event.is_continuous && (
                                            <span className="flex items-center gap-1 text-orange-500 font-medium text-xs">
                                                <Repeat className="w-3.5 h-3.5" />
                                                Mensal
                                            </span>
                                        )}
                                    <span className="flex items-center gap-1">
                                        <Clock className="w-3.5 h-3.5" />
                                        {formatEventDate(event.start_date)}
                                    </span>
                                    {event.priority === 'alta' && event.status !== 'concluido' && (
                                        <span className="flex items-center gap-1 text-rose-500 font-medium text-xs">
                                            <AlertCircle className="w-3.5 h-3.5" />
                                            Alta Prioridade
                                        </span>
                                    )}
                                    {event.notifications_enabled && (
                                        <span className="flex items-center gap-1 text-slate-400 text-xs" title="Notificações ativadas">
                                            <Bell className="w-3.5 h-3.5" />
                                        </span>
                                    )}
                                    {event.notifications_enabled === false && (
                                        <span className="flex items-center gap-1 text-slate-300 text-xs" title="Notificações desativadas">
                                            <BellOff className="w-3.5 h-3.5" />
                                        </span>
                                    )}
                                </div>
                                {event.description && (
                                    <p className="mt-3 text-sm text-slate-500 line-clamp-2 leading-relaxed">
                                        {event.description}
                                    </p>
                                )}
                            </div>
                        </div>
                        
                        <div className="flex items-center gap-1">
                            <button
                                onClick={(e) => handleEdit(e, event)}
                                className="text-slate-300 hover:text-slate-900 p-2 rounded-full hover:bg-slate-50 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                                title="Editar"
                            >
                                <Pencil className="w-5 h-5" />
                            </button>
                            <button
                                onClick={(e) => handleDelete(e, event)}
                                className="text-slate-300 hover:text-rose-500 p-2 rounded-full hover:bg-rose-50 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                                title="Excluir"
                            >
                                <Trash2 className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}