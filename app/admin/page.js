import Link from "next/link";
import { getSessionUser, isAdmin } from "@/lib/admin";
import AdminDashboard from "./AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getSessionUser();

  if (!user) {
    return (
      <section className="hero">
        <h1>Admin</h1>
        <p>You need to log in first.</p>
        <p style={{ marginTop: "1rem" }}>
          <a className="btn" href="/auth/login?returnTo=/admin">Log in</a>
        </p>
      </section>
    );
  }

  if (!isAdmin(user)) {
    return (
      <section className="hero">
        <h1>Admins only</h1>
        <p>
          You're logged in as <strong>{user.email}</strong>, which is not the admin account.
          If it should be, set ADMIN_EMAIL to this address in .env.local and restart.
        </p>
        <p><Link href="/">Back to the site</Link></p>
      </section>
    );
  }

  return <AdminDashboard adminEmail={user.email} />;
}
