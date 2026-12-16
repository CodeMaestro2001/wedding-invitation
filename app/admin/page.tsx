import { createClient } from "@supabase/supabase-js";
import { AdminLogin, AdminReplies, type RSVP } from "@/components/admin-dashboard";
import { hasAdminSession } from "./session";

export const metadata = { title: "RSVPs | Invitation Admin" };

export default async function AdminPage() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const configured = !!(process.env.ADMIN_PASSWORD && url && serviceKey);
  const authorized = configured && await hasAdminSession();
  let rows: RSVP[] = [];
  let loadFailed = false;

  if (authorized && url && serviceKey) {
    const supabase = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
    });
    const { data, error } = await supabase.from("rsvps")
      .select("id,name,attendance,guest_count,created_at")
      .order("created_at", { ascending: false });
    rows = data ?? [];
    loadFailed = !!error;
  }

  return (
    <main className="admin-page">
      <a className="text-link" href="/">← Back to invitation</a>
      <p className="eyebrow">Private invitation admin</p>
      <h1>Guest replies</h1>
      {!configured ? <p>The RSVP dashboard is unavailable until the admin settings are configured.</p>
        : authorized ? <AdminReplies rows={rows} loadFailed={loadFailed} />
        : <AdminLogin />}
    </main>
  );
}
