// The prototype of Brimful idea 083 keeps marks in this tab only.
const ink = { paths: [], fish: [] };
const defaultFish =
  "M9 46Q58 -13 142 43L183 17L169 49L186 77L142 54Q57 116 9 46M52 36Q59 28 63 38T53 42ZM17 54Q38 59 38 45M85 24L109 3L118 34M82 54L119 58L90 69Z";
function sketchPath(d, w = 2.7) {
  return `<path stroke-width="${w}" d="${d}"/>`;
}
function handArt(d, view = "0 0 220 100") {
  return svg(sketchPath(d), view);
}
const fishDrawing = () => handArt(defaultFish, "0 0 199 92");
window.hasFish = () => ink.fish.length || ink.paths.length;
document.addEventListener("desk-reset", () => {
  ink.paths = [];
  ink.fish = [];
  ink.latest = "";
});
function tankArt() {
  const planes = [{ d: defaultFish, box: "0 0 201 97" }, ...ink.fish];
  if (drawing.children.length) {
    const b = drawing.getBBox();
    if (b.width > 0 || b.height > 0)
      planes.push({
        d: [...drawing.children].map((x) => x.getAttribute("d")).join(" "),
        box: `${b.x - 7} ${b.y - 7} ${b.width + 14} ${b.height + 14}`,
        width: Math.max(4, Math.max(b.height, b.width) / 57),
      });
  }
  // Keep the latest sketch in the foreground, even after working on both surfaces.
  if (ink.latest === "book" && drawing.children.length && ink.fish.length)
    planes.splice(1, 0, planes.pop());
  const fish = planes
    .slice(-4)
    .map(
      (f, i, a) =>
        `<div class="minnow" style="--y:${[20, 54, 36, 66][i]}%;--x:${[12, 49, 55, 8][i]}%;--size:${i === a.length - 1 ? 43 : 31}%;--pause:${i * 0.24}s;--fish:${["#e9f6d1", "#fdc46e", "#ffacc5", "#a4edf1"][i]}">${handArtForFish(f)}</div>`,
    )
    .join("");
  return `<button aria-label="Release another ripple. ${Math.min(4, planes.length)} drawing${planes.length === 1 ? "" : "s"} in the tank." class="aquarium splash">${fish}<span class="bubbles"></span></button>`;
}
function handArtForFish(f) {
  return svg(sketchPath(f.d, f.width || 4), f.box);
}
function swim(el) {
  if (!el) return;
  if (reduce.matches) el.classList.toggle("still-turn");
  else restart(el, "splash");
  cue();
}
const crossing = svg('<path d="M3 15Q128 7 229 9L63 14 222 5M37 5L148 11"/>', "0 0 233 19");
const strike = (copy) => `<span class="struck">${copy}${crossing}</span>`;
const aircraft = handArt(
  "M17 65L98 41 84 5L99 6 137 30Q188 8 200 18T151 53L135 90 122 93 124 61 47 76 26 87 17 86 28 73 9 64M170 26L178 32M71 80L27 99M182 55L161 69",
);
const pickles = handArt(
  "M21 19H82L80 28L22 27ZM26 29Q13 38 18 77T30 91H74Q86 91 84 66L83 40 77 29M18 47L83 48M18 73L83 75M29 67Q33 46 39 59T45 67M56 53L69 69M57 68L70 55M102 52L164 47 149 37M165 48L150 59M176 15Q214 2 210 32L205 81Q202 93 173 87L174 23ZM187 31Q174 40 188 56T201 51M184 78H192",
);
const friends = handArt(
  "M12 27C11 6 46 8 44 27S9 48 12 27M3 73Q22 13 55 71M95 35C88 10 133 7 132 35S100 57 95 35M80 84Q111 29 148 84M177 22C177 3 205 6 206 24S177 45 177 22M169 62Q191 19 218 61M53 30L82 32M72 24L82 32 71 39M139 32L170 24M152 19L170 24L159 36M123 92L189 75M10 87L63 92",
);
const thoughts = [
  {
    old: "Works on five devices.",
    head: "Play anywhere.",
    body: "I’m on a plane. I’ve got my handheld. No Wi-Fi. Can I pick up where I left off?",
    footer: "There’s your acceptance test.",
    art: aircraft,
  },
  {
    old: "I love this idea.",
    head: "What would kill it?",
    body: "When I catch myself explaining why the customer misunderstood my idea, I know I’m cooked.",
    footer: "Somebody else gets the next interview.",
    art: handArt(
      "M24 40C4 15 41 -2 54 24C69 -2 108 16 83 42L54 71ZM16 80L99 6M110 27L179 23M115 48L167 45M118 65L148 66M175 60L188 75L212 36",
    ),
  },
  {
    old: "Everybody nodded.",
    head: "Who believes in it?",
    body: "A kid needs permission for voice chat. Who’s arguing to keep the game on?",
    footer: "If it has to be me, I’ve got work to do.",
    art: handArt(
      "M28 16L146 14L143 58L94 59L74 80L76 59L27 61ZM45 31L123 29M48 42L90 42M172 26C161 7 198 7 194 29C191 43 175 41 172 26M161 75C164 29 203 34 204 75M48 12L40 1M15 26L4 21",
    ),
  },
  {
    old: "Screen time’s up.",
    head: "It’s overtime.",
    body: "Try telling a kid to quit with thirty seconds left in a tied game.",
    footer: "I’d give parents a “finish this match” button.",
    art: handArt(
      "M44 16L176 13L180 78L42 81ZM55 25L168 23L169 69L55 72ZM72 34L85 33L85 45L74 46L72 58L87 57M132 33L146 31L146 43L132 45L131 57L149 57M109 39L111 39M109 51L111 51M22 40L7 36M27 62L16 70M190 37L210 28M190 55L206 61",
    ),
  },
  {
    old: "AI suggestion accepted.",
    head: "How much survived?",
    body: "If a support agent hits Accept and rewrites the whole answer, do we count that as a win?",
    footer: "Show me the edit.",
    art: handArt(
      "M14 17L87 13L89 84L16 87ZM27 33L74 30M28 48L68 45M30 61L51 61M96 47L121 47M112 37L124 48L114 55M132 15L204 12L205 82L135 86ZM141 31L192 28M142 47L191 46M143 64L181 61M140 24L185 36M142 38L193 52M141 57L178 68",
    ),
  },
  {
    old: "Push-to-talk for Watch.",
    head: "Do we need pickles?",
    body: "That’s the whole demo for bweep. I’m in the aisle. Your phone’s in the other room.",
    footer: "I need a yes or no before I get to checkout.",
    art: pickles,
  },
  {
    old: "Add a setting.",
    head: "Who gets the switch?",
    body: "A parent turns something off. What does the kid see when they try to use it?",
    footer: "I’d sketch that screen first.",
    art: handArt(
      "M21 24L69 22C98 22 97 60 70 61L21 63C-2 61 -1 26 21 24M22 32C38 31 38 53 22 54C9 53 10 34 22 32M99 44L138 43M128 32L140 43L127 53M151 8L203 6L206 89L152 91ZM158 18L196 16L198 74L159 77ZM175 82L181 82M170 35C170 23 191 27 183 39L176 46L176 52M176 59L177 60",
    ),
  },
  {
    old: "Write the PRD.",
    head: "Show me Tuesday.",
    body: "I want to see the spreadsheet, the sticky note and the thing you copy and paste 40 times.",
    footer: "Then I’ll open a doc.",
    art: handArt(
      "M20 8L142 9L140 82L19 86ZM21 27L141 26M20 45L140 42M24 65L141 63M49 11L51 85M87 11L88 82M135 39L202 29L211 76L191 91L144 96ZM192 90L189 74L210 75M151 53L189 46M156 65L181 61",
    ),
  },
  {
    old: "It only takes a day.",
    head: "Which day?",
    body: "Point to the work we’re moving. Now call the person who’s waiting for it.",
    footer: "Still want to squeeze this in?",
    art: handArt(
      "M39 14L179 10L181 84L38 88ZM38 30L182 28M62 5L62 21M154 2L155 18M66 29L67 85M94 31L95 83M123 30L124 85M152 31L153 83M40 49L181 47M42 68L180 64M99 51L118 65M117 51L98 65M91 42C80 81 144 77 126 44C119 32 101 32 91 42",
    ),
  },
  {
    old: "I sweat the details.",
    head: "Move the Zune.",
    body: "I could write a paragraph about craft. Or you could drag the Zune an inch.",
    footer: "Watch the cord.",
    art: handArt(
      "M102 6L155 8L154 90L102 89ZM109 16L149 17L147 55L108 54ZM124 63C144 59 144 83 127 83C113 83 112 65 124 63M119 8C110 -13 44 42 40 17C38 5 82 9 69 37C57 66 16 63 25 86M167 61L207 61L195 50M207 61L193 74",
    ),
  },
];
function musings(n) {
  const t = thoughts[n];
  return `<div class="memo">
  <h3>Monjo’s Musings</h3>
  <div class="revision">${strike(t.old)}<strong>${t.head}</strong></div>
  <p>${t.body}</p>
  <div class="doodle">${t.art}</div>
  <p class="aside">${t.footer}</p>
  <div class="turn-thought"><button class="prior" data-turn="prior" aria-label="Previous thought">←</button><span>${n + 1} / ${thoughts.length}</span><button class="another" data-turn="muse">Next thought →</button></div>
 </div>`;
}
const tabTitles = ["Musings", "Brimful", "bweep", "Squadly", "Ink Tank"];
const tabNames = ["musings", "studio", "bweep", "squadly", "tank"];
const bookPage = (id, n) => {
  if (id === "musings") return musings(n);
  if (id === "tank")
    return `<div class="tank-note">
 <div class="noteline"><span>Brimful Co.</span><span>Nº 083</span></div><h3>Ink Tank</h3>
 <p>Draw a fish. Any fish.<br>Let’s see how it swims.</p>
 <div class="pad-paper">
  <svg class="pond" viewBox="0 0 320 156" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ink.paths.map((d) => sketchPath(d)).join("")}</svg>
  <span class="inkguide">Draw here</span>
 </div>
 <div class="line-tools"><button data-turn="doodle">Use a sketch</button><button data-turn="erase">Undo</button></div>
 <button class="release-fish" data-turn="swim">Send to Zune ↗︎</button><span class="sr" role="status" id="fish-status"></span>
 </div>`;
  const content = {
    studio: `<p>I started a little studio in Normandy Park, WA. We have a machine that prints app ideas.</p>
   <button class="ticket" data-turn="tank"><span><b>BRIMFUL CO.</b><b>083 / 100</b></span>
   <span><strong>Ink Tank</strong>${fishDrawing()}</span><span>Draw a fish for the Zune ↗︎</span></button>`,
    bweep: `<div class="rev-note">${strike("Send a voice note.")}<br>Do we need pickles?</div>
    <div class="doodle">${pickles}</div>
    <p>I’m building a push-to-talk button for the person you’d call from the grocery store.</p>
    <button class="extra-link" data-turn="radio">Try it on the Zune ↗︎</button>`,
    squadly: `<div class="rev-note">${strike("Find new friends.")}<br>Keep the team together.</div>
    <div class="doodle">${friends}</div>
    <p>Practice ends. The conversation doesn’t have to. I’m building a group chat for kids who already know each other.</p>`,
  };
  const mark = { studio: "wordmark.png", bweep: "brand.svg", squadly: "squadly-lockup.webp" }[id];
  return `<div class="project-note"><div class="noteline"><span>Normandy Park</span><span>0${1 + tabNames.indexOf(id)} / 05</span></div><h3 class="label-${id}"><img src="assets/${mark}" alt="${stories[id].title}"></h3>
 ${content[id]}
 <div class="project-links">${linkRow(id)}</div></div>`;
};
function sketchSetup() {
  const area = current(".pond"),
    paper = current(".pad-paper"),
    undo = current('[data-turn="erase"]'),
    btn = current('[data-turn="swim"]');
  if (!area) return;
  let path = null,
    id;
  const position = (e) => {
    const rect = area.getBoundingClientRect();
    return (
      limit(((e.clientX - rect.left) * 320) / rect.width, 1, 319).toFixed(1) +
      " " +
      limit(((e.clientY - rect.top) * 156) / rect.height, 1, 155).toFixed(1)
    );
  };
  function update() {
    const filled = Boolean(ink.paths.length);
    undo.disabled = !filled;
    paper.classList.toggle("has-ink", filled);
    btn.textContent = filled ? "Send to Zune ↗︎" : "See the tank ↗︎";
    current("#fish-status").textContent = ink.paths.length + " strokes";
  }
  function add(d) {
    const line = document.createElementNS(inkNS, "path");
    line.setAttribute("d", d);
    line.setAttribute("stroke-width", "2.7");
    area.append(line);
    return line;
  }
  area.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    id = e.pointerId;
    area.setPointerCapture(id);
    path = add("M" + position(e) + "l0.01 0");
    paper.classList.add("has-ink");
  };
  area.onpointermove = (e) => {
    if (!path || id !== e.pointerId) return;
    path.setAttribute("d", path.getAttribute("d") + "L" + position(e));
  };
  area.onpointerup =
    area.onlostpointercapture =
    area.onpointercancel =
      (e) => {
        if (!path || id !== e.pointerId) return;
        ink.paths.push(path.getAttribute("d"));
        path = null;
        update();
        setMoved();
      };
  area.oncontextmenu = (e) => e.preventDefault();
  current('[data-turn="doodle"]').onclick = () => {
    const d = defaultFish.replace(
      /(-?\d+) (-?\d+)/g,
      (_, x, y) => Number(x) + 61 + " " + (Number(y) + 29),
    );
    add(d);
    ink.paths.push(d);
    update();
    setMoved();
    cue();
  };
  undo.onclick = () => {
    if (ink.paths.length) {
      ink.paths.pop();
      area.lastElementChild.remove();
      update();
      cue();
    }
  };
  btn.onclick = () => {
    if (ink.paths.length) {
      const b = area.getBBox();
      ink.latest = "book";
      ink.fish.push({
        d: ink.paths.join(" "),
        box: `${b.x - 6} ${b.y - 6} ${b.width + 12} ${b.height + 12}`,
        width: Math.max(3.8, b.width / 47),
      });
      ink.fish = ink.fish.slice(-3);
      ink.paths = [];
      setMoved();
    }
    switchTo("support", "tank");
  };
  update();
}
function notebook(initial) {
  let page = initial,
    thought = 0;
  const copy = $("#desk .book").cloneNode(true);
  copy.querySelectorAll(".sr,.tag,.etch").forEach((el) => el.remove());
  copy.querySelectorAll("button").forEach((el) => {
    el.removeAttribute("data-id");
    el.tabIndex = -1;
  });
  stage.innerHTML = `<div class="notebook" data-lift>
  <div class="spread">
    <div class="leaf left-leaf"></div>
    <div class="leaf right-leaf"></div>
    <div class="binding" aria-hidden="true"></div>
    <div class="opening" aria-hidden="true" inert>${copy.innerHTML}</div>
  </div>
  <div class="tabs" role="group" aria-label="Notebook pages">${tabNames.map((v, i) => `<button data-tab="${v}">${tabTitles[i]}</button>`).join("")}</div>
  <span role="status" class="sr" id="notebook-status"></span>
 </div>`;
  const book = current(".notebook"),
    left = current(".left-leaf"),
    right = current(".right-leaf"),
    scope = matchMedia("(max-width:760px),(max-aspect-ratio: 4/5)");
  function layout(animate = false, keep = false) {
    const side = scope.matches || page !== "musings" ? page : "studio";
    book.classList.toggle("ink-open", side === "tank");
    book.dataset.page = page;
    if (!scope.matches) left.innerHTML = musings(thought);
    else left.replaceChildren();
    right.innerHTML = bookPage(side, thought);
    for (const tab of book.querySelectorAll("[data-tab]"))
      tab.setAttribute("aria-pressed", String(tab.dataset.tab === page));
    if (animate) restart(right, "page-turn");
    current("#notebook-status").textContent =
      tabTitles[tabNames.indexOf(page)] + ", page " + (tabNames.indexOf(page) + 1);
    $("#storytitle").textContent = tabTitles[tabNames.indexOf(page)] + " in Mike’s notebook";
    sketchSetup();
    if (keep) current('[data-tab="' + page + '"]').focus({ preventScroll: true });
  }
  function turn(name, keep = false) {
    if (!tabNames.includes(name)) return;
    page = name;
    layout(true, keep);
    cue("leaf");
    modal.querySelector(".read").scrollTop = 0;
  }
  function method(e) {
    const tab = e.target.closest("[data-tab]"),
      op = e.target.closest("[data-turn]")?.dataset.turn;
    if (tab) {
      if (tab.dataset.tab === "musings" && !scope.matches) {
        nextThought(false);
        return;
      }
      turn(tab.dataset.tab, e.detail === 0);
      return;
    }
    if (op === "muse" || op === "prior") nextThought(true, op === "prior" ? -1 : 1);
    if (op === "tank") turn("tank", e.detail === 0);
    if (op === "radio") switchTo("support", "radio");
  }
  function nextThought(focus, step = 1) {
    thought = (thought + step + thoughts.length) % thoughts.length;
    const m = scope.matches ? right : left;
    m.innerHTML = musings(thought);
    restart(m, "page-turn");
    current("#notebook-status").textContent =
      "Thought " + (thought + 1) + " of " + thoughts.length + ". " + thoughts[thought].head;
    if (focus) m.querySelector(step < 0 ? ".prior" : ".another").focus({ preventScroll: true });
    cue("leaf");
  }
  const shift = (n) =>
    turn(tabNames[(tabNames.indexOf(page) + n + tabNames.length) % tabNames.length], true);
  const rotate = () => layout();
  scope.addEventListener("change", rotate);
  book.onclick = method;
  let swipe = null;
  book.onpointerdown = (e) => {
    if (e.isPrimary && !e.target.closest("button,a,.pond") && e.pointerType === "touch")
      swipe = [e.clientX, e.clientY];
  };
  book.onpointerup = (e) => {
    if (!swipe) return;
    const [x, y] = swipe;
    swipe = null;
    if (Math.abs(e.clientX - x) > 57 && Math.abs(e.clientY - y) < 46) shift(e.clientX < x ? 1 : -1);
  };
  book.onpointercancel = () => (swipe = null);
  layout();
  return {
    key(e) {
      if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return false;
      if (e.target.closest(".turn-thought")) nextThought(true, e.key === "ArrowRight" ? 1 : -1);
      else shift(e.key === "ArrowRight" ? 1 : -1);
      return true;
    },
    destroy() {
      scope.removeEventListener("change", rotate);
    },
  };
}
for (const id of ["studio", "bweep", "squadly"]) renderers[id] = (option) => notebook(option || id);
