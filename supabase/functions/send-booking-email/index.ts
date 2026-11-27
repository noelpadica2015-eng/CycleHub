import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return jsonResponse({ error: "Missing Authorization header" }, 401);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
    if (!supabaseUrl || !supabaseAnonKey) {
      return jsonResponse({ error: "Supabase environment variables not configured" }, 500);
    }

    // Verify caller identity and admin role using the caller's JWT
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return jsonResponse({ error: "Unauthorized" }, 401);
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError || profile?.role !== "admin") {
      return jsonResponse({ error: "Forbidden: admin role required" }, 403);
    }

    const body = (await req.json()) as {
      email?: string;
      customerName?: string;
      serviceName?: string;
      bookingDate?: string;
      bookingTime?: string;
      bikeType?: string | null;
      price?: number | string;
      status?: string;
    };

    const email = (body.email ?? "").trim();
    const customerName = (body.customerName ?? "Rider").trim() || "Rider";
    const serviceName = (body.serviceName ?? "Bike Service").trim() || "Bike Service";
    const bookingDate = (body.bookingDate ?? "").trim();
    const bookingTime = (body.bookingTime ?? "").trim();
    const bikeType = (body.bikeType ?? "").trim();
    const status = (body.status ?? "confirmed").trim();
    const price = body.price !== undefined && body.price !== null ? `₱${Number(body.price).toLocaleString("en-PH")}` : "";

    if (!email) {
      return jsonResponse({ error: "Missing recipient email" }, 400);
    }

    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) {
      return jsonResponse({ error: "RESEND_API_KEY secret is not configured" }, 503);
    }

    const fromAddress = Deno.env.get("RESEND_FROM_EMAIL") || "CycleHub <onboarding@resend.dev>";
    const scheduleText = [bookingDate, bookingTime].filter(Boolean).join(" at ");
    const safeName = escapeHtml(customerName);
    const safeService = escapeHtml(serviceName);
    const safeSchedule = escapeHtml(scheduleText || "Scheduled date");
    const safeBike = escapeHtml(bikeType || "Standard bike");
    const safePrice = escapeHtml(price);
    const safeStatus = escapeHtml(status.toUpperCase());

    const html = `
      <!doctype html>
      <html>
        <body style="margin:0;padding:24px;background:#eef5ef;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#12231b;">
          <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #dce6df;">
            <tr>
              <td style="background:#062d20;padding:24px 28px;color:#ffffff;">
                <span style="display:inline-block;padding:4px 10px;border:2px solid #8ee653;border-radius:999px;color:#8ee653;font-weight:800;font-size:12px;letter-spacing:1px;">CYCLEHUB</span>
                <h1 style="margin:14px 0 4px;font-size:24px;line-height:1.2;">Booking Confirmed!</h1>
                <p style="margin:0;color:#c7ddd0;font-size:14px;">Your bike service appointment has been accepted.</p>
              </td>
            </tr>
            <tr>
              <td style="padding:26px 28px;">
                <p style="margin:0 0 16px;font-size:15px;line-height:1.6;">Hi <strong>${safeName}</strong>,</p>
                <p style="margin:0 0 20px;font-size:15px;line-height:1.6;">
                  Great news — your booking for <strong>${safeService}</strong> has been confirmed by the CycleHub team.
                </p>
                <table width="100%" cellpadding="0" cellspacing="0" style="background:#fbfdfb;border:1px solid #dce6df;border-radius:10px;padding:16px;font-size:14px;">
                  <tr><td style="padding:6px 0;color:#65736b;">Service</td><td style="padding:6px 0;text-align:right;font-weight:700;">${safeService}</td></tr>
                  <tr><td style="padding:6px 0;color:#65736b;">Schedule</td><td style="padding:6px 0;text-align:right;font-weight:700;">${safeSchedule}</td></tr>
                  <tr><td style="padding:6px 0;color:#65736b;">Bike Type</td><td style="padding:6px 0;text-align:right;font-weight:700;">${safeBike}</td></tr>
                  ${safePrice ? `<tr><td style="padding:6px 0;color:#65736b;">Estimated Total</td><td style="padding:6px 0;text-align:right;font-weight:700;color:#084431;">${safePrice}</td></tr>` : ""}
                  <tr><td style="padding:6px 0;color:#65736b;">Status</td><td style="padding:6px 0;text-align:right;"><span style="background:#dff6e8;color:#0d5d40;padding:3px 10px;border-radius:999px;font-weight:800;font-size:12px;">${safeStatus}</span></td></tr>
                </table>
                <p style="margin:20px 0 0;font-size:13px;color:#65736b;line-height:1.6;">
                  Please drop off your bike at our shop in Cebu City on your scheduled date and time. You can view or manage your appointment anytime under <strong>Your Bookings</strong>.
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 28px;background:#f4f9f5;font-size:12px;color:#65736b;text-align:center;">
                CycleHub · Cebu City, Philippines · Built for better rides.
              </td>
            </tr>
          </table>
        </body>
      </html>
    `;

    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [email],
        subject: `CycleHub Booking Confirmed: ${serviceName}`,
        html,
      }),
    });

    const resendData = await resendResponse.json();
    if (!resendResponse.ok) {
      return jsonResponse({ error: "Resend API error", details: resendData }, resendResponse.status);
    }

    return jsonResponse({ sent: true, id: resendData.id });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected error";
    return jsonResponse({ error: message }, 500);
  }
});
