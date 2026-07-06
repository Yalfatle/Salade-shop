import { auth0 } from "./auth0";

export async function getSessionUser() {
  const session = await auth0.getSession();
  return session?.user ?? null;
}

// Exactly ONE admin: the person whose login email matches ADMIN_EMAIL.
export function isAdmin(user) {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!user || !adminEmail) return false;
  return user.email?.trim().toLowerCase() === adminEmail;
}

export async function requireAdmin() {
  const user = await getSessionUser();
  if (!isAdmin(user)) {
    return { ok: false, response: Response.json({ error: "Admins only." }, { status: 403 }) };
  }
  return { ok: true, user };
}
