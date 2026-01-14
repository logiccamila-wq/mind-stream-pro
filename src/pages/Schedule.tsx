import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { AppLayout } from '@/components/layout/AppLayout';
import { SessionCalendar } from '@/components/schedule/SessionCalendar';
import { SessionList } from '@/components/schedule/SessionList';
import { SessionDialog } from '@/components/schedule/SessionDialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { Plus, Calendar, List } from 'lucide-react';
import type { Database } from '@/integrations/supabase/types';

type SessionStatus = Database['public']['Enums']['session_status'];

export interface SessionFormData {
  client_id: string;
  scheduled_at: Date;
  duration_minutes: number;
  status: SessionStatus;
  meeting_link: string;
  notes: string;
}

const initialFormData: SessionFormData = {
  client_id: '',
  scheduled_at: new Date(),
  duration_minutes: 50,
  status: 'scheduled',
  meeting_link: '',
  notes: '',
};

export default function Schedule() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<any>(null);
  const [formData, setFormData] = useState<SessionFormData>(initialFormData);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const { data: sessions, isLoading: sessionsLoading } = useQuery({
    queryKey: ['sessions'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('sessions')
        .select(`
          *,
          client:clients(id, name, email, timezone, country, is_international)
        `)
        .order('scheduled_at', { ascending: true });
      
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const { data: clients } = useQuery({
    queryKey: ['clients-list'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('clients')
        .select('id, name, email, timezone, country, is_international')
        .in('status', ['active', 'potential', 'lead'])
        .order('name');
      
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const createMutation = useMutation({
    mutationFn: async (data: SessionFormData) => {
      const { error } = await supabase.from('sessions').insert({
        client_id: data.client_id,
        scheduled_at: data.scheduled_at.toISOString(),
        duration_minutes: data.duration_minutes,
        status: data.status,
        meeting_link: data.meeting_link || null,
        notes: data.notes || null,
        user_id: user!.id,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
      queryClient.invalidateQueries({ queryKey: ['today-sessions'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      toast.success('Sessão agendada com sucesso!');
      setIsDialogOpen(false);
      setFormData(initialFormData);
    },
    onError: (error) => {
      toast.error('Erro ao agendar sessão: ' + error.message);
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: SessionFormData }) => {
      const { error } = await supabase
        .from('sessions')
        .update({
          client_id: data.client_id,
          scheduled_at: data.scheduled_at.toISOString(),
          duration_minutes: data.duration_minutes,
          status: data.status,
          meeting_link: data.meeting_link || null,
          notes: data.notes || null,
        })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
      queryClient.invalidateQueries({ queryKey: ['today-sessions'] });
      toast.success('Sessão atualizada com sucesso!');
      setIsDialogOpen(false);
      setEditingSession(null);
      setFormData(initialFormData);
    },
    onError: (error) => {
      toast.error('Erro ao atualizar sessão: ' + error.message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('sessions').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
      queryClient.invalidateQueries({ queryKey: ['today-sessions'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      toast.success('Sessão removida!');
    },
    onError: (error) => {
      toast.error('Erro ao remover: ' + error.message);
    },
  });

  const handleSubmit = () => {
    if (!formData.client_id) {
      toast.error('Selecione um cliente');
      return;
    }

    if (editingSession) {
      updateMutation.mutate({ id: editingSession.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const openEditDialog = (session: any) => {
    setEditingSession(session);
    setFormData({
      client_id: session.client_id,
      scheduled_at: new Date(session.scheduled_at),
      duration_minutes: session.duration_minutes,
      status: session.status,
      meeting_link: session.meeting_link || '',
      notes: session.notes || '',
    });
    setIsDialogOpen(true);
  };

  const openNewDialog = (date?: Date) => {
    setEditingSession(null);
    setFormData({
      ...initialFormData,
      scheduled_at: date || new Date(),
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja remover esta sessão?')) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <AppLayout title="Agenda" description="Gerencie suas sessões e horários">
      <div className="flex justify-between items-center mb-6">
        <div />
        <Button onClick={() => openNewDialog()} className="gap-2">
          <Plus className="w-4 h-4" />
          Nova Sessão
        </Button>
      </div>

      <Tabs defaultValue="calendar" className="space-y-6">
        <TabsList>
          <TabsTrigger value="calendar" className="gap-2">
            <Calendar className="w-4 h-4" />
            Calendário
          </TabsTrigger>
          <TabsTrigger value="list" className="gap-2">
            <List className="w-4 h-4" />
            Lista
          </TabsTrigger>
        </TabsList>

        <TabsContent value="calendar">
          <SessionCalendar
            sessions={sessions || []}
            selectedDate={selectedDate}
            onDateSelect={setSelectedDate}
            onSessionClick={openEditDialog}
            onNewSession={openNewDialog}
            isLoading={sessionsLoading}
          />
        </TabsContent>

        <TabsContent value="list">
          <SessionList
            sessions={sessions || []}
            onEdit={openEditDialog}
            onDelete={handleDelete}
            isLoading={sessionsLoading}
          />
        </TabsContent>
      </Tabs>

      <SessionDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        formData={formData}
        setFormData={setFormData}
        clients={clients || []}
        onSubmit={handleSubmit}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        isEditing={!!editingSession}
      />
    </AppLayout>
  );
}
