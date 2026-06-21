chrome.action.onClicked.addListener((tab) => {
  chrome.tabs.create({
    url: 'image_canvas.html'
  });
});
