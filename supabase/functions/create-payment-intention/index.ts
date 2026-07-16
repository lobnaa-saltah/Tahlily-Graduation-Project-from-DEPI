import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Placeholder demo pricing in EGP piasters (amount_cents). Confirm real pricing before going live.
const PLAN_PRICES: Record<string, number> = {
  "Basic Provider": 7900,
  "Pro Lab": 14900,
  "Enterprise": 29900,
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const jsonResponse = (body: unknown, status: number) =>
    new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

  const authHeader = req.headers.get("Authorization");
  if (!authHeader) {
    return jsonResponse({ error: "Missing authorization header" }, 401);
  }

  const { lab_id, plan } = await req.json();
  const amountCents = PLAN_PRICES[plan];
  if (!lab_id || !amountCents) {
    return jsonResponse({ error: "Invalid lab_id or plan" }, 400);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  });

  const { data: userData, error: userError } = await userClient.auth.getUser();
  if (userError || !userData.user) {
    return jsonResponse({ error: "Invalid session" }, 401);
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey);

  const { data: lab, error: labError } = await adminClient
    .from("labs")
    .select("id, owner_id")
    .eq("id", lab_id)
    .single();

  if (labError || !lab || lab.owner_id !== userData.user.id) {
    return jsonResponse({ error: "Lab not found or not owned by caller" }, 403);
  }

  const { data: profile } = await adminClient
    .from("profiles")
    .select("full_name, phone")
    .eq("id", userData.user.id)
    .single();

  const [firstName, ...rest] = (profile?.full_name || "Lab Owner").split(" ");
  const lastName = rest.join(" ") || "Owner";

  const paymobSecretKey = Deno.env.get("PAYMOB_SECRET_KEY")!;
  const paymobPublicKey = Deno.env.get("PAYMOB_PUBLIC_KEY")!;
  const paymobIntegrationId = Deno.env.get("PAYMOB_INTEGRATION_ID")!;

  // Verify exact required billing_data fields against Paymob's current API reference —
  // this shape follows their long-standing Intention API v1 contract but wasn't re-checked
  // live against docs (fetch was blocked) in this session.
  const paymobResponse = await fetch("https://accept.paymob.com/v1/intention/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Token ${paymobSecretKey}`,
    },
    body: JSON.stringify({
      amount: amountCents,
      currency: "EGP",
      payment_methods: [Number(paymobIntegrationId)],
      billing_data: {
        first_name: firstName,
        last_name: lastName,
        phone_number: profile?.phone || "+201000000000",
        email: userData.user.email,
        country: "EG",
        city: "Cairo",
        state: "Cairo",
        street: "N/A",
        building: "N/A",
        floor: "N/A",
        apartment: "N/A",
      },
      customer: {
        first_name: firstName,
        last_name: lastName,
        email: userData.user.email,
      },
      extras: { lab_id, plan },
    }),
  });

  if (!paymobResponse.ok) {
    const errorBody = await paymobResponse.text();
    return jsonResponse({ error: "Paymob intention creation failed", details: errorBody }, 502);
  }

  const paymobData = await paymobResponse.json();
  const clientSecret = paymobData.client_secret;
  const paymobOrderId = paymobData.id ?? paymobData.intention_order_id ?? null;

  await adminClient.from("payment_transactions").insert({
    lab_id,
    paymob_order_id: String(paymobOrderId),
    plan,
    amount_cents: amountCents,
    status: "pending",
  });

  const checkoutUrl = `https://accept.paymob.com/unifiedcheckout/?publicKey=${paymobPublicKey}&clientSecret=${clientSecret}`;

  return jsonResponse({ checkout_url: checkoutUrl }, 200);
});
