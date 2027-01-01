import { NextRequest, NextResponse } from "next/server";
import { getBackendUrl, isProd, SESSION_COOKIE_NAME } from "@/lib/session";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password } = body ?? {};

    if (!email || !password) {
      return NextResponse.json({ message: "Email and password are required." }, { status: 400 });
    }

    const backendRes = await fetch(`${getBackendUrl()}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
      cache: "no-store",
    });

    const data = await backendRes.json().catch(() => ({}));

    if (!backendRes.ok || !data?.token) {
      return NextResponse.json(
        { message: data?.message || "Invalid email or password." },
        { status: backendRes.status || 401 },
      );
    }

    if (!data.isAdmin) {
      return NextResponse.json({ message: "Admin privileges required." }, { status: 403 });
    }

    const res = NextResponse.json({
      user: {
        _id: data._id,
        email: data.email,
        isAdmin: data.isAdmin,
      },
    });

    res.cookies.set(SESSION_COOKIE_NAME, data.token, {
      httpOnly: true,
      secure: isProd(),
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 days (matches backend JWT)
    });

    return res;
  } catch (err) {
    console.error("Admin login error:", err);
    return NextResponse.json(
      { message: "Unable to reach authentication server." },
      { status: 502 },
    );
  }
}

