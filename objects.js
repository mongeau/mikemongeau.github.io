// Each piece opens at reading size and stays on the desk's native dialog stack.
const handset = (x, art) =>
  `<g transform="translate(${x} 4)"><path d="M6 0H42Q48 0 48 6V73Q48 79 42 79H6Q0 79 0 73V6Q0 0 6 0ZM6 8H42V66H6ZM20 73H27"/>${art}</g>`;
const letter = '<path fill="#d1f865" d="M0 0H31V21H0Z"/><path d="M1 1L15 12L30 1"/>';
const linking = svg(
  handset(8, '<path d="M16 26V30M32 26V30M13 40Q24 53 35 40"/>') +
    '<path d="M71 47Q129 14 195 46M182 32L196 46L177 49" stroke-dasharray="4 5"/>' +
    handset(211, '<g transform="translate(8 26)">' + letter + "</g>") +
    `<g class="invitation">${letter}</g>`,
  "0 0 267 87",
);

renderers.mike = () => {
  const sample = $("#desk .idcard").cloneNode(true);
  sample.querySelector(".pass").innerHTML = "<i></i><span>Product builder</span>";
  stage.innerHTML = `<div class="credentials">
 <div class="sleeve" data-lift>
   <div class="clasp" aria-hidden="true"><span></span><img src="assets/badge.webp" alt=""></div>
   <div class="reversible">
    <div class="badge-back">
      <div class="stamp"><div><img src="assets/kid.svg" alt="">k-ID</div><span>Head of Product <span class="extended">&nbsp; / &nbsp; 2025 to now</span></span></div>
      <p class="scope">I lead a team of seven across product, design and research.</p>
      <div class="invite">
       <div><h3>Who’s already<br>in the app?</h3><p>The teen. I designed the invite teens use to link a parent’s account on Character.AI.</p></div>
       <button class="replay" aria-label="Teen ↻ Parent. Replay the invitation from the teen.">${linking}<span><span>Teen</span><i>↻</i><span>Parent</span></span></button>
      </div>
    </div>
    <div class="badge-front" aria-hidden="true">${sample.outerHTML}<span class="home-base">Normandy Park, WA</span></div>
   </div>
   <button class="turn-pass">Flip</button>
 </div>
 <div class="stub"><div class="receipt">
  <a href="https://k-id.com/" class="volume">
   <strong>679M+</strong><span>age-adapted experiences<br>powered by k-ID&nbsp;↗︎</span>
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
   <h3>Inside my product lab</h3>
   <p>I started the lab to take k-ID beyond games. I built the prototype for our first AI partner, Character.AI.</p>
   <div><a href="https://k-id.com/news-posts/character-ai-parental-insights-faq">See the flow ↗︎</a><a href="https://gamesbeat.com/how-k-id-is-bringing-compliance-into-the-ai-development-stack-gamesbeat-summit-recap/">My GamesBeat demo ↗︎</a></div>
  </div>
 </div>
 <div class="carry-links"><a href="files/Resume.pdf">Résumé ↗︎</a><a href="https://linkedin.com/in/mikemongeau">LinkedIn ↗︎</a><a href="mailto:mike@mikemongeau.com">Email Mike ↗︎</a></div>
 </div>`;
  const sleeve = current(".sleeve"),
    replay = current(".replay"),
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
    if (!front) restart(replay, "sending");
  }
  turn.onclick = flip;
  current(".reversible").onclick = (e) => {
    if (!e.target.closest("button")) flip();
  };
  replay.onclick = () => {
    restart(replay, "sending");
    cue("press");
  };
  replay.classList.add("sending", "first");
  replay.addEventListener("animationend", () => replay.classList.remove("first"));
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
      "I took a job in support.",
      "The same year I sold the site, I joined Microsoft. I went from answering the phone to debugging other people’s code, then to helping decide how we’d change the product.",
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
    <p>At Microsoft 365 I built an applied AI team. We tested whether customers used more of the product when support agents could draw on AI recommendations.</p>
    ${chart}
    <div class="finding"><b>+15%</b> adoption vs. control</div>`,
    `<div class="scribbled">One more question.<br><b>Did it help us grow?</b></div>
    <div class="seats">1.3M</div>
    <div class="finding"><b>paid seats added</b></div>
    <p>Which recommendations deserved a second look? I designed the scorecards our reviewers used to flag weak suggestions so we could improve them.</p>`,
  ];
  let n = 0;
  stage.innerHTML = `<div class="experiment" data-lift>
  <article class="folio">
    <div class="org"><div class="reporttitle"><i></i> Microsoft 365</div><span>2019 / 22</span></div>
    <div class="test-heading"><span>Applied AI</span><span class="folio-title"></span></div>
    <div class="report-content" aria-live="polite"></div>
    <button class="fold">Turn page <span>↗︎</span></button>
  </article>
  <button class="binder" aria-label="Turn page at the paper clip"><span class="paperclip"></span></button>
 </div>`;
  const data = current(".report-content"),
    button = current(".fold");
  function show() {
    current(".folio-title").textContent = n ? "02 / Growth" : "01 / Experiment";
    data.innerHTML = sheets[n];
    button.innerHTML = (n ? "Back to the experiment" : "See the growth result") + " <span>↗︎</span>";
    restart(current(".folio"), "turn-sheet");
  }
  function turn() {
    n = 1 - n;
    show();
    cue("leaf");
  }
  button.onclick = turn;
  current(".binder").onclick = turn;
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
renderers.xbox = (option) => {
  const views = [
    [
      "a",
      "App",
      "Where did we lose parents?",
      "I led Xbox Family. I interviewed parents and used machine learning to sort through thousands of app reviews. We rebuilt the core flows and brought the app back to 4.2+ stars.",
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
      "A parent changes a setting on their phone.",
      "It has to work on the console. I led five product managers across the Xbox Family app, Family Services and Identity. Each team shipped on a different schedule.",
      "3",
      "engineering teams across console, PC and mobile",
    ],
  ];
  let selected = 0;
  const keys = [
    ["a", "A, the app", 78.8, 44.9],
    ["b", "B, go back", 87.1, 32],
    ["x", "X, account setup", 70.4, 31.8],
    ["y", "Y, the team", 78.8, 19.1],
    ["guide", "Xbox, first story", 50.1, 18.8],
    ["stick", "Left stick, previous story", 21.2, 32.1],
    ["stick2", "Right stick, next story", 64.4, 54.4],
    ["cross", "D-pad, previous or next story", 35.5, 54.9],
    ["left", "View, previous story", 41.4, 34.7],
    ["right", "Menu, next story", 58.65, 34.7],
  ];
  stage.innerHTML = `<div class="console">
   <div class="projection">
     <div class="game-brand"><b>Xbox Family</b><span>2022 / 2025</span></div>
     <div class="xread" aria-live="polite"></div>
     <div class="map" role="group" aria-label="Xbox Family stories">${[...views, ["b", "Back"]].map(([k, label]) => `<button data-code="${k}"><i>${k.toUpperCase()}</i>${label}</button>`).join("")}</div>
   </div>
   <div class="controller" data-lift>
    <img src="assets/xbox.webp" draggable="false" alt="">
    ${keys.map(([k, label, x, y]) => `<button aria-label="${label}" style="left:${x}%;top:${y}%" data-xkey="${k}"></button>`).join("")}
   </div>
 </div>`;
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
  act(option === "app" ? "a" : "y", true);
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
