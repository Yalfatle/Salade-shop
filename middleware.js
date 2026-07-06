import { auth0 } from "./lib/auth0";

// Auth0 mounts /auth/login, /auth/logout, /auth/callback, /auth/profile
// through this middleware. You never write those routes yourself.
export async function middleware(request) {
  return await auth0.middleware(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)"
  ]
};
