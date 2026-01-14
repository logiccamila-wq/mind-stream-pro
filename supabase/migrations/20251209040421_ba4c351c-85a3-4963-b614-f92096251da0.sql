-- Create professional profile settings table
CREATE TABLE public.professional_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  name TEXT NOT NULL DEFAULT 'Psicóloga Regina Célia',
  crp TEXT DEFAULT 'CRP 02/26010',
  email TEXT DEFAULT 'psicologareginacelia47@gmail.com',
  instagram_username TEXT DEFAULT 'psicologa.reginacelia',
  instagram_url TEXT DEFAULT 'https://www.instagram.com/psicologa.reginacelia/',
  whatsapp TEXT,
  telegram TEXT,
  pix_key TEXT,
  stripe_enabled BOOLEAN DEFAULT false,
  paypal_email TEXT,
  session_price_brl DECIMAL(10,2) DEFAULT 200.00,
  session_price_usd DECIMAL(10,2) DEFAULT 50.00,
  session_duration_minutes INTEGER DEFAULT 50,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.professional_settings ENABLE ROW LEVEL SECURITY;

-- Policies - only owner can manage
CREATE POLICY "Users can view their own settings" 
ON public.professional_settings FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own settings" 
ON public.professional_settings FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own settings" 
ON public.professional_settings FOR UPDATE 
USING (auth.uid() = user_id);

-- Create webhook_logs table for n8n integration tracking
CREATE TABLE public.webhook_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  event_type TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'pending',
  response JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.webhook_logs ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view their own webhook logs" 
ON public.webhook_logs FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create webhook logs" 
ON public.webhook_logs FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Create integration_configs table for n8n/Instagram webhooks
CREATE TABLE public.integration_configs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  integration_type TEXT NOT NULL,
  webhook_url TEXT,
  is_active BOOLEAN DEFAULT false,
  config JSONB DEFAULT '{}',
  last_triggered_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, integration_type)
);

-- Enable RLS
ALTER TABLE public.integration_configs ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view their own integrations" 
ON public.integration_configs FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own integrations" 
ON public.integration_configs FOR ALL
USING (auth.uid() = user_id);

-- Create triggers for updated_at
CREATE TRIGGER update_professional_settings_updated_at
BEFORE UPDATE ON public.professional_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_integration_configs_updated_at
BEFORE UPDATE ON public.integration_configs
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();