import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { 
  Webhook, 
  Instagram, 
  MessageCircle, 
  Send, 
  Mail,
  Copy,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Loader2,
  Info
} from 'lucide-react';

interface IntegrationConfig {
  id: string;
  user_id: string;
  integration_type: string;
  webhook_url: string | null;
  is_active: boolean;
  config: Record<string, unknown>;
  last_triggered_at: string | null;
}

const INTEGRATIONS = [
  {
    type: 'n8n',
    name: 'n8n Webhooks',
    description: 'Automação de fluxos de trabalho',
    icon: Webhook,
    color: 'text-orange-500',
  },
  {
    type: 'instagram',
    name: 'Instagram',
    description: 'Receba leads do Instagram via n8n',
    icon: Instagram,
    color: 'text-pink-500',
  },
  {
    type: 'whatsapp',
    name: 'WhatsApp',
    description: 'Notificações via WhatsApp',
    icon: MessageCircle,
    color: 'text-green-500',
  },
  {
    type: 'telegram',
    name: 'Telegram',
    description: 'Alertas e lembretes via Telegram',
    icon: Send,
    color: 'text-blue-500',
  },
  {
    type: 'email',
    name: 'E-mail',
    description: 'Notificações por e-mail',
    icon: Mail,
    color: 'text-purple-500',
  },
];

const WEBHOOK_EVENTS = [
  { event: 'client.created', description: 'Novo cliente cadastrado' },
  { event: 'client.updated', description: 'Cliente atualizado' },
  { event: 'session.scheduled', description: 'Sessão agendada' },
  { event: 'session.completed', description: 'Sessão concluída' },
  { event: 'session.cancelled', description: 'Sessão cancelada' },
  { event: 'payment.pending', description: 'Pagamento pendente' },
  { event: 'payment.received', description: 'Pagamento recebido' },
  { event: 'lead.qualified', description: 'Lead qualificado pelo chatbot' },
];

export function IntegrationSettings() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [webhookUrl, setWebhookUrl] = useState('');
  const projectUrl = import.meta.env.VITE_SUPABASE_URL;

  const { data: integrations, isLoading } = useQuery({
    queryKey: ['integration-configs'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('integration_configs')
        .select('*');
      
      if (error) throw error;
      return data as IntegrationConfig[];
    },
    enabled: !!user,
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ type, isActive, webhookUrl }: { type: string; isActive: boolean; webhookUrl?: string }) => {
      if (!user) throw new Error('Usuário não autenticado');

      const existing = integrations?.find(i => i.integration_type === type);

      if (existing) {
        const { error } = await supabase
          .from('integration_configs')
          .update({ is_active: isActive, webhook_url: webhookUrl || existing.webhook_url })
          .eq('id', existing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('integration_configs')
          .insert({
            user_id: user.id,
            integration_type: type,
            is_active: isActive,
            webhook_url: webhookUrl || null,
          });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['integration-configs'] });
      toast.success('Integração atualizada!');
    },
    onError: (error) => {
      toast.error('Erro ao atualizar: ' + error.message);
    },
  });

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copiado para a área de transferência!');
  };

  const getIntegrationStatus = (type: string) => {
    const config = integrations?.find(i => i.integration_type === type);
    return config?.is_active || false;
  };

  const getIntegrationConfig = (type: string) => {
    return integrations?.find(i => i.integration_type === type);
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* n8n Webhook Configuration */}
      <Card className="border-orange-200 dark:border-orange-900">
        <CardHeader>
          <CardTitle className="text-lg font-serif flex items-center gap-2">
            <Webhook className="w-5 h-5 text-orange-500" />
            Configuração n8n
          </CardTitle>
          <CardDescription>
            Configure webhooks para automação com n8n
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
            <div>
              <p className="font-medium">Status da Integração</p>
              <p className="text-sm text-muted-foreground">Ativar para receber eventos via webhook</p>
            </div>
            <Switch
              checked={getIntegrationStatus('n8n')}
              onCheckedChange={(checked) => toggleMutation.mutate({ type: 'n8n', isActive: checked })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="n8n-webhook">URL do Webhook n8n</Label>
            <div className="flex gap-2">
              <Input
                id="n8n-webhook"
                value={getIntegrationConfig('n8n')?.webhook_url || webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                placeholder="https://seu-n8n.com/webhook/..."
              />
              <Button 
                variant="secondary"
                onClick={() => toggleMutation.mutate({ 
                  type: 'n8n', 
                  isActive: true, 
                  webhookUrl: webhookUrl 
                })}
              >
                Salvar
              </Button>
            </div>
          </div>

          <div className="mt-4">
            <p className="text-sm font-medium mb-2">Eventos Disponíveis:</p>
            <div className="grid gap-2 md:grid-cols-2">
              {WEBHOOK_EVENTS.map((event) => (
                <div key={event.event} className="flex items-center gap-2 text-sm p-2 bg-background rounded border">
                  <code className="text-xs bg-muted px-1.5 py-0.5 rounded">{event.event}</code>
                  <span className="text-muted-foreground">{event.description}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 bg-blue-50 dark:bg-blue-950/30 rounded-lg border border-blue-200 dark:border-blue-900">
            <div className="flex items-start gap-2">
              <Info className="w-5 h-5 text-blue-500 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-blue-700 dark:text-blue-300">Como configurar no n8n:</p>
                <ol className="list-decimal list-inside mt-1 text-blue-600 dark:text-blue-400 space-y-1">
                  <li>Crie um novo workflow no n8n</li>
                  <li>Adicione um trigger "Webhook"</li>
                  <li>Copie a URL gerada e cole acima</li>
                  <li>Configure as ações desejadas (Telegram, WhatsApp, etc.)</li>
                </ol>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Instagram Integration */}
      <Card className="border-pink-200 dark:border-pink-900">
        <CardHeader>
          <CardTitle className="text-lg font-serif flex items-center gap-2">
            <Instagram className="w-5 h-5 text-pink-500" />
            Instagram - @psicologa.reginacelia
          </CardTitle>
          <CardDescription>
            Capture leads automaticamente do Instagram via n8n
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-3">
              <img 
                src="https://upload.wikimedia.org/wikipedia/commons/thumb/e/e7/Instagram_logo_2016.svg/132px-Instagram_logo_2016.svg.png" 
                alt="Instagram" 
                className="w-10 h-10"
              />
              <div>
                <p className="font-medium">@psicologa.reginacelia</p>
                <p className="text-sm text-muted-foreground">Psicóloga Regina Célia - CRP 02/26010</p>
              </div>
            </div>
            <Button variant="outline" size="sm" asChild>
              <a href="https://www.instagram.com/psicologa.reginacelia/" target="_blank" rel="noopener noreferrer">
                <ExternalLink className="w-4 h-4 mr-2" />
                Ver Perfil
              </a>
            </Button>
          </div>

          <div className="p-4 bg-pink-50 dark:bg-pink-950/30 rounded-lg border border-pink-200 dark:border-pink-900">
            <p className="text-sm font-medium text-pink-700 dark:text-pink-300 mb-2">
              Automação Instagram via n8n:
            </p>
            <ul className="text-sm text-pink-600 dark:text-pink-400 space-y-1">
              <li>• Capture DMs e comentários automaticamente</li>
              <li>• Converta mensagens em leads no sistema</li>
              <li>• Responda automaticamente com informações</li>
              <li>• Agende sessões diretamente pelo Instagram</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Other Integrations */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-serif">Canais de Notificação</CardTitle>
          <CardDescription>
            Configure os canais para envio de lembretes e alertas
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {INTEGRATIONS.filter(i => !['n8n', 'instagram'].includes(i.type)).map((integration) => (
              <div key={integration.type} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg bg-muted ${integration.color}`}>
                    <integration.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-medium">{integration.name}</p>
                    <p className="text-sm text-muted-foreground">{integration.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {getIntegrationStatus(integration.type) ? (
                    <Badge variant="default" className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300">
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      Ativo
                    </Badge>
                  ) : (
                    <Badge variant="secondary">
                      <XCircle className="w-3 h-3 mr-1" />
                      Inativo
                    </Badge>
                  )}
                  <Switch
                    checked={getIntegrationStatus(integration.type)}
                    onCheckedChange={(checked) => toggleMutation.mutate({ type: integration.type, isActive: checked })}
                  />
                </div>
              </div>
            ))
            }
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
