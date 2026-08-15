import { NextResponse, type NextRequest } from "next/server";
import { decrypt } from "@/lib/auth/session";

const PUBLIC_ROUTES = ["/login", "/register"];

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isPublicRoute = PUBLIC_ROUTES.includes(pathname);
  const isApiRoute = pathname.startsWith("/api/");

  // Skip proxy for API routes and static assets
  if (isApiRoute) {
    return NextResponse.next();
  }

  const sessionToken = request.cookies.get("session")?.value;
  const session = await decrypt(sessionToken);

  // Redirect authenticated users away from public routes (login/register)
  if (isPublicRoute && session?.userId) {
    return NextResponse.redirect(new URL("/dashboard", request.nextUrl));
  }

  // Redirect unauthenticated users to login from protected routes
  if (!isPublicRoute && !session?.userId) {
    return NextResponse.redirect(new URL("/login", request.nextUrl));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$).*)",
  ],
};
