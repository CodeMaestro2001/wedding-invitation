import { AdminDashboard } from "@/components/admin-dashboard";

export const metadata = { title: "RSVPs | Invitation Admin" };

export default function AdminPage() {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  ) {
    return (
      <main className="admin-page">
        <a className="text-link" href="/">← Back to invitation</a>
        <h1>Guest replies</h1>
        <p>The RSVP dashboard is unavailable until Supabase is configured.</p>
      </main>
    );
  }

  return <AdminDashboard />;
}
