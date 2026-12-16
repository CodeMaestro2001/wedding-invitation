"use server";

import { redirect } from "next/navigation";
import { endAdminSession, startAdminSession } from "./session";

export async function signInAdmin(_previous: string, formData: FormData) {
  const password = formData.get("password");
  if (typeof password !== "string" || !(await startAdminSession(password))) {
    return "Incorrect admin password.";
  }
  redirect("/admin");
}

export async function signOutAdmin() {
  await endAdminSession();
  redirect("/admin");
}
