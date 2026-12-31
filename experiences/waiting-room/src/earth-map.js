// The planet's map, painted when the page opens: land in red, deserts in green, forests in blue.
import { COAST } from "./coast.js";

// [longitude, latitude, half width, half height, strength]; approximate, painted by hand
const ARID = [[8, 23, 24, 9, 1], [30, 23, 10, 8, 1], [47, 22, 11, 10, 1], [58, 32, 10, 7, .9], [66, 42, 16, 7, .82], [103, 42, 14, 6, .86], [133, -25, 16, 9, .94], [-70, -23, 3, 9, .9], [-68, -45, 5, 9, .66], [21, -23, 8, 7, .74], [-112, 33, 9, 8, .78], [-104, 26, 6, 6, .7], [72, 27, 5, 4, .7], [46, 6, 6, 6, .63]];
const LUSH = [[-62, -5, 14, 10, 1], [-48, -18, 8, 8, .7], [22, 0, 11, 8, 1], [113, 0, 14, 8, .9], [100, 20, 9, 8, .78], [-85, 14, 7, 6, .74], [-52, -25, 7, 7, .74], [-8, 9, 9, 5, .66], [20, 55, 26, 9, .6], [95, 60, 45, 8, .55], [-95, 55, 35, 8, .55], [-82, 38, 10, 8, .63]];

export function paintEarthMap(T) {
  const W = 2048, H = 1024, canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const c = canvas.getContext("2d"), X = (lon) => (lon + 180) / 360 * W, Y = (lat) => (90 - lat) / 180 * H;
  c.fillStyle = "#000"; c.fillRect(0, 0, W, H);
  let lake = false;
  for (const ring of COAST.split(";")) {
    lake = ring[0] === "!";
    const n = (lake ? ring.slice(1) : ring).split(" ").map(Number);
    c.fillStyle = lake ? "#000" : "#f00";
    for (const turn of [-360, 0, 360]) { // rings that cross the date line are drawn on both sides
      let x = n[0], y = n[1];
      c.beginPath(); c.moveTo(X(x / 10 + turn), Y(y / 10));
      for (let i = 2; i < n.length; i += 2) { x += n[i]; y += n[i + 1]; c.lineTo(X(x / 10 + turn), Y(y / 10)); }
      c.fill();
    }
  }
  c.globalCompositeOperation = "lighter";
  for (const [spots, rgb] of [[ARID, "0,255,0"], [LUSH, "0,0,255"]]) for (const [lon, lat, rx, ry, a] of spots) {
    c.save(); c.translate(X(lon), Y(lat)); c.scale(rx / 360 * W * 1.35, ry / 180 * H * 1.35);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(.55, `rgba(${rgb},${a * .85})`); g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
  }
  const map = new T.CanvasTexture(canvas);
  map.generateMipmaps = false; map.minFilter = T.LinearFilter; map.wrapS = T.RepeatWrapping;
  return map;
}
