// Lido só no servidor: com o cookie admin_unlocked em httpOnly, o client-side
// não consegue mais ler document.cookie, então a UI pergunta aqui em vez disso.
export default defineEventHandler((event) => {
  const unlocked = getCookie(event, "admin_unlocked") === "true";
  return { unlocked };
});
