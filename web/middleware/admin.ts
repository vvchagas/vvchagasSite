export default defineNuxtRouteMiddleware(async () => {
  // SSR lê o cookie direto (é código de servidor, httpOnly não afeta).
  if (import.meta.server) {
    const cookie = useCookie("admin_unlocked");
    if (!cookie.value) throw createError({ statusCode: 404, statusMessage: "Página não encontrada" });
    return;
  }

  // Navegação client-side: o cookie é httpOnly agora, então pergunta pro servidor.
  const { unlocked } = await $fetch("/api/admin/status");
  if (!unlocked) throw createError({ statusCode: 404, statusMessage: "Página não encontrada" });
});
