(() => {
  const $ = s => document.querySelector(s);
  const tabs = $(".tabs"), strip = $(".strip"), big = $(".stage img"), full = $(".full"), address = $(".address");
  let site, index = 0;

  // white placeholder while a picture is missing
  const placeholder = "data:image/svg+xml," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000"><rect x="2" y="2" width="1596" height="996" fill="#fff" stroke="#ddd" stroke-width="4"/></svg>');
  const load = (img, src) => { img.onerror = () => { img.onerror = null; img.src = placeholder; }; img.src = src; };
  const path = i => `media/websites/${site.folder}/${site.shots[i]}`;
  const mark = (list, on) => [...list.children].forEach((el, i) => el.classList.toggle("on", i === on));

  function show(i) {
    index = (i + site.shots.length) % site.shots.length;
    load(big, path(index));
    big.alt = `${site.name} screenshot ${index + 1}`;
    if (!full.hidden) load(full.querySelector("img"), path(index));
    mark(strip, index);
    const on = strip.children[index];
    strip.scrollTo({ left: on.offsetLeft - strip.clientWidth / 2 + on.offsetWidth / 2, behavior: "smooth" });
  }

  function open(n) {
    site = sites[n];
    mark(tabs, n);
    address.href = site.url;
    address.querySelector("span").textContent = site.url.replace(/^https?:\/\//, "").replace(/\/$/, "");
    strip.innerHTML = "";
    site.shots.forEach((file, i) => {
      const b = document.createElement("button");
      const t = document.createElement("img");
      t.alt = ""; t.loading = "lazy";
      const label = document.createElement("span");
      label.textContent = file;
      b.append(t, label);
      b.onclick = () => show(i);
      strip.append(b);
      load(t, `media/websites/${site.folder}/${file}`);
    });
    show(0);
  }

  sites.forEach((s, n) => {
    const b = document.createElement("button");
    b.textContent = s.name;
    b.setAttribute("role", "tab");
    b.onclick = () => open(n);
    tabs.append(b);
  });

  // full screen: click the big picture; click again or press Esc to go back
  $(".stage").onclick = () => { full.hidden = false; load(full.querySelector("img"), path(index)); };
  full.onclick = () => full.hidden = true;
  addEventListener("keydown", e => {
    if (e.key === "Escape") full.hidden = true;
    if (e.key === "ArrowRight") show(index + 1);
    if (e.key === "ArrowLeft") show(index - 1);
  });

  open(0);
})();
