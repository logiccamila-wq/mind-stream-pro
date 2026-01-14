import { AppLayout } from '@/components/layout/AppLayout';
import { ProfileSettings } from '@/components/settings/ProfileSettings';
import { IntegrationSettings } from '@/components/settings/IntegrationSettings';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Shield, User, Link } from 'lucide-react';

export default function Settings() {
  return (
    <AppLayout title="Configurações" description="Ajuste as preferências do sistema">
      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 lg:w-[400px]">
          <TabsTrigger value="profile" className="flex items-center gap-2">
            <User className="w-4 h-4" />
            <span className="hidden sm:inline">Perfil</span>
          </TabsTrigger>
          <TabsTrigger value="integrations" className="flex items-center gap-2">
            <Link className="w-4 h-4" />
            <span className="hidden sm:inline">Integrações</span>
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-2">
            <Shield className="w-4 h-4" />
            <span className="hidden sm:inline">Segurança</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <ProfileSettings />
        </TabsContent>

        <TabsContent value="integrations">
          <IntegrationSettings />
        </TabsContent>

        <TabsContent value="security">
          <Card className="border-warning/30 bg-warning/5">
            <CardHeader>
              <CardTitle className="text-lg font-serif flex items-center gap-2">
                <Shield className="w-5 h-5 text-warning" />
                Segurança e Privacidade
              </CardTitle>
              <CardDescription>
                Práticas essenciais de proteção de dados
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-warning/10 rounded-lg border border-warning/30">
                  <p className="font-medium text-warning mb-2">⚠️ Lembrete Importante:</p>
                  <ul className="list-disc list-inside text-muted-foreground space-y-2 text-sm">
                    <li><strong>Nunca armazene dados clínicos sensíveis</strong> neste sistema (conteúdo de sessões, diagnósticos, prontuários)</li>
                    <li>Use este sistema <strong>apenas para dados administrativos</strong> (agendamentos, pagamentos, contatos)</li>
                    <li>Mantenha <strong>prontuários em plataforma especializada</strong> e criptografada</li>
                    <li>Use <strong>videoconferências seguras</strong> (Google Meet, Zoom com criptografia) para sessões</li>
                    <li>Siga as diretrizes do <strong>CFP (Conselho Federal de Psicologia)</strong> para atendimento online</li>
                  </ul>
                </div>

                <div className="p-4 bg-primary/5 rounded-lg border">
                  <p className="font-medium text-primary mb-2">✅ Dados permitidos neste sistema:</p>
                  <ul className="list-disc list-inside text-muted-foreground space-y-1 text-sm">
                    <li>Nome e contato do cliente</li>
                    <li>Datas e horários de sessões</li>
                    <li>Status de pagamentos</li>
                    <li>País e fuso horário</li>
                    <li>Notas administrativas (não clínicas)</li>
                    <li>Links de reunião</li>
                  </ul>
                </div>

                <div className="p-4 bg-destructive/5 rounded-lg border border-destructive/30">
                  <p className="font-medium text-destructive mb-2">❌ Dados PROIBIDOS neste sistema:</p>
                  <ul className="list-disc list-inside text-muted-foreground space-y-1 text-sm">
                    <li>Conteúdo de sessões terapêuticas</li>
                    <li>Diagnósticos ou hipóteses diagnósticas</li>
                    <li>Prontuários ou evoluções clínicas</li>
                    <li>Informações sobre saúde mental</li>
                    <li>Medicações ou tratamentos</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </AppLayout>
  );
}
