import { auth } from "@/auth";
import { NextResponse } from "next/server";

const locales = ["es", "en"];
const defaultLocale = "es";

export const proxy = auth((req) => {
  const { pathname } = req.nextUrl;

  // 1. early return for static files and internal api routes
  const isExcluded = pathname.startsWith("/api") ||
                     pathname.startsWith("/_next") ||
                     pathname.startsWith("/favicon.ico") ||
                     pathname.match(/\.[a-zA-Z0-9]+$/);

  if (isExcluded) {
    return NextResponse.next();
  }

  // 2. detect locale in pathname
  const urlLocale = locales.find(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );

  // calculate desiredLocale based on header
  const acceptLanguage = req.headers.get("accept-language") || "";
  let desiredLocale = defaultLocale;
  const match = acceptLanguage.match(/([a-zA-Z]{2})/);
  if (match) {
    const lang = match[1].toLowerCase();
    if (locales.includes(lang)) {
      desiredLocale = lang;
    }
  }

  // 3. redirect if pathname lacks a locale prefix
  if (!urlLocale) {
    const url = req.nextUrl.clone();
    url.pathname = `/${desiredLocale}${pathname}`;
    return NextResponse.redirect(url);
  }

  // 4. client authentication guards (route protection)
  const isLoggedIn = !!req.auth;
  const isOnDashboard = locales.some((locale) => pathname.startsWith(`/${locale}`)) && !pathname.includes("/auth");
  const isOnAuth = locales.some((locale) => pathname.startsWith(`/${locale}/auth`));

  if (isOnDashboard && !isLoggedIn) {
    const url = req.nextUrl.clone();
    url.pathname = `/${urlLocale}/auth/login`;
    return NextResponse.redirect(url);
  }

  if (isOnAuth && isLoggedIn) {
    const url = req.nextUrl.clone();
    url.pathname = `/${urlLocale}`;
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    // Exclude static assets and API routes, run proxy on everything else
    "/((?!_next/static|_next/image|favicon.ico|images|.*\\..*).*)",
  ],
};
