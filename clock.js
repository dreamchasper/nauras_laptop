// Click the clock (top right) to show the "Why 3:14?" notification
(() => {
  const clock = document.querySelector("header span");
  if (!clock) return;

  const style = document.createElement("style");
  style.textContent = `
    header span{cursor:pointer}
    .notif{position:fixed;z-index:30;top:48px;right:16px;display:flex;align-items:center;gap:14px;
      width:min(320px,calc(100vw - 32px));padding:14px 18px;border-radius:24px;text-align:left;color:#111;
      background:#ffe6dcb3;border:1px solid #fff8;box-shadow:0 8px 24px #0004;
      backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);font-size:15px;line-height:1.35;
      opacity:0;visibility:hidden;translate:24px 0;transition:.35s}
    .notif.show{opacity:1;visibility:visible;translate:0 0}
    .notif i{font-style:normal;font-size:34px}
    .notif b{display:block}`;
  document.head.append(style);

  const box = document.createElement("div");
  box.className = "notif";
  box.setAttribute("role", "status");
  // EDIT THE NOTIFICATION TEXT HERE
  box.innerHTML = `<i>🍎</i><span><b>Why 3:14?</b>Trivia: It’s my lucky number :)</span>`;
  document.body.append(box);

  let timer;
  const hide = () => box.classList.remove("show");
  clock.tabIndex = 0;
  clock.setAttribute("role", "button");
  clock.onclick = () => {
    clearTimeout(timer);
    if (box.classList.toggle("show")) timer = setTimeout(hide, 5000);
  };
  clock.onkeydown = e => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); clock.click(); }
  };
  box.onclick = hide;
})();
