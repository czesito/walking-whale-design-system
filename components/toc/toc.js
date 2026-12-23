// Local fragment navigation. The browser handles movement, focus and history.
(() => {
  const groups = [...document.querySelectorAll("nav.ww-toc[data-ww-toc]")]
    .map(nav => [...nav.querySelectorAll('a[href^="#"]')]);
  if (!groups.length) return;
  function sync() {
    for (const group of groups) {
      const current = group.find(link => link.hash && link.hash === location.hash);
      for (const link of group) {
        if (link === current) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      }
    }
  }
  sync();
  window.addEventListener("hashchange", sync);
  window.addEventListener("pageshow", sync);
})();
