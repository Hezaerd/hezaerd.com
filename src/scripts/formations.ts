import { isLand } from "@/data/land";

export type Formation = "sheet" | ((count: number) => Float32Array | Promise<Float32Array>);

const radians = Math.PI / 180;
const circle = 2 * Math.PI;

/** A globe facing `front`, drawn by its land, with a ring of birds marking `mark`. Both are [lat, lon] in degrees. */
export function globe(front: [number, number], mark: [number, number]): Formation {
  const cosFront = Math.cos(front[0] * radians);
  const sinFront = Math.sin(front[0] * radians);
  const place = (lat: number, lon: number): [number, number, number] => {
    const north = Math.sin(lat * radians);
    const equator = Math.cos(lat * radians);
    const longitude = (lon - front[1]) * radians;
    const meridian = equator * Math.cos(longitude);
    return [equator * Math.sin(longitude), meridian * sinFront - north * cosFront, -meridian * cosFront - north * sinFront];
  };

  const coast = (lat: number, lon: number) => {
    const reach = 1.5 / Math.max(0.2, Math.cos(lat * radians));
    return !isLand(lat + 1.5, lon) || !isLand(lat - 1.5, lon) || !isLand(lat, lon + reach) || !isLand(lat, lon - reach);
  };

  return (count) => {
    const points = new Float32Array(count * 4);
    const marker = Math.round(count * 0.035);
    const rim = Math.round(count * 0.05);
    for (let i = 0; i < count - marker - rim; ) {
      const lat = Math.asin(Math.random() * 2 - 1) / radians;
      const lon = Math.random() * 360 - 180;
      if (!isLand(lat, lon) || (!coast(lat, lon) && Math.random() > 0.4)) continue;
      points.set(place(lat, lon), i++ * 4);
    }
    for (let i = count - marker - rim; i < count - marker; i++) {
      const angle = Math.random() * circle;
      points.set([Math.cos(angle), Math.sin(angle), 0, 1], i * 4);
    }
    for (let i = count - marker; i < count; i++) {
      const angle = Math.random() * circle;
      const reach = 3 + (Math.random() - 0.5);
      const lat = mark[0] + reach * Math.cos(angle);
      const lon = mark[1] + (reach * Math.sin(angle)) / Math.cos(mark[0] * radians);
      points.set(place(lat, lon), i * 4);
    }
    return points;
  };
}

export function glyph(text: string): Formation {
  return async (count) => {
    const font = '640 320px "Hezaerd Sans", sans-serif';
    await document.fonts.ready;
    await document.fonts.load(font, text).catch(() => []);

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    ctx.font = font;
    const metrics = ctx.measureText(text);
    const left = Math.ceil(metrics.actualBoundingBoxLeft);
    const top = Math.ceil(metrics.actualBoundingBoxAscent);
    const width = left + Math.ceil(metrics.actualBoundingBoxRight);
    const height = top + Math.ceil(metrics.actualBoundingBoxDescent);
    const points = new Float32Array(count * 4);
    if (width <= 0 || height <= 0) return points;

    canvas.width = width;
    canvas.height = height;
    ctx.font = font;
    ctx.fillText(text, left, top);
    const alpha = ctx.getImageData(0, 0, width, height).data;
    const pixels: number[] = [];
    for (let i = 0; i < width * height; i++) {
      if (alpha[i * 4 + 3] >= 128) pixels.push(i);
    }
    const scale = 2 / Math.max(width, height);
    for (let i = 0; i < count && pixels.length; i++) {
      const pixel = pixels[Math.floor(Math.random() * pixels.length)];
      const x = (pixel % width) + Math.random() - width / 2;
      const y = Math.floor(pixel / width) + Math.random() - height / 2;
      points.set([x * scale, y * scale, 0], i * 4);
    }
    return points;
  };
}

/** A `cols` by `rows` grid of rounded tiles, like icons on a home screen, drawn mostly by their outlines. */
export function tiles(cols: number, rows: number): Formation {
  const gap = 0.18;
  const side = Math.min((2 - gap * (cols - 1)) / cols, (2 - gap * (rows - 1)) / rows);
  const corner = side * 0.24;
  const straight = side - 2 * corner;
  const perimeter = 4 * straight + circle * corner;
  const left = -(cols * side + (cols - 1) * gap) / 2;
  const top = -(rows * side + (rows - 1) * gap) / 2;

  // A point on the outline of a tile centred on 0, `along` in 0..perimeter.
  const outline = (along: number): [number, number] => {
    const half = straight / 2;
    const edge = straight + (circle * corner) / 4;
    const turn = Math.floor(along / edge) % 4;
    const rest = along - turn * edge;
    let x: number;
    let y: number;
    if (rest < straight) {
      x = rest - half;
      y = -half - corner;
    } else {
      const angle = -Math.PI / 2 + (rest - straight) / corner;
      x = half + corner * Math.cos(angle);
      y = -half + corner * Math.sin(angle);
    }
    for (let i = 0; i < turn; i++) [x, y] = [-y, x];
    return [x, y];
  };

  return (count) => {
    const points = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      const tile = i % (cols * rows);
      const cx = left + (tile % cols) * (side + gap) + side / 2;
      const cy = top + Math.floor(tile / cols) * (side + gap) + side / 2;
      let [x, y] = outline(Math.random() * perimeter);
      if (Math.random() < 0.3) {
        const fill = Math.sqrt(Math.random());
        x *= fill;
        y *= fill;
      }
      const jitter = 0.012;
      points.set([cx + x + (Math.random() - 0.5) * jitter, cy + y + (Math.random() - 0.5) * jitter, 0], i * 4);
    }
    return points;
  };
}

/**
 * Gives birds 0..n-1 the n points, pairing near with near so morphs stream
 * rather than criss-cross. Birds past n get hidden points (w = 2).
 */
export function assignPoints(seeds: Float32Array, points: Float32Array): Float32Array<ArrayBuffer> {
  const count = points.length / 4;
  const strip = Math.ceil(Math.sqrt(count));
  const order = (cloud: Float32Array) => {
    const byX = Array.from({ length: count }, (_, i) => i).sort((a, b) => cloud[a * 4] - cloud[b * 4]);
    const ordered: number[] = [];
    for (let i = 0; i < count; i += strip) {
      ordered.push(...byX.slice(i, i + strip).sort((a, b) => cloud[a * 4 + 1] - cloud[b * 4 + 1]));
    }
    return ordered;
  };

  const birds = order(seeds);
  const targets = order(points);
  const assigned = new Float32Array(seeds.length);
  for (let i = count; i < seeds.length / 4; i++) assigned[i * 4 + 3] = 2;
  for (let i = 0; i < count; i++) {
    const offset = targets[i] * 4;
    assigned.set(points.subarray(offset, offset + 4), birds[i] * 4);
  }
  return assigned;
}
