import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { 
  format, 
  isSameDay, 
  startOfDay, 
  addHours,
  isToday,
  isBefore,
  parseISO
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { 
  Clock, 
  Video, 
  Globe, 
  MapPin, 
  Plus,
  ChevronLeft,
  ChevronRight,
  User
} from 'lucide-react';

interface Session {
  id: string;
  scheduled_at: string;
  duration_minutes: number;
  status: string;
  meeting_link: string | null;
  client: {
    id: string;
    name: string;
    email: string;
    timezone: string;
    country: string;
    is_international: boolean;
  } | null;
}

interface SessionCalendarProps {
  sessions: Session[];
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
  onSessionClick: (session: Session) => void;
  onNewSession: (date: Date) => void;
  isLoading: boolean;
}

const statusColors: Record<string, string> = {
  scheduled: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
  confirmed: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
  completed: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
  no_show: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300',
};

const statusLabels: Record<string, string> = {
  scheduled: 'Agendada',
  confirmed: 'Confirmada',
  completed: 'Realizada',
  cancelled: 'Cancelada',
  no_show: 'Não Compareceu',
};

export function SessionCalendar({
  sessions,
  selectedDate,
  onDateSelect,
  onSessionClick,
  onNewSession,
  isLoading,
}: SessionCalendarProps) {
  // Get sessions for selected date
  const selectedDateSessions = useMemo(() => {
    return sessions
      .filter(s => isSameDay(parseISO(s.scheduled_at), selectedDate))
      .sort((a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime());
  }, [sessions, selectedDate]);

  // Get dates that have sessions
  const datesWithSessions = useMemo(() => {
    const dates = new Set<string>();
    sessions.forEach(s => {
      dates.add(format(parseISO(s.scheduled_at), 'yyyy-MM-dd'));
    });
    return dates;
  }, [sessions]);

  // Custom day render to show dots for sessions
  const modifiers = useMemo(() => ({
    hasSession: (date: Date) => datesWithSessions.has(format(date, 'yyyy-MM-dd')),
  }), [datesWithSessions]);

  const modifiersStyles = {
    hasSession: {
      fontWeight: 'bold',
    },
  };

  const formatTimeWithTimezone = (date: string, clientTimezone?: string) => {
    const sessionDate = parseISO(date);
    const brazilTime = format(sessionDate, 'HH:mm', { locale: ptBR });
    
    if (clientTimezone && clientTimezone !== 'America/Sao_Paulo') {
      // Show both times for international clients
      return (
        <div className="flex items-center gap-1 text-xs">
          <span className="font-medium">{brazilTime}</span>
          <span className="text-muted-foreground">(BR)</span>
        </div>
      );
    }
    
    return <span className="font-medium">{brazilTime}</span>;
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[350px_1fr]">
      {/* Calendar */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-serif">Calendário</CardTitle>
        </CardHeader>
        <CardContent>
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={(date) => date && onDateSelect(date)}
            locale={ptBR}
            modifiers={modifiers}
            modifiersStyles={modifiersStyles}
            className="rounded-md pointer-events-auto"
            components={{
              DayContent: ({ date }) => {
                const hasSession = datesWithSessions.has(format(date, 'yyyy-MM-dd'));
                return (
                  <div className="relative w-full h-full flex items-center justify-center">
                    <span>{format(date, 'd')}</span>
                    {hasSession && (
                      <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-primary" />
                    )}
                  </div>
                );
              },
            }}
          />
        </CardContent>
      </Card>

      {/* Day Schedule */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <div>
            <CardTitle className="text-lg font-serif">
              {isToday(selectedDate) ? 'Hoje' : format(selectedDate, "EEEE, d 'de' MMMM", { locale: ptBR })}
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {selectedDateSessions.length} {selectedDateSessions.length === 1 ? 'sessão' : 'sessões'}
            </p>
          </div>
          <Button onClick={() => onNewSession(selectedDate)} size="sm" className="gap-2">
            <Plus className="w-4 h-4" />
            Agendar
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">
              Carregando sessões...
            </div>
          ) : selectedDateSessions.length > 0 ? (
            <div className="space-y-3">
              {selectedDateSessions.map((session) => {
                const isPast = isBefore(parseISO(session.scheduled_at), new Date());
                return (
                  <div
                    key={session.id}
                    onClick={() => onSessionClick(session)}
                    className={`p-4 rounded-lg border cursor-pointer transition-all hover:shadow-md ${
                      isPast && session.status !== 'completed' 
                        ? 'bg-muted/50 border-muted' 
                        : 'bg-card hover:bg-accent/50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        {/* Time */}
                        <div className="flex items-center gap-2 mb-2">
                          <Clock className="w-4 h-4 text-primary" />
                          {formatTimeWithTimezone(session.scheduled_at, session.client?.timezone)}
                          <span className="text-xs text-muted-foreground">
                            ({session.duration_minutes} min)
                          </span>
                        </div>

                        {/* Client */}
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium truncate">
                            {session.client?.name || 'Cliente não encontrado'}
                          </span>
                          {session.client?.is_international ? (
                            <Globe className="w-4 h-4 text-info" />
                          ) : (
                            <MapPin className="w-4 h-4 text-muted-foreground" />
                          )}
                        </div>

                        {/* Meeting Link */}
                        {session.meeting_link && (
                          <div className="flex items-center gap-2 mt-2">
                            <Video className="w-4 h-4 text-green-600" />
                            <a
                              href={session.meeting_link}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="text-sm text-primary hover:underline truncate"
                            >
                              Abrir reunião
                            </a>
                          </div>
                        )}
                      </div>

                      {/* Status */}
                      <Badge className={statusColors[session.status]}>
                        {statusLabels[session.status]}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="p-4 bg-muted/50 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Clock className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground mb-4">
                Nenhuma sessão agendada para este dia.
              </p>
              <Button onClick={() => onNewSession(selectedDate)} variant="outline" className="gap-2">
                <Plus className="w-4 h-4" />
                Agendar sessão
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
