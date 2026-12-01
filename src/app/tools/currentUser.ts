import { TokenStorage } from "./tokenStorage";

export type CurrentUser = { id: string; username: string };

// Reads the id and username from the JWT payload. No network call.
export function getCurrentUser(): CurrentUser | null {
  const token = TokenStorage.get();
  if (!token) return null;
  try {
    const part = token.split(".")[1] ?? "";
    const b64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const padded = b64.padEnd(Math.ceil(b64.length / 4) * 4, "=");
    const payload = JSON.parse(atob(padded));
    return { id: String(payload.id), username: String(payload.sub) };
  } catch {
    return null;
  }
}