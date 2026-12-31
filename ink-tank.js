// Ink Tank, Brimful Co. idea 083. The curves on the Zune are the source of every swimmer.
function openSea(host, lcd) {
  host.classList.add("at-sea");
  host.insertAdjacentHTML(
    "beforeend",
    `
    <button class="water" aria-label="Guide the drawing through the water. Use the arrow keys or tap the water."><canvas aria-hidden="true"></canvas><canvas aria-hidden="true"></canvas></button>
    <span class="sea-guide" aria-hidden="true">Tap the water</span>
    <button class="sea-motion" type="button">Pause</button>`,
  );
  const water = host.querySelector(".water"),
    hint = host.querySelector(".sea-guide"),
    toggle = host.querySelector(".sea-motion");
  const [paper, glass] = water.querySelectorAll("canvas");
  const sea = paper.getContext("2d", { alpha: false }),
    c = glass.getContext("2d");
  const { sin, cos, PI, abs, min, max } = Math,
    tau = 2 * PI;
  const fish = [...lcd.querySelectorAll(".minnow svg")].reverse().map((svg) => {
    const box = svg.viewBox.baseVal,
      path = svg.firstElementChild,
      span = max(box.width, box.height);
    // Split at pen lifts, then sample by arc length so a fast stroke bends like a slow one.
    const strokes = path
      .getAttribute("d")
      .split(/(?=M)/)
      .filter(Boolean)
      .map((d) => {
        const line = path.cloneNode(false);
        line.setAttribute("d", d);
        const len = line.getTotalLength(),
          steps = min(800, max(2, Math.ceil((len / span) * 115)));
        return Array.from({ length: steps + 1 }, (_, i) => {
          const p = line.getPointAtLength((len * i) / steps);
          return [(p.x - box.x - box.width / 2) / span, (p.y - box.y - box.height / 2) / span];
        });
      });
    return {
      strokes,
      ratio: box.height / span,
      weight: limit(Number(path.getAttribute("stroke-width")) / span, 0.011, 0.037),
    };
  });
  let w = 0,
    h = 0,
    unit = 0,
    portrait = false,
    clock = 0,
    prev = 0,
    raf = 0,
    seed = 83;
  let cx,
    cy,
    area,
    origin,
    scale,
    goal,
    paused = false,
    stopped = false;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const haze = Array.from({ length: 128 }, () => [rand(), rand(), rand(), rand()]);
  const rings = [];
  function ellipse(g, x, y, a, b, color) {
    g.beginPath();
    g.ellipse(x, y, a, b, 0, 0, tau);
    g.fillStyle = color;
    g.fill();
  }
  // A hand-cut kelp forest at three depths, with blades following each curved stipe.
  function kelp(x, y, len, lean, tone, blade) {
    const phase = rand() * tau;
    function spine(t) {
      return [x + lean * t + len * 0.045 * sin(phase + 6 * t), y - len * t];
    }
    sea.beginPath();
    sea.strokeStyle = tone;
    sea.lineWidth = max(1, len * 0.009);
    for (let i = 0; i <= 36; i++) sea.lineTo(...spine(i / 36));
    sea.stroke();
    for (let i = 1; i <= 17; i++) {
      const t = i / 18,
        [u, v] = spine(t),
        dir = i % 2 === 0 ? -1 : 1;
      const l = len * (0.11 + 0.16 * rand()) * (1.08 - 0.43 * t),
        bend = (0.46 + rand() * 0.43) * dir * l;
      sea.beginPath();
      sea.moveTo(u, v);
      sea.bezierCurveTo(u + bend * 0.22, v - l * 0.4, u + bend, v - l * 0.17, u + bend * 1.13, v - l);
      sea.bezierCurveTo(u + bend * 1.27, v - l * 0.37, u + bend * 0.8, v - l * 0.13, u, v + 1);
      sea.fillStyle = i % 3 ? tone : blade;
      sea.fill();
      ellipse(sea, u + dir * len * 0.012, v - len * 0.023, len * 0.01, len * 0.015, blade);
    }
  }
  function scenery() {
    seed = 83;
    const wash = sea.createLinearGradient(0, 0, 0, h);
    for (const [t, color] of [
      [0, "#6dd5c8"],
      [0.08, "#2a9695"],
      [0.26, "#126471"],
      [0.53, "#073c4c"],
      [0.83, "#042330"],
      [1, "#031119"],
    ])
      wash.addColorStop(t, color);
    sea.fillStyle = wash;
    sea.fillRect(0, 0, w, h);
    const sun = sea.createRadialGradient(w * 0.73, -0.06 * h, 0, w * 0.73, 0, w * 0.69);
    sun.addColorStop(0, "#dcffdf9c");
    sun.addColorStop(0.38, "#3bc0b033");
    sun.addColorStop(1, "#01798700");
    sea.fillStyle = sun;
    sea.fillRect(0, 0, w, h);
    // The surface is foreshortened in bands. Narrow shafts share its vanishing point.
    for (let i = 0; i < 105; i++) {
      const x = rand() * w,
        v = (x - 0.84 * w) * 0.44 - h * 0.18,
        b = (0.002 + rand() ** 3 * 0.055) * w;
      const ray = sea.createLinearGradient(x, 0, x, h * (0.22 + 0.67 * rand()));
      ray.addColorStop(0, "rgba(193,255,217," + (0.025 + rand() * 0.105) + ")");
      ray.addColorStop(1, "#a0ffe300");
      sea.fillStyle = ray;
      sea.beginPath();
      sea.moveTo(x, 0);
      sea.lineTo(x + b, 0);
      sea.lineTo(x + v + b * 2, h);
      sea.lineTo(x + v, h);
      sea.fill();
    }
    for (let i = 0; i < 960; i++) {
      const x = rand() * w,
        y = rand() ** 2 * h * 0.112,
        a = (0.003 + rand() ** 2 * 0.053) * w;
      sea.globalAlpha = (1 - y / (h * 0.112)) * (rand() * 0.58 + 0.05);
      sea.strokeStyle = i % 3 ? "#e0ffec" : "#126365";
      sea.lineWidth = rand() * 2.8 + 0.4;
      sea.beginPath();
      sea.moveTo(x, y);
      sea.quadraticCurveTo(x + a * 0.47, y + rand() * 6 - 3, x + a, y + rand() * 4 - 2);
      sea.stroke();
    }
    sea.globalAlpha = 1;
    const shade = sea.createRadialGradient(
      w * 0.59,
      h * 0.45,
      unit * 0.09,
      w * 0.55,
      h * 0.48,
      Math.hypot(w, h) * 0.6,
    );
    shade.addColorStop(0, "#02151d00");
    shade.addColorStop(1, "#011820be");
    sea.fillStyle = shade;
    sea.fillRect(0, 0, w, h);
    for (let layer = 0; layer < 3; layer++) {
      const tone = ["#0a4047", "#052a32", "#021921"][layer],
        blade = ["#104b51", "#09373d", "#06242b"][layer];
      const depth = h * (0.7 + 0.14 * layer),
        ridge = (x) =>
          depth - h * (0.043 * sin(x * 10 + layer) + 0.019 * sin(x * 21) + 0.12 * (x * 2 - 1) ** 4);
      sea.beginPath();
      sea.moveTo(0, h);
      for (let i = 0; i <= 240; i++) sea.lineTo((w * i) / 240, ridge(i / 240) + unit * 0.013 * rand());
      sea.lineTo(w, h);
      sea.fillStyle = tone;
      sea.fill();
      for (let i = 0; i < 70; i++) {
        const x = rand(),
          r = unit * (0.007 + rand() * 0.039);
        ellipse(sea, x * w, ridge(x), r, r * (0.3 + rand() * 0.6), tone);
      }
      for (let i = 0; i < 24; i++) {
        const t = rand(),
          edge = abs(t * 2 - 1) ** 4;
        let len = h * (0.03 + rand() * 0.09 + edge * 0.41 * rand());
        kelp(
          t * w,
          ridge(t) + h * 0.05,
          len,
          len * (0.08 + rand() * 0.34) * (t < 0.5 ? 1 : -1),
          tone,
          blade,
        );
      }
    }
    kelp(w * 0.975, h * 1.05, h * 0.61, -w * 0.037, "#031820", "#08262a");
    kelp(w * 0.03, h, h * 0.72, w * 0.014, "#031920", "#08252a");
    // A fine printed grain, generated once, not sampled on the animation path.
    const grain = document.createElement("canvas");
    grain.width = grain.height = 144;
    const g = grain.getContext("2d"),
      pix = g.createImageData(144, 144);
    for (let i = 0; i < pix.data.length; i += 4) {
      const value = rand() > 0.5 ? 255 : 0;
      pix.data.set([value, value, value, Math.floor(rand() * 12)], i);
    }
    g.putImageData(pix, 0, 0);
    sea.fillStyle = sea.createPattern(grain, "repeat");
    sea.fillRect(0, 0, w, h);
  }
  function measure() {
    if (stopped || !host.offsetWidth || !host.offsetHeight) return;
    w = host.clientWidth;
    h = host.clientHeight;
    unit = min(w, h);
    const ratio = min(devicePixelRatio || 1, 2, Math.sqrt(4500000 / (w * h)));
    for (const g of [sea, c]) {
      g.canvas.width = Math.round(w * ratio);
      g.canvas.height = Math.round(h * ratio);
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    const player = host.querySelector(".player");
    portrait = getComputedStyle(host).alignItems === "flex-end";
    origin = [
      player.offsetLeft + player.offsetWidth * 0.5,
      player.offsetTop + player.offsetHeight * 0.335,
    ];
    area = portrait
      ? [0.05 * w, 58, 0.95 * w, player.offsetTop - 34]
      : [player.offsetLeft + player.offsetWidth + w * 0.033, 63, 0.96 * w, h * 0.86];
    const [l, t, r, b] = area;
    scale = max(40, min((r - l) * 0.63, ((b - t) * 0.78) / max(0.36, fish[0].ratio), 540));
    cx = (l + r) * 0.5;
    cy = (t + b) * 0.5;
    hint.style.left = cx + "px";
    hint.style.top = (portrait ? player.offsetTop - 38 : h * 0.83) + "px";
    hint.style.bottom = "auto";
    goal = null;
    scenery();
    paint();
  }

  function swimmer(shape, x, y, size, t, direction, tint, opacity, main = false) {
    c.save();
    c.globalAlpha = opacity;
    c.translate(x, y);
    c.rotate(0.045 * sin(t * 2.7));
    c.scale(direction * size, size);
    c.lineCap = "round";
    c.lineJoin = "round";
    c.beginPath();
    for (const stroke of shape.strokes)
      for (let i = 0; i < stroke.length; i++) {
        const [u, v] = stroke[i],
          tail = (u + 0.5) ** 2;
        const angle = t * 4.5 - u * 6.4,
          kick = sin(angle) * tail;
        const a = u - 0.026 * tail * abs(cos(angle)),
          b = v + 0.079 * kick;
        if (i) c.lineTo(a, b);
        else c.moveTo(a, b);
      }
    c.strokeStyle = tint;
    c.lineWidth = max(1.1 / size, shape.weight);
    if (main) {
      c.shadowColor = "#b9ef65";
      c.shadowBlur = 12;
      c.stroke();
      c.shadowBlur = 0;
      c.strokeStyle = "#f5ffd5";
      c.lineWidth *= 0.55;
    }
    c.stroke();
    c.restore();
  }
  function paint() {
    if (!w || !h) return;
    c.clearRect(0, 0, w, h);
    for (const [a, b, r, phase] of haze) {
      const x = w * a + sin(phase * tau + clock * 0.6) * 8,
        y = h * (1 - ((b + clock * (0.012 + 0.043 * r)) % 1));
      const rad = max(0.5, r ** 4 * unit * 0.006);
      if (r > 0.9) {
        c.beginPath();
        c.arc(x, y, rad, 0, tau);
        c.strokeStyle = "#bcffe458";
        c.lineWidth = 1;
        c.stroke();
        ellipse(c, x - 0.32 * rad, y - 0.5 * rad, rad * 0.26, rad * 0.15, "#eaffecbf");
      } else ellipse(c, x, y, rad, rad, "#cefff352");
    }
    // Shoals leave a pocket of open water around the visitor's own drawing.
    for (let i = 0; i < 42; i++) {
      const [a, b, r, phase] = haze[i];
      const u = ((a * 0.43 + clock * 0.019 + (i % 2 ? 0.61 : 0.05)) % 1.2) - 0.1;
      const y = (i % 2 ? 0.69 : 0.25) + 0.057 * sin(u * 8 + clock * 0.28) + 0.12 * (b - 0.5);
      const s = unit * (0.009 + 0.018 * r);
      c.save();
      c.translate(w * u, h * y);
      c.rotate(0.15 * cos(7 * u + clock * 0.35));
      c.scale(s, s);
      c.fillStyle = i % 2 ? "#03202c80" : "#022b394d";
      c.beginPath();
      c.moveTo(1, 0);
      c.quadraticCurveTo(0.25, -0.42, -0.63, -0.03);
      c.lineTo(-1, -0.26);
      c.lineTo(-0.94, 0.24);
      c.lineTo(-0.63, 0.04);
      c.quadraticCurveTo(0.12, 0.36, 1, 0);
      c.fill();
      c.restore();
    }
    const [l, t, r, b] = area,
      regionW = r - l,
      regionH = b - t;
    for (let j = 1; j < fish.length; j++) {
      const across = 0.5 + 0.3 * sin(clock * 0.42 + j * 1.55);
      const s = min(scale * (j === 1 ? 0.34 : 0.24), (regionH * 0.24) / fish[j].ratio);
      swimmer(
        fish[j],
        l + regionW * across,
        t + regionH * ([0, 0.79, 0.18, 0.24][j] + 0.06 * sin(clock + j)),
        s,
        clock + j,
        cos(clock * 0.42 + j * 1.55) > 0 ? -1 : 1,
        ["", "#ffc47c", "#9be7ec", "#ff9bac"][j],
        0.77,
      );
    }
    const p = reduce.matches ? 1 : min(1, clock / 1.18),
      ease = 1 - (1 - p) ** 3;
    const idleX = cx + regionW * 0.105 * sin(clock * 0.78),
      idleY = cy + regionH * 0.066 * sin(clock * 1.23);
    let x = origin[0] + (idleX - origin[0]) * ease,
      y = origin[1] + (idleY - origin[1]) * ease;
    if (goal) {
      const age = clock - goal.start;
      const factor =
        reduce.matches || paused
          ? 1
          : (1 - (1 - min(1, age / 0.76)) ** 3) * (1 - min(1, max(0, (age - 2.8) / 1.5)) ** 2);
      const u = goal.x + (goal.fromX - goal.x) * (1 - min(1, age / 0.76)) ** 3;
      const v = goal.y + (goal.fromY - goal.y) * (1 - min(1, age / 0.76)) ** 3;
      if (age < 0.76 && !reduce.matches && !paused) {
        x = u;
        y = v;
      } else {
        x += (goal.x - x) * factor;
        y += (goal.y - y) * factor;
      }
    }
    lastX = x;
    lastY = y;
    const radius = scale * (0.22 + 0.78 * ease);
    const lamp = c.createRadialGradient(x, y, 0, x, y, radius * 0.75);
    lamp.addColorStop(0, "#b6fe9534");
    lamp.addColorStop(1, "#69ffbc00");
    c.fillStyle = lamp;
    c.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
    swimmer(fish[0], x, y, radius, clock, 1, "#d2ff60", 1, true);
    for (const ring of rings) {
      const age = clock - ring.born;
      if (age >= 1.6) continue;
      const p = age / 1.6;
      for (let i = 0; i < 18; i++) {
        const [a, b, r] = haze[i + 20],
          angle = tau * a;
        const rr = (0.03 + b * 0.17) * unit * (1 - (1 - p) ** 2);
        const x = ring.x + cos(angle) * rr,
          y = ring.y + sin(angle) * rr - p * p * unit * 0.15;
        c.beginPath();
        c.arc(x, y, 1 + unit * 0.007 * r, 0, tau);
        c.lineWidth = 1.3;
        c.strokeStyle = "rgba(230,255,202," + 0.88 * (1 - p) + ")";
        c.stroke();
      }
      c.beginPath();
      c.arc(ring.x, ring.y, unit * (0.023 + 0.16 * p), 0, tau);
      c.strokeStyle = "rgba(200,255,231," + 0.64 * (1 - p) ** 2 + ")";
      c.stroke();
    }
  }
  let lastX = 0,
    lastY = 0;
  function frame(now) {
    raf = 0;
    if (stopped || paused || reduce.matches || document.hidden) return;
    if (!prev || now - prev >= 1000 / 45) {
      clock += prev ? min(0.064, (now - prev) / 1000) : 0;
      prev = now;
      paint();
    }
    raf = requestAnimationFrame(frame);
  }
  function schedule() {
    cancelAnimationFrame(raf);
    prev = 0;
    if (!paused && !reduce.matches && !document.hidden && !stopped) raf = requestAnimationFrame(frame);
    else paint();
  }
  function aim(x, y) {
    const [l, t, r, b] = area;
    const dx = 0.48 * scale,
      dy = 0.48 * scale * fish[0].ratio;
    goal = {
      x: limit(x, l + dx, r - dx),
      y: limit(y, t + dy, b - dy),
      start: clock,
      fromX: lastX,
      fromY: lastY,
    };
    hint.hidden = true;
    if (!paused && !reduce.matches) {
      rings.push({ x, y, born: clock });
      if (rings.length > 5) rings.shift();
    }
    paint();
  }
  function release() {
    swim(lcd);
    if (!area) return;
    const [l, t, r, b] = area;
    aim(l + (r - l) * (lastX > cx ? 0.24 : 0.76), t + (b - t) * (lastY >= cy ? 0.25 : 0.75));
  }
  function steer(key) {
    const horizontal = key === "right" || key === "left";
    aim(
      horizontal ? (key === "left" ? area[0] : area[2]) : lastX,
      horizontal ? lastY : key === "up" ? area[1] : area[3],
    );
  }
  water.onclick = (e) => {
    if (!e.detail) return release();
    const rect = water.getBoundingClientRect();
    aim(e.clientX - rect.left, e.clientY - rect.top);
    cue("pad");
  };
  toggle.onclick = () => {
    paused = !paused;
    toggle.textContent = paused ? "Resume" : "Pause";
    host.classList.toggle("frozen", paused);
    schedule();
    cue("pad");
  };
  function changed() {
    if (reduce.matches) {
      paused = false;
      host.classList.remove("frozen");
      toggle.textContent = "Pause";
      rings.length = 0;
    }
    schedule();
  }
  const ro = new ResizeObserver(measure);
  ro.observe(host);
  ro.observe(host.querySelector(".player"));
  reduce.addEventListener("change", changed);
  document.addEventListener("visibilitychange", schedule);
  measure();
  schedule();
  return {
    release,
    steer,
    destroy() {
      stopped = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      reduce.removeEventListener("change", changed);
      document.removeEventListener("visibilitychange", schedule);
      host.classList.remove("at-sea", "frozen");
      water.remove();
      hint.remove();
      toggle.remove();
    },
  };
}
