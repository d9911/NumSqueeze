const MAX = 300;

/** Draws a sort as bars: the two current places are white, the part out of work is dimmed. */
export function drawBars(canvas, { values, now }, fruitColor) {
  const ratio = Math.min(2, devicePixelRatio || 1);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (canvas.width !== Math.round(width * ratio)) canvas.width = Math.round(width * ratio);
  if (canvas.height !== Math.round(height * ratio)) canvas.height = Math.round(height * ratio);
  const context = canvas.getContext('2d');
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);
  const step = width / values.length;
  const [a, b, from, to] = now ?? [-1, -1, 0, values.length];
  values.forEach((value, i) => {
    const length = 6 + (value / MAX) * (height - 6);
    context.globalAlpha = i >= from && i <= to ? 1 : 0.3;
    context.fillStyle = i === a || i === b ? '#ffffff' : fruitColor(value);
    context.fillRect(i * step, height - length, Math.max(1, step - 1.5), length);
  });
  context.globalAlpha = 1;
}
