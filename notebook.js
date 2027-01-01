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
const pickles = handArt(
  "M21 19H82L80 28L22 27ZM26 29Q13 38 18 77T30 91H74Q86 91 84 66L83 40 77 29M18 47L83 48M18 73L83 75M29 67Q33 46 39 59T45 67M56 53L69 69M57 68L70 55M102 52L164 47 149 37M165 48L150 59M176 15Q214 2 210 32L205 81Q202 93 173 87L174 23ZM187 31Q174 40 188 56T201 51M184 78H192",
);
const friends = handArt(
  "M12 27C11 6 46 8 44 27S9 48 12 27M3 73Q22 13 55 71M95 35C88 10 133 7 132 35S100 57 95 35M80 84Q111 29 148 84M177 22C177 3 205 6 206 24S177 45 177 22M169 62Q191 19 218 61M53 30L82 32M72 24L82 32 71 39M139 32L170 24M152 19L170 24L159 36M123 92L189 75M10 87L63 92",
);
// Let the reader separate the two halves of the desk's actual switch sound.
const mouseDrawing = svg(
  `<path d="M123 23C120 9 137 19 138 8Q139 2 126 3"/>
    <path d="M92 59Q91 22 121 22Q152 21 155 55Q159 90 124 92Q92 94 92 59Z"/>
    <path d="M93 51Q118 55 154 50M123 23L124 36M124 47L124 53M121 37Q125 32 127 37L127 44Q122 51 121 44Z"/>
    <path class="mouse-key" d="M96 48Q96 27 120 25L120 47Z"/>
    <g class="mouse-down">
      <path d="M68 15L69 45M58 34L69 47L79 33M6 72L26 71L30 64L34 83L40 52L45 86L50 61L55 73L59 69L66 72L79 71"/>
    </g>
    <g class="mouse-up">
      <path d="M181 47Q179 34 182 16M170 28L182 14L192 27M169 71L187 72L190 64L193 79L197 57L200 84L203 62L206 77L210 66L212 75L216 71L239 70"/>
    </g>`,
  "0 0 245 98",
);
function wireMouse() {
  const button = current(".click-sketch");
  if (!button) return;
  let held = null;
  function press(id) {
    if (held !== null) return;
    held = id;
    button.dataset.stroke = "down";
    tactile("press");
  }
  function release(id) {
    if (held !== id) return;
    held = null;
    button.dataset.stroke = "up";
    tactile("release");
  }
  function cancel() {
    if (held === null) return;
    held = null;
    delete button.dataset.stroke;
  }
  button.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    button.setPointerCapture(e.pointerId);
    press(e.pointerId);
  };
  button.onpointerup = (e) => release(e.pointerId);
  button.onlostpointercapture = button.onpointercancel = cancel;
  button.onblur = () => {
    if (typeof held === "string") cancel();
  };
  button.oncontextmenu = (e) => e.preventDefault();
  button.onkeydown = (e) => {
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    if (!e.repeat) press(e.key);
  };
  button.onkeyup = (e) => {
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    release(e.key);
  };
  button.onclick = (e) => {
    if (e.detail === 0) {
      button.dataset.stroke = "up";
      tactile();
    }
  };
}

const thoughts = [
  {
    old: "One click.",
    head: "Two sounds.",
    body: "Press the mouse below. Hold it for a beat. Now let go.",
    footer: "Get the second one right and a piece of glass has a spring in it.",
    art: mouseDrawing,
  },
  {
    old: "Screen time’s up.",
    head: "It’s overtime.",
    body: "A parent sees five more minutes. A kid sees three friends they’re about to let down.",
    footer: "I’d build “Finish this match.”",
    art: handArt(
      "M44 16L176 13L180 78L42 81ZM55 25L168 23L169 69L55 72ZM72 34L85 33L85 45L74 46L72 58L87 57M132 33L146 31L146 43L132 45L131 57L149 57M109 39L111 39M109 51L111 51M22 40L7 36M27 62L16 70M190 37L210 28M190 55L206 61",
    ),
  },
  {
    old: "Just thinking out loud.",
    head: "What if it were blue?",
    body: "Takes me five seconds to say that. Depending on my title, it can cost somebody an afternoon.",
    footer: "I try to go last.",
    art: handArt("M39 19L81 16L87 60L45 64ZM44 26L76 22M48 35L81 27M45 43L83 36L46 51L83 42L47 56L85 49M91 33L131 31M120 23L132 32L121 41M169 17C127 14 125 83 171 82C215 81 215 14 169 17M169 25L168 52L186 62M155 8L182 7M169 8L169 16"),
  },
  {
    old: "Write the PRD.",
    head: "Show me Tuesday.",
    body: "Show me the spreadsheet you keep open next to the product you pay us for.",
    footer: "What’s in column G?",
    art: handArt(
      "M9 14L176 11L179 82L10 86ZM10 33L175 30M10 51L176 48M9 69L177 66M33 14L34 84M56 14L58 85M80 13L81 85M103 12L105 84M127 12L129 83M151 11L153 82M167 17C157 12 154 30 168 26L168 22L164 22M159 6C139 6 148 39 172 34C194 30 187 1 159 5M214 53Q211 20 185 21L196 14M185 21L196 27",
    ),
  },
  {
    old: "Save me time.",
    head: "Leave me that hour.",
    body: "Find me a dozen songs I forgot I loved. I’ll spend the next hour getting the order right.",
    footer: "That’s the part I wanted to do.",
    art: handArt("M28 25L31 79Q0 68 13 87Q31 99 31 77M28 26L77 12L79 64Q58 57 57 73Q64 88 79 69M30 36L76 23M98 23L184 21M98 49L196 46M99 74L175 73M187 69Q218 71 206 48L191 32M189 44L190 30L205 33"),
  },
  {
    old: "Walk me through it.",
    head: "Hand me the phone.",
    body: "Let me tap the wrong thing before you explain how the prototype works.",
    footer: "You only get to see that once.",
    art: handArt("M64 90L60 9L124 5L127 89ZM68 19L116 16M68 76L118 74M87 83L96 82M79 30L105 29L106 48L78 49ZM141 89L100 61Q96 51 106 55L158 72L145 58Q144 49 154 53L190 72L202 91M93 55L90 66M88 53L77 58M106 47L116 43"),
  },
  {
    old: "Write the pitch.",
    head: "Text your brother.",
    body: "You just found an app he’s going to love. What do you type above the link?",
    footer: "There’s the first draft of your homepage.",
    art: handArt("M22 13Q20 6 36 8L149 6Q165 4 164 17L165 48Q166 58 150 58L74 59L45 76L51 60L32 61Q20 62 22 46ZM38 26L139 23M39 42L105 40M122 75Q129 53 151 68L161 78Q162 92 149 92L136 86M167 69L180 58Q198 56 198 70L177 88Q168 92 162 83M142 74L175 76"),
  },
  {
    old: "Prevent mistakes.",
    head: "Let me get weird.",
    body: "I’ll take a much bigger swing if I know I can get back to the version I love.",
    footer: "Undo is a creative tool.",
    art: handArt("M66 35C-4 19 21 99 59 83C110 64 26 38 47 76C64 98 123 5 86 17S86 95 135 69Q163 55 111 47T121 79M155 73C219 85 225 16 154 23L107 26M123 9L105 27L127 39"),
  },
  {
    old: "We fixed everything.",
    head: "I miss the rough cut.",
    body: "A rough prototype makes me grin. I’ve also got twelve things I’d change.",
    footer: "What if one of them is why I grinned?",
    art: handArt("M5 32L24 31L29 16L34 40L41 7L47 52L54 22L61 31L71 29L77 18L82 41L89 13L95 32L109 31L114 22L120 43L129 28L143 30L151 19L158 32L171 33L181 10L188 50L195 29L211 29M6 77Q30 58 56 77T107 77T159 77T211 77"),
  },
  {
    old: "Make it magical.",
    head: "Who gets the credit?",
    body: "A kid draws a fish. It swims across the page. Listen to what they yell down the hall.",
    footer: "“Dad! Come see what I made!”",
    art: fishDrawing(),
  },
];
function musings(n) {
  const t = thoughts[n];
  return `<div class="memo">
  <h3>Monjo’s Musings</h3>
  <div class="revision">${strike(t.old)}<strong>${t.head}</strong></div>
  <p>${t.body}</p>
  ${t.art === mouseDrawing
    ? `<button class="doodle click-sketch" aria-label="Press and release the mouse to try both click sounds">${t.art}</button>`
    : `<div class="doodle">${t.art}</div>`}
  <p class="aside">${t.footer}</p>
  <div class="turn-thought"><button class="prior" data-turn="prior" aria-label="Previous thought">←</button><span>${n + 1} / ${thoughts.length}</span><button class="another" data-turn="muse">${n === thoughts.length - 1 ? "Read again ↺" : "Next thought →"}</button></div>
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
 <button class="release-fish" data-turn="swim">Send to Zune →</button><span class="sr" role="status" id="fish-status"></span>
 </div>`;
  const content = {
    studio: `<p>I started a little studio in Normandy Park, WA. We have a machine that prints app ideas.</p>
   <button class="ticket" data-turn="tank"><span><b>BRIMFUL CO.</b><b>083 / 100</b></span>
   <span><strong>Ink Tank</strong>${fishDrawing()}</span><span>Draw a fish for the Zune →</span></button>`,
    bweep: `<div class="rev-note">${strike("Send a voice note.")}<br>Do we need pickles?</div>
    <div class="doodle">${pickles}</div>
    <p>I’m building a push-to-talk button for the person you’d call from the grocery store.</p>
    <button class="extra-link" data-turn="radio">Try it on the Zune →</button>`,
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
    btn.textContent = filled ? "Send to Zune →" : "See the tank →";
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
  function markPage() {
    book.dataset.page = page;
    for (const tab of book.querySelectorAll("[data-tab]"))
      tab.setAttribute("aria-pressed", String(tab.dataset.tab === page));
    $("#storytitle").textContent = tabTitles[tabNames.indexOf(page)] + " in Mike’s notebook";
  }
  function layout(animate = false, keep = false) {
    const side = scope.matches || page !== "musings" ? page : "studio";
    book.classList.toggle("ink-open", side === "tank");
    markPage();
    if (!scope.matches) left.innerHTML = musings(thought);
    else left.replaceChildren();
    right.innerHTML = bookPage(side, thought);
    if (animate) restart(right, "page-turn");
    current("#notebook-status").textContent =
      tabTitles[tabNames.indexOf(page)] + ", page " + (tabNames.indexOf(page) + 1);
    wireMouse();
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
      if (tab.dataset.tab === "musings" && page === "musings") {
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
    page = "musings";
    markPage();
    thought = (thought + step + thoughts.length) % thoughts.length;
    const m = scope.matches ? right : left;
    m.innerHTML = musings(thought);
    wireMouse();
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
