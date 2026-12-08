// Agentation visual feedback toolbar: loads ONLY on localhost.
// Production visitors (GitHub Pages) never download React or Agentation.
// Manual copy mode: feedback stays in this browser; paste it to Claude.
const host = location.hostname;
if (host === "localhost" || host === "127.0.0.1") {
  Promise.all([
    import("https://esm.sh/react@18.3.1"),
    import("https://esm.sh/react-dom@18.3.1/client"),
    import("https://esm.sh/agentation@3.1.2?deps=react@18.3.1,react-dom@18.3.1"),
  ])
    .then(([React, ReactDOM, { Agentation }]) => {
      const mount = document.createElement("div");
      mount.id = "agentation-root";
      document.body.appendChild(mount);
      ReactDOM.createRoot(mount).render(React.createElement(Agentation));
    })
    .catch((err) => console.warn("Agentation failed to load:", err));
}
