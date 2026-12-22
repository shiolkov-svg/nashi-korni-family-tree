(() => {
  "use strict";
  if (document.getElementById("back-to-top")) return;

  const style = document.createElement("style");
  style.textContent = `
    #back-to-top {
      position: fixed;
      right: max(20px, env(safe-area-inset-right));
      bottom: max(22px, env(safe-area-inset-bottom));
      z-index: 99990;
      width: 48px;
      height: 48px;
      display: grid;
      place-items: center;
      border: 1px solid #b99a62;
      border-radius: 50%;
      background: #542b35;
      color: #fffaf0;
      box-shadow: 0 4px 16px rgba(25, 18, 16, .24);
      cursor: pointer;
      opacity: 0;
      visibility: hidden;
      transform: translateY(8px);
      transition: opacity .2s ease, transform .2s ease, visibility .2s;
      -webkit-tap-highlight-color: transparent;
    }
    #back-to-top.is-visible {
      opacity: 1;
      visibility: visible;
      transform: translateY(0);
    }
    #back-to-top:hover { background: #6a3742; }
    #back-to-top:focus-visible { outline: 3px solid #c7a96b; outline-offset: 3px; }
    #back-to-top svg { width: 21px; height: 21px; display: block; }
    @media (max-width: 600px) {
      #back-to-top { width: 46px; height: 46px; right: 14px; bottom: max(16px, env(safe-area-inset-bottom)); }
    }
    @media (prefers-reduced-motion: reduce) {
      #back-to-top { transition: none; }
    }
  `;
  document.head.appendChild(style);

  const button = document.createElement("button");
  button.id = "back-to-top";
  button.type = "button";
  button.setAttribute("aria-label", "Наверх страницы");
  button.setAttribute("title", "Наверх");
  button.innerHTML = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  document.body.appendChild(button);

  const update = () => button.classList.toggle("is-visible", window.scrollY > 420);
  window.addEventListener("scroll", update, { passive: true });
  update();
  button.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });
})();