// Switching language navigates to the same page under another locale prefix; keep the scroll position.
export default defineNuxtPlugin(() => {
  const baseName = (name: unknown) =>
    typeof name === "string" ? name.split("___")[0] : undefined;

  useRouter().beforeEach((to, from) => {
    const base = baseName(to.name);
    if (base && base === baseName(from.name) && to.name !== from.name)
      to.meta.scrollToTop = false;
  });
});
