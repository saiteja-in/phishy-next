import NextAuth from "next-auth";
import authConfig from "./auth.config";

const nextAuth = NextAuth(authConfig);

/** Must be default export for Next.js 16 middleware detection */
export default nextAuth.auth;

export const config = {
  // Exclude all `/api/*` so Route Handlers can return JSON 401; they call `auth()` themselves.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|login).*)"],
};
