// The phone lives under the Zune. Both the miniature and the open slider
// use the same two pieces of hardware. Drafts live only in this page.
let kinDraft = "";
function kinCover() {
  return `<span class="kin-base" aria-hidden="true"></span>
    <span class="kin-lid" aria-hidden="true">
      <span class="kin-display"><img src="assets/kin-logo.svg" alt="" draggable="false"></span>
      <span class="kin-home"></span>
    </span>`;
}

function kinKeys() {
  // Curved rows, in the same coordinate system as the 390-unit shell.
  const rows = [
    ["qwertyuiop", "1234567890", 280, 37, 313, 20],
    ["asdfghjkl⌫", "!@#$%&*+= ", 321, 38, 312, 19],
    ["⇧zxcvbnm.↵", " -'\":,/?; ", 364, 43, 302, 15],
  ];
  const labels = {
    "⇧": "Shift",
    "⌫": "Backspace",
    "↵": "New line",
    " ": "Space",
    alt: "Numbers and symbols",
    ":)": "Type a smile",
    write: "Write to Mike",
    focus: "Edit draft",
  };
  const glyph = {
    write: '<path d="M4 7h24v17H4zM5 8l11 9 11-9"/>',
    focus: '<circle cx="19" cy="13" r="8"/><path d="M13 19L5 27"/>',
    "⇧": '<path d="M16 4L5 15h7v11h8V15h7z" fill="currentColor"/>',
    "↵": '<path d="M25 6v11H7m6-6-6 6 6 6"/>',
    "⌫": '<path d="M27 16H6m9-8-9 8 9 8"/>',
  };
  function key(char, alt, x, y, angle = 0, width = 32, height = 37) {
    const mark = glyph[char] ? svg(glyph[char], "0 0 32 32") : char === "alt" ? "" : char;
    const toggle = char === "alt" || char === "⇧";
    return `<button type="button" tabindex="-1" data-kin-key="${char}" aria-label="${labels[char] || char}"
      ${toggle ? 'aria-pressed="false"' : ""} style="left:${x / 3.9}%;top:${y / 4.87}%;width:${width / 3.9}%;height:${height / 4.87}%;rotate:${angle}deg">
      <span>${mark}</span>${alt ? `<small>${alt}</small>` : ""}
    </button>`;
  }
  return (
    rows
      .map(([chars, alts, y, x, span, rise]) =>
        [...chars]
          .map((c, i) => {
            const d = (i / 9) * 2 - 1;
            return key(c, alts[i].trim(), x + (span * i) / 9, y + (1 - d * d) * rise, -d * 5.8);
          })
          .join(""),
      )
      .join("") +
    key("write", "", 65, 409, 14, 39, 23) +
    key("alt", "", 106, 418, 8, 38, 23) +
    key(" ", "", 195, 423, 0, 133, 23) +
    key(":)", "", 284, 418, -8, 38, 23) +
    key("focus", "", 325, 409, -14, 39, 23)
  );
}

function kinStart(fromSleeve = false) {
  stage.innerHTML = `<div class="kin" data-lift>
    <div class="kin-base" role="group" aria-label="KIN ONE keyboard. You can also type in the message field.">${kinKeys()}</div>
    <div class="kin-lid">
      <section class="kin-display">
        <div class="kin-inbox">
          <div class="kin-from"><img src="assets/mike.png" alt=""><h3>Mike Mongeau</h3><p>KIN ONE · Supportability PM</p></div>
          <p>I designed and owned KIN’s support experience, on the device and through Verizon.</p>
          <div class="kin-actions"><button class="kin-reply">Write back</button><button class="kin-zune">Zune →</button></div>
        </div>
        <div class="kin-compose" hidden>
          <label for="kin-message">To <span>mike@mikemongeau.com</span></label>
          <textarea id="kin-message" placeholder="What are you building?" aria-label="Message to Mike" maxlength="500" spellcheck="true" autocomplete="off"></textarea>
          <span class="kin-count" role="status" hidden></span>
          <div class="kin-actions"><a class="kin-mail">Open in Mail ↗︎</a><button class="kin-copy" aria-live="polite">Copy</button></div>
        </div>
      </section>
      <button class="kin-home" aria-label="Back to the Zune"></button>
    </div>
  </div>`;
  const phone = current(".kin"),
    keys = [...phone.querySelectorAll("[data-kin-key]")],
    text = current("#kin-message"),
    inbox = current(".kin-inbox"),
    panel = current(".kin-compose"),
    copy = current(".kin-copy"),
    count = current(".kin-count"),
    mail = current(".kin-mail"),
    home = current(".kin-home"),
    reply = current(".kin-reply");
  let shift = false,
    alt = false,
    timer;
  const slide = reduce.matches ? 0 : setTimeout(() => cue("pad"), 575);
  const draft = () => {
    kinDraft = text.value;
    const safe = kinDraft.toWellFormed?.() ?? kinDraft.replace(/[\uD800-\uDFFF]/g, "�");
    mail.href =
      "mailto:mike@mikemongeau.com?subject=From%20the%20KIN%20ONE&body=" +
      encodeURIComponent(safe.replace(/\n/g, "\r\n"));
    const left = text.maxLength - kinDraft.length;
    count.hidden = left > 50;
    count.textContent = count.hidden ? "" : left + " left";
    copy.disabled = !kinDraft.length;
    copy.textContent = "Copy";
  };
  text.value = kinDraft;
  draft();
  text.oninput = draft;
  function write(focus = false) {
    inbox.hidden = true;
    panel.hidden = false;
    home.setAttribute("aria-label", "Back to Mike’s note");
    if (focus) text.focus({ preventScroll: true });
  }
  const zune = () => {
    switchTo("support");
    if (!fromSleeve) return;
    const link = current(".kin-jump");
    link.focus({ preventScroll: true });
    // The sleeve sits below the player on phones. Keep the next chapter in reach.
    if (current(".liner-jump").getClientRects().length)
      current(".sleeve-notes").scrollIntoView({ block: "start", behavior: "instant" });
    else link.scrollIntoView({ block: "nearest", behavior: "instant" });
  };
  current(".kin-zune").onclick = zune;
  home.onclick = (e) => {
    if (panel.hidden) return zune();
    panel.hidden = true;
    inbox.hidden = false;
    home.setAttribute("aria-label", "Back to the Zune");
    if (!e.detail) reply.focus({ preventScroll: true });
    cue("pad");
  };
  reply.onclick = () => {
    write(true);
    cue("pad");
  };
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(text.value);
      copy.textContent = "Copied";
    } catch {
      text.select();
      copy.textContent = "Selected";
    }
    clearTimeout(timer);
    timer = setTimeout(() => {
      copy.textContent = "Copy";
    }, 1800);
    cue();
  };
  function layout() {
    for (const btn of keys) {
      const c = btn.dataset.kinKey;
      if (c === "alt" || c === "⇧") btn.setAttribute("aria-pressed", String(c === "alt" ? alt : shift));
      if (!btn.querySelector("small")) continue;
      const next = alt ? btn.querySelector("small").textContent : shift ? c.toUpperCase() : c;
      btn.setAttribute("aria-label", next);
      btn.firstElementChild.textContent = next;
    }
    phone.classList.toggle("kin-alt", alt);
  }
  function press(btn) {
    const c = btn.dataset.kinKey;
    cue("pad");
    write(c === "focus");
    if (c === "write" || c === "focus") return;
    if (c === "alt" || c === "⇧") {
      shift = c === "⇧" && !shift;
      alt = c === "alt" && !alt;
      return layout();
    }
    const del = c === "⌫";
    let a = text.selectionStart,
      b = text.selectionEnd;
    if (del && a === b && a > 0) {
      const before = text.value.slice(0, a);
      a -= Array.from(before).pop().length;
    }
    const value = del
      ? ""
      : c === "↵"
        ? "\n"
        : btn.getAttribute("aria-label") === "Space"
          ? " "
          : btn.firstElementChild.textContent;
    if (text.value.length + value.length - (b - a) <= text.maxLength) {
      text.setRangeText(value, a, b, "end");
      if (text.selectionEnd === text.value.length) text.scrollTop = text.scrollHeight;
      draft();
    }
    if (shift) {
      shift = false;
      layout();
    }
  }
  for (const btn of keys) {
    btn.onmousedown = (e) => e.preventDefault();
    btn.onclick = () => press(btn);
  }
  function physical(e) {
    const char = { Backspace: "⌫", Enter: "↵", Shift: "⇧" }[e.key] || e.key.toLowerCase();
    const btn = keys.find(
      (k) => k.dataset.kinKey === char || k.querySelector("small")?.textContent === char,
    );
    if (btn && !reduce.matches) {
      btn.animate(
        [
          { transform: "translateY(7%) scale(.92)", filter: "brightness(.56)" },
          { transform: "none", filter: "brightness(1)" },
        ],
        { duration: 165 },
      );
    }
    if (btn && !e.repeat) cue("press");
  }
  // The software keyboard can shorten and pan the visual viewport without
  // changing the layout viewport. Keep the note and the two actions together.
  const viewport = window.visualViewport;
  function fitKeyboard() {
    if (!viewport || !phone.isConnected) return;
    const compact =
      viewport.scale <= 1.05 &&
      viewport.height < innerHeight - 90 &&
      (document.activeElement === text || modal.classList.contains("typing"));
    modal.classList.toggle("typing", compact);
    if (compact) {
      modal.style.setProperty("--kin-y", viewport.offsetTop + "px");
      modal.style.setProperty("--kin-room", viewport.height + "px");
      modal.querySelector(".read").scrollTop = 0;
    }
  }
  text.onfocus = fitKeyboard;
  viewport?.addEventListener("resize", fitKeyboard);
  viewport?.addEventListener("scroll", fitKeyboard);
  if (kinDraft) write();
  return {
    key(e) {
      if (e.target === text) {
        physical(e);
        return false;
      }
      if (e.key.length === 1 && e.key !== " " && !e.target.closest("a")) {
        write(true);
        physical(e);
        // Focus moved after keydown. Insert once, without relying on the old target.
        if (text.value.length < text.maxLength)
          text.setRangeText(e.key, text.selectionStart, text.selectionEnd, "end");
        draft();
        return true;
      }
      return false;
    },
    destroy() {
      viewport?.removeEventListener("resize", fitKeyboard);
      viewport?.removeEventListener("scroll", fitKeyboard);
      modal.classList.remove("typing");
      modal.style.removeProperty("--kin-y");
      modal.style.removeProperty("--kin-room");
      clearTimeout(slide);
      clearTimeout(timer);
    },
  };
}
