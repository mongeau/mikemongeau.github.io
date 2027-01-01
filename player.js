// After Hours stays on the native media element. Monjō tracks stay on Spotify.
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
// A selection, never the artist feed. Spotify serves its own player only after a choice.
const monjoTracks = [
  { title: "Feel Good, Feel Great", id: "63bNQVvOYOev7FRqYXtnfI", seconds: 136 },
  { title: "Dent", id: "6bWAsxEPiC785n5nuOzyqX", seconds: 125 },
  { title: "No Warm Ups", id: "4rj5n0HRbjB6FzMXBdBGnd", seconds: 239, explicit: true },
  { title: "Look at Me Now", id: "0oP0qwGHIUDHlqQywHHYq7", seconds: 125, explicit: true },
  { title: "Press Start + Play", id: "0DfXt0Bf2v356XrzflpH69", seconds: 145, explicit: true },
  { title: "New Sky, Same Heart", id: "2t7HqbNs4zuALVgtZyBMFP", seconds: 176 },
  { title: "Outta Sight", id: "3965M8ZJ2OUNcAjk40MHGG", seconds: 74, explicit: true },
  { title: "Spaced In", id: "5gtv9r0Ofwiraf3DKrgu3s", seconds: 141 },
  { title: "Roots Down", id: "7yyNOYYcrDaQmOtQwpBXyw", seconds: 143, explicit: true },
  { title: "EVRGRN", id: "2DOVUF0I5QGlOmjchAGZTV", seconds: 149, release: "Evergreen State of Mind" },
];
const checksumAlbum = {
  title: "First Transmission",
  artist: "CHECKSUM_SYNDICATE",
  artistId: "2xxFCxArN1GqU90UM7W22s",
  titles: [
    "hello.world",
    "1st_Transmission.wav",
    "connection...established",
    "handshake<>verified",
    "Fileshare.DontCare (XViD CD1)",
    "Lag_Switch.Legends",
    "ToProm.ROM",
    "patchThenParty (--no-regrets)",
    "L337 Me Be",
    "compile-the-night (Final Mix)",
    "mah nerds (r u there?)",
    "Checksum_COMPLETE",
  ],
  id: "4Vz5r64k7Jlz2T5fOEcA6R",
  explicit: true,
};
// Both artist images are local. Do not contact Spotify while browsing the Zune.
const trioBio = String.raw`[!] SYNTAX ERROR: Genre not found
\\ moodware for the mainframe`;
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
  if (option === "kin" || option === "kin-from-sleeve") return kinStart(option === "kin-from-sleeve");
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
  <button class="liner-jump">How I won this Zune ↓</button>
  <div class="sleeve-notes">
   <button class="disc" aria-label="Play After Hours"><span></span></button>
   <div class="liner">
    <div class="edition"><span>Microsoft</span><span>2006 / 2019</span></div>
    <h3 tabindex="-1">How I got<br>into product.</h3><img class="sleeveprint" src="assets/after-hours.svg" alt="">
    <ol>
     <li><b>SharePoint</b>I went from answering calls to debugging code. I won Hack SharePoint for finding an XSS bug. The prize was this Zune.</li>
     <li><b>Zune &amp; KIN</b>Then I joined the team that made it. As a Supportability&nbsp;PM, I owned how people got help on Zune and KIN. <button class="kin-jump">Pick up the KIN ONE →</button></li>
     <li><b>Windows</b>I built and led a program that put <strong>700+ Microsoft employees</strong> face to face with Windows customers.</li>
    </ol>
    <div class="record-links"><button class="play-record">Play After Hours</button>
      <button class="to-ai">Windows →</button></div>
   </div>
   <section class="mix-card" aria-label="Music by Mike Mongeau" hidden>
    <div class="mix-credit"><span>Music by Mike Mongeau</span>
     <h3 class="trio-name" tabindex="-1" hidden>CHECKSUM_SYNDICATE</h3>
     <button class="trio-back" hidden>← Meet the trio</button>
     <a href="https://open.spotify.com/artist/5UPTjP1c9VoY744MuG3j4C" target="_blank" rel="noopener noreferrer" aria-label="Spotify profile for Monjō, new tab">Spotify profile ↗︎</a></div>
    <div class="mix-cover">
     <h3 tabindex="-1">Monjō</h3>
     <svg class="mix-art" viewBox="0 0 480 185" aria-hidden="true">
      <defs>
       <pattern id="scree" width="4" height="4" patternUnits="userSpaceOnUse">
        <path d="M-1 5 5-1M3 5 5 3M-1 1 1-1" stroke="currentColor" stroke-width="1.1"/>
       </pattern>
       <clipPath id="lake"><path d="M68 129 231 129 370 115 460 112 460 150 192 154 68 134Z"/></clipPath>
       <path id="fir" d="M0 0 -2 -10 -13 -9 -7 -15 -11 -15 -5 -23 -9 -22 -4 -31 -7 -30 -3 -40 -5 -39 0 -58 4 -39 2 -40 6 -30 4 -31 9 -22 6 -23 11 -15 8 -15 13 -9 2 -10 2 0Z"/>
      </defs>
      <g class="mix-sun" fill="#fa5428"><circle cx="367" cy="80" r="66"/></g>
      <path fill="url(#scree)" d="M0 95 28 74 48 81 97 48 141 74 165 67 220 95 265 77 280 79 311 65 355 86 393 56 425 68 480 39V132H0Z"/>
      <path fill="currentColor" d="M0 115 76 88 106 85 128 66 150 58 180 36 194 35 221 12 239 14 247 24 262 25 305 65 324 69 358 91 388 81 408 85 465 55 480 55V130H0Z"/>
      <path fill="var(--stock)" d="M122 87 181 40 197 39 222 15 236 17 230 26 245 28 255 30 275 50 248 36 255 46 290 76 236 42 222 40 219 52 211 43 188 67 200 46 184 47 153 75 162 60Z"/>
      <path fill="var(--stock)" d="M214 42 195 70 198 72 175 93 204 72 222 59ZM225 50 238 56 245 70 272 86 241 74 232 59ZM0 109 70 111 194 126 289 124 419 104 480 98V185H0Z"/>
      <g fill="currentColor">
       <path d="M0 96 154 123 201 130 78 127 0 118ZM480 76 457 85 337 114 256 127 480 112Z"/>
       <path d="M0 121 196 135 58 137 217 146 132 147 306 168 480 152V185H0ZM480 117 381 118 219 134 363 130 282 139 480 132ZM480 137 275 147 410 145 349 150 232 157 480 163Z"/>
       <use href="#fir" transform="translate(8 141) scale(1.3)"/><use href="#fir" transform="translate(23 147) scale(1.9)"/><use href="#fir" transform="translate(43 132) scale(1.2)"/><use href="#fir" transform="translate(56 138) scale(1.5)"/><use href="#fir" transform="translate(73 149) scale(1.2)"/>
       <use href="#fir" transform="translate(98 151) scale(.71)"/><use href="#fir" transform="translate(111 150) scale(.85)"/><use href="#fir" transform="translate(124 152) scale(.65)"/><use href="#fir" transform="translate(442 110) scale(.61)"/><use href="#fir" transform="translate(454 108) scale(.99)"/><use href="#fir" transform="translate(470 112) scale(1.5)"/><use href="#fir" transform="translate(480 97) scale(1.6)"/>
       <path d="M0 131Q74 134 222 171L480 147V185H0Z"/>
      </g>
      <g clip-path="url(#lake)"><path class="mix-sun" fill="#fa5428" d="M316 126 383 123 348 128 421 125 360 130 323 131 354 127ZM310 137 413 133 383 138 336 138 370 140 342 144 290 143 342 140Z"/></g>
     </svg>
    </div>
    <div class="checksum-cover" hidden>
      <figure class="trio-photo">
       <div class="trio-print">
        <button class="turn-print" aria-controls="record-side" aria-expanded="false" aria-label="Flip the group photo to see the track list"></button>
        <div class="matrix" id="record-side" aria-hidden="true">
         <div class="matrix-label"><span>First Transmission</span><span>2025</span></div>
         <ol></ol>
         <span class="matrix-credit">CHECKSUM_SYNDICATE</span>
        </div>
       </div>
       <figcaption class="trio-about">${trioBio}</figcaption>
      </figure>
      <h3 class="lp-name" hidden>First Transmission</h3>
    </div>
    <div class="mix-well">
     <div class="mix-label">
      <div class="mix-meta"><span class="mix-count"></span><span class="mix-time"></span></div>
      <h4></h4>
      <div class="mix-sub"></div>
      <button class="mix-load"></button>
     </div>
     <div class="mix-stream" role="group" aria-label="Spotify player. Tab to the controls." tabindex="-1" hidden></div>
    </div>
    <div class="mix-links"><button class="mix-flip">← Flip sleeve</button><button class="mix-return">↑ Tracks</button><a class="mix-link" target="_blank" rel="noopener noreferrer">Open in Spotify ↗︎</a></div>
   </section>
  </div>
 </div>`;
  current(".kin-jump").onclick = () => switchTo("support", "kin-from-sleeve");
  current(".to-ai").onclick = () => switchTo("ai");
  current(".liner-jump").onclick = () => {
    const story = current(".liner h3");
    story.focus({ preventScroll: true });
    current(".sleeve-notes").scrollIntoView({
      block: "start",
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
  // The LCD is the track selector. The sleeve leaves the full Spotify frame unobstructed.
  const mix = current(".mix-card"),
    stream = current(".mix-stream"),
    label = current(".mix-label"),
    loadButton = current(".mix-load"),
    trackLink = current(".mix-link");
  const trioName = current(".trio-name"),
    artistBack = current(".trio-back"),
    portrait = current(".trio-photo"),
    lpName = current(".lp-name"),
    print = current(".trio-print"),
    turnPrint = current(".turn-print"),
    matrix = current(".matrix");
  let cut = 0,
    albumMode = false;
  const selection = () => (albumMode ? checksumAlbum : monjoTracks[cut]);
  const spotifyPath = () => (albumMode ? "album/" : "track/") + selection().id;
  function setSleeve(isAlbum) {
    albumMode = isAlbum;
    if (isAlbum && !print.querySelector("img")) {
      const photo = new Image(816, 816);
      photo.alt = "Three MCs under green lights, surrounded by servers and old CRTs.";
      photo.src = "assets/checksum-syndicate.webp";
      print.prepend(photo);
      const list = matrix.querySelector("ol");
      checksumAlbum.titles.forEach((title) => {
        const line = document.createElement("li");
        line.textContent = title;
        list.append(line);
      });
    }
    if (isAlbum) flipPrint(false);
    const artist = isAlbum ? checksumAlbum.artist : "Monjō";
    const profile = current(".mix-credit a");
    mix.classList.toggle("transmission", isAlbum);
    mix.setAttribute("aria-label", isAlbum ? "Artist profile for " + artist : "Music by Mike Mongeau");
    current(".mix-cover").hidden = isAlbum;
    current(".checksum-cover").hidden = !isAlbum;
    current(".mix-credit span").hidden = isAlbum;
    trioName.hidden = !isAlbum;
    artistBack.hidden = true;
    profile.href =
      "https://open.spotify.com/artist/" + (isAlbum ? checksumAlbum.artistId : "5UPTjP1c9VoY744MuG3j4C");
    profile.setAttribute("aria-label", "Spotify profile for " + artist + ", new tab");
    current(".mix-return").textContent = isAlbum ? "↑ Zune" : "↑ Tracks";
    current(".mix-flip").textContent = isAlbum ? "← Monjō" : "← Flip sleeve";
  }
  const twoDigits = (n) => String(n).padStart(2, "0");
  const trackName = (t) =>
    t.title + (t.release ? ", from " + t.release : "") + (t.explicit ? ", explicit" : "");
  // In the stacked layout, lead with the portrait. After loading, keep the
  // play controls on screen even when there is not room for the whole sleeve.
  const reading = modal.querySelector(".read");
  let anchor = player;
  function reveal(el, target) {
    anchor = el;
    target?.focus({ preventScroll: true });
    const shortScreen = el === mix && mix.offsetHeight + 16 > reading.clientHeight;
    const showPortrait = shortScreen && albumMode && stream.hidden && target !== loadButton;
    const region = shortScreen && !showPortrait ? current(".mix-well") : el;
    region.scrollIntoView({
      block: el === player || showPortrait ? "start" : "center",
      behavior: !target || reduce.matches ? "instant" : "smooth",
    });
  }
  // iOS can report the new width before the scroll area has its final height.
  // Re-anchor after layout settles, even if WebKit cleared focus while rotating.
  let resizeTimer,
    lastWidth = window.innerWidth;
  on(window, "resize", () => {
    // Let the browser bars expand and collapse without pulling a scrolling phone back.
    const reflow = window.innerWidth !== lastWidth || resizeTimer;
    lastWidth = window.innerWidth;
    clearTimeout(resizeTimer);
    resizeTimer = null;
    if (!reflow || screen !== "mix") return;
    resizeTimer = setTimeout(() => {
      resizeTimer = null;
      if (!active || screen !== "mix") return;
      if (!albumMode) select(cut);
      reveal(anchor);
    }, 180);
  });
  function albumFace(loaded) {
    trioName.hidden = loaded;
    portrait.hidden = loaded;
    if (loaded) flipPrint(false);
    artistBack.hidden = !loaded;
    lpName.hidden = !loaded;
    current(".album-open b").textContent = loaded ? "Show player" : "Load album";
    current(".battery span").textContent = counter();
  }
  function printSelection() {
    const track = selection();
    current(".mix-count").textContent = albumMode
      ? "Album"
      : "Track " + twoDigits(cut + 1) + " / " + monjoTracks.length;
    current(".mix-time").textContent = albumMode
      ? "12 tracks · Explicit"
      : (track.explicit ? "Explicit · " : "") + clockFace(track.seconds);
    current(".mix-label h4").textContent = track.title;
    current(".mix-sub").textContent = track.release || "";
    mix.style.setProperty("--orbit", cut * -24 + "px");
    loadButton.textContent = enabled
      ? albumMode
        ? "Load Spotify album"
        : "Load Spotify player"
      : "Turn on sound & load Spotify";
    loadButton.setAttribute("aria-label", loadButton.textContent + " for " + trackName(track));
    trackLink.href = "https://open.spotify.com/" + spotifyPath();
    trackLink.setAttribute("aria-label", "Open in Spotify, " + trackName(track) + ", new tab");
  }
  function eject(stayOnSleeve = false) {
    const bounds = stayOnSleeve && !stream.hidden && stream.getBoundingClientRect();
    const inView = bounds && bounds.bottom > 65 && bounds.top < window.innerHeight;
    const focused = stream.contains(document.activeElement);
    stream.hidden = true;
    label.hidden = false;
    stream.replaceChildren();
    if (albumMode) albumFace(false);
    if (screen === "mix") printSelection();
    if (focused) loadButton.focus({ preventScroll: true });
    if (inView) reveal(mix, loadButton);
  }
  function loadSelection() {
    const track = selection();
    if (!enabled) {
      reveal(mix, loadButton);
      return;
    }
    record.pause();
    printSelection();
    const src = "https://open.spotify.com/embed/" + spotifyPath() + "?theme=0";
    if (stream.firstChild?.src !== src) {
      const frame = document.createElement("iframe");
      frame.title = "Spotify player for " + trackName(track) + " by " + (track.artist || "Monjō");
      frame.width = "100%";
      frame.height = albumMode ? "352" : "152";
      frame.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
      frame.allowFullscreen = true;
      frame.src = src;
      label.hidden = true;
      stream.hidden = false;
      stream.replaceChildren(frame);
      if (albumMode) albumFace(true);
      announce("Spotify player for " + trackName(track) + ". Press play in Spotify.");
    }
    reveal(mix, stream);
  }
  // The desk normally cycles through parent controls. Let the browser cross the
  // frame boundary itself so Tab reaches Spotify’s own keyboard controls.
  on(mix, "keydown", (e) => {
    if (e.key !== "Tab") return;
    if (e.target === trioName) {
      e.stopPropagation();
      return;
    }
    if (stream.hidden) return;
    const enter = e.shiftKey ? ".mix-flip, .mix-return" : ".mix-credit a";
    if (e.target === stream || e.target.matches(enter)) e.stopPropagation();
  });
  loadButton.onclick = () => {
    if (!enabled) setSound(true);
    else cue();
    loadSelection();
  };
  function flipPrint(back) {
    turnPrint.setAttribute("aria-expanded", String(back));
    turnPrint.setAttribute(
      "aria-label",
      back
        ? "Turn the track list back to the group photo"
        : "Flip the group photo to see the track list",
    );
    print.querySelector("img").setAttribute("aria-hidden", String(back));
    matrix.setAttribute("aria-hidden", String(!back));
  }
  turnPrint.onclick = () => {
    cue("leaf");
    const back = turnPrint.getAttribute("aria-expanded") !== "true";
    flipPrint(back);
    announce(
      back
        ? "First Transmission. Twelve tracks. Track seven, ToProm.ROM."
        : "CHECKSUM_SYNDICATE group photo.",
    );
  };
  artistBack.onclick = () => {
    cue("leaf");
    eject();
    reveal(mix, trioName);
  };
  current(".mix-flip").onclick = () => {
    cue("leaf");
    show(albumMode ? "mix" : "menu");
    reveal(player, lcd.querySelector("[aria-current=true]"));
  };
  current(".mix-return").onclick = () => {
    cue("return");
    reveal(player, lcd.querySelector("[aria-current=true]"));
  };
  function albumScreen() {
    return `<div class="mix-head"><button class="lcd-option source-switch" data-key="tracks">‹ Monjō</button><h3>artist</h3></div>
      <button class="lcd-option album-open" data-key="listen" aria-current="true">
        <span class="trio-id"><img src="assets/checksum-avatar.jpg" width="640" height="640" alt=""><span class="checksum-band">CHECKSUM_<wbr>SYNDICATE</span></span>
        <strong>First Transmission</strong>
        <span>12 tracks · Explicit</span>
        <b>Load album</b>
      </button>`;
  }
  function mixList() {
    return `<div class="mix-head"><h3>Monjō</h3><button class="lcd-option source-switch" data-key="album" aria-label="CHECKSUM_SYNDICATE artist profile">CHECKSUM ›</button></div>
      <div class="zmenu mix-list" role="group" aria-label="Monjō tracks. Use the arrow keys to browse.">
      ${monjoTracks
        .map(
          (t, i) => `<button class="lcd-option row mix-row" data-key="song${i}">
        <span>${t.title}${t.release ? `<small>${t.release}</small>` : ""}</span>
        ${t.explicit ? '<b class="explicit" aria-hidden="true">E</b>' : ""}
        <span class="sr">${t.explicit ? "Explicit. " : ""}${i + 1} of ${monjoTracks.length}. Select for Spotify.</span></button>`,
        )
        .join("")}
      </div>
      <div class="mix-hint"><span>Select for Spotify</span><span><b class="explicit" aria-hidden="true">E</b> Explicit</span></div>`;
  }
  const getTitle = () =>
    screen === "mix" ? trackName(selection()) : screen === "menu" ? menu[index] : screen;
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
    current(".pp").setAttribute(
      "aria-label",
      screen === "mix"
        ? albumMode
          ? "Open album in Spotify player"
          : "Open selected track in Spotify player"
        : (isPlaying ? "Pause" : "Play") + " After Hours",
    );
    current(".disc").setAttribute("aria-label", current(".pp").getAttribute("aria-label"));
    current(".battery span").textContent =
      screen === "mix" ? counter() : isPlaying ? clockFace(record.currentTime) : "";
    if (changed) current(".play-record").textContent = isPlaying ? "Pause After Hours" : "Play After Hours";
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
        ? "pause"
        : record.ended
          ? "replay"
          : record.currentTime
            ? "resume"
            : "play";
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
  const counter = () =>
    albumMode ? (stream.hidden ? "03 MCs" : "LP / 12") : twoDigits(cut + 1) + " / " + monjoTracks.length;
  function select(n, scroll = true) {
    const isMix = screen === "mix";
    if (!isMix && screen !== "menu") return;
    if (isMix && albumMode) return;
    const selected = lcd.querySelectorAll(".row");
    const rowIndex = (n + selected.length) % selected.length;
    if (isMix) {
      cut = rowIndex;
      current(".battery span").textContent = counter();
      if (stream.hidden) printSelection();
    } else index = rowIndex;
    selected.forEach((row, i) => {
      row.setAttribute("aria-current", String(i === rowIndex));
      row.tabIndex = i === rowIndex ? 0 : -1;
    });
    const item = selected[rowIndex],
      viewport = item.parentElement;
    if (scroll) {
      const t = item.offsetTop,
        h = item.offsetHeight;
      if (t + h > viewport.scrollTop + viewport.clientHeight)
        viewport.scrollTop = t + h - viewport.clientHeight;
      else if (t < viewport.scrollTop) viewport.scrollTop = t;
    }
    current(".center").setAttribute(
      "aria-label",
      isMix ? "Select " + getTitle() + " for Spotify" : "Open " + menu[index],
    );
    if (document.activeElement?.matches(".row")) item.focus({ preventScroll: true });
    announce(getTitle());
  }
  let ocean;
  function show(name, album = false) {
    ocean?.destroy();
    ocean = null;
    const fromLcd = lcd.contains(document.activeElement);
    stopRadio();
    if (screen === "mix") eject();
    anchor = player;
    screen = name;
    const isMix = screen === "mix";
    if (isMix) setSleeve(album);
    else albumMode = false;
    mix.hidden = !isMix;
    current(".liner").hidden = isMix;
    current(".liner-jump").hidden = isMix;
    buttons.classList.toggle("selecting", isMix);
    const mi = menu.indexOf(isMix ? "music" : screen);
    if (mi >= 0) index = mi;
    player.dataset.view = screen;
    current(".up").disabled = current(".down").disabled = album;
    current(".previous").setAttribute(
      "aria-label",
      name === "menu" ? "Put down the Zune" : album ? "Back to Monjō tracks" : "Back to Zune menu",
    );
    current(".center").setAttribute(
      "aria-label",
      name === "music" ? "Play or pause" : name === "radio" ? "Hold to talk on bweep" : "Select",
    );
    current(".left").setAttribute("aria-label", name === "music" ? "Back five seconds" : "Previous item");
    current(".right").setAttribute("aria-label", name === "music" ? "Forward five seconds" : "Next item");
    if (name === "menu") {
      lcd.innerHTML = `<div class="zmenu">${menu.map((n, i) => button("open" + i, i === 0 ? 'music <span class="artist-hint">Monjō + 1 ›</span>' : n, "row")).join("")}</div><div class="z-tip">↑ ↓ &nbsp; Select with the pad</div>`;
      select(index);
    }
    if (isMix) {
      record.pause();
      current(".left").setAttribute(
        "aria-label",
        album ? "Back to Monjō tracks" : "Show CHECKSUM_SYNDICATE artist profile",
      );
      current(".right").setAttribute(
        "aria-label",
        album ? "Back to Monjō tracks" : "Show CHECKSUM_SYNDICATE artist profile",
      );
      if (album) {
        lcd.innerHTML = albumScreen();
        current(".center").setAttribute("aria-label", "Load First Transmission in Spotify");
        printSelection();
      } else {
        lcd.innerHTML = mixList();
        select(cut);
      }
    }
    if (name === "music") {
      record.preload = "metadata";
      lcd.innerHTML = `<div class="now"><button class="artwork" data-key="meter" aria-label="After Hours, expand the music visualizer" aria-pressed="false">
    <span class="album"><img src="assets/after-hours.svg" alt=""><span>After<br>Hours</span></span>
    <span class="levels" aria-hidden="true">${"<i></i>".repeat(12)}</span></button>
   <b>After Hours</b><span>Original instrumental</span>
   <input class="seek" type="range" min="0" max="72" step=".1" aria-label="Track position" value="0">
   <div>${button("play", "play", "tracktoggle")}<span class="counter"></span></div></div>`;
      current(".seek").oninput = (e) => {
        if (record.readyState > 0) record.currentTime = Number(e.target.value);
        status();
      };
    }
    if (name === "pictures") {
      lcd.innerHTML = `<div class="picture"><h3>ink tank</h3>${tankArt()}${button("sketch", "Draw a fish →")}</div>`;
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
      lcd.innerHTML = `<div class="z-type"><h3>liner notes</h3><p>I won this Zune in Microsoft’s Hack SharePoint contest.</p><p>Now you can play my music on it.</p>${button("tracks", "My music →")}</div>`;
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
    if (key === "album") {
      show("mix", true);
      if (getComputedStyle(buttons).flexDirection === "column") reveal(mix, trioName);
      return;
    }
    if (key === "tracks") return show("mix");
    if (key === "play" || key === "listen") return screen === "mix" ? loadSelection() : play();
    if (key.startsWith("song")) {
      select(Number(key.slice(4)));
      return loadSelection();
    }
    if (key === "meter") {
      const box = current(".artwork"),
        expanded = box.getAttribute("aria-pressed") !== "true";
      box.setAttribute("aria-pressed", String(expanded));
      return;
    }
    if (key === "back")
      return screen === "menu" ? back(modal) : show(screen === "mix" && albumMode ? "mix" : "menu");
    if (key.startsWith("open")) return show(key === "open0" ? "mix" : menu[Number(key.slice(4))]);
    if (key === "sketch") return switchTo("studio", "tank");
    if (key === "disk") return switchTo("news", "next");
    if (key === "select") {
      if (screen === "menu") return action("open" + index);
      if (screen === "mix") return loadSelection();
      if (screen === "music") return play();
      if (screen === "pictures") return ocean.release();
      if (screen === "radio") {
        talk();
        listen();
        return;
      }
      if (screen === "settings") return action("loud");
      if (screen === "liner notes") return action("tracks");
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
    if (screen === "mix") {
      if (albumMode) {
        if (key === "left" || key === "right") return show("mix");
        return;
      }
      if (key === "left" || key === "right") return show("mix", true);
      return select(cut + dir);
    }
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
  current(".disc").onclick = () => action("play");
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
      if (screen !== "menu" && (screen !== "mix" || albumMode)) return;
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
    if (
      e.isPrimary &&
      (screen === "menu" || (screen === "mix" && !albumMode)) &&
      e.target.closest(".zmenu,.pad")
    )
      finger = { x: e.clientX, y: e.clientY, target: e.target, id: e.pointerId, count: 0 };
  });
  on(player, "pointermove", (e) => {
    if (!finger || finger.id !== e.pointerId || (screen !== "menu" && screen !== "mix")) return;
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
  on(mix, "focusin", () => {
    anchor = mix;
  });
  on(player, "focusin", (e) => {
    anchor = player;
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
      if (screen === "mix" && !stream.hidden) eject(true);
    }
  });
  for (const type of ["timeupdate", "loadedmetadata", "play", "pause", "ended"]) on(record, type, status);
  show(option === "tank" ? "pictures" : option === "radio" ? "radio" : option === "mix" ? "mix" : "menu");
  return {
    key(e) {
      if (e.target.matches("input")) return false;
      if (screen === "mix" && e.target.matches(".mix-row") && ["Home", "End"].includes(e.key)) {
        select(e.key === "Home" ? 0 : monjoTracks.length - 1);
        return true;
      }
      const code = {
        ArrowDown: "down",
        ArrowUp: "up",
        ArrowLeft: "left",
        ArrowRight: "right",
        Backspace: "back",
        MediaPlayPause: "play",
      }[e.key];
      if (albumMode && (code === "up" || code === "down")) return false;
      if (code) {
        const fromMix = screen === "mix";
        action(code);
        if (active && (screen === "menu" || screen === "mix") && code !== "play") {
          const row = lcd.querySelector("[aria-current=true]");
          if (fromMix && !player.contains(e.target)) reveal(player, row);
          else row.focus({ preventScroll: true });
        }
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
      if (screen === "mix") {
        if (!v) eject(true);
        else printSelection();
      }
      if (current(".sound-option")) current(".sound-option").textContent = "sound " + (v ? "on" : "off");
      status();
    },
    destroy() {
      ocean?.destroy();
      active = false;
      stream.replaceChildren();
      stopRadio();
      clearTimeout(meterTimer);
      clearTimeout(resizeTimer);
      unbind.abort();
      record.pause();
    },
  };
}
renderers.support = playerStart;
