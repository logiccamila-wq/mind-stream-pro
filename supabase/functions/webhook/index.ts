import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface WebhookPayload {
  event_type: string;
  data: Record<string, unknown>;
  user_id?: string;
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const url = new URL(req.url);
    const path = url.pathname.split("/").pop();

    // GET: List available webhook events
    if (req.method === "GET") {
      return new Response(
        JSON.stringify({
          status: "active",
          version: "1.0.0",
          events: [
            "client.created",
            "client.updated",
            "session.scheduled",
            "session.completed",
            "session.cancelled",
            "payment.pending",
            "payment.received",
            "lead.qualified",
          ],
          documentation: "Configure este endpoint no seu n8n para receber eventos do sistema.",
        }),
        { 
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200 
        }
      );
    }

    // POST: Receive webhook from n8n (Instagram, etc.)
    if (req.method === "POST") {
      const payload: WebhookPayload = await req.json();
      
      console.log("Webhook received:", payload);

      // Handle different event types
      switch (payload.event_type) {
        case "instagram.message":
        case "instagram.comment":
        case "instagram.lead": {
          // Create a new lead from Instagram
          const leadData = payload.data as {
            name?: string;
            email?: string;
            phone?: string;
            message?: string;
            instagram_username?: string;
          };

          if (payload.user_id && leadData.name) {
            const { data: client, error } = await supabase
              .from("clients")
              .insert({
                user_id: payload.user_id,
                name: leadData.name,
                email: leadData.email || `${leadData.instagram_username}@instagram.lead`,
                phone: leadData.phone || null,
                status: "lead",
                notes: `Lead do Instagram: ${leadData.message || "Sem mensagem"}\n@${leadData.instagram_username || "unknown"}`,
              })
              .select()
              .single();

            if (error) {
              console.error("Error creating lead:", error);
              return new Response(
                JSON.stringify({ success: false, error: error.message }),
                { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
              );
            }

            return new Response(
              JSON.stringify({ success: true, client_id: client.id, message: "Lead criado com sucesso" }),
              { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 201 }
            );
          }
          break;
        }

        case "whatsapp.message":
        case "telegram.message": {
          // Log the message for processing
          console.log(`${payload.event_type} received:`, payload.data);
          return new Response(
            JSON.stringify({ success: true, message: "Mensagem recebida" }),
            { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
          );
        }

        default:
          console.log("Unknown event type:", payload.event_type);
      }

      return new Response(
        JSON.stringify({ success: true, message: "Webhook processado" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
      );
    }

    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 405 }
    );

  } catch (error) {
    console.error("Webhook error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
