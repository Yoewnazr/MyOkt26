import { redirect } from "next/navigation";

/**
 * Root route. Authenticated users are redirected to /app (the dashboard);
 * unauthenticated users to /login. The actual redirect decision happens in
 * middleware based on the Supabase session.
 */
export default function Home() {
  redirect("/dashboard");
}

