import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Plus, Loader2, Bell, Repeat, Calendar as CalendarIcon } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';

export default function EventForm({ event, isOpen, onOpenChange, onSuccess, triggerButton }) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const isControlled = typeof isOpen !== 'undefined';
  const show = isControlled ? isOpen : internalIsOpen;
  const setShow = isControlled ? onOpenChange : setInternalIsOpen;

  const { register, handleSubmit, reset, setValue, watch, getValues } = useForm({
    defaultValues: {
      type: 'tarefa',
      priority: 'media',
      status: 'pendente',
      notifications_enabled: true,
      is_continuous: false
    }
  });

  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  useEffect(() => {
    if (show) {
        if (event) {
            reset({
                ...event,
                start_date: event.start_date ? new Date(event.start_date).toISOString().slice(0, 16) : '',
                end_date: event.end_date ? new Date(event.end_date).toISOString().slice(0, 16) : ''
            });
        } else {
            reset({
                title: '',
                description: '',
                type: 'tarefa',
                priority: 'media',
                status: 'pendente',
                notifications_enabled: true,
                is_continuous: false,
                start_date: '',
                end_date: ''
            });
        }
    }
  }, [event, show, reset]);

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
        const payload = {
            ...data,
            start_date: new Date(data.start_date).toISOString(),
            end_date: data.end_date ? new Date(data.end_date).toISOString() : new Date(data.start_date).toISOString()
        };
        
        if (event?.id) {
            await base44.entities.Event.update(event.id, payload);
        } else {
            await base44.entities.Event.create(payload);
        }

        setShow(false);
        if (onSuccess) onSuccess();
        if (!isControlled) reset(); 
    } catch (error) {
        console.error("Erro ao salvar evento:", error);
        alert("Erro ao salvar evento. Tente novamente.");
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <Dialog open={show} onOpenChange={setShow}>
      {!isControlled && (
          <DialogTrigger asChild>
            {triggerButton || (
                <Button className="bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 rounded-full px-6 shadow-lg shadow-slate-200/50 dark:shadow-none transition-all hover:shadow-slate-300/50">
                <Plus className="w-4 h-4 mr-2" /> Novo Evento
                </Button>
            )}
          </DialogTrigger>
      )}
      <DialogContent className="bg-white dark:bg-slate-900 sm:max-w-[425px] rounded-2xl border-slate-100 dark:border-slate-800 shadow-2xl p-6">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-xl font-semibold text-slate-900 dark:text-white">
              {event ? 'Editar Evento' : 'Novo Compromisso'}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title" className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Título</Label>
            <Input 
                id="title" 
                placeholder="Ex: Reunião de Projeto" 
                {...register('title', { required: true })} 
                className="border-slate-200 dark:border-slate-700 dark:bg-slate-950 dark:text-white focus:ring-slate-900/10 focus:border-slate-900 rounded-lg"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div className="space-y-2">
                <Label className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Tipo</Label>
                <Select 
                    onValueChange={(val) => setValue('type', val)} 
                    defaultValue={event?.type || "tarefa"}
                >
                    <SelectTrigger className="border-slate-200 dark:border-slate-700 dark:bg-slate-950 dark:text-white rounded-lg">
                        <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="tarefa">Tarefa</SelectItem>
                        <SelectItem value="prova">Prova</SelectItem>
                        <SelectItem value="reuniao">Reunião</SelectItem>
                        <SelectItem value="compromisso">Compromissos</SelectItem>
                        <SelectItem value="conta">Conta</SelectItem>
                    </SelectContent>
                </Select>
             </div>
             <div className="space-y-2">
                <Label className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Prioridade</Label>
                <Select 
                    onValueChange={(val) => setValue('priority', val)} 
                    defaultValue={event?.priority || "media"}
                >
                    <SelectTrigger className="border-slate-200 dark:border-slate-700 dark:bg-slate-950 dark:text-white rounded-lg">
                        <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="baixa">Baixa</SelectItem>
                        <SelectItem value="media">Média</SelectItem>
                        <SelectItem value="alta">Alta</SelectItem>
                    </SelectContent>
                </Select>
             </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
             <div className="space-y-2">
                <Label htmlFor="start_date" className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Data e Hora</Label>
                <input type="hidden" {...register('start_date', { required: true })} />
                <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal border-slate-200 dark:border-slate-700 dark:bg-slate-950 dark:text-white rounded-lg",
                        !watch('start_date') && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {watch('start_date') ? (
                        format(new Date(watch('start_date')), "dd 'de' MMMM 'às' HH:mm", { locale: ptBR })
                      ) : (
                        <span>Selecione uma data</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <div className="p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl shadow-xl">
                        <Calendar
                          mode="single"
                          selected={watch('start_date') ? new Date(watch('start_date')) : undefined}
                          onSelect={(date) => {
                              if (!date) return;
                              const currentStr = getValues('start_date') || new Date().toISOString();
                              const current = new Date(currentStr);
                              date.setHours(current.getHours());
                              date.setMinutes(current.getMinutes());
                              setValue('start_date', format(date, "yyyy-MM-dd'T'HH:mm"), { shouldValidate: true });
                          }}
                          initialFocus
                          className="p-0 pointer-events-auto"
                        />
                        <div className="p-3 border-t border-slate-100 dark:border-slate-800 mt-3 space-y-3">
                            <div className="flex items-center gap-2">
                                <Label className="text-xs font-medium text-slate-500">Horário:</Label>
                                <Input 
                                    type="time" 
                                    value={watch('start_date') ? format(new Date(watch('start_date')), 'HH:mm') : ''}
                                    onChange={(e) => {
                                        const timeStr = e.target.value;
                                        if (!timeStr) return;
                                        const currentStr = getValues('start_date') || new Date().toISOString();
                                        const datePart = currentStr.split('T')[0];
                                        setValue('start_date', `${datePart}T${timeStr}`, { shouldValidate: true });
                                    }}
                                    className="h-8 text-sm"
                                />
                            </div>
                            <Button 
                                type="button" 
                                className="w-full bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 h-8 text-xs"
                                onClick={() => setIsCalendarOpen(false)}
                            >
                                Ok
                            </Button>
                        </div>
                    </div>
                  </PopoverContent>
                </Popover>
             </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Descrição (Opcional)</Label>
            <Textarea 
                id="description" 
                placeholder="Detalhes..." 
                {...register('description')} 
                className="border-slate-200 dark:border-slate-700 dark:bg-slate-950 dark:text-white rounded-lg min-h-[80px] resize-none"
            />
          </div>

          <div className="flex items-center space-x-2 bg-slate-50 dark:bg-slate-800 p-3 rounded-lg border border-slate-100 dark:border-slate-700">
             <Bell className="w-4 h-4 text-slate-500 dark:text-slate-400" />
             <div className="flex-1">
                 <Label htmlFor="notifications" className="text-sm font-medium text-slate-700 dark:text-slate-200 cursor-pointer">Notificações</Label>
                 <p className="text-xs text-slate-500 dark:text-slate-400">Receber lembretes para este evento</p>
             </div>
             <Switch 
                id="notifications" 
                checked={watch('notifications_enabled')} 
                onCheckedChange={(checked) => setValue('notifications_enabled', checked)}
             />
          </div>

          {watch('type') === 'conta' && (
              <div className="flex items-center space-x-2 bg-slate-50 dark:bg-slate-800 p-3 rounded-lg border border-slate-100 dark:border-slate-700 animate-in slide-in-from-top-2">
                 <Repeat className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                 <div className="flex-1">
                     <Label htmlFor="is_continuous" className="text-sm font-medium text-slate-700 dark:text-slate-200 cursor-pointer">Conta Contínua</Label>
                     <p className="text-xs text-slate-500 dark:text-slate-400">Repetir mensalmente</p>
                 </div>
                 <Switch 
                    id="is_continuous" 
                    checked={watch('is_continuous')} 
                    onCheckedChange={(checked) => setValue('is_continuous', checked)}
                 />
              </div>
          )}

          <DialogFooter className="mt-6 pt-2">
            <DialogClose asChild>
                <Button type="button" variant="ghost" className="mr-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">Cancelar</Button>
            </DialogClose>
            <Button type="submit" disabled={isLoading} className="bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-900 rounded-lg w-full sm:w-auto">
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              {event ? 'Salvar Alterações' : 'Criar Evento'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}