// Each piece opens at reading size and stays on the desk's native dialog stack.
const handset = (x, art) =>
  `<g transform="translate(${x} 4)"><path d="M6 0H42Q48 0 48 6V73Q48 79 42 79H6Q0 79 0 73V6Q0 0 6 0ZM6 8H42V66H6ZM20 73H27"/>${art}</g>`;
const letter = '<path fill="#d1f865" d="M0 0H31V21H0Z"/><path d="M1 1L15 12L30 1"/>';
const linking = svg(
  handset(8, '<path d="M16 26V30M32 26V30M13 40Q24 53 35 40"/>') +
    '<path d="M71 47Q129 14 195 46M182 32L196 46L177 49" stroke-dasharray="4 5"/>' +
    handset(211, "") +
    `<g class="invitation">${letter}</g>`,
  "0 0 267 87",
);

renderers.mike = () => {
  const sample = $("#desk .idcard").cloneNode(true);
  sample.querySelector(".pass").innerHTML = "<span>Products / Design / Research</span><i></i>";
  stage.innerHTML = `<div class="credentials">
 <div class="sleeve" data-lift>
   <div class="clasp" aria-hidden="true"><span></span><img src="assets/badge.webp" alt=""></div>
   <div class="reversible">
    <div class="badge-back">
      <div class="stamp"><div><img src="assets/kid.svg" alt="k-ID"></div><span>Head of Product <span class="extended">&nbsp; / &nbsp; 2025 to now</span></span></div>
      <p class="scope">An app should work differently at 13 and 30.</p>
      <div class="invite">
        <div><h3>Who’s signed in?</h3><p>The teen. In my prototype, they invite a parent.</p></div>
        <div class="handoff" aria-hidden="true">${linking}<span><span>Teen</span><span>Parent</span></span></div>
      </div>
      <a class="honor" href="https://time.com/collections/best-inventions-2025/7318479/k-id/"><strong>TIME</strong> Best Inventions 2025 ↗︎</a>
    </div>
    <div class="badge-front" aria-hidden="true">${sample.outerHTML}<span class="home-base">Normandy Park, WA</span></div>
   </div>
   <button class="turn-pass">Flip</button>
 </div>
 <div class="stub"><div class="receipt">
  <a href="https://k-id.com/" class="volume" title="Company total through December 2026">
   <strong>692M+</strong><span>age-adapted experiences<br>powered by k-ID&nbsp;↗︎</span>
  </a>
  <div class="credits">
   <a class="investor" href="https://a16z.com/announcement/investing-in-k-id/" aria-label="Backed by Andreessen Horowitz, a16z">
    <span>Backed by</span><img src="assets/a16z.svg" alt="Andreessen Horowitz">
   </a>
   <div class="clients"><span>Used by</span><div>${[
     ["discord", "Discord"],
     ["snap", "Snapchat"],
     ["character", "Character.AI"],
     ["twitch", "Twitch"],
     ["supercell", "Supercell"],
   ]
     .map(([file, name]) => `<img alt="${name}" title="${name}" src="assets/${file}.webp">`)
     .join("")}</div></div>
  </div>
 </div>
  <div class="lab-note" hidden>
   <h3>I started our product lab at k-ID.</h3>
   <p>We built Kai so one developer can adapt a web app by age and country.</p>
   <div><a href="https://k-id.com/kai">Explore Kai ↗︎</a><button class="to-lead">How I lead →</button></div>
  </div>
 </div>
 <div class="carry-links"><a href="files/Resume.pdf">Résumé ↗︎</a><a href="https://linkedin.com/in/mikemongeau">LinkedIn ↗︎</a><a href="mailto:mike@mikemongeau.com">Email Mike ↗︎</a></div>
 </div>`;
  const sleeve = current(".sleeve"),
    backFace = current(".badge-back"),
    turn = current(".turn-pass");
  function flip() {
    const front = sleeve.classList.toggle("photo-up");
    backFace.inert = front;
    current(".receipt").hidden = front;
    current(".lab-note").hidden = !front;
    current(".badge-front").setAttribute("aria-hidden", String(!front));
    turn.textContent = front ? "Flip back" : "Flip";
    cue("return");
  }
  current(".to-lead").onclick = () => switchTo("lead");
  turn.onclick = flip;
  current(".reversible").onclick = (e) => {
    if (!e.target.closest("button, a")) flip();
  };
  return {
    key(e) {
      if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
        flip();
        turn.focus({ preventScroll: true });
        return true;
      }
    },
  };
};

// The two files are a present-day telling of one year, not facsimiles of archived files.
renderers.news = (option) => {
  let selected = option === "next" ? 1 : 0;
  const stories2006 = [
    [
      "SOLD.TXT",
      "I sold NewsReactor.",
      "I built a publishing site, grew it to 15,000+ visits a month and negotiated the sale to Usenet.com. More than 5,000 people had joined the community.",
    ],
    [
      "NEXT.TXT",
      "I joined Microsoft.",
      "That same year, I started answering support calls. How many times should we answer the same question before we fix the product?",
    ],
  ];
  stage.innerHTML = `<div class="archive">
  <button class="floppy" aria-label="Slide the disk shutter to open the next file" data-lift>
   <img src="assets/disk.webp" alt="NewsReactor disk, 2006">
   <span class="groove"><span class="media-track"></span><span class="shutter"></span></span>
  </button>
  <div class="directory">
   <div class="drive"><i></i> NewsReactor &nbsp; / &nbsp; 2006</div>
   <div class="files" role="group" aria-label="NewsReactor files">
    ${stories2006.map(([label], i) => `<button data-file="${i}">${label}</button>`).join("")}
   </div>
   <div class="file-body" aria-live="polite"></div>
   <div class="commands"><button class="next-file"></button><button class="eject">⏏︎ Eject</button></div>
  </div>
 </div>`;
  const article = current(".file-body"),
    disk = current(".floppy"),
    foot = current(".next-file");
  const rows = [...stage.querySelectorAll("[data-file]")];
  function choose(i, initial = false) {
    selected = i;
    const [, header, text] = stories2006[i];
    rows.forEach((el, j) => el.setAttribute("aria-pressed", String(j === i)));
    article.innerHTML = `<h3>${header}</h3><p>${text}</p>`;
    foot.textContent = i ? "Pick up the Zune →" : "Read NEXT.TXT →";
    restart(disk, "engaged");
    restart(article, "load-file");
    if (!initial) cue("metal");
  }
  disk.onclick = () => choose(1 - selected);
  foot.onclick = () => (selected ? switchTo("support") : choose(1));
  rows.forEach((el, i) => (el.onclick = () => choose(i)));
  current(".eject").onclick = () => back(modal);
  choose(selected, true);
  return {
    key(e) {
      if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return false;
      choose(1 - selected);
      rows[selected].focus();
      return true;
    },
  };
};
renderers.ai = (option) => {
  const sheets = [
    {
      product: "Windows",
      years: "2017 / 19",
      category: "Customer research",
      title: "01 / Discovery",
      content: `<div class="scribbled">${strike("What did we learn?")}<br><b>What did we change?</b></div>
        <p>I built a program so Windows developers could hear directly from customers. <strong>700+ people at Microsoft</strong> took part, from new hires to corporate VPs.</p>
        <div class="survey"><span>After meeting customers</span>
          <div><b>90%</b> of respondents learned something new.</div>
          <div><b>81%</b> said they added work to their backlog.</div>
        </div>`,
      next: "Microsoft 365 →",
    },
    {
      product: "Microsoft 365",
      years: "2019 / 22",
      category: "Applied AI",
      title: "02 / Experiment",
      content: `<div class="scribbled">${strike("Did we close the ticket?")}<br><b>Did the customer use it?</b></div>
        <p>I built and led an applied AI team. We gave support agents suggestions and measured what customers used after the call.</p>
        <div class="bars">
          <div><span>Control</span><div><i></i></div><b>100</b></div>
          <div><span>With AI</span><div><i></i></div><b>115</b></div>
          <span>Adoption index · Control = 100</span>
        </div>
        <div class="finding"><b>+15%</b> adoption vs. control</div>`,
      next: "1.3M seats →",
    },
    {
      product: "Microsoft 365",
      years: "2019 / 22",
      category: "Applied AI",
      title: "03 / Growth",
      content: `<div class="scribbled">One more question.<br><b>Did it help us grow?</b></div>
        <div class="seats">1.3M</div>
        <div class="finding"><b>paid seats added</b></div>
        <div class="program-scope">across the Microsoft 365 program</div>
        <p>I designed the scorecards our reviewers used to flag bad advice. That showed my team which suggestions to fix.</p>`,
      next: "← Experiment",
    },
  ];
  // The desk cover is the Microsoft 365 experiment. The chronological
  // path from the disk, player and Index starts with the Windows program.
  let n = option === "experiment" ? 1 : 0;
  stage.innerHTML = `<div class="experiment" data-lift>
    <article class="folio">
      <div class="org"><div class="reporttitle"></div><span></span></div>
      <div class="test-heading"><span></span><span class="folio-title"></span></div>
      <div class="report-content" aria-live="polite" aria-atomic="true"></div>
      <div class="page-links">
        <button class="to-windows" hidden>← Windows</button>
        <button class="fold"></button>
        <button class="to-xbox" hidden>Xbox Family →</button>
      </div>
    </article>
    <button class="page-edge" aria-label="Turn page at the right edge or folded corner"></button>
    <button class="binder" aria-label="Turn page at the paper clip"><span class="paperclip"></span></button>
  </div>`;
  function show() {
    const page = sheets[n];
    current(".org .reporttitle").innerHTML = "<i></i>" + page.product;
    current(".org span").textContent = page.years;
    current(".test-heading span").textContent = page.category;
    current(".folio-title").textContent = page.title;
    current(".report-content").innerHTML =
      `<span class="sr">${page.product}. Page ${n + 1} of ${sheets.length}.</span>` + page.content;
    current(".to-windows").hidden = n !== 1;
    current(".fold").textContent = page.next;
    current(".to-xbox").hidden = n !== sheets.length - 1;
    restart(current(".folio"), "turn-sheet");
  }
  function turn(step = 1) {
    n = (n + step + sheets.length) % sheets.length;
    show();
    cue("leaf");
  }
  // The backing sheets use pseudo-elements. Their visible edges belong to the
  // stack even when they extend past the front sheet on short screens.
  current(".experiment").onclick = (event) => {
    if (event.target === event.currentTarget || event.target.closest(".page-edge, .binder")) turn();
    else if (event.target.closest(".to-windows")) turn(-1);
    else if (event.target.closest(".fold")) turn(n === sheets.length - 1 ? -1 : 1);
  };
  current(".to-xbox").onclick = () => switchTo("xbox");
  show();
  return {
    key(e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        turn(e.key === "ArrowLeft" ? -1 : 1);
        return true;
      }
    },
  };
};

// The charged face follows the molded X from xbox.webp, in a 120-unit circle.
const xboxFace = `<circle r="60" fill="currentColor"/>
  <path fill="#fff" d="M-38 -46.43C-30 -51 -16 -50 0 -41C16 -50 30 -51 38 -46.43
    A60 60 0 0 1 42 -42.85C35 -42 26 -35 17 -27C31 -10 49 19 46 38.52
    A60 60 0 0 1 41 43.8C43 31 13 -4 0 -13C-13 -4 -43 31 -41 43.8
    A60 60 0 0 1 -46 38.52C-49 19 -31 -10 -17 -27C-26 -35 -35 -42 -42 -42.85
    A60 60 0 0 1 -38 -46.43Z"/>`;

// Move the camera toward the crossing of the X. Redraw the vector at its
// actual screen size so the edges stay sharp even on a wide display.
function flyThroughGuide(guide, arrive) {
  const room = guide.closest(".read");
  const disc = guide.firstElementChild;
  const button = disc.getBoundingClientRect(),
    box = room.getBoundingClientRect();
  const x = button.x + button.width / 2,
    y = button.y + button.height / 2;
  const tilt = parseFloat(getComputedStyle(guide.parentElement).rotate) || 0;
  const size = parseFloat(getComputedStyle(disc).width);
  const flight = document.createElement("div");
  flight.className = "x-flight";
  flight.setAttribute("aria-hidden", "true");
  flight.innerHTML = `<svg><g>${xboxFace}</g></svg><span>m0nj0</span>`;
  modal.append(flight);
  const symbol = flight.querySelector("g"),
    cross = symbol.querySelector("path");
  const tag = flight.lastElementChild;
  const start = performance.now();
  room.style.transformOrigin = `${x - box.left}px ${y - box.top}px`;
  const ease = (n) => {
    n = Math.max(0, Math.min(1, n));
    return n * n * (3 - 2 * n);
  };
  let frame;
  function draw(now) {
    const t = Math.min(1, Math.max(0, (now - start) / 550));
    const w = innerWidth,
      h = innerHeight;
    const drift = ease(t / 0.76);
    const dx = (w / 2 - x) * drift,
      dy = (h / 2 - y) * drift;
    const scale = ((10 * Math.hypot(w, h)) / size) ** (t ** 1.5);
    const angle = tilt * (1 - drift);
    symbol.setAttribute(
      "transform",
      `translate(${x + dx} ${y + dy}) rotate(${angle}) scale(${(size * scale) / 120}) translate(0 ${26 * ease((t - 0.32) / 0.44)})`,
    );
    // Fly into the center of the cutout, keeping the surrounding shell in motion.
    room.style.transform = `translate(${dx}px, ${dy}px) scale(${Math.min(scale, 3.5)})`;
    room.style.opacity = 1 - ease((t - 0.27) / 0.34);
    const dark = ease((t - 0.34) / 0.29);
    cross.setAttribute("fill", `rgb(${255 - 240 * dark},${255 - 234 * dark},${255 - 237 * dark})`);
    tag.style.opacity = ease((t - 0.75) / 0.23);
    if (t < 1) frame = requestAnimationFrame(draw);
    else arrive();
  }
  draw(start);
  return () => {
    cancelAnimationFrame(frame);
    room.style.transform = room.style.transformOrigin = room.style.opacity = "";
    flight.remove();
  };
}

const xboxProfile = "https://play.xbox.com/user/m0nj0";
function bindXboxGuide(guide) {
  const threshold = 500;
  guide.innerHTML = `<span class="guide-light" aria-hidden="true"><svg viewBox="-60 -60 120 120">${xboxFace}</svg></span>`;
  let press, flight, fallback;
  function release() {
    if (!press) return;
    clearTimeout(press.timer);
    press = null;
    guide.classList.remove("powering");
  }
  function reset() {
    release();
    clearTimeout(fallback);
    flight?.();
    flight = null;
    guide.classList.remove("charged");
  }
  function launch() {
    if (document.hidden || !guide.isConnected || !modal.open || flight) return release();
    guide.classList.add("charged");
    release();
    function arrive() {
      // Same tab keeps the transition intact and avoids delayed popup blocking
      // on iOS. Restore the desk if navigation is blocked or the visitor returns.
      fallback = setTimeout(reset, 3500);
      const story = current("[data-code][aria-pressed=true]").dataset.code;
      // Keep the current chapter on a history traversal, including engines
      // that have evicted the document from their back/forward cache.
      try {
        history.replaceState(
          {
            ...history.state,
            deskReturn: { story, top: modal.querySelector(".read").scrollTop, row: originRow?.dataset.go },
          },
          "",
        );
      } catch {}
      window.location.assign(xboxProfile);
    }
    if (reduce.matches) arrive();
    else flight = flyThroughGuide(guide, arrive);
  }
  function start(id, time) {
    if (press || guide.classList.contains("charged")) return;
    guide.classList.add("powering");
    press = { id, time, timer: setTimeout(launch, threshold) };
  }
  function end(id, time) {
    if (press?.id !== id) return;
    if (time - press.time >= threshold) launch();
    else release();
  }
  function onButton(e) {
    const r = guide.getBoundingClientRect();
    return Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2) <= r.width / 2;
  }
  guide.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0 || press) return;
    guide.setPointerCapture(e.pointerId);
    start(e.pointerId, e.timeStamp);
  };
  guide.onpointermove = (e) => {
    if (press?.id === e.pointerId && !onButton(e)) release();
  };
  guide.onpointerup = (e) => {
    if (press?.id !== e.pointerId) return;
    if (onButton(e)) end(e.pointerId, e.timeStamp);
    else release();
  };
  guide.onpointercancel = guide.onlostpointercapture = release;
  guide.oncontextmenu = (e) => e.preventDefault();
  guide.onkeydown = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || !["Enter", " "].includes(e.key)) return;
    e.preventDefault();
    if (!e.repeat) start(e.key, e.timeStamp);
  };
  guide.onkeyup = (e) => {
    if (e.key !== " " && e.key !== "Enter") return;
    // Space can synthesize a second, zero-detail click on keyup on touch PCs.
    e.preventDefault();
    end(e.key, e.timeStamp);
  };
  // WebKit blurs a previously keyboard-focused button on pointerdown.
  // Pointer cancellation belongs to capture loss, not focus changes.
  guide.onblur = () => {
    if (typeof press?.id === "string") release();
  };
  // A screen reader can issue an activation without a physical down event.
  guide.onclick = (e) => {
    if (e.isTrusted && !e.detail && !press && !guide.classList.contains("charged")) launch();
  };
  const listeners = new AbortController(),
    options = { signal: listeners.signal };
  window.addEventListener("blur", release, options);
  window.addEventListener("pagehide", reset, options);
  document.addEventListener("visibilitychange", reset, options);
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (e.target !== guide) release();
    },
    { ...options, capture: true },
  );
  return () => {
    reset();
    listeners.abort();
  };
}

// A cached document already has its controller and scroll position.
window.addEventListener("pageshow", (event) => {
  const resume = history.state?.deskReturn;
  if (!resume) return;
  const { deskReturn, ...rest } = history.state;
  try {
    history.replaceState(rest, "");
  } catch {}
  if (event.persisted || modal.open || !["a", "x", "y"].includes(resume.story)) return;
  if (performance.getEntriesByType("navigation")[0]?.type === "reload") return;
  const row = Array.from(list.querySelectorAll("[data-go]")).find((r) => r.dataset.go === resume.row);
  if (row) {
    originRow = row;
    trigger = $("#index");
  }
  openItem("xbox", row || $("#desk .xbox"), resume.story);
  modal.querySelector(".read").scrollTop = resume.top;
  current('[data-xkey="guide"]').focus({ preventScroll: true });
});

renderers.xbox = (chapter) => {
  const views = [
    [
      "a",
      "App",
      "How do we win parents back?",
      "I led five PMs on Xbox Family. As ratings fell, I interviewed parents and analyzed thousands of reviews. We redesigned the app. It climbed back to 4.2+ stars.",
      "+21%",
      "monthly active users, year over year",
    ],
    [
      "x",
      "Setup",
      "Can we get through setup?",
      "I led a redesign of the steps parents take to create a child’s account. We made it faster to give consent. First-day sign-ins rose 62%.",
      "+266%",
      "child accounts created with verified parental consent",
    ],
    [
      "y",
      "Team",
      "How do you keep both screens in sync?",
      "A parent changes a setting on their phone. It has to work on their kid’s console. I led the PMs who kept the app, family services and identity in sync.",
      "3",
      "engineering teams across console, PC and mobile",
    ],
  ];
  let selected = 0;
  const keys = [
    ["a", "A, the app", 75.55, 37.25],
    ["b", "B, go back", 82.24, 28],
    ["x", "X, account setup", 68.83, 27.48],
    ["y", "Y, the team", 75.55, 18.1],
    ["guide", "Hold for half a second to open m0nj0’s Xbox profile", 50, 12.99],
    ["stick", "Left stick, previous story", 24.55, 27.18],
    ["stick2", "Right stick, next story", 63.05, 48.7],
    ["cross", "D-pad, previous or next story", 36.95, 50.97],
    ["left", "View, previous story", 42.72, 27.12],
    ["right", "Menu, next story", 57.23, 27.14],
    ["lb", "Left bumper, previous story", 25.25, 2.8],
    ["rb", "Right bumper, next story", 74.75, 2.8],
    ["share", "Show Xbox profile link", 50, 35.1],
  ];
  stage.innerHTML = `<div class="console">
   <div class="projection">
     <div class="game-brand"><b>Xbox Family</b><button class="to-mike">Next, k-ID →</button></div>
     <div class="xread" aria-live="polite"></div>
     <div class="map" role="group" aria-label="Xbox Family stories">${[...views, ["b", "Back"]].map(([k, label]) => `<button data-code="${k}"><i>${k.toUpperCase()}</i>${label}</button>`).join("")}</div>
   </div>
   <div class="controller" data-lift>
    <img src="assets/xbox.webp" draggable="false" alt=""><span class="keycaps" aria-hidden="true"></span>
    ${keys.map(([k, label, x, y]) => `<button aria-label="${label}" style="left:${x}%;top:${y}%" data-xkey="${k}"></button>`).join("")}
    <div class="gamer-tag" id="gamer-tag" hidden>
      <a href="${xboxProfile}" target="_blank" rel="noopener noreferrer" aria-label="m0nj0 on Xbox, new tab">m0nj0 ↗︎</a>
      <button class="copy-profile" aria-live="polite">Copy Xbox link</button>
    </div>
   </div>
 </div>`;
  current(".to-mike").onclick = () => switchTo("mike");
  const box = current(".xread"),
    shell = current(".controller");
  box.innerHTML = views
    .map(
      ([code, , heading, description, stat, message]) =>
        `<section data-screen="${code}"><h3>${heading}</h3><p>${description}</p><div class="xresult"><strong>${stat}</strong><span>${message}</span></div></section>`,
    )
    .join("");
  const share = current('[data-xkey="share"]'),
    tag = current(".gamer-tag"),
    copy = current(".copy-profile");
  share.setAttribute("aria-controls", tag.id);
  function showTag(open) {
    tag.hidden = !open;
    share.setAttribute("aria-expanded", String(open));
    share.setAttribute("aria-label", (open ? "Hide" : "Show") + " Xbox profile link");
    copy.textContent = "Copy Xbox link";
  }
  showTag(false);
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(xboxProfile);
      copy.textContent = "Copied";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(tag.querySelector("a"));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copy.textContent = "Use the link above";
    }
  };
  const act = (key, first = false) => {
    if (key === "share") return showTag(tag.hidden);
    if (!tag.hidden) showTag(false);
    if (key === "b") return back(modal);
    const move = { right: 1, left: -1, down: 1, up: -1, stick2: 1, stick: -1, cross: 1, lb: -1, rb: 1 }[key];
    selected = move
      ? (selected + move + 3) % 3
      : Math.max(
          0,
          views.findIndex(([v]) => v === key),
        );
    const [k] = views[selected];
    for (const pane of box.children) pane.setAttribute("aria-hidden", String(pane.dataset.screen !== k));
    for (const el of stage.querySelectorAll("[data-code]:not([data-code=b])"))
      el.setAttribute("aria-pressed", String(k === el.dataset.code));
    if (!first) {
      restart(box, "project");
      tapFlash(
        current(
          '[data-xkey="' + (["lb", "rb", "stick", "stick2"].includes(key) ? key : move ? "cross" : k) + '"]',
        ),
      );
      if (!reduce.matches)
        shell.animate(
          [
            { transform: `rotateX(${move ? 3 : -1}deg) rotateY(${move ? -3 : 3}deg) scale(.99)` },
            { transform: "none" },
          ],
          { duration: 158 },
        );
      cue("pad");
    }
  };
  act(chapter || "a", true);
  current(".map").onclick = (e) => {
    const el = e.target.closest("[data-code]");
    if (el) act(el.dataset.code);
  };
  const disconnectGuide = bindXboxGuide(current('[data-xkey="guide"]'));
  shell.onclick = (e) => {
    const key = e.target.closest("[data-xkey]")?.dataset.xkey;
    if (!key || key === "guide") return;
    if (key === "cross") {
      const rect = e.target.getBoundingClientRect(),
        x = (e.clientX - rect.left) / rect.width - 0.5,
        y = (e.clientY - rect.top) / rect.height - 0.5;
      return act(!e.detail ? "right" : (Math.abs(x) > Math.abs(y) ? x : y) < 0 ? "left" : "right");
    }
    act(key);
  };
  let frame,
    was = 0;
  function gamepad() {
    if (!navigator.getGamepads) return;
    try {
      const pad = [...navigator.getGamepads()].find((ctrl) => ctrl?.mapping === "standard");
      if (!pad) return;
      const button = pad.buttons.findIndex(
        (btn, i) => btn.pressed && [0, 1, 2, 3, 4, 5, 12, 13, 14, 15].includes(i),
      );
      const dir = pad.axes[0] > 0.65 ? 1 : pad.axes[0] < -0.65 ? -1 : 0;
      const key =
        ["a", "b", "x", "y", "lb", "rb"][button] ||
        { 12: "up", 13: "down", 14: "left", 15: "right" }[button] ||
        (dir === 1 ? "right" : dir === -1 ? "left" : "");
      const before = was;
      was = key;
      if (key && !before) {
        act(key);
        if (key === "b") return;
      }
      frame = requestAnimationFrame(gamepad);
    } catch {}
  }
  function connect() {
    cancelAnimationFrame(frame);
    gamepad();
  }
  window.addEventListener("gamepadconnected", connect);
  connect();
  return {
    key(e) {
      const k = {
        arrowleft: "left",
        arrowright: "right",
        arrowdown: "down",
        arrowup: "up",
        a: "a",
        x: "x",
        b: "b",
        y: "y",
      }[e.key.toLowerCase()];
      if (!k) return false;
      act(k);
      return true;
    },
    destroy() {
      disconnectGuide();
      window.removeEventListener("gamepadconnected", connect);
      cancelAnimationFrame(frame);
    },
  };
};
// The pencil carries three decisions. The notebook is for observations.
renderers.lead = () => {
  const principles = [
    [
      "Manage the backlog.",
      "Manage belief.",
      "I know it’s working when the team kills my favorite feature to keep a promise we made.",
    ],
    [
      "We’ll squeeze it in.",
      "Make the other call.",
      "The minute I say yes to a new priority, I owe somebody a call about the one it replaced.",
    ],
    [
      "Send the findings.",
      "Bring the builders.",
      "I started out taking support calls. Now I want the person who can fix the problem to hear it firsthand.",
    ],
  ];
  let n = 0;
  stage.innerHTML = `<div class="edit">
   <button data-lift class="red-pencil" aria-label="Pencil, next principle"><img src="assets/pen.webp" alt=""></button>
   <div class="edit-copy" aria-live="polite"></div>
   <div class="edit-tools"><button class="next-question">Next principle →</button><button class="use-pencil">Draw on desk →</button></div>
 </div>`;
  const el = current(".edit-copy"),
    pencil = current(".red-pencil");
  function revise(dir = 1, initial = false) {
    n = (n + dir + principles.length) % principles.length;
    const [old, headline, note] = principles[n];
    el.innerHTML = `<span class="edit-date">How I lead &nbsp; / &nbsp; 0${n + 1} of 03</span>
   <div class="edit-line">${strike(old)}</div>
   <h3>${headline}</h3><p>${note}</p>`;
    current(".next-question").textContent = n === principles.length - 1 ? "Read again ↺" : "Next principle →";
    if (!initial) cue("graphite");
    restart(el, "revised");
    restart(pencil, "scribble");
  }
  revise(0, true);
  pencil.onclick = current(".next-question").onclick = () => revise();
  current(".use-pencil").onclick = () => {
    const original = $("#desk .pen");
    if (originRow) {
      originRow = null;
      trigger = original;
    }
    back(modal, beginDoodle);
  };
  return {
    key(e) {
      if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
        revise(e.key === "ArrowRight" ? 1 : -1);
        return true;
      }
    },
  };
};
