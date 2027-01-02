const $ = (s) => document.querySelector(s);
const desk = $("#desk"),
  room = $("#room");
// Track two points on the actual jack, including CSS lift, rotation, and translation.
// Only the plug end moves freely. The slack loop opens as the player travels.
const deckPlayer = $(".thing.zune"),
  plug = deckPlayer.querySelector("i");
const lead = $(".wire svg"),
  cord = $("#cord");
const tip = document.createElement("span"),
  collar = document.createElement("span");
for (const [point, top] of [
  [tip, "-29%"],
  [collar, "0%"],
]) {
  point.style.cssText = "position:absolute;left:50%;width:0;height:0;top:" + top;
  plug.append(point);
}
let lastCord = "",
  wireFrame = 0;
function drawCord() {
  const bounds = lead.parentElement.getBoundingClientRect();
  if (!bounds.width) return;
  const k = bounds.width / 1500;
  const a = tip.getBoundingClientRect(),
    b = collar.getBoundingClientRect();
  const x = (a.left - bounds.left) / k,
    y = (a.top - bounds.top) / k;
  const nx = a.left - b.left,
    ny = a.top - b.top,
    length = Math.hypot(nx, ny);
  const key = [x, y, k, nx, ny].join(",");
  if (key === lastCord || length < 0.1) return;
  const style = getComputedStyle(deckPlayer),
    angle = (parseFloat(style.getPropertyValue("--r")) * Math.PI) / 180;
  const w = parseFloat(style.width) / k,
    h = parseFloat(style.height) / k;
  const originX =
    15 * parseFloat(style.getPropertyValue("--x")) -
    0.205 * w * Math.cos(angle) +
    0.645 * h * Math.sin(angle);
  const originY =
    ((bounds.height / k) * parseFloat(style.getPropertyValue("--y"))) / 100 -
    0.205 * w * Math.sin(angle) -
    0.645 * h * Math.cos(angle);
  if (!Number.isFinite(originX + originY)) return;
  lastCord = key;
  const dx = x - originX,
    dy = y - originY;
  // Interpolate the slack shape into seven spans of one taut cubic. Matching
  // tangents at every joint keeps the cord round when dragged across the mat.
  const pull = Math.min(1, Math.hypot(dx, dy) / 660);
  const blend = pull * pull * (3 - 2 * pull);
  const bend = (u, v, f) => [originX + dx * f + u, originY + dy * f + v];
  const tipArm = [x + (nx / length) * 47, y + (ny / length) * 47];
  const pin = [-180, -880];
  const slack = [
    [bend(-66, -22, 0.9), bend(-111, -46, 0.81)],
    [bend(-178, -131, 0.68), bend(-96, -141, 0.63)],
    [bend(87, -124, 0.51), bend(89, -197, 0.44)],
    [bend(-44, -287, 0.32), bend(-122, -241, 0.28)],
    [bend(-182, -97, 0.19), bend(-48, -114, 0.14)],
    [
      [originX + 124, originY - 250],
      [originX + 10, originY - 342],
    ],
    [[originX - 217, originY - 392], pin],
  ];
  const P = [x, y],
    Q = [x + (nx / length) * 345, y + (ny / length) * 345],
    R = [-80, Math.max(-180, y * 0.25)];
  const shape = [
    "M",
    x,
    y,
    "C",
    ...tipArm.map((value, j) => value + blend * ((Q[j] - P[j]) / 7 + P[j] - value)),
  ];
  slack.forEach(([endArm, end], i) => {
    const t = (i + 1) / 7,
      u = 1 - t;
    const point = P.map(
      (p, j) => p * u * u * u + 3 * Q[j] * t * u * u + 3 * R[j] * t * t * u + pin[j] * t * t * t,
    );
    const handle = P.map(
      (p, j) => point[j] - ((Q[j] - p) * u * u + 2 * (R[j] - Q[j]) * t * u + (pin[j] - R[j]) * t * t) / 7,
    );
    if (i) shape.push("S");
    shape.push(
      ...endArm.map((v, j) => v + (handle[j] - v) * blend),
      ...end.map((v, j) => v + (point[j] - v) * blend),
    );
  });
  cord.setAttribute("d", shape.join(" "));
  lead.style.transformOrigin = "0 0";
  lead.style.transform = "scale(" + k + ")";
  lead.style.strokeLinecap = "round";
}

// A single clock owns the plug and lead. Native transform transitions can
// otherwise advance the device independently of the SVG on the compositor.
deckPlayer.style.transitionProperty = "filter";
deckPlayer.style.translate = "none";
const stillCord = matchMedia("(prefers-reduced-motion: reduce)");
let pose = [0, 0, 1],
  goalPose = pose,
  fromPose = pose,
  startedAt = 0;
function wire() {
  if (!deckPlayer.isConnected || !deckPlayer.offsetHeight) return;
  const style = getComputedStyle(deckPlayer);
  const dragging = deckPlayer.classList.contains("drag");
  const down = deckPlayer.classList.contains("pressed");
  const scale = Number(style.getPropertyValue("--lift")) || 1;
  const x = parseFloat(deckPlayer.style.getPropertyValue("--dx")) || 0;
  const y = parseFloat(deckPlayer.style.getPropertyValue("--dy")) || 0;
  const lift = dragging ? -0.45 * parseFloat(style.fontSize) : down ? 3.36 : scale > 1 ? -5.92 : 0;
  const target = [x, y + lift, scale];
  const now = performance.now();
  if (target.some((value, i) => value !== goalPose[i])) {
    fromPose = pose;
    startedAt = now;
    goalPose = target;
  }
  const t = dragging || stillCord.matches ? 1 : Math.min(1, (now - startedAt) / (down ? 72 : 232));
  pose = target.map((value, i) => value + (fromPose[i] - value) * (1 - t) ** 3);
  deckPlayer.style.transform = `translate(-50%, -50%) translate(${pose[0]}px, ${pose[1]}px) rotate(calc(var(--r) * 1deg)) scale(${pose[2]})`;
  drawCord();
  if (t < 1 && !wireFrame)
    wireFrame = requestAnimationFrame(() => {
      wireFrame = 0;
      wire();
    });
}
for (const event of ["focus", "blur"]) deckPlayer.addEventListener(event, wire);
stillCord.addEventListener("change", wire);
new MutationObserver(wire).observe(deckPlayer, { attributes: true, attributeFilter: ["class"] });

const observer = new ResizeObserver(wire);
observer.observe(desk);
observer.observe(deckPlayer);
window.addEventListener("load", wire);
wire();
const all = (s) => [...document.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const modal = $("#detail"),
  list = $("#list"),
  sound = $("#sound"),
  notes = $("#notes"),
  restore = $("#restore");
const audioEngine = window.AudioContext || window.webkitAudioContext;
let audio,
  enabled = true,
  hold = null,
  trigger = null,
  originRow = null,
  skipClick = false;
function ready() {
  if (!enabled || !audioEngine) return;
  try {
    audio ||= new audioEngine();
    if (audio.state !== "running") return audio.resume().catch(() => {});
  } catch {
    sound.hidden = true;
  }
}
// Press and release adapted from cuelume 0.2.2. Share the desk's audio context.
/*
MIT License

Copyright (c) 2026 Daniel Belyi

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
let clickBus, clickEpoch = 0, lastDown = -1;
function renderClick(ctx, half, when) {
  if (!clickBus) {
    clickBus = ctx.createGain();
    clickBus.gain.value = 4;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -8;
    limiter.knee.value = 6;
    limiter.ratio.value = 12;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.08;
    clickBus.connect(limiter).connect(ctx.destination);
  }
  const up = half === "release";
  const master = ctx.createGain();
  master.gain.value = 0.4 * 0.5 * Math.min(1, 0.92 + Math.random() * 0.16);
  master.connect(clickBus);
  function envelope(input, start, peak, decay) {
    const level = ctx.createGain();
    level.gain.setValueAtTime(0.0001, start);
    level.gain.exponentialRampToValueAtTime(peak, start + 0.001);
    level.gain.exponentialRampToValueAtTime(0.0001, start + 0.001 + decay);
    input.connect(level).connect(master);
  }
  const decay = up ? 0.016 : 0.020;
  const duration = 0.001 + decay + 0.05;
  const source = ctx.createBufferSource();
  source.buffer = ctx.createBuffer(1, Math.floor(duration * ctx.sampleRate), ctx.sampleRate);
  const data = source.buffer.getChannelData(0);
  for (let i = 0; i < data.length; ++i) data[i] = 2 * Math.random() - 1;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = up ? 4600 : 1700;
  filter.Q.value = up ? 1.8 : 1.4;
  source.connect(filter);
  envelope(filter, when, up ? 0.12 : 0.13, decay);
  source.start(when);
  source.stop(when + duration);
  if (up) {
    const spring = ctx.createOscillator();
    const start = when + 0.006;
    spring.frequency.setValueAtTime(3200, start);
    envelope(spring, start, 0.02, 0.05);
    spring.start(start);
    spring.stop(start + 0.101);
  }
}

function tactile(half = "pair") {
  const resumed = ready();
  if (!enabled || !audio) return;
  const epoch = clickEpoch;
  const requested = performance.now();
  const play = () => {
    if (!enabled || epoch !== clickEpoch || audio.state !== "running" || performance.now() - requested > 350) return;
    const now = audio.currentTime;
    // Cold devices can deliver down and up on the same audio frame.
    if (half !== "release") {
      lastDown = now;
      renderClick(audio, "press", now);
    }
    if (half !== "press") {
      const up = half === "pair" ? now + 0.058 : Math.max(now, lastDown + 0.032);
      renderClick(audio, "release", up);
    }
  };
  if (audio.state === "running") play();
  else resumed?.then(play).catch(() => {});
}

// Mouse travel sets the rhythm. A committed tap, keyboard or assistive
// activation gets both halves together, so scrolling never triggers a click.
let switchPointer = null, clickedControl = false;
// The notebook captures a cover press on its parent. Push-to-talk and
// clipboard actions already cue themselves. Muting must stay silent.
const soundSwitch = "#sound, .quiet, [data-key=loud], .player[data-view=settings] .center";
function switchTarget(e) {
  const el = e.target.closest?.("button, a[href], [role=button], .thing.book");
  if (!el || el.matches(soundSwitch)) return null;
  if (el.matches(":disabled, [aria-disabled=true], .kin-copy, .pp, .play-record, .disc, .click-sketch")) return null;
  if (el.matches(".talk, .player[data-view=radio] .center")) return null;
  return el;
}
document.addEventListener("pointerdown", (e) => {
  if (!e.isPrimary || e.button !== 0) return;
  switchPointer = null;
  if (e.pointerType !== "mouse" || !switchTarget(e) || !enabled) return;
  switchPointer = e.pointerId;
  tactile("press");
}, true);
document.addEventListener("pointerup", (e) => {
  if (e.pointerId !== switchPointer) return;
  tactile("release");
  // The next click consumes the pointer. A fresh press resets it even
  // when dragging or releasing elsewhere prevented that click.
}, true);
document.addEventListener("pointercancel", () => { switchPointer = null; }, true);
window.addEventListener("blur", () => { switchPointer = null; });
document.addEventListener("click", (e) => {
  const target = switchTarget(e);
  clickedControl = Boolean(target || e.target.closest?.(soundSwitch));
  const dragged = e.detail && skipClick && desk.contains(e.target);
  if (target && !dragged && (switchPointer === null || !e.detail)) tactile();
  switchPointer = null;
}, true);
window.addEventListener("click", () => { clickedControl = false; });

// Paper, the disk mechanism and pencil strokes still have their own textures.
const materials = { leaf: 0.205, metal: 0.212, graphite: 0.13 };
function cue(kind = "press") {
  if (!materials[kind]) {
    if (!clickedControl) tactile();
    return;
  }
  ready();
  if (!audio || !enabled) return;
  const len = materials[kind],
    rate = audio.sampleRate;
  const buf = audio.createBuffer(1, Math.floor(len * rate), rate);
  const data = buf.getChannelData(0);
  let smooth = 0,
    slow = 0;
  for (let i = 0; i < data.length; i++) {
    const t = i / rate,
      h = t / len;
    const noise = Math.random() - 0.5;
    smooth += 0.31 * (noise - smooth);
    slow += 0.064 * (smooth - slow);
    const thin = noise - smooth,
      thick = smooth - slow;
    const hit = (1 - h) ** 3;
    switch (kind) {
      case "leaf": {
        const curve = Math.sin(Math.PI * h) ** 2;
        data[i] = curve * (0.16 * thick + 0.056 * thin) * (0.76 + 0.24 * Math.cos(45 * h * h));
        break;
      }
      case "metal": {
        const stop = Math.max(0, t - 0.145);
        const spring = stop > 0 ? Math.exp(-stop * 106) : 0;
        data[i] =
          0.048 * thin * Math.sin(Math.PI * h) ** 2 +
          0.175 * thick * hit +
          0.076 * hit * Math.sin(6419 * t) +
          spring * (0.15 * Math.sin(2553 * stop) + 0.23 * smooth);
        break;
      }
      case "graphite":
        data[i] = 0.125 * thin * Math.sin(Math.PI * h) ** 2 * (0.67 + 0.33 * Math.sin(23 * h * h));
        break;
    }
  }
  const node = audio.createBufferSource();
  node.buffer = buf;
  node.connect(audio.destination);
  node.start();
}
if (!audioEngine) sound.hidden = true;
function mark(value) {
  document.body.classList.toggle("marked", value);
  notes.setAttribute("aria-pressed", String(value));
  document.dispatchEvent(new Event("desk-light"));
  all("#desk [data-id]").forEach((el) => {
    const s = stories[el.dataset.id],
      tag = el.querySelector(".tag");
    tag.textContent = value ? s.note : s.index;
    if (value && s.subtitle) {
      const label = document.createElement("small");
      label.textContent = s.subtitle + " ";
      tag.prepend(label);
    }
    tag.setAttribute("aria-hidden", String(!value));
  });
  if (value) document.dispatchEvent(new Event("desk-count"));
}
function setMoved() {
  document.body.classList.add("moved");
  restore.hidden = false;
}
function reset(clearInk = true) {
  all("#desk .thing").forEach((el) => {
    el.style.removeProperty("--dx");
    el.style.removeProperty("--dy");
    el.style.removeProperty("z-index");
  });
  document.body.classList.remove("moved");
  restore.hidden = true;
  clearSketches(clearInk);
  if (clearInk) document.dispatchEvent(new Event("desk-reset"));
  else if (drawing.children.length || window.hasFish?.()) setMoved();
  syncUndo();
  wire();
}
let lastWidth = innerWidth;
window.addEventListener("resize", () => {
  if (innerWidth !== lastWidth) {
    lastWidth = innerWidth;
    reset(false);
  }
});

restore.onclick = () => {
  reset();
  cue("return");
};
notes.onclick = () => {
  mark(!document.body.classList.contains("marked"));
  cue();
};
const stage = $("#object");
let device = {},
  activeId = "",
  leaving = false;
const renderers = {};
const current = (s) => stage.querySelector(s);
const svg = (paths, box = "0 0 220 100") =>
  `<svg aria-hidden="true" viewBox="${box}" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
const linkRow = (id) =>
  (stories[id].links || []).map(([name, url]) => `<a href="${url}">${name} ↗︎</a>`).join("");
const restart = (el, name) => {
  if (!el || reduce.matches) return;
  el.classList.remove(name);
  void el.offsetWidth;
  el.classList.add(name);
};
const tapFlash = (el) => {
  if (!el || reduce.matches) return;
  el.animate(
    [
      { scale: ".93", filter: "brightness(.81)" },
      { scale: "1", filter: "none" },
    ],
    { duration: 170 },
  );
};
function setSound(value) {
  enabled = value;
  clickEpoch++;
  if (clickBus) clickBus.gain.value = enabled ? 4 : 0;
  for (const el of [sound, $(".quiet")]) el.setAttribute("aria-pressed", String(enabled));
  if (enabled) tactile();
  device.sound?.(enabled);
}
for (const el of [sound, $(".quiet")]) el.onclick = () => setSound(!enabled);
const dropHover = () => all(".hover,.pressed").forEach((n) => n.classList.remove("hover", "pressed"));
function motion(item, returning = false) {
  const target = current("[data-lift]") || stage.firstElementChild;
  if (reduce.matches || !item || !target) return;
  const a = item.getBoundingClientRect(),
    b = target.getBoundingClientRect();
  if (!a.width || !b.width) return;
  const x = a.left + a.width / 2 - b.left - b.width / 2,
    y = a.top + a.height / 2 - b.top - b.height / 2;
  const frames = [
    {
      translate: `${x}px ${y}px`,
      scale: String(Math.min(1.2, a.width / b.width)),
      rotate: `${getComputedStyle(item).getPropertyValue("--r") || 0}deg`,
    },
    { translate: "0 0", scale: "1", rotate: "0deg" },
  ];
  return target.animate(returning ? frames.reverse() : frames, {
    duration: returning ? 178 : 405,
    easing: returning ? "cubic-bezier(.57,.04,.8,.52)" : "cubic-bezier(.18,.8,.24,1)",
    fill: "backwards",
  });
}
function present(id, option) {
  if (leaving) return;
  device.destroy?.();
  device = {};
  activeId = id;
  modal.dataset.id = id;
  const kin = id === "support" && (option === "kin" || option === "kin-from-sleeve");
  modal.classList.toggle("kin-up", kin);
  $("#storytitle").textContent = kin ? "KIN ONE. Supportability PM. A note from Mike Mongeau." : stories[id].title;
  stage.replaceChildren();
  device = renderers[id](option) || {};
  if (id === "mike") document.dispatchEvent(new Event("desk-count"));
  modal.querySelector(".read").scrollTop = 0;
}
function switchTo(id, option) {
  present(id, option);
  modal.querySelector(".close").focus({ preventScroll: true });
  cue();
}
function openItem(id, source, option) {
  if (leaving || modal.open) return;
  const item = $("#desk [data-id=" + id + "]").closest(".thing");
  if (!list.open) trigger = source;
  if (list.open) {
    originRow = source;
    list.close();
  }
  const close = modal.querySelector(".close");
  close.setAttribute("aria-label", originRow ? "Return to index" : "Return to desk");
  close.querySelector("span").textContent = originRow ? "Index" : "Desk";
  dropHover();
  present(id, option);
  modal.showModal();
  modal.querySelector(".read").scrollTop = 0;
  motion(option === "kin" && source.matches("[data-sketch]") ? source : item);
  cue();
}
function back(d, after) {
  if (!d.open || leaving) return;
  const finish = () => {
    d.close();
    if (d === modal && originRow) {
      list.showModal();
      originRow.focus({ preventScroll: true });
      originRow = null;
    } else {
      const origin = trigger?.isConnected ? trigger : $("#desk [data-id=" + activeId + "]");
      origin?.focus({ preventScroll: true });
    }
    stage.replaceChildren();
    modal.classList.remove("leaving");
    leaving = false;
    after?.();
  };
  cue("return");
  if (d === list) return finish();
  device.destroy?.();
  device = {};
  // Return to the visitor’s arrangement without letting the release tap hit the desk.
  const item = $("#desk [data-id=" + activeId + "]").closest(".thing");
  const phone = modal.classList.contains("kin-up") && desk.querySelector('[data-sketch="support"]');
  const flight = motion(phone || item, true);
  if (!flight) return finish();
  leaving = true;
  modal.classList.add("leaving");
  flight.finished.then(finish, finish);
}
for (const d of [modal, list]) {
  d.querySelector(".close").onclick = () => back(d);
  d.addEventListener("cancel", (e) => {
    e.preventDefault();
    back(d);
  });
  let outside = false;
  const onMat = (el) => !el.closest("#object > *, .sheet, .rail, button, a");
  d.addEventListener("pointerdown", (e) => {
    outside = onMat(e.target);
  });
  d.addEventListener("click", (e) => {
    if (outside && onMat(e.target)) back(d);
    outside = false;
  });
}
$("#index").onclick = (e) => {
  trigger = e.currentTarget;
  list.showModal();
  if (list.classList.contains("reading")) document.dispatchEvent(new Event("desk-count"));
  $(".sheet .read").scrollTop = 0;
  cue("lift");
};
$("#plain-index").onclick = (e) => {
  const expanded = list.classList.toggle("reading");
  if (expanded) document.dispatchEvent(new Event("desk-count"));
  e.currentTarget.setAttribute("aria-pressed", String(expanded));
  e.currentTarget.textContent = expanded ? "Hide stories" : "Read all stories";
  cue();
};
for (const [id, s] of Object.entries(stories)) {
  const target = $("#desk [data-id=" + id + "]");
  const tag = document.createElement("span");
  tag.className = "tag";
  tag.setAttribute("aria-hidden", "true");
  tag.textContent = s.index;
  target.append(tag);
  const alternate = target.getAttribute("aria-label");
  target.removeAttribute("aria-label");
  if (id !== "mike" && id !== "ai") {
    const text = document.createElement("span");
    text.className = "sr";
    text.textContent = alternate + ". ";
    target.prepend(text);
  }
  target.setAttribute("aria-haspopup", "dialog");
  const row = document.createElement("button");
  row.innerHTML = s.index + "<span>" + s.when + "</span>";
  row.dataset.go = id;
  row.onclick = () => openItem(id, row);
  const body = document.createElement("div");
  body.className = "item-text";
  body.innerHTML =
    s.body
      .split("\n")
      .map((p) => "<p>" + p + "</p>")
      .join("") + `<div class="links">${linkRow(id)}</div>`;
  $(["studio", "bweep", "squadly"].includes(id) ? "#offlist" : "#joblist").append(row, body);
}
const kinRow = document.createElement("button");
kinRow.dataset.go = "kin";
kinRow.innerHTML = "KIN ONE<span>Write to Mike</span>";
kinRow.onclick = () => openItem("support", kinRow, "kin");
$("#joblist [data-go=support]").nextElementSibling.after(kinRow);
const tankRow = document.createElement("button");
tankRow.dataset.go = "tank";
tankRow.innerHTML = "Ink Tank<span>Try a sketch</span>";
tankRow.onclick = () => openItem("studio", tankRow, "tank");
$("#offlist").append(tankRow);
for (const [id, title, label, deviceId] of [
  ["musings", "Monjo’s Musings", "10 notebook pages", "studio"],
  ["mix", "Monjō", "My music", "support"],
]) {
  const row = document.createElement("button");
  row.dataset.go = id;
  row.innerHTML = title + "<span>" + label + "</span>";
  row.onclick = () => openItem(deviceId, row, id);
  $("#offlist").append(row);
}
const px = (el, key) => parseFloat(el.style.getPropertyValue(key)) || 0;
desk.addEventListener("pointerover", (e) => {
  if (hold || e.pointerType !== "mouse") return;
  const item = e.target.closest(".thing");
  if (!item) return;
  dropHover();
  item.classList.add("hover");
  e.target.closest(".sticker")?.classList.add("hover");
});
desk.addEventListener("pointerout", (e) => {
  if (!hold && e.target.closest(".thing") !== e.relatedTarget?.closest?.(".thing")) dropHover();
});
function cancel() {
  stroke = null;
  if (!hold) return;
  hold.item.classList.remove("drag", "pressed");
  hold = null;
  wire();
}
function limit(n, a, b) {
  return Math.max(a, Math.min(b, n));
}
desk.addEventListener("pointerdown", (e) => {
  const item = e.target.closest(".thing");
  if (e.target.closest("[data-sketch]")) skipClick = false;
  if (!item || !e.isPrimary || e.button !== 0) return;
  ready();
  dropHover();
  skipClick = false;
  const rect = item.getBoundingClientRect();
  hold = {
    item,
    rect,
    x: e.clientX,
    y: e.clientY,
    dx: px(item, "--dx"),
    dy: px(item, "--dy"),
    id: e.pointerId,
  };
  e.target.closest("[data-id]")?.setPointerCapture(e.pointerId);
  if (!e.target.closest("[data-id]")) item.setPointerCapture(e.pointerId);
  item.classList.add("pressed");
});
desk.addEventListener("pointermove", (e) => {
  if (!hold || e.pointerId !== hold.id) return;
  const { item, x, y, rect, dx, dy } = hold;
  if (
    e.pointerType === "touch" &&
    !hold.drag &&
    getComputedStyle(item).touchAction.includes("pan-y") &&
    Math.abs(e.clientY - y) > Math.abs(e.clientX - x)
  )
    return;
  if (!hold.drag && Math.hypot(e.clientX - x, e.clientY - y) < 9) return;
  if (!hold.drag) {
    hold.drag = true;
    reveal(item);
    // Preserve a small bounded stacking order even after repeated re-arrangement.
    all("#desk .thing")
      .filter((other) => other !== item)
      .sort(
        (a, b) => (parseInt(getComputedStyle(a).zIndex) || 0) - (parseInt(getComputedStyle(b).zIndex) || 0),
      )
      .forEach((el, i) => (el.style.zIndex = i + 1));
    item.style.zIndex = 7;
    item.classList.add("drag");
    item.classList.remove("pressed");
    if (e.pointerType !== "mouse") tactile("press");
    setMoved();
  }
  const bounds = room.getBoundingClientRect();
  const margin = Math.max(0, Math.min(rect.width - 55, rect.width - bounds.width * 0.25));
  const sx = limit(
    e.clientX - x,
    bounds.left - rect.left - margin + 3,
    bounds.right - rect.right + margin - 3,
  );
  // The arrow points up. Let the badge slide past the top of the mat far
  // enough to uncover the whole drawing, keeping the bottom in reach.
  const overhang = item.dataset.id === "mike" ? Math.max(0, Math.min(rect.height * .45, rect.height - 80)) : 0;
  const sy = limit(e.clientY - y, bounds.top - rect.top + 6 - overhang, bounds.bottom - rect.bottom - 8);
  item.style.setProperty("--dx", dx + sx + "px");
  item.style.setProperty("--dy", dy + sy + "px");
  if (item.classList.contains("zune")) wire();
  if (item.classList.contains("pen")) draw(item);
});
desk.addEventListener("pointerup", (e) => {
  if (!hold || e.pointerId !== hold.id) return;
  skipClick = Boolean(hold.drag);
  // On a phone, a comfortable horizontal pull is enough to expose the whole diagram.
  if (hold.drag && hold.item.dataset.id === "mike" && innerWidth <= 600) {
    const item = hold.item,
      dx = px(item, "--dx");
    if (Math.abs(dx) > innerWidth * 0.22) {
      const side = Math.sign(dx);
      item.style.setProperty("--dx", side * innerWidth * 0.675 + "px");
    }
  }
  cancel();
  if (skipClick && e.pointerType !== "mouse") tactile("release");
});
desk.addEventListener("pointercancel", cancel);
desk.addEventListener("lostpointercapture", cancel);
desk.addEventListener("touchend", ready, { passive: true });
desk.addEventListener("click", (e) => {
  // Open on click, after Safari has resolved the touch hit target. Opening on
  // pointerup can send the follow-up synthetic click through to the new dialog.
  const el = e.target.closest("[data-id], .cover") || e.target.closest(".book")?.querySelector(".cover");
  const once = skipClick;
  skipClick = false;
  if (el && (e.detail === 0 || !once)) {
    const id = el.dataset.id || "studio";
    const option = el.classList.contains("cover") ? "musings" : id === "ai" ? "experiment" : undefined;
    openItem(id, el, option);
  }
});
window.addEventListener("blur", () => {
  cancel();
  dropHover();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && document.body.classList.contains("sketching")) {
    endDoodle();
    return;
  }
  if (e.key === "Escape" && !modal.open && !list.open) {
    if (hold) cancel();
    else if (document.body.classList.contains("marked")) mark(false);
    else if (document.body.classList.contains("moved")) reset(false);
  }
});

// A physical clue stays put when its object moves. The dialogs contain the same facts.
const inkNS = "http://www.w3.org/2000/svg";
const handwriting = {
  mike: `<text x="157" y="25">Who’s already in the app?</text>
 <path d="M34 39q21 -3 49 -1l1 66q-26 2 -50 0zM39 46l39 -1 1 46 -41 1zM57 98h5M226 37l51 1 -1 66 -50 -1zM232 44l39 1 -1 46 -39 -1zM249 97l6 1"/>
 <path d="M49 72q12 12 20 -2M53 59v3m12 -3v3M239 70l10 10 15 -19M98 71q52 -28 111 -1m-11 -12 13 13 -20 3"/>
 <text x="60" y="127">Teen</text><text x="157" y="54" class="tiny">invites</text><text x="252" y="127">Parent</text>`,
  xbox: `<text x="156" y="35">Talk to parents first.</text>
 <path d="M66 43q74 -5 181 -3M32 102Q95 70 151 87T276 53m-27 5 27 -6 -7 26"/>
 <text x="176" y="132">+21% monthly users</text>`,
  ai: `<text x="155" y="32">Was it useful?</text><path d="M25 43q117 -6 241 -4M77 49q-6 29 21 37m-7 -11 8 12 -16 3"/><text x="186" y="124">+15% adoption</text>`,
  news: `<text x="154" y="28">15K+ visits / mo.</text><text x="154" y="75">5K+ people</text><path d="M36 85q110 -5 239 -2"/><text x="160" y="130">Sold it in 2006.</text>`,
  studio: `<path d="M36 43c-4 -51 64 -52 65 -7s-61 54 -65 7M210 40c-5 -46 61 -53 67 -9s-62 56 -67 9M111 42q32 -8 87 -3m-13 -10 14 11 -14 8M59 30v4m19 -4v4M58 51q8 13 22 0M230 28v4m22 -4v4M229 46q12 18 25 1"/><text x="158" y="122">Hold to talk.</text>`,
};
let stroke = null;
const drawing = document.createElementNS(inkNS, "svg");
drawing.classList.add("drawing");
drawing.setAttribute("aria-hidden", "true");
room.prepend(drawing);
function draw(item) {
  const tip = item.querySelector("img").getBoundingClientRect(),
    bounds = room.getBoundingClientRect();
  const rad = (parseFloat(getComputedStyle(item).getPropertyValue("--r")) * Math.PI) / 180;
  const x = tip.left - bounds.left + item.querySelector("img").offsetWidth * 0.5 * Math.cos(rad),
    y = tip.bottom - bounds.top - 2;
  if (!drawing.children.length)
    drawing.setAttribute("viewBox", "0 0 " + bounds.width + " " + bounds.height);
  const box = drawing.viewBox.baseVal;
  const dx = ((x * box.width) / bounds.width).toFixed(1),
    dy = ((y * box.height) / bounds.height).toFixed(1);
  if (!stroke) {
    stroke = document.createElementNS(inkNS, "path");
    stroke.setAttribute("d", "M" + dx + " " + dy);
    drawing.append(stroke);
    syncUndo();
  } else {
    stroke.setAttribute("d", stroke.getAttribute("d") + " L" + dx + " " + dy);
  }
}
function reveal(item) {
  const id = item.dataset.id || "studio";
  const phone = id === "support";
  if ((!phone && !handwriting[id]) || desk.querySelector('[data-sketch="' + id + '"]')) return;
  const el = document.createElement("button");
  el.dataset.sketch = id;
  el.setAttribute("aria-haspopup", "dialog");
  const storyId = id === "studio" ? "bweep" : id;
  el.onclick = (event) => {
    if (event.detail === 0 || !skipClick) openItem(storyId, el, phone ? "kin" : undefined);
  };
  const w = item.offsetWidth;
  el.style.cssText =
    "width:" + Math.round(w * 0.82) + "px;left:" + item.offsetLeft + "px;top:" + item.offsetTop + "px;";
  if (phone) {
    el.innerHTML = kinCover();
    el.setAttribute("aria-label", "KIN ONE. Read my note and write back.");
    desk.insertBefore(el, desk.querySelector(".thing"));
    return;
  }
  el.innerHTML = '<svg viewBox="0 0 310 145" fill="none">' + handwriting[id] + "</svg>";
  el.setAttribute(
    "aria-label",
    [...el.querySelectorAll("text")].map((el) => el.textContent).join(" ") +
      ". Open " +
      stories[storyId].index,
  );
  desk.insertBefore(el, desk.querySelector(".thing"));
}
drawing.setAttribute("preserveAspectRatio", "none");
function syncUndo() {
  $("#undo").hidden = !drawing.children.length;
}
$("#undo").onclick = () => {
  drawing.lastElementChild?.remove();
  syncUndo();
  if ($("#undo").hidden) restore.focus({ preventScroll: true });
  cue("return");
};
function clearSketches(clearInk) {
  all("[data-sketch]").forEach((el) => el.remove());
  if (clearInk) drawing.replaceChildren();
  stroke = null;
}

// Keep the order predictable in WebKit even with system Tab navigation for
// buttons turned off. The native dialog still owns focus and Escape.
document.addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
  const active = document.activeElement;
  const popup = document.querySelector("dialog[open]");
  if (popup && e.key === "Tab") {
    const controls = [...popup.querySelectorAll("button,summary,a[href],input,textarea,[tabindex]")].filter(
      (el) =>
        // A story jump focuses a heading. Continue from it without adding a permanent tab stop.
        (el.tabIndex >= 0 || (el === active && el.matches("h3"))) &&
        !el.disabled &&
        !el.closest("[inert]") &&
        el.getClientRects().length &&
        getComputedStyle(el).visibility !== "hidden",
    );
    const i = controls.indexOf(active);
    const next = i < 0 ? 0 : (i + (e.shiftKey ? -1 : 1) + controls.length) % controls.length;
    e.preventDefault();
    controls[next]?.focus();
    return;
  }
  if (popup === modal && device.key?.(e)) {
    e.preventDefault();
    return;
  }
  if (popup === modal && active.matches("input,textarea")) return;
  if (popup === modal || (popup === list && list.classList.contains("reading") && !active.dataset.go)) {
    const body = popup.querySelector(".read");
    const page = Math.max(60, body.clientHeight - 48);
    const distance = {
      ArrowDown: 42,
      ArrowUp: -42,
      PageDown: page,
      PageUp: -page,
      Home: -body.scrollHeight,
      End: body.scrollHeight,
    }[e.key];
    if (distance !== undefined && body.scrollHeight > body.clientHeight) {
      e.preventDefault();
      body.scrollTop += distance;
    }
    return;
  }
  if (!popup && !active.closest?.("#desk [data-id]")) return;
  const controls = all(popup ? "#list .read button" : "#desk button[data-id]");
  const i = controls.indexOf(active),
    delta = { ArrowDown: 1, ArrowUp: -1, ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!delta && e.key !== "Home" && e.key !== "End") return;
  e.preventDefault();
  let n =
    i < 0 ? (delta === -1 ? controls.length - 1 : 0) : (i + delta + controls.length) % controls.length;
  if (e.key === "Home") n = 0;
  if (e.key === "End") n = controls.length - 1;
  controls[n].focus();
});

// A soft paper edge indicates clipped copy, including when a disclosure opens.
all("#list .read").forEach((el) => {
  const update = () => {
    el.classList.toggle("scrolled", el.scrollTop > 2);
    el.classList.toggle("continues", el.scrollHeight - el.scrollTop > el.clientHeight + 3);
  };
  el.addEventListener("scroll", update, { passive: true });
  const size = new ResizeObserver(update);
  size.observe(el);
  for (const child of el.children) size.observe(child);
});
// The handwritten cue doubles as a single-press alternative to dragging.
$(".hint").addEventListener("click", (e) => {
  const phone = matchMedia(
    "(max-aspect-ratio:665/1000),(max-width:600px) and (orientation:portrait)",
  ).matches;
  const item = phone ? $("#desk .xbox") : $("#desk .badge");
  reveal(item);
  setMoved();
  item.style.zIndex = 7;
  item.style.setProperty("--dx", (phone ? -0.6 : 0.375) * desk.offsetWidth + "px");
  cue("press");
  if (!e.detail) restore.focus({ preventScroll: true });
});

// Explicit drawing mode works from any empty spot, as well as by dragging
// the pencil on the normal desk. The lines survive a rotation and feed Pictures.
let penLine, writingPointer;
const toolsBar = $("#pencase");
function syncTools() {
  const empty = !drawing.children.length;
  for (const selector of ["#undo-ink", "#clear-ink", "#send-ink"]) $(selector).disabled = empty;
  syncUndo();
}
function beginDoodle() {
  dropHover();
  document.body.classList.add("sketching");
  toolsBar.hidden = false;
  desk.inert = true;
  syncTools();
  $("#done-ink").focus({ preventScroll: true });
}
function endDoodle() {
  penLine = null;
  writingPointer = undefined;
  toolsBar.hidden = true;
  desk.inert = false;
  document.body.classList.remove("sketching");
  if (drawing.children.length) setMoved();
  syncUndo();
  $("#desk .pen").focus({ preventScroll: true });
  cue("return");
}
function penPoints(e) {
  const b = drawing.getBoundingClientRect();
  if (!drawing.children.length) drawing.setAttribute("viewBox", "0 0 " + b.width + " " + b.height);
  const u = drawing.viewBox.baseVal;
  return (
    (((e.clientX - b.x) * u.width) / b.width).toFixed(1) +
    " " +
    (((e.clientY - b.y) * u.height) / b.height).toFixed(1)
  );
}
function pathOnMat(d) {
  const line = document.createElementNS(inkNS, "path");
  line.setAttribute("d", d);
  drawing.append(line);
  syncTools();
  return line;
}
drawing.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0) return;
  writingPointer = e.pointerId;
  drawing.setPointerCapture(writingPointer);
  penLine = pathOnMat("M" + penPoints(e) + "l.1 0");
  cue("graphite");
};
drawing.onpointermove = (e) => {
  if (!penLine || writingPointer !== e.pointerId) return;
  const pts = e.getCoalescedEvents?.() || [];
  penLine.setAttribute(
    "d",
    penLine.getAttribute("d") + (pts.length ? pts : [e]).map((p) => "L" + penPoints(p)).join(" "),
  );
};
drawing.oncontextmenu = (e) => e.preventDefault();
drawing.onpointerup =
  drawing.onlostpointercapture =
  drawing.onpointercancel =
    () => {
      penLine = null;
    };
$("#trace").onclick = () => {
  const b = drawing.getBoundingClientRect();
  if (!drawing.children.length) drawing.setAttribute("viewBox", "0 0 " + b.width + " " + b.height);
  const { width: w, height: h } = drawing.viewBox.baseVal;
  const scale = Math.min(w * 0.53, h * 0.55) / 204;
  const u = ((drawing.children.length % 3) - 1) * 0.1;
  pathOnMat(
    defaultFish.replace(
      /(-?\d+) (-?\d+)/g,
      (_, x, y) =>
        (Number(x) * scale + w * (0.5 + u) - 97 * scale).toFixed(1) +
        " " +
        (Number(y) * scale + h * (0.5 + u) - 42 * scale).toFixed(1),
    ),
  );
  cue("graphite");
};
$("#undo-ink").onclick = () => {
  drawing.lastElementChild?.remove();
  syncTools();
  cue();
};
$("#clear-ink").onclick = () => {
  drawing.replaceChildren();
  syncTools();
  cue();
};
$("#done-ink").onclick = endDoodle;
$("#send-ink").onclick = () => {
  ink.latest = "desk";
  endDoodle();
  openItem("support", $("#desk .pen"), "tank");
};
