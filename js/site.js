(function () {
  // Keep links usable from a local copy and show directory URLs on the web.
  const url = new URL(window.location.href);
  if (url.protocol.startsWith("http") && url.pathname.endsWith("/index.html")) {
    url.pathname = url.pathname.slice(0, -"index.html".length);
    history.replaceState(history.state, "", url);
  }
})();
