// background.js
const activeRequests = new Map(); // rmTabId -> shopifyTabId

chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg?.type === "OPEN_RM_TAB") {
    const shopifyTabId = sender?.tab?.id;

    // Open RM page in a hidden, tiny popup off-screen
    chrome.windows.create(
      {
        url: msg.url,
        focused: false, // never steal focus
        type: "popup", // no toolbar or tabs
        width: 1, // minimal size
        height: 1,
        left: -1000, // off-screen
        top: -1000,
      },
      (win) => {
        if (chrome.runtime.lastError || !win?.tabs?.[0]) return;

        const rmTab = win.tabs[0];
        activeRequests.set(rmTab.id, shopifyTabId);
      }
    );
  }

  if (msg?.type === "RM_STATUS_RESULT") {
    const rmTabId = sender?.tab?.id;
    const shopifyTabId = activeRequests.get(rmTabId);

    if (shopifyTabId != null) {
      chrome.tabs.sendMessage(shopifyTabId, {
        type: "SHOW_STATUS",
        data: msg.data,
      });
    }

    chrome.tabs.remove(rmTabId);
    activeRequests.delete(rmTabId);
    return;
  }
});
