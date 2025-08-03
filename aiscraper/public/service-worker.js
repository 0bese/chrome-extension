chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch((error) => console.error(error));


  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === "FORWARD_API") {
      fetch("http://localhost:5000/api/scrape", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ input: message.html }),
      })
        .then(res => res.json())
        .then(data => {
          console.log("Server response:", data);
          sendResponse({ success: true, data });
        })
        .catch(err => {
          console.error("Error:", err);
          sendResponse({ success: false, error: err.message });
        });
  
      return true; // required for async response
    }
  });
  