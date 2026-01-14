import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { format, parseISO, isAfter, isBefore, startOfDay, endOfDay, addDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Pencil, Trash2, Video, Globe, MapPin, ExternalLink } from 'lucide-react';
import { useState, useMemo } from 'react';

interface Session {
  id: string;
  scheduled_at: string;
  duration_minutes: number;
  status: string;
  meeting_link: string | null;
  notes: string | null;
  client: {
    id: string;
    name: string;
    email: string;
    timezone: string;
    country: string;
    is_international: boolean;
  } | null;
}

interface SessionListProps {
  sessions: Session[];
  onEdit: (session: Session) => void;
  onDelete: (id: string) => void;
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

type FilterType = 'all' | 'today' | 'week' | 'upcoming' | 'past';

export function SessionList({ sessions, onEdit, onDelete, isLoading }: SessionListProps) {
  const [filter, setFilter] = useState<FilterType>('upcoming');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredSessions = useMemo(() => {
    const now = new Date();
    const today = startOfDay(now);
    const weekEnd = endOfDay(addDays(now, 7));

    return sessions
      .filter(session => {
        const sessionDate = parseISO(session.scheduled_at);

        // Date filter
        switch (filter) {
          case 'today':
            return sessionDate >= today && sessionDate <= endOfDay(now);
          case 'week':
            return sessionDate >= today && sessionDate <= weekEnd;
          case 'upcoming':
            return sessionDate >= now;
          case 'past':
            return sessionDate < now;
          default:
            return true;
        }
      })
      .filter(session => {
        // Status filter
        if (statusFilter === 'all') return true;
        return session.status === statusFilter;
      })
      .sort((a, b) => {
        const dateA = new Date(a.scheduled_at).getTime();
        const dateB = new Date(b.scheduled_at).getTime();
        return filter === 'past' ? dateB - dateA : dateA - dateB;
      });
  }, [sessions, filter, statusFilter]);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          Carregando sessões...
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="text-lg font-serif">Lista de Sessões</CardTitle>
        <div className="flex gap-2">
          <Select value={filter} onValueChange={(v) => setFilter(v as FilterType)}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Período" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas</SelectItem>
              <SelectItem value="today">Hoje</SelectItem>
              <SelectItem value="week">Esta semana</SelectItem>
              <SelectItem value="upcoming">Próximas</SelectItem>
              <SelectItem value="past">Passadas</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="scheduled">Agendada</SelectItem>
              <SelectItem value="confirmed">Confirmada</SelectItem>
              <SelectItem value="completed">Realizada</SelectItem>
              <SelectItem value="cancelled">Cancelada</SelectItem>
              <SelectItem value="no_show">Não Compareceu</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {filteredSessions.length > 0 ? (
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data/Hora</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Duração</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Link</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSessions.map((session) => (
                  <TableRow key={session.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">
                          {format(parseISO(session.scheduled_at), "dd/MM/yyyy", { locale: ptBR })}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {format(parseISO(session.scheduled_at), "HH:mm", { locale: ptBR })}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {session.client?.is_international ? (
                          <Globe className="w-4 h-4 text-info" />
                        ) : (
                          <MapPin className="w-4 h-4 text-muted-foreground" />
                        )}
                        <div>
                          <p className="font-medium">{session.client?.name || 'Cliente não encontrado'}</p>
                          <p className="text-sm text-muted-foreground">
                            {session.client?.country}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {session.duration_minutes} min
                    </TableCell>
                    <TableCell>
                      <Badge className={statusColors[session.status]}>
                        {statusLabels[session.status]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {session.meeting_link ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          asChild
                          className="gap-1 text-primary"
                        >
                          <a href={session.meeting_link} target="_blank" rel="noopener noreferrer">
                            <Video className="w-4 h-4" />
                            Abrir
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </Button>
                      ) : (
                        <span className="text-muted-foreground text-sm">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onEdit(session)}
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onDelete(session.id)}
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            Nenhuma sessão encontrada com os filtros selecionados.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
