import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { 
  BarChart3, 
  Users, 
  Database, 
  Activity, 
  TrendingUp, 
  Clock,
  Plus,
  Settings,
  Shield,
  FileText,
  UserCheck,
  BarChart2
} from 'lucide-react';
import axios from 'axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

interface DataRecord {
  id: string;
  title: string;
  category: string;
  created_at: string;
}

const Dashboard: React.FC = () => {
  const { user, token } = useAuth();
  const [recentRecords, setRecentRecords] = useState<DataRecord[]>([]);
  const [stats, setStats] = useState({ total: 0, public: 0 });
  const [loading, setLoading] = useState(true);

  const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || '/api',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch recent records
      const response = await api.get('/data?limit=5&sort=created_at');
      setRecentRecords(response.data.data);
      setStats({
        total: response.data.meta.total,
        public: 0 // Placeholder as we don't have this stat easily without another query
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const quickActions = [
    {
      title: 'Novo Registro',
      description: 'Criar nova entrada de dados',
      icon: Plus,
      href: '/data',
      color: 'bg-blue-500 hover:bg-blue-600',
    },
    {
      title: 'Meus Dados',
      description: 'Gerenciar registros',
      icon: Database,
      href: '/data',
      color: 'bg-green-500 hover:bg-green-600',
    },
    {
      title: 'Meu Perfil',
      description: 'Configurações da conta',
      icon: Settings,
      href: '/profile',
      color: 'bg-purple-500 hover:bg-purple-600',
    },
  ];

  if (user?.role === 'admin') {
    quickActions.push({
      title: 'Painel Admin',
      description: 'Gerenciar usuários',
      icon: Shield,
      href: '/admin',
      color: 'bg-red-500 hover:bg-red-600',
    });
  }

  return (
    <div className="min-h-screen bg-gray-50/50 p-6 md:p-8 space-y-8">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Olá, {user?.name || 'Usuário'}! 👋
          </h1>
          <p className="text-gray-500 mt-1">
            Aqui está o resumo das suas atividades hoje.
          </p>
        </div>
        <div className="flex items-center gap-2">
           <span className="text-sm text-gray-500 bg-white px-3 py-1 rounded-full shadow-sm border">
             {new Date().toLocaleDateString('pt-BR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
           </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Registros</CardTitle>
            <Database className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-8 w-20" /> : (
              <div className="text-2xl font-bold">{stats.total}</div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              +20.1% em relação ao mês anterior
            </p>
          </CardContent>
        </Card>
        
        <Card className="shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Atividade Recente</CardTitle>
            <Activity className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
             {loading ? <Skeleton className="h-8 w-20" /> : (
              <div className="text-2xl font-bold">Ativo</div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Último login agora
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sessão Atual</CardTitle>
            <Clock className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Online</div>
            <p className="text-xs text-muted-foreground mt-1">
              Sessão segura ativa
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Nível de Acesso</CardTitle>
            <UserCheck className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold capitalize">{user?.role || 'User'}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Conta verificada
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Recent Records */}
        <Card className="col-span-1 lg:col-span-2 shadow-sm">
          <CardHeader>
            <CardTitle>Registros Recentes</CardTitle>
            <CardDescription>
              Últimas entradas adicionadas ao sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : recentRecords.length > 0 ? (
              <div className="space-y-4">
                {recentRecords.map((record) => (
                  <div key={record.id} className="flex items-center justify-between p-4 bg-white border rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-blue-100 rounded-full">
                        <FileText className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">{record.title}</h4>
                        <p className="text-sm text-gray-500">{record.category}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-sm text-gray-500 block">{formatDate(record.created_at)}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                Nenhum registro encontrado.
              </div>
            )}
            <div className="mt-4">
              <Link to="/data">
                <Button variant="outline" className="w-full">Ver todos os registros</Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="space-y-6">
          <h3 className="text-lg font-semibold text-gray-900">Ações Rápidas</h3>
          <div className="grid grid-cols-1 gap-4">
            {quickActions.map((action, index) => (
              <Link key={index} to={action.href}>
                <div className={`p-4 rounded-xl border bg-white shadow-sm hover:shadow-md transition-all group cursor-pointer h-full`}>
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-lg ${action.color.split(' ')[0]} text-white group-hover:scale-110 transition-transform`}>
                      <action.icon className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">{action.title}</h4>
                      <p className="text-sm text-gray-500 mt-1">{action.description}</p>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
