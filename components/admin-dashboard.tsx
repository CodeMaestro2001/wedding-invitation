"use client";

import { useActionState } from "react";
import { signInAdmin, signOutAdmin } from "@/app/admin/actions";

export type RSVP = {
  id: number;
  name: string;
  attendance: "accepted" | "declined";
  guest_count: number;
  created_at: string;
};

export function AdminLogin() {
  const [message, submit, pending] = useActionState(signInAdmin, "");

  return (
    <form action={submit} className="admin-signin">
      <label>Admin password<input name="password" type="password" autoComplete="current-password" required /></label>
      <button type="submit" className="button button-dark" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
      <p className="form-status" aria-live="polite">{message}</p>
    </form>
  );
}

export function AdminReplies({ rows, loadFailed }: { rows: RSVP[]; loadFailed: boolean }) {
  function exportCsv() {
    const quote = (value: string | number) => {
      const cell = String(value);
      const safeCell = /^[\s]*[=+\-@]|^[\t\r\n]/.test(cell) ? "'" + cell : cell;
      return '"' + safeCell.replaceAll('"', '""') + '"';
    };
    const csv = [
      "Name,Attendance,Guests,Submitted",
      ...rows.map(row => [row.name, row.attendance, row.guest_count, row.created_at].map(quote).join(",")),
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "wedding-rsvps.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <div className="admin-toolbar">
        {!loadFailed && <p>{rows.length} replies</p>}
        <button type="button" className="button button-outline" onClick={exportCsv} disabled={loadFailed}>Download CSV</button>
        <form action={signOutAdmin}><button type="submit" className="text-link">Sign out</button></form>
      </div>
      {loadFailed ? <p className="form-status">Could not load replies. Check the Supabase server settings.</p> : (
        <div className="reply-list">
          {rows.length ? rows.map(row => (
            <article key={row.id}>
              <div>
                <strong>{row.name}</strong>
                <span>{new Date(row.created_at).toLocaleString("en-LK", { timeZone: "Asia/Colombo" })}</span>
              </div>
              <p className={row.attendance}>
                {row.attendance === "accepted" ? `Joyfully accepts · ${row.guest_count} guest${row.guest_count === 1 ? "" : "s"}` : "Regretfully declines"}
              </p>
            </article>
          )) : <p>No replies yet.</p>}
        </div>
      )}
    </>
  );
}
