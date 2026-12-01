"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type RSVP = { id: number; name: string; attendance: "accepted" | "declined"; guest_count: number; created_at: string };

export function AdminDashboard() {
  const [supabase] = useState(() => createClient());
  const [email, setEmail] = useState("");
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [rows, setRows] = useState<RSVP[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadReplies() {
    const { data, error } = await supabase.from("rsvps").select("id,name,attendance,guest_count,created_at").order("created_at", { ascending: false });
    if (error) setMessage("Could not load replies. Check your admin access and Supabase policies.");
    else setRows(data || []);
  }

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (data.user) { setUserEmail(data.user.email || "Admin"); await loadReplies(); }
      setLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user.email || null);
      if (session?.user) void loadReplies(); else setRows([]);
    });
    return () => listener.subscription.unsubscribe();
  }, [supabase]);

  async function signIn(formData: FormData) {
    const value = String(formData.get("email") || "").trim();
    const { error } = await supabase.auth.signInWithOtp({ email: value, options: { shouldCreateUser: false, emailRedirectTo: `${location.origin}/admin` } });
    setMessage(error ? "Sign-in link could not be sent. Make sure this email was invited in Supabase." : "Check your inbox for a sign-in link.");
  }

  function exportCsv() {
    const quote = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;
    const csv = ["Name,Attendance,Guests,Submitted", ...rows.map(row => [row.name, row.attendance, row.guest_count, row.created_at].map(quote).join(","))].join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = "wedding-rsvps.csv"; a.click(); URL.revokeObjectURL(url);
  }

  if (loading) return <main className="admin-page"><p>Loading…</p></main>;
  return <main className="admin-page"><a className="text-link" href="/">← Back to invitation</a><p className="eyebrow">Private invitation admin</p><h1>Guest replies</h1>
    {!userEmail ? <form action={signIn} className="admin-signin"><p>Sign in with your invited email address.</p><label>Email address<input name="email" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></label><button className="button button-dark">Email me a sign-in link</button><p className="form-status" aria-live="polite">{message}</p></form> : <><div className="admin-toolbar"><p>Signed in as {userEmail} · {rows.length} replies</p><button className="button button-outline" onClick={exportCsv}>Download CSV</button><button className="text-link" onClick={() => supabase.auth.signOut()}>Sign out</button></div>{message && <p className="form-status">{message}</p>}<div className="reply-list">{rows.length ? rows.map(row => <article key={row.id}><div><strong>{row.name}</strong><span>{new Date(row.created_at).toLocaleString("en-LK", { timeZone: "Asia/Colombo" })}</span></div><p className={row.attendance}>{row.attendance === "accepted" ? `Joyfully accepts · ${row.guest_count} guest${row.guest_count === 1 ? "" : "s"}` : "Regretfully declines"}</p></article>) : <p>No replies yet.</p>}</div></>}
  </main>;
}
