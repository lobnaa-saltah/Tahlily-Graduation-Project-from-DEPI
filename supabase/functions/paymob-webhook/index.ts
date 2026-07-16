import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type",
};

async function hmacSha512Hex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-512" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return Array.from(new Uint8Array(signature))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const url = new URL(req.url);
  const providedHmac = url.searchParams.get("hmac");
  const body = await req.json();
  const obj = body.obj ?? body;

  if (!providedHmac) {
    return new Response(JSON.stringify({ error: "Missing hmac" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // Field order below is Paymob's documented HMAC concatenation order for the
  // transaction-processed callback. Verify against your Paymob dashboard's
  // webhook docs at deploy time — a mismatch here silently rejects every real payment.
  const concatenated = [
    obj.amount_cents,
    obj.created_at,
    obj.currency,
    obj.error_occured,
    obj.has_parent_transaction,
    obj.id,
    obj.integration_id,
    obj.is_3d_secure,
    obj.is_auth,
    obj.is_capture,
    obj.is_refunded,
    obj.is_standalone_payment,
    obj.is_voided,
    obj.order?.id,
    obj.owner,
    obj.pending,
    obj.source_data?.pan,
    obj.source_data?.sub_type,
    obj.source_data?.type,
    obj.success,
  ]
    .map((value) => (value === undefined || value === null ? "" : String(value)))
    .join("");

  const paymobHmacSecret = Deno.env.get("PAYMOB_HMAC_SECRET")!;
  const computedHmac = await hmacSha512Hex(paymobHmacSecret, concatenated);

  if (computedHmac !== providedHmac) {
    return new Response(JSON.stringify({ error: "HMAC mismatch" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const adminClient = createClient(supabaseUrl, serviceRoleKey);

  const paymobOrderId = String(obj.order?.id ?? obj.id);
  const { data: transaction } = await adminClient
    .from("payment_transactions")
    .select("*")
    .eq("paymob_order_id", paymobOrderId)
    .single();

  if (!transaction) {
    return new Response(JSON.stringify({ error: "Unknown transaction" }), {
      status: 404,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  if (obj.success === true || obj.success === "true") {
    await adminClient.from("payment_transactions").update({ status: "paid" }).eq("id", transaction.id);
    await adminClient
      .from("labs")
      .update({
        payment_status: "paid",
        plan: transaction.plan,
        paid_until: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
        account_status: "active",
      })
      .eq("id", transaction.lab_id);
  } else {
    await adminClient.from("payment_transactions").update({ status: "failed" }).eq("id", transaction.id);
  }

  return new Response(JSON.stringify({ received: true }), {
    status: 200,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
