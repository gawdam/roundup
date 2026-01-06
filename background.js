chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "revealPrice",
    title: "Reveal this price",
    contexts: ["all"]
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "revealPrice") {
    chrome.tabs.sendMessage(tab.id, { action: "revealUnderCursor" });
  }
});