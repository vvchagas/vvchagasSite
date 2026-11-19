import { timingSafeEqual } from "node:crypto";
import { checkRateLimit } from "../utils/rateLimit";
import { getClientIp, logAttempt } from "../utils/accessLog";

export default defineEventHandler(async (event) => {
  // Desbloqueio por chave mágica só existe em dev local. Em produção, a única
  // autenticação válida é o fluxo scrypt + timingSafeEqual (messages-auth.ts).
  if (!import.meta.dev) {
    throw createError({ statusCode: 404, statusMessage: "Página não encontrada" });
  }

  const ip = getClientIp(event);
  const userAgent = getHeader(event, "user-agent") ?? "unknown";

  const rateLimit = await checkRateLimit(ip);
  if (!rateLimit.allowed) {
    setResponseHeader(event, "Retry-After", rateLimit.retryAfterSeconds ?? 60);
    await logAttempt({ ip, userAgent, authorized: false, reason: "rate_limited" });
    throw createError({ statusCode: 429, statusMessage: "Too Many Requests" });
  }

  const magicKey = process.env.MAGIC_KEY;
  const { key } = getQuery(event);
  const providedKey = typeof key === "string" ? key : "";

  const provided = Buffer.from(providedKey);
  const expected = Buffer.from(magicKey ?? "");
  const validKey =
    !!magicKey && provided.length === expected.length && timingSafeEqual(provided, expected);

  if (!validKey) {
    await logAttempt({ ip, userAgent, authorized: false, reason: "invalid_credentials" });
    throw createError({ statusCode: 404, statusMessage: "Página não encontrada" });
  }

  await logAttempt({ ip, userAgent, authorized: true, reason: "magic_key_unlock" });

  // Cookie válido por 5 minutos (300 segundos)
  setCookie(event, "admin_unlocked", "true", {
    maxAge: 60 * 5, // 5 minutos
    httpOnly: true,
    secure: !import.meta.dev,
    sameSite: "strict",
    path: "/",
  });

  return sendRedirect(event, "/messages");
});
