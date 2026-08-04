export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export const lerp = (a, b, t) => a + (b - a) * t;

export const rand = (min, max) => Math.random() * (max - min) + min;

export const distance = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);

export const randomChoice = (arr) => arr[Math.floor(Math.random() * arr.length)];

export const formatScore = (value) => Math.floor(value).toString();

export function createNoiseField(count = 50) {
  return Array.from({ length: count }, () => ({
    x: Math.random() * 1000,
    y: Math.random() * 1000,
    size: rand(1, 3),
    alpha: rand(0.1, 0.6),
  }));
}
