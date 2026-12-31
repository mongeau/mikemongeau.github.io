// One real recording. The native media element owns position, duration and seeking.
// The mic-off radio uses bweep’s two prerecorded demo lines. No input device is opened.
const record = new Audio();
record.preload = "none";
record.src = "assets/after-hours.mp3";
record.volume = 0.73;
const clockFace = (t) =>
  String(Math.floor((t || 0) / 60)) + ":" + String(Math.floor((t || 0) % 60)).padStart(2, "0");
let accent = 0,
  samples = [];
const tints = ["#ffa1b8", "#d1fc62", "#96dfe9", "#ffab72"];
const menu = ["music", "pictures", "radio", "liner notes", "settings", "about"];
const hardware = (cls, label, action) =>
  `<button class="hw ${cls}" aria-label="${label}" data-key="${action}"></button>`;
function radioAssets() {
  ready();
  if (!audio) return;
  if (!samples.length)
    samples = window.bweepDemo.map((code) => {
      const b = Uint8Array.from(atob(code), (ch) => ch.charCodeAt(0));
      return audio.decodeAudioData(b.buffer).catch(() => null);
    });
}
function playerStart(option) {
  if (option === "kin") return kinStart();
  stage.innerHTML = `<div class="zine">
  <div class="player" data-lift>
   <img src="assets/zune.webp" alt="" draggable="false">
   <div class="lcd">
    <div class="battery"><img src="assets/zune-wordmark.svg" alt="Zune" draggable="false" style="width:16%;height:auto"><span></span><i></i></div>
    <div class="display"></div>
   </div>
   ${hardware("previous", "Back", "back")}${hardware("pp", "Play After Hours", "play")}
   <div class="pad">
    ${hardware("up", "Move up", "up")}${hardware("down", "Move down", "down")}
    ${hardware("left", "Previous", "left")}${hardware("right", "Next", "right")}
    ${hardware("center", "Select", "select")}
   </div>
   <div class="sr" role="status" id="lcd-status"></div>
  </div>
  <button class="liner-jump">How I got into product ↓</button>
  <div class="sleeve-notes">
   <div class="disc" aria-hidden="true"><span></span></div>
   <div class="liner">
    <div class="edition"><span>Microsoft</span><span>2006 / 2017</span></div>
    <h3 tabindex="-1">How I got<br>into product.</h3><img class="sleeveprint" src="assets/after-hours.svg" alt="">
    <ol>
     <li><b>SharePoint</b>I went from answering calls to debugging customers’ code as an escalation engineer.</li>
     <li><b>Zune, KIN &amp; Windows Phone</b>I moved into support operations. Now I could push to fix what kept people calling. <button class="kin-jump">Pick up the KIN ONE →</button></li>
     <li><b>Windows</b>I brought 30+ people from engineering and support together to review releases. We helped cut the incident rate by 58%.</li>
    </ol>
    <div class="record-links"><button class="play-record"><span>▶</span> Play After Hours</button>
      <button class="to-ai">Microsoft 365 →</button></div>
   </div>
  </div>
 </div>`;
  current(".kin-jump").onclick = () => switchTo("support", "kin");
  current(".to-ai").onclick = () => switchTo("ai");
  current(".liner-jump").onclick = () => {
    const story = current(".liner h3");
    story.focus({ preventScroll: true });
    current(".sleeve-notes").scrollIntoView({
      block: "center",
      behavior: reduce.matches ? "instant" : "smooth",
    });
    cue("leaf");
  };
  const lcd = current(".display"),
    player = current(".player"),
    buttons = current(".zine");
  let screen = "",
    index = 0,
    active = true,
    pressed = false,
    turn = 0,
    speech,
    started = 0,
    returnTimer,
    endTimer,
    sweep = 0,
    lastTurn = 0;
  const unbind = new AbortController(),
    on = (el, type, fn, opts = {}) => el.addEventListener(type, fn, { signal: unbind.signal, ...opts });
  player.style.setProperty("--tint", tints[accent]);
  const announce = (text) => {
    current("#lcd-status").textContent = text;
  };
  const getTitle = () => (screen === "menu" ? menu[index] : screen);
  const button = (act, text, cls = "") =>
    `<button class="lcd-option ${cls}" data-key="${act}">${text}</button>`;
  function soundClip(i, tr) {
    if (!enabled) return;
    radioAssets();
    samples[i]?.then((buffer) => {
      if (tr !== turn || !active || !enabled || !buffer) return;
      speech = audio.createBufferSource();
      speech.buffer = buffer;
      const amp = audio.createGain();
      amp.gain.value = 0.54;
      speech.connect(amp);
      amp.connect(audio.destination);
      speech.start();
    });
  }
  function stopRadio() {
    if (current(".talk")) {
      current(".talk").classList.remove("held-down");
      current(".talk").textContent = "Hold to talk";
    }
    pressed = false;
    turn++;
    clearTimeout(returnTimer);
    clearTimeout(endTimer);
    try {
      speech?.stop();
    } catch {}
    speech = null;
  }
  function talk() {
    if (pressed || screen !== "radio") return;
    stopRadio();
    record.pause();
    pressed = true;
    started = performance.now();
    const tr = turn;
    cue();
    current(".radio-note").textContent = "“Are the kids asleep?”";
    current(".talk").textContent = "Release to listen";
    current(".talk").classList.add("held-down");
    soundClip(0, tr);
  }
  function listen() {
    if (!pressed) return;
    pressed = false;
    if (screen !== "radio") return;
    current(".talk").classList.remove("held-down");
    current(".talk").textContent = "Listening…";
    const tr = turn;
    returnTimer = setTimeout(
      () => {
        if (!active || screen !== "radio" || tr !== turn) return;
        current(".radio-note").textContent = "“Affirmative. Deploy the ice cream.”";
        soundClip(1, tr);
        endTimer = setTimeout(() => {
          if (active && tr === turn) current(".talk").textContent = "Hold to talk";
        }, 2800);
      },
      Math.max(200, 1810 - (performance.now() - started)),
    );
  }
  // The audio stays on the native media path. The strip is derived from
  // this track's waveform and follows its clock, including seeks.
  let meterTimer;
  function tick() {
    clearTimeout(meterTimer);
    if (!active || screen !== "music" || !window.deskLevels) return;
    const bars = lcd.querySelectorAll(".levels i");
    const frame = reduce.matches ? 174 : Math.min(1439, Math.floor(record.currentTime * 20));
    bars.forEach((bar, i) => {
      const pair = window.deskLevels.charCodeAt(frame * 6 + (i >> 1));
      const level = i % 2 ? pair & 15 : pair >> 4;
      bar.style.height = 8 + level * 6 + "%";
    });
    if (!record.paused && !reduce.matches) meterTimer = setTimeout(tick, 50);
  }
  on(reduce, "change", tick);
  function status() {
    if (!active) return;
    const isPlaying = !record.paused;
    const changed = buttons.classList.contains("playing") !== isPlaying;
    buttons.classList.toggle("playing", isPlaying);
    current(".pp").setAttribute("aria-label", (isPlaying ? "Pause" : "Play") + " After Hours");
    current(".battery span").textContent = isPlaying ? "▶  " + clockFace(record.currentTime) : "";
    if (changed)
      current(".play-record").innerHTML = isPlaying
        ? "<span>Ⅱ</span> Pause After Hours"
        : "<span>▶</span> Play After Hours";
    if (screen === "music") {
      tick();
      const length = record.duration || 72;
      const slider = current(".seek");
      slider.value = record.currentTime;
      slider.max = length;
      slider.setAttribute("aria-valuetext", clockFace(record.currentTime) + " of " + clockFace(length));
      slider.style.setProperty("--progress", (100 * record.currentTime) / length + "%");
      current(".counter").textContent = clockFace(record.currentTime) + " / " + clockFace(length);
      current(".tracktoggle").textContent = isPlaying
        ? "Ⅱ  pause"
        : record.ended
          ? "▶  replay"
          : record.currentTime
            ? "▶  resume"
            : "▶  play";
    }
  }
  function play() {
    if (!enabled) setSound(true);
    if (!record.paused) {
      record.pause();
      return;
    }
    if (record.ended) record.currentTime = 0;
    if (screen !== "music") show("music");
    record.play().catch((error) => {
      if (!active || error.name === "AbortError") return;
      if (current(".counter")) current(".counter").textContent = "Audio unavailable";
      announce("The track could not be played.");
    });
  }
  function seek(delta) {
    if (!Number.isFinite(record.duration)) return;
    record.currentTime = limit(record.currentTime + delta, 0, record.duration);
    status();
  }
  function select(n, scroll = true) {
    index = (n + menu.length) % menu.length;
    if (screen !== "menu") return;
    const selected = lcd.querySelectorAll(".row");
    selected.forEach((row, i) => {
      row.setAttribute("aria-current", String(i === index));
      row.tabIndex = i === index ? 0 : -1;
    });
    const item = selected[index],
      viewport = item.parentElement;
    if (scroll) {
      const t = item.offsetTop,
        h = item.offsetHeight;
      if (t + h > viewport.scrollTop + viewport.clientHeight)
        viewport.scrollTop = t + h - viewport.clientHeight;
      else if (t < viewport.scrollTop) viewport.scrollTop = t;
    }
    current(".center").setAttribute("aria-label", "Open " + menu[index]);
    if (document.activeElement?.matches(".row")) item.focus({ preventScroll: true });
    announce(menu[index]);
  }
  let ocean;
  function show(name) {
    ocean?.destroy();
    ocean = null;
    const fromLcd = lcd.contains(document.activeElement);
    stopRadio();
    screen = name;
    const mi = menu.indexOf(screen);
    if (mi >= 0) index = mi;
    player.dataset.view = screen;
    current(".previous").setAttribute(
      "aria-label",
      name === "menu" ? "Put down the Zune" : "Back to Zune menu",
    );
    current(".center").setAttribute(
      "aria-label",
      name === "music" ? "Play or pause" : name === "radio" ? "Hold to talk on bweep" : "Select",
    );
    current(".left").setAttribute("aria-label", name === "music" ? "Back five seconds" : "Previous item");
    current(".right").setAttribute("aria-label", name === "music" ? "Forward five seconds" : "Next item");
    if (name === "menu") {
      lcd.innerHTML = `<div class="zmenu">${menu.map((n, i) => button("open" + i, n, "row")).join("")}</div><div class="z-tip">↑ ↓ &nbsp; Select with the pad</div>`;
      select(index);
    }
    if (name === "music") {
      record.preload = "metadata";
      lcd.innerHTML = `<div class="now"><button class="artwork" data-key="meter" aria-label="After Hours, expand the music visualizer" aria-pressed="false">
    <span class="album"><img src="assets/after-hours.svg" alt=""><span>After<br>Hours</span></span>
    <span class="levels" aria-hidden="true">${"<i></i>".repeat(12)}</span></button>
   <b>After Hours</b><span>Original instrumental</span>
   <input class="seek" type="range" min="0" max="72" step=".1" aria-label="Track position" value="0">
   <div>${button("play", "▶ play", "tracktoggle")}<span class="counter"></span></div></div>`;
      current(".seek").oninput = (e) => {
        if (record.readyState > 0) record.currentTime = Number(e.target.value);
        status();
      };
    }
    if (name === "pictures") {
      lcd.innerHTML = `<div class="picture"><h3>ink tank</h3>${tankArt()}${button("sketch", "Draw a fish ↗︎")}</div>`;
      const aquarium = current(".aquarium");
      ocean = openSea(buttons, aquarium);
      aquarium.addEventListener("click", () => ocean.release());
    }
    if (name === "radio") {
      radioAssets();
      record.pause();
      lcd.innerHTML = `<div class="radio-demo"><h3>bweep</h3><span>Radio demo · Mic off</span><p class="radio-note" aria-live="polite">Hold the button. Let go for a reply.</p>${button("talk", "Hold to talk", "talk")}</div>`;
    }
    if (name === "liner notes") {
      lcd.innerHTML = `<div class="z-type"><h3>liner notes</h3><p>I’d just sold something I built.</p><p>Now I was hearing what broke in somebody else’s product.</p>${button("disk", "Open the disk ↗︎")}</div>`;
    }
    if (name === "settings") {
      lcd.innerHTML = `<div class="z-type"><h3>settings</h3>${button("loud", "sound " + (enabled ? "on" : "off"), "sound-option")}${button("tint", "color • " + ["rose", "lime", "ice", "sunset"][accent])}<span>Use the pad to change color.</span></div>`;
    }
    if (name === "about") {
      lcd.innerHTML = `<div class="z-type"><h3>about</h3><p>After Hours is an original instrumental for this desk.</p><p>Radio plays a prerecorded demo from bweep.</p>${button("back", "← menu")}</div>`;
    }
    status();
    announce(getTitle());
    if (fromLcd)
      (
        lcd.querySelector("button[aria-current=true],.tracktoggle") ||
        lcd.querySelector("button") ||
        current(".center")
      ).focus({ preventScroll: true });
  }
  function action(key) {
    if (key === "play") return play();
    if (key === "meter") {
      const box = current(".artwork"),
        expanded = box.getAttribute("aria-pressed") !== "true";
      box.setAttribute("aria-pressed", String(expanded));
      return;
    }
    if (key === "back") return screen === "menu" ? back(modal) : show("menu");
    if (key.startsWith("open")) return show(menu[Number(key.slice(4))]);
    if (key === "sketch") return switchTo("studio", "tank");
    if (key === "disk") return switchTo("news", "next");
    if (key === "select") {
      if (screen === "menu") return show(menu[index]);
      if (screen === "music") return play();
      if (screen === "pictures") return ocean.release();
      if (screen === "radio") {
        talk();
        listen();
        return;
      }
      if (screen === "settings") return action("loud");
      if (screen === "liner notes") return action("disk");
      return show("menu");
    }
    if (key === "tint") {
      accent = (accent + 1) % tints.length;
      player.style.setProperty("--tint", tints[accent]);
      current('[data-key="tint"]').textContent = "color • " + ["rose", "lime", "ice", "sunset"][accent];
      return;
    }
    if (key === "loud") return setSound(!enabled);
    const dir = key === "up" || key === "left" ? -1 : 1;
    if (screen === "music") return seek(dir * 5);
    if (screen === "menu") return select(index + dir);
    if (screen === "settings") return action("tint");
    if (screen === "pictures") {
      ocean.steer(key);
      return;
    }
    show("menu");
    select(index + dir);
  }
  function isTalk(el) {
    return screen === "radio" && el?.closest(".talk,.center");
  }
  player.onpointerdown = (e) => {
    if (!isTalk(e.target) || e.button !== 0) return;
    e.target.setPointerCapture(e.pointerId);
    talk();
  };
  player.oncontextmenu = (e) => {
    if (isTalk(e.target)) e.preventDefault();
  };
  player.onpointerup = listen;
  player.onpointercancel = listen;
  player.onlostpointercapture = listen;
  player.onclick = (e) => {
    const el = e.target.closest("[data-key]");
    if (!el || !active) return;
    if (isTalk(el)) {
      if (e.detail === 0 && (!started || performance.now() - started > 650)) {
        talk();
        listen();
      }
      return;
    }
    const k = el.dataset.key;
    if (k !== "play" && k !== "loud") cue();
    tapFlash(el);
    action(k);
  };
  current(".play-record").onclick = () => {
    if (screen !== "music") show("music");
    play();
  };
  on(
    player,
    "wheel",
    (e) => {
      if (e.ctrlKey || !e.deltaY) return;
      if (screen === "music" && e.target.closest(".pad")) {
        e.preventDefault();
        if (performance.now() - lastTurn >= 85) {
          seek(e.deltaY > 0 ? 2 : -2);
          lastTurn = performance.now();
        }
        return;
      }
      if (screen !== "menu") return;
      e.preventDefault();
      if (performance.now() - lastTurn < 112) return;
      sweep += e.deltaY;
      if (Math.abs(sweep) > 3 || e.deltaMode) {
        action(sweep > 0 ? "down" : "up");
        cue();
        lastTurn = performance.now();
        sweep = 0;
      }
    },
    { passive: false },
  );
  // Drag around the rim to scrub. A tap on the rim still moves five seconds.
  let wheel;
  const pad = current(".pad");
  on(pad, "pointerdown", (e) => {
    if (!e.isPrimary || screen !== "music" || e.button !== 0 || !Number.isFinite(record.duration)) return;
    const r = pad.getBoundingClientRect(),
      x = r.left + r.width / 2,
      y = r.top + r.height / 2;
    if (Math.hypot(e.clientX - x, e.clientY - y) < r.width * 0.205) return;
    wheel = {
      x,
      y,
      id: e.pointerId,
      angle: Math.atan2(e.clientY - y, e.clientX - x),
      delta: 0,
      base: record.currentTime,
    };
  });
  on(player, "pointermove", (e) => {
    if (!wheel || e.pointerId !== wheel.id || screen !== "music") return;
    const angle = Math.atan2(e.clientY - wheel.y, e.clientX - wheel.x),
      a = angle - wheel.angle;
    wheel.delta += Math.atan2(Math.sin(a), Math.cos(a));
    wheel.angle = angle;
    if (!wheel.active && Math.abs(wheel.delta) < 0.135) return;
    if (!wheel.active) player.setPointerCapture(e.pointerId);
    wheel.active = true;
    record.currentTime = limit(wheel.base + (wheel.delta * 12) / Math.PI, 0, record.duration);
    status();
  });
  on(window, "pointerup", () => {
    wheel = null;
  });
  on(window, "pointercancel", () => {
    wheel = null;
  });
  let finger = null;
  on(player, "pointerdown", (e) => {
    if (e.isPrimary && screen === "menu" && e.target.closest(".zmenu,.pad"))
      finger = { x: e.clientX, y: e.clientY, target: e.target, id: e.pointerId, count: 0 };
  });
  on(player, "pointermove", (e) => {
    if (!finger || finger.id !== e.pointerId || screen !== "menu") return;
    const dy = finger.y - e.clientY;
    if (Math.abs(dy) > 25 && Math.abs(dy) > Math.abs(e.clientX - finger.x)) {
      if (!finger.count) player.setPointerCapture(e.pointerId);
      finger.y = e.clientY;
      finger.count++;
      action(dy > 0 ? "down" : "up");
      cue();
    }
  });
  on(player, "pointerup", () => {
    finger = null;
  });
  on(player, "pointercancel", () => {
    finger = null;
  });
  on(player, "focusin", (e) => {
    if (e.target.classList.contains("row")) select(Number(e.target.dataset.key.slice(4)));
  });
  on(window, "keyup", (e) => {
    if ([" ", "Enter"].includes(e.key) && pressed) {
      e.preventDefault();
      listen();
    }
  });
  on(document, "visibilitychange", () => {
    if (document.hidden) {
      record.pause();
      stopRadio();
    }
  });
  for (const type of ["timeupdate", "loadedmetadata", "play", "pause", "ended"]) on(record, type, status);
  show(option === "tank" ? "pictures" : option === "radio" ? "radio" : "menu");
  return {
    key(e) {
      if (e.target.matches("input")) return false;
      const code = {
        ArrowDown: "down",
        ArrowUp: "up",
        ArrowLeft: "left",
        ArrowRight: "right",
        Backspace: "back",
        MediaPlayPause: "play",
      }[e.key];
      if (code) {
        action(code);
        if (active && screen === "menu") current(".row[aria-current=true]").focus({ preventScroll: true });
        if (active && code !== "play" && code !== "back") cue();
        return true;
      }
      if (isTalk(e.target) && [" ", "Enter"].includes(e.key)) {
        if (!e.repeat) talk();
        return true;
      }

      return false;
    },
    sound(v) {
      if (!v) {
        record.pause();
        stopRadio();
      }
      if (current(".sound-option")) current(".sound-option").textContent = "sound " + (v ? "on" : "off");
      status();
    },
    destroy() {
      ocean?.destroy();
      active = false;
      stopRadio();
      clearTimeout(meterTimer);
      unbind.abort();
      record.pause();
    },
  };
}
renderers.support = playerStart;
