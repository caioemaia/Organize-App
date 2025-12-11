import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import EventForm from '../Components/EventForm.js/index.js';
import EventList from '../Components/EventList.js/index.js';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, FilterX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function EventsPage() {
    const queryClient = useQueryClient();
    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');
    
    // Initialize priority filter from URL params
    const urlParams = new URLSearchParams(window.location.search);
    const [priorityFilter, setPriorityFilter] = useState(urlParams.get('priority') || 'all');
    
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

    const filterEvents = (list) => {
        return list?.filter(event => {
            const matchesSearch = event.title.toLowerCase().includes(search.toLowerCase());
            const matchesType = typeFilter === 'all' || event.type === typeFilter;
            const matchesPriority = priorityFilter === 'all' || event.priority === priorityFilter;
            return matchesSearch && matchesType && matchesPriority;
        }) || [];
    };

    const pendingEvents = filterEvents(events?.filter(e => e.status !== 'concluido'));
    const completedEvents = filterEvents(events?.filter(e => e.status === 'concluido'));

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Agenda Completa</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">Gerencie todos os seus compromissos e tarefas.</p>
                </div>
                <EventForm onSuccess={() => queryClient.invalidateQueries(['events'])} />
            </div>

            <Tabs defaultValue="agenda" className="w-full">
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-6">
                    <TabsList className="bg-slate-100/50 dark:bg-slate-800 p-1 rounded-xl w-full md:w-auto">
                        <TabsTrigger value="agenda" className="flex-1 md:flex-none rounded-lg px-6 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:shadow-sm data-[state=active]:text-slate-900 dark:data-[state=active]:text-white dark:text-slate-400 transition-all">Agenda</TabsTrigger>
                        <TabsTrigger value="concluidos" className="flex-1 md:flex-none rounded-lg px-6 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:shadow-sm data-[state=active]:text-slate-900 dark:data-[state=active]:text-white dark:text-slate-400 transition-all">Concluídos</TabsTrigger>
                    </TabsList>

                    <div className="bg-white dark:bg-slate-900 p-1.5 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm flex gap-2 items-center w-full md:w-auto">
                         <div className="relative flex-1 md:w-64">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                            <Input 
                                placeholder="Buscar..." 
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-9 border-none bg-transparent focus-visible:ring-0 h-9 placeholder:text-slate-400 dark:text-white"
                            />
                        </div>
                        <div className="w-px h-5 bg-slate-100 dark:bg-slate-800 mx-1"></div>
                        <Select value={typeFilter} onValueChange={setTypeFilter}>
                            <SelectTrigger className="w-[110px] border-none bg-transparent focus:ring-0 h-9 shadow-none dark:text-white">
                                <SelectValue placeholder="Tipo" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Todos</SelectItem>
                                <SelectItem value="tarefa">Tarefas</SelectItem>
                                <SelectItem value="prova">Provas</SelectItem>
                                <SelectItem value="reuniao">Reuniões</SelectItem>
                                <SelectItem value="compromisso">Compromissos</SelectItem>
                                <SelectItem value="conta">Contas</SelectItem>
                            </SelectContent>
                        </Select>

                        <div className="w-px h-5 bg-slate-100 dark:bg-slate-800 mx-1"></div>

                        <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                            <SelectTrigger className="w-[110px] border-none bg-transparent focus:ring-0 h-9 shadow-none dark:text-white">
                                <SelectValue placeholder="Prioridade" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Todas</SelectItem>
                                <SelectItem value="alta">Alta</SelectItem>
                                <SelectItem value="media">Média</SelectItem>
                                <SelectItem value="baixa">Baixa</SelectItem>
                            </SelectContent>
                        </Select>

                         {(search || typeFilter !== 'all' || priorityFilter !== 'all') && (
                             <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 text-slate-400 hover:text-rose-500"
                                onClick={() => { setSearch(''); setTypeFilter('all'); setPriorityFilter('all'); }}
                             >
                                <FilterX className="w-4 h-4" />
                             </Button>
                         )}
                    </div>
                </div>

                <TabsContent value="agenda" className="mt-0 focus-visible:ring-0">
                    <EventList 
                        events={pendingEvents} 
                        isLoading={isLoading} 
                        onToggleStatus={(id, status) => updateStatusMutation.mutate({ id, status })}
                        onDelete={(id) => deleteEventMutation.mutate(id)}
                        onEdit={setEditingEvent}
                    />
                </TabsContent>
                
                <TabsContent value="concluidos" className="mt-0 focus-visible:ring-0">
                    <EventList 
                        events={completedEvents} 
                        isLoading={isLoading} 
                        onToggleStatus={(id, status) => updateStatusMutation.mutate({ id, status })}
                        onDelete={(id) => deleteEventMutation.mutate(id)}
                        onEdit={setEditingEvent}
                    />
                </TabsContent>
            </Tabs>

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