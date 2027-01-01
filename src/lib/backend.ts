export const BACKEND_URL = (
  process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000"
).replace(/\/$/, "");

export function resolveBackendImage(image?: string, fallback = "/images/1460925895917-afdab827c52f.jpg"): string {
  if (!image) return fallback;
  if (image.startsWith("/uploads/")) return `${BACKEND_URL}${image}`;
  return image;
}

