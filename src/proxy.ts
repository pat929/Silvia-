import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"

export default auth((req) => {
  const { pathname } = req.nextUrl
  const session = req.auth

  if (!session) {
    if (pathname.startsWith("/admin") || pathname.startsWith("/portal")) {
      return NextResponse.redirect(new URL("/login", req.url))
    }
    if (pathname === "/") {
      return NextResponse.redirect(new URL("/login", req.url))
    }
    return NextResponse.next()
  }

  const role = session.user?.role

  // Customers cannot access /admin
  if (pathname.startsWith("/admin") && role !== "ADMIN") {
    return NextResponse.redirect(new URL("/portal", req.url))
  }

  // Admins go to /admin, not /portal
  if (pathname.startsWith("/portal") && role === "ADMIN") {
    return NextResponse.redirect(new URL("/admin/dashboard", req.url))
  }

  // Root redirect based on role
  if (pathname === "/") {
    return NextResponse.redirect(
      new URL(role === "ADMIN" ? "/admin/dashboard" : "/portal", req.url)
    )
  }

  // Already logged in, no need to show login
  if (pathname === "/login") {
    return NextResponse.redirect(
      new URL(role === "ADMIN" ? "/admin/dashboard" : "/portal", req.url)
    )
  }

  return NextResponse.next()
})

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
