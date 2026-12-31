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
  <a href="https://k-id.com/" class="volume">
   <strong>685M+</strong><span>age-adapted experiences<br>powered by k-ID&nbsp;↗︎</span>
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
   <div><a href="https://k-id.com/kai">Explore Kai ↗︎</a></div>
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
renderers.ai = () => {
  const chart = `<div class="bars">
   <div><span>Control</span><div><i></i></div><b>100</b></div>
   <div><span>With AI</span><div><i></i></div><b>115</b></div>
   <span>Adoption index · Control = 100</span>
 </div>`;
  const sheets = [
    `<div class="scribbled">${strike("Did we close the ticket?")}<br><b>Did the customer use it?</b></div>
    <p>At Microsoft&nbsp;365, I built an applied AI team. We gave support agents suggestions and measured what customers used after the call.</p>
    ${chart}
    <div class="finding"><b>+15%</b> adoption vs. control</div>`,
    `<div class="scribbled">One more question.<br><b>Did it help us grow?</b></div>
    <div class="seats">1.3M</div>
    <div class="finding"><b>paid seats added</b></div>
    <div class="program-scope">across the Microsoft 365 program</div>
    <p>I designed the scorecards our reviewers used to flag bad advice. That showed my team which suggestions to fix.</p>`,
  ];
  let n = 0;
  stage.innerHTML = `<div class="experiment" data-lift>
  <article class="folio">
    <div class="org"><div class="reporttitle"><i></i> Microsoft 365</div><span>2019 / 22</span></div>
    <div class="test-heading"><span>Applied AI</span><span class="folio-title"></span></div>
    <div class="report-content" aria-live="polite"></div>
    <div class="page-links"><button class="fold">Turn page <span>↗︎</span></button>
    <button class="to-xbox" hidden>Xbox Family →</button></div>
  </article>
  <button class="binder" aria-label="Turn page at the paper clip"><span class="paperclip"></span></button>
 </div>`;
  const data = current(".report-content"),
    button = current(".fold");
  function show() {
    current(".folio-title").textContent = n ? "02 / Growth" : "01 / Experiment";
    data.innerHTML = sheets[n];
    button.innerHTML = n ? "← Experiment" : "See the growth result <span>↗︎</span>";
    current(".to-xbox").hidden = !n;
    restart(current(".folio"), "turn-sheet");
  }
  function turn() {
    n = 1 - n;
    show();
    cue("leaf");
  }
  button.onclick = turn;
  current(".binder").onclick = turn;
  current(".to-xbox").onclick = () => switchTo("xbox");
  show();
  return {
    key(e) {
      if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
        turn();
        return true;
      }
    },
  };
};

// The screen and the controller operate the same three views. Actual gamepads
// are only sampled while this object is up, and never required.
renderers.xbox = () => {
  const views = [
    [
      "a",
      "App",
      "What gets fixed first?",
      "I led five PMs on Xbox Family. We used parent interviews and thousands of reviews to decide what to rebuild. The app climbed back to 4.2+ stars.",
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
      "A parent changes a setting on their phone. It has to work on their kid’s console. I led the PMs coordinating the app, family services and identity.",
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
    ["guide", "Xbox, first story", 50, 12.99],
    ["stick", "Left stick, previous story", 24.55, 27.18],
    ["stick2", "Right stick, next story", 63.05, 48.7],
    ["cross", "D-pad, previous or next story", 36.95, 50.97],
    ["left", "View, previous story", 42.72, 27.12],
    ["right", "Menu, next story", 57.23, 27.14],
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
  const act = (key, first = false) => {
    if (key === "b") return back(modal);
    const move = { right: 1, left: -1, down: 1, up: -1, stick2: 1, stick: -1, cross: 1 }[key];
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
      tapFlash(current('[data-xkey="' + (move ? "cross" : k) + '"]'));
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
  act("a", true);
  current(".map").onclick = (e) => {
    const el = e.target.closest("[data-code]");
    if (el) act(el.dataset.code);
  };
  shell.onclick = (e) => {
    const key = e.target.closest("[data-xkey]")?.dataset.xkey;
    if (!key) return;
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
        (btn, i) => btn.pressed && [0, 1, 2, 3, 12, 13, 14, 15].includes(i),
      );
      const dir = pad.axes[0] > 0.65 ? 1 : pad.axes[0] < -0.65 ? -1 : 0;
      const key =
        ["a", "b", "x", "y"][button] ||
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
      window.removeEventListener("gamepadconnected", connect);
      cancelAnimationFrame(frame);
    },
  };
};
// A pencil edits the question in place. Drag the real pencil directly on the mat to draw.
renderers.lead = () => {
  const prompts = [
    [
      "Before the spec",
      "How do we build it?",
      "What would make us drop it?",
      "I want to hear what could kill my favorite idea while it’s still cheap to change my mind.",
    ],
    [
      "With the team",
      "What’s in the backlog?",
      "Who believes in this?",
      "If I’m the only one who can explain why this matters, I’ve got a team waiting for instructions.",
    ],
    [
      "Out of the building",
      "What did we learn?",
      "What will we change?",
      "I put people building Windows face to face with customers. 81% of participants changed their backlogs.",
    ],
  ];
  let n = 0;
  stage.innerHTML = `<div class="edit">
   <button data-lift class="red-pencil" aria-label="Pencil, revise the question"><img src="assets/pen.webp" alt=""></button>
   <div class="edit-copy" aria-live="polite"></div>
   <div class="edit-tools"><button class="next-question">Next question →</button><button class="use-pencil">Draw on desk ↗︎</button></div>
 </div>`;
  const el = current(".edit-copy"),
    pencil = current(".red-pencil");
  function revise(dir = 1, initial = false) {
    n = (n + dir + prompts.length) % prompts.length;
    const [where, old, headline, note] = prompts[n];
    el.innerHTML = `<span class="edit-date">${where} &nbsp; / &nbsp; 0${n + 1}</span>
   <div class="edit-line">${strike(old)}</div>
   <h3>${headline}</h3><p>${note}</p>`;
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
