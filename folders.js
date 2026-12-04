// Every desktop folder opens its own page. The file name comes from the folder name:
// "DKV Works" -> dkv-works.html, "Exchange @ UUM" -> exchange-uum.html
(() => {
  const custom = { "Ailedra Studio": "ailedra.html", "CV.pdf": "cv.pdf" };
  const fileFor = name => custom[name] ||
    name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".html";

  document.querySelectorAll("#desk .item").forEach(button => {
    button.onclick = async () => {
      const file = fileFor(button.textContent.trim());
      let exists = false;
      try { exists = (await fetch(file, { method: "HEAD", cache: "no-store" })).ok; } catch (e) {}
      desk.classList.add("leaving");
      setTimeout(() => location.href = exists ? file : "404.html", 250);
    };
  });

  // show the folders again after using the browser's back button
  addEventListener("pageshow", () => desk.classList.remove("leaving"));

  // coming back from another page: skip the lockscreen
  const go = location.hash.slice(1);
  if (go) {
    lock.classList.add("gone");
    lock.style.display = "none";
    desk.hidden = false;
    if (pages[go]) open(go);
  }
})();