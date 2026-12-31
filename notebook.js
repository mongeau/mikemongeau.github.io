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
  const fish = planes
    .slice(-4)
    .map(
      (f, i, a) =>
        `<div class="minnow" style="--y:${[20, 54, 36, 66][i]}%;--x:${[12, 49, 55, 8][i]}%;--size:${i === a.length - 1 ? 43 : 31}%;--pause:${i * 0.24}s;--fish:${["#e9f6d1", "#fdc46e", "#ffacc5", "#a4edf1"][i]}">${handArtForFish(f)}</div>`,
    )
    .join("");
  return `<button aria-label="Swim again. ${planes.length} drawing${planes.length === 1 ? "" : "s"} in the tank." class="aquarium splash">${fish}<span class="bubbles"></span></button>`;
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
    footer: "That’s where I’d start the product review.",
    art: aircraft,
  },
  {
    old: "How fast can we ship it?",
    head: "What would kill it?",
    body: "If nothing could change my mind about my favorite idea, what exactly am I hoping to learn?",
    footer: "Ask before writing the spec.",
    art: handArt(
      "M29 87Q115 60 61 38T66 70Q142 96 178 24L159 22M178 23L179 41M40 21L27 47M19 28L48 42M184 71L197 89 214 55",
    ),
  },
  {
    old: "It’s in the backlog.",
    head: "Who believes in it?",
    body: "I can rearrange a backlog all afternoon. Can anyone on the team tell you why this should come next?",
    footer: "And what did we say no to?",
    art: handArt(
      "M35 21L118 14 121 34 36 39ZM34 50L180 43 182 59 37 68ZM36 77L116 72 117 90 34 95ZM199 81C222 62 209 14 152 25L165 11M151 24L169 35",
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
  <button class="another" data-turn="muse">Next thought &nbsp; ${n + 1} / 3 &nbsp;↗︎</button>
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
      ink.fish.push({
        d: ink.paths.join(" "),
        box: `${b.x - 6} ${b.y - 6} ${b.width + 12} ${b.height + 12}`,
        width: Math.max(3.8, b.width / 47),
      });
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
    if (op === "muse") nextThought(true);
    if (op === "tank") turn("tank", e.detail === 0);
    if (op === "radio") switchTo("support", "radio");
  }
  function nextThought(focus) {
    thought = (thought + 1) % thoughts.length;
    const m = scope.matches ? right : left;
    m.innerHTML = musings(thought);
    restart(m, "page-turn");
    if (focus) m.querySelector(".another").focus({ preventScroll: true });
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
      shift(e.key === "ArrowRight" ? 1 : -1);
      return true;
    },
    destroy() {
      scope.removeEventListener("change", rotate);
    },
  };
}
for (const id of ["studio", "bweep", "squadly"]) renderers[id] = (option) => notebook(option || id);
