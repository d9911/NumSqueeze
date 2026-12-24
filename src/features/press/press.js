// A heap of fruit is the input, a bottle is the string. One fruit is one number; its colour is its value.
const SQUEEZE_MS = 1500;
const FLIGHT_MS = 620;
const STOPS = [
  [255, 226, 74],
  [255, 153, 28],
  [255, 92, 74],
  [240, 66, 120],
  [150, 62, 158],
];
const MAX_VALUE = 300;

export function fruitColor(value, max = MAX_VALUE) {
  const position = max > 1 ? ((value - 1) / (max - 1)) * (STOPS.length - 1) : 0;
  const index = Math.min(STOPS.length - 2, Math.floor(position));
  const part = position - index;
  return `rgb(${STOPS[index].map((channel, i) => Math.round(channel + (STOPS[index + 1][i] - channel) * part)).join(' ')})`;
}

const easeIn = (t) => t * t * t;
const clamp = (t) => Math.min(1, Math.max(0, t));

export function createPress(root) {
  const canvas = root.querySelector('canvas');
  const context = canvas.getContext('2d');
  const bottle = root.querySelector('.bottle');
  const label = root.querySelector('[data-label]');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let numbers = [];
  let places = [];
  let radius = 10;
  let isSqueezed = false;
  let progress = 0;
  let frame = 0;
  let now = null;
  let size = { width: 0, height: 0 };

  /** Finds the largest fruit with which the whole heap fits into the free part of the scene. */
  function arrange() {
    const scene = root.getBoundingClientRect();
    const box = bottle.getBoundingClientRect();
    const heading = root.querySelector('[data-above]').getBoundingClientRect();
    const right = box.left - scene.left - 18;
    const height = scene.bottom - heading.bottom - 26;
    const layout = (r) => {
      const perRow = Math.max(1, Math.floor((right - r) / (2 * r)));
      return { perRow, rows: Math.ceil(numbers.length / perRow) };
    };
    radius = 38;
    while (radius > 3 && (layout(radius).rows * radius * 1.76 + radius > height || layout(radius).perRow < 3)) radius -= 0.5;
    const { perRow } = layout(radius);
    places = numbers.map((_, i) => {
      const row = Math.floor(i / perRow);
      return { x: radius + (i % perRow) * 2 * radius + (row % 2 ? radius : 0), y: size.height - radius - row * radius * 1.76 };
    });
  }

  function resize() {
    const ratio = Math.min(2, devicePixelRatio || 1);
    size = { width: root.clientWidth, height: root.clientHeight };
    canvas.width = Math.round(size.width * ratio);
    canvas.height = Math.round(size.height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    arrange();
    draw();
  }

  function drawFruit(value, x, y, r) {
    context.fillStyle = fruitColor(value);
    context.beginPath();
    context.arc(x, y, r, 0, Math.PI * 2);
    context.fill();
    if (r < 5) return;
    context.fillStyle = 'rgb(255 255 255 / 0.5)';
    context.beginPath();
    context.ellipse(x - r * 0.42, y - r * 0.5, r * 0.24, r * 0.13, -0.7, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#0b3b2b';
    context.beginPath();
    context.ellipse(x + r * 0.16, y - r * 0.93, r * 0.3, r * 0.13, -0.5, 0, Math.PI * 2);
    context.fill();
    if (r < 9) return;
    context.fillStyle = value > 235 ? '#ffffff' : '#2a0f18';
    context.font = `700 ${r * 0.82}px Rubik, sans-serif`;
    context.fillText(value, x, y + r * 0.08);
  }

  function draw() {
    context.clearRect(0, 0, size.width, size.height);
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    const box = bottle.getBoundingClientRect();
    const scene = root.getBoundingClientRect();
    const neck = { x: box.left - scene.left + box.width / 2, y: box.top - scene.top + 8 };
    const total = SQUEEZE_MS + FLIGHT_MS;
    const count = numbers.length;
    // The top of the heap leaves first; on the way back everything runs in reverse.
    for (let i = 0; i < count; i++) {
      const start = ((count - 1 - i) / count) * SQUEEZE_MS;
      const t = easeIn(clamp((progress * total - start) / FLIGHT_MS));
      if (t >= 1) continue;
      const { x, y } = places[i];
      const lift = Math.sin(t * Math.PI) * size.height * 0.12;
      // The part a sort is not working on is dimmed.
      context.globalAlpha = now && (i < now[2] || i > now[3]) ? 0.62 : 1;
      drawFruit(numbers[i], x + (neck.x - x) * t, y + (neck.y - y) * t - lift, radius * (1 - t * 0.75));
    }
    context.globalAlpha = 1;
    if (now) {
      context.strokeStyle = '#ffffff';
      context.lineWidth = Math.max(2, radius * 0.18);
      for (const i of now.slice(0, 2)) {
        context.beginPath();
        context.arc(places[i].x, places[i].y, radius, 0, Math.PI * 2);
        context.stroke();
      }
    }
    root.style.setProperty('--level', clamp((progress * total - FLIGHT_MS * 0.8) / (total - FLIGHT_MS * 0.8)));
  }

  function run(target) {
    cancelAnimationFrame(frame);
    if (still.matches) {
      progress = target;
      draw();
      return;
    }
    const from = progress;
    const length = (SQUEEZE_MS + FLIGHT_MS) * Math.abs(target - from) * (target ? 1 : 0.7);
    let start;
    const step = (now) => {
      start ??= now;
      const part = length ? clamp((now - start) / length) : 1;
      progress = from + (target - from) * part;
      draw();
      if (part < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }

  new ResizeObserver(resize).observe(root);
  document.fonts.ready.then(() => draw());

  return {
    isSqueezed: () => isSqueezed,
    numbers: () => [...numbers],
    /** A new heap lies in front of the empty bottle. */
    fill(values) {
      cancelAnimationFrame(frame);
      numbers = values;
      now = null;
      isSqueezed = false;
      progress = 0;
      label.textContent = '';
      arrange();
      draw();
    },
    /** The same fruit in a new order. `step` is [two compared places, first and last place of the working part]. */
    show(values, step = null) {
      numbers = values;
      now = step;
      draw();
    },
    squeeze(text) {
      now = null;
      isSqueezed = true;
      label.textContent = text;
      const middle = numbers.reduce((sum, value) => sum + value, 0) / numbers.length;
      root.style.setProperty('--juice', fruitColor(middle));
      run(1);
    },
    /** The fruit comes back in the order the string gives: from the smallest number to the largest. */
    release(sorted) {
      isSqueezed = false;
      numbers = sorted;
      arrange();
      run(0);
    },
  };
}
