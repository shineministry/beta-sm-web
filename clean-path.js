// GitHub Pages serves the same static file at both paths. Preserve the current entry and fragment.
(()=>{
  const path = new URL(document.querySelector('link[rel=canonical]').href).pathname;
  if (location.pathname !== path) history.replaceState(history.state, '', path + location.search + location.hash);
})();
