import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { User, Mail, Phone, Instagram, CreditCard, DollarSign, Clock, Save, Loader2 } from 'lucide-react';

interface ProfessionalSettings {
  id: string;
  user_id: string;
  name: string;
  crp: string | null;
  email: string | null;
  instagram_username: string | null;
  instagram_url: string | null;
  whatsapp: string | null;
  telegram: string | null;
  pix_key: string | null;
  stripe_enabled: boolean;
  paypal_email: string | null;
  session_price_brl: number;
  session_price_usd: number;
  session_duration_minutes: number;
}

export function ProfileSettings() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    name: 'Psicóloga Regina Célia',
    crp: 'CRP 02/26010',
    email: 'psicologareginacelia47@gmail.com',
    instagram_username: 'psicologa.reginacelia',
    whatsapp: '',
    telegram: '',
    pix_key: '',
    paypal_email: '',
    session_price_brl: 200,
    session_price_usd: 50,
    session_duration_minutes: 50,
  });

  const { data: settings, isLoading } = useQuery({
    queryKey: ['professional-settings'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('professional_settings')
        .select('*')
        .maybeSingle();
      
      if (error) throw error;
      return data as ProfessionalSettings | null;
    },
    enabled: !!user,
  });

  useEffect(() => {
    if (settings) {
      setFormData({
        name: settings.name || 'Psicóloga Regina Célia',
        crp: settings.crp || 'CRP 02/26010',
        email: settings.email || 'psicologareginacelia47@gmail.com',
        instagram_username: settings.instagram_username || 'psicologa.reginacelia',
        whatsapp: settings.whatsapp || '',
        telegram: settings.telegram || '',
        pix_key: settings.pix_key || '',
        paypal_email: settings.paypal_email || '',
        session_price_brl: settings.session_price_brl || 200,
        session_price_usd: settings.session_price_usd || 50,
        session_duration_minutes: settings.session_duration_minutes || 50,
      });
    }
  }, [settings]);

  const saveMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      if (!user) throw new Error('Usuário não autenticado');

      const settingsData = {
        user_id: user.id,
        name: data.name,
        crp: data.crp,
        email: data.email,
        instagram_username: data.instagram_username,
        instagram_url: data.instagram_username ? `https://www.instagram.com/${data.instagram_username}/` : null,
        whatsapp: data.whatsapp || null,
        telegram: data.telegram || null,
        pix_key: data.pix_key || null,
        paypal_email: data.paypal_email || null,
        session_price_brl: data.session_price_brl,
        session_price_usd: data.session_price_usd,
        session_duration_minutes: data.session_duration_minutes,
      };

      if (settings?.id) {
        const { error } = await supabase
          .from('professional_settings')
          .update(settingsData)
          .eq('id', settings.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('professional_settings')
          .insert(settingsData);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['professional-settings'] });
      toast.success('Configurações salvas com sucesso!');
    },
    onError: (error) => {
      toast.error('Erro ao salvar configurações: ' + error.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveMutation.mutate(formData);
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
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Perfil Profissional */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-serif flex items-center gap-2">
            <User className="w-5 h-5 text-primary" />
            Perfil Profissional
          </CardTitle>
          <CardDescription>
            Informações públicas exibidas para clientes
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">Nome Profissional</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Psicóloga Regina Célia"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="crp">CRP</Label>
            <Input
              id="crp"
              value={formData.crp}
              onChange={(e) => setFormData({ ...formData, crp: e.target.value })}
              placeholder="CRP 02/26010"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email" className="flex items-center gap-2">
              <Mail className="w-4 h-4" />
              E-mail Profissional
            </Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="psicologareginacelia47@gmail.com"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="instagram" className="flex items-center gap-2">
              <Instagram className="w-4 h-4" />
              Instagram
            </Label>
            <div className="flex">
              <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-input bg-muted text-muted-foreground text-sm">
                @
              </span>
              <Input
                id="instagram"
                value={formData.instagram_username}
                onChange={(e) => setFormData({ ...formData, instagram_username: e.target.value })}
                placeholder="psicologa.reginacelia"
                className="rounded-l-none"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contato */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-serif flex items-center gap-2">
            <Phone className="w-5 h-5 text-primary" />
            Canais de Comunicação
          </CardTitle>
          <CardDescription>
            Para notificações automatizadas via n8n
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="whatsapp">WhatsApp</Label>
            <Input
              id="whatsapp"
              value={formData.whatsapp}
              onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
              placeholder="+55 81 99999-9999"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="telegram">Telegram</Label>
            <Input
              id="telegram"
              value={formData.telegram}
              onChange={(e) => setFormData({ ...formData, telegram: e.target.value })}
              placeholder="@username"
            />
          </div>
        </CardContent>
      </Card>

      {/* Pagamentos */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-serif flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-primary" />
            Configurações de Pagamento
          </CardTitle>
          <CardDescription>
            PIX para clientes Brasil, PayPal/Stripe para internacionais
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="pix_key">Chave PIX</Label>
            <Input
              id="pix_key"
              value={formData.pix_key}
              onChange={(e) => setFormData({ ...formData, pix_key: e.target.value })}
              placeholder="E-mail, CPF ou chave aleatória"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="paypal_email">E-mail PayPal</Label>
            <Input
              id="paypal_email"
              type="email"
              value={formData.paypal_email}
              onChange={(e) => setFormData({ ...formData, paypal_email: e.target.value })}
              placeholder="email@paypal.com"
            />
          </div>
        </CardContent>
      </Card>

      {/* Sessões */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-serif flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-primary" />
            Valores e Duração
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="session_price_brl">Valor (R$)</Label>
            <Input
              id="session_price_brl"
              type="number"
              min="0"
              step="0.01"
              value={formData.session_price_brl}
              onChange={(e) => setFormData({ ...formData, session_price_brl: parseFloat(e.target.value) || 0 })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="session_price_usd">Valor (USD)</Label>
            <Input
              id="session_price_usd"
              type="number"
              min="0"
              step="0.01"
              value={formData.session_price_usd}
              onChange={(e) => setFormData({ ...formData, session_price_usd: parseFloat(e.target.value) || 0 })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="session_duration" className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Duração (min)
            </Label>
            <Input
              id="session_duration"
              type="number"
              min="15"
              step="5"
              value={formData.session_duration_minutes}
              onChange={(e) => setFormData({ ...formData, session_duration_minutes: parseInt(e.target.value) || 50 })}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" disabled={saveMutation.isPending}>
          {saveMutation.isPending ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Save className="w-4 h-4 mr-2" />
          )}
          Salvar Configurações
        </Button>
      </div>
    </form>
  );
}
