import { prisma } from "./prisma";

const WINDOW_MS = 15 * 60 * 1000; // 15 min
const MAX_ATTEMPTS = 5;

/**
 * Limite de tentativas por IP, lido direto do DeviceAccessLog (já indexado por
 * ip/createdAt). Em vez de contador em memória — que zera a cada cold start
 * de função serverless na Vercel — conta falhas reais dos últimos 15 min.
 * A partir da 5ª falha na janela, bloqueia com backoff progressivo (dobra a
 * cada tentativa extra, até o tamanho da janela).
 */
export async function checkRateLimit(
  ip: string,
): Promise<{ allowed: boolean; retryAfterSeconds?: number }> {
  const since = new Date(Date.now() - WINDOW_MS);
  const recentFailures = await prisma.deviceAccessLog.findMany({
    where: { ip, authorized: false, createdAt: { gte: since } },
    orderBy: { createdAt: "asc" },
    select: { createdAt: true },
  });

  if (recentFailures.length < MAX_ATTEMPTS) return { allowed: true };

  const extra = recentFailures.length - MAX_ATTEMPTS;
  const backoffMs = Math.min(WINDOW_MS, 30_000 * 2 ** extra);
  const oldest = recentFailures[0];
  if (!oldest) return { allowed: true };
  const retryAt = oldest.createdAt.getTime() + backoffMs;
  const retryAfterSeconds = Math.max(1, Math.ceil((retryAt - Date.now()) / 1000));

  return { allowed: retryAt <= Date.now(), retryAfterSeconds };
}
