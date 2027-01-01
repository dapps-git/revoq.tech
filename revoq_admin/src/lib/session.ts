export const SESSION_COOKIE_NAME = "revoq_admin_token";

export function getBackendUrl(): string {
  return (process.env.BACKEND_API_URL || "http://localhost:5000").replace(/\/$/, "");
}

export function isProd(): boolean {
  return process.env.NODE_ENV === "production";
}

