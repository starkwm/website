(() => {
  const desktop = document.getElementById("s7-desktop");
  if (!desktop) return;

  const windows = [...desktop.querySelectorAll(".s7-window")];
  const icons = [...desktop.querySelectorAll(".finder-icon")];
  const shellLive = document.getElementById("shell-live");
  const narrowMedia = window.matchMedia("(max-width: 860px)");
  let topZ = 10;

  function focusWindow(win) {
    if (!win) return;
    topZ += 1;
    win.style.zIndex = String(topZ);
    windows.forEach(w => w.classList.toggle("is-focused", w === win));
  }

  function resetWindowPositions() {
    windows.forEach(win => {
      win.dataset.dx = "0";
      win.dataset.dy = "0";
      win.style.transform = "";
    });
  }

  windows.forEach(win => {
    win.addEventListener("pointerdown", () => focusWindow(win));
    win.addEventListener("focusin", () => focusWindow(win));
  });

  // Draggable windows by title bar (Float mode on desktop viewports)
  desktop.querySelectorAll("[data-drag-handle]").forEach(handle => {
    const win = document.getElementById(handle.dataset.dragHandle);
    if (!win) return;

    handle.addEventListener("dblclick", event => {
      if (event.target.closest("button, a")) return;
      const shadeBtn = win.querySelector("[data-shade]");
      if (shadeBtn) shadeBtn.click();
    });

    handle.addEventListener("pointerdown", event => {
      if (event.button !== 0 || event.target.closest("button, a")) return;
      if (desktop.dataset.layout === "tiled" || narrowMedia.matches) return;

      focusWindow(win);
      handle.setPointerCapture(event.pointerId);
      const startX = event.clientX;
      const startY = event.clientY;
      const origX = parseFloat(win.dataset.dx || "0");
      const origY = parseFloat(win.dataset.dy || "0");

      win.classList.add("is-dragging");

      const onMove = moveEvent => {
        const dx = Math.round(origX + (moveEvent.clientX - startX));
        const dy = Math.round(origY + (moveEvent.clientY - startY));
        win.dataset.dx = String(dx);
        win.dataset.dy = String(dy);
        win.style.transform = `translate(${dx}px, ${dy}px)`;
      };

      const onUp = () => {
        win.classList.remove("is-dragging");
        handle.removeEventListener("pointermove", onMove);
        handle.removeEventListener("pointerup", onUp);
        handle.removeEventListener("pointercancel", onUp);
      };

      handle.addEventListener("pointermove", onMove);
      handle.addEventListener("pointerup", onUp);
      handle.addEventListener("pointercancel", onUp);
    });
  });

  // WindowShade collapse/expand button
  desktop.querySelectorAll("[data-shade]").forEach(btn => {
    btn.addEventListener("click", event => {
      event.stopPropagation();
      const target = document.getElementById(btn.dataset.shade);
      if (!target) return;
      const shaded = target.classList.toggle("is-shaded");
      btn.setAttribute("aria-expanded", String(!shaded));
    });
  });

  // Desktop Icons: Stark HD, Blood Lab floppy & Trash
  const deskHd = document.getElementById("desk-hd");
  const deskBlood = document.getElementById("desk-blood");
  const bloodDialog = document.getElementById("s7-blood-disk");
  const bloodEject = document.getElementById("s7-blood-eject");
  const winFinder = document.getElementById("win-finder");
  const winShell = document.getElementById("win-shell");

  if (deskHd && winFinder) {
    deskHd.addEventListener("click", () => {
      if (deskBlood && deskBlood.hidden) {
        deskBlood.hidden = false;
        if (shellLive) shellLive.textContent = "mount /Volumes/Blood\\ Lab  # floppy remounted";
      }
      winFinder.classList.remove("is-shaded");
      const shadeBtn = winFinder.querySelector("[data-shade]");
      if (shadeBtn) shadeBtn.setAttribute("aria-expanded", "true");
      focusWindow(winFinder);
    });
  }

  if (deskBlood) {
    deskBlood.addEventListener("click", () => {
      if (shellLive) shellLive.textContent = "mount /Volumes/Blood\\ Lab  # 1.4 MB experimental floppy";
      if (bloodDialog && typeof bloodDialog.showModal === "function") {
        bloodDialog.showModal();
      } else {
        window.location.href = "/blood/";
      }
    });
    deskBlood.addEventListener("dblclick", () => {
      if (bloodDialog && bloodDialog.open) bloodDialog.close();
      window.location.href = "/blood/";
    });
  }

  if (bloodDialog) {
    bloodDialog.querySelectorAll(".s7-blood-disk__close").forEach(btn => {
      btn.addEventListener("click", () => bloodDialog.close());
    });
    if (bloodEject && deskBlood) {
      bloodEject.addEventListener("click", () => {
        bloodDialog.close();
        deskBlood.hidden = true;
        if (shellLive) shellLive.textContent = "diskutil eject /Volumes/Blood\\ Lab  # click Stark HD to remount";
        if (winShell) {
          winShell.classList.remove("is-shaded");
          focusWindow(winShell);
        }
      });
    }
  }

  const deskTrash = document.getElementById("desk-trash");
  if (deskTrash) {
    deskTrash.addEventListener("click", () => {
      if (shellLive) shellLive.textContent = "echo 'Trash is empty — your Mac is already tidy.'";
      if (winShell) {
        winShell.classList.remove("is-shaded");
        focusWindow(winShell);
      }
    });
  }

  // Update Get Info window when a blobatar icon is selected
  const infoTitle = document.getElementById("info-title");
  const infoName = document.getElementById("info-name");
  const infoSummary = document.getElementById("info-summary");
  const infoVer = document.getElementById("info-ver");
  const infoSays = document.getElementById("info-says");
  const infoDesc = document.getElementById("info-desc");
  const infoInstall = document.getElementById("info-install");
  const infoCopy = document.getElementById("info-copy");
  const infoCopyStatus = document.getElementById("info-copy-status");
  const infoDocs = document.getElementById("info-docs");
  const infoAvatar = document.getElementById("info-avatar");
  const winInfo = document.getElementById("win-info");

  function selectIcon(icon, shouldFocusInfo) {
    icons.forEach(el => el.classList.toggle("is-selected", el === icon));
    const { tool, name, version, summary, desc, says, install, url, gif, png, cta } = icon.dataset;
    const isBlood = tool === "blood";

    if (infoTitle) infoTitle.textContent = `${name} Info`;
    if (infoName) infoName.textContent = name;
    if (infoSummary) infoSummary.textContent = summary;
    if (infoVer) infoVer.textContent = version;
    if (infoSays) infoSays.textContent = says;
    if (infoDesc) infoDesc.textContent = desc;
    if (infoInstall) infoInstall.textContent = install;
    if (infoCopy) infoCopy.dataset.copy = install;
    if (infoCopyStatus) infoCopyStatus.textContent = "";
    if (infoDocs) {
      infoDocs.href = url;
      infoDocs.textContent = cta || "Open Docs";
      infoDocs.setAttribute("aria-label", isBlood ? "Open Blood Lab page" : `Open ${name} documentation`);
    }
    if (shellLive && says) shellLive.textContent = says;

    if (infoAvatar) {
      const source = infoAvatar.querySelector("source");
      const img = infoAvatar.querySelector("img");
      if (source && gif) source.srcset = gif;
      if (img && png) img.src = png;
    }

    if (shouldFocusInfo && winInfo) {
      winInfo.classList.remove("is-shaded");
      const shadeBtn = winInfo.querySelector("[data-shade]");
      if (shadeBtn) shadeBtn.setAttribute("aria-expanded", "true");
      focusWindow(winInfo);
    }
  }

  icons.forEach(icon => {
    icon.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      selectIcon(icon, true);
    });
    icon.addEventListener("dblclick", () => {
      window.location.href = icon.href;
    });
  });

  // Shared copy helper
  function bindCopy(button, statusEl, idleText, delay) {
    if (!button) return;
    let timer;
    button.addEventListener("click", async () => {
      clearTimeout(timer);
      let label = "Copied";
      try {
        await navigator.clipboard.writeText(button.dataset.copy || "");
      } catch {
        label = "Copy failed";
      }
      if (statusEl) {
        statusEl.textContent = label;
        timer = setTimeout(() => { statusEl.textContent = idleText; }, delay);
      }
    });
  }

  bindCopy(infoCopy, infoCopyStatus, "", 2500);
  const tapCopy = document.getElementById("tap-copy");
  bindCopy(tapCopy, tapCopy, "Copy", 2000);

  // Control Strip: swm Float / Dwindle toggle
  const csTile = document.getElementById("cs-tile");
  if (csTile) {
    csTile.addEventListener("click", () => {
      const tiled = desktop.dataset.layout !== "tiled";
      if (tiled) resetWindowPositions();
      desktop.dataset.layout = tiled ? "tiled" : "float";
      csTile.classList.toggle("is-active", tiled);
      csTile.setAttribute("aria-pressed", String(tiled));
      csTile.title = tiled ? "swm: Dwindle (click to float)" : "swm: Float (click to tile)";
      if (shellLive) shellLive.textContent = tiled ? "swm config layout dwindle" : "swm config layout float";
    });
  }

  // Control Strip: sborders toggle
  const csBorders = document.getElementById("cs-borders");
  if (csBorders) {
    csBorders.addEventListener("click", () => {
      const on = desktop.dataset.borders !== "on";
      desktop.dataset.borders = on ? "on" : "off";
      csBorders.classList.toggle("is-active", on);
      csBorders.setAttribute("aria-pressed", String(on));
      csBorders.title = on ? "sborders: On" : "sborders: Off";
      if (shellLive) shellLive.textContent = on ? "sborders start" : "sborders stop";
    });
  }
})();
