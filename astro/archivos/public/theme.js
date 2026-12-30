// Va en <head>, antes de pintar. Sin elección guardada manda el sistema.
(() => {
  const root = document.documentElement;
  const system = matchMedia("(prefers-color-scheme: dark)");
  const apply = () => {
    let saved = null;
    try {
      saved = localStorage.getItem("theme");
    } catch {
      // Sin localStorage se usa el del sistema.
    }
    root.classList.toggle("dark", saved ? saved === "dark" : system.matches);
  };
  apply();
  system.addEventListener("change", apply);
  // Al volver atrás, el navegador recupera la página tal cual estaba.
  addEventListener("pageshow", (event) => event.persisted && apply());
  // Cualquier botón con id="theme-toggle" cambia el tema.
  addEventListener("click", (event) => {
    if (!event.target.closest("#theme-toggle")) return;
    const dark = root.classList.toggle("dark");
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
      // Sin localStorage no se recuerda la elección.
    }
  });
})();
