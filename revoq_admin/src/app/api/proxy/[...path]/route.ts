import { NextRequest, NextResponse } from "next/server";
import { getBackendUrl, isProd, SESSION_COOKIE_NAME } from "@/lib/session";

async function handleProxy(req: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    return NextResponse.json({ message: "Not authorized, no session." }, { status: 401 });
  }

  const { path } = await context.params;
  const targetPath = path.join("/");
  const search = req.nextUrl.search || "";
  const targetUrl = `${getBackendUrl()}/api/${targetPath}${search}`;

  const contentType = req.headers.get("content-type") || "";
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
  };

  let body: BodyInit | undefined;
  if (req.method !== "GET" && req.method !== "HEAD") {
    if (contentType.includes("multipart/form-data")) {
      body = await req.formData();
    } else {
      headers["Content-Type"] = contentType || "application/json";
      body = await req.text();
    }
  }

  try {
    const backendRes = await fetch(targetUrl, {
      method: req.method,
      headers,
      body,
      cache: "no-store",
    });

    const respContentType = backendRes.headers.get("content-type") || "";
    const text = await backendRes.text();

    const res = new NextResponse(text, {
      status: backendRes.status,
      headers: {
        "Content-Type": respContentType || "application/json",
      },
    });

    if (backendRes.status === 401) {
      res.cookies.set(SESSION_COOKIE_NAME, "", {
        httpOnly: true,
        secure: isProd(),
        sameSite: "lax",
        path: "/",
        maxAge: 0,
      });
    }

    return res;
  } catch (err) {
    console.error("Proxy error:", err);
    return NextResponse.json({ message: "Backend server unreachable." }, { status: 502 });
  }
}

export const GET = handleProxy;
export const POST = handleProxy;
export const PUT = handleProxy;
export const PATCH = handleProxy;
export const DELETE = handleProxy;

