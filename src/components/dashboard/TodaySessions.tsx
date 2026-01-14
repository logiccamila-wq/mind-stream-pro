import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format, startOfDay, endOfDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Skeleton } from '@/components/ui/skeleton';
import { Clock, Video } from 'lucide-react';

const statusLabels = {
  scheduled: 'Agendada',
  confirmed: 'Confirmada',
  completed: 'Concluída',
  cancelled: 'Cancelada',
  no_show: 'Não compareceu',
};

const statusStyles = {
  scheduled: 'bg-info/10 text-info border-info/20',
  confirmed: 'bg-success/10 text-success border-success/20',
  completed: 'bg-muted text-muted-foreground',
  cancelled: 'bg-destructive/10 text-destructive border-destructive/20',
  no_show: 'bg-warning/10 text-warning border-warning/20',
};

export function TodaySessions() {
  const today = new Date();

  const { data: sessions, isLoading } = useQuery({
    queryKey: ['today-sessions'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('sessions')
        .select(`
          *,
          clients (name, email)
        `)
        .gte('scheduled_at', startOfDay(today).toISOString())
        .lte('scheduled_at', endOfDay(today).toISOString())
        .order('scheduled_at', { ascending: true });
      
      if (error) throw error;
      return data;
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-serif flex items-center gap-2">
          <Clock className="w-5 h-5 text-primary" />
          Sessões de Hoje
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-4 border rounded-lg space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-48" />
              </div>
            ))}
          </div>
        ) : sessions && sessions.length > 0 ? (
          <div className="space-y-3">
            {sessions.map((session) => (
              <div 
                key={session.id} 
                className="p-4 border rounded-lg hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium">
                      {(session.clients as any)?.name || 'Cliente'}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(session.scheduled_at), "HH:mm", { locale: ptBR })}
                      {' - '}
                      {session.duration_minutes} min
                    </p>
                  </div>
                  <Badge 
                    variant="outline" 
                    className={statusStyles[session.status as keyof typeof statusStyles]}
                  >
                    {statusLabels[session.status as keyof typeof statusLabels]}
                  </Badge>
                </div>
                {session.meeting_link && (
                  <a 
                    href={session.meeting_link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 mt-2 text-xs text-primary hover:underline"
                  >
                    <Video className="w-3 h-3" />
                    Entrar na sessão
                  </a>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Clock className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground">
              Nenhuma sessão agendada para hoje.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
