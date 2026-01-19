// Sign and verify HMAC-SHA256 webhooks of the form t=<unix>,v1=<hex>.
import { createHmac, timingSafeEqual } from "node:crypto";

function mac(secret, timestamp, payload) {
  return createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest("hex");
}

export function signPayload(payload, secret, timestamp) {
  return `t=${timestamp},v1=${mac(secret, timestamp, payload)}`;
}

function safeEqual(a, b) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function verifySignature(payload, secret, header, now, tolerance = 300) {
  const parts = header.split(",").filter((p) => p.includes("=")).map((p) => [p.slice(0, p.indexOf("=")).trim(), p.slice(p.indexOf("=") + 1)]);
  const ts = parts.find(([k]) => k === "t");
  const sigs = parts.filter(([k]) => k === "v1").map(([, v]) => v.trim());
  if (!ts || !/^\d+$/.test(ts[1].trim()) || !sigs.length) return { valid: false, reason: "header must contain t= and at least one v1=" };
  const timestamp = Number(ts[1]);
  if (Math.abs(now - timestamp) > tolerance) return { valid: false, reason: "timestamp outside the tolerance window", timestamp };
  const expected = mac(secret, timestamp, payload);
  if (!sigs.some((s) => safeEqual(expected, s))) return { valid: false, reason: "signature does not match", timestamp };
  return { valid: true, reason: null, timestamp };
}
