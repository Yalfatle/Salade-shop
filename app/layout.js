import "./globals.css";
import Link from "next/link";
import { auth0 } from "@/lib/auth0";
import { isAdmin } from "@/lib/admin";
import Sidebar from "@/components/Sidebar";

export const metadata = {
  title: "Salade Shop",
  description: "A very fresh marketplace. Stores for everything, tags for everyone."
};

export default async function RootLayout({ children }) {
  let user = null;
  try {
    const session = await auth0.getSession();
    user = session?.user ?? null;
  } catch {
    // Auth0 not configured yet - the site still renders.
  }

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <header className="site-header">
          <div className="header-left">
            <Sidebar />
            <Link href="/" className="brand">Salade<span>Shop</span> 🥗</Link>
          </div>
          <nav>
            {isAdmin(user) && <Link href="/admin" className="nav-link">Admin</Link>}
            {user ? (
              <a href="/auth/logout" className="nav-link">Log out</a>
            ) : (
              <a href="/auth/login" className="nav-link">Log in</a>
            )}
          </nav>
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          Salade Shop — demo data included, real lettuce sold separately
        </footer>
      </body>
    </html>
  );
}
