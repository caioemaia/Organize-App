import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import EventForm from '../Components/EventForm';
import EventList from '../Components/EventList.js/index.js';
import { Calendar as CalendarIcon, Filter, PieChart, ArrowRight } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';

export default function Dashboard() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("proximos");
  const [editingEvent, setEditingEvent] = useState(null);

  const { data: events, isLoading } = useQuery({
    queryKey: ['events'],
    queryFn: () => base44.entities.Event.list('start_date', 100),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }) => base44.entities.Event.update(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
  });

  const deleteEventMutation = useMutation({
    mutationFn: (id) => base44.entities.Event.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
  });

  const handleToggleStatus = (id, status) => {
    updateStatusMutation.mutate({ id, status });
  };

  const handleDelete = (id) => {
    deleteEventMutation.mutate(id);
  };

  const handleEdit = (event) => {
    setEditingEvent(event);
  };

  const getFilteredEvents = () => {
    if (!events) return [];
    const now = new Date();
    const today = events.filter(e => new Date(e.start_date).toDateString() === now.toDateString());
    const upcoming = events.filter(e => new Date(e.start_date) >= now && e.status !== 'concluido');
    const pending = events.filter(e => e.status === 'pendente');
    
    switch(activeTab) {
        case 'hoje': return today;
        case 'proximos': return upcoming;
        case 'pendentes': return pending;
        default: return events;
    }
  };

  // Stats
  const pendingCount = events?.filter(e => e.status === 'pendente').length || 0;
  const highPriorityCount = events?.filter(e => e.priority === 'alta' && e.status === 'pendente').length || 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight">Olá!</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-lg">
            Hoje é {format(new Date(), "EEEE, d 'de' MMMM", { locale: ptBR })}.
          </p>
        </div>
        <EventForm onSuccess={() => queryClient.invalidateQueries(['events'])} />
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900 dark:bg-slate-800 text-white p-6 rounded-2xl shadow-xl shadow-slate-200/50 dark:shadow-none">
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-slate-400 text-sm font-medium uppercase tracking-wider">Pendentes</p>
                    <h3 className="text-4xl font-bold mt-2">{pendingCount}</h3>
                </div>
                <div className="bg-white/10 p-2 rounded-lg">
                    <PieChart className="w-5 h-5 text-white" />
                </div>
            </div>
            <p className="mt-4 text-sm text-slate-400">Tarefas para completar</p>
        </div>
        
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm relative group">
             <div className="flex justify-between items-start">
                <div>
                    <p className="text-rose-500 text-sm font-medium uppercase tracking-wider">Prioridade Alta</p>
                    <h3 className="text-4xl font-bold mt-2 text-slate-900 dark:text-white">{highPriorityCount}</h3>
                </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
                <p className="text-sm text-slate-400 dark:text-slate-500">Atenção necessária</p>
                <Link to={createPageUrl('Events?priority=alta')} className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="bg-rose-50 dark:bg-rose-900/20 p-2 rounded-lg text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-900/40 transition-colors">
                        <ArrowRight className="w-4 h-4" />
                    </div>
                </Link>
            </div>
        </div>

         <div className="bg-gradient-to-br from-emerald-50 to-white dark:from-slate-900 dark:to-slate-800 p-6 rounded-2xl border border-emerald-100/50 dark:border-slate-800 shadow-sm">
             <div className="flex justify-between items-start">
                <div>
                    <p className="text-emerald-600 dark:text-emerald-500 text-sm font-medium uppercase tracking-wider">Próxima Prova</p>
                    <h3 className="text-xl font-bold mt-3 text-slate-900 dark:text-white truncate">
                        {events?.find(e => e.type === 'prova' && e.status !== 'concluido' && new Date(e.start_date) > new Date())?.title || "Nenhuma"}
                    </h3>
                </div>
            </div>
            <p className="mt-4 text-sm text-emerald-600/80 dark:text-emerald-500/80">
                 {events?.find(e => e.type === 'prova' && e.status !== 'concluido' && new Date(e.start_date) > new Date()) 
                    ? format(new Date(events.find(e => e.type === 'prova' && e.status !== 'concluido' && new Date(e.start_date) > new Date()).start_date), "dd 'de' MMM", {locale: ptBR}) 
                    : "Tudo tranquilo"}
            </p>
        </div>
      </div>

      {/* Main Content Tabs */}
      <div className="mt-8">
        <Tabs defaultValue="proximos" onValueChange={setActiveTab} className="w-full">
            <div className="flex items-center justify-between mb-6">
                <TabsList className="bg-slate-100/50 dark:bg-slate-800 p-1 rounded-xl">
                    <TabsTrigger value="proximos" className="rounded-lg px-4 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:shadow-sm data-[state=active]:text-slate-900 dark:data-[state=active]:text-white dark:text-slate-400">Próximos</TabsTrigger>
                    <TabsTrigger value="hoje" className="rounded-lg px-4 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:shadow-sm data-[state=active]:text-slate-900 dark:data-[state=active]:text-white dark:text-slate-400">Hoje</TabsTrigger>
                    <TabsTrigger value="pendentes" className="rounded-lg px-4 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:shadow-sm data-[state=active]:text-slate-900 dark:data-[state=active]:text-white dark:text-slate-400">Pendentes</TabsTrigger>
                </TabsList>
            </div>

            <TabsContent value="proximos" className="mt-0">
                <EventList events={getFilteredEvents()} onToggleStatus={handleToggleStatus} onDelete={handleDelete} onEdit={handleEdit} isLoading={isLoading} />
            </TabsContent>
            <TabsContent value="hoje" className="mt-0">
                <EventList events={getFilteredEvents()} onToggleStatus={handleToggleStatus} onDelete={handleDelete} onEdit={handleEdit} isLoading={isLoading} />
            </TabsContent>
            <TabsContent value="pendentes" className="mt-0">
                <EventList events={getFilteredEvents()} onToggleStatus={handleToggleStatus} onDelete={handleDelete} onEdit={handleEdit} isLoading={isLoading} />
            </TabsContent>
        </Tabs>
      </div>

      <EventForm 
        event={editingEvent} 
        isOpen={!!editingEvent} 
        onOpenChange={(open) => !open && setEditingEvent(null)}
        onSuccess={() => {
            setEditingEvent(null);
            queryClient.invalidateQueries(['events']);
        }}
      />
    </div>
  );
}