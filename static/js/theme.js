(() => {
  const root = document.documentElement;
  const THEME_KEY = "stark-theme";
  const WALLPAPER_KEY = "stark-wallpaper";
  let savedTheme;
  let savedWallpaper;

  try {
    savedTheme = localStorage.getItem(THEME_KEY);
    savedWallpaper = localStorage.getItem(WALLPAPER_KEY);
  } catch {
    // Theme switching still works when storage is unavailable.
  }

  if (savedTheme !== "light" && savedTheme !== "dark") savedTheme = null;
  if (savedWallpaper !== "classic" && savedWallpaper !== "sage") savedWallpaper = null;

  function applyTheme(theme) {
    root.dataset.theme = theme;
    const button = document.querySelector(".theme-toggle");
    if (button) {
      const label = `Switch to ${theme === "dark" ? "System 7 light" : "dark"} mode`;
      button.setAttribute("aria-label", label);
      button.title = label;
    }
  }

  function toggleTheme() {
    savedTheme = root.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(savedTheme);
    try {
      localStorage.setItem(THEME_KEY, savedTheme);
    } catch {
      // Keep the selected theme for this page even without storage.
    }
    document.dispatchEvent(new CustomEvent("stark:themechange", { detail: { theme: savedTheme } }));
  }

  applyTheme(savedTheme || "light");
  root.dataset.wallpaper = savedWallpaper || "classic";

  document.addEventListener("DOMContentLoaded", () => {
    const button = document.querySelector(".theme-toggle");
    if (button) {
      applyTheme(root.dataset.theme);
      button.hidden = false;
      button.addEventListener("click", toggleTheme);
    }

    // Live menu bar clock (System 7 style e.g. 7:30 PM)
    const clock = document.getElementById("menubar-clock");
    if (clock) {
      const updateClock = () => {
        const now = new Date();
        clock.textContent = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
      };
      updateClock();
      setInterval(updateClock, 30000);
    }

    // Classic System 7 Stark pull-down menu
    const menuTrigger = document.querySelector(".s7-menu-trigger");
    const menu = document.getElementById("s7-stark-menu");
    if (menuTrigger && menu) {
      const closeMenu = () => {
        menu.hidden = true;
        menuTrigger.setAttribute("aria-expanded", "false");
        menuTrigger.classList.remove("is-open");
      };
      const openMenu = () => {
        menu.hidden = false;
        menuTrigger.setAttribute("aria-expanded", "true");
        menuTrigger.classList.add("is-open");
      };

      menuTrigger.addEventListener("click", event => {
        event.stopPropagation();
        if (menu.hidden) openMenu();
        else closeMenu();
      });

      document.addEventListener("click", event => {
        if (!menu.hidden && !event.target.closest(".s7-menu-wrap")) closeMenu();
      });

      document.addEventListener("keydown", event => {
        if (event.key === "Escape" && !menu.hidden) {
          closeMenu();
          menuTrigger.focus();
        }
      });

      const aboutDialog = document.getElementById("s7-about");
      const openAboutBtn = document.getElementById("s7-open-about");
      if (openAboutBtn && aboutDialog && typeof aboutDialog.showModal === "function") {
        openAboutBtn.addEventListener("click", () => {
          closeMenu();
          aboutDialog.showModal();
        });
        aboutDialog.querySelectorAll(".s7-about__close, .s7-about__ok").forEach(btn => {
          btn.addEventListener("click", () => aboutDialog.close());
        });
      }

      const menuFind = document.getElementById("s7-menu-find");
      if (menuFind) {
        menuFind.addEventListener("click", () => {
          closeMenu();
          const searchBtn = document.querySelector(".docs-search-trigger");
          if (searchBtn) searchBtn.click();
        });
      }

      const menuTheme = document.getElementById("s7-menu-theme");
      if (menuTheme) {
        menuTheme.addEventListener("click", () => {
          closeMenu();
          toggleTheme();
        });
      }
    }

    // Control Strip: Pattern / Theme cycle
    const csWallpaper = document.getElementById("cs-wallpaper");
    if (csWallpaper) {
      const syncTitle = () => {
        const mode = root.dataset.theme === "dark" ? "Dark" : (root.dataset.wallpaper === "sage" ? "Sage" : "Classic");
        csWallpaper.title = `Desktop pattern: ${mode} (click to switch)`;
      };
      syncTitle();
      document.addEventListener("stark:themechange", syncTitle);
      csWallpaper.addEventListener("click", () => {
        if (root.dataset.theme === "dark") {
          applyTheme("light");
          try { localStorage.setItem(THEME_KEY, "light"); } catch {}
        } else {
          const next = root.dataset.wallpaper === "sage" ? "classic" : "sage";
          root.dataset.wallpaper = next;
          try { localStorage.setItem(WALLPAPER_KEY, next); } catch {}
        }
        syncTitle();
      });
    }

    // Control Strip: Collapse / Expand (like real Mac OS 7.6.1!)
    const strip = document.getElementById("s7-strip");
    const stripClose = document.getElementById("s7-strip-toggle");
    const stripTab = document.getElementById("s7-strip-tab");
    if (strip && stripClose && stripTab) {
      const toggleStrip = () => {
        const collapsed = strip.classList.toggle("is-collapsed");
        stripClose.setAttribute("aria-expanded", String(!collapsed));
      };
      stripClose.addEventListener("click", toggleStrip);
      stripTab.addEventListener("click", toggleStrip);
    }
  });
})();
