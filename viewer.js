(() => {
  const albums = {
    "anti-anxiety-club":      ["1.webp"],
    "angel-bite-book-covers": ["front.webp", "back.webp"],
    "stw-jkt-freebies":       ["front.webp", "back.webp"],
    "beomkaiholic":           ["1.webp"],
    "angel-sighting":         ["1.webp"]
  };

  const box = document.createElement("div");
  box.className = "viewer";
  box.hidden = true;
  box.innerHTML = `
    <section class="v-win" role="dialog" aria-modal="true" aria-label="Image viewer">
      <div class="v-top">
        <div class="bar"><button class="close" aria-label="Close">×</button><i></i><i></i></div>
        <div class="v-title"><b></b><small></small></div>
        <div class="v-zoom">
          <button data-z="out" aria-label="Zoom out">−</button>
          <button data-z="fit" aria-label="Fit to window">1:1</button>
          <button data-z="in" aria-label="Zoom in">+</button>
        </div>
      </div>
      <div class="v-body">
        <div class="v-list"></div>
        <div class="v-stage"><img alt="" draggable="false"></div>
      </div>
    </section>`;
  document.body.append(box);

  const $ = s => box.querySelector(s);
  const stage = $(".v-stage"), img = $(".v-stage img"), list = $(".v-list");
  let zoom = 1;

  // white placeholder while a file is missing
  const placeholder = "data:image/svg+xml," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200"><rect x="2" y="2" width="896" height="1196" fill="#fff" stroke="#ddd" stroke-width="4"/></svg>');
  const load = (el, src) => { el.onerror = () => { el.onerror = null; el.src = placeholder; }; el.src = src; };

  // size the image: fitted to the window, then multiplied by the zoom level
  function draw() {
    if (!img.naturalWidth) return;
    const fit = Math.min((stage.clientWidth - 40) / img.naturalWidth, (stage.clientHeight - 40) / img.naturalHeight);
    img.style.width = img.naturalWidth * fit * zoom + "px";
  }
  // zoom while keeping the point (x, y) of the window in place
  function setZoom(z, x = stage.clientWidth / 2, y = stage.clientHeight / 2) {
    const before = img.getBoundingClientRect(), s = stage.getBoundingClientRect();
    const px = (s.left + x - before.left) / before.width, py = (s.top + y - before.top) / before.height;
    zoom = Math.min(6, Math.max(.5, z));
    draw();
    const after = img.getBoundingClientRect();
    stage.scrollLeft += after.left + px * after.width - (s.left + x);
    stage.scrollTop += after.top + py * after.height - (s.top + y);
  }
  img.onload = draw;

  function show(path, name, button) {
    zoom = 1;
    img.style.width = "0";
    load(img, path);
    $(".v-title b").textContent = name;
    stage.scrollTo(0, 0);
    list.querySelectorAll("button").forEach(b => b.classList.toggle("on", b === button));
  }

  function openAlbum(key) {
    const files = albums[key];
    list.innerHTML = "";
    list.hidden = files.length < 2;
    $(".v-title small").textContent = files.length < 2 ? "" : `${files.length} documents, ${files.length} total pages`;
    box.hidden = false;
    files.forEach(file => {
      const path = `media/albums/${key}/${file}`;
      const b = document.createElement("button");
      const t = document.createElement("img");
      t.alt = ""; load(t, path);
      const label = document.createElement("span");
      label.textContent = file;
      b.append(t, label);
      b.onclick = () => show(path, file, b);
      list.append(b);
    });
    show(`media/albums/${key}/${files[0]}`, files[0], list.firstChild);
    $(".close").focus();
  }

  document.querySelectorAll("a.work").forEach(a => {
    const key = a.getAttribute("href").replace(".html", "");
    if (albums[key]) a.onclick = e => { e.preventDefault(); openAlbum(key); };
  });

  const close = () => box.hidden = true;
  $(".close").onclick = close;
  addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  addEventListener("resize", () => { if (!box.hidden) draw(); });

  $(".v-zoom").onclick = e => {
    const z = e.target.dataset.z;
    if (z) setZoom(z === "fit" ? 1 : zoom * (z === "in" ? 1.35 : 1 / 1.35));
  };
  img.ondblclick = e => {
    const r = stage.getBoundingClientRect();
    setZoom(zoom > 1 ? 1 : 2.5, e.clientX - r.left, e.clientY - r.top);
  };
  // trackpad pinch or ctrl + scroll
  stage.addEventListener("wheel", e => {
    if (!e.ctrlKey) return;
    e.preventDefault();
    const r = stage.getBoundingClientRect();
    setZoom(zoom * Math.exp(-e.deltaY / 100), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  // Safari trackpad pinch
  let startZoom = 1, touching = 0;
  stage.addEventListener("gesturestart", e => { e.preventDefault(); startZoom = zoom; });
  stage.addEventListener("gesturechange", e => { e.preventDefault(); if (!touching) setZoom(startZoom * e.scale); });
  // two-finger pinch on phones
  let dist = 0;
  const gap = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  stage.addEventListener("touchstart", e => { touching = e.touches.length; if (touching === 2) dist = gap(e.touches); }, { passive: true });
  stage.addEventListener("touchmove", e => {
    if (e.touches.length !== 2) return;
    e.preventDefault();
    const d = gap(e.touches);
    setZoom(zoom * d / dist);
    dist = d;
  }, { passive: false });
  stage.addEventListener("touchend", e => touching = e.touches.length);
  // drag with the mouse to move around
  stage.addEventListener("pointermove", e => {
    if (e.pointerType === "mouse" && e.buttons === 1) { stage.scrollLeft -= e.movementX; stage.scrollTop -= e.movementY; }
  });
})();
