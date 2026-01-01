// royalmail_content.js
// SPA + hash-aware content script for Royal Mail tracking pages.

const MAX_WAIT = 15000;
const POLL_INTERVAL = 300;
let hasSent = false;
const startTs = Date.now();

function getTrackingFromUrlOrHash() {
  try {
    const params = new URLSearchParams(location.search);
    const q = params.get("trackNumber");
    if (q) return q;
  } catch {}

  try {
    const hash = location.hash || "";
    const m = hash.match(/tracking-results\/([A-Za-z0-9]+)/);
    if (m && m[1]) return m[1];
    const alt = hash.match(/([A-Z0-9]{6,})/);
    if (alt) return alt[1];
  } catch {}

  return "";
}

function getTrackingFromDom(section) {
  try {
    const trackingDetailSections = section.querySelectorAll(".tracking-detail");
    for (const sec of trackingDetailSections) {
      const label = sec.querySelector(".tracking-number-label");
      if (label && label.nextElementSibling) {
        const s = label.nextElementSibling.textContent.trim();
        if (s) return s;
      }
    }
  } catch {}
  return "";
}

function parseAndSend(section) {
  if (hasSent) return;
  try {
    const h2 = section.querySelector(
      ".status-description h2, .status-description h2 strong"
    );
    const status = h2 ? h2.textContent.trim() : "";
    const message = (
      section.querySelector(".estimated-delivery-message .summary-line div")
        ?.textContent || ""
    ).trim();
    const tracking =
      getTrackingFromDom(section) || getTrackingFromUrlOrHash() || "";

    hasSent = true;

    chrome.runtime.sendMessage({
      type: "RM_STATUS_RESULT",
      data: {
        status: status || "Unknown",
        message: message || "",
        tracking: tracking,
      },
    });
  } catch (err) {
    if (!hasSent) {
      hasSent = true;
      chrome.runtime.sendMessage({
        type: "RM_STATUS_RESULT",
        data: {
          status: "Error",
          message: String(err),
          tracking: getTrackingFromUrlOrHash() || "",
        },
      });
    }
  }
}

const obs = new MutationObserver(() => {
  if (hasSent) return;
  const section = document.querySelector(".tracking-section");
  if (section) {
    const h2 = section.querySelector(
      ".status-description h2, .status-description h2 strong"
    );
    if (h2 && h2.textContent.trim().length > 0) {
      parseAndSend(section);
    } else {
      const pollStart = Date.now();
      const poll = setInterval(() => {
        if (hasSent) {
          clearInterval(poll);
          return;
        }
        const h2b = section.querySelector(
          ".status-description h2, .status-description h2 strong"
        );
        if (h2b && h2b.textContent.trim().length > 0) {
          clearInterval(poll);
          parseAndSend(section);
          return;
        }
        if (Date.now() - pollStart > 7000) {
          clearInterval(poll);
          parseAndSend(section);
        }
      }, POLL_INTERVAL);
    }
  } else if (Date.now() - startTs > MAX_WAIT && !hasSent) {
    hasSent = true;
    chrome.runtime.sendMessage({
      type: "RM_STATUS_RESULT",
      data: {
        status: "Status unavailable",
        message: "tracking-section not found",
        tracking: getTrackingFromUrlOrHash() || "",
      },
    });
    obs.disconnect();
  }
});

obs.observe(document.documentElement || document.body, {
  childList: true,
  subtree: true,
});

const initial = document.querySelector(".tracking-section");
if (initial) {
  setTimeout(() => {
    if (!hasSent) parseAndSend(initial);
  }, 200);
}
