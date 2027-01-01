import { NextRequest, NextResponse } from "next/server";
import { getBackendUrl, isProd, SESSION_COOKIE_NAME } from "@/lib/session";

export async function GET(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 401 });
  }

  try {
    const backendRes = await fetch(`${getBackendUrl()}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (!backendRes.ok) {
      const res = NextResponse.json({ authenticated: false, user: null }, { status: 401 });
      res.cookies.set(SESSION_COOKIE_NAME, "", {
        httpOnly: true,
        secure: isProd(),
        sameSite: "lax",
        path: "/",
        maxAge: 0,
      });
      return res;
    }

    const user = await backendRes.json();
    return NextResponse.json({ authenticated: true, user });
  } catch {
    return NextResponse.json(
      { authenticated: false, user: null, message: "Backend unreachable" },
      { status: 502 },
    );
  }
}

