import type { Context, Next } from "hono";
import { readEnv, type Env } from "../db/client";

const encoder = new TextEncoder();

function base64url(bytes: Uint8Array): string {
  let str = "";
  for (const b of bytes) str += String.fromCharCode(b);
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64urlDecode(input: string): Uint8Array {
  const pad = input.length % 4 === 0 ? "" : "=".repeat(4 - (input.length % 4));
  const str = atob(input.replace(/-/g, "+").replace(/_/g, "/") + pad);
  const bytes = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) bytes[i] = str.charCodeAt(i);
  return bytes;
}

async function getKey(secret: string) {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

export async function signToken(secret: string, ttlSeconds = 60 * 60 * 24 * 7) {
  const header = base64url(encoder.encode(JSON.stringify({ alg: "HS256", typ: "JWT" })));
  const payload = base64url(
    encoder.encode(JSON.stringify({ sub: "admin", exp: Math.floor(Date.now() / 1000) + ttlSeconds })),
  );
  const data = `${header}.${payload}`;
  const key = await getKey(secret);
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(data));
  return `${data}.${base64url(new Uint8Array(sig))}`;
}

export async function verifyToken(secret: string, token: string): Promise<boolean> {
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [header, payload, sig] = parts;
  const key = await getKey(secret);
  const valid = await crypto.subtle.verify(
    "HMAC",
    key,
    base64urlDecode(sig),
    encoder.encode(`${header}.${payload}`),
  );
  if (!valid) return false;
  try {
    const json = JSON.parse(new TextDecoder().decode(base64urlDecode(payload))) as { exp?: number };
    return typeof json.exp === "number" && json.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

export async function requireAuth(c: Context<{ Bindings: Env }>, next: Next) {
  const auth = c.req.header("Authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  const secret = readEnv(c.env, "JWT_SECRET");
  if (!token || !secret || !(await verifyToken(secret, token))) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  await next();
}
