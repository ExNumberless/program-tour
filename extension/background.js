// Opens the tour in a side panel that belongs to the current tab.
chrome.action.onClicked.addListener((tab) => {
  const repo = tab.url?.match(/^https:\/\/github\.com\/([^/?#]+\/[^/?#]+)/)?.[1] ?? '';
  const params = new URLSearchParams({ tab: tab.id, repo });

  // Chrome only opens the panel in direct response to the click, so don't await anything before open().
  chrome.sidePanel.setOptions({ tabId: tab.id, path: `panel.html?${params}`, enabled: true });
  chrome.sidePanel.open({ tabId: tab.id });
});
