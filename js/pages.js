/* OMNÉLYO — pages intérieures : accordions et adresse de contact */
(function () {
  document.querySelectorAll("[data-acc]").forEach(group => {
    group.addEventListener("click", e => {
      const head = e.target.closest(".xp__head");
      if (!head) return;
      const item = head.closest(".xp__item");
      const open = !item.classList.contains("is-open");
      item.classList.toggle("is-open", open);
      head.setAttribute("aria-expanded", String(open));
    });
  });
})();
