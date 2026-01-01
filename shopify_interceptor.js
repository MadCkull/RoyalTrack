// shopify_interceptor.js
// Intercepts RM tracking link clicks in Shopify and asks background to open RM in background tab.

let overlayEl;
let overlayTimeout;

function ensureOverlay() {
  if (overlayEl) return overlayEl;
  overlayEl = document.createElement("div");
  overlayEl.id = "rm-status-overlay";
  overlayEl.style.cursor = "pointer";
  document.body.appendChild(overlayEl);
  overlayEl.addEventListener("click", () => closeOverlay());
  return overlayEl;
}

function showOverlay(html) {
  const ov = ensureOverlay();
  ov.innerHTML = html;
  if (overlayTimeout) clearTimeout(overlayTimeout);
  overlayTimeout = setTimeout(() => closeOverlay(), 10000);
}

function closeOverlay() {
  if (overlayEl && overlayEl.parentNode) {
    overlayEl.parentNode.removeChild(overlayEl);
    overlayEl = null;
  }
  if (overlayTimeout) {
    clearTimeout(overlayTimeout);
    overlayTimeout = null;
  }
}

function findRoyalMailLinkFromEvent(e) {
  const path = (e.composedPath && e.composedPath()) || e.path || [];
  if (!path.length) path.push(e.target);
  for (const node of path) {
    try {
      if (!node || node.nodeType !== 1) continue;
      if (node.tagName && node.tagName.toLowerCase() === "a") {
        const href = node.getAttribute("href") || "";
        if (href.includes("royalmail.com/portal/rm/track")) return node;
      }
    } catch {}
  }
  return e.target?.closest('a[href*="royalmail.com/portal/rm/track"]');
}

document.addEventListener(
  "click",
  (e) => {
    try {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = findRoyalMailLinkFromEvent(e);
      if (!anchor) return;
      e.preventDefault();
      e.stopImmediatePropagation && e.stopImmediatePropagation();
      const href = anchor.href;
      showOverlay(
        `<div style="display:flex;align-items:center"><div style="width:14px;height:14px;border-radius:50%;border:2px solid #ddd;border-top-color:#0b63ce;margin-right:8px;animation:spin 1s linear infinite"></div>Checking Royal Mail status…</div>`
      );
      chrome.runtime.sendMessage({ type: "OPEN_RM_TAB", url: href });
    } catch {}
  },
  true
);

chrome.runtime.onMessage.addListener((msg) => {
  if (msg && msg.type === "SHOW_STATUS") {
    const { status, message, tracking } = msg.data || {};
    const html = `<div style="font-weight:700">${escapeHtml(status)}</div>
                  <div style="margin-top:6px;font-size:13px;color:#444">${escapeHtml(
                    message || ""
                  )}</div>
                  <div style="margin-top:8px;font-size:12px;color:#666">Tracking: <strong>${escapeHtml(
                    tracking || ""
                  )}</strong></div>`;
    showOverlay(html);
  }
});

window.addEventListener("beforeunload", closeOverlay);
document.addEventListener(
  "click",
  (e) => {
    if (!overlayEl) return;
    if (!overlayEl.contains(e.target)) closeOverlay();
  },
  true
);

function escapeHtml(s) {
  if (!s) return "";
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
