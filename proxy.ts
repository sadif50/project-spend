import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const protectedRoutes = [
  "/dashboard",
  "/onboarding",
  "/projects",
  "/expenses",
  "/categories",
  "/budgets",
  "/reports",
  "/analytics",
  "/settings",
  "/recurring",
];

const authRoutes = ["/sign-in", "/sign-up"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  // Logged-in users must not access auth pages — send them to dashboard
  if (token && authRoutes.some((route) => pathname.startsWith(route))) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Unauthenticated users must not access protected routes
  const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route));
  if (isProtectedRoute && !token) {
    const signInUrl = new URL("/sign-in", request.url);
    signInUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(signInUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/sign-in/:path*",
    "/sign-up/:path*",
    "/dashboard/:path*",
    "/onboarding/:path*",
    "/projects/:path*",
    "/expenses/:path*",
    "/categories/:path*",
    "/budgets/:path*",
    "/reports/:path*",
    "/analytics/:path*",
    "/settings/:path*",
    "/recurring/:path*",
  ],
};
