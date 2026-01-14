import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MessageSquare, Bot } from 'lucide-react';

export default function Chatbot() {
  return (
    <AppLayout title="Chatbot" description="Triagem automática com IA">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-serif flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-primary" />
            Chatbot de Pré-Triagem
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="p-4 bg-info/10 rounded-full mb-4">
              <Bot className="w-12 h-12 text-info" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Módulo em Desenvolvimento</h3>
            <p className="text-muted-foreground max-w-md">
              O chatbot com Inteligência Artificial para triagem automática de clientes 
              será implementado em uma fase futura.
            </p>
          </div>
        </CardContent>
      </Card>
    </AppLayout>
  );
}
