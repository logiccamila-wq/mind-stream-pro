import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface EventPayload {
  event_type: string;
  user_id: string;
  data: Record<string, unknown>;
  webhook_url?: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const payload: EventPayload = await req.json();
    console.log("Trigger event received:", payload);

    // Get user's n8n webhook configuration
    const { data: config } = await supabase
      .from("integration_configs")
      .select("webhook_url, is_active")
      .eq("user_id", payload.user_id)
      .eq("integration_type", "n8n")
      .maybeSingle();

    const webhookUrl = payload.webhook_url || config?.webhook_url;

    if (!webhookUrl || !config?.is_active) {
      return new Response(
        JSON.stringify({ success: false, message: "Webhook não configurado ou inativo" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
      );
    }

    // Send event to n8n webhook
    const eventData = {
      event_type: payload.event_type,
      timestamp: new Date().toISOString(),
      data: payload.data,
    };

    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(eventData),
    });

    // Log the webhook call
    await supabase.from("webhook_logs").insert({
      user_id: payload.user_id,
      event_type: payload.event_type,
      payload: eventData,
      status: response.ok ? "success" : "failed",
      response: { status: response.status, statusText: response.statusText },
    });

    // Update last triggered timestamp
    await supabase
      .from("integration_configs")
      .update({ last_triggered_at: new Date().toISOString() })
      .eq("user_id", payload.user_id)
      .eq("integration_type", "n8n");

    return new Response(
      JSON.stringify({ 
        success: response.ok, 
        message: response.ok ? "Evento enviado para n8n" : "Erro ao enviar evento",
        status: response.status 
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );

  } catch (error) {
    console.error("Trigger error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
