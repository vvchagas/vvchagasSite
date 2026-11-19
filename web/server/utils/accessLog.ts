import type { H3Event } from "h3";
import { prisma } from "./prisma";

/** IP do cliente, considerando proxy (Vercel manda x-forwarded-for). */
export function getClientIp(event: H3Event): string {
  const forwarded = getHeader(event, "x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return event.node.req.socket.remoteAddress ?? "unknown";
}

/** Grava uma tentativa de acesso (autorizada ou não) em DeviceAccessLog. */
export async function logAttempt(params: {
  ip: string;
  userAgent: string;
  username?: string;
  authorized: boolean;
  reason: string;
}): Promise<void> {
  try {
    await prisma.deviceAccessLog.create({ data: params });
  } catch {
    // Nunca deixa uma falha de log derrubar a autenticação.
  }
}
