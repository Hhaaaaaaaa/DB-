chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "fetchUrl") {
    fetch(request.url)
      .then(response => response.text())
      .then(data => sendResponse({ data: data }))
      .catch(error => sendResponse({ error: error.message }));
    return true; // 保持通道开启
  }
});